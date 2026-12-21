// Entry point server: memuat aplikasi Express lalu menjalankannya di port terpilih
const app = require('./app');

// Gunakan PORT dari .env, atau fallback ke 5000 saat pengembangan lokal
const port = process.env.PORT || 5000;
// Mulai mendengarkan request HTTP masuk
app.listen(port, () => console.log(`Monsakun API jalan di http://localhost:${port}`));
