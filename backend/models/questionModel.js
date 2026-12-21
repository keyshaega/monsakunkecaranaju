// Akses data soal: ambil data lengkap, format aman untuk siswa, dan simpan kartu/opsi

// Helper acak urutan array (algoritma Fisher-Yates) tanpa mengubah array asli
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Ambil data soal lengkap beserta kartu, opsi, dan kunci jawaban (JANGAN langsung dikirim ke siswa)
async function loadFull(conn, id) {
  const [[q]] = await conn.query(
    `SELECT q.*, c.name AS category, u.full_name AS creator FROM questions q
     JOIN categories c ON c.id = q.category_id JOIN users u ON u.id = q.created_by WHERE q.id = ?`, [id]);
  if (!q) return null;
  // Ambil semua kartu dan opsi milik soal ini
  const [cards] = await conn.query(
    'SELECT id, label, content, correct_position FROM question_cards WHERE question_id = ? ORDER BY label', [id]);
  const [options] = await conn.query(
    'SELECT id, stage, content, is_correct FROM question_options WHERE question_id = ? ORDER BY id', [id]);
  // Parse kolom config jika driver mengembalikannya sebagai string JSON
  if (typeof q.config === 'string') q.config = JSON.parse(q.config);
  return { ...q, config: q.config || {}, cards, options };
}

// Ubah data soal ke versi aman untuk siswa: kunci jawaban dihapus dan kartu/opsi diacak
function toStudentView(q) {
  // Kelompokkan opsi per tahap tanpa menyertakan flag is_correct
  const options = {};
  for (const o of q.options) (options[o.stage] ||= []).push({ id: o.id, content: o.content });
  // Acak urutan opsi tiap tahap; khusus tahap 2 level 2 (daftar operasi + − × ÷), urutannya dibiarkan tetap
  for (const st of Object.keys(options)) if (!(q.level_id === 2 && Number(st) === 2)) options[st] = shuffle(options[st]);

  const cfg = q.config || {};
  return {
    id: q.id, title: q.title, story: q.story, equation: q.equation, level_id: q.level_id,
    grade: q.grade, difficulty: q.difficulty, category: q.category,
    // Acak kartu tanpa menyertakan correct_position
    cards: shuffle(q.cards.map((c) => ({ id: c.id, label: c.label, content: c.content }))),
    // Jumlah kartu yang wajib disusun (bukan kartu pengecoh)
    required_cards: q.cards.filter((c) => c.correct_position != null).length,
    options,
    // Kirim angka tiap langkah saja; simbol operasi & hasil disembunyikan dari siswa
    steps: (cfg.steps || []).map((s) => ({ a: s.a ?? null, b: s.b })),
    time_limit_sec: cfg.time_limit_sec || null,
  };
}

// Ganti seluruh kartu & opsi milik suatu soal (dipakai saat create dan update)
async function saveChildren(conn, questionId, cards = [], options = []) {
  // Bersihkan data lama terlebih dulu agar sinkron dengan input terbaru
  await conn.query('DELETE FROM question_cards WHERE question_id = ?', [questionId]);
  await conn.query('DELETE FROM question_options WHERE question_id = ?', [questionId]);
  // Simpan ulang kartu dengan label otomatis A, B, C, ... (65 = kode ASCII 'A')
  for (const [i, c] of cards.entries()) {
    const pos = c.correct_position === '' || c.correct_position == null ? null : Number(c.correct_position);
    await conn.query(
      'INSERT INTO question_cards (question_id, label, content, correct_position) VALUES (?,?,?,?)',
      [questionId, String.fromCharCode(65 + i), String(c.content).trim(), pos]);
  }
  // Simpan ulang opsi jawaban beserta tahap dan status kebenarannya
  for (const o of options) {
    await conn.query(
      'INSERT INTO question_options (question_id, stage, content, is_correct) VALUES (?,?,?,?)',
      [questionId, Number(o.stage), String(o.content).trim(), o.is_correct ? 1 : 0]);
  }
}

module.exports = { loadFull, toStudentView, saveChildren };
