-- ============================================================
-- Monsakun — database MySQL 8+ (SATU file, SATU database: db_monsakun)
-- Urutan: 1) buat database  2) pakai database  3) tabel + PK/FK/constraint/index
--         4) data awal (seed + akun demo)
-- Aman dijalankan berulang: tabel pakai IF NOT EXISTS, seed pakai id tetap + INSERT IGNORE
-- (jadi tidak ada data ganda). Password disimpan sebagai TEKS BIASA (tanpa hash), jadi password akun demo terlihat langsung di tabel users.
-- Pernah import versi lama (database `monsakun`)? Database itu tidak dipakai lagi,
-- boleh dihapus: DROP DATABASE monsakun;
-- Kalau db_monsakun lama dari versi sebelum revisi sudah ada, hapus dulu: DROP DATABASE db_monsakun;
-- ============================================================
SET NAMES utf8mb4;

-- 1) database
CREATE DATABASE IF NOT EXISTS db_monsakun CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- 2) pakai database
USE db_monsakun;

-- 3) tabel, relasi, constraint, index
-- ---------- Pengguna ----------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('admin','teacher','student') NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,          -- guru: NIP
  email VARCHAR(120) NULL UNIQUE,
  password VARCHAR(100) NOT NULL,                -- teks biasa (tanpa hash), sengaja agar terlihat di database
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  -- Trik "hanya satu admin": kolom ini bernilai 1 khusus untuk admin dan NULL untuk role lain.
  -- UNIQUE mengizinkan banyak NULL tapi hanya satu angka 1 => database menolak admin kedua.
  admin_singleton TINYINT GENERATED ALWAYS AS (CASE WHEN role = 'admin' THEN 1 ELSE NULL END) STORED,
  UNIQUE KEY uq_single_admin (admin_singleton),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_profiles (
  user_id INT PRIMARY KEY,
  grade TINYINT NOT NULL,
  total_points INT NOT NULL DEFAULT 0,
  total_stars INT NOT NULL DEFAULT 0,
  streak_days INT NOT NULL DEFAULT 0,
  last_active_date DATE NULL,
  CONSTRAINT chk_grade CHECK (grade BETWEEN 1 AND 3),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS teacher_profiles (
  user_id INT PRIMARY KEY,
  nip VARCHAR(30) NOT NULL UNIQUE,
  verification_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  verified_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------- Referensi ----------
CREATE TABLE IF NOT EXISTS levels (
  id TINYINT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  game_type ENUM('story_builder','math_detective','math_master') NOT NULL,
  theme VARCHAR(100) NOT NULL,
  unlock_min_score TINYINT NOT NULL DEFAULT 80   -- rata-rata nilai agar level berikutnya terbuka (diatur admin)
);

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

-- ---------- Bank soal ----------
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  story TEXT NOT NULL,
  equation VARCHAR(60) NULL,                     -- Level 1, mis. "4 + 3 = ...."
  grade TINYINT NOT NULL,
  level_id TINYINT NOT NULL,
  category_id INT NOT NULL,
  difficulty ENUM('easy','medium','hard') NOT NULL DEFAULT 'easy',
  explanation TEXT NULL,
  config JSON NULL,                              -- Level 2: jawaban & petunjuk; Level 3: langkah, hasil, timer
  status ENUM('draft','published') NOT NULL DEFAULT 'published',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_q_grade CHECK (grade BETWEEN 1 AND 3),
  INDEX idx_grade_level (grade, level_id, status),
  INDEX idx_creator (created_by),
  FOREIGN KEY (level_id) REFERENCES levels(id),
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Kartu kalimat/langkah. correct_position NULL = kartu pengecoh.
CREATE TABLE IF NOT EXISTS question_cards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question_id INT NOT NULL,
  label CHAR(1) NOT NULL,
  content VARCHAR(255) NOT NULL,
  correct_position TINYINT NULL,
  INDEX idx_cards_q (question_id),
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- Pilihan per tahap (L2: stage 1 angka penting, stage 2 operasi; L3: stage 4 kesimpulan)
CREATE TABLE IF NOT EXISTS question_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question_id INT NOT NULL,
  stage TINYINT NOT NULL,
  content VARCHAR(255) NOT NULL,
  is_correct TINYINT(1) NOT NULL DEFAULT 0,
  INDEX idx_opts_q (question_id),
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- ---------- Pengerjaan ----------
-- Satu sesi = satu kali siswa membuka soal. Server yang mencatat waktu mulai, jumlah petunjuk,
-- dan salah-cek, jadi nilai tidak bisa dimanipulasi dari browser. Sesi hanya bisa dikirim sekali.
CREATE TABLE IF NOT EXISTS attempt_sessions (
  id CHAR(36) PRIMARY KEY,
  student_id INT NOT NULL,
  question_id INT NOT NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  hints_used INT NOT NULL DEFAULT 0,
  wrong_checks INT NOT NULL DEFAULT 0,
  submitted_at DATETIME NULL,
  INDEX idx_sess_student (student_id, question_id),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS student_answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  question_id INT NOT NULL,
  session_id CHAR(36) NULL UNIQUE,               -- satu sesi hanya boleh menghasilkan satu jawaban
  attempt_no INT NOT NULL DEFAULT 1,
  is_correct TINYINT(1) NOT NULL,
  score TINYINT NOT NULL DEFAULT 0,              -- 0-100
  hints_used INT NOT NULL DEFAULT 0,
  duration_sec INT NOT NULL DEFAULT 0,
  timed_out TINYINT(1) NOT NULL DEFAULT 0,
  points_earned INT NOT NULL DEFAULT 0,
  stars_earned INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_student_q (student_id, question_id),
  INDEX idx_created (created_at),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES attempt_sessions(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS answer_details (
  id INT AUTO_INCREMENT PRIMARY KEY,
  answer_id INT NOT NULL,
  stage TINYINT NOT NULL DEFAULT 1,
  given_answer JSON NOT NULL,
  is_correct TINYINT(1) NOT NULL,
  INDEX idx_details_answer (answer_id),
  FOREIGN KEY (answer_id) REFERENCES student_answers(id) ON DELETE CASCADE
);

-- ---------- Progres & reward ----------
CREATE TABLE IF NOT EXISTS learning_progress (
  student_id INT NOT NULL,
  level_id TINYINT NOT NULL,
  completed_questions INT NOT NULL DEFAULT 0,
  best_avg_score DECIMAL(5,2) NOT NULL DEFAULT 0,
  is_unlocked TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (student_id, level_id),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (level_id) REFERENCES levels(id)
);

CREATE TABLE IF NOT EXISTS rewards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(200) NOT NULL,
  type ENUM('badge','achievement') NOT NULL DEFAULT 'badge'
);

CREATE TABLE IF NOT EXISTS student_rewards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  reward_id INT NOT NULL,
  earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_reward (student_id, reward_id),   -- badge tidak bisa diberikan dua kali
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reward_id) REFERENCES rewards(id)
);

-- Tantangan harian: satu baris per siswa per hari => bonus hanya diberikan sekali sehari.
CREATE TABLE IF NOT EXISTS daily_challenges (
  student_id INT NOT NULL,
  challenge_date DATE NOT NULL,
  claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, challenge_date),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action VARCHAR(80) NOT NULL,
  detail VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_logs_created (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);


-- 4) data awal (seed): dimasukkan setelah semua tabel & relasi selesai dibuat
-- Level
INSERT IGNORE INTO levels (id, name, game_type, theme, unlock_min_score) VALUES
  (1, 'Story Builder', 'story_builder', 'Kenali dan Susun Cerita', 80),
  (2, 'Math Detective', 'math_detective', 'Pahami dan Pecahkan Masalah', 80),
  (3, 'Math Master', 'math_master', 'Tantangan dan Ciptakan Cerita', 80);

