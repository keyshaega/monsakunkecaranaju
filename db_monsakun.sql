-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 19, 2026 at 09:09 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_monsakun`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(80) NOT NULL,
  `detail` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `detail`, `created_at`) VALUES
(1, 1, 'login', 'admin', '2026-12-08 05:52:41'),
(2, 4, 'login', 'rafi', '2026-12-08 05:55:00'),
(3, 4, 'submit_answer', 'Rani dan telur • benar', '2026-12-08 05:56:02'),
(4, 4, 'submit_answer', 'Rani dan telur • salah', '2026-12-08 06:02:33'),
(5, 4, 'submit_answer', 'Kelereng Budi • benar', '2026-12-08 06:39:35'),
(6, 4, 'submit_answer', 'Apel Ibu • benar', '2026-12-08 06:39:53'),
(7, 4, 'submit_answer', 'Balon Dina • benar', '2026-12-08 06:40:09'),
(8, 4, 'submit_answer', 'Pensil Ali • benar', '2026-12-08 06:40:25'),
(9, 4, 'submit_answer', 'Bola Dito • benar', '2026-12-08 06:41:51'),
(10, 4, 'submit_answer', 'Roti Sari • benar', '2026-12-08 06:42:27'),
(11, 4, 'submit_answer', 'Permen Ani • benar', '2026-12-08 06:43:33'),
(12, 4, 'submit_answer', 'Kelereng Beni • benar', '2026-12-08 06:47:51'),
(13, 4, 'login', 'rafi', '2026-12-19 03:42:20'),
(14, 1, 'login', 'admin', '2026-12-19 03:43:13'),
(15, 2, 'login', '198001012005012001', '2026-12-19 03:47:41'),
(16, 1, 'login', 'admin', '2026-12-19 04:05:12'),
(17, 4, 'login', 'rafi', '2026-12-19 04:06:21'),
(18, 1, 'login', 'admin', '2026-12-19 04:11:49'),
(19, 4, 'login', 'rafi', '2026-12-19 04:29:39'),
(20, 4, 'login', 'rafi', '2026-12-19 05:57:40'),
(21, 4, 'login', 'rafi', '2026-12-19 06:00:05'),
(22, 4, 'login', 'rafi', '2026-12-19 07:30:29'),
(23, 7, 'register_student', 'Siswa baru: kemal', '2026-12-19 07:40:42'),
(24, 7, 'login', 'kemal', '2026-12-19 07:40:50');

-- --------------------------------------------------------

--
-- Table structure for table `answer_details`
--

CREATE TABLE `answer_details` (
  `id` int(11) NOT NULL,
  `answer_id` int(11) NOT NULL,
  `stage` tinyint(4) NOT NULL DEFAULT 1,
  `given_answer` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`given_answer`)),
  `is_correct` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `answer_details`
--

INSERT INTO `answer_details` (`id`, `answer_id`, `stage`, `given_answer`, `is_correct`) VALUES
(1, 1, 1, '[1,3,4]', 1),
(2, 2, 1, '[5,3,2]', 0),
(3, 3, 1, '[6,8,9]', 1),
(4, 4, 1, '[11,12,13]', 1),
(5, 5, 1, '[16,17,18]', 1),
(6, 6, 1, '[21,22,23]', 1),
(7, 7, 1, '[41,42]', 1),
(8, 7, 2, '45', 1),
(9, 7, 3, '\"9\"', 1),
(10, 8, 1, '[49,50]', 1),
(11, 8, 2, '54', 1),
(12, 8, 3, '\"5\"', 1),
(13, 9, 1, '[66,67]', 1),
(14, 9, 2, '[\"+\",\"-\"]', 1),
(15, 9, 3, '[\"8\",\"6\"]', 1),
(16, 9, 4, '88', 1),
(17, 10, 1, '[70,71]', 1),
(18, 10, 2, '[\"-\",\"+\"]', 1),
(19, 10, 3, '[\"6\",\"9\"]', 1),
(20, 10, 4, '91', 1);

-- --------------------------------------------------------

--
-- Table structure for table `attempt_sessions`
--

CREATE TABLE `attempt_sessions` (
  `id` char(36) NOT NULL,
  `student_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `started_at` datetime NOT NULL DEFAULT current_timestamp(),
  `hints_used` int(11) NOT NULL DEFAULT 0,
  `wrong_checks` int(11) NOT NULL DEFAULT 0,
  `submitted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attempt_sessions`
--

