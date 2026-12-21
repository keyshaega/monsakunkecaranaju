// Validasi payload soal dari guru/admin. Return string pesan error, atau null kalau valid.
const { OPS } = require('./grading');

// Helper cek teks tidak kosong dan cek nilai berupa angka valid (finite)
const filled = (v) => String(v ?? '').trim().length > 0;
const isNum = (v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));

// Validasi kartu cerita/langkah: jumlah 3-8, isi wajib ada, urutan jawaban beruntun mulai dari 1
function checkCardOrder(cards, label) {
  if (cards.length < 3 || cards.length > 8) return `Isi ${label} antara 3 sampai 8.`;
  if (cards.some((c) => !filled(c.content))) return `Semua ${label} harus ada isinya.`;
  // Ambil posisi jawaban yang diisi (abaikan kartu pengecoh yang posisinya null/kosong)
  const pos = cards.map((c) => c.correct_position).filter((p) => p !== null && p !== undefined && p !== '').map(Number);
  if (pos.length < 2) return `Tentukan minimal 2 ${label} yang jadi jawaban beserta urutannya.`;
  // Pastikan urutan tepat 1, 2, 3, ... tanpa angka loncat atau kembar
  const sorted = [...pos].sort((a, b) => a - b);
  if (!sorted.every((p, i) => p === i + 1)) return 'Urutan jawaban harus 1, 2, 3, … tanpa loncat atau kembar.';
  return null;
}

// Validasi daftar opsi pilihan pada tahap tertentu (jumlah minimal, isi, dan jumlah kunci benar)
function checkOptions(opts, stage, { min = 2, exactlyOne = false }) {
  const list = opts.filter((o) => Number(o.stage) === stage);
  if (list.length < min) return `Tahap ${stage} butuh minimal ${min} pilihan.`;
  if (list.some((o) => !filled(o.content))) return `Pilihan tahap ${stage} tidak boleh kosong.`;
  const right = list.filter((o) => o.is_correct).length;
  if (right < 1) return `Tahap ${stage} butuh minimal 1 jawaban benar.`;
  if (exactlyOne && right !== 1) return `Tahap ${stage} harus punya tepat 1 jawaban benar.`;
  return null;
}

// Validasi utama payload soal: cek field umum lalu aturan khusus sesuai level_id
function validateQuestion(b) {
  // Validasi metadata umum soal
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

  // Validasi khusus Level 1: wajib ada persamaan matematika dan susunan kartu
  if (level === 1) {
    if (!filled(b.equation)) return 'Level 1 butuh operasi matematika, misalnya 4 + 3 = ....';
    return checkCardOrder(cards, 'kartu');
  }

  // Validasi khusus Level 2: opsi angka penting (t1), tepat 1 operasi (t2), dan angka hasil akhir
  if (level === 2) {
    return (
      checkOptions(opts, 1, { min: 2 }) ||
      checkOptions(opts, 2, { min: 2, exactlyOne: true }) ||
      (isNum(cfg.answer) ? null : 'Hasil jawaban akhir harus berupa angka.')
    );
  }

  // Validasi khusus Level 3: kartu langkah, minimal 2 langkah hitung, batas waktu opsional, dan opsi kesimpulan (t4)
  const stepErr = checkCardOrder(cards, 'langkah');
  if (stepErr) return stepErr;
  const steps = Array.isArray(cfg.steps) ? cfg.steps : [];
  if (steps.length < 2) return 'Level 3 butuh minimal 2 tahapan hitung.';
  // Cek setiap tahapan hitung: simbol operasi valid, angka b & hasil wajib angka, langkah 1 wajib punya angka a
  for (const [i, s] of steps.entries()) {
    if (!OPS.includes(s.op)) return `Operasi langkah ${i + 1} tidak valid.`;
    if (!isNum(s.b) || !isNum(s.result)) return `Angka dan hasil langkah ${i + 1} harus diisi.`;
    if (i === 0 && !isNum(s.a)) return 'Langkah 1 harus punya angka pertama.';
    if (s.a !== null && s.a !== undefined && !isNum(s.a)) return `Angka pertama langkah ${i + 1} tidak valid.`;
  }
  // Jika batas waktu diisi, minimal 30 detik
  if (cfg.time_limit_sec != null && (!isNum(cfg.time_limit_sec) || Number(cfg.time_limit_sec) < 30))
    return 'Batas waktu minimal 30 detik (atau kosongkan).';
  return checkOptions(opts, 4, { min: 2, exactlyOne: true });
}

module.exports = { validateQuestion };
