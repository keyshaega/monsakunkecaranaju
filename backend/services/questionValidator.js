// Validasi payload soal dari guru/admin. Return string error, atau null kalau aman.
const { OPS } = require('./grading');

const filled = (v) => String(v ?? '').trim().length > 0;
const isNum = (v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));

function checkCardOrder(cards, label) {
  if (cards.length < 3 || cards.length > 8) return `Isi ${label} antara 3 sampai 8.`;
  if (cards.some((c) => !filled(c.content))) return `Semua ${label} harus ada isinya.`;
  const pos = cards.map((c) => c.correct_position).filter((p) => p !== null && p !== undefined && p !== '').map(Number);
  if (pos.length < 2) return `Tentukan minimal 2 ${label} yang jadi jawaban beserta urutannya.`;
  const sorted = [...pos].sort((a, b) => a - b);
  if (!sorted.every((p, i) => p === i + 1)) return 'Urutan jawaban harus 1, 2, 3, … tanpa loncat atau kembar.';
  return null;
}

function checkOptions(opts, stage, { min = 2, exactlyOne = false }) {
  const list = opts.filter((o) => Number(o.stage) === stage);
  if (list.length < min) return `Tahap ${stage} butuh minimal ${min} pilihan.`;
  if (list.some((o) => !filled(o.content))) return `Pilihan tahap ${stage} tidak boleh kosong.`;
  const right = list.filter((o) => o.is_correct).length;
  if (right < 1) return `Tahap ${stage} butuh minimal 1 jawaban benar.`;
  if (exactlyOne && right !== 1) return `Tahap ${stage} harus punya tepat 1 jawaban benar.`;
  return null;
}

function validateQuestion(b) {
  if (!filled(b.title)) return 'Judul soal wajib diisi.';
  if (!filled(b.story)) return 'Cerita atau deskripsi soal wajib diisi.';
  if (![1, 2, 3].includes(Number(b.grade))) return 'Kelas harus 1, 2, atau 3.';
  const level = Number(b.level_id);
  if (![1, 2, 3].includes(level)) return 'Level harus 1, 2, atau 3.';
  if (!Number(b.category_id)) return 'Kategori wajib dipilih.';
  if (!['easy', 'medium', 'hard'].includes(b.difficulty)) return 'Tingkat kesulitan tidak valid.';
  if (!['draft', 'published'].includes(b.status)) return 'Status soal tidak valid.';

  const cards = Array.isArray(b.cards) ? b.cards : [];
  const opts = Array.isArray(b.options) ? b.options : [];
  const cfg = b.config || {};

  if (level === 1) {
    if (!filled(b.equation)) return 'Level 1 butuh operasi matematika, misalnya 4 + 3 = ....';
    return checkCardOrder(cards, 'kartu');
  }

  if (level === 2) {
    return (
      checkOptions(opts, 1, { min: 2 }) ||
      checkOptions(opts, 2, { min: 2, exactlyOne: true }) ||
      (isNum(cfg.answer) ? null : 'Hasil jawaban akhir harus berupa angka.')
    );
  }

  // level 3
  const stepErr = checkCardOrder(cards, 'langkah');
  if (stepErr) return stepErr;
  const steps = Array.isArray(cfg.steps) ? cfg.steps : [];
  if (steps.length < 2) return 'Level 3 butuh minimal 2 tahapan hitung.';
  for (const [i, s] of steps.entries()) {
    if (!OPS.includes(s.op)) return `Operasi langkah ${i + 1} tidak valid.`;
    if (!isNum(s.b) || !isNum(s.result)) return `Angka dan hasil langkah ${i + 1} harus diisi.`;
    if (i === 0 && !isNum(s.a)) return 'Langkah 1 harus punya angka pertama.';
    if (s.a !== null && s.a !== undefined && !isNum(s.a)) return `Angka pertama langkah ${i + 1} tidak valid.`;
  }
  if (cfg.time_limit_sec != null && (!isNum(cfg.time_limit_sec) || Number(cfg.time_limit_sec) < 30))
    return 'Batas waktu minimal 30 detik (atau kosongkan).';
  return checkOptions(opts, 4, { min: 2, exactlyOne: true });
}

module.exports = { validateQuestion };