-- Kategori
INSERT IGNORE INTO categories (id, name) VALUES (1, 'Penjumlahan'), (2, 'Pengurangan'), (3, 'Perkalian'), (4, 'Pembagian'), (5, 'Campuran');

-- Reward / badge
INSERT IGNORE INTO rewards (id, code, name, description) VALUES
  (1, 'first_win', 'Langkah Pertama', 'Menyelesaikan soal pertama'),
  (2, 'no_hint', 'Mandiri', 'Menjawab benar tanpa petunjuk'),
  (3, 'streak_3', 'Rajin 3 Hari', 'Belajar 3 hari berturut-turut'),
  (4, 'star_10', 'Kolektor Bintang', 'Mengumpulkan 10 bintang'),
  (5, 'points_100', 'Seratus Poin', 'Mengumpulkan 100 poin'),
  (6, 'level1_done', 'Juara Story Builder', 'Menamatkan Level 1'),
  (7, 'level2_done', 'Juara Math Detective', 'Menamatkan Level 2'),
  (8, 'level3_done', 'Juara Math Master', 'Menamatkan Level 3');

-- Akun demo (admin 1, guru 2, siswa 3) — password teks biasa, langsung terbaca di kolom password
INSERT IGNORE INTO users (id, role, full_name, username, email, password) VALUES
  (1, 'admin', 'Admin Monsakun', 'admin', 'admin@monsakun.test', 'admin123'),
  (2, 'teacher', 'Bu Sari', '198001012005012001', 'sari@monsakun.test', 'guru123'),
  (3, 'teacher', 'Pak Budi', '198505052010011002', 'budi@monsakun.test', 'guru123'),
  (4, 'student', 'Rafi Pratama', 'rafi', NULL, 'siswa123'),
  (5, 'student', 'Naya Putri', 'naya', NULL, 'siswa123'),
  (6, 'student', 'Dewi Lestari', 'dewi', NULL, 'siswa123');

