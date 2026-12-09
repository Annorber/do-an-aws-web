# ARCHITECTURE — Kiến trúc CloudScale AI

> **Trạng thái:** Kiến trúc đề xuất, chưa triển khai.  
> **Nguyên tắc:** AWS bắt buộc; tách dashboard quản trị khỏi workload chịu Auto Scaling; thiết kế tối giản để đo đạc rõ ràng.

## 1. Tổng thể hệ thống

```mermaid
flowchart TB
  LT["Người tạo tải: k6"] --> ALB["AWS Application Load Balancer"]
  ALB --> TG["ALB Target Group"]
  ASG --> APP["Workload bán vé xem phim (Cinema Booking API)"]
  ALB --> CW["CloudWatch metrics"]
  ASG --> CW

  UI["Dashboard: React + TypeScript"] -->|"HTTPS / REST"| ADMIN["Management API: FastAPI"]
  ADMIN -->|"Read-only metrics"| CW
  ADMIN -->|"Read ASG state"| ASG
  CW --> COLLECT["Traffic collector"]
  COLLECT --> S3["Amazon S3: dataset, model"]
  S3 --> TRAIN["Offline XGBoost training"]
  TRAIN --> S3
  EB["EventBridge Schedule"] --> LAMBDA["Lambda AI Controller"]
  S3 --> LAMBDA
  CW --> LAMBDA
  LAMBDA -->|"Boto3, guarded scaling action"| ASG
  LAMBDA --> LOGS["CloudWatch Logs"]
  ADMIN -->|"Show forecast / event records"| LOGS
```

Sơ đồ trên là **mô hình chức năng**. Phương thức triển khai các thành phần collector/training/dashboard chưa được chốt.

## 2. Phân biệt rõ hai loại web

### A. Web workload chịu tải: Ứng dụng bán vé xem phim (CineScale Next.js App)

- **Tech Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS.
- **Database & ORM:** MySQL (Amazon RDS) + Prisma ORM (SQLite cho dev cục bộ).
- **Process Manager & Reverse Proxy:** PM2 daemon (`server.js`) + Nginx (cổng 80 chuyển tiếp vào port 3000).
- **Hạ tầng mở rộng:** Request từ k6 đi qua **ALB → Target Group → các EC2 thuộc ASG (t3.micro/t4g.micro)**.
- **Ba nguyên tắc cốt lõi khi chạy Auto Scaling:**
  1. *Stateless Authentication:* Session dùng JWT mã hóa Cookie, dùng chung `NEXTAUTH_SECRET` giữa mọi EC2.
  2. *Chống trùng ghế (Race Condition):* Khóa ghế qua DB Transaction với ràng buộc duy nhất `@@unique([showtimeId, seatId])` và Redis TTL (5 phút).
  3. *Scale-out thần tốc (30s):* Build `output: 'standalone'`, đóng gói sẵn vào Golden AMI, không build lại lúc instance boot.
- **Các Endpoint triển khai:**
  - `GET /health`: Health check cực nhẹ cho Target Group của ALB (HTTP 200).
  - `GET /api/movies`: Danh sách phim đang chiếu và lịch chiếu.
  - `GET /api/showtimes/{id}/seats`: Ma trận sơ đồ ghế và tình trạng ghế trống.
  - `POST /api/seats/hold`: Giữ ghế tạm thời có TTL 5 phút, transactional lock chống race condition.
  - `POST /api/bookings/checkout`: Hoàn tất đặt vé, tính tiền bắp nước & voucher, chuyển trạng thái `BOOKED`.
  - `GET /api/bookings/{orderId}`: Lấy thông tin vé điện tử, mã QR và barcode vào cổng.
- Không dùng dashboard làm workload test nếu dễ gây nhiễu hoặc rủi ro mất khả năng quản trị.

### B. Web dashboard quản trị (control plane)

- **React + TypeScript + Vite**, UI: Tailwind CSS, shadcn/ui, Lucide; charts: Recharts.
- Gọi **FastAPI Management API**, backend gọi AWS API bằng Boto3 trong môi trường có IAM role/credentials an toàn.
- Hosting dashboard có thể chọn S3 + CloudFront (frontend tĩnh), backend có thể đặt ở dịch vụ/EC2 riêng tùy ngân sách. **Chưa chốt.**
- Không dùng AWS access key ở frontend, không để người dùng ẩn danh điều khiển ASG.

