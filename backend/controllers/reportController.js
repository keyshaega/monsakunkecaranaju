// Laporan hasil belajar untuk guru dan admin:
// guru hanya melihat data dari soal buatannya, sedangkan admin melihat seluruh data.
const db = require('../config/db');
const { describeAnswer } = require('../services/answerReader');

// Helper pembatas query: filter created_by jika role guru, tanpa filter jika admin
const scope = (req) =>
  req.user.role === 'teacher' ? { sql: ' AND q.created_by = ?', p: [req.user.id] } : { sql: '', p: [] };

// GET /teacher/dashboard - ringkasan jumlah soal per level, statistik pengerjaan, dan 8 jawaban terbaru
exports.teacherDashboard = async (req, res) => {
  const sc = scope(req);
  const [byLevel] = await db.query(
    `SELECT q.level_id, COUNT(*) AS total FROM questions q WHERE 1=1 ${sc.sql} GROUP BY q.level_id`, sc.p);
  const [[stats]] = await db.query(
    `SELECT COUNT(DISTINCT sa.student_id) AS students, COUNT(*) AS attempts,
            COALESCE(ROUND(AVG(sa.score)), 0) AS avg_score,
            COALESCE(ROUND(SUM(sa.is_correct) / COUNT(*) * 100), 0) AS success_rate
     FROM student_answers sa JOIN questions q ON q.id = sa.question_id WHERE 1=1 ${sc.sql}`, sc.p);
  const [recent] = await db.query(
    `SELECT sa.id, u.full_name AS student, q.title, sa.is_correct, sa.score, sa.created_at
     FROM student_answers sa JOIN questions q ON q.id = sa.question_id JOIN users u ON u.id = sa.student_id
     WHERE 1=1 ${sc.sql} ORDER BY sa.created_at DESC LIMIT 8`, sc.p);
  // Pastikan semua level (1, 2, 3) selalu muncul meski jumlah soalnya 0
  const levels = { 1: 0, 2: 0, 3: 0 };
  byLevel.forEach((r) => { levels[r.level_id] = r.total; });
  res.json({ total_questions: Object.values(levels).reduce((a, b) => a + b, 0), levels, ...stats, recent });
};

// GET /reports/students - daftar siswa yang pernah mengerjakan soal dalam scope guru/admin
exports.students = async (req, res) => {
  const sc = scope(req);
  const [rows] = await db.query(
    `SELECT u.id, u.full_name, u.username, sp.grade, COUNT(*) AS attempts, SUM(sa.is_correct) AS correct,
            ROUND(AVG(sa.score)) AS avg_score, MAX(sa.created_at) AS last_active
     FROM student_answers sa JOIN questions q ON q.id = sa.question_id
     JOIN users u ON u.id = sa.student_id JOIN student_profiles sp ON sp.user_id = u.id
     WHERE 1=1 ${sc.sql} GROUP BY u.id, u.full_name, u.username, sp.grade ORDER BY last_active DESC`, sc.p);
  res.json(rows);
};

// GET /reports/results - daftar hingga 300 hasil pengerjaan siswa (bisa difilter per soal atau per siswa)
exports.results = async (req, res) => {
  const sc = scope(req);
  const p = [...sc.p];
  let extra = '';
  if (req.query.question_id) { extra += ' AND q.id = ?'; p.push(Number(req.query.question_id)); }
  if (req.query.student_id) { extra += ' AND sa.student_id = ?'; p.push(Number(req.query.student_id)); }
  const [rows] = await db.query(
    `SELECT sa.id, u.full_name AS student, sp.grade, q.id AS question_id, q.title, q.level_id,
            sa.attempt_no, sa.is_correct, sa.score, sa.hints_used, sa.duration_sec, sa.timed_out, sa.created_at
     FROM student_answers sa JOIN questions q ON q.id = sa.question_id
     JOIN users u ON u.id = sa.student_id JOIN student_profiles sp ON sp.user_id = u.id
     WHERE 1=1 ${sc.sql} ${extra} ORDER BY sa.created_at DESC LIMIT 300`, p);
  res.json(rows);
};

// GET /reports/results/:id - detail satu pengerjaan siswa dengan jawaban yang sudah diterjemahkan ke teks
exports.resultDetail = async (req, res) => {
  const sc = scope(req);
  const [[a]] = await db.query(
    `SELECT sa.*, u.full_name AS student, q.title, q.level_id, q.story FROM student_answers sa
     JOIN questions q ON q.id = sa.question_id JOIN users u ON u.id = sa.student_id
     WHERE sa.id = ? ${sc.sql}`, [req.params.id, ...sc.p]);
  if (!a) return res.status(404).json({ message: 'Data tidak ditemukan.' });
  res.json({ ...a, details: await describeAnswer(db, a) });
};

// GET /reports/summary - rekap performa per level & kelas serta 5 siswa dengan poin tertinggi
exports.summary = async (req, res) => {
  const [perLevel] = await db.query(
    `SELECT q.level_id, q.grade, COUNT(*) AS attempts, ROUND(AVG(sa.score)) AS avg_score,
            ROUND(SUM(sa.is_correct) / COUNT(*) * 100) AS success_rate
     FROM student_answers sa JOIN questions q ON q.id = sa.question_id
     GROUP BY q.level_id, q.grade ORDER BY q.level_id, q.grade`);
  const [top] = await db.query(
    `SELECT u.full_name, sp.grade, sp.total_points, sp.total_stars FROM student_profiles sp
     JOIN users u ON u.id = sp.user_id ORDER BY sp.total_points DESC LIMIT 5`);
  res.json({ perLevel, top });
};
