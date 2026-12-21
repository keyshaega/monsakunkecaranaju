// Runner opsional: menjalankan database/db_monsakun.sql (satu-satunya file SQL: struktur + data awal).
// Sama persis dengan membuka file itu di MySQL Workbench lalu Execute.
//   npm run db:init
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// IIFE async untuk validasi config, eksekusi file SQL skema + seed, lalu menutup koneksi
(async () => {
  // Aturan proyek: hanya ada SATU database bernama "db_monsakun"
  const dbName = process.env.DB_NAME || 'db_monsakun';
  if (dbName !== 'db_monsakun') {
    throw new Error(`DB_NAME harus "db_monsakun" (sekarang "${dbName}"). Aplikasi ini memakai satu database saja.`);
  }

  // Buka koneksi tanpa memilih DB terlebih dulu karena file SQL yang membuat & memilih DB;
  // multipleStatements diaktifkan agar seluruh skema + seed dalam satu file jalan sekaligus
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    // Baca seluruh isi file SQL (pembuatan database, tabel, dan data awal/seed)
    const sql = fs.readFileSync(path.join(__dirname, '..', '..', 'database', 'db_monsakun.sql'), 'utf8');
    // Jalankan seluruh perintah SQL secara berurutan
    await conn.query(sql);
    console.log('✓ db_monsakun.sql selesai. Database "db_monsakun" siap dipakai.');
  } finally {
    // Pastikan koneksi selalu ditutup baik saat berhasil maupun error
    await conn.end();
  }
})().catch((e) => {
  // Tampilkan pesan error dan keluar dengan kode gagal (1)
  console.error('Gagal:', e.message);
  process.exit(1);
});
