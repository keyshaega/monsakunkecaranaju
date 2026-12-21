// Unit test logika penilaian & validasi soal (tanpa database).
// Jalankan dengan: npm test
const test = require('node:test');
const assert = require('node:assert');
const { gradeAll } = require('../services/grading');
const { validateQuestion } = require('../services/questionValidator');

// ---------- Level 1: susun kartu cerita (id 2 adalah kartu pengecoh) ----------
const q1 = {
  level_id: 1,
  cards: [
    { id: 1, correct_position: 1 }, { id: 2, correct_position: null },
    { id: 3, correct_position: 2 }, { id: 4, correct_position: 3 },
  ],
};

// Uji berbagai skenario jawaban kartu Level 1
test('L1: kartu & urutan benar -> lulus', () => assert(gradeAll(q1, { 1: [1, 3, 4] }).correct));
test('L1: urutan terbalik -> salah', () => assert(!gradeAll(q1, { 1: [1, 4, 3] }).correct));
test('L1: kartu pengecoh dipakai -> salah', () => assert(!gradeAll(q1, { 1: [1, 2, 4] }).correct));
test('L1: jumlah kartu kurang -> salah', () => assert(!gradeAll(q1, { 1: [1, 3] }).correct));
test('L1: tanpa jawaban -> salah, tidak error', () => assert(!gradeAll(q1, {}).correct));

// ---------- Level 2: angka penting (t1), operasi (t2), dan hasil akhir (t3) ----------
const q2 = {
  level_id: 2, config: { answer: 7 }, cards: [],
  options: [
    { id: 1, stage: 1, is_correct: 1 }, { id: 2, stage: 1, is_correct: 1 }, { id: 3, stage: 1, is_correct: 0 },
    { id: 4, stage: 2, is_correct: 0 }, { id: 5, stage: 2, is_correct: 1 },
  ],
};

// Uji berbagai skenario penilaian 3 tahap Level 2
test('L2: semua tahap benar (urutan pilihan bebas, jawaban string)', () =>
  assert(gradeAll(q2, { 1: [2, 1], 2: 5, 3: '7' }).correct));
test('L2: angka penting kurang -> salah', () => assert(!gradeAll(q2, { 1: [1], 2: 5, 3: 7 }).correct));
test('L2: angka pengecoh ikut dipilih -> salah', () => assert(!gradeAll(q2, { 1: [1, 2, 3], 2: 5, 3: 7 }).correct));
test('L2: operasi salah -> salah', () => assert(!gradeAll(q2, { 1: [1, 2], 2: 4, 3: 7 }).correct));
test('L2: hasil kosong -> salah', () => assert(!gradeAll(q2, { 1: [1, 2], 2: 5, 3: '' }).correct));
test('L2: hasil salah -> salah', () => assert(!gradeAll(q2, { 1: [1, 2], 2: 5, 3: 8 }).correct));

// ---------- Level 3: langkah (t1), operasi (t2), hasil per langkah (t3), kesimpulan (t4) ----------
const q3 = {
  level_id: 3,
  config: { steps: [{ op: '×', result: 15 }, { op: '-', result: 11 }] },
  cards: [{ id: 1, correct_position: 1 }, { id: 2, correct_position: 2 }, { id: 3, correct_position: null }],
  options: [{ id: 9, stage: 4, is_correct: 1 }, { id: 8, stage: 4, is_correct: 0 }],
};
// Contoh jawaban Level 3 yang benar semua (dipakai sebagai dasar mutasi tiap kasus uji)
const good = { 1: [1, 2], 2: ['×', '-'], 3: ['15', '11'], 4: 9 };

// Uji berbagai skenario penilaian 4 tahap Level 3
test('L3: semua tahap benar', () => assert(gradeAll(q3, good).correct));
test('L3: urutan langkah terbalik -> salah', () => assert(!gradeAll(q3, { ...good, 1: [2, 1] }).correct));
test('L3: operasi salah -> salah', () => assert(!gradeAll(q3, { ...good, 2: ['+', '-'] }).correct));
test('L3: hasil salah/kosong -> salah', () => {
  assert(!gradeAll(q3, { ...good, 3: [15, ''] }).correct);
  assert(!gradeAll(q3, { ...good, 3: [15, 12] }).correct);
});
test('L3: kesimpulan salah -> salah', () => assert(!gradeAll(q3, { ...good, 4: 8 }).correct));

// ---------- Validator soal ----------
// Payload dasar soal yang valid dan helper pembuat daftar kartu cepat
const base = { title: 'a', story: 'b', grade: 1, level_id: 1, category_id: 1, difficulty: 'easy', status: 'published', equation: '1 + 1 = ....' };
const cards = (...pos) => pos.map((p, i) => ({ content: 'k' + i, correct_position: p }));

// Uji aturan validasi payload soal (return null = lolos, string = ditolak)
test('validator: soal L1 yang benar lolos', () => assert.strictEqual(validateQuestion({ ...base, cards: cards(1, 2, null) }), null));
test('validator: urutan loncat ditolak', () => assert(validateQuestion({ ...base, cards: cards(1, 3, null) })));
test('validator: L1 tanpa operasi ditolak', () => assert(validateQuestion({ ...base, equation: '', cards: cards(1, 2, null) })));
test('validator: L2 tanpa pilihan ditolak', () => assert(validateQuestion({ ...base, level_id: 2, options: [], config: {} })));
test('validator: kelas/level tidak valid ditolak', () => {
  assert(validateQuestion({ ...base, grade: 5, cards: cards(1, 2, null) }));
  assert(validateQuestion({ ...base, level_id: 9, cards: cards(1, 2, null) }));
});
