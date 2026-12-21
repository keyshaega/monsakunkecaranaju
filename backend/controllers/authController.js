// Endpoint autentikasi & profil: registrasi siswa/guru, login, ambil profil, ubah profil, dan logout.
// Catatan: password disimpan dan dibandingkan sebagai teks biasa (tanpa hash).
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Helper membuat token JWT berisi id, role, dan nama pengguna
const sign = (u) =>
  jwt.sign({ id: u.id, role: u.role, name: u.full_name }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Helper mengecek field wajib mana saja yang masih kosong
const empty = (obj, keys) => keys.filter((k) => !String(obj[k] ?? '').trim());

// POST /auth/register/student - pendaftaran akun siswa baru
exports.registerStudent = async (req, res) => {
  const { full_name, username, grade, password, confirm_password } = req.body;
  // Validasi input dasar siswa
  if (empty(req.body, ['full_name', 'username', 'grade', 'password']).length)
    return res.status(400).json({ message: 'Semua kolom wajib diisi.' });
  const cleanName = String(full_name).trim();
  const cleanUser = String(username).trim();
  if (cleanName.length < 2) return res.status(400).json({ message: 'Nama lengkap minimal 2 karakter.' });
  if (cleanUser.length < 3 || /\s/.test(cleanUser))
    return res.status(400).json({ message: 'Username minimal 3 karakter dan tanpa spasi.' });
  if (![1, 2, 3].includes(Number(grade))) return res.status(400).json({ message: 'Kelas harus 1, 2, atau 3.' });
  if (String(password).length < 6) return res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
  if (password !== confirm_password) return res.status(400).json({ message: 'Konfirmasi kata sandi tidak sama.' });

  const conn = await db.getConnection();
  try {
    // Pastikan username belum terpakai
    const [dup] = await conn.query('SELECT id FROM users WHERE username = ?', [cleanUser]);
    if (dup.length) return res.status(409).json({ message: 'Username sudah dipakai.' });

    // Simpan akun, profil siswa, progres awal (Level 1 terbuka), dan log dalam satu transaksi
    await conn.beginTransaction();
    const [r] = await conn.query(
      "INSERT INTO users (role, full_name, username, password) VALUES ('student', ?, ?, ?)",
      [cleanName, cleanUser, password]);
    await conn.query('INSERT INTO student_profiles (user_id, grade) VALUES (?, ?)', [r.insertId, Number(grade)]);
    await conn.query(
      'INSERT INTO learning_progress (student_id, level_id, is_unlocked) SELECT ?, id, (id = 1) FROM levels', [r.insertId]);
    await conn.query("INSERT INTO activity_logs (user_id, action, detail) VALUES (?, 'register_student', ?)",
      [r.insertId, `Siswa baru: ${cleanUser}`]);
    await conn.commit();
    res.status(201).json({ message: 'Registrasi berhasil! Silakan masuk.' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

// POST /auth/register/teacher - pendaftaran akun guru (menunggu verifikasi admin)
exports.registerTeacher = async (req, res) => {
  const { full_name, nip, email, password, confirm_password } = req.body;
  // Validasi input dasar guru
  if (empty(req.body, ['full_name', 'nip', 'email', 'password']).length)
    return res.status(400).json({ message: 'Semua kolom wajib diisi.' });
  const cleanName = String(full_name).trim();
  const cleanNip = String(nip).trim();
  const cleanEmail = String(email).trim();
  if (cleanName.length < 2) return res.status(400).json({ message: 'Nama lengkap minimal 2 karakter.' });
  if (!/^\d{8,20}$/.test(cleanNip)) return res.status(400).json({ message: 'NIP harus 8-20 digit angka.' });
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return res.status(400).json({ message: 'Format email tidak valid.' });
  if (String(password).length < 6) return res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
  if (password !== confirm_password) return res.status(400).json({ message: 'Konfirmasi kata sandi tidak sama.' });

  const conn = await db.getConnection();
  try {
    // Pastikan NIP dan email belum terdaftar
    const [dup] = await conn.query('SELECT id FROM users WHERE username = ? OR email = ?', [cleanNip, cleanEmail]);
    if (dup.length) return res.status(409).json({ message: 'NIP atau email sudah terdaftar.' });

    await conn.beginTransaction();
    // Username guru memakai NIP dan status verifikasi awalnya selalu pending
    const [r] = await conn.query(
      "INSERT INTO users (role, full_name, username, email, password) VALUES ('teacher', ?, ?, ?, ?)",
      [cleanName, cleanNip, cleanEmail, password]);
    await conn.query("INSERT INTO teacher_profiles (user_id, nip, verification_status) VALUES (?, ?, 'pending')", [r.insertId, cleanNip]);
    await conn.query("INSERT INTO activity_logs (user_id, action, detail) VALUES (?, 'register_teacher', ?)",
      [r.insertId, `Guru mendaftar: ${cleanName} (${cleanNip})`]);
    await conn.commit();
    res.status(201).json({ message: 'Pendaftaran terkirim. Tunggu persetujuan admin.' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

// POST /auth/login - verifikasi kredensial dan terbitkan token JWT
exports.login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username dan kata sandi wajib diisi.' });

  // Ambil data user beserta status verifikasi (khusus guru)
  const [rows] = await db.query(
    `SELECT u.*, tp.verification_status FROM users u
     LEFT JOIN teacher_profiles tp ON tp.user_id = u.id WHERE u.username = ?`, [username.trim()]);
  const user = rows[0];
  // Pesan error disamakan agar tidak membocorkan apakah username terdaftar
  if (!user || String(password) !== user.password)
    return res.status(401).json({ message: 'Username atau kata sandi salah.' });
  if (!user.is_active) return res.status(403).json({ message: 'Akun kamu dinonaktifkan.' });
  // Tolak login jika guru belum disetujui admin
  if (user.role === 'teacher' && user.verification_status !== 'approved')
    return res.status(403).json({ message: 'Akun guru belum disetujui.', status: user.verification_status });

  await db.query("INSERT INTO activity_logs (user_id, action, detail) VALUES (?, 'login', ?)", [user.id, user.username]);
  res.json({ token: sign(user), user: { id: user.id, role: user.role, full_name: user.full_name } });
};

// GET /auth/me - ambil profil pengguna yang sedang login (termasuk poin/bintang jika siswa)
exports.me = async (req, res) => {
  const [rows] = await db.query(
    `SELECT u.id, u.role, u.full_name, u.username, u.email, u.created_at,
            sp.grade, sp.total_points, sp.total_stars, sp.streak_days
     FROM users u LEFT JOIN student_profiles sp ON sp.user_id = u.id WHERE u.id = ?`, [req.user.id]);
  if (!rows[0]) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
  res.json(rows[0]);
};

// PUT /auth/profile - ubah nama, email, atau kata sandi untuk semua role (kelas siswa tidak bisa diubah sendiri)
exports.updateProfile = async (req, res) => {
  const { full_name, email, current_password, new_password } = req.body;
  const cleanName = String(full_name || '').trim();
  if (!cleanName) return res.status(400).json({ message: 'Nama tidak boleh kosong.' });
  if (cleanName.length < 2) return res.status(400).json({ message: 'Nama lengkap minimal 2 karakter.' });

  // Validasi format & duplikasi email bila diisi
  if (email && String(email).trim()) {
    const cleanEmail = String(email).trim();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return res.status(400).json({ message: 'Format email tidak valid.' });
    const [dup] = await db.query('SELECT id FROM users WHERE email = ? AND id <> ?', [cleanEmail, req.user.id]);
    if (dup.length) return res.status(409).json({ message: 'Email sudah dipakai akun lain.' });
  }

  // Cegah pengisian password lama tanpa password baru
  if (current_password && !new_password) {
    return res.status(400).json({ message: 'Kata sandi baru wajib diisi untuk mengganti kata sandi.' });
  }

  // Jika ingin ganti kata sandi, verifikasi dulu kata sandi lama
  if (new_password) {
    if (String(new_password).length < 6) return res.status(400).json({ message: 'Kata sandi baru minimal 6 karakter.' });
    const [[u]] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    if (!current_password || current_password !== u.password)
      return res.status(400).json({ message: 'Kata sandi lama salah.' });
    await db.query('UPDATE users SET password = ? WHERE id = ?', [new_password, req.user.id]);
  }

  // Simpan perubahan nama dan email (email lama dipertahankan jika input kosong)
  await db.query('UPDATE users SET full_name = ?, email = COALESCE(?, email) WHERE id = ?',
    [cleanName, email && String(email).trim() ? String(email).trim() : null, req.user.id]);
  res.json({ message: new_password ? 'Kata sandi berhasil diperbarui.' : 'Profil berhasil disimpan.' });
};

// POST /auth/logout - logout stateless (token cukup dihapus di sisi frontend)
exports.logout = (req, res) => res.json({ message: 'Berhasil keluar.' }); // JWT stateless: token dibuang di frontend
