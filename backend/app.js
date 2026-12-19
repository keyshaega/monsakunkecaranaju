// Setup Express: CORS, JSON parser, routes, dan penangkap error
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./routes');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());
app.use('/api', routes);

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }));

// semua error dari handler async berakhir di sini (lihat utils/asyncHandler)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan server.' });
});

module.exports = app;
