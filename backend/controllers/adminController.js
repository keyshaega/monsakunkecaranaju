// Endpoint khusus admin: dashboard, manajemen pengguna, verifikasi guru, log.
const db = require('../config/db');

const log = (userId, action, detail) =>
  db.query('INSERT INTO activity_logs (user_id, action, detail) VALUES (?,?,?)', [userId, action, detail]);

exports.dashboard = async (req, res) => {
  const [[c]] = await db.query(
    `SELECT (SELECT COUNT(*) FROM users WHERE role='student') AS students,
            (SELECT COUNT(*) FROM users WHERE role='teacher') AS teachers,
            (SELECT COUNT(*) FROM teacher_profiles WHERE verification_status='pending') AS pending_teachers,
            (SELECT COUNT(*) FROM questions) AS questions,
            (SELECT COUNT(*) FROM student_answers) AS attempts,
            (SELECT COALESCE(ROUND(AVG(score)),0) FROM student_answers) AS avg_score`);
  const [rows] = await db.query(
    `SELECT DATE(created_at) AS d, COUNT(*) AS n FROM student_answers
     WHERE created_at >= CURDATE() - INTERVAL 6 DAY GROUP BY d`);
  // isi hari yang kosong dengan 0 biar grafiknya lengkap 7 hari
  const chart = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    chart.push({ date: key, count: rows.find((r) => r.d === key)?.n || 0 });
  }
  const [recent] = await db.query(
    `SELECT l.id, l.action, l.detail, l.created_at, u.full_name FROM activity_logs l
     LEFT JOIN users u ON u.id = l.user_id ORDER BY l.created_at DESC, l.id DESC LIMIT 8`);
  res.json({ ...c, chart, recent });
};

exports.users = async (req, res) => {
  const { role, search, status, grade } = req.query;
  const where = ["u.role <> 'admin'"];
  const p = [];
  if (role) { where.push('u.role = ?'); p.push(role); }
  if (status === 'active') where.push('u.is_active = 1');
  if (status === 'inactive') where.push('u.is_active = 0');
  if (grade) { where.push('sp.grade = ?'); p.push(Number(grade)); }
  if (search) { where.push('(u.full_name LIKE ? OR u.username LIKE ?)'); p.push(`%${search}%`, `%${search}%`); }
  const [rows] = await db.query(
    `SELECT u.id, u.role, u.full_name, u.username, u.email, u.is_active, u.created_at,
            sp.grade, tp.verification_status
     FROM users u LEFT JOIN student_profiles sp ON sp.user_id = u.id
     LEFT JOIN teacher_profiles tp ON tp.user_id = u.id
     WHERE ${where.join(' AND ')} ORDER BY u.created_at DESC`, p);
  res.json(rows);
};

exports.userDetail = async (req, res) => {
  const [[u]] = await db.query(
    `SELECT u.id, u.role, u.full_name, u.username, u.email, u.is_active, u.created_at,
            sp.grade, sp.total_points, sp.total_stars, sp.streak_days, tp.nip, tp.verification_status
     FROM users u LEFT JOIN student_profiles sp ON sp.user_id = u.id
     LEFT JOIN teacher_profiles tp ON tp.user_id = u.id WHERE u.id = ?`, [req.params.id]);
  if (!u || u.role === 'admin') return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });

  if (u.role === 'student') {
    const [[s]] = await db.query(
      `SELECT COUNT(*) AS attempts, COALESCE(SUM(is_correct),0) AS correct, COALESCE(ROUND(AVG(score)),0) AS avg_score
       FROM student_answers WHERE student_id = ?`, [u.id]);
    u.stats = s;
  } else {
    const [[s]] = await db.query('SELECT COUNT(*) AS questions FROM questions WHERE created_by = ?', [u.id]);
    u.stats = s;
  }
  res.json(u);
};

