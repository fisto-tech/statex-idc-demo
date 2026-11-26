-- Statex-IDC Product Media Management System
-- Database Schema & Initial Data

-- (Note: If using shared hosting or cPanel, select your database before importing)
-- CREATE DATABASE IF NOT EXISTS `statex_media_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE `statex_media_db`;

-- 1. Admin Users Table
CREATE TABLE IF NOT EXISTS `admin_users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS `categories` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `category_name` VARCHAR(100) NOT NULL UNIQUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Products Table
CREATE TABLE IF NOT EXISTS `products` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `category_id` INT NOT NULL,
    `product_name` VARCHAR(255) NOT NULL UNIQUE,
    `description` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) 
        REFERENCES `categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Product Media Table
-- Strictly enforces: Max 1 Video per product using UNIQUE(product_id, media_type)
CREATE TABLE IF NOT EXISTS `product_media` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT NOT NULL,
    `media_type` ENUM('video') NOT NULL DEFAULT 'video',
    `file_name` VARCHAR(255) NOT NULL,
    `original_name` VARCHAR(255) NOT NULL,
    `file_path` VARCHAR(255) NOT NULL,
    `file_size` BIGINT UNSIGNED NOT NULL,
    `title` VARCHAR(255) NULL,
    `description` TEXT NULL,
    `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_media_product` FOREIGN KEY (`product_id`) 
        REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `uq_product_media_type` UNIQUE (`product_id`, `media_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- Initial Data Seeding
-- ==========================================

-- Default Admin User: admin / 1234
INSERT INTO `admin_users` (`username`, `password`)
VALUES ('admin', '$2y$10$cQXGU4Bhs2Vyi7S2ftTN2elReRtSeLJtXNdp1TYOqSSinYk1lRjtu')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- Categories
INSERT INTO `categories` (`id`, `category_name`) VALUES
(1, 'Automation'),
(2, 'Cotton'),
(3, 'Yarn'),
(4, 'Bio-Tech Instruments')
ON DUPLICATE KEY UPDATE `category_name`=VALUES(`category_name`);

-- Default Products (47 total)
-- 1. Automation
INSERT INTO `products` (`category_id`, `product_name`) VALUES
(1, 'Statex Robatic-Unipack - 909')
ON DUPLICATE KEY UPDATE `product_name`=VALUES(`product_name`);

-- 2. Cotton
INSERT INTO `products` (`category_id`, `product_name`) VALUES
(2, 'Statex - Vegum, Fully Automatic High Volume Instrument'),
(2, 'Statex Compact High-Volume Instrument'),
(2, 'Electrospan'),
(2, 'Statex - Auto Trash Separator'),
(2, 'Statex - Supreme Trash Separator'),
(2, 'Statex - Trash Separator - 600'),
(2, 'Statex - Trash Separator - 400'),
(2, 'Statex - Carry Mic Model - 400'),
(2, 'Statex - Digital Fiber Fineness Tester - 500 Model'),
(2, 'Statex - Fiber Fineness Tester Model - 900 (All Inbuilt)'),
(2, 'Statex - Fiber Bundle Strength Tester'),
(2, 'Statex - Digital Cellular Moisture Meter'),
(2, 'Moisture meter for Cotton kapas'),
(2, 'Moisture meter for Cotton bale'),
(2, 'Statex - Mini Ginning Machine')
ON DUPLICATE KEY UPDATE `product_name`=VALUES(`product_name`);

-- 3. Yarn
INSERT INTO `products` (`category_id`, `product_name`) VALUES
(3, 'Statex – Robotic Hank Analyzer with AI Software'),
(3, 'Transit hank analyzer'),
(3, 'Transit Hank analyzer - Micromatic'),
(3, 'Statex – Micromatic Wrap Block'),
(3, 'Statex – Mechanical Wrap Block'),
(3, 'Statex Yarn Hairiness Tester'),
(3, 'Statex – Weetwo Evenness Tester'),
(3, 'Statex – Evenness Tester 600'),
(3, 'Statex CSP Table Top'),
(3, 'Statex Precision CSP 777'),
(3, 'Statex Combined CSP 789'),
(3, 'Statex universal CSP 2000'),
(3, 'Statex Tensostate – Junior'),
(3, 'Statex Tensostate (Fully automatic Single Yarn Strength Tester)'),
(3, 'Statex Electronic Lea Strength Tester - 505'),
(3, 'Statex – Mechanical Lea Strength Tester 504'),
(3, 'Statex - Auto Twist Tester 609'),
(3, 'Statex - Next Gen Twist Tester'),
(3, 'Statex - Multiple Yarn Twist Tester'),
(3, 'Statex Elegant Wrap Reel'),
(3, 'Statex Electro Mechanical Wrap Reel'),
(3, 'Statex - Synchronised Yarn Appearance Board Winder'),
(3, 'Statex - Fabric Strength Tester'),
(3, 'Statex - Motorised Yarn Appearance Board Winder'),
(3, 'Statex - Carry Splice Strength Tester'),
(3, 'Yarn appearance board winder - ECNO'),
(3, 'Lab data software - CSP')
ON DUPLICATE KEY UPDATE `product_name`=VALUES(`product_name`);

-- 4. Bio-Tech Instruments
INSERT INTO `products` (`category_id`, `product_name`) VALUES
(4, 'DNA/RNA EXTRACTOR HT-900 (Fully automatic compact)'),
(4, 'DNA/RNA EXTRACTOR HT-400 (Semi automatic compact)'),
(4, 'Statex TissueLyser – Model 600 (Bead Beater Instrument)'),
(4, 'Fully Automatic Pipetting - 96')
ON DUPLICATE KEY UPDATE `product_name`=VALUES(`product_name`);

