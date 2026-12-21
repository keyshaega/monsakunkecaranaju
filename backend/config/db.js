// Konfigurasi connection pool MySQL; semua kredensial diambil dari file .env
require('dotenv').config();
const mysql = require('mysql2/promise');

// Ekspor pool koneksi agar query bisa dijalankan paralel dan koneksi dipakai ulang
module.exports = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'db_monsakun',
  waitForConnections: true,  // antre request jika seluruh koneksi sedang dipakai
  connectionLimit: 10,       // batas maksimal koneksi aktif bersamaan di pool
  decimalNumbers: true,      // SUM/AVG balik sebagai number, bukan string
  dateStrings: ['DATE'],     // kolom DATE jadi 'YYYY-MM-DD' biar gampang dipakai di frontend
});
