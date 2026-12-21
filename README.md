# Monsakun — Teman Belajar Matematika yang Seru!

Aplikasi belajar matematika interaktif untuk siswa SD kelas 1–3. Ada tiga peran: **siswa** (main game belajar), **guru** (bikin & kelola soal), dan **admin** (kelola semuanya).

## Fitur
- **3 level game**, bisa dimainkan semua kelas (1–3) dengan soal sesuai kelas (data awal: 3–5 soal per level per kelas; tambah sendiri lewat Bank Soal):
  1. *Story Builder* — seret kartu kalimat jadi cerita yang runtut.
  2. *Math Detective* — 3 tahap: cari petunjuk → pilih operasi → hitung.
  3. *Math Master* — 4 tahap + timer hitung mundur (opsional per soal).
- Reward: poin, bintang, badge, streak harian, tantangan harian.
- Bank soal (CRUD, form dinamis per level, preview), dashboard siswa/guru/admin, laporan, riwayat aktivitas.
- Guru daftar pakai NIP → harus disetujui admin dulu. Siswa langsung aktif.
- Halaman: Riwayat belajar, Hasil pengerjaan, Detail hasil siswa (guru/admin), Manajemen Kelas & Manajemen Level (admin), 404.

### Aturan penting
- **Timer**: waktu dihitung server sejak soal dibuka. Saat waktu habis, jawaban yang sudah ada otomatis dikirim; kalau terlambat > 5 detik dari batas, jawaban dianggap tidak lulus.
- **Anti curang**: nilai, waktu, dan jumlah petunjuk dihitung di server (tabel `attempt_sessions`), bukan dikirim browser. Satu sesi hanya bisa dikirim sekali, jadi klik ganda tidak menggandakan poin.
- **Reward** (poin/bintang) hanya diberikan pada jawaban benar pertama untuk tiap soal. Mengulang soal tidak menambah poin.
- Nilai = 100 − 20×(percobaan−1) − 10×petunjuk − 5×salah cek (minimal 40 kalau benar).
- Level berikutnya terbuka kalau level sebelumnya selesai dengan rata-rata ≥ syarat nilai (diatur admin di Manajemen Level).

## Teknologi
React 18 + Vite · react-router · dnd-kit · CSS biasa · Node.js + Express · MySQL 8 · REST · JWT

## Struktur folder
```
monsakun/
├── database/          db_monsakun.sql (struktur + data awal + akun demo, satu file)
├── backend/
│   ├── config/ controllers/ middleware/ models/ routes/ services/ utils/
│   ├── database/init.js   runner opsional untuk db_monsakun.sql (npm run db:init)
│   └── tests/             tes penilaian, skor, progres level
└── frontend/src/
    ├── assets/  components/  contexts/  hooks/  layouts/
    ├── pages/   (auth, student, teacher, admin, shared)
    ├── services/ (api.js)  utils/ (format.js)
```

## Kebutuhan
Node.js 18+, npm, dan MySQL 8 (wajib 8: CHECK constraint, kolom JSON, generated column).

## Cara menjalankan

Monsakun hanya memakai **satu database MySQL bernama `db_monsakun`**, dan **satu file SQL utama: `database/db_monsakun.sql`** (buat database, tabel, relasi, constraint, index, lalu data awal). Tidak ada file schema/seed terpisah.

### 1. Siapkan database (MySQL Workbench)
1. Buka **MySQL Workbench** dan connect ke server MySQL lokal.
2. Menu **File → Open SQL Script…** → pilih `database/db_monsakun.sql`.
3. Klik ikon petir (**Execute**) untuk menjalankan seluruh query.
4. Cek di panel Schemas (klik refresh): database `db_monsakun` dengan 16 tabel.

File aman dijalankan ulang (tidak membuat data ganda). Alternatif tanpa Workbench:
```bash
mysql -u root -p < database/db_monsakun.sql
# atau, dari folder backend (setelah .env diisi): npm run db:init
```
> Pernah memakai versi lama? Database lama bernama `monsakun` tidak dipakai lagi (boleh `DROP DATABASE monsakun;`). Kalau sudah ada `db_monsakun` dari versi sebelumnya, `DROP DATABASE db_monsakun;` dulu lalu jalankan file SQL ini.

