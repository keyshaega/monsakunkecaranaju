// Aturan skor, bonus, dan batas waktu. Murni fungsi (tanpa DB) supaya gampang dites.
// Semua angka di sini dihitung di server; browser tidak pernah menentukan nilai.

const BASE_POINTS = { 1: 10, 2: 15, 3: 20 }; // poin dasar per level
const NO_HINT_BONUS = 5;      // bonus kalau tidak pakai petunjuk
const SPEED_BONUS = 10;       // tantangan bonus Level 3: selesai dalam separuh waktu
const TIME_GRACE_SEC = 5;     // toleransi jaringan setelah waktu habis
const SESSION_MAX_SEC = 3 * 60 * 60; // sesi lebih dari 3 jam dianggap kedaluwarsa

// Waktu habis: jawaban yang masuk setelah batas + toleransi dianggap tidak lulus.
const isOvertime = (limitSec, elapsedSec) => !!limitSec && elapsedSec > limitSec + TIME_GRACE_SEC;

// Nilai 0-100. Makin banyak percobaan, petunjuk, dan salah-cek, makin kecil (minimal 40 kalau benar).
function computeScore({ correct, attempt, hints, wrongChecks }) {
  if (!correct) return 0;
  return Math.max(40, 100 - (attempt - 1) * 20 - hints * 10 - wrongChecks * 5);
}

// Poin & bintang hanya diberikan SEKALI per soal, yaitu pertama kali siswa menjawab benar.
// Mengulang soal tetap menyimpan nilai, tapi tidak menambah poin lagi.
function computeRewards({ correct, firstWin, level, attempt, hints, limitSec, elapsedSec }) {
  if (!correct || !firstWin) return { points: 0, stars: 0, speedBonus: 0, noHintBonus: 0 };
  const noHintBonus = hints === 0 ? NO_HINT_BONUS : 0;
  const speedBonus = limitSec && elapsedSec <= limitSec / 2 ? SPEED_BONUS : 0;
  const stars = attempt === 1 && hints === 0 ? 3 : attempt <= 2 ? 2 : 1;
  return { points: BASE_POINTS[level] + noHintBonus + speedBonus, stars, speedBonus, noHintBonus };
}

module.exports = {
  BASE_POINTS, NO_HINT_BONUS, SPEED_BONUS, TIME_GRACE_SEC, SESSION_MAX_SEC,
  isOvertime, computeScore, computeRewards,
};
