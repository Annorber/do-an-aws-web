-- ==============================================================================
-- CINESCALE LUXURY CINEMA PLATFORM — MYSQL DATABASE
-- Character Set: utf8mb4 / Collation: utf8mb4_unicode_ci
-- ==============================================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- ==============================================================================
-- CINESCALE LUXURY CINEMA PLATFORM — MYSQL DATABASE SCHEMA
-- Target Engine: MySQL 8.0+ / Amazon RDS MySQL
-- Architecture: High-Concurrency Auto Scaling Cinema Ticketing Workload
-- Character Set: utf8mb4 / Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- 1. Create Database if not exists
CREATE DATABASE IF NOT EXISTS `cinescale_db`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `cinescale_db`;

-- Drop existing tables in reverse dependency order (safe re-run)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `booking_concessions`;
DROP TABLE IF EXISTS `booking_seats`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `concessions`;
DROP TABLE IF EXISTS `showtimes`;
DROP TABLE IF EXISTS `seats`;
DROP TABLE IF EXISTS `cinema_halls`;
DROP TABLE IF EXISTS `movies`;
DROP VIEW IF EXISTS `v_showtime_availability`;
DROP VIEW IF EXISTS `v_booking_summary`;
SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- TABLE: movies
-- Stores film catalog, media assets, classification, and metadata
-- ==============================================================================
CREATE TABLE `movies` (
    `id` VARCHAR(64) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `synopsis` TEXT NOT NULL,
    `poster_url` VARCHAR(1024) NOT NULL,
    `backdrop_url` VARCHAR(1024) DEFAULT NULL,
    `director` VARCHAR(255) NOT NULL,
    `cast` TEXT NOT NULL,
    `runtime_mins` INT UNSIGNED NOT NULL DEFAULT 120,
    `rating` VARCHAR(16) NOT NULL DEFAULT 'T16',  -- P, K, T13, T16, T18, C
    `genre` VARCHAR(255) NOT NULL,
    `format_tags` VARCHAR(255) NOT NULL DEFAULT '2D Digital', -- 'IMAX Laser 4K, Dolby Atmos'
    `release_date` VARCHAR(32) NOT NULL,
    `is_now_showing` TINYINT(1) NOT NULL DEFAULT 1,
    `imdb_score` DECIMAL(3, 1) DEFAULT 8.5,
    `rotten_score` INT UNSIGNED DEFAULT 90,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_movies_slug` (`slug`),
    INDEX `idx_movies_showing` (`is_now_showing`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: cinema_halls
-- Physical auditoriums inside the cinema complex
-- ==============================================================================
CREATE TABLE `cinema_halls` (
    `id` VARCHAR(64) NOT NULL,
    `name` VARCHAR(128) NOT NULL,            -- e.g. 'Grand Hall 01'
    `format` VARCHAR(128) NOT NULL,          -- e.g. 'IMAX with Laser'
    `total_seats` INT UNSIGNED NOT NULL DEFAULT 112,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: seats
-- Physical seat matrix per auditorium (Standard, VIP, Couple Daybed)
-- ==============================================================================
CREATE TABLE `seats` (
    `id` VARCHAR(32) NOT NULL,               -- e.g. 'A01', 'E07', 'CP1'
    `hall_id` VARCHAR(64) NOT NULL,
    `seat_row` CHAR(2) NOT NULL,             -- 'A', 'B', ... 'H'
    `seat_num` VARCHAR(8) NOT NULL,          -- '01', '07', '14'
    `seat_type` ENUM('STANDARD', 'VIP', 'COUPLE') NOT NULL DEFAULT 'STANDARD',
    `price` DECIMAL(10, 2) NOT NULL DEFAULT 7.50,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`, `hall_id`),
    INDEX `idx_seats_hall` (`hall_id`),
    CONSTRAINT `fk_seats_hall`
        FOREIGN KEY (`hall_id`) REFERENCES `cinema_halls` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: showtimes
