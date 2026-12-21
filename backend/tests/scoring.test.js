// Unit test aturan skor, bonus poin/bintang, dan batas waktu (tanpa database).
const test = require('node:test');
const assert = require('node:assert');
const { isOvertime, computeScore, computeRewards, TIME_GRACE_SEC } = require('../services/scoring');

// Parameter dasar untuk tes reward (kemenangan pertama, percobaan 1, tanpa hint/timer)
const base = { correct: true, firstWin: true, level: 1, attempt: 1, hints: 0, limitSec: null, elapsedSec: 30 };

// ---------- Perhitungan skor (0-100) ----------
test('skor: benar percobaan pertama tanpa bantuan = 100', () =>
  assert.strictEqual(computeScore({ correct: true, attempt: 1, hints: 0, wrongChecks: 0 }), 100));
test('skor: salah selalu 0', () =>
  assert.strictEqual(computeScore({ correct: false, attempt: 1, hints: 0, wrongChecks: 0 }), 0));
test('skor: percobaan, petunjuk, dan salah-cek mengurangi nilai', () =>
  assert.strictEqual(computeScore({ correct: true, attempt: 2, hints: 1, wrongChecks: 2 }), 100 - 20 - 10 - 10));
test('skor: tidak pernah di bawah 40 kalau benar', () =>
  assert.strictEqual(computeScore({ correct: true, attempt: 9, hints: 5, wrongChecks: 9 }), 40));

// ---------- Perhitungan reward (poin, bintang, dan bonus) ----------
test('reward: jawaban salah tidak dapat poin/bintang', () =>
  assert.deepStrictEqual(computeRewards({ ...base, correct: false }), { points: 0, stars: 0, speedBonus: 0, noHintBonus: 0 }));
test('reward: mengulang soal yang sudah pernah benar tidak menambah poin', () =>
  assert.strictEqual(computeRewards({ ...base, firstWin: false }).points, 0));
test('reward: poin dasar per level + bonus tanpa petunjuk', () => {
  assert.strictEqual(computeRewards({ ...base, level: 1 }).points, 10 + 5);
  assert.strictEqual(computeRewards({ ...base, level: 2 }).points, 15 + 5);
  assert.strictEqual(computeRewards({ ...base, level: 3 }).points, 20 + 5);
});
test('reward: pakai petunjuk -> tanpa bonus tanpa-petunjuk, bintang berkurang', () => {
  const r = computeRewards({ ...base, hints: 1 });
  assert.strictEqual(r.points, 10);
  assert.strictEqual(r.stars, 2 - 0); // percobaan 1 tapi pakai petunjuk
});
test('reward: bintang 3 / 2 / 1 sesuai percobaan', () => {
  assert.strictEqual(computeRewards({ ...base, attempt: 1 }).stars, 3);
  assert.strictEqual(computeRewards({ ...base, attempt: 2 }).stars, 2);
  assert.strictEqual(computeRewards({ ...base, attempt: 5 }).stars, 1);
});
test('reward: tantangan bonus kecepatan hanya jika selesai <= separuh waktu', () => {
  const lvl3 = { ...base, level: 3, limitSec: 180 };
  assert.strictEqual(computeRewards({ ...lvl3, elapsedSec: 90 }).speedBonus, 10);
  assert.strictEqual(computeRewards({ ...lvl3, elapsedSec: 91 }).speedBonus, 0);
  assert.strictEqual(computeRewards({ ...base, level: 3, limitSec: null, elapsedSec: 1 }).speedBonus, 0); // tanpa timer
});

// ---------- Pengecekan batas waktu & toleransi ----------
test('timer: tanpa batas waktu tidak pernah overtime', () => assert.strictEqual(isOvertime(null, 99999), false));
test('timer: dalam batas dan dalam toleransi jaringan masih sah', () => {
  assert.strictEqual(isOvertime(180, 180), false);
  assert.strictEqual(isOvertime(180, 180 + TIME_GRACE_SEC), false);
});
test('timer: lewat batas + toleransi = overtime (tidak lulus)', () =>
  assert.strictEqual(isOvertime(180, 180 + TIME_GRACE_SEC + 1), true));
