// Runner opsional: menjalankan database/db_monsakun.sql (satu-satunya file SQL: struktur + data awal).
// Sama persis dengan membuka file itu di MySQL Workbench lalu Execute.
//   npm run db:init
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  // aturan proyek: hanya ada SATU database bernama "db_monsakun"
  const dbName = process.env.DB_NAME || 'db_monsakun';
  if (dbName !== 'db_monsakun') {
    throw new Error(`DB_NAME harus "db_monsakun" (sekarang "${dbName}"). Aplikasi ini memakai satu database saja.`);
  }

  // multipleStatements biar satu file SQL jalan sekaligus; belum pilih database karena file SQL-nya yang membuat
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    const sql = fs.readFileSync(path.join(__dirname, '..', '..', 'database', 'db_monsakun.sql'), 'utf8');
    await conn.query(sql);
    console.log('✓ db_monsakun.sql selesai. Database "db_monsakun" siap dipakai.');
  } finally {
    await conn.end();
  }
})().catch((e) => {
  console.error('Gagal:', e.message);
  process.exit(1);
});