## 3. Thành phần AWS theo giai đoạn

| Thành phần | Đồ án cơ sở | Chuyên ngành | Vai trò |
| --- | --- | --- | --- |
| EC2 | Có | Giữ lại | Workload server |
| Launch Template | Có | Giữ lại | Tạo EC2 đồng nhất |
| Auto Scaling Group | Có | Giữ lại | Min/Desired/Max; scaling activities |
| ALB + Target Group | Đề xuất | Có | Phân phối request, health check |
| CloudWatch | Có | Có | CPU, ALB metrics, ASG, Logs |
| S3 | — | Có | Dữ liệu theo thời gian, model artifact |
| EventBridge | — | Có | Lịch inference/collection |
| Lambda | — | Có | Inference / AI controller |
| IAM | Có | Có | Phân quyền tối thiểu |
| AWS Budgets | Đề xuất mạnh | Có | Giới hạn rủi ro chi phí |

## 4. Luồng yêu cầu và metrics

1. `k6` sinh lưu lượng qua **ALB DNS**, không bắn trực tiếp vào 1 EC2 (nếu mục tiêu là kiểm thử cân bằng tải / auto scaling).
2. ALB chuyển request đến healthy target trong ASG.
3. CloudWatch ghi `AWS/ApplicationELB` và `AWS/EC2` / `AWS/AutoScaling` (tùy cấu hình monitoring).
4. Backend quản trị và collector lấy dữ liệu từ CloudWatch, ghi lại timestamp UTC, period, statistic và dimension.
5. AI dự báo traffic trong horizon cố định, controller tính minimum capacity đề xuất.
6. CPU Target Tracking độc lập phản ứng với CPU thực tế; bảng điều khiển hiển thị instance counts/activities để so sánh.

### Metric mapping quan trọng

| Metric | Namespace (thường gặp) | Statistic/dimensions | Ý nghĩa / lưu ý |
| --- | --- | --- | --- |
| `RequestCount` | `AWS/ApplicationELB` | `Sum`, `LoadBalancer` | Tổng số request ALB xử lý trong period; dùng làm nhãn traffic tổng |
| `RequestCountPerTarget` | `AWS/ApplicationELB` | `Sum`, `TargetGroup` hoặc `LoadBalancer+TargetGroup` | **Bình quân theo mỗi target**; không lấy làm tổng traffic nếu không chuẩn hóa |
| `TargetResponseTime` | `AWS/ApplicationELB` | p95/p50 nếu xuất dữ liệu percentile tương ứng | Thời gian đáp ứng mục tiêu |
| `HTTPCode_Target_5XX_Count` | `AWS/ApplicationELB` | `Sum` | Lỗi HTTP phía target; không phải mọi loại lỗi ALB |
| `HealthyHostCount` | `AWS/ApplicationELB` | `Average`/`Minimum` theo dimension phù hợp | Số target healthy |
| `CPUUtilization` | `AWS/EC2` hoặc policy ASG metric | `Average` | CPU chỉ số theo EC2/ASG; xác nhận aggregation |
| `GroupDesiredCapacity` | `AWS/AutoScaling` | `Average`/`Maximum` | Capacity ASG muốn duy trì; bật ASG group metrics nếu cần |
| `GroupInServiceInstances` | `AWS/AutoScaling` | `Average` | Instance đã InService |

**Lưu ý:** `RequestCount` phản ánh request ALB chuyển được tới target, không đại diện mọi request bị chặn trước đó. `RequestCountPerTarget` có thống kê `Sum` nhưng giá trị là **trung bình trên target**, không phải tổng request. Period phải thống nhất (ví dụ 60 giây). Các metric có thể thiếu data point nếu chưa có request hoặc không đủ cấu hình.

Nguồn AWS: [CloudWatch metrics for ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-cloudwatch-metrics.html).

## 5. Các chế độ chạy của controller

| Mode | Hành vi | Mục đích |
| --- | --- | --- |
| `CPU_ONLY` | Không cho AI sửa capacity; CPU Target Tracking hoạt động | Baseline |
| `AI_FORECAST_ONLY` | Chạy AI, lưu forecast/quyết định giả định nhưng không ghi AWS | Kiểm chứng trước khi bật thật |
| `AI_ACTIVE` | AI đề xuất minimum capacity và thực thi nếu vượt điều kiện an toàn; CPU policy vẫn có hiệu lực | Thực nghiệm chủ động |

