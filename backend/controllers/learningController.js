// Semua endpoint buat siswa: ambil soal, sesi pengerjaan, cek tahap, submit, progres, reward.
//
// Alur satu soal:  start (server catat waktu mulai) -> [hint / check-stage]* -> submit (sekali saja)
// Waktu, jumlah petunjuk, dan salah-cek dicatat SERVER di tabel attempt_sessions,
// jadi browser tidak bisa mengarang nilai, waktu, atau mengirim ulang jawaban yang sama.
const crypto = require('crypto');
const db = require('../config/db');
const { loadFull, toStudentView } = require('../models/questionModel');
const { STAGES, gradeStage, gradeAll } = require('../services/grading');
const { levelStatuses, syncProgress } = require('../services/progressService');
const { awardBadges, awardDaily, DAILY } = require('../services/rewardService');
const { SESSION_MAX_SEC, isOvertime, computeScore, computeRewards } = require('../services/scoring');
const { describeAnswer } = require('../services/answerReader');

// Ambil kelas (1/2/3) milik siswa dari tabel student_profiles
const gradeOf = async (userId) =>
  (await db.query('SELECT grade FROM student_profiles WHERE user_id = ?', [userId]))[0][0].grade;

// Cek apakah soal boleh diakses siswa: kelas cocok, status published, dan level sudah terbuka
async function accessibleQuestion(userId, questionId) {
  const grade = await gradeOf(userId);
  const q = await loadFull(db, questionId);
  if (!q || q.grade !== grade || q.status !== 'published') return { error: [404, 'Soal tidak ditemukan.'] };
  const statuses = await levelStatuses(db, userId, grade);
  if (!statuses.find((s) => s.level_id === q.level_id).unlocked)
    return { error: [403, 'Level ini masih terkunci. Selesaikan level sebelumnya dulu ya!'] };
  return { q, grade };
}

// Ambil sesi pengerjaan aktif milik siswa (belum disubmit dan belum kedaluwarsa)
async function loadSession(userId, sessionId) {
  const [[s]] = await db.query(
    `SELECT *, TIMESTAMPDIFF(SECOND, started_at, NOW()) AS elapsed
     FROM attempt_sessions WHERE id = ? AND student_id = ?`, [String(sessionId || ''), userId]);
  if (!s) return { error: [404, 'Sesi pengerjaan tidak ditemukan. Buka ulang soalnya ya.'] };
  if (s.submitted_at) return { error: [409, 'Jawaban untuk sesi ini sudah dikirim.'] };
  if (s.elapsed > SESSION_MAX_SEC) return { error: [410, 'Sesi sudah kedaluwarsa. Buka ulang soalnya ya.'] };
  return { s };
}

// Helper singkat untuk mengirim respons error [status, message]
const fail = (res, [status, message]) => res.status(status).json({ message });

// ---------------------------------------------------------------- dashboard & daftar
// GET /learning/dashboard - ringkasan profil, progres level, rekomendasi soal, hari aktif, dan tantangan harian
exports.dashboard = async (req, res) => {
  const id = req.user.id;
  // Ambil profil & statistik dasar siswa
  const [[p]] = await db.query(
    `SELECT u.full_name, sp.grade, sp.total_points, sp.total_stars, sp.streak_days FROM users u
     JOIN student_profiles sp ON sp.user_id = u.id WHERE u.id = ?`, [id]);
  const levels = await levelStatuses(db, id, p.grade);
  // Hitung jumlah soal berbeda yang sudah dijawab benar beserta rata-rata skornya
  const [[s]] = await db.query(
    `SELECT COUNT(DISTINCT question_id) AS done, COALESCE(ROUND(AVG(score)), 0) AS avg_score
     FROM student_answers WHERE student_id = ? AND is_correct = 1`, [id]);

  // Cari rekomendasi soal berikutnya: soal pertama yang belum benar di level yang sudah terbuka
  const open = levels.filter((l) => l.unlocked).map((l) => l.level_id);
  const [[next]] = await db.query(
    `SELECT id, title, level_id FROM questions
     WHERE grade = ? AND status = 'published' AND level_id IN (?)
       AND id NOT IN (SELECT question_id FROM student_answers WHERE student_id = ? AND is_correct = 1)
     ORDER BY level_id, id LIMIT 1`, [p.grade, open, id]);

  // Ambil daftar tanggal aktif 7 hari terakhir untuk kalender mingguan
  const [days] = await db.query(
    `SELECT DISTINCT DATE(created_at) AS d FROM student_answers
     WHERE student_id = ? AND created_at >= CURDATE() - INTERVAL 6 DAY`, [id]);
  // Hitung progres tantangan harian hari ini & cek apakah bonus sudah diklaim
  const [[today]] = await db.query(
    `SELECT COUNT(DISTINCT question_id) AS n FROM student_answers
     WHERE student_id = ? AND is_correct = 1 AND DATE(created_at) = CURDATE()`, [id]);
  const [claimed] = await db.query(
    'SELECT 1 FROM daily_challenges WHERE student_id = ? AND challenge_date = CURDATE()', [id]);

  res.json({
    ...p, done: s.done, avg_score: s.avg_score, levels, next_question: next || null,
    active_days: days.map((x) => x.d),
    daily_challenge: {
      target: DAILY.target, done: Math.min(today.n, DAILY.target), claimed: claimed.length > 0,
      bonus_points: DAILY.points, bonus_stars: DAILY.stars,
    },
  });
};

