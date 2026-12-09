# DEVELOPMENT LOG — Nhật ký dự án CloudScale AI

> **Mục đích:** Ghi lại những gì **thực sự xảy ra** trong quá trình phát triển, có bằng chứng và bước tiếp theo.  
> **Nguyên tắc:** Một quyết định thiết kế ≠ đã code; code ≠ đã triển khai; triển khai ≠ đã kiểm thử.

## 2026-10-22 — Khởi tạo bộ tài liệu dự án

**Loại hoạt động:** Lập kế hoạch và tổng hợp ngữ cảnh (không triển khai AWS).

### Đã làm

- Tổng hợp yêu cầu đồ án cơ sở: EC2 Launch Template, ASG, CPU scaling policy, test tăng tải.
- Tổng hợp định hướng chuyên ngành: dữ liệu traffic CloudWatch, mô hình dự đoán, AI-driven scaling.
- Ghi nhận ràng buộc **AWS là nền tảng bắt buộc**.
- Ghi stack **đề xuất**: React + TypeScript + Vite + Tailwind + shadcn/ui + Recharts; Python + FastAPI; XGBoost; CloudWatch; S3; Lambda; EventBridge; Terraform; k6.
- Viết bảy tài liệu: `README.md`, `PROJECT_CONTEXT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `AI_SCALING.md`, `ROADMAP.md`, `DEVELOPMENT_LOG.md`.
- Định hướng kỹ thuật: tách web workload với dashboard quản trị; so sánh CPU-only với Custom AI; CPU policy làm dự phòng, AI ưu tiên thay đổi minimum capacity floor.
- Kiểm tra tài liệu AWS chính thức cho ALB metrics, scaling target tracking, API update ASG và native predictive scaling.

### Chưa làm / không được hiểu nhầm

- **Chưa có xác nhận tạo** AWS account/ALB/ASG/EC2/IAM/S3/Lambda.
- **Chưa có mã nguồn ứng dụng**, chưa chạy Terraform, chưa chạy k6.
- **Chưa có dataset**, model XGBoost, dashboard thực tế hoặc số liệu performance.
- **Chưa có kết quả benchmark hay kết luận AI cải thiện so với CPU.**

### Việc tiếp theo

1. Hoàn thành mốc P0: ngân sách AWS, region, loại EC2, đề cương được duyệt.
2. Lên cấu hình AWS tối thiểu và một workload benchmark có thể tạo tải CPU rõ ràng.
3. Tiếp tục mốc P1 theo `ROADMAP.md`.

### Vấn đề chưa giải quyết

- Ngân sách/quota AWS, deadline và rubric, cách hosting dashboard.

---

## 2026-10-22 — Xác định nghiệp vụ Workload: Website bán vé xem phim

**Mục tiêu:** Chốt nghiệp vụ ứng dụng web chịu tải (workload) trên EC2/ASG.

### Đã thực hiện
- Người thực hiện xác nhận đề tài workload: **Website bán vé xem phim (Cinema Ticketing Website)**.
- Phân tích đặc thù traffic của hệ thống bán vé xem phim:
  - Tải có tính chu kỳ ngày/đêm rõ rệt (thấp ban đêm/sáng sớm, cao vào buổi trưa và đỉnh điểm 19h–22h).
  - Tải cuối tuần (Thứ 6, Thứ 7, Chủ Nhật) cao hơn ngày thường.
  - Tải bùng nổ theo sự kiện (flash sale / mở bán vé sớm các phim bom tấn) tạo đợt spike tức thời — kịch bản lý tưởng để chứng minh ưu thế của AI Predictive Scaling so với CPU Target Tracking đơn thuần.
- Cập nhật tài liệu:
  - `PROJECT_CONTEXT.md`: Ghi nhận `DEC-007`, cập nhật mô tả hệ thống và danh sách việc mở.
  - `ARCHITECTURE.md`: Cập nhật sơ đồ luồng và danh sách endpoint workload (`/health`, `/api/movies`, `/api/showtimes`, `/api/showtimes/{id}/seats`, `/api/bookings/reserve`).
  - `REQUIREMENTS.md`: Bổ sung kịch bản nghiệm thu gắn liền với nghiệp vụ bán vé xem phim.
  - `AI_SCALING.md`: Đưa hành vi lưu lượng bán vé xem phim vào kịch bản mô phỏng k6.

### Quyết định kỹ thuật mới
- **DEC-007**: Chốt nghiệp vụ workload là Website bán vé xem phim.
- Lý do: Phù hợp thực tế, có hành vi traffic giàu tính chu kỳ và các đợt spike mở bán vé, rất thích hợp cho bài toán AI dự đoán lưu lượng.

### Việc tiếp theo
1. Thiết kế chi tiết cấu trúc dữ liệu mô hình rạp/phim/suất chiếu/ghế và cài đặt endpoint CPU-bound an toàn (tính mã vé, hash xác thực).
2. Lên kế hoạch mốc P0 tiếp theo: chốt thông số tài khoản AWS, region, instance type và budget.

---

## 2026-10-22 — Trích xuất Design System từ Stitch và Xây dựng Front-end CineScale

**Mục tiêu:** Trích xuất Design System Obsidian Reserve sang `DESIGN.md` và xây dựng mã nguồn Front-end hoàn chỉnh cho ứng dụng đặt vé xem phim CineScale từ Stitch.

### Đã thực hiện
- Kết nối Stitch MCP (dự án ID `1808889970768621756` — CineScale Cinema Ticketing Platform):
  - Lấy toàn bộ Design Markdown từ `get_project` và ghi ra file `DESIGN.md` tại thư mục gốc.
  - Tải mã nguồn HTML sinh bởi Stitch của màn hình đặt vé xem phim và sơ đồ ghế.
- Xây dựng mã nguồn Front-end hoàn chỉnh tại `workload/frontend/`:
  - `workload/frontend/index.html`: Giao diện đặt vé xem phim điện ảnh sang trọng theo chủ đề Obsidian Reserve (Dark Luxury) với banner Dune: Part Two, bộ chọn suất chiếu, sơ đồ ghế vòm IMAX và bảng thanh toán cố định.
  - `workload/frontend/style.css`: Quy chuẩn màu sắc HSL/Hex, hairline borders, hiệu ứng chuyển động và thanh cuộn tối giản.
  - `workload/frontend/app.js`: Động cơ tương tác Vanilla JS với đầy đủ nghiệp vụ:
    * Chọn ngày chiếu (thay đổi tab ngày).
    * Chọn suất chiếu (14:30, 17:15, 19:45, 21:00, 22:30) kèm phụ thu định dạng (IMAX +$2.00).
    * Sơ đồ ghế tương tác đa tầng (Standard $7.50, VIP Recliner $10.50, Couple Daybed $18.00, ghế đã bán khóa chọn).
    * Tự động tính toán tổng tiền theo thời gian thực (vé, phí tiện ích $1.50, phụ thu IMAX) và hiển thị danh sách chip ghế đã chọn kèm nút xóa nhanh.
    * Đếm ngược thời gian giữ ghế (Hold countdown timer).
    * Modal xác nhận đặt vé (Checkout modal) với mã đặt chỗ ngẫu nhiên (CS-XXXXXX) và mô phỏng giao dịch.
  - `index.html`: File điều hướng ở thư mục gốc để mở nhanh ứng dụng.
- Kiểm thử thực tế bằng Browser Subagent:
  - Khởi động trang web trong trình duyệt thật.
  - Thao tác chọn suất chiếu 19:45, chọn ghế A06, E07, E08 -> giá tiền cập nhật chính xác $24.00.
  - Bấm "Proceed to Checkout" -> Modal hiển thị mã đặt chỗ `CS-735801` và thông tin chi tiết đầy đủ.

### Quyết định kỹ thuật mới
- **DEC-008**: Áp dụng hệ thống thiết kế Obsidian Reserve cho Workload Front-end; tổ chức mã nguồn tại `workload/frontend/`.

---

## Mẫu nhật ký cho các buổi sau (copy và điền)

```markdown
## YYYY-MM-DD — Tên buổi làm việc

