# REQUIREMENTS — Yêu cầu CloudScale AI

> **Phiên bản:** 0.1 — đặc tả sơ bộ, chưa được giảng viên/khách hàng phê duyệt.  
> **Cập nhật:** 2026-10-22.  
> Ký hiệu **BẮT BUỘC** = xuất phát từ yêu cầu gốc; **ĐỀ XUẤT** = phục vụ chất lượng đồ án và khả năng bảo vệ.

## 1. Mục tiêu sản phẩm

Xây dựng hệ thống web vận hành trên **AWS** có khả năng tự mở rộng và thu hẹp hạ tầng theo nhu cầu; sau đó thêm một mô hình AI dự đoán lưu lượng và cơ chế scaling chủ động. Chứng minh tính hiệu quả bằng đo đạc có đối chứng.

## 2. Yêu cầu chức năng — Đồ án cơ sở

| ID | Mức độ | Yêu cầu | Điều kiện kiểm chứng |
| --- | --- | --- | --- |
| BASE-01 | BẮT BUỘC | Tạo EC2 Launch Template | EC2 được ASG khởi tạo từ template |
| BASE-02 | BẮT BUỘC | Tạo Auto Scaling Group | Thấy ASG với ngưỡng capacity hợp lệ |
| BASE-03 | BẮT BUỘC | Cấu hình chính sách tăng/giảm dựa trên CPU | Policy hiển thị, có sự kiện scale-out/scale-in |
| BASE-04 | BẮT BUỘC | Test tăng tải | Script load test chạy được, có log số request, thời gian, lỗi |
| BASE-05 | ĐỀ XUẤT | Dùng ALB phân phối traffic và health check | Endpoint vẫn trả lời khi instance mới vào ASG |
| BASE-06 | ĐỀ XUẤT | Theo dõi CloudWatch CPU/ASG/ALB | Có ảnh chụp metric hoặc bản trích số liệu gốc |
| BASE-07 | ĐỀ XUẤT | Kiểm chứng scale-in sau khi tải giảm | Số lượng instance giảm mà không mất khả dụng đáng kể |

### Kịch bản nghiệm thu mẫu (nghiệp vụ bán vé xem phim)

1. Triển khai ứng dụng bán vé xem phim trên ASG; kiểm tra health check `/health` qua ALB.
2. Chạy baseline khi tải xem phim thấp (duyệt danh sách phim/lịch chiếu).
3. Dùng k6 mô phỏng đợt tăng tải đặt vé (ví dụ: mở bán vé phim hot hoặc khung giờ cao điểm cuối tuần), gọi liên tục các API xem sơ đồ ghế và giữ chỗ vé.
4. Theo dõi `CPUUtilization`, `GroupDesiredCapacity`, `GroupInServiceInstances`, số target healthy và p95 latency.
5. Dừng tăng tải, quan sát ASG scale-in tự động khi lượng đặt vé giảm.
6. Lưu kịch bản k6, thời gian đo, cấu hình và chứng cứ vào thư mục thực nghiệm (khi tạo mã nguồn).

**Ví dụ cấu hình thử:** Min=1, Desired=1, Max=3; CPU target 50–60%. Đây là **giả thuyết để thử nghiệm**, không phải cấu hình AWS đã tạo hoặc ngưỡng tối ưu được xác minh.

## 3. Yêu cầu chức năng — Đồ án chuyên ngành

| ID | Mức độ | Yêu cầu | Điều kiện kiểm chứng |
| --- | --- | --- | --- |
| AI-01 | BẮT BUỘC | Lấy dữ liệu traffic từ CloudWatch | Có dataset với timestamp, đơn vị, metric source |
| AI-02 | BẮT BUỘC | Huấn luyện mô hình dự đoán traffic | Có script huấn luyện, model artifact, metric đánh giá |
| AI-03 | BẮT BUỘC | Tác động đến scaling theo dự báo AI | Có nhật ký forecast → hành động ASG và phản hồi AWS |
| AI-04 | ĐỀ XUẤT | Có chế độ chỉ dự báo, không thực thi | Chạy inference mà không sửa capacity |
| AI-05 | ĐỀ XUẤT | CPU policy tiếp tục đảm nhận phản ứng với tải bất ngờ | Thử nghiệm spike ngoài dự báo không vô hiệu hóa ASG |
| AI-06 | ĐỀ XUẤT | Giao diện điều hành + biểu đồ | Xem actual vs forecast, CPU, instance, lịch sử scaling |
| AI-07 | ĐỀ XUẤT | So sánh CPU-only vs Custom AI | Bảng số liệu trên cùng workload/kịch bản, cấu hình tương đương |
| AI-08 | TÙY CHỌN | So sánh với AWS native Predictive Scaling | Có đủ dữ liệu và bằng chứng kết quả hợp lệ |

## 4. Phạm vi dashboard UI/UX (đề xuất)