### 2. Atur konfigurasi backend
```bash
cd backend
npm install
cp .env.example .env        # Windows CMD: copy .env.example .env
```
Edit `.env`: isi `DB_USER` dan `DB_PASSWORD` sesuai MySQL kamu; **`DB_NAME=db_monsakun`** biarkan seperti itu; ganti `JWT_SECRET`.

### 3. Jalankan backend
```bash
npm run dev      # development (auto-restart), atau: npm start
```
API: **http://localhost:5000/api**

### 4. Jalankan frontend (terminal baru)
```bash
cd frontend
npm install
npm run dev
```
Buka **http://localhost:5173**. (Kalau backend beda alamat: salin `frontend/.env.example` jadi `.env` dan ubah `VITE_API_URL`.)

## Akun demo
| Peran | Username | Password | Catatan |
|---|---|---|---|
| Admin | `admin` | `admin123` | satu-satunya admin |
| Guru (disetujui) | `198001012005012001` | `guru123` | Bu Sari |
| Guru (menunggu) | `198505052010011002` | `guru123` | Pak Budi, belum bisa login sampai disetujui admin |
| Siswa kelas 1 | `rafi` | `siswa123` | |
| Siswa kelas 2 | `naya` | `siswa123` | |
| Siswa kelas 3 | `dewi` | `siswa123` | |

Password disimpan sebagai **teks biasa (tanpa hash)** di kolom `users.password`, jadi password akun demo bisa langsung dibaca di tabel `users` (mis. lewat MySQL Workbench). Ini sengaja untuk keperluan tugas/demo; jangan dipakai begini untuk aplikasi sungguhan.

## Menjalankan tes
```bash
cd backend
npm test
```
Tes mencakup penilaian jawaban, perhitungan skor/bonus/timer, dan aturan buka level (tanpa perlu database).

## Khusus Windows
1. Install **Node.js LTS** (nodejs.org) dan **MySQL 8** (MySQL Installer; catat password root).
2. Buka **PowerShell** atau CMD di folder proyek. Salin env: `copy backend\.env.example backend\.env`, lalu edit pakai Notepad.
3. Pastikan service MySQL jalan (Services → MySQL80 → Running). Jalankan `database\db_monsakun.sql` lewat MySQL Workbench (langkah 1 di atas).
4. `cd backend` → `npm install` → `npm run dev`.
5. Buka terminal kedua: `cd frontend` → `npm install` → `npm run dev`.
6. Tanpa Workbench: isi `.env` lalu `npm run db:init` (di folder backend), atau panggil mysql dengan path penuh, mis. `"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database\db_monsakun.sql`.
7. Kalau PowerShell menolak `npm` (execution policy), pakai CMD atau jalankan `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## Asumsi
- Satu sekolah, satu admin. Guru hanya melihat hasil dari soal buatannya sendiri; admin melihat semua.
- Hasil pengerjaan yang tersimpan: percobaan yang dikirim (benar, salah, atau waktu habis).

## Status pengujian
**Sudah diuji otomatis:** logika penilaian semua level, skor/bonus/timer, aturan buka level (42 tes lulus); sintaks semua file backend; frontend bisa di-bundle tanpa error.

**Sudah diuji ke MySQL 8 sungguhan (lewat API):** import `db_monsakun.sql`; login semua peran dengan password teks biasa; registrasi siswa/guru; ganti password; siswa menamatkan semua soal kelas 1–3 (kunci level, reward, badge, riwayat); laporan guru & admin; CRUD soal; verifikasi guru; kelola pengguna, kategori, dan level.

**Belum diuji (butuh browser):** alur klik di UI (drag-drop, timer berjalan, tampilan responsif). Kalau ada masalah tampilan, mohon dilaporkan.
