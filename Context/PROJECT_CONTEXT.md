# PROJECT CONTEXT — CloudScale AI

> **Vai trò:** Nguồn ngữ cảnh trung tâm để tiếp tục dự án sau khi đổi phiên chat, đổi máy hoặc đổi AI coding agent.  
> **Cập nhật:** 2026-10-22.  
> **Trạng thái tổng thể:** Lập kế hoạch, chưa có bằng chứng triển khai thực tế.

## 1. Bối cảnh và mục tiêu

- Người thực hiện là sinh viên Công nghệ thông tin, làm đồ án cơ sở với định hướng phát triển tiếp thành đồ án chuyên ngành.
- Đề tài đang bàn: **Auto Scaling hệ thống Web**; giai đoạn chuyên ngành bổ sung **AI dự đoán traffic để chủ động mở rộng tài nguyên**.
- **Điều kiện bắt buộc được yêu cầu:** sử dụng **AWS trước tiên** làm nền tảng cloud.
- Có mong muốn thiết kế UI/UX đẹp, trực quan, phù hợp dashboard chuyên nghiệp để trình bày và bảo vệ đề tài.
- Tên **CloudScale AI** là tên làm việc được đề xuất, **chưa phải tên đề tài do khoa duyệt**.

## 2. Yêu cầu gốc từ người thực hiện

### Đồ án cơ sở

**Yêu cầu:** Hệ thống tự động tăng/giảm server.

**Các bước được nêu:**
1. Tạo Launch Template.
2. Tạo Auto Scaling Group.
3. Cấu hình scaling policy theo CPU.
4. Test tăng tải.

### Đồ án chuyên ngành

**Yêu cầu:** AI dự đoán traffic.

**Các bước được nêu:**
1. Thu thập dữ liệu traffic từ CloudWatch.
2. Huấn luyện model dự đoán traffic.
3. Tạo scaling policy/cơ chế điều khiển dựa trên AI.

## 3. Bảng quyết định