- Trang **Overview**: trạng thái hệ thống, instance active / desired, CPU, RPS/requests-per-minute, tỷ lệ lỗi.
- Trang **Monitoring**: biểu đồ traffic, latency, CPU, quy mô ASG theo thời gian.
- Trang **Forecast**: actual vs predicted, thời điểm dự báo, sai số đã biết.
- Trang **Scaling Events**: dự báo nào dẫn đến quyết định gì, API thành công/thất bại, lý do bỏ qua.
- Trang **Experiment**: chọn chế độ thí nghiệm an toàn (`CPU_ONLY`, `AI_FORECAST_ONLY`, `AI_ACTIVE`) và xem kết quả có gắn mốc thời gian.
- Trang **Settings / Safety**: hiển thị giới hạn capacity, chỉ cho phép lệnh điều khiển với người dùng được xác thực và được phân quyền.

**Nguyên tắc:** UI chỉ hiển thị và ra lệnh qua backend, **không** chứa AWS access key và không gọi các API AWS đặc quyền trực tiếp từ trình duyệt.

## 5. Yêu cầu phi chức năng

| ID | Nhóm | Điều kiện mong muốn |
| --- | --- | --- |
| NFR-01 | Cloud | Toàn bộ workload hạ tầng Auto Scaling thực nghiệm chạy trên AWS |
| NFR-02 | An toàn | IAM role tối thiểu; secrets không commit; chỉ backend/controller được phép sửa ASG |
| NFR-03 | Kiểm soát chi phí | Budget/alert; giới hạn MaxSize; dọn tài nguyên sau thí nghiệm |
| NFR-04 | Quan sát | Lưu timestamp UTC, region, kịch bản tải, metric names và đơn vị |
| NFR-05 | Tái lập | Code, cấu hình, dataset (đã ẩn danh nếu cần), seed, phiên bản thư viện và test plan được lưu |
| NFR-06 | Độ tin cậy | Thiếu dữ liệu/model lỗi thì không đẩy lệnh scaling bất thường; CPU fallback vẫn hoạt động |
| NFR-07 | UI/UX | Có trạng thái loading/error/empty, khả năng responsive cơ bản và chú giải đơn vị biểu đồ |
| NFR-08 | Khoa học | Không sử dụng dữ liệu tương lai để dự báo quá khứ; so sánh cùng điều kiện tải |

### Chỉ số đánh giá cần thu thập

1. **Forecast:** MAE, RMSE, sMAPE (hoặc WAPE; tránh MAPE khi traffic bằng 0).
2. **Độ ổn định hệ thống:** latency p50/p95, error rate, HTTP 5xx, tỷ lệ request thành công.
3. **Scaling:** số lần scale-out/scale-in, thời gian instance ready, độ trễ giữa spike và đáp ứng capacity.
4. **Tài nguyên:** instance-minutes, CPU usage, chi phí ước tính theo bảng giá/thời gian thực tế.
5. **Tính tái lập:** cùng script k6, máy EC2, AMI, region, ngưỡng và thời lượng tải cho các chế độ.

**Chưa có ngưỡng SLO bắt buộc** (ví dụ p95 < 500ms); chỉ đưa ngưỡng vào khi đo được và xác nhận bối cảnh workload.

## 6. Ngoài phạm vi phiên bản đầu

- Kubernetes / EKS, kiến trúc microservices, nhiều cloud providers.
- Hệ thống thanh toán/người dùng phức tạp hoặc ứng dụng thương mại thực thụ.
- Deep Learning tốn tài nguyên khi XGBoost và baseline đã đủ làm thực nghiệm.
- RDS, NAT Gateway, SageMaker được xem xét chỉ nếu có lý do rõ ràng; không đưa vào mặc định.
- Cam kết ứng dụng chạy 24/7 hoặc “zero downtime” khi chưa kiểm thử và chưa có kinh phí.

## 7. Ma trận nghiệm thu và chứng cứ

| Kết quả | Bằng chứng cần lưu |
| --- | --- |
| CPU Auto Scaling hoạt động | ASG scaling activity + CloudWatch CPU + k6 report |
| Dự báo AI chạy được | Dataset gốc + script train + artifact + kết quả test theo thời gian |
| AI chủ động scaling | Forecast timestamp + command log + ASG desired/in-service trước và sau |
| Đánh giá công bằng | Scripts tải, cấu hình máy, metric dump, bảng tổng hợp theo từng chế độ |
| Dashboard chính xác | So khớp số trên UI với CloudWatch/backend tại cùng khoảng thời gian |
| An toàn, chi phí | IAM policy review, Budget alarm, MaxSize, tài nguyên được dọn |

## 8. Chưa được xác nhận

- Cần hỏi/đối chiếu **rubric chấm điểm, hạn nộp và phạm vi chính thức**.
- Định nghĩa traffic: ưu tiên `ALB RequestCount` theo thời gian, không nhầm với `RequestCountPerTarget`.
- Có cần cơ sở dữ liệu riêng hay chỉ lưu metrics/artifacts trên S3.
- Các màn hình bắt buộc và cách đăng nhập dashboard.
- Số lượng kịch bản load test và số lần chạy lặp lại đủ cho báo cáo.