// GET /learning/levels - daftar status buka/kunci dan progres setiap level siswa
exports.levels = async (req, res) => {
  res.json(await levelStatuses(db, req.user.id, await gradeOf(req.user.id)));
};

// GET /learning/questions - daftar soal sesuai kelas siswa beserta jumlah percobaan & skor terbaik
exports.questions = async (req, res) => {
  const grade = await gradeOf(req.user.id);
  const params = [req.user.id, grade];
  let sql = `SELECT q.id, q.title, q.level_id, q.difficulty, c.name AS category,
                    COUNT(sa.id) AS attempts, MAX(CASE WHEN sa.is_correct = 1 THEN sa.score END) AS best_score
             FROM questions q JOIN categories c ON c.id = q.category_id
             LEFT JOIN student_answers sa ON sa.question_id = q.id AND sa.student_id = ?
             WHERE q.grade = ? AND q.status = 'published'`;
  if (req.query.level) { sql += ' AND q.level_id = ?'; params.push(Number(req.query.level)); }
  const [rows] = await db.query(sql + ' GROUP BY q.id, c.name ORDER BY q.level_id, q.id', params);
  res.json(rows);
};

// GET /learning/questions/:id - ambil detail soal versi siswa (tanpa kunci jawaban)
exports.questionDetail = async (req, res) => {
  const { q, error } = await accessibleQuestion(req.user.id, req.params.id);
  if (error) return fail(res, error);
  res.json(toStudentView(q));
};

// ---------------------------------------------------------------- sesi pengerjaan
// POST /learning/start - mulai sesi pengerjaan baru dan catat waktu mulai di server
exports.start = async (req, res) => {
  const { q, error } = await accessibleQuestion(req.user.id, req.body.question_id);
  if (error) return fail(res, error);
  const id = crypto.randomUUID();
  await db.query('INSERT INTO attempt_sessions (id, student_id, question_id) VALUES (?,?,?)', [id, req.user.id, q.id]);
  res.status(201).json({ session_id: id, time_limit_sec: q.config?.time_limit_sec || null });
};

// POST /learning/check-stage - cek satu tahap (Level 2 & 3); salah cek dicatat di server
exports.checkStage = async (req, res) => {
  const { session_id, stage, answer } = req.body;
  const { s, error } = await loadSession(req.user.id, session_id);
  if (error) return fail(res, error);
  const q = await loadFull(db, s.question_id);
  if (!q || !STAGES[q.level_id].includes(Number(stage))) return res.status(400).json({ message: 'Tahap tidak valid.' });

  const r = gradeStage(q, Number(stage), answer);
  if (!r.correct) await db.query('UPDATE attempt_sessions SET wrong_checks = wrong_checks + 1 WHERE id = ?', [s.id]);
  res.json({ correct: r.correct, feedback: r.feedback });
};

// POST /learning/hint - ambil petunjuk tahap tertentu sekaligus menambah hitungan hints_used di server
exports.hint = async (req, res) => {
  const { session_id, stage } = req.body;
  const { s, error } = await loadSession(req.user.id, session_id);
  if (error) return fail(res, error);
  const q = await loadFull(db, s.question_id);
  if (!q || !STAGES[q.level_id].includes(Number(stage))) return res.status(400).json({ message: 'Tahap tidak valid.' });

  await db.query('UPDATE attempt_sessions SET hints_used = hints_used + 1 WHERE id = ?', [s.id]);
  // Petunjuk bawaan jika guru tidak mengisi petunjuk khusus pada soal
  const fallback = {
    1: 'Baca ceritanya pelan-pelan. Angka mana yang dipakai untuk menghitung?',
    2: 'Tanya dirimu: jumlahnya jadi lebih banyak atau lebih sedikit?',
    3: 'Hitung pakai jari atau gambar kalau perlu, ya!',
    4: 'Kesimpulan harus cocok dengan hasil hitunganmu.',
  };
  res.json({ hint: q.config?.hints?.[stage] || fallback[stage] || 'Coba baca lagi soalnya ya!' });
};

