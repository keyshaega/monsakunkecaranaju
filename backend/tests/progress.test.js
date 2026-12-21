// Unit test aturan buka-kunci dan kelulusan level (tanpa database).
const test = require('node:test');
const assert = require('node:assert');
const { computeStatuses } = require('../services/progressService');

// Fixture 3 level standar (syarat lulus default: rata-rata >= 80) dan helper baris/status
const levels = [1, 2, 3].map((id) => ({ id, name: `L${id}`, theme: 't', game_type: 'x', unlock_min_score: 80 }));
const row = (level_id, total, completed, avg_score) => ({ level_id, total, completed, avg_score });
const open = (st) => st.map((s) => s.unlocked);

// Uji kondisi awal dan syarat kelulusan untuk membuka level berikutnya
test('level 1 selalu terbuka, level 2 & 3 terkunci di awal', () => {
  const st = computeStatuses(levels, [row(1, 5, 0, 0), row(2, 2, 0, 0), row(3, 2, 0, 0)]);
  assert.deepStrictEqual(open(st), [true, false, false]);
});
test('level 2 terbuka setelah semua soal level 1 selesai dengan rata-rata >= 80', () => {
  const st = computeStatuses(levels, [row(1, 5, 5, 85), row(2, 2, 0, 0), row(3, 2, 0, 0)]);
  assert.deepStrictEqual(open(st), [true, true, false]);
  assert.strictEqual(st[0].passed, true);
});
test('rata-rata 79 belum cukup', () => {
  const st = computeStatuses(levels, [row(1, 5, 5, 79), row(2, 2, 0, 0)]);
  assert.strictEqual(st[0].passed, false);
  assert.strictEqual(st[1].unlocked, false);
});
test('semua soal harus selesai, walau rata-rata tinggi', () => {
  const st = computeStatuses(levels, [row(1, 5, 4, 95), row(2, 2, 0, 0)]);
  assert.strictEqual(st[1].unlocked, false);
});

// Uji kasus khusus: level tanpa soal, rantai buka-kunci, nilai minimal kustom, dan tipe string dari SQL
test('level tanpa soal untuk kelas itu tidak menghalangi level berikutnya', () => {
  // siswa kelas tanpa soal Level 1: Level 2 langsung terbuka
  const st = computeStatuses(levels, [row(2, 2, 0, 0), row(3, 2, 0, 0)]);
  assert.deepStrictEqual(open(st), [true, true, false]);
});
test('level 3 butuh level 2 tamat (rantai kunci)', () => {
  const st = computeStatuses(levels, [row(1, 2, 2, 100), row(2, 2, 1, 90), row(3, 2, 0, 0)]);
  assert.deepStrictEqual(open(st), [true, true, false]);
});
test('syarat nilai bisa diubah admin (unlock_min_score)', () => {
  const easy = levels.map((l) => ({ ...l, unlock_min_score: 50 }));
  const st = computeStatuses(easy, [row(1, 2, 2, 60), row(2, 2, 0, 0)]);
  assert.strictEqual(st[1].unlocked, true);
});
test('nilai desimal dari SQL (string) tetap terbaca benar', () => {
  const st = computeStatuses(levels, [row(1, '5', '5', '82.4'), row(2, '2', '0', '0')]);
  assert.strictEqual(st[0].passed, true);
  assert.strictEqual(st[0].avg_score, 82);
});