INSERT INTO `attempt_sessions` (`id`, `student_id`, `question_id`, `started_at`, `hints_used`, `wrong_checks`, `submitted_at`) VALUES
('02ac206f-6045-4ac8-af2a-20fc27185f40', 4, 1, '2026-12-08 13:02:19', 0, 0, '2026-12-08 13:02:33'),
('03730ecb-c3b5-4e00-9f2d-63ff2f8c7d05', 4, 1, '2026-12-19 13:18:35', 0, 0, NULL),
('113d8196-9ff1-4417-ac26-9c0822fb276e', 4, 2, '2026-12-08 13:18:14', 0, 0, NULL),
('31cdc95c-b486-4437-a3e1-6e95bd9da5d6', 4, 1, '2026-12-08 12:55:24', 0, 0, '2026-12-08 12:56:02'),
('4487d245-a823-4a3c-baaf-9a501af63862', 4, 3, '2026-12-08 13:39:37', 0, 0, '2026-12-08 13:39:53'),
('4767d295-5bec-4dd9-a3bc-ac7e8d51a9b9', 4, 25, '2026-12-08 13:43:35', 0, 1, '2026-12-08 13:47:51'),
('4dd447a5-1920-4ce3-b73c-f5ae367b25ec', 4, 1, '2026-12-19 13:55:50', 0, 0, NULL),
('5f0070e2-0aa7-49b7-87c0-9049e2d94ad0', 4, 1, '2026-12-19 11:06:57', 0, 0, NULL),
('699562e5-c297-4054-9633-e11226ff9e31', 4, 15, '2026-12-08 13:40:27', 1, 1, '2026-12-08 13:41:51'),
('70b73842-7fc9-4823-a04f-eb798299a031', 4, 1, '2026-12-19 13:24:13', 0, 0, NULL),
('7861f731-fa37-4513-a37b-5ac7b9303b38', 4, 24, '2026-12-08 13:42:30', 0, 0, '2026-12-08 13:43:33'),
('95001037-64db-4f2f-bcb8-fc67b7d74344', 4, 16, '2026-12-08 13:41:53', 0, 0, '2026-12-08 13:42:27'),
('ad65f8e2-e9d1-4b5b-9f2c-11818718a533', 4, 5, '2026-12-08 13:40:10', 0, 0, '2026-12-08 13:40:25'),
('ae1b00b5-7fdd-44d9-8ba4-5c01ce50a3ef', 4, 1, '2026-12-08 13:02:33', 0, 0, NULL),
('bb97e850-70cd-46a3-a59b-4666a8b0213c', 4, 2, '2026-12-08 13:39:12', 0, 0, '2026-12-08 13:39:35'),
('d21ddd6d-f76d-4965-9db6-c21eea640d8b', 4, 1, '2026-12-19 13:18:15', 0, 0, NULL),
('dea31449-4f96-4b1b-b39a-25e684fe7ecd', 4, 1, '2026-12-19 11:33:34', 0, 0, NULL),
('df855831-b643-4e50-b3dc-6b79dc5ab101', 4, 4, '2026-12-08 13:39:55', 0, 0, '2026-12-08 13:40:08'),
('fdf44138-51bf-42d6-b7f6-690db6d90823', 4, 1, '2026-12-19 13:00:16', 0, 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`) VALUES
(5, 'Campuran'),
(4, 'Pembagian'),
(2, 'Pengurangan'),
(1, 'Penjumlahan'),
(3, 'Perkalian');

-- --------------------------------------------------------

--
-- Table structure for table `daily_challenges`
--

CREATE TABLE `daily_challenges` (
  `student_id` int(11) NOT NULL,
  `challenge_date` date NOT NULL,
  `claimed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `daily_challenges`
--

INSERT INTO `daily_challenges` (`student_id`, `challenge_date`, `claimed_at`) VALUES
(4, '2026-12-08', '2026-12-08 06:39:53');

-- --------------------------------------------------------

--
-- Table structure for table `learning_progress`
--

CREATE TABLE `learning_progress` (
  `student_id` int(11) NOT NULL,
  `level_id` tinyint(4) NOT NULL,
  `completed_questions` int(11) NOT NULL DEFAULT 0,
  `best_avg_score` decimal(5,2) NOT NULL DEFAULT 0.00,
  `is_unlocked` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `learning_progress`
--

INSERT INTO `learning_progress` (`student_id`, `level_id`, `completed_questions`, `best_avg_score`, `is_unlocked`) VALUES
(4, 1, 5, 100.00, 1),
(4, 2, 2, 93.00, 1),
(4, 3, 2, 98.00, 1),
(5, 1, 0, 0.00, 1),
(5, 2, 0, 0.00, 0),
(5, 3, 0, 0.00, 0),
(6, 1, 0, 0.00, 1),
(6, 2, 0, 0.00, 0),
(6, 3, 0, 0.00, 0),
(7, 1, 0, 0.00, 1),
(7, 2, 0, 0.00, 0),
(7, 3, 0, 0.00, 0);

-- --------------------------------------------------------

--
-- Table structure for table `levels`
--

CREATE TABLE `levels` (
  `id` tinyint(4) NOT NULL,
  `name` varchar(50) NOT NULL,
  `game_type` enum('story_builder','math_detective','math_master') NOT NULL,
  `theme` varchar(100) NOT NULL,
  `unlock_min_score` tinyint(4) NOT NULL DEFAULT 80
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `levels`
--

INSERT INTO `levels` (`id`, `name`, `game_type`, `theme`, `unlock_min_score`) VALUES
(1, 'Story Builder', 'story_builder', 'Kenali dan Susun Cerita', 80),
(2, 'Math Detective', 'math_detective', 'Pahami dan Pecahkan Masalah', 80),
(3, 'Math Master', 'math_master', 'Tantangan dan Ciptakan Cerita', 80);

-- --------------------------------------------------------

--
-- Table structure for table `questions`
--

CREATE TABLE `questions` (
  `id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `story` text NOT NULL,
  `equation` varchar(60) DEFAULT NULL,
  `grade` tinyint(4) NOT NULL,
  `level_id` tinyint(4) NOT NULL,
  `category_id` int(11) NOT NULL,
  `difficulty` enum('easy','medium','hard') NOT NULL DEFAULT 'easy',
  `explanation` text DEFAULT NULL,
  `config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`config`)),
  `status` enum('draft','published') NOT NULL DEFAULT 'published',
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `questions`
--

INSERT INTO `questions` (`id`, `title`, `story`, `equation`, `grade`, `level_id`, `category_id`, `difficulty`, `explanation`, `config`, `status`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Rani dan telur', 'Rani punya telur lalu diberi tambahan.', '4 + 3 = ....', 1, 1, 1, 'easy', 'Rani punya 4 telur, ditambah 3 telur jadi 7.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(2, 'Kelereng Budi', 'Budi bermain kelereng.', '5 + 2 = ....', 1, 1, 1, 'easy', 'Budi punya 5 kelereng, ditambah 2 jadi 7.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(3, 'Apel Ibu', 'Ibu memetik apel di kebun.', '6 - 2 = ....', 1, 1, 2, 'easy', 'Ibu punya 6 apel, 2 diberikan, sisa 4.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(4, 'Balon Dina', 'Dina membawa balon ke pesta.', '8 - 3 = ....', 1, 1, 2, 'easy', 'Dina punya 8 balon, 3 terbang, sisa 5.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(5, 'Pensil Ali', 'Ali menyiapkan alat tulis.', '3 + 6 = ....', 1, 1, 1, 'easy', 'Ali punya 3 pensil, ditambah 6 jadi 9.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(6, 'Kue Nenek', 'Nenek membuat kue untuk arisan.', '25 + 14 = ....', 2, 1, 1, 'easy', 'Nenek membuat 25 kue, lalu 14 kue lagi. 25 + 14 = 39.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(7, 'Koin Tomi', 'Tomi menabung koin di celengan.', '50 - 20 = ....', 2, 1, 2, 'easy', 'Tomi punya 50 koin, dipakai 20. 50 - 20 = 30.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(8, 'Kue di piring', 'Ibu menyiapkan kue untuk tamu.', '3 × 4 = ....', 3, 1, 3, 'easy', '3 piring masing-masing 4 kue. 3 × 4 = 12 kue.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(9, 'Permen dibagi', 'Ayah membagikan permen kepada anak-anak.', '12 ÷ 3 = ....', 3, 1, 4, 'easy', '12 permen dibagi sama banyak ke 3 anak. 12 ÷ 3 = 4.', '{}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(10, 'Kelereng Budi', 'Budi memiliki 12 kelereng. Ia memberikan 5 kelereng kepada temannya. Berapa kelereng Budi sekarang?', NULL, 2, 2, 2, 'medium', '12 - 5 = 7. Kelereng Budi sekarang 7.', '{\"answer\": 7, \"hints\": {\"1\": \"Cari angka yang disebut di cerita, ya.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(11, 'Stiker Mira', 'Mira punya 15 stiker. Ia juga punya 3 kotak pensil. Kakak memberi 8 stiker lagi. Berapa stiker Mira sekarang?', NULL, 2, 2, 1, 'medium', '15 + 8 = 23. Kotak pensil cuma pengecoh.', '{\"answer\": 23, \"hints\": {\"1\": \"Kotak pensil bukan stiker lho.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(12, 'Kue Ibu', 'Ibu membuat 24 kue. Sebanyak 9 kue dimakan keluarga. Berapa kue yang masih tersisa?', NULL, 2, 2, 2, 'medium', '24 - 9 = 15 kue tersisa.', '{\"answer\": 15, \"hints\": {\"1\": \"Kue yang dimakan membuat jumlahnya berkurang.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(13, 'Buku Rina', 'Rina membaca 18 halaman di pagi hari dan 14 halaman di sore hari. Bukunya tebal 100 halaman. Berapa halaman yang Rina baca hari ini?', NULL, 2, 2, 1, 'medium', '18 + 14 = 32 halaman.', '{\"answer\": 32, \"hints\": {\"1\": \"Tebal buku tidak dipakai untuk menghitung bacaan hari ini.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(14, 'Ayam Pak Tani', 'Pak Tani punya 30 ayam dan 4 ekor kambing. Ia menjual 12 ayam di pasar. Berapa ayam Pak Tani sekarang?', NULL, 2, 2, 2, 'medium', '30 - 12 = 18 ayam.', '{\"answer\": 18, \"hints\": {\"1\": \"Yang ditanya cuma ayam, bukan kambing.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(15, 'Bola Dito', 'Dito punya 6 bola. Ia diberi 3 bola oleh Ayah. Ia juga punya 2 boneka. Berapa bola Dito sekarang?', NULL, 1, 2, 1, 'medium', '6 + 3 = 9. Boneka bukan bola, jadi tidak dihitung.', '{\"answer\": 9, \"hints\": {\"1\": \"Boneka tidak sama dengan bola.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(16, 'Roti Sari', 'Sari punya 9 roti. Ia makan 4 roti. Kemarin ia membeli 5 permen. Berapa roti Sari sekarang?', NULL, 1, 2, 2, 'medium', '9 - 4 = 5. Permen tidak dihitung karena yang ditanya roti.', '{\"answer\": 5, \"hints\": {\"1\": \"Yang ditanya hanya roti.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(17, 'Buku Perpustakaan', 'Ada 4 rak buku. Tiap rak berisi 6 buku. Perpustakaan punya 2 meja baca. Berapa buku semuanya?', NULL, 3, 2, 3, 'medium', '4 × 6 = 24 buku. Meja baca tidak dihitung.', '{\"answer\": 24, \"hints\": {\"1\": \"Banyak rak dan isi tiap rak adalah angka penting.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(18, 'Jeruk dibagi', 'Bu Lina punya 20 jeruk. Jeruk dibagi sama banyak ke 5 keranjang. Ia membawa 3 tas. Berapa jeruk tiap keranjang?', NULL, 3, 2, 4, 'medium', '20 ÷ 5 = 4 jeruk tiap keranjang. Tas tidak dihitung.', '{\"answer\": 4, \"hints\": {\"1\": \"Dibagi sama banyak berarti pembagian.\", \"2\": \"Ceritanya bertambah, berkurang, dikali, atau dibagi?\", \"3\": \"Hitung pelan-pelan, boleh pakai jari atau gambar.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(19, 'Pensil Ibu', 'Ibu membeli 3 kotak pensil. Setiap kotak berisi 5 pensil. Kemudian, 4 pensil diberikan kepada adik. Berapa pensil yang tersisa?', NULL, 3, 3, 5, 'hard', '3 × 5 = 15, lalu hasil langkah 1 - 4 = 11.', '{\"steps\": [{\"a\": 3, \"b\": 5, \"op\": \"×\", \"result\": 15}, {\"a\": null, \"b\": 4, \"op\": \"-\", \"result\": 11}], \"time_limit_sec\": 180, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(20, 'Permen Dodi', 'Dodi membeli 4 bungkus permen. Tiap bungkus berisi 6 permen. Ia memakan 5 permen. Berapa permen yang tersisa?', NULL, 3, 3, 5, 'hard', '4 × 6 = 24, lalu hasil langkah 1 - 5 = 19.', '{\"steps\": [{\"a\": 4, \"b\": 6, \"op\": \"×\", \"result\": 24}, {\"a\": null, \"b\": 5, \"op\": \"-\", \"result\": 19}], \"time_limit_sec\": null, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(21, 'Jeruk Pak Ali', 'Ada 5 kantong jeruk, tiap kantong berisi 8 jeruk. Pak Ali membeli 3 jeruk lagi. Berapa jeruk Pak Ali sekarang?', NULL, 3, 3, 5, 'hard', '5 × 8 = 40, lalu hasil langkah 1 + 3 = 43.', '{\"steps\": [{\"a\": 5, \"b\": 8, \"op\": \"×\", \"result\": 40}, {\"a\": null, \"b\": 3, \"op\": \"+\", \"result\": 43}], \"time_limit_sec\": null, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(22, 'Kursi Aula', 'Aula punya 6 baris kursi, tiap baris ada 7 kursi. Sebanyak 10 kursi dipinjam kelas lain. Berapa kursi yang tersisa di aula?', NULL, 3, 3, 5, 'hard', '6 × 7 = 42, lalu hasil langkah 1 - 10 = 32.', '{\"steps\": [{\"a\": 6, \"b\": 7, \"op\": \"×\", \"result\": 42}, {\"a\": null, \"b\": 10, \"op\": \"-\", \"result\": 32}], \"time_limit_sec\": 150, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(23, 'Telur Bu Tina', 'Bu Tina membeli 2 rak telur, tiap rak berisi 12 telur. Lalu ia membeli 6 telur lagi. Berapa telur Bu Tina sekarang?', NULL, 3, 3, 5, 'hard', '2 × 12 = 24, lalu hasil langkah 1 + 6 = 30.', '{\"steps\": [{\"a\": 2, \"b\": 12, \"op\": \"×\", \"result\": 24}, {\"a\": null, \"b\": 6, \"op\": \"+\", \"result\": 30}], \"time_limit_sec\": null, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(24, 'Permen Ani', 'Ani punya 5 permen. Kakak memberi 3 permen lagi. Lalu Ani makan 2 permen. Berapa permen Ani sekarang?', NULL, 1, 3, 5, 'hard', '5 + 3 = 8, lalu hasil langkah 1 - 2 = 6.', '{\"steps\": [{\"a\": 5, \"b\": 3, \"op\": \"+\", \"result\": 8}, {\"a\": null, \"b\": 2, \"op\": \"-\", \"result\": 6}], \"time_limit_sec\": null, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(25, 'Kelereng Beni', 'Beni punya 10 kelereng. Ia kalah main dan memberi 4 kelereng. Lalu ia menang 3 kelereng. Berapa kelereng Beni sekarang?', NULL, 1, 3, 5, 'hard', '10 - 4 = 6, lalu hasil langkah 1 + 3 = 9.', '{\"steps\": [{\"a\": 10, \"b\": 4, \"op\": \"-\", \"result\": 6}, {\"a\": null, \"b\": 3, \"op\": \"+\", \"result\": 9}], \"time_limit_sec\": null, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(26, 'Stiker Dina', 'Dina punya 25 stiker. Ia membeli 12 stiker lagi, lalu memberikan 7 stiker kepada adik. Berapa stiker Dina sekarang?', NULL, 2, 3, 5, 'hard', '25 + 12 = 37, lalu hasil langkah 1 - 7 = 30.', '{\"steps\": [{\"a\": 25, \"b\": 12, \"op\": \"+\", \"result\": 37}, {\"a\": null, \"b\": 7, \"op\": \"-\", \"result\": 30}], \"time_limit_sec\": 300, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(27, 'Kursi Kelas', 'Ada 3 baris kursi, tiap baris 5 kursi. Lalu ditambah 6 kursi baru. Berapa kursi semuanya?', NULL, 2, 3, 5, 'hard', '3 × 5 = 15, lalu hasil langkah 1 + 6 = 21.', '{\"steps\": [{\"a\": 3, \"b\": 5, \"op\": \"×\", \"result\": 15}, {\"a\": null, \"b\": 6, \"op\": \"+\", \"result\": 21}], \"time_limit_sec\": null, \"hints\": {\"1\": \"Mulai dari hal yang dihitung pertama kali di cerita.\", \"2\": \"Banyak benda dalam kotak/baris: pakai kali atau bagi?\", \"3\": \"Pakai hasil langkah 1 untuk langkah 2.\", \"4\": \"Jawaban akhir ada di hasil langkah terakhir.\"}}', 'published', 2, '2026-12-08 05:31:36', '2026-12-08 05:31:36');

-- --------------------------------------------------------

--
-- Table structure for table `question_cards`
--

CREATE TABLE `question_cards` (
  `id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `label` char(1) NOT NULL,
  `content` varchar(255) NOT NULL,
  `correct_position` tinyint(4) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `question_cards`
--

INSERT INTO `question_cards` (`id`, `question_id`, `label`, `content`, `correct_position`) VALUES
(1, 1, 'A', 'Rani memiliki 4 telur.', 1),
(2, 1, 'B', 'Rani sekarang memiliki 8 telur.', NULL),
(3, 1, 'C', 'Ayah memberikan 3 telur lagi kepada Rani.', 2),
(4, 1, 'D', 'Rani sekarang memiliki 7 telur.', 3),
(5, 1, 'E', 'Ayah memasak 1 telur milik Rani.', NULL),
(6, 2, 'A', 'Budi memiliki 5 kelereng.', 1),
(7, 2, 'B', 'Budi kehilangan 2 kelereng.', NULL),
(8, 2, 'C', 'Teman memberi Budi 2 kelereng.', 2),
(9, 2, 'D', 'Budi sekarang memiliki 7 kelereng.', 3),
(10, 2, 'E', 'Budi sekarang memiliki 3 kelereng.', NULL),
(11, 3, 'A', 'Ibu memiliki 6 apel.', 1),
(12, 3, 'B', 'Ibu memberikan 2 apel kepada tetangga.', 2),
(13, 3, 'C', 'Ibu sekarang memiliki 4 apel.', 3),
(14, 3, 'D', 'Ibu membeli 2 apel lagi.', NULL),
(15, 3, 'E', 'Ibu sekarang memiliki 8 apel.', NULL),
(16, 4, 'A', 'Dina memiliki 8 balon.', 1),
(17, 4, 'B', 'Tiga balon Dina terbang.', 2),
(18, 4, 'C', 'Dina sekarang memiliki 5 balon.', 3),
(19, 4, 'D', 'Dina sekarang memiliki 11 balon.', NULL),
(20, 4, 'E', 'Dina membeli kue.', NULL),
(21, 5, 'A', 'Ali memiliki 3 pensil.', 1),
(22, 5, 'B', 'Ali menemukan 6 pensil lagi.', 2),
(23, 5, 'C', 'Ali sekarang memiliki 9 pensil.', 3),
(24, 5, 'D', 'Ali sekarang memiliki 3 pensil.', NULL),
(25, 5, 'E', 'Ali menghapus papan tulis.', NULL),
(26, 6, 'A', 'Nenek membuat 25 kue.', 1),
(27, 6, 'B', 'Nenek membuat 14 kue lagi.', 2),
(28, 6, 'C', 'Sekarang Nenek punya 39 kue.', 3),
(29, 6, 'D', 'Sekarang Nenek punya 11 kue.', NULL),
(30, 6, 'E', 'Nenek menjual 14 kue.', NULL),
(31, 7, 'A', 'Tomi menabung 50 koin.', 1),
(32, 7, 'B', 'Tomi membeli mainan seharga 20 koin.', 2),
(33, 7, 'C', 'Koin Tomi sekarang tinggal 30.', 3),
(34, 7, 'D', 'Koin Tomi sekarang menjadi 70.', NULL),
(35, 7, 'E', 'Tomi menerima 20 koin lagi.', NULL),
(36, 8, 'A', 'Ibu menyiapkan 3 piring.', 1),
(37, 8, 'B', 'Setiap piring diisi 4 kue.', 2),
(38, 8, 'C', 'Jadi, semuanya ada 12 kue.', 3),
(39, 8, 'D', 'Jadi, semuanya ada 7 kue.', NULL),
(40, 8, 'E', 'Ibu memakan 3 kue.', NULL),
(41, 9, 'A', 'Ayah punya 12 permen.', 1),
(42, 9, 'B', 'Permen dibagi sama banyak kepada 3 anak.', 2),
(43, 9, 'C', 'Setiap anak mendapat 4 permen.', 3),
(44, 9, 'D', 'Setiap anak mendapat 9 permen.', NULL),
(45, 9, 'E', 'Ayah membeli 3 permen lagi.', NULL),
(46, 19, 'A', 'Kalikan jumlah kotak dengan isi tiap kotak.', 1),
(47, 19, 'B', 'Kurangi dengan pensil untuk adik.', 2),
(48, 19, 'C', 'Bagi pensil sama banyak.', NULL),
(49, 19, 'D', 'Tambahkan pensil baru.', NULL),
(50, 20, 'A', 'Kalikan jumlah bungkus dengan isi tiap bungkus.', 1),
(51, 20, 'B', 'Kurangi dengan permen yang dimakan.', 2),
(52, 20, 'C', 'Tambahkan permen dari teman.', NULL),
(53, 20, 'D', 'Bagi permen untuk 4 orang.', NULL),
(54, 21, 'A', 'Kalikan jumlah kantong dengan isi tiap kantong.', 1),
(55, 21, 'B', 'Tambahkan jeruk yang baru dibeli.', 2),
(56, 21, 'C', 'Kurangi dengan jeruk yang busuk.', NULL),
(57, 21, 'D', 'Bagi jeruk ke 5 anak.', NULL),
(58, 22, 'A', 'Kalikan jumlah baris dengan kursi tiap baris.', 1),
(59, 22, 'B', 'Kurangi dengan kursi yang dipinjam.', 2),
(60, 22, 'C', 'Tambahkan kursi baru.', NULL),
(61, 22, 'D', 'Bagi kursi untuk 6 kelas.', NULL),
(62, 23, 'A', 'Kalikan jumlah rak dengan isi tiap rak.', 1),
(63, 23, 'B', 'Tambahkan telur yang baru dibeli.', 2),
(64, 23, 'C', 'Kurangi dengan telur pecah.', NULL),
(65, 23, 'D', 'Bagi telur untuk 2 tetangga.', NULL),
(66, 24, 'A', 'Tambahkan permen dari kakak.', 1),
(67, 24, 'B', 'Kurangi permen yang dimakan.', 2),
(68, 24, 'C', 'Kalikan jumlah permen.', NULL),
(69, 24, 'D', 'Bagi permen untuk 2 teman.', NULL),
(70, 25, 'A', 'Kurangi kelereng yang kalah.', 1),
(71, 25, 'B', 'Tambahkan kelereng yang menang.', 2),
(72, 25, 'C', 'Kalikan kelereng Beni.', NULL),
(73, 25, 'D', 'Bagi kelereng untuk 3 teman.', NULL),
(74, 26, 'A', 'Tambahkan stiker yang dibeli.', 1),
(75, 26, 'B', 'Kurangi stiker untuk adik.', 2),
(76, 26, 'C', 'Bagi stiker sama banyak.', NULL),
(77, 26, 'D', 'Kalikan jumlah stiker.', NULL),
(78, 27, 'A', 'Kalikan jumlah baris dengan kursi tiap baris.', 1),
(79, 27, 'B', 'Tambahkan kursi baru.', 2),
(80, 27, 'C', 'Kurangi kursi yang rusak.', NULL),
(81, 27, 'D', 'Bagi kursi untuk 3 kelas.', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `question_options`
--

CREATE TABLE `question_options` (
  `id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `stage` tinyint(4) NOT NULL,
  `content` varchar(255) NOT NULL,
  `is_correct` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `question_options`
--

INSERT INTO `question_options` (`id`, `question_id`, `stage`, `content`, `is_correct`) VALUES
(1, 10, 1, '12 kelereng', 1),
(2, 10, 1, '5 kelereng', 1),
(3, 10, 1, '20 kelereng', 0),
(4, 10, 1, '3 kelereng', 0),
(5, 10, 2, '+', 0),
(6, 10, 2, '-', 1),
(7, 10, 2, '×', 0),
(8, 10, 2, '÷', 0),
(9, 11, 1, '15 stiker', 1),
(10, 11, 1, '8 stiker', 1),
(11, 11, 1, '3 kotak pensil', 0),
(12, 11, 1, '20 stiker', 0),
(13, 11, 2, '+', 1),
(14, 11, 2, '-', 0),
(15, 11, 2, '×', 0),
(16, 11, 2, '÷', 0),
(17, 12, 1, '24 kue', 1),
(18, 12, 1, '9 kue', 1),
(19, 12, 1, '12 kue', 0),
(20, 12, 1, '5 piring', 0),
(21, 12, 2, '+', 0),
(22, 12, 2, '-', 1),
(23, 12, 2, '×', 0),
(24, 12, 2, '÷', 0),
(25, 13, 1, '18 halaman', 1),
(26, 13, 1, '14 halaman', 1),
(27, 13, 1, '100 halaman', 0),
(28, 13, 1, '32 halaman', 0),
(29, 13, 2, '+', 1),
(30, 13, 2, '-', 0),
(31, 13, 2, '×', 0),
(32, 13, 2, '÷', 0),
(33, 14, 1, '30 ayam', 1),
(34, 14, 1, '12 ayam', 1),
(35, 14, 1, '4 ekor kambing', 0),
(36, 14, 1, '45 ayam', 0),
(37, 14, 2, '+', 0),
(38, 14, 2, '-', 1),
(39, 14, 2, '×', 0),
(40, 14, 2, '÷', 0),
(41, 15, 1, '6 bola', 1),
(42, 15, 1, '3 bola', 1),
(43, 15, 1, '2 boneka', 0),
(44, 15, 1, '10 bola', 0),
(45, 15, 2, '+', 1),
(46, 15, 2, '-', 0),
(47, 15, 2, '×', 0),
(48, 15, 2, '÷', 0),
(49, 16, 1, '9 roti', 1),
(50, 16, 1, '4 roti', 1),
(51, 16, 1, '5 permen', 0),
(52, 16, 1, '13 roti', 0),
(53, 16, 2, '+', 0),
(54, 16, 2, '-', 1),
(55, 16, 2, '×', 0),
(56, 16, 2, '÷', 0),
(57, 17, 1, '4 rak', 1),
(58, 17, 1, '6 buku tiap rak', 1),
(59, 17, 1, '2 meja baca', 0),
(60, 17, 1, '10 buku', 0),
(61, 17, 2, '+', 0),
(62, 17, 2, '-', 0),
(63, 17, 2, '×', 1),
(64, 17, 2, '÷', 0),
(65, 18, 1, '20 jeruk', 1),
(66, 18, 1, '5 keranjang', 1),
(67, 18, 1, '3 tas', 0),
(68, 18, 1, '15 jeruk', 0),
(69, 18, 2, '+', 0),
(70, 18, 2, '-', 0),
(71, 18, 2, '×', 0),
(72, 18, 2, '÷', 1),
(73, 19, 4, 'Sisa pensil Ibu adalah 11 pensil.', 1),
(74, 19, 4, 'Sisa pensil Ibu adalah 15 pensil.', 0),
(75, 19, 4, 'Sisa pensil Ibu adalah 19 pensil.', 0),
(76, 20, 4, 'Sisa permen Dodi adalah 19 permen.', 1),
(77, 20, 4, 'Sisa permen Dodi adalah 24 permen.', 0),
(78, 20, 4, 'Sisa permen Dodi adalah 29 permen.', 0),
(79, 21, 4, 'Jeruk Pak Ali sekarang ada 43 buah.', 1),
(80, 21, 4, 'Jeruk Pak Ali sekarang ada 40 buah.', 0),
(81, 21, 4, 'Jeruk Pak Ali sekarang ada 37 buah.', 0),
(82, 22, 4, 'Kursi yang tersisa di aula ada 32.', 1),
(83, 22, 4, 'Kursi yang tersisa di aula ada 42.', 0),
(84, 22, 4, 'Kursi yang tersisa di aula ada 52.', 0),
(85, 23, 4, 'Telur Bu Tina sekarang ada 30 butir.', 1),
(86, 23, 4, 'Telur Bu Tina sekarang ada 24 butir.', 0),
(87, 23, 4, 'Telur Bu Tina sekarang ada 18 butir.', 0),
(88, 24, 4, 'Permen Ani sekarang ada 6.', 1),
(89, 24, 4, 'Permen Ani sekarang ada 8.', 0),
(90, 24, 4, 'Permen Ani sekarang ada 10.', 0),
(91, 25, 4, 'Kelereng Beni sekarang ada 9.', 1),
(92, 25, 4, 'Kelereng Beni sekarang ada 6.', 0),
(93, 25, 4, 'Kelereng Beni sekarang ada 13.', 0),
(94, 26, 4, 'Stiker Dina sekarang ada 30.', 1),
(95, 26, 4, 'Stiker Dina sekarang ada 37.', 0),
(96, 26, 4, 'Stiker Dina sekarang ada 44.', 0),
(97, 27, 4, 'Kursi semuanya ada 21.', 1),
(98, 27, 4, 'Kursi semuanya ada 15.', 0),
(99, 27, 4, 'Kursi semuanya ada 14.', 0);

-- --------------------------------------------------------

--
-- Table structure for table `rewards`
--

CREATE TABLE `rewards` (
  `id` int(11) NOT NULL,
  `code` varchar(40) NOT NULL,
  `name` varchar(80) NOT NULL,
  `description` varchar(200) NOT NULL,
  `type` enum('badge','achievement') NOT NULL DEFAULT 'badge'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `rewards`
--

INSERT INTO `rewards` (`id`, `code`, `name`, `description`, `type`) VALUES
(1, 'first_win', 'Langkah Pertama', 'Menyelesaikan soal pertama', 'badge'),
(2, 'no_hint', 'Mandiri', 'Menjawab benar tanpa petunjuk', 'badge'),
(3, 'streak_3', 'Rajin 3 Hari', 'Belajar 3 hari berturut-turut', 'badge'),
(4, 'star_10', 'Kolektor Bintang', 'Mengumpulkan 10 bintang', 'badge'),
(5, 'points_100', 'Seratus Poin', 'Mengumpulkan 100 poin', 'badge'),
(6, 'level1_done', 'Juara Story Builder', 'Menamatkan Level 1', 'badge'),
(7, 'level2_done', 'Juara Math Detective', 'Menamatkan Level 2', 'badge'),
(8, 'level3_done', 'Juara Math Master', 'Menamatkan Level 3', 'badge');

-- --------------------------------------------------------

--
-- Table structure for table `student_answers`
--

CREATE TABLE `student_answers` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `session_id` char(36) DEFAULT NULL,
  `attempt_no` int(11) NOT NULL DEFAULT 1,
  `is_correct` tinyint(1) NOT NULL,
  `score` tinyint(4) NOT NULL DEFAULT 0,
  `hints_used` int(11) NOT NULL DEFAULT 0,
  `duration_sec` int(11) NOT NULL DEFAULT 0,
  `timed_out` tinyint(1) NOT NULL DEFAULT 0,
  `points_earned` int(11) NOT NULL DEFAULT 0,
  `stars_earned` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `student_answers`
--

INSERT INTO `student_answers` (`id`, `student_id`, `question_id`, `session_id`, `attempt_no`, `is_correct`, `score`, `hints_used`, `duration_sec`, `timed_out`, `points_earned`, `stars_earned`, `created_at`) VALUES
(1, 4, 1, '31cdc95c-b486-4437-a3e1-6e95bd9da5d6', 1, 1, 100, 0, 38, 0, 15, 3, '2026-12-08 05:56:02'),
(2, 4, 1, '02ac206f-6045-4ac8-af2a-20fc27185f40', 2, 0, 0, 0, 14, 0, 0, 0, '2026-12-08 06:02:33'),
(3, 4, 2, 'bb97e850-70cd-46a3-a59b-4666a8b0213c', 1, 1, 100, 0, 23, 0, 15, 3, '2026-12-08 06:39:35'),
(4, 4, 3, '4487d245-a823-4a3c-baaf-9a501af63862', 1, 1, 100, 0, 16, 0, 15, 3, '2026-12-08 06:39:53'),
(5, 4, 4, 'df855831-b643-4e50-b3dc-6b79dc5ab101', 1, 1, 100, 0, 13, 0, 15, 3, '2026-12-08 06:40:08'),
(6, 4, 5, 'ad65f8e2-e9d1-4b5b-9f2c-11818718a533', 1, 1, 100, 0, 15, 0, 15, 3, '2026-12-08 06:40:25'),
(7, 4, 15, '699562e5-c297-4054-9633-e11226ff9e31', 1, 1, 85, 1, 84, 0, 15, 2, '2026-12-08 06:41:51'),
(8, 4, 16, '95001037-64db-4f2f-bcb8-fc67b7d74344', 1, 1, 100, 0, 34, 0, 20, 3, '2026-12-08 06:42:27'),
(9, 4, 24, '7861f731-fa37-4513-a37b-5ac7b9303b38', 1, 1, 100, 0, 63, 0, 25, 3, '2026-12-08 06:43:33'),
(10, 4, 25, '4767d295-5bec-4dd9-a3bc-ac7e8d51a9b9', 1, 1, 95, 0, 256, 0, 25, 3, '2026-12-08 06:47:51');

-- --------------------------------------------------------

--
-- Table structure for table `student_profiles`
--

CREATE TABLE `student_profiles` (
  `user_id` int(11) NOT NULL,
  `grade` tinyint(4) NOT NULL,
  `total_points` int(11) NOT NULL DEFAULT 0,
  `total_stars` int(11) NOT NULL DEFAULT 0,
  `streak_days` int(11) NOT NULL DEFAULT 0,
  `last_active_date` date DEFAULT NULL
) ;

--
-- Dumping data for table `student_profiles`
--

INSERT INTO `student_profiles` (`user_id`, `grade`, `total_points`, `total_stars`, `streak_days`, `last_active_date`) VALUES
(4, 1, 235, 28, 1, '2026-12-08'),
(5, 2, 0, 0, 0, NULL),
(6, 3, 0, 0, 0, NULL),
(7, 1, 0, 0, 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `student_rewards`
--

CREATE TABLE `student_rewards` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `reward_id` int(11) NOT NULL,
  `earned_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `student_rewards`
--

INSERT INTO `student_rewards` (`id`, `student_id`, `reward_id`, `earned_at`) VALUES
(1, 4, 1, '2026-12-08 05:56:02'),
(2, 4, 2, '2026-12-08 05:56:02'),
(9, 4, 4, '2026-12-08 06:40:08'),
(13, 4, 6, '2026-12-08 06:40:25'),
(16, 4, 5, '2026-12-08 06:41:51'),
(23, 4, 7, '2026-12-08 06:42:27'),
(36, 4, 8, '2026-12-08 06:47:51');

-- --------------------------------------------------------

--
-- Table structure for table `teacher_profiles`
--

CREATE TABLE `teacher_profiles` (
  `user_id` int(11) NOT NULL,
  `nip` varchar(30) NOT NULL,
  `verification_status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `verified_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `teacher_profiles`
--

INSERT INTO `teacher_profiles` (`user_id`, `nip`, `verification_status`, `verified_at`) VALUES
(2, '198001012005012001', 'approved', '2026-12-08 05:31:36'),
(3, '198505052010011002', 'pending', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `role` enum('admin','teacher','student') NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(120) DEFAULT NULL,
  `password` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `admin_singleton` tinyint(4) GENERATED ALWAYS AS (case when `role` = 'admin' then 1 else NULL end) STORED,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `role`, `full_name`, `username`, `email`, `password`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'admin', 'Admin Monsakun', 'admin', 'admin@monsakun.test', 'admin123', 1, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(2, 'teacher', 'Bu Sari', '198001012005012001', 'sari@monsakun.test', 'guru123', 1, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(3, 'teacher', 'Pak Budi', '198505052010011002', 'budi@monsakun.test', 'guru123', 1, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(4, 'student', 'Rafi Pratama', 'rafi', NULL, 'siswa123', 1, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(5, 'student', 'Naya Putri', 'naya', NULL, 'siswa123', 1, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(6, 'student', 'Dewi Lestari', 'dewi', NULL, 'siswa123', 1, '2026-12-08 05:31:36', '2026-12-08 05:31:36'),
(7, 'student', 'Kemal Al Dzaki', 'kemal', NULL, 'kemal123', 1, '2026-12-19 07:40:42', '2026-12-19 07:40:42');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_logs_created` (`created_at`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `answer_details`
--
ALTER TABLE `answer_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_details_answer` (`answer_id`);

--
-- Indexes for table `attempt_sessions`
--
ALTER TABLE `attempt_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_sess_student` (`student_id`,`question_id`),
  ADD KEY `question_id` (`question_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `daily_challenges`
--
ALTER TABLE `daily_challenges`
  ADD PRIMARY KEY (`student_id`,`challenge_date`);

--
-- Indexes for table `learning_progress`
--
ALTER TABLE `learning_progress`
  ADD PRIMARY KEY (`student_id`,`level_id`),
  ADD KEY `level_id` (`level_id`);

--
-- Indexes for table `levels`
--
ALTER TABLE `levels`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `questions`
--
ALTER TABLE `questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_grade_level` (`grade`,`level_id`,`status`),
  ADD KEY `idx_creator` (`created_by`),
  ADD KEY `level_id` (`level_id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `question_cards`
--
ALTER TABLE `question_cards`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_cards_q` (`question_id`);

--
-- Indexes for table `question_options`
--
ALTER TABLE `question_options`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_opts_q` (`question_id`);

--
-- Indexes for table `rewards`
--
ALTER TABLE `rewards`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `student_answers`
--
ALTER TABLE `student_answers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_id` (`session_id`),
  ADD KEY `idx_student_q` (`student_id`,`question_id`),
  ADD KEY `idx_created` (`created_at`),
  ADD KEY `question_id` (`question_id`);

--
-- Indexes for table `student_profiles`
--
ALTER TABLE `student_profiles`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `student_rewards`
--
ALTER TABLE `student_rewards`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_student_reward` (`student_id`,`reward_id`),
  ADD KEY `reward_id` (`reward_id`);

--
-- Indexes for table `teacher_profiles`
--
ALTER TABLE `teacher_profiles`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `nip` (`nip`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `uq_single_admin` (`admin_singleton`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `answer_details`
--
ALTER TABLE `answer_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `questions`
--
ALTER TABLE `questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `question_cards`
--
ALTER TABLE `question_cards`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=82;

--
-- AUTO_INCREMENT for table `question_options`
--
ALTER TABLE `question_options`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=100;

--
-- AUTO_INCREMENT for table `rewards`
--
ALTER TABLE `rewards`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `student_answers`
--
ALTER TABLE `student_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `student_rewards`
--
ALTER TABLE `student_rewards`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `answer_details`
--
ALTER TABLE `answer_details`
  ADD CONSTRAINT `answer_details_ibfk_1` FOREIGN KEY (`answer_id`) REFERENCES `student_answers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `attempt_sessions`
--
ALTER TABLE `attempt_sessions`
  ADD CONSTRAINT `attempt_sessions_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `attempt_sessions_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `daily_challenges`
--
ALTER TABLE `daily_challenges`
  ADD CONSTRAINT `daily_challenges_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `learning_progress`
--
ALTER TABLE `learning_progress`
  ADD CONSTRAINT `learning_progress_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `learning_progress_ibfk_2` FOREIGN KEY (`level_id`) REFERENCES `levels` (`id`);

--
-- Constraints for table `questions`
--
ALTER TABLE `questions`
  ADD CONSTRAINT `questions_ibfk_1` FOREIGN KEY (`level_id`) REFERENCES `levels` (`id`),
  ADD CONSTRAINT `questions_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  ADD CONSTRAINT `questions_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `question_cards`
--
ALTER TABLE `question_cards`
  ADD CONSTRAINT `question_cards_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `question_options`
--
ALTER TABLE `question_options`
  ADD CONSTRAINT `question_options_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `student_answers`
--
ALTER TABLE `student_answers`
  ADD CONSTRAINT `student_answers_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_answers_ibfk_3` FOREIGN KEY (`session_id`) REFERENCES `attempt_sessions` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `student_profiles`
--
ALTER TABLE `student_profiles`
  ADD CONSTRAINT `student_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `student_rewards`
--
ALTER TABLE `student_rewards`
  ADD CONSTRAINT `student_rewards_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_rewards_ibfk_2` FOREIGN KEY (`reward_id`) REFERENCES `rewards` (`id`);

--
-- Constraints for table `teacher_profiles`
--
ALTER TABLE `teacher_profiles`
  ADD CONSTRAINT `teacher_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