-- Specific screening schedule linking a movie to an auditorium
-- ==============================================================================
CREATE TABLE `showtimes` (
    `id` VARCHAR(64) NOT NULL,               -- e.g. 'st-1715', 'st-dune-2000'
    `movie_id` VARCHAR(64) NOT NULL,
    `hall_id` VARCHAR(64) NOT NULL,
    `show_date` VARCHAR(32) NOT NULL,        -- 'Thu, Oct 22' or '2026-10-22'
    `show_time` VARCHAR(16) NOT NULL,        -- '17:15', '19:45'
    `surcharge` DECIMAL(10, 2) NOT NULL DEFAULT 2.00,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_showtimes_movie` (`movie_id`),
    INDEX `idx_showtimes_hall` (`hall_id`),
    INDEX `idx_showtimes_datetime` (`show_date`, `show_time`),
    CONSTRAINT `fk_showtimes_movie`
        FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_showtimes_hall`
        FOREIGN KEY (`hall_id`) REFERENCES `cinema_halls` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: concessions
-- Gourmet F&B concessions & luxury combos
-- ==============================================================================
CREATE TABLE `concessions` (
    `id` VARCHAR(32) NOT NULL,               -- 'fnb-1', 'fnb-2'
    `name` VARCHAR(255) NOT NULL,
    `description` VARCHAR(512) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `category` VARCHAR(64) NOT NULL DEFAULT 'COMBO',
    `image_url` VARCHAR(1024) DEFAULT NULL,
    `is_available` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: bookings
-- Central checkout record for orders
-- ==============================================================================
CREATE TABLE `bookings` (
    `id` VARCHAR(64) NOT NULL,               -- UUID
    `order_id` VARCHAR(32) NOT NULL,         -- e.g. 'CS-892401'
    `showtime_id` VARCHAR(64) NOT NULL,
    `customer_name` VARCHAR(255) NOT NULL,
    `customer_email` VARCHAR(255) NOT NULL,
    `customer_phone` VARCHAR(64) NOT NULL,
    `tickets_total` DECIMAL(10, 2) NOT NULL,
    `fnb_total` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `discount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `total_amount` DECIMAL(10, 2) NOT NULL,
    `status` ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `payment_method` ENUM('CARD', 'MOMO', 'APPLE_PAY', 'SHOPEEPAY') NOT NULL DEFAULT 'CARD',
    `payment_status` ENUM('UNPAID', 'PAID', 'REFUNDED') NOT NULL DEFAULT 'PAID',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `expires_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_bookings_order_id` (`order_id`),
    INDEX `idx_bookings_showtime` (`showtime_id`),
    INDEX `idx_bookings_email` (`customer_email`),
    INDEX `idx_bookings_created` (`created_at`),
    CONSTRAINT `fk_bookings_showtime`
        FOREIGN KEY (`showtime_id`) REFERENCES `showtimes` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: booking_seats
-- Individual seat reservation per showtime.
-- CRITICAL AWS AUTO SCALING CONCURRENCY PRINCIPLE #2:
-- The UNIQUE KEY `uq_showtime_seat` ensures that even when multiple EC2 nodes
-- receive concurrent requests, ONLY ONE TRANSACTION CAN RESERVE A SEAT!
-- ==============================================================================
CREATE TABLE `booking_seats` (
    `id` VARCHAR(64) NOT NULL,
    `booking_id` VARCHAR(64) NOT NULL,
    `showtime_id` VARCHAR(64) NOT NULL,
    `seat_id` VARCHAR(32) NOT NULL,
    `status` ENUM('HOLDING', 'BOOKED') NOT NULL DEFAULT 'HOLDING',
    `price` DECIMAL(10, 2) NOT NULL,
    `locked_until` TIMESTAMP NULL DEFAULT NULL, -- Seat hold TTL (typically 5 mins)
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    -- Database-level race condition prevention across multiple EC2 targets
    UNIQUE KEY `uq_showtime_seat` (`showtime_id`, `seat_id`),
    INDEX `idx_booking_seats_booking` (`booking_id`),
    INDEX `idx_booking_seats_expiry` (`locked_until`),
    CONSTRAINT `fk_bs_booking`
        FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_bs_showtime`
        FOREIGN KEY (`showtime_id`) REFERENCES `showtimes` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- TABLE: booking_concessions
-- Items purchased along with a booking order
-- ==============================================================================
CREATE TABLE `booking_concessions` (
    `id` VARCHAR(64) NOT NULL,
    `booking_id` VARCHAR(64) NOT NULL,
    `concession_id` VARCHAR(32) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `qty` INT UNSIGNED NOT NULL DEFAULT 1,
    `price` DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (`id`),
    INDEX `idx_bc_booking` (`booking_id`),
    CONSTRAINT `fk_bc_booking`
        FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_bc_concession`
        FOREIGN KEY (`concession_id`) REFERENCES `concessions` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- VIEW: v_showtime_availability
-- Aggregates real-time seat availability for showtimes
-- ==============================================================================
CREATE OR REPLACE VIEW `v_showtime_availability` AS
SELECT 
    st.id AS showtime_id,
    m.title AS movie_title,
    ch.name AS hall_name,
    ch.total_seats,
    COUNT(CASE WHEN bs.status = 'BOOKED' THEN 1 END) AS booked_count,
    COUNT(CASE WHEN bs.status = 'HOLDING' AND bs.locked_until > NOW() THEN 1 END) AS holding_count,
    (ch.total_seats - 
     COUNT(CASE WHEN bs.status = 'BOOKED' THEN 1 END) - 
     COUNT(CASE WHEN bs.status = 'HOLDING' AND bs.locked_until > NOW() THEN 1 END)
    ) AS available_seats
FROM `showtimes` st
JOIN `movies` m ON st.movie_id = m.id
JOIN `cinema_halls` ch ON st.hall_id = ch.id
LEFT JOIN `booking_seats` bs ON st.id = bs.showtime_id
GROUP BY st.id, m.title, ch.name, ch.total_seats;

-- ==============================================================================
-- VIEW: v_booking_summary
-- Complete summary of bookings with customer, movie, showtime, and ticket totals
-- ==============================================================================
CREATE OR REPLACE VIEW `v_booking_summary` AS
SELECT 
    b.order_id,
    b.customer_name,
    b.customer_email,
    b.customer_phone,
    m.title AS movie_title,
    ch.name AS hall_name,
    st.show_date,
    st.show_time,
    b.tickets_total,
    b.fnb_total,
    b.discount,
    b.total_amount,
    b.payment_method,
    b.status,
    b.created_at
FROM `bookings` b
JOIN `showtimes` st ON b.showtime_id = st.id
JOIN `movies` m ON st.movie_id = m.id
JOIN `cinema_halls` ch ON st.hall_id = ch.id;

-- ==============================================================================
-- STORED PROCEDURE: sp_cleanup_expired_holds
-- Periodically removes expired seat holds (ran by Event Scheduler or Cron)
-- ==============================================================================
DELIMITER //
CREATE PROCEDURE `sp_cleanup_expired_holds`()
BEGIN
    DELETE FROM `booking_seats`
    WHERE `status` = 'HOLDING' 
      AND `locked_until` IS NOT NULL 
      AND `locked_until` < NOW();
END //
DELIMITER ;

SET NAMES utf8mb4;

-- ==============================================================================
-- CINESCALE LUXURY CINEMA PLATFORM — SEED DATA SCRIPT
-- Populates movies, cinema halls, 112 seats, showtimes, concessions, and demo booking
-- ==============================================================================

USE `cinescale_db`;

-- 1. Insert Movies
INSERT INTO `movies` (`id`, `title`, `slug`, `synopsis`, `poster_url`, `backdrop_url`, `director`, `cast`, `runtime_mins`, `rating`, `genre`, `format_tags`, `release_date`, `is_now_showing`, `imdb_score`, `rotten_score`)
VALUES
(
    'movie-dune-2',
    'Dune: Hành Tinh Cát - Phần 2',
    'dune-part-two',
    'Paul Atreides hợp lực cùng Chani và người Fremen trên hành trình báo thù những kẻ đã hủy hoại gia tộc, đứng trước lựa chọn sinh tử giữa tình yêu và vận mệnh của vũ trụ.',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDujjrckj3QZ7TDuZppqJIX0Wk5MoxRlxuDztnlZ064ZVk9W3sIvBxf5qJR0Iy5BPn1i-rwySYwSxNxhsIsNQaex1C4ClaoAxW30cONUMQx0pX9g82xgWsiIs3p9Pm5_voJxTxSckbQKD2m57fcFgzf0JSKv6SPLSCiebl1dSsCpYKHKADc9FHUX9dZYnGz-p7m4ZRs3x2BcyvAEA9WZBE8o8jfqxdTaciWoZlOG6pEG9StxWSDWwgc',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBmFaTlvKYXQIEMzt3CIzCy2YtOp7rXsxlffV70jxjJJFRI5IXso0BRozEmGjnOZN3JDPECbhJ0RuLHgnYV7MNtiTCpN4rjebgwAGBpUpugkgbdPHEZB81tibYCEKYlP36R9WOkf_3tmV49MnUfDBPAAyoE9hEdG_uiRHWaP0ZHAUJ0OAkqb6o-hFAy8qHj_Ju4ZI3-gVqbSy_0dc_J5owPdHI5X4IR195yEWiFQmC3KR7uzTbiP1-s',
    'Denis Villeneuve',
    'Timothée Chalamet, Zendaya, Rebecca Ferguson, Austin Butler',
    166,
    'T16',
    'Khoa học viễn tưởng / Sử thi',
    'IMAX Laser 4K, Dolby Atmos',
    '2024-03-01',
    1,
    9.2,
    94
),
(
    'movie-oppenheimer',
    'Oppenheimer',
    'oppenheimer',
    'Câu chuyện lịch sử về nhà vật lý lý thuyết J. Robert Oppenheimer, người đóng vai trò then chốt trong Dự án Manhattan phát triển vũ khí hạt nhân đầu tiên của nhân loại.',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCs973CvDX0FhzV3ckUr9rpzjD8y7mTd2UFonmSAsrb-xilzPXhmJX415DYBjyHMA1ohgJ5eXuGPgmwuwBIdc_uiIRpJJWDjMQKS8s7Iv82PhUYMDrzaDS6GYyA2FzNkRGgIfjaQ12MUXHdQeRA020oIM2ocwqzvySttDZ8hjWiuCOY9SUunLB32_1eD-mBg5Zqwd0tI-3ZGFb9cQKzI6ZFoBVYN29PDumTFhXbcGM4n9aCOGbfd7xb',
    NULL,
    'Christopher Nolan',
    'Cillian Murphy, Emily Blunt, Matt Damon, Robert Downey Jr.',
    180,
    'T18',
    'Tiểu sử / Lịch sử / Kịch tính',
    'IMAX 70mm, Dolby Atmos',
    '2023-08-11',
    1,
    8.9,
    93
),
(
    'movie-godzilla-kong',
    'Godzilla x Kong: Đế Chế Mới',
    'godzilla-x-kong',
    'Hai quái thú cổ đại hùng mạnh nhất lịch sử tái xuất cùng nhau để đối đầu với một hiểm họa tiềm ẩn từ Trái Đất Rỗng đe dọa sự tồn vong của toàn nhân loại.',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBoakK9uNJ3BUHoIYUADaKKZmA3HOHnGJZq3RuIH4L4PUCvs-H8gJpBMAzW8WZxfzWJWer4MEIkD0Lhti0-ANlRKMQ7eM8L6eU3jsrhy5gypScsX88T05MBTXrfiYL29Jn1T91Iw2pKwkY5sdPxkX1W8yESBifxS82dN_e38sBZCKf-4BGGNlKG9t6Tqzn9SD_lGolDvHgni781BfbxK9fV2CuLLW8JMUGgJY_22ydmAAxkuQUxdhPa',
    NULL,
    'Adam Wingard',
    'Rebecca Hall, Brian Tyree Henry, Dan Stevens',
    115,
    'T13',
    'Quái thú / Hành động / Phiêu lưu',
    '4DX 3D, ScreenX 270°, IMAX 3D',
    '2024-03-29',
    1,
    6.7,
    72
),
(
    'movie-mai',
    'Mai (Trấn Thành)',
    'mai',
    'Câu chuyện tình yêu đầy trắc trở nhưng sâu lắng của Mai - một người phụ nữ làm nghề mát-xa chịu nhiều định kiến và Dương - chàng nhạc sĩ trẻ phong lưu.',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBOstkD8z6WcvYQHQSC_uan3gFr39cwwNopd0ikUvKLBc_gnYr68d-wOYOKb81QYjNzvdsLOpwZivIDW-zDozMNLImjOPLkVEJCGP2Qc450VE4r1OqQuHFJ-FAXUL4DfzmRjQDgti63aMhCJCIrS3iNugwwfWEwl6Ujdgt1XT6uSL6hEoJYNrOWUElOAHJ2xHBXVJmcDwB1RmDxJ-CLyqPhoEUQIb4QOF8qo8r11ZDWvObKDSoczzoU',
    NULL,
    'Trấn Thành',
    'Phương Anh Đào, Tuấn Trần, Hồng Đào',
    131,
    'T18',
    'Tâm lý / Tình cảm / Xã hội',
    'Dolby Atmos, 2D Digital',
    '2024-02-10',
    1,
    7.5,
    80
),
(
    'movie-kungfu-panda-4',
    'Kung Fu Panda 4',
    'kung-fu-panda-4',
    'Po chuẩn bị trở thành Thủ lĩnh tinh thần của Thung lũng Bình Yên nhưng phải tìm kiếm một Thần Long Đại Hiệp mới trước khi đối đầu với Tắc Kè Bông xảo quyệt.',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCkoy5cg0XVjmCI_4zLeZ_OYNDFtkfrg8JgWMtyFMG_l1sVl0-yNNOeoMc-3nbtzbOGZs4RjGviFx9xduOtW80tOAB6nR_tuwt9QGF-yYUheUhcsw4krBJvBqZmER15KctJmmiP-GzMUZlWJNPZjkIbVrB2ouOVaU0nr8__9commzPtf_Q8CAWzgaLsfnHkE0VKa-kjHghPSAWBxtwlGbQcsXj-AvaXQJqYSWvCDFbesqgB_SjhL-5O',
    NULL,
    'Mike Mitchell',
    'Jack Black, Awkwafina, Viola Davis',
    94,
    'P',
    'Hoạt hình / Hài hước / Võ thuật',
    '2D Lồng tiếng & Phụ đề',
    '2024-03-08',
    1,
    7.1,
    72
),
(
    'movie-exhuma',
    'Exhuma: Quật Mộ Trùng Ma',
    'exhuma',
    'Hai pháp sư, một chuyên gia phong thủy và một nhân viên tang lễ nhận lời khai quật một ngôi mộ bí ẩn tại vùng núi hẻo lánh, giải phóng ác linh cổ xưa.',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCvgkfZOMu8VJEfUrKv8Dr1shB5jVAZZ-l39eQH_eMwYiUd-yjPoSwpLPjClpst4goAkz9YNAvHwyxVyRaBMeqQr1gNzNKykrw3ZFrxvEppfgo5X8TecCtNlPr0byAvori9VYUmSYDv9fUMXsQcPs9zZfVbMyeE1PXEtYkHmDrG4bvCSjsw3uGnY3VXoFougHB227lSJn-3wY4CPQ7pzbjVnBgQ_opGSJHzyr7vqwRVeelpw47mwoyz',
    NULL,
    'Jang Jae-hyun',
    'Choi Min-sik, Kim Go-eun, Lee Do-hyun',
    134,
    'T16',
    'Kinh dị / Tâm linh / Thần bí',
    'IMAX Laser, 2D Digital',
    '2024-03-15',
    1,
    7.4,
    88
),
(
    'movie-furiosa',
    'Furiosa: Câu Chuyện Từ Mad Max',
    'furiosa-mad-max',
    'Thời niên thiếu của nữ chiến binh Furiosa khi bị bắt cóc khỏi Vùng Xanh và phải trải qua muôn vàn gian khổ để tìm đường trở về nhà giữa sa mạc hoang tàn.',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBpvbXQEqYTkWNzaaIc99jxD1fXFjl2rSPa3Jc6LQTuSSPvwQ4NmROX9jb-k4kMKnuVJYLy1E2yMi7eApzNPoarmXwZifPRPBFp_uF9RoBjln4rLy_nfqKdKEV1zi1AmrxxSH1rMylZw3uLEnpJrfQjBS6ou76b9TILsFLXrv0Dd9t5bLq7E0uWvPzPAAGdPBRJ2B7sD4CnSWDyw-hOiNm9iTeygYv21xW6QPq75Gx57jK3bDwBL8vJ',
    NULL,
    'George Miller',
    'Anya Taylor-Joy, Chris Hemsworth, Tom Burke',
    148,
    'T18',
    'Hành động / Hậu tận thế',
    'IMAX Laser 4K, 4DX',
    '2024-05-24',
    1,
    8.1,
    90
);

-- 2. Insert Cinema Halls
INSERT INTO `cinema_halls` (`id`, `name`, `format`, `total_seats`)
VALUES
('hall-01', 'Grand Hall 01', 'IMAX with Laser', 112),
('hall-02', 'Grand Hall 02', 'Dolby Cinema', 112);

-- 3. Insert 112 Seats for Hall 01
-- Rows A - E: Standard ($7.50)
-- Rows F - G: VIP Prime ($10.50)
-- Row H: Couple Daybed ($18.00)
INSERT INTO `seats` (`id`, `hall_id`, `seat_row`, `seat_num`, `seat_type`, `price`)
VALUES
-- Row A (Standard)
('A01', 'hall-01', 'A', '01', 'STANDARD', 7.50), ('A02', 'hall-01', 'A', '02', 'STANDARD', 7.50),
('A03', 'hall-01', 'A', '03', 'STANDARD', 7.50), ('A04', 'hall-01', 'A', '04', 'STANDARD', 7.50),
('A05', 'hall-01', 'A', '05', 'STANDARD', 7.50), ('A06', 'hall-01', 'A', '06', 'STANDARD', 7.50),
('A07', 'hall-01', 'A', '07', 'STANDARD', 7.50), ('A08', 'hall-01', 'A', '08', 'STANDARD', 7.50),
('A09', 'hall-01', 'A', '09', 'STANDARD', 7.50), ('A10', 'hall-01', 'A', '10', 'STANDARD', 7.50),
('A11', 'hall-01', 'A', '11', 'STANDARD', 7.50), ('A12', 'hall-01', 'A', '12', 'STANDARD', 7.50),
('A13', 'hall-01', 'A', '13', 'STANDARD', 7.50), ('A14', 'hall-01', 'A', '14', 'STANDARD', 7.50),

-- Row B (Standard)
('B01', 'hall-01', 'B', '01', 'STANDARD', 7.50), ('B02', 'hall-01', 'B', '02', 'STANDARD', 7.50),
('B03', 'hall-01', 'B', '03', 'STANDARD', 7.50), ('B04', 'hall-01', 'B', '04', 'STANDARD', 7.50),
('B05', 'hall-01', 'B', '05', 'STANDARD', 7.50), ('B06', 'hall-01', 'B', '06', 'STANDARD', 7.50),
('B07', 'hall-01', 'B', '07', 'STANDARD', 7.50), ('B08', 'hall-01', 'B', '08', 'STANDARD', 7.50),
('B09', 'hall-01', 'B', '09', 'STANDARD', 7.50), ('B10', 'hall-01', 'B', '10', 'STANDARD', 7.50),
('B11', 'hall-01', 'B', '11', 'STANDARD', 7.50), ('B12', 'hall-01', 'B', '12', 'STANDARD', 7.50),
('B13', 'hall-01', 'B', '13', 'STANDARD', 7.50), ('B14', 'hall-01', 'B', '14', 'STANDARD', 7.50),

-- Row C (Standard)
('C01', 'hall-01', 'C', '01', 'STANDARD', 7.50), ('C02', 'hall-01', 'C', '02', 'STANDARD', 7.50),
('C03', 'hall-01', 'C', '03', 'STANDARD', 7.50), ('C04', 'hall-01', 'C', '04', 'STANDARD', 7.50),
('C05', 'hall-01', 'C', '05', 'STANDARD', 7.50), ('C06', 'hall-01', 'C', '06', 'STANDARD', 7.50),
('C07', 'hall-01', 'C', '07', 'STANDARD', 7.50), ('C08', 'hall-01', 'C', '08', 'STANDARD', 7.50),
('C09', 'hall-01', 'C', '09', 'STANDARD', 7.50), ('C10', 'hall-01', 'C', '10', 'STANDARD', 7.50),
('C11', 'hall-01', 'C', '11', 'STANDARD', 7.50), ('C12', 'hall-01', 'C', '12', 'STANDARD', 7.50),
('C13', 'hall-01', 'C', '13', 'STANDARD', 7.50), ('C14', 'hall-01', 'C', '14', 'STANDARD', 7.50),

-- Row D (Standard)
('D01', 'hall-01', 'D', '01', 'STANDARD', 7.50), ('D02', 'hall-01', 'D', '02', 'STANDARD', 7.50),
('D03', 'hall-01', 'D', '03', 'STANDARD', 7.50), ('D04', 'hall-01', 'D', '04', 'STANDARD', 7.50),
('D05', 'hall-01', 'D', '05', 'STANDARD', 7.50), ('D06', 'hall-01', 'D', '06', 'STANDARD', 7.50),
('D07', 'hall-01', 'D', '07', 'STANDARD', 7.50), ('D08', 'hall-01', 'D', '08', 'STANDARD', 7.50),
('D09', 'hall-01', 'D', '09', 'STANDARD', 7.50), ('D10', 'hall-01', 'D', '10', 'STANDARD', 7.50),
('D11', 'hall-01', 'D', '11', 'STANDARD', 7.50), ('D12', 'hall-01', 'D', '12', 'STANDARD', 7.50),
('D13', 'hall-01', 'D', '13', 'STANDARD', 7.50), ('D14', 'hall-01', 'D', '14', 'STANDARD', 7.50),

-- Row E (Standard)
('E01', 'hall-01', 'E', '01', 'STANDARD', 7.50), ('E02', 'hall-01', 'E', '02', 'STANDARD', 7.50),
('E03', 'hall-01', 'E', '03', 'STANDARD', 7.50), ('E04', 'hall-01', 'E', '04', 'STANDARD', 7.50),
('E05', 'hall-01', 'E', '05', 'STANDARD', 7.50), ('E06', 'hall-01', 'E', '06', 'STANDARD', 7.50),
('E07', 'hall-01', 'E', '07', 'STANDARD', 7.50), ('E08', 'hall-01', 'E', '08', 'STANDARD', 7.50),
('E09', 'hall-01', 'E', '09', 'STANDARD', 7.50), ('E10', 'hall-01', 'E', '10', 'STANDARD', 7.50),
('E11', 'hall-01', 'E', '11', 'STANDARD', 7.50), ('E12', 'hall-01', 'E', '12', 'STANDARD', 7.50),
('E13', 'hall-01', 'E', '13', 'STANDARD', 7.50), ('E14', 'hall-01', 'E', '14', 'STANDARD', 7.50),

-- Row F (VIP)
('F01', 'hall-01', 'F', '01', 'VIP', 10.50), ('F02', 'hall-01', 'F', '02', 'VIP', 10.50),
('F03', 'hall-01', 'F', '03', 'VIP', 10.50), ('F04', 'hall-01', 'F', '04', 'VIP', 10.50),
('F05', 'hall-01', 'F', '05', 'VIP', 10.50), ('F06', 'hall-01', 'F', '06', 'VIP', 10.50),
('F07', 'hall-01', 'F', '07', 'VIP', 10.50), ('F08', 'hall-01', 'F', '08', 'VIP', 10.50),
('F09', 'hall-01', 'F', '09', 'VIP', 10.50), ('F10', 'hall-01', 'F', '10', 'VIP', 10.50),
('F11', 'hall-01', 'F', '11', 'VIP', 10.50), ('F12', 'hall-01', 'F', '12', 'VIP', 10.50),
('F13', 'hall-01', 'F', '13', 'VIP', 10.50), ('F14', 'hall-01', 'F', '14', 'VIP', 10.50),

-- Row G (VIP)
('G01', 'hall-01', 'G', '01', 'VIP', 10.50), ('G02', 'hall-01', 'G', '02', 'VIP', 10.50),
('G03', 'hall-01', 'G', '03', 'VIP', 10.50), ('G04', 'hall-01', 'G', '04', 'VIP', 10.50),
('G05', 'hall-01', 'G', '05', 'VIP', 10.50), ('G06', 'hall-01', 'G', '06', 'VIP', 10.50),
('G07', 'hall-01', 'G', '07', 'VIP', 10.50), ('G08', 'hall-01', 'G', '08', 'VIP', 10.50),
('G09', 'hall-01', 'G', '09', 'VIP', 10.50), ('G10', 'hall-01', 'G', '10', 'VIP', 10.50),
('G11', 'hall-01', 'G', '11', 'VIP', 10.50), ('G12', 'hall-01', 'G', '12', 'VIP', 10.50),
('G13', 'hall-01', 'G', '13', 'VIP', 10.50), ('G14', 'hall-01', 'G', '14', 'VIP', 10.50),

-- Row H (Couple Daybed CP1 to CP4)
('CP1', 'hall-01', 'H', '01', 'COUPLE', 18.00),
('CP2', 'hall-01', 'H', '02', 'COUPLE', 18.00),
('CP3', 'hall-01', 'H', '03', 'COUPLE', 18.00),
('CP4', 'hall-01', 'H', '04', 'COUPLE', 18.00);

-- 4. Insert Showtimes
INSERT INTO `showtimes` (`id`, `movie_id`, `hall_id`, `show_date`, `show_time`, `surcharge`)
VALUES
('st-1430', 'movie-dune-2', 'hall-01', 'Thu, Oct 22', '14:30', 2.00),
('st-1715', 'movie-dune-2', 'hall-01', 'Thu, Oct 22', '17:15', 2.00),
('st-1945', 'movie-dune-2', 'hall-01', 'Thu, Oct 22', '19:45', 2.00),
('st-2100', 'movie-dune-2', 'hall-01', 'Thu, Oct 22', '21:00', 2.00),
('st-2230', 'movie-dune-2', 'hall-01', 'Thu, Oct 22', '22:30', 2.00),
('st-opp-1900', 'movie-oppenheimer', 'hall-01', 'Thu, Oct 22', '19:00', 3.00),
('st-gk-1845', 'movie-godzilla-kong', 'hall-01', 'Thu, Oct 22', '18:45', 2.50),
('st-mai-2000', 'movie-mai', 'hall-01', 'Thu, Oct 22', '20:00', 1.50);

-- 5. Insert Concessions
INSERT INTO `concessions` (`id`, `name`, `description`, `price`, `category`, `image_url`, `is_available`)
VALUES
('fnb-1', 'IMAX Epic Duo Combo', 'Truffle Popcorn + 2 Signature Sodas + Collectible Dune Tumbler', 14.50, 'COMBO', 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2J9igRG1v-TLg2TWpxSU1JWJoso-iQ2HC7W_ZgEAmroMDX9g0GwTlU-7EPeD4emkFFbHkkHwkUul1DYQjVxmuPH0NaYbzYOzQVMovRj7FTZYwqRIHdVnPbQRSmhjMs3KbExaZsA2-TgmMNnBe9WFjb3-B4bo3_UcmaVLQvIaBmZhhUC4JOHk6sWCAKU6N6xYBRu49C6q1bs5mJRjombzdMUPjrvPY4XtwiBU9aOQNJFGcBoTYhdoW', 1),
('fnb-2', 'Single Cinephile Treat', 'Signature Popcorn + Medium Beverage', 9.50, 'COMBO', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoZnsWXNfkKdpVLOUqGRg58FnB6L2OAOmsVKOx1ZE07rO1U5TeFrwzHRrnEQfL-oqu1BsF-8wzYxs_PeJbe5vID4ralmZu1UuAzr5ftGxE44pQrZXjuxS88SSs2qDDpu0VLyBA_nIGicBXRLuo43FgnUPWLckAlW3DCdetFgyjyl_wGeIpo6P0fxjtIgcWUXaAwOTCNpAx-9uOEwxGXTTwnIKtdwmb3QIBTNXKkCYSkPiCvzBz0CiM', 1),
('fnb-3', 'Artisan Truffle Popcorn', 'Hand-tossed with Black Summer Truffle butter & sea salt', 8.50, 'SNACK', 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1a8w3xYBNe32ThWp--APD51ogPJsOCUZNrch5CpZ5tQs3wkMnZv8wliPEN91i_FK-E3GuilBzn-Dt1w3gX_WIAZjM1J6sCsCz6X5c-LxKLAdLpliYIZPVRvKPY_PLcIWB-LVlrBEVUMeDdOnLukYnuNCLcu-twLNSnm8FhhEjjyjrm2hejzK5CD9Zx97aSm4tVBfYgyN60DDg7oL-HM_Q5_y2USk5qAAuffolh9sVSzmHBz1Y_tIw', 1),
('fnb-4', 'Smoked Jalapeño Queso', 'Artisan corn crisps + warm jalapeño cheese dip', 7.50, 'SNACK', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAQFkC7U_pp7RJF-uu_GMziQV1PFLPhHU6M3liGfXXMLmnnTpRsn2w7G3cq47g1SrXL7k1n6_dGyJwP-YZCLA7gP31W_9aSR9GSp00sXfSzN9IhE8iSc6-Qdtww9hwgLtrAMAkcsJuukFG87__-3YBCZXnBmUMg1I4-JugZrc7t5tabHMvUbj1gTUmtgzsd-h8KFIR0k1rPwTjb6m6wIK0-0FyPZdIlp94l9lYRZODgUIV_7SZ1QK-y', 1),
('fnb-5', 'Gold Class Split Mix', 'Sweet Caramel & White Truffle twin tub', 11.00, 'SNACK', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCVFXsrHMrZAtLqG6DdjodeMRDWMJEzLuIZq9gEEHUtrskDcQVWrN4TXCmgyu5KXtv3Hx6ikIXUg9ITSEByHofX4-kfSZyFZvV1RT-ZceWSXY5xNASWopMx8cngw466vx1iP95owRKxj0L27VvicIj61rF6W_uWsFjZhS0XGiEsk-9iN5NG3gOE3P3YH5f1_MW_SLuPUmsASLyr0_WQ4nzEa32z5769BaAjRJaNCoj5tcrp93ZhwAvx', 1),
('fnb-6', 'Sparkling Hibiscus Tea', 'Cold brewed organic hibiscus & wild berries', 5.50, 'BEVERAGE', 'https://lh3.googleusercontent.com/aida-public/AB6AXuATuMx2popCMi_u6f080XdzTy_XtoYgRyzxgKCa2VFYCLjzI8bOHXroAdEJPEWvGhL_FczfGxTUnVsy1nE5vEpTVIuIy3MsaZaOviTlNCGPCVxVmJILAsQ1XXy6yFKik791ssWkN12fXkLQHi4B3A4v7CSk-vwb8yBKDf3UU2Ly7R0-msA-fmpsEyAdg39W0FWuvqUuqzsDXoTFMHAB-QhSv0sXF-padK_6LMchZwTM1A96HE_QpGBw', 1);

-- 6. Insert Demo Completed Booking (Order # CS-892401)
-- Matches confirmation.html / checkout.html data
INSERT INTO `bookings` (
    `id`, `order_id`, `showtime_id`, `customer_name`, `customer_email`, `customer_phone`, 
    `tickets_total`, `fnb_total`, `discount`, `total_amount`, `status`, `payment_method`, `payment_status`
)
VALUES (
    'bkg-demo-892401',
    'CS-892401',
    'st-1715',
    'Huy Do',
    'huy.do@cinescale.vn',
    '+84 901 234 567',
    21.00,
    14.50,
    0.00,
    35.50,
    'CONFIRMED',
    'CARD',
    'PAID'
);

-- Reserved seats for Demo Booking (E07, E08)
INSERT INTO `booking_seats` (`id`, `booking_id`, `showtime_id`, `seat_id`, `status`, `price`, `locked_until`)
VALUES
('bs-demo-1', 'bkg-demo-892401', 'st-1715', 'E07', 'BOOKED', 10.50, NULL),
('bs-demo-2', 'bkg-demo-892401', 'st-1715', 'E08', 'BOOKED', 10.50, NULL);

-- Reserved concessions for Demo Booking
INSERT INTO `booking_concessions` (`id`, `booking_id`, `concession_id`, `name`, `qty`, `price`)
VALUES
('bc-demo-1', 'bkg-demo-892401', 'fnb-1', 'IMAX Epic Duo Combo', 1, 14.50);
