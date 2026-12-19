// Middleware autentikasi (JWT) + cek role
const jwt = require('jsonwebtoken');
const db = require('../config/db');

async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Silakan login terlebih dahulu.' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Sesi berakhir, silakan login lagi.' });
  }

  try {
    // cek ke DB tiap request: akun yang dinonaktifkan admin langsung ketendang
    const [rows] = await db.query(
      `SELECT u.is_active, tp.verification_status FROM users u
       LEFT JOIN teacher_profiles tp ON tp.user_id = u.id WHERE u.id = ?`,
      [payload.id]
    );
    const u = rows[0];
    if (!u || !u.is_active) return res.status(401).json({ message: 'Akun tidak aktif.' });
    if (payload.role === 'teacher' && u.verification_status !== 'approved')
      return res.status(403).json({ message: 'Akun guru belum disetujui.' });
    req.user = payload;
    next();
  } catch (e) {
    next(e);
  }
}

// contoh: requireRole('teacher', 'admin')
const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'Kamu tidak punya izin untuk halaman ini.' });

module.exports = { authenticate, requireRole };