| Mục | Trạng thái | Nội dung | Ghi chú |
| --- | --- | --- | --- |
| Nền tảng cloud | **ĐÃ CHỐT** | AWS | Yêu cầu trực tiếp |
| Định hướng đồ án cơ sở | **ĐÃ CHỐT** | Auto Scaling Web theo CPU | Yêu cầu trực tiếp |
| Định hướng chuyên ngành | **ĐÃ CHỐT** | AI dự đoán traffic và điều khiển scaling | Yêu cầu trực tiếp |
| Tech Stack Cinema Workload | **ĐÃ CHỐT** | Next.js 14 (App Router) + TS + Tailwind | Xử lý SSR, UI và Route Handlers (/api/*) |
| Database & ORM | **ĐÃ CHỐT** | MySQL (Amazon RDS) + Prisma ORM | SQLite cục bộ; RDS MySQL trên AWS |
| Khóa ghế & Race Condition | **ĐÃ CHỐT** | DB Transaction + Unique Constraint (Showtime, Seat) & Redis SETNX | Chống đặt trùng ghế giữa nhiều EC2 |
| Runtime & Deployment | **ĐÃ CHỐT** | Next.js Standalone Build + PM2 + Nginx (Golden AMI) | Scale-out thần tốc 30s |
| Dashboard Quản trị | **ĐỀ XUẤT** | React + TypeScript + Vite + Recharts | Tách biệt khỏi workload |
| Backend AI Controller | **ĐỀ XUẤT** | FastAPI (Python) + XGBoost + Boto3 | Điều khiển ASG Capacity |
| Hạ tầng | **ĐỀ XUẤT** | EC2, ALB, ASG, CloudWatch, S3, Lambda, EventBridge | Theo từng giai đoạn |
| Sinh tải | **ĐỀ XUẤT** | k6 | Đo lường hiệu năng Auto Scaling |
| Nghiệp vụ workload demo | **ĐÃ CHỐT** | Website bán vé xem phim (CineScale) | Người thực hiện yêu cầu |
| Tên dự án | **TẠM ĐẶT** | CloudScale AI | Đổi được |

**Không được biến “ĐỀ XUẤT” thành “ĐÃ CHỐT” khi chuyển ngữ cảnh.**

## 4. Cách hiểu đúng về hệ thống

Có **hai ứng dụng / luồng khác nhau**:

1. **Web workload cần Auto Scaling**: ứng dụng **bán vé xem phim (Cinema Ticketing App)** chạy trên các EC2 thuộc ASG và phục vụ request qua ALB. Bao gồm các endpoint xem danh sách phim, suất chiếu, sơ đồ ghế và đặt/giữ vé. Đây là đối tượng được đánh giá khả năng tăng/giảm máy chủ.
2. **Dashboard quản trị**: giao diện React gọi Backend FastAPI quản trị để đọc số liệu, xem dự báo, sự kiện và tùy chọn chế độ chạy thử. Dashboard không phải chính là workload phải scale; có thể triển khai tách biệt để tránh mất dashboard khi ASG thay đổi.

Có **hai chính sách/chiến lược so sánh chính**:

- Baseline: CPU Target Tracking trên ASG, phản ứng với tải thực.
- Thực nghiệm: AI dùng dự báo và điều chỉnh capacity chủ động, **không loại bỏ đường dự phòng CPU**.

Có thể thêm AWS Predictive Scaling làm phương pháp đối chiếu thứ ba **nếu đủ dữ liệu, thời gian và chi phí**. AWS hiện có Predictive Scaling riêng; không ghi nhận AI của dự án như một tính năng AWS đã tự phát triển.

## 5. Hiện trạng xác thực tại lần tạo tài liệu

- [x] Đã thống nhất định hướng đề tài qua trao đổi.
- [x] Đã có khuyến nghị stack và sơ đồ kiến trúc ở mức thiết kế.
- [x] Đã lập bộ 7 tài liệu Markdown quản lý ngữ cảnh.
- [x] Đã tạo frontend / backend mã nguồn (Next.js 14 App Router + Prisma ORM + API Routes trong workload/cinescale-app).
- [ ] Đã có AWS account / IAM cấu hình hợp lệ (chưa xác minh).
- [ ] Đã dựng hạ tầng AWS.
- [ ] Đã chạy load test thực tế.
- [ ] Đã có dataset traffic thực.
- [ ] Đã huấn luyện model AI.
- [ ] Đã tích hợp AI Controller với ASG.
- [ ] Đã có dashboard hoạt động và số liệu đánh giá.

> Checkbox `[ ]` là **chưa xác nhận hoàn thành**, không nhất thiết khẳng định tài nguyên tuyệt đối chưa tồn tại bên ngoài tài liệu.

## 6. Các điểm chưa quyết định (không tự đoán)

1. Tên đề tài chính thức, yêu cầu của giảng viên, thời hạn nộp/bảo vệ.
2. Ngân sách AWS và hạn mức tài khoản; region cụ thể; EC2 instance type.
3. Mức Min / Desired / Max của ASG: phương án thử nghiệm ban đầu 1 / 1 / 3, cần kiểm tra quota và chi phí.
4. Phương án public/private networking, chứng chỉ HTTPS, tên miền và cách truy cập dashboard.
5. Đặc tả chi tiết các endpoint workload bán vé xem phim (đã chốt domain là Cinema Ticketing: cần xác định các endpoint xem phim, xem suất chiếu, giữ vé/đặt vé có tải CPU đo được và an toàn).
6. Độ dài dữ liệu traffic đủ cho ML và nguồn dữ liệu bổ sung (sinh tải lặp lại / synthetic có gắn nhãn).
7. Chính sách AI cuối cùng, ngưỡng scale, phương pháp warmup/cooldown, SLO mục tiêu.
8. Quy mô dashboard, quản lý người dùng và mức bảo mật cần chứng minh.

## 7. Những nguyên tắc giữ ngữ cảnh

- Nêu được cái gì **người thực hiện yêu cầu**, cái gì **AI đề xuất**, cái gì **đã được triển khai và kiểm thử**.
- Ưu tiên AWS + kiến trúc đơn giản, thực nghiệm lặp lại được, kiểm soát chi phí.
- Mục tiêu là báo cáo có **số đo**: p95 latency, error rate, số instance, thời gian scale-out, sai số dự báo, mức sử dụng tài nguyên/chi phí ước tính.
- Tránh cấu hình AI làm mất chức năng CPU Target Tracking hoặc gây scale liên tục; luôn có khả năng tắt AI.
- Phân tách kiểm thử offline mô hình và kiểm thử online hạ tầng.
- Giữ nhật ký thay đổi trong `DEVELOPMENT_LOG.md`; không tự điền số liệu kết quả trước khi thực nghiệm.

## 8. Hướng đọc tiếp

- Yêu cầu và tiêu chí đạt → [`REQUIREMENTS.md`](./REQUIREMENTS.md)
- Sơ đồ thành phần và phân tách ứng dụng → [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- Chiến lược AI và an toàn scaling → [`AI_SCALING.md`](./AI_SCALING.md)
- Bước tiếp theo → [`ROADMAP.md`](./ROADMAP.md)
- Công việc đã làm → [`DEVELOPMENT_LOG.md`](./DEVELOPMENT_LOG.md)
