# ROADMAP — Kế hoạch triển khai CloudScale AI

> **Trạng thái:** Kế hoạch gợi ý; **chưa có ngày deadline từ nhà trường**.  
> **Cập nhật:** 2026-10-22.  
> Quy ước: `[ ]` chưa xác nhận hoàn tất; `[x]` có bằng chứng thực hiện trong dự án.

## 0. Milestones tổng quan

| Mốc | Mục tiêu | Điều kiện chuyển mốc |
| --- | --- | --- |
| P0 | Chốt phạm vi, AWS budget và kịch bản demo | Quyết định kỹ thuật ban đầu được ghi lại |
| P1 | Đồ án cơ sở chạy được trên AWS | ALB → ASG → EC2 healthy, có CPU scaling |
| P2 | Có load test & metrics thực | Tái chạy k6 và trích xuất CloudWatch đúng |
| P3 | Có dataset traffic | Pipeline collect → validate → S3 có metadata |
| P4 | Có model XGBoost | Model tốt hơn/không tốt hơn baseline được đo trung thực |
| P5 | Có controller an toàn | Forecast-only → AI active có log và kill switch |
| P6 | Có dashboard UI/UX | Monitoring + Forecast + Events hoạt động |
| P7 | Có thực nghiệm đối chứng | Kết quả CPU-only vs AI có thể kiểm tra lại |
| P8 | Sẵn sàng bảo vệ | Báo cáo + kiến trúc + demo có phương án dự phòng |

## P0 — Chuẩn bị

- [ ] Xác nhận tên đề tài/đề cương và rubric chấm điểm với giảng viên.
- [ ] Chốt loại tài khoản AWS, region và ngân sách tối đa.
- [ ] Thiết lập AWS Budget / cost alerts trước khi tạo tài nguyên.
- [ ] Chọn một instance type phù hợp quota, chi phí và workload.
- [ ] Chốt workload demo (`/health`, endpoint CPU-bound), k6 là công cụ tạo tải chính.
- [ ] Chốt frontend (React + TypeScript đề xuất) và backend (FastAPI đề xuất).
- [ ] Chốt hạ tầng thử nghiệm có thể xóa/dựng lại được.

**Definition of Done:** Có sơ đồ mạng đầu tiên, bảng chi phí ước lượng, policy an toàn chi phí, quyết định ghi trong `PROJECT_CONTEXT.md`.

## P1 — Đồ án cơ sở / hạ tầng AWS

- [ ] Tạo VPC/subnets/SG theo kiến trúc tối thiểu phù hợp budget.
- [ ] Tạo workload API và script khởi động EC2 từ Launch Template.
- [ ] Tạo Target Group và ALB; health check `/health` hoạt động.
- [ ] Tạo ASG, xem các instance mới được đăng ký vào Target Group.
- [ ] Thêm CPU Target Tracking (mục tiêu ban đầu 50–60%, điều chỉnh sau đo).
- [ ] Tạo CloudWatch charts và xác minh trạng thái ASG.
- [ ] Có bằng chứng sự kiện scale-out lẫn scale-in (có thể dùng tải phù hợp CPU).

**Definition of Done:** Endpoint qua ALB vẫn hoạt động trước/sau scaling; logs, cấu hình và ảnh bằng chứng được lưu.

## P2 — Tải giả lập và đo đạc

- [ ] Viết k6 scenario: ổn định / tăng / burst / giảm / spike không báo trước.
- [ ] Lưu timestamp UTC, profile chạy, VUs, request rate, errors, p95.
- [ ] Xác nhận metric ALB RequestCount (sum mỗi phút), CPU, healthy targets, ASG desired/in service.
- [ ] Đo thời gian từ lúc ASG yêu cầu tăng đến lúc instance healthy và nhận request.
- [ ] Xây dựng công thức tạm ước lượng capacity từ benchmark `safe_rpm_per_instance`.

**Definition of Done:** Có thư mục kết quả thô và bảng số liệu có thể kiểm chứng.

## P3 — Dataset ML

- [ ] Tạo script collector CloudWatch; config có region, resource IDs, periods.
- [ ] Phân biệt giá trị không có traffic thật với dữ liệu metric thiếu.
- [ ] Chuẩn hóa timestamp và lưu dataset versioned trên S3.
- [ ] Viết data quality checks + sơ đồ dữ liệu theo `AI_SCALING.md`.
- [ ] Tạo dữ liệu từ nhiều workload patterns; ghi nhãn synthetic/k6 rõ ràng.

**Definition of Done:** Có dataset dùng được, mô tả nguồn, số ngày/mẫu, tỷ lệ missing và kịch bản tải.

## P4 — AI offline

- [ ] Dựng baseline last-value/moving-average.
- [ ] Tạo lag/rolling/time features không leak tương lai.
- [ ] Chia train/val/test theo thời gian, chọn horizon phù hợp warmup.
- [ ] Train XGBoost; lưu version model và mã tái tạo.
- [ ] Đánh giá MAE, RMSE, WAPE/sMAPE và underprediction tại peak.

