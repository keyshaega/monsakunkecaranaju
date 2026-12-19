// Koneksi pool MySQL. Config diambil dari .env
require('dotenv').config();
const mysql = require('mysql2/promise');

module.exports = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'db_monsakun',
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true,      // SUM/AVG balik sebagai number, bukan string
  dateStrings: ['DATE'],     // kolom DATE jadi 'YYYY-MM-DD' biar gampang dipakai di frontend
});
