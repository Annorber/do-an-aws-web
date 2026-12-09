# CloudScale AI

> **Tên dự kiến:** CloudScale AI — Hệ thống Web Auto Scaling trên AWS tích hợp AI dự đoán lưu lượng truy cập.  
> **Loại dự án:** Đồ án cơ sở → đồ án chuyên ngành (Công nghệ thông tin).  
> **Trạng thái:** Đang lập kế hoạch; **chưa ghi nhận mã nguồn, hạ tầng hoặc mô hình đã triển khai**.  
> **Cập nhật tài liệu:** 2026-10-22.

## 1. Mục tiêu dự án

Triển khai một ứng dụng web trên **Amazon Web Services (AWS)** có khả năng tự mở rộng/thu hẹp số lượng máy chủ dựa trên tải thực tế. Ở giai đoạn chuyên ngành, xây dựng thêm một hệ thống AI dự báo lưu lượng và chủ động chuẩn bị tài nguyên trước đợt tăng tải. Tạo giao diện quản trị để trực quan hóa chỉ số hạ tầng, dự báo và các sự kiện scaling.

**AWS là ràng buộc bắt buộc**; không đổi nhà cung cấp cloud nếu chưa có quyết định mới từ người thực hiện đồ án.

## 2. Phạm vi theo giai đoạn

| Giai đoạn | Trọng tâm | Kết quả mong muốn |
| --- | --- | --- |
| Đồ án cơ sở | EC2 + ALB + Auto Scaling Group + CPU Target Tracking + CloudWatch | Hệ thống tăng/giảm instance khi thay đổi tải; đo được kết quả qua load test |
| Đồ án chuyên ngành | Thu thập traffic, huấn luyện XGBoost, AI Controller, dashboard, thực nghiệm | Dự báo tải và điều chỉnh capacity chủ động; so sánh định lượng với CPU-only |

**Lưu ý:** AWS đã có sẵn Predictive Scaling. Vì vậy điểm nghiên cứu của đồ án chuyên ngành là **mô hình dự đoán và bộ điều khiển AI tự xây dựng**, không phải chỉ bật tính năng ML mặc định của AWS.

## 3. Stack đang được đề xuất

| Lớp | Công nghệ |
| --- | --- |
| Cloud bắt buộc | AWS |
| Compute / Load balancing | EC2, Launch Template, Auto Scaling Group (ASG), Application Load Balancer (ALB) |
| Monitoring | CloudWatch |
| Frontend quản trị | React + TypeScript + Vite |
| UI/UX | Tailwind CSS + shadcn/ui + Lucide React |
| Biểu đồ | Recharts |
| Backend API | Python + FastAPI |
| Giao tiếp frontend–backend | REST + Axios; cân nhắc polling trước khi dùng WebSocket |
| ML | Python + Pandas + Scikit-learn + XGBoost |
| ML artifact / lịch sử | Amazon S3 |
| Thực thi dự báo | Lambda + EventBridge; Boto3 gọi AWS API |
| Infrastructure as Code | Terraform |
| Giả lập tải | k6 (hoặc Locust; chọn một khi bắt đầu) |
| Quản lý nguồn | Git + GitHub |

Các lựa chọn frontend, ML, Terraform là **đề xuất kỹ thuật hiện tại**, chưa đồng nghĩa đã được xây dựng hay cài đặt. Có thể điều chỉnh khi làm rõ yêu cầu nhà trường và chi phí.

## 4. Cấu trúc tài liệu

```text
CloudScale-AI/
├── README.md               # Giới thiệu, hướng dẫn đọc / khởi động ngữ cảnh
├── PROJECT_CONTEXT.md      # Nguồn sự thật về quyết định, hiện trạng, giả định
├── REQUIREMENTS.md         # Yêu cầu chức năng, phi chức năng, tiêu chí nghiệm thu
├── ARCHITECTURE.md         # Thành phần AWS, web UI, backend, luồng dữ liệu
├── AI_SCALING.md           # Dataset, XGBoost, AI controller, đánh giá mô hình
├── ROADMAP.md              # Các giai đoạn, việc cần làm, tiêu chí hoàn thành
└── DEVELOPMENT_LOG.md      # Nhật ký thay đổi, quyết định và lỗi thực tế
```

Sau này mới bổ sung các thư mục mã nguồn, ví dụ: `frontend/`, `backend/`, `infra/`, `ml/`, `tests/`. **Những thư mục này chưa được tạo bởi bộ tài liệu này.**

## 5. Bắt đầu lại dự án với ChatGPT / AI coding agent

1. Cung cấp `PROJECT_CONTEXT.md` **và** `ROADMAP.md` trước tiên.
2. Nếu thực hiện thay đổi kiến trúc, gửi thêm `ARCHITECTURE.md`.
3. Nếu làm về dự báo hoặc chính sách scaling, gửi thêm `AI_SCALING.md`.
4. Nếu chuẩn bị nghiệm thu/bảo vệ, gửi `REQUIREMENTS.md` cùng kết quả đo thực tế.
5. Yêu cầu AI chỉ coi mục được xác nhận là sự thật; **không giả định checklist chưa đánh dấu là đã làm**.

### Mẫu lời nhắc dùng lại

```text
Đây là dự án CloudScale AI. Hãy đọc PROJECT_CONTEXT.md, ROADMAP.md và
DEVELOPMENT_LOG.md trước khi đưa ra thay đổi. AWS là bắt buộc. Phân biệt
rõ thông tin ĐÃ CHỐT, ĐỀ XUẤT và CHƯA TRIỂN KHAI. Đừng tự tuyên bố đã
thực thi AWS/code nếu chưa có log hoặc bằng chứng. Hãy nêu các bước tiếp
theo, file cần sửa, cách kiểm thử và cập nhật nhật ký khi hoàn tất.
```

## 6. Nguyên tắc vận hành tài liệu

- `PROJECT_CONTEXT.md`: cập nhật khi đổi quyết định hoặc trạng thái tổng quan.
- `REQUIREMENTS.md`: cập nhật khi thêm/bớt yêu cầu và điều kiện đạt.
- `ARCHITECTURE.md` và `AI_SCALING.md`: cập nhật khi thay đổi thiết kế thực sự.
- `ROADMAP.md`: đánh dấu việc **đã được kiểm chứng**, không chỉ vừa viết code.
- `DEVELOPMENT_LOG.md`: mỗi phiên làm việc quan trọng ghi ngày, việc đã làm, bằng chứng, vấn đề và việc tiếp.
- Không đưa access key, mật khẩu, token, `.env` chứa bí mật vào Markdown hay Git. Không lưu tài nguyên thật nhạy cảm trong tài liệu chia sẻ.

## 7. Nguồn tham khảo chính thức

- [Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html)
- [Target tracking scaling policies](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html)
- [ALB CloudWatch metrics](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-cloudwatch-metrics.html)
- [AWS Predictive Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/predictive-scaling-policy-overview.html)

**Điểm bắt đầu công việc:** mở [`ROADMAP.md`](./ROADMAP.md), thực hiện mốc P0 → P1.