**Mục tiêu:** ...

### Đã thực hiện
- ...

### Bằng chứng / file thay đổi
- File/commit: ...
- AWS resource (tên đã ẩn dữ liệu nhạy cảm): ...
- Test command / kết quả định lượng: ...

### Quyết định kỹ thuật mới
- Quyết định: ...
- Lý do: ...
- Ảnh hưởng đến: PROJECT_CONTEXT.md / ARCHITECTURE.md / AI_SCALING.md / REQUIREMENTS.md

### Lỗi / rủi ro đang mở
- ...

### Việc tiếp theo
1. ...
```
---

## 2026-10-22 — Thiết kế & Hoàn thiện Cơ sở Dữ liệu MySQL cho CineScale

**Loại hoạt động:** Thiết kế Kiến trúc Cơ sở Dữ liệu & Triển khai Mã nguồn SQL / Prisma ORM.

### Đã làm

1. **Khởi tạo trọn bộ SQL Scripts (`workload/database/`):**
   - `cinescale_mysql_schema.sql`: 8 bảng quan hệ chuẩn InnoDB, `utf8mb4_unicode_ci`, ràng buộc khóa ngoại, chỉ mục hiệu năng cao, views (`v_showtime_availability`, `v_booking_summary`) và Stored Procedure (`sp_cleanup_expired_holds`).
   - `cinescale_mysql_seed.sql`: Nạp sẵn 7 phim chiếu rạp, phòng chiếu Grand Hall 01, 112 ghế (Standard, VIP, Couple), 8 suất chiếu, 6 combo bắp nước cao cấp, và đơn hàng demo `CS-892401`.
   - `cinescale_mysql_full.sql`: Tệp hợp nhất 1-click import cho MySQL Workbench, CLI hoặc Amazon RDS.
   - `import_mysql.ps1`: Script PowerShell tự động phát hiện MySQL80 service, kiểm tra và import nhanh vào MySQL Server trên Windows.
   - `README.md`: Tài liệu hướng dẫn thiết kế, sơ đồ ERD và cách kết nối Amazon RDS.
2. **Đồng bộ hóa Prisma ORM (`workload/cinescale-app/`):**
   - Cập nhật `prisma/schema.prisma` sang `provider = "mysql"` với các kiểu dữ liệu `@db.Text`, `@db.VarChar` và `@@map` khớp bảng MySQL.
   - Bổ sung model `Concession` và quan hệ `BookingConcession`.
   - Cập nhật `prisma/seed.js` để seed đồng bộ dữ liệu vào MySQL.
   - Cập nhật `.env` mẫu kết nối MySQL Local và Amazon RDS.
3. **Thực hiện Nguyên tắc AWS Concurrency Principle #2:**
   - Cấu hình `UNIQUE KEY uq_showtime_seat (showtime_id, seat_id)` tại tầng Database Engine để loại bỏ triệt để Race Condition khi nhiều EC2 phục vụ cùng lúc.

---

## Sổ quyết định (decision ledger)

| Ngày | ID | Quyết định | Trạng thái | Lý do |
| --- | --- | --- | --- | --- |
| 2026-10-22 | DEC-001 | Sử dụng AWS | **ĐÃ CHỐT** | Người thực hiện yêu cầu |
| 2026-10-22 | DEC-002 | Đồ án cơ sở Auto Scaling theo CPU | **ĐÃ CHỐT VỀ ĐỊNH HƯỚNG** | Đề bài được nêu |
| 2026-10-22 | DEC-003 | Chuyên ngành bổ sung AI dự đoán traffic | **ĐÃ CHỐT VỀ ĐỊNH HƯỚNG** | Đề bài được nêu |
| 2026-10-22 | DEC-004 | React + TypeScript cho UI | **ĐỀ XUẤT** | Dễ làm dashboard trực quan |
| 2026-10-22 | DEC-005 | FastAPI + XGBoost | **ĐỀ XUẤT** | Tập trung Python, ML và AWS |
| 2026-10-22 | DEC-006 | AI điều chỉnh MinSize, giữ CPU fallback | **ĐỀ XUẤT, PHẢI KIỂM THỬ** | Hạn chế tranh chấp điều khiển ASG |
| 2026-10-22 | DEC-007 | Nghiệp vụ workload là Website bán vé xem phim | **ĐÃ CHỐT** | Người thực hiện yêu cầu |
| 2026-10-22 | DEC-008 | Áp dụng hệ thống thiết kế Obsidian Reserve cho Workload Front-end | **ĐÃ CHỐT** | Xuất từ Stitch Project 1808889970768621756 |
| 2026-10-22 | DEC-009 | Cơ sở dữ liệu MySQL 8.0+ / Amazon RDS với InnoDB & Database-level Locking | **ĐÃ TRIỂN KHAI** | Đảm bảo tính nhất quán và chống trùng ghế khi Auto Scaling |

## Hướng dẫn cập nhật

- Khi quyết định đã chốt, đồng bộ trạng thái trong `PROJECT_CONTEXT.md`.
- Khi thay đổi kiến trúc đã được triển khai, cập nhật `ARCHITECTURE.md` và lưu bằng chứng.
- Khi có metrics test, ghi **đơn vị, period, time range, cấu hình** và tham chiếu file dữ liệu; không ghi số liệu chỉ để trang trí.
- Mỗi mốc xong nên đánh dấu `[x]` trong `ROADMAP.md` và thêm link commit/chứng cứ vào mục nhật ký ngày đó.
- Không đưa access key hoặc mật khẩu vào nhật ký.