**Chuyển mode là tác vụ quản trị được xác thực**, ghi audit log. Khi rời `AI_ACTIVE`, phải đưa MinSize về baseline được cấu hình và xác minh lại policy, tránh bỏ sót minimum capacity cao gây tăng chi phí.

## 6. Cách phối hợp AI với CPU Auto Scaling

- Phương án mặc định: AI chỉ **nâng/giảm minimum capacity floor** của ASG trong khung `baseline_min <= min_floor <= max_size`; không gọi liên tục `SetDesiredCapacity` để tránh tranh chấp với CPU target tracking.
- Khi dự báo spike, AI có thể tăng MinSize **trước** thời điểm cần capacity, với lead time ít nhất bằng thời gian warmup/health check đo được.
- Khi dự báo giảm, AI chỉ giảm MinSize sau khi qua hold-time/hysteresis và có dữ liệu thật hợp lệ; **giảm MinSize không ép hệ thống terminate ngay** — CPU policy quyết định scale-in phù hợp.
- Trong trường hợp `forecast` lỗi, thiếu data, model hết hạn hoặc AWS API lỗi: **không tự đặt min về mức rủi ro**, giữ baseline/fallback đã thiết kế; log và cảnh báo.
- Cách sửa MinSize thông qua AWS API cần test với policy đang dùng; không được mặc định rằng có nhiều điều khiển capacity là không xung đột.

Tham khảo: [AWS UpdateAutoScalingGroup API](https://docs.aws.amazon.com/autoscaling/ec2/APIReference/API_UpdateAutoScalingGroup.html) và [Target tracking scaling policies](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html).

## 7. Network, security, deploy

### Giới hạn tối thiểu cần thiết

- ALB nhận HTTP/HTTPS từ nơi tạo tải theo Security Group thích hợp.
- Workload EC2 chỉ cho phép lưu lượng ứng dụng từ ALB Security Group; cổng quản trị không mở rộng rãi.
- EC2 bootstrap bằng user data hoặc AMI; `/health` dùng cho target group health check.
- CloudWatch/S3/ASG permissions phân tách: dashboard đọc metrics, controller chỉ sửa ASG chỉ định; dùng IAM roles (không hardcode access keys).
- IAM API/EC2 public networking phải thiết kế theo ngân sách, không tự triển khai NAT Gateway mặc định.
- Bật budget alert; tránh để min/max cao sau demo; Terraform destroy khi không dùng nếu môi trường phù hợp.

### Cấu trúc mã nguồn tương lai (dự kiến, **chưa tồn tại**)

```text
frontend/       # React admin dashboard
backend/        # FastAPI management API
workload/       # Demo web app chạy trong ASG
ml/             # Dataset preprocessing, train, evaluate
controller/     # Lambda handlers, AWS Boto3, guardrails
infra/          # Terraform modules/environment
experiments/    # k6 scripts + raw results + notebooks
```

## 8. API contract mẫu (chưa triển khai)

| Method | Endpoint | Vai trò |
| --- | --- | --- |
| `GET` | `/api/overview` | Tổng quan EC2/ASG và metrics |
| `GET` | `/api/metrics?from=...&to=...` | Time series chuẩn hóa |
| `GET` | `/api/forecast` | Dự báo gần nhất + confidence metadata |
| `GET` | `/api/scaling-events` | Lịch sử thay đổi capacity |
| `GET` | `/api/mode` | Chế độ hệ thống |
| `POST` | `/api/mode` | Đổi mode (admin-only, audited) |

Cần bổ sung schema JSON, validation, auth, phân trang, rate limiting trước khi phát hành API thật.

## 9. Những quyết định kiến trúc còn mở

- Region, instance type, AMI, VPC/subnets, số AZ, cấu hình chi phí.
- Frontend và management API host ở đâu; cách xác thực người dùng quản trị.
- Cách collector được lịch chạy và lưu dataset; khoảng lấy dữ liệu chuẩn.
- Workload benchmark nào vừa thể hiện CPU-bound vừa nhận đủ request.
- Phương pháp đo instance warmup/ALB registration trước khi chọn horizon.
- Controller ghi trực tiếp MinSize hay tạo scheduled action cho một số trường hợp.
