# 🎬 CineScale Cinema — MySQL Database Documentation & Deployment Guide

Tài liệu thiết kế và hướng dẫn triển khai cơ sở dữ liệu **MySQL 8.0+** cho nền tảng đặt vé xem phim trực tuyến **CineScale**, tối ưu hóa cho kiến trúc **AWS Auto Scaling (EC2 + RDS)**.

---

## 📌 1. Danh sách Tệp SQL trong Thư mục `workload/database/`

| Tệp | Mô tả | Cách dùng khuyên nghị |
| :--- | :--- | :--- |
| **`cinescale_mysql_full.sql`** | **Tệp hợp nhất (1-Click Setup)** bao gồm toàn bộ DDL (Schema) + DML (Seed Data) + Views + Stored Procedure | **Khuyên dùng nhất** để khởi tạo database nhanh nhất |
| **`cinescale_mysql_schema.sql`** | Chỉ chứa cấu trúc bảng (DDL), chỉ mục (Indexes), khóa ngoại (Foreign Keys), Views và Stored Procedure | Dùng khi muốn tự tạo bảng riêng |
| **`cinescale_mysql_seed.sql`** | Chứa dữ liệu mẫu (7 phim chiếu rạp, phòng chiếu Grand Hall 01, 112 ghế, lịch chiếu, 6 combo bắp nước, 1 đơn hàng demo) | Chạy sau khi đã chạy file schema |

---

## 🏛️ 2. Mô hình Thực thể & Kiến trúc Bảng (ERD Architecture)

Database `cinescale_db` gồm **8 bảng quan hệ**, lưu trữ theo chuẩn `InnoDB` với bảng mã `utf8mb4_unicode_ci` (hỗ trợ 100% tiếng Việt có dấu):

```
+----------------+          +-------------------+          +-------------------+
|     movies     | 1      N |     showtimes     | N      1 |   cinema_halls    |
+----------------+ -------- +-------------------+ -------- +-------------------+
| id (PK)        |          | id (PK)           |          | id (PK)           |
| title          |          | movie_id (FK)     |          | name              |
| slug (UQ)      |          | hall_id (FK)      |          | format            |
| synopsis       |          | show_date         |          | total_seats (112) |
| poster_url     |          | show_time         |          +-------------------+
| director, cast |          | surcharge         |                    | 1
| runtime_mins   |          +-------------------+                    |
| rating, genre  |                    | 1                            | N
+----------------+                    |                    +-------------------+
                                      |                    |       seats       |
                                      |                    +-------------------+
                                      |                    | id, hall_id (PK)  |
                                      |                    | seat_row, seat_num|
                                      |                    | seat_type, price  |
                                      |                    +-------------------+
                                      |
                                      | 1
                                      | N
                            +-------------------+
                            |     bookings      |
                            +-------------------+
                            | id (PK)           |
                            | order_id (UQ)     |
                            | customer_name     |
                            | customer_email    |
                            | customer_phone    |
                            | tickets_total     |
                            | fnb_total         |
                            | total_amount      |
                            | status, payment   |
                            +-------------------+
                               | 1             | 1
                               | N             | N
         +---------------------+               +---------------------+
         |                                                           |
+----------------------+                                   +-----------------------+
|    booking_seats     |                                   |  booking_concessions  |
+----------------------+                                   +-----------------------+
| id (PK)              |                                   | id (PK)               |
| booking_id (FK)      |                                   | booking_id (FK)       |
| showtime_id (FK)     |                                   | concession_id (FK)    |
| seat_id              |                                   | name, qty, price      |
| status (HOLDING/BOOK)|                                   +-----------------------+
| price, locked_until  |                                               | N
| UQ(showtime, seat)   |                                               | 1
+----------------------+                                   +-----------------------+
                                                           |      concessions      |
                                                           +-----------------------+
                                                           | id (PK)               |
                                                           | name, price, category |
                                                           +-----------------------+
```

### ⚡ Nguyên tắc Chống Trùng Ghế (AWS Concurrency Principle #2)
Tại bảng `booking_seats`, ràng buộc duy nhất cấp cơ sở dữ liệu:
```sql
UNIQUE KEY `uq_showtime_seat` (`showtime_id`, `seat_id`)
```
Đảm bảo rằng khi hệ thống mở rộng lên hàng chục máy ảo EC2 phía sau Application Load Balancer, **không bao giờ có 2 khách hàng đặt cùng 1 ghế tại 1 suất chiếu**, loại bỏ hoàn toàn hiện tượng Race Condition.