// ---------------------------------------------------------------- submit
// POST /learning/submit - nilai ulang semua tahap di server, simpan hasil, hitung skor, streak, progres, dan reward.
// Sesi dikunci dulu dengan UPDATE ... WHERE submitted_at IS NULL agar klik ganda tidak menghasilkan reward dobel.
exports.submit = async (req, res) => {
  const { session_id, answers, timed_out } = req.body;
  if (answers == null || typeof answers !== 'object') return res.status(400).json({ message: 'Data jawaban tidak valid.' });

  const { s, error } = await loadSession(req.user.id, session_id);
  if (error) return fail(res, error);
  const { q, grade, error: qErr } = await accessibleQuestion(req.user.id, s.question_id);
  if (qErr) return fail(res, qErr);

  // Aturan timer: jika lewat batas waktu (+ toleransi jaringan), dianggap tidak lulus meski jawaban benar
  const limit = q.config?.time_limit_sec || null;
  const overtime = isOvertime(limit, s.elapsed);
  const graded = gradeAll(q, answers);
  const correct = graded.correct && !overtime;
  const timeUp = overtime || (!!timed_out && !graded.correct);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    // Kunci sesi secara atomik agar satu sesi hanya bisa disubmit sekali
    const [lock] = await conn.query(
      'UPDATE attempt_sessions SET submitted_at = NOW() WHERE id = ? AND submitted_at IS NULL', [s.id]);
    if (!lock.affectedRows) {
      await conn.rollback();
      return res.status(409).json({ message: 'Jawaban untuk sesi ini sudah dikirim.' });
    }

    // Hitung nomor percobaan keberapa serta cek apakah soal ini sudah pernah dijawab benar sebelumnya
    const [[prev]] = await conn.query(
      'SELECT COUNT(*) AS n, COALESCE(MAX(is_correct), 0) AS ever FROM student_answers WHERE student_id = ? AND question_id = ?',
      [req.user.id, q.id]);
    const attempt = prev.n + 1;
    // Hitung skor akhir dan poin/bintang reward
    const score = computeScore({ correct, attempt, hints: s.hints_used, wrongChecks: s.wrong_checks });
    const rw = computeRewards({
      correct, firstWin: correct && !prev.ever, level: q.level_id, attempt,
      hints: s.hints_used, limitSec: limit, elapsedSec: s.elapsed,
    });

    // Simpan ringkasan jawaban dan detail jawaban per tahap
    const [ins] = await conn.query(
      `INSERT INTO student_answers (student_id, question_id, session_id, attempt_no, is_correct, score, hints_used,
         duration_sec, timed_out, points_earned, stars_earned) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [req.user.id, q.id, s.id, attempt, correct, score, s.hints_used, s.elapsed, timeUp && !correct, rw.points, rw.stars]);
    for (const d of graded.details)
      await conn.query('INSERT INTO answer_details (answer_id, stage, given_answer, is_correct) VALUES (?,?,?,?)',
        [ins.insertId, d.stage, JSON.stringify(d.given), d.correct]);

    // Tambah poin/bintang dan perbarui streak harian (lanjut jika kemarin aktif, reset ke 1 jika bolong)
    await conn.query(
      `UPDATE student_profiles SET total_points = total_points + ?, total_stars = total_stars + ?,
         streak_days = CASE WHEN last_active_date = CURDATE() THEN streak_days
                            WHEN last_active_date = CURDATE() - INTERVAL 1 DAY THEN streak_days + 1 ELSE 1 END,
         last_active_date = CURDATE() WHERE user_id = ?`, [rw.points, rw.stars, req.user.id]);

    // Sinkronkan progres level, berikan badge baru, dan cek bonus tantangan harian
    const statuses = await levelStatuses(conn, req.user.id, grade);
    await syncProgress(conn, req.user.id, statuses);
    const reward = await awardBadges(conn, req.user.id, statuses, { correct, hints: s.hints_used });
    const daily = correct ? await awardDaily(conn, req.user.id) : null;
    await conn.query("INSERT INTO activity_logs (user_id, action, detail) VALUES (?, 'submit_answer', ?)",
      [req.user.id, `${q.title} • ${correct ? 'benar' : 'salah'}`]);
    await conn.commit();

    // Ambil feedback dari tahap pertama yang salah jika belum berhasil
    const firstWrong = graded.details.find((d) => !d.correct);
    res.json({
      answer_id: ins.insertId,
      is_correct: correct,
      timed_out: timeUp && !correct,
      feedback: correct ? 'Hebat! Kamu berhasil menyelesaikan soal ini.'
        : timeUp ? 'Waktu habis! Jangan khawatir, coba lagi ya.' : firstWrong.feedback,
      score, attempt,
      points_earned: rw.points + reward.bonus + (daily?.points || 0),
      stars_earned: rw.stars + (daily?.stars || 0),
      bonus: { speed: rw.speedBonus, no_hint: rw.noHintBonus, level: reward.bonus, daily },
      new_badges: reward.badges,
      explanation: correct ? q.explanation : null, // jawaban tidak dibocorkan selama masih salah
      level_passed: statuses.find((x) => x.level_id === q.level_id).passed,
    });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

// ---------------------------------------------------------------- riwayat, progres, reward
// GET /learning/history - ambil hingga 100 riwayat pengerjaan terbaru milik siswa
exports.history = async (req, res) => {
  const [rows] = await db.query(
    `SELECT sa.id, q.title, q.level_id, sa.attempt_no, sa.is_correct, sa.score, sa.hints_used,
            sa.duration_sec, sa.timed_out, sa.points_earned, sa.stars_earned, sa.created_at
     FROM student_answers sa JOIN questions q ON q.id = sa.question_id
     WHERE sa.student_id = ? ORDER BY sa.created_at DESC, sa.id DESC LIMIT 100`, [req.user.id]);
  res.json(rows);
};

// GET /learning/history/:id - detail satu pengerjaan milik siswa sendiri beserta uraian jawaban per tahap
exports.historyDetail = async (req, res) => {
  const [[a]] = await db.query(
    `SELECT sa.*, q.title, q.level_id, q.story, q.explanation FROM student_answers sa
     JOIN questions q ON q.id = sa.question_id WHERE sa.id = ? AND sa.student_id = ?`, [req.params.id, req.user.id]);
  if (!a) return res.status(404).json({ message: 'Data tidak ditemukan.' });
  const details = await describeAnswer(db, a);
  res.json({
    id: a.id, question_id: a.question_id, title: a.title, story: a.story, level_id: a.level_id,
    attempt_no: a.attempt_no, is_correct: !!a.is_correct, score: a.score, hints_used: a.hints_used,
    duration_sec: a.duration_sec, timed_out: !!a.timed_out, points_earned: a.points_earned,
    stars_earned: a.stars_earned, created_at: a.created_at, details,
    explanation: a.is_correct ? a.explanation : null,
  });
};

// GET /learning/progress - ringkasan progres per level dan per soal sesuai kelas siswa
exports.progress = async (req, res) => {
  const grade = await gradeOf(req.user.id);
  const levels = await levelStatuses(db, req.user.id, grade);
  const [questions] = await db.query(
    `SELECT q.id, q.title, q.level_id, COUNT(sa.id) AS attempts,
            MAX(CASE WHEN sa.is_correct = 1 THEN sa.score END) AS best_score, MAX(sa.created_at) AS last_at
     FROM questions q LEFT JOIN student_answers sa ON sa.question_id = q.id AND sa.student_id = ?
     WHERE q.grade = ? AND q.status = 'published' GROUP BY q.id, q.title, q.level_id ORDER BY q.level_id, q.id`,
    [req.user.id, grade]);
  res.json({ grade, levels, questions });
};

// GET /learning/rewards - ambil total poin, bintang, streak, dan daftar semua badge (yang sudah & belum diraih)
exports.rewards = async (req, res) => {
  const [[p]] = await db.query(
    'SELECT total_points, total_stars, streak_days FROM student_profiles WHERE user_id = ?', [req.user.id]);
  const [rewards] = await db.query(
    `SELECT r.id, r.code, r.name, r.description, sr.earned_at FROM rewards r
     LEFT JOIN student_rewards sr ON sr.reward_id = r.id AND sr.student_id = ? ORDER BY r.id`, [req.user.id]);
  res.json({ ...p, rewards });
};
