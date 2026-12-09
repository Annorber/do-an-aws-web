# AI SCALING — Thiết kế mô hình và bộ điều khiển dự báo

> **Trạng thái:** Thiết kế/giả thuyết thực nghiệm, **chưa có mô hình được huấn luyện**.  
> **Mục tiêu:** Dự báo lưu lượng từ CloudWatch, dùng dự báo để tăng minimum capacity trước khi tải lên; vẫn bảo toàn CPU scaling làm fallback.

## 1. Câu hỏi nghiên cứu

> So với Auto Scaling dựa trên CPU, một bộ điều khiển dùng dự đoán traffic có thể giảm độ trễ khi tải tăng nhanh mà không làm tăng chi phí tài nguyên quá mức hay không?

Không mặc định AI luôn tốt hơn. Kết quả phải dựa trên dữ liệu thực nghiệm và có thể kết luận AI chưa cải thiện khi workload không dự đoán được.

## 2. Định nghĩa bài toán ML

- **Đầu vào**: lịch sử traffic (ví dụ 60 phút gần nhất), đặc trưng chu kỳ thời gian, CPU, số target healthy, latency nếu có.
- **Nhãn mục tiêu**: số request **trong tương lai** theo một khoảng thời gian xác định (ví dụ `RequestCount` trong từng phút của 15 phút kế tiếp). Có thể bắt đầu bằng dự báo request/min tại mốc `t+15m`, sau đó mở rộng dự báo peak trong cửa sổ 15 phút.
- **Đầu ra**: lưu lượng dự báo (`requests/min`), timestamp dự báo được tạo và khoảng thời gian hiệu lực.
- **Model ưu tiên**: `XGBRegressor` của XGBoost.
- **Baseline ML**: Naive last-value, moving average và/hoặc seasonal naive. Có baseline mới biết XGBoost có thực sự đem lại lợi ích.

**Định nghĩa traffic nhất quán:** dùng `AWS/ApplicationELB:RequestCount` với statistic `Sum` và period 60 giây, dimension `LoadBalancer`. **Không dùng `RequestCountPerTarget` làm tổng traffic.**

## 3. Dataset schema đề xuất

| Cột | Kiểu / đơn vị | Ghi chú |
| --- | --- | --- |
| `timestamp_utc` | ISO8601 UTC | Mốc bắt đầu/hoặc kết thúc cửa sổ, thống nhất một cách |
| `alb_request_count_1m` | requests / minute | `RequestCount` Sum period=60s |
| `healthy_target_count` | count | Có thể thiếu ở một số thời điểm |
| `asg_in_service_instances` | count | Số EC2 hoạt động |
| `asg_desired_capacity` | count | Capacity mong muốn |
| `ec2_cpu_mean_pct` | % | Dùng thống kê có nguồn/dimensions rõ |
| `target_response_time_p95_s` | seconds | Chỉ đưa vào nếu metric percentile đầy đủ |
| `target_5xx_1m` | count | Số 5xx từ target trong period |
| `scenario_id` | string | Load test scenario nếu dữ liệu tạo ra bằng k6 |
| `is_synthetic` | boolean | Có/không phải traffic tự tạo |

Chỉ lưu dữ liệu công khai/đã ẩn danh; **không lưu IP, thông tin cá nhân hay AWS credentials** trong dataset.

### Công đoạn ETL

1. CloudWatch `GetMetricData` hoặc `GetMetricStatistics` (phương án chọn sau) → lấy metric theo UTC, period, statistic.
2. Đồng bộ mốc phút; phân biệt phút **không có request thật** với **CloudWatch chưa có điểm dữ liệu**.
3. Làm sạch missing/outlier, chuẩn hóa đơn vị; ghi tỷ lệ dữ liệu thiếu.
4. Tính time features: giờ, ngày trong tuần, sin/cos time-of-day.
5. Lag features: `t-1`, `t-5`, `t-15`, `t-30`, rolling mean/std trong quá khứ.
6. Tạo label tương lai với shift **sau** khi sắp xếp dữ liệu thời gian.
7. Lưu CSV/Parquet versioned lên S3 và giữ metadata query.

**Không rò rỉ dữ liệu tương lai:** rolling window chỉ dùng điểm <= `t`; split trước khi fit preprocessors; không random shuffle train/test cho time series.

## 4. Kế hoạch huấn luyện và đánh giá

### Chia tập theo thời gian

