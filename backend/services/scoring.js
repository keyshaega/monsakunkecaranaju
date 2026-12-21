// Aturan skor, bonus, dan batas waktu. Murni fungsi (tanpa DB) supaya mudah dites.
// Semua angka di sini dihitung di server; browser tidak pernah menentukan nilai.

const BASE_POINTS = { 1: 10, 2: 15, 3: 20 }; // poin dasar per level
const NO_HINT_BONUS = 5;                     // bonus jika tidak memakai petunjuk
const SPEED_BONUS = 10;                      // tantangan bonus Level 3: selesai dalam separuh waktu
const TIME_GRACE_SEC = 5;                    // toleransi keterlambatan jaringan setelah waktu habis
const SESSION_MAX_SEC = 3 * 60 * 60;         // sesi lebih dari 3 jam dianggap kedaluwarsa

// Cek apakah waktu pengerjaan melewati batas + toleransi jaringan (tanpa limit = tidak pernah overtime)
const isOvertime = (limitSec, elapsedSec) => !!limitSec && elapsedSec > limitSec + TIME_GRACE_SEC;

// Hitung nilai 0-100. Makin banyak percobaan, petunjuk, dan salah-cek makin berkurang (minimal 40 jika benar)
function computeScore({ correct, attempt, hints, wrongChecks }) {
  if (!correct) return 0;
  return Math.max(40, 100 - (attempt - 1) * 20 - hints * 10 - wrongChecks * 5);
}

// Hitung poin & bintang. Hanya diberikan SEKALI per soal, yaitu pertama kali siswa menjawab benar.
// Mengulang soal tetap menyimpan skor, tapi tidak menambah poin/bintang lagi.
function computeRewards({ correct, firstWin, level, attempt, hints, limitSec, elapsedSec }) {
  if (!correct || !firstWin) return { points: 0, stars: 0, speedBonus: 0, noHintBonus: 0 };
  // Bonus tanpa petunjuk dan bonus kecepatan (jika ada batas waktu dan selesai <= separuh waktu)
  const noHintBonus = hints === 0 ? NO_HINT_BONUS : 0;
  const speedBonus = limitSec && elapsedSec <= limitSec / 2 ? SPEED_BONUS : 0;
  // Bintang: 3 jika percobaan pertama tanpa hint, 2 jika <= 2 percobaan, selain itu 1
  const stars = attempt === 1 && hints === 0 ? 3 : attempt <= 2 ? 2 : 1;
  return { points: BASE_POINTS[level] + noHintBonus + speedBonus, stars, speedBonus, noHintBonus };
}

module.exports = {
  BASE_POINTS, NO_HINT_BONUS, SPEED_BONUS, TIME_GRACE_SEC, SESSION_MAX_SEC,
  isOvertime, computeScore, computeRewards,
};