INSERT IGNORE INTO teacher_profiles (user_id, nip, verification_status, verified_at) VALUES
  (2, '198001012005012001', 'approved', NOW()),
  (3, '198505052010011002', 'pending', NULL);

INSERT IGNORE INTO student_profiles (user_id, grade) VALUES (4, 1), (5, 2), (6, 3);
INSERT IGNORE INTO learning_progress (student_id, level_id, is_unlocked) VALUES (4, 1, 1), (4, 2, 0), (4, 3, 0), (5, 1, 1), (5, 2, 0), (5, 3, 0), (6, 1, 1), (6, 2, 0), (6, 3, 0);

-- Soal (id 1-27): 3 level x kelas 1-3. Pembuat: Bu Sari
INSERT IGNORE INTO questions (id, title, story, equation, grade, level_id, category_id, difficulty, explanation, config, status, created_by) VALUES
  (1, 'Rani dan telur', 'Rani punya telur lalu diberi tambahan.', '4 + 3 = ....', 1, 1, 1, 'easy', 'Rani punya 4 telur, ditambah 3 telur jadi 7.', '{}', 'published', 2),
  (2, 'Kelereng Budi', 'Budi bermain kelereng.', '5 + 2 = ....', 1, 1, 1, 'easy', 'Budi punya 5 kelereng, ditambah 2 jadi 7.', '{}', 'published', 2),
  (3, 'Apel Ibu', 'Ibu memetik apel di kebun.', '6 - 2 = ....', 1, 1, 2, 'easy', 'Ibu punya 6 apel, 2 diberikan, sisa 4.', '{}', 'published', 2),
  (4, 'Balon Dina', 'Dina membawa balon ke pesta.', '8 - 3 = ....', 1, 1, 2, 'easy', 'Dina punya 8 balon, 3 terbang, sisa 5.', '{}', 'published', 2),
  (5, 'Pensil Ali', 'Ali menyiapkan alat tulis.', '3 + 6 = ....', 1, 1, 1, 'easy', 'Ali punya 3 pensil, ditambah 6 jadi 9.', '{}', 'published', 2),
  (6, 'Kue Nenek', 'Nenek membuat kue untuk arisan.', '25 + 14 = ....', 2, 1, 1, 'easy', 'Nenek membuat 25 kue, lalu 14 kue lagi. 25 + 14 = 39.', '{}', 'published', 2),
  (7, 'Koin Tomi', 'Tomi menabung koin di celengan.', '50 - 20 = ....', 2, 1, 2, 'easy', 'Tomi punya 50 koin, dipakai 20. 50 - 20 = 30.', '{}', 'published', 2),
  (8, 'Kue di piring', 'Ibu menyiapkan kue untuk tamu.', '3 × 4 = ....', 3, 1, 3, 'easy', '3 piring masing-masing 4 kue. 3 × 4 = 12 kue.', '{}', 'published', 2),
  (9, 'Permen dibagi', 'Ayah membagikan permen kepada anak-anak.', '12 ÷ 3 = ....', 3, 1, 4, 'easy', '12 permen dibagi sama banyak ke 3 anak. 12 ÷ 3 = 4.', '{}', 'published', 2),
  (10, 'Kelereng Budi', 'Budi memiliki 12 kelereng. Ia memberikan 5 kelereng kepada temannya. Berapa kelereng Budi sekarang?', NULL, 2, 2, 2, 'medium', '12 - 5 = 7. Kelereng Budi sekarang 7.', '{"answer": 7, "hints": {"1": "Cari angka yang disebut di cerita, ya.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (11, 'Stiker Mira', 'Mira punya 15 stiker. Ia juga punya 3 kotak pensil. Kakak memberi 8 stiker lagi. Berapa stiker Mira sekarang?', NULL, 2, 2, 1, 'medium', '15 + 8 = 23. Kotak pensil cuma pengecoh.', '{"answer": 23, "hints": {"1": "Kotak pensil bukan stiker lho.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (12, 'Kue Ibu', 'Ibu membuat 24 kue. Sebanyak 9 kue dimakan keluarga. Berapa kue yang masih tersisa?', NULL, 2, 2, 2, 'medium', '24 - 9 = 15 kue tersisa.', '{"answer": 15, "hints": {"1": "Kue yang dimakan membuat jumlahnya berkurang.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (13, 'Buku Rina', 'Rina membaca 18 halaman di pagi hari dan 14 halaman di sore hari. Bukunya tebal 100 halaman. Berapa halaman yang Rina baca hari ini?', NULL, 2, 2, 1, 'medium', '18 + 14 = 32 halaman.', '{"answer": 32, "hints": {"1": "Tebal buku tidak dipakai untuk menghitung bacaan hari ini.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (14, 'Ayam Pak Tani', 'Pak Tani punya 30 ayam dan 4 ekor kambing. Ia menjual 12 ayam di pasar. Berapa ayam Pak Tani sekarang?', NULL, 2, 2, 2, 'medium', '30 - 12 = 18 ayam.', '{"answer": 18, "hints": {"1": "Yang ditanya cuma ayam, bukan kambing.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (15, 'Bola Dito', 'Dito punya 6 bola. Ia diberi 3 bola oleh Ayah. Ia juga punya 2 boneka. Berapa bola Dito sekarang?', NULL, 1, 2, 1, 'medium', '6 + 3 = 9. Boneka bukan bola, jadi tidak dihitung.', '{"answer": 9, "hints": {"1": "Boneka tidak sama dengan bola.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (16, 'Roti Sari', 'Sari punya 9 roti. Ia makan 4 roti. Kemarin ia membeli 5 permen. Berapa roti Sari sekarang?', NULL, 1, 2, 2, 'medium', '9 - 4 = 5. Permen tidak dihitung karena yang ditanya roti.', '{"answer": 5, "hints": {"1": "Yang ditanya hanya roti.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (17, 'Buku Perpustakaan', 'Ada 4 rak buku. Tiap rak berisi 6 buku. Perpustakaan punya 2 meja baca. Berapa buku semuanya?', NULL, 3, 2, 3, 'medium', '4 × 6 = 24 buku. Meja baca tidak dihitung.', '{"answer": 24, "hints": {"1": "Banyak rak dan isi tiap rak adalah angka penting.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (18, 'Jeruk dibagi', 'Bu Lina punya 20 jeruk. Jeruk dibagi sama banyak ke 5 keranjang. Ia membawa 3 tas. Berapa jeruk tiap keranjang?', NULL, 3, 2, 4, 'medium', '20 ÷ 5 = 4 jeruk tiap keranjang. Tas tidak dihitung.', '{"answer": 4, "hints": {"1": "Dibagi sama banyak berarti pembagian.", "2": "Ceritanya bertambah, berkurang, dikali, atau dibagi?", "3": "Hitung pelan-pelan, boleh pakai jari atau gambar."}}', 'published', 2),
  (19, 'Pensil Ibu', 'Ibu membeli 3 kotak pensil. Setiap kotak berisi 5 pensil. Kemudian, 4 pensil diberikan kepada adik. Berapa pensil yang tersisa?', NULL, 3, 3, 5, 'hard', '3 × 5 = 15, lalu hasil langkah 1 - 4 = 11.', '{"steps": [{"a": 3, "b": 5, "op": "×", "result": 15}, {"a": null, "b": 4, "op": "-", "result": 11}], "time_limit_sec": 180, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (20, 'Permen Dodi', 'Dodi membeli 4 bungkus permen. Tiap bungkus berisi 6 permen. Ia memakan 5 permen. Berapa permen yang tersisa?', NULL, 3, 3, 5, 'hard', '4 × 6 = 24, lalu hasil langkah 1 - 5 = 19.', '{"steps": [{"a": 4, "b": 6, "op": "×", "result": 24}, {"a": null, "b": 5, "op": "-", "result": 19}], "time_limit_sec": null, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (21, 'Jeruk Pak Ali', 'Ada 5 kantong jeruk, tiap kantong berisi 8 jeruk. Pak Ali membeli 3 jeruk lagi. Berapa jeruk Pak Ali sekarang?', NULL, 3, 3, 5, 'hard', '5 × 8 = 40, lalu hasil langkah 1 + 3 = 43.', '{"steps": [{"a": 5, "b": 8, "op": "×", "result": 40}, {"a": null, "b": 3, "op": "+", "result": 43}], "time_limit_sec": null, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (22, 'Kursi Aula', 'Aula punya 6 baris kursi, tiap baris ada 7 kursi. Sebanyak 10 kursi dipinjam kelas lain. Berapa kursi yang tersisa di aula?', NULL, 3, 3, 5, 'hard', '6 × 7 = 42, lalu hasil langkah 1 - 10 = 32.', '{"steps": [{"a": 6, "b": 7, "op": "×", "result": 42}, {"a": null, "b": 10, "op": "-", "result": 32}], "time_limit_sec": 150, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (23, 'Telur Bu Tina', 'Bu Tina membeli 2 rak telur, tiap rak berisi 12 telur. Lalu ia membeli 6 telur lagi. Berapa telur Bu Tina sekarang?', NULL, 3, 3, 5, 'hard', '2 × 12 = 24, lalu hasil langkah 1 + 6 = 30.', '{"steps": [{"a": 2, "b": 12, "op": "×", "result": 24}, {"a": null, "b": 6, "op": "+", "result": 30}], "time_limit_sec": null, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (24, 'Permen Ani', 'Ani punya 5 permen. Kakak memberi 3 permen lagi. Lalu Ani makan 2 permen. Berapa permen Ani sekarang?', NULL, 1, 3, 5, 'hard', '5 + 3 = 8, lalu hasil langkah 1 - 2 = 6.', '{"steps": [{"a": 5, "b": 3, "op": "+", "result": 8}, {"a": null, "b": 2, "op": "-", "result": 6}], "time_limit_sec": null, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (25, 'Kelereng Beni', 'Beni punya 10 kelereng. Ia kalah main dan memberi 4 kelereng. Lalu ia menang 3 kelereng. Berapa kelereng Beni sekarang?', NULL, 1, 3, 5, 'hard', '10 - 4 = 6, lalu hasil langkah 1 + 3 = 9.', '{"steps": [{"a": 10, "b": 4, "op": "-", "result": 6}, {"a": null, "b": 3, "op": "+", "result": 9}], "time_limit_sec": null, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (26, 'Stiker Dina', 'Dina punya 25 stiker. Ia membeli 12 stiker lagi, lalu memberikan 7 stiker kepada adik. Berapa stiker Dina sekarang?', NULL, 2, 3, 5, 'hard', '25 + 12 = 37, lalu hasil langkah 1 - 7 = 30.', '{"steps": [{"a": 25, "b": 12, "op": "+", "result": 37}, {"a": null, "b": 7, "op": "-", "result": 30}], "time_limit_sec": 300, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2),
  (27, 'Kursi Kelas', 'Ada 3 baris kursi, tiap baris 5 kursi. Lalu ditambah 6 kursi baru. Berapa kursi semuanya?', NULL, 2, 3, 5, 'hard', '3 × 5 = 15, lalu hasil langkah 1 + 6 = 21.', '{"steps": [{"a": 3, "b": 5, "op": "×", "result": 15}, {"a": null, "b": 6, "op": "+", "result": 21}], "time_limit_sec": null, "hints": {"1": "Mulai dari hal yang dihitung pertama kali di cerita.", "2": "Banyak benda dalam kotak/baris: pakai kali atau bagi?", "3": "Pakai hasil langkah 1 untuk langkah 2.", "4": "Jawaban akhir ada di hasil langkah terakhir."}}', 'published', 2);

-- Kartu (Level 1 & Level 3 tahap 1). posisi NULL = kartu pengecoh
INSERT IGNORE INTO question_cards (id, question_id, label, content, correct_position) VALUES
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

-- Pilihan (Level 2 tahap 1-2, Level 3 tahap 4)
INSERT IGNORE INTO question_options (id, question_id, stage, content, is_correct) VALUES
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