- Train → Validation → Test theo thứ tự thời gian (gợi ý 70/15/15, điều chỉnh theo dung lượng thật).
- Với dữ liệu không dài, dùng walk-forward validation/time-series split, tránh đưa thông tin trong horizon của label từ tương lai vào train.
- Giữ nguyên test set cho báo cáo kết quả cuối; không chọn hyperparameter trên test.

### Metrics

- **MAE** (`requests/min`), RMSE (`requests/min`), sMAPE/WAPE có lưu ý vùng traffic bằng 0.
- Peak underprediction và forecast bias: AI dự đoán thiếu peak có thể gây trễ scale-out dù MAE tổng tốt.
- Thời gian inference, tỷ lệ forecast missing/expired, số lần action bị từ chối bởi guardrail.

### Khuyến nghị thực nghiệm
 
- Bắt đầu bằng **mô hình last-value** và XGBoost trên cùng bộ dữ liệu.
- Chạy script k6 mô phỏng **hành vi lưu lượng bán vé xem phim**:
  - Tải chu kỳ ngày/đêm và cuối tuần (buổi sáng thấp, cao điểm trưa 12h và tối 19h–21h, thứ 6 đến Chủ nhật tăng mạnh).
  - Tải bùng nổ theo sự kiện (flash sale / mở bán vé suất chiếu đặc biệt của phim bom tấn tạo spike đột ngột trong 5–15 phút).
  - Tải ổn định → tăng đều → đỉnh ngắn → giảm → spike bất ngờ; tạo nhiều lần lặp.
- Ghi rõ nguồn dữ liệu synthetic do k6 tạo theo mô phỏng bán vé xem phim, không tuyên bố đó là traffic sản xuất thực tế.
- Nếu dữ liệu ít, nói rõ giới hạn khái quát hóa; đừng báo AI có độ chính xác cao trên vài chu kỳ gần giống nhau như khả năng tổng quát.

## 5. Biến traffic thành số instance

Sau **load testing** đo được năng lực an toàn của 1 EC2 (`safe_rpm_per_instance`) dưới giới hạn p95 latency và error rate đã chọn, dùng công thức bước đầu:

```text
predicted_peak_rpm = max forecast_rpm trong cửa sổ cần bảo vệ
capacity_buffer    = hệ số dự phòng, ví dụ 1.20 (phải hiệu chỉnh)
safe_rpm_per_instance = throughput mỗi instance ở mức SLO chấp nhận được

required_instances = ceil(predicted_peak_rpm * capacity_buffer
                          / safe_rpm_per_instance)
min_floor = clamp(required_instances, BASELINE_MIN, ASG_MAX)
```

Các con số **chỉ là ví dụ logic**; không hardcode `safe_rpm_per_instance` trước khi benchmark. Nếu service phụ thuộc database hoặc có nhiều bottleneck, throughput có thể không tuyến tính theo số instance; cần xác minh qua tải nhiều instance.

### Thời điểm đưa quyết định

- Giả sử kiểm thử cho thấy instance mất 4 phút để thành healthy thì horizon dự báo phải **đủ xa trước spike**, có thêm biên an toàn.
- Ưu tiên dự báo đỉnh của cửa sổ sắp tới, không chỉ dự báo 1 điểm để khỏi bỏ lỡ peak.
- Nếu dữ liệu CloudWatch đến trễ, cộng thêm thời gian trễ ingest/chu kỳ Lambda vào lead time.

## 6. Bộ điều khiển AI — cách triển khai an toàn

### Modes

- `CPU_ONLY`: không cho AI sửa ASG; CPU Target Tracking bình thường.
- `AI_FORECAST_ONLY`: tính và lưu dự báo, nhưng **không gọi write API**.
- `AI_ACTIVE`: chạy inference, guardrails, chỉ sửa minimum capacity floor nếu thật sự cần.

### Luồng controller đề xuất

```python
# PSEUDOCODE, không phải code AWS chạy trực tiếp.
if mode != 'AI_ACTIVE':
    log_forecast_without_scaling()
    return

if model_missing_or_stale or metrics_missing_or_stale:
    log_and_alert('invalid input; skip scaling')
    return

proposed_min = clamp(compute_capacity(forecast), BASE_MIN, MAX_SIZE)
current_state = describe_auto_scaling_group()

if proposed_min > current_state.min_size:
    if passes_rate_limit_and_safety_checks():
        update_min_size(proposed_min)  # CPU policy vẫn còn
elif proposed_min < current_state.min_size:
    if sustained_low_forecast_and_actual_load() and passed_hold_time():
        update_min_size(max(BASE_MIN, proposed_min))

log_model_version_forecast_action_and_aws_response()
```

### Những bảo vệ bắt buộc trước AI_ACTIVE

