// Akses data soal: ambil lengkap, versi aman buat siswa, dan simpan kartu/opsi
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// soal + kartu + opsi + kunci jawaban (JANGAN langsung dikirim ke siswa)
async function loadFull(conn, id) {
  const [[q]] = await conn.query(
    `SELECT q.*, c.name AS category, u.full_name AS creator FROM questions q
     JOIN categories c ON c.id = q.category_id JOIN users u ON u.id = q.created_by WHERE q.id = ?`, [id]);
  if (!q) return null;
  const [cards] = await conn.query(
    'SELECT id, label, content, correct_position FROM question_cards WHERE question_id = ? ORDER BY label', [id]);
  const [options] = await conn.query(
    'SELECT id, stage, content, is_correct FROM question_options WHERE question_id = ? ORDER BY id', [id]);
  if (typeof q.config === 'string') q.config = JSON.parse(q.config);
  return { ...q, config: q.config || {}, cards, options };
}

// versi buat siswa: tanpa kunci jawaban, kartu/opsi diacak
function toStudentView(q) {
  const options = {};
  for (const o of q.options) (options[o.stage] ||= []).push({ id: o.id, content: o.content });
  // tahap 2 level 2 itu daftar operasi (+ − × ÷), urutannya dibiarin tetap
  for (const st of Object.keys(options)) if (!(q.level_id === 2 && Number(st) === 2)) options[st] = shuffle(options[st]);

  const cfg = q.config || {};
  return {
    id: q.id, title: q.title, story: q.story, equation: q.equation, level_id: q.level_id,
    grade: q.grade, difficulty: q.difficulty, category: q.category,
    cards: shuffle(q.cards.map((c) => ({ id: c.id, label: c.label, content: c.content }))),
    required_cards: q.cards.filter((c) => c.correct_position != null).length,
    options,
    steps: (cfg.steps || []).map((s) => ({ a: s.a ?? null, b: s.b })), // operasi & hasil disembunyikan
    time_limit_sec: cfg.time_limit_sec || null,
  };
}

// ganti semua kartu & opsi soal (dipakai waktu create dan update)
async function saveChildren(conn, questionId, cards = [], options = []) {
  await conn.query('DELETE FROM question_cards WHERE question_id = ?', [questionId]);
  await conn.query('DELETE FROM question_options WHERE question_id = ?', [questionId]);
  for (const [i, c] of cards.entries()) {
    const pos = c.correct_position === '' || c.correct_position == null ? null : Number(c.correct_position);
    await conn.query(
      'INSERT INTO question_cards (question_id, label, content, correct_position) VALUES (?,?,?,?)',
      [questionId, String.fromCharCode(65 + i), String(c.content).trim(), pos]);
  }
  for (const o of options) {
    await conn.query(
      'INSERT INTO question_options (question_id, stage, content, is_correct) VALUES (?,?,?,?)',
      [questionId, Number(o.stage), String(o.content).trim(), o.is_correct ? 1 : 0]);
  }
}

module.exports = { loadFull, toStudentView, saveChildren };