exports.updateUser = async (req, res) => {
  const { full_name, email, grade, is_active } = req.body;
  const [[u]] = await db.query('SELECT id, role FROM users WHERE id = ?', [req.params.id]);
  if (!u || u.role === 'admin') return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
  const cleanName = String(full_name || '').trim();
  if (!cleanName) return res.status(400).json({ message: 'Nama tidak boleh kosong.' });
  if (cleanName.length < 2) return res.status(400).json({ message: 'Nama lengkap minimal 2 karakter.' });
  const cleanEmail = email && String(email).trim() ? String(email).trim() : null;
  if (cleanEmail) {
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return res.status(400).json({ message: 'Format email tidak valid.' });
    const [dup] = await db.query('SELECT id FROM users WHERE email = ? AND id <> ?', [cleanEmail, u.id]);
    if (dup.length) return res.status(409).json({ message: 'Email sudah dipakai akun lain.' });
  }
  if (u.role === 'student' && grade !== undefined && ![1, 2, 3].includes(Number(grade))) {
    return res.status(400).json({ message: 'Kelas siswa harus 1, 2, atau 3.' });
  }
  await db.query('UPDATE users SET full_name = ?, email = ?, is_active = ? WHERE id = ?',
    [cleanName, cleanEmail, is_active ? 1 : 0, u.id]);
  if (u.role === 'student' && [1, 2, 3].includes(Number(grade)))
    await db.query('UPDATE student_profiles SET grade = ? WHERE user_id = ?', [Number(grade), u.id]);
  await log(req.user.id, 'update_user', `${cleanName} (${is_active ? 'aktif' : 'nonaktif'})`);
  res.json({ message: 'Data pengguna diperbarui.' });
};

exports.deleteUser = async (req, res) => {
  const [[u]] = await db.query('SELECT id, role, full_name FROM users WHERE id = ?', [req.params.id]);
  if (!u || u.role === 'admin') return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    // soal milik guru dipindah ke admin biar bank soal ga ilang
    await conn.query('UPDATE questions SET created_by = ? WHERE created_by = ?', [req.user.id, u.id]);
    await conn.query('DELETE FROM users WHERE id = ?', [u.id]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  await log(req.user.id, 'delete_user', u.full_name);
  res.json({ message: 'Akun dihapus.' });
};

exports.teachers = async (req, res) => {
  const p = [];
  let where = '';
  if (req.query.status) { where = 'WHERE tp.verification_status = ?'; p.push(req.query.status); }
  const [rows] = await db.query(
    `SELECT u.id, u.full_name, u.email, u.created_at, tp.nip, tp.verification_status, tp.verified_at
     FROM teacher_profiles tp JOIN users u ON u.id = tp.user_id ${where} ORDER BY u.created_at DESC`, p);
  res.json(rows);
};

const setStatus = (status, text) => async (req, res) => {
  const [r] = await db.query(
    'UPDATE teacher_profiles SET verification_status = ?, verified_at = NOW() WHERE user_id = ?', [status, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Guru tidak ditemukan.' });
  await log(req.user.id, `teacher_${status}`, `Guru id ${req.params.id}`);
  res.json({ message: text });
};
exports.approveTeacher = setStatus('approved', 'Guru disetujui.');
exports.rejectTeacher = setStatus('rejected', 'Pendaftaran guru ditolak.');

exports.logs = async (req, res) => {
  const [rows] = await db.query(
    `SELECT l.id, l.action, l.detail, l.created_at, u.full_name, u.role FROM activity_logs l
     LEFT JOIN users u ON u.id = l.user_id ORDER BY l.created_at DESC, l.id DESC LIMIT 200`);
  res.json(rows);
};

// ringkasan per kelas (1-3): jumlah siswa dan soal terbit per level
exports.classes = async (req, res) => {
  const [students] = await db.query(
    `SELECT sp.grade, COUNT(*) AS students, COALESCE(SUM(u.is_active), 0) AS active
     FROM student_profiles sp JOIN users u ON u.id = sp.user_id GROUP BY sp.grade`);
  const [qs] = await db.query(
    "SELECT grade, level_id, COUNT(*) AS total FROM questions WHERE status = 'published' GROUP BY grade, level_id");
  res.json([1, 2, 3].map((g) => ({
    grade: g,
    students: students.find((x) => x.grade === g)?.students || 0,
    active: Number(students.find((x) => x.grade === g)?.active || 0),
    questions: Object.fromEntries([1, 2, 3].map((l) => [l, qs.find((x) => x.grade === g && x.level_id === l)?.total || 0])),
  })));
};
