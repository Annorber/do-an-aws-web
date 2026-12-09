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