---

## 🚀 3. Hướng dẫn Khởi chạy trên Máy Windows Của Bạn

Máy tính của bạn **đã có sẵn MySQL 8.0** tại `C:\Program Files\MySQL\MySQL Server 8.0` và công cụ **MySQL Workbench**.

### Bước 1: Khởi động MySQL Service (nếu đang Stopped)
Mở **PowerShell với quyền Administrator** (Run as Administrator) và chạy:
```powershell
net start MySQL80
```
*(Hoặc nhấn `Win + R` -> gõ `services.msc` -> tìm `MySQL80` -> chuột phải chọn **Start**)*.

### Bước 2: Import Database bằng 1 trong các cách sau:

#### 👉 Cách A: Dùng MySQL Workbench (Giao diện trực quan — Dễ nhất)
1. Mở **MySQL Workbench** từ Start Menu.
2. Nhấp vào kết nối **Local instance MySQL80** và nhập mật khẩu `root`.
3. Nhấn menu **File** -> **Open SQL Script...** (hoặc `Ctrl + Shift + O`).
4. Trỏ đến tệp:
   `c:\Users\dohuy\OneDrive\Desktop\DACN\workload\database\cinescale_mysql_full.sql`
5. Nhấn nút biểu tượng **Tia sét** (Execute) hoặc nhấn `Ctrl + Shift + Enter`.
6. Thông báo thành công: Database `cinescale_db` cùng toàn bộ 8 bảng và dữ liệu mẫu đã được nạp xong!

#### 👉 Cách B: Dùng Command Prompt / PowerShell
Mở PowerShell tại thư mục dự án và chạy:
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < "c:\Users\dohuy\OneDrive\Desktop\DACN\workload\database\cinescale_mysql_full.sql"
```
*(Nhập mật khẩu `root` khi được hỏi).*

#### 👉 Cách C: Dùng Prisma ORM trong `cinescale-app`
Nếu bạn đang ở trong thư mục `workload/cinescale-app`:
```bash
# 1. Cập nhật mật khẩu MySQL vào file .env
# DATABASE_URL="mysql://root:MAT_KHAU_CUA_BAN@localhost:3306/cinescale_db"

# 2. Đẩy cấu trúc bảng lên MySQL
npx prisma db push

# 3. Nạp dữ liệu mẫu
node prisma/seed.js
```

---

## ☁️ 4. Hướng dẫn Kết nối Amazon RDS MySQL (Khi triển khai AWS)

Khi triển khai lên AWS thực tế:
1. Vào AWS Console -> **Amazon RDS** -> **Create database** -> Chọn **MySQL 8.0**.
2. Thiết lập:
   - **DB instance identifier:** `cinescale-mysql-prod`
   - **Master username:** `admin`
   - **Master password:** `<choose-a-unique-strong-password>`
   - **VPC & Security Group:** Cho phép Port `3306` từ Security Group của EC2 Auto Scaling Group.
3. Lấy **Endpoint** của RDS (ví dụ: `cinescale-mysql-prod.c123456789.ap-southeast-1.rds.amazonaws.com`).
4. Cập nhật biến môi trường trên EC2 hoặc trong file `.env`:
   ```bash
   DATABASE_URL="mysql://admin:[MatKhau]@cinescale-mysql-prod.c123456789.ap-southeast-1.rds.amazonaws.com:3306/cinescale_db"
   ```
5. Chạy lệnh import `cinescale_mysql_full.sql` vào RDS thông qua máy chủ EC2 hoặc MySQL Workbench từ xa.

---

## 📊 5. Một số Câu Lệnh Truy Vấn Thường Dùng (Quick Queries)

### Kiểm tra danh sách phim đang chiếu:
```sql
SELECT title, format_tags, runtime_mins, rating, release_date 
FROM movies 
WHERE is_now_showing = 1;
```

### Kiểm tra tình trạng ghế trống theo thời gian thực (qua View):
```sql
SELECT * FROM v_showtime_availability;
```

### Xem toàn bộ thông tin đơn hàng vừa đặt:
```sql
SELECT * FROM v_booking_summary WHERE order_id = 'CS-892401';
```

### Xóa các ghế giữ chỗ đã hết hạn 5 phút:
```sql
CALL sp_cleanup_expired_holds();
```