1. **Hard limits** `BASE_MIN <= MinSize <= MaxSize`; không tự tăng MaxSize.
2. **Không giảm capacity dựa riêng vào dự báo**: phải có xác nhận actual CPU/request thấp trong vài chu kỳ và không trong cooldown.
3. **Idempotency**: cùng một quyết định ở một chu kỳ không cập nhật lặp lại ASG không cần thiết.
4. **Staleness**: nếu forecast hoặc CloudWatch cũ, không thực thi; gửi cảnh báo.
5. **IAM least privilege** và allowlist chỉ ASG test; dashboard không có credentials.
6. **Kill switch**: bật `CPU_ONLY`, khôi phục MinSize baseline có kiểm soát và audit.
7. **CloudWatch Logs**: timestamp, forecast, model version, old/new MinSize, reason, response/error.
8. Không đụng DesiredCapacity liên tục khi CPU target tracking cũng đang điều khiển; kiểm thử tương tác giữa các chính sách.

**Cơ chế hiện tại đề xuất:** AI đặt `MinSize` như capacity floor, để CPU policy bảo vệ phản ứng tải. Hạ MinSize **không đồng nghĩa** AWS lập tức hạ DesiredCapacity/terminate. Cần quan sát scale-in thực tế và điều chỉnh chiến lược nếu cần.

Tài liệu kỹ thuật: [UpdateAutoScalingGroup](https://docs.aws.amazon.com/autoscaling/ec2/APIReference/API_UpdateAutoScalingGroup.html), [Target tracking](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html).

## 7. Kế hoạch so sánh nghiên cứu

| Phương án | Đặc điểm | Bắt buộc? |
| --- | --- | --- |
| CPU Target Tracking | Reactive baseline | Có |
| Custom XGBoost Controller | Predictive + CPU fallback | Có |
| AWS native Predictive Scaling | ML built-in AWS, forecast-only/active | Tùy điều kiện |

AWS native Predictive Scaling cần ít nhất khoảng 24h metrics để có forecast, tốt hơn nếu có lịch sử dài đến khoảng 14 ngày; forecast theo giờ cho 48 giờ. Do đó không cam kết so sánh nếu chưa có đủ dữ liệu. Nguồn: [AWS — How predictive scaling works](https://docs.aws.amazon.com/autoscaling/ec2/userguide/predictive-scaling-policy-overview.html).

### Phương pháp kiểm thử có đối chứng

1. Khởi tạo cùng loại EC2, AMI, ASG max, cấu hình ALB, workload, k6 script.
2. Reset môi trường và chờ ổn định giữa lần chạy; kiểm tra loại bỏ tác động của warmup/cooldown và cache.
3. Chạy baseline CPU-only, sau đó AI_ACTIVE với cùng script; thay đổi thứ tự chạy ở các vòng nếu có thể.
4. Ghi CloudWatch/ASG event timeline và k6 report, cùng time range UTC.
5. Tính p95 latency, request failure rate, error count, thời điểm có đủ capacity, instance-minutes.
6. Lặp lại >= 3 lần **nếu ngân sách cho phép**, báo trung bình/phân tán thay vì chọn 1 lần đẹp nhất.

### Những rủi ro khoa học cần báo cáo

- Load test tổng hợp theo chu kỳ dễ làm AI “học thuộc”, không phản ánh workload thực.
- Mô hình dự đoán traffic tốt chưa chắc tiết kiệm chi phí hay cải thiện latency.
- Nếu thời gian khởi động EC2 quá ngắn, reactive scaling có thể gần bằng predictive.
- Nếu MaxSize=3 mà spike vượt khả năng 3 máy, AI không giải quyết được giới hạn vật lý.
- Chi phí AWS bao gồm nhiều thành phần, so sánh chi phí EC2 riêng phải ghi rõ chưa tính ALB/S3/Lambda/CloudWatch.

## 8. Artifact cần có khi hoàn thành

- [ ] Dataset có nhãn, nguồn, mô tả schema và data quality report.
- [ ] Script train/evaluate, requirements lock hoặc env thông tin phiên bản.
- [ ] Model artifact versioned, evaluation metrics trên test theo thời gian.
- [ ] Lambda inference/controller + unit tests + CloudWatch Logs.
- [ ] Dashboard actual/predicted + sự kiện scaling đầy đủ timestamp.
- [ ] Báo cáo đối chứng CPU vs AI; đồ thị tải, instance count, p95/error, chi phí/instance-minutes.

**Hiện trạng:** chưa tích mục nào là hoàn thành.
