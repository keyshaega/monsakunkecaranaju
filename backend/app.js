// Setup aplikasi Express: konfigurasi CORS, parser JSON, routing API, dan penangkap error
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./routes');

const app = express();
// Izinkan request lintas-origin hanya dari alamat frontend yang diatur di .env
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
// Parse body request berformat JSON menjadi req.body
app.use(express.json());
// Daftarkan seluruh endpoint API di bawah prefix /api
app.use('/api', routes);

// Handler 404: tangani request ke endpoint yang tidak terdaftar
app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }));

// Error handler global: semua error dari handler async berakhir di sini (lihat utils/asyncHandler)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan server.' });
});

module.exports = app;