**Definition of Done:** Dự báo trên holdout test, so baseline ML, có đồ thị actual/predicted thật.

## P5 — AI controller AWS

- [ ] Lambda đọc model artifact + dữ liệu mới nhất, chạy inference.
- [ ] EventBridge định kỳ kích hoạt, có logging + retry/timeout phù hợp.
- [ ] Chế độ `AI_FORECAST_ONLY` chạy ổn định và không sửa AWS.
- [ ] Bổ sung hard capacity limits, stale input checks, hysteresis/cooldown, audit.
- [ ] Cho controller điều chỉnh **minimum capacity floor** trên ASG test bằng Boto3, giữ CPU policy.
- [ ] Kiểm tra AI active, lỗi API, dữ liệu thiếu, model lỗi, trường hợp forecast sai.
- [ ] Kill switch về `CPU_ONLY` và quy trình khôi phục MinSize baseline.

**Definition of Done:** Có log forecast → scaling action → AWS result, tránh lệnh lặp không cần thiết và không vượt giới hạn.

## P6 — Dashboard UI/UX

- [ ] Figma wireframe: Overview / Monitoring / Forecast / Scaling Events / Experiment.
- [ ] Khởi tạo React + Vite + TypeScript, Tailwind, shadcn/ui.
- [ ] FastAPI Management API đọc CloudWatch/ASG/controller events.
- [ ] Vẽ biểu đồ Recharts, hiển thị thời gian + đơn vị rõ ràng.
- [ ] Có UI loading/error/empty, responsive mức cơ bản.
- [ ] Thêm xác thực/ủy quyền trước khi làm chức năng đổi mode thực.
- [ ] So dữ liệu UI với CloudWatch/backend cùng time range.

**Definition of Done:** Dashboard được nối với backend và có thể trình diễn end-to-end, không chỉ dữ liệu mock.

## P7 — Thực nghiệm có đối chứng

- [ ] Đóng băng cấu hình benchmark: EC2 type, ASG MaxSize, load profile, region.
- [ ] Chạy CPU-only và AI_ACTIVE trên cùng kịch bản đã thống nhất.
- [ ] Lặp lại nếu budget cho phép, reset môi trường giữa các lượt.
- [ ] Vẽ instance counts, CPU, request rate, p95, error rate theo cùng timeline.
- [ ] Thống kê instance-minutes / chi phí ước tính và độ chính xác AI.
- [ ] Nêu cả kết quả không như kỳ vọng và giới hạn nghiên cứu.
- [ ] (Tùy chọn) Đối chiếu AWS Predictive Scaling khi đủ lịch sử dữ liệu.

**Definition of Done:** Kết luận dựa trên evidence, không chỉ hình ảnh dashboard.

## P8 — Báo cáo / bảo vệ

- [ ] Sơ đồ kiến trúc và bảng công nghệ nhất quán giữa slide và code.
- [ ] Có demo k6 / timeline ASG; nếu AWS không sẵn sàng có video và logs backup.
- [ ] Tóm tắt đóng góp: mô hình AI tự xây dựng, cách kết hợp fallback, cách đánh giá.
- [ ] Trình bày chi phí và giới hạn (data synthetic, SLO, scaling warmup).
- [ ] Rà security và thu hồi/xóa tài nguyên thử nghiệm sau buổi demo.
- [ ] Đọc lại tất cả file `.md`, đồng bộ trạng thái thực tế.

## Ưu tiên triển khai khi quay lại dự án

1. **Làm xong P0**, nhất là budget + vùng AWS + tải mô phỏng.
2. **P1 trước frontend đẹp**: nếu chưa có một ASG đang scale thật thì dashboard sẽ chỉ là mockup.
3. **P2 trước AI**: không có metrics sạch và đo warmup thì dự báo khó liên hệ với capacity.
4. **P4 offline → P5 forecast-only → P5 AI active**: có kiểm chứng ở từng tầng.
5. Hoàn thiện frontend và báo cáo kết quả song song từ khi đã có API ổn định.

## Rủi ro / phương án dự phòng

| Rủi ro | Giảm thiểu |
| --- | --- |
| AWS tốn chi phí | AWS Budget, ASG MaxSize thấp, giới hạn thời gian test, Terraform destroy |
| CPU không đủ cao để scale | Thiết kế endpoint CPU-bound có giới hạn; profile k6 tăng dần |
| Dữ liệu cho AI quá ít | Thu thập thêm kịch bản qua nhiều ngày, nói rõ synthetic, dùng baseline ML |
| AI báo peak sai | CPU fallback, cap MinSize, cảnh báo, chạy forecast-only trước |
| Dashboard lấy dữ liệu giả khi demo | Gắn nguồn và badge “sample” cho mock; đối chiếu số liệu live |
| AWS API lỗi lúc bảo vệ | Chuẩn bị video/quay màn hình + CloudWatch/K6 logs đã lưu |

**Ghi tiến độ thực tế** ở [`DEVELOPMENT_LOG.md`](./DEVELOPMENT_LOG.md); không tự đánh dấu `[x]` khi chỉ mới viết kế hoạch.
