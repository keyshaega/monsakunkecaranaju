// Middleware autentikasi (JWT) dan pembatasan akses berdasarkan role user
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Verifikasi token JWT dari header Authorization dan pastikan akun masih aktif di DB
async function authenticate(req, res, next) {
  // Ambil token setelah prefix "Bearer "
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Silakan login terlebih dahulu.' });

  // Validasi tanda tangan dan masa berlaku token JWT
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Sesi berakhir, silakan login lagi.' });
  }

  try {
    // Cek status akun ke DB di tiap request: akun yang dinonaktifkan admin langsung ditolak
    const [rows] = await db.query(
      `SELECT u.is_active, tp.verification_status FROM users u
       LEFT JOIN teacher_profiles tp ON tp.user_id = u.id WHERE u.id = ?`,
      [payload.id]
    );
    const u = rows[0];
    if (!u || !u.is_active) return res.status(401).json({ message: 'Akun tidak aktif.' });
    // Khusus guru, wajib sudah diverifikasi/disetujui admin
    if (payload.role === 'teacher' && u.verification_status !== 'approved')
      return res.status(403).json({ message: 'Akun guru belum disetujui.' });
    // Simpan data user dari token ke req.user untuk dipakai route/controller berikutnya
    req.user = payload;
    next();
  } catch (e) {
    next(e);
  }
}

// Factory middleware untuk membatasi endpoint ke role tertentu, contoh: requireRole('teacher', 'admin')
const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'Kamu tidak punya izin untuk halaman ini.' });

module.exports = { authenticate, requireRole };
