// Status tiap level untuk seorang siswa: jumlah soal, selesai, nilai rata-rata, terbuka/terkunci.

// Fungsi murni (tanpa DB) untuk menghitung status buka-kunci & kelulusan setiap level.
// levels: baris tabel levels | rows: [{ level_id, total, completed, avg_score }] khusus kelas siswa
function computeStatuses(levels, rows) {
  // Indeks data progres per level_id agar cepat dicari
  const byLevel = Object.fromEntries(rows.map((r) => [r.level_id, r]));
  let prev = null;

  return levels.map((l) => {
    const r = byLevel[l.id] || { total: 0, completed: 0, avg_score: 0 };
    const total = Number(r.total);
    const completed = Number(r.completed);
    const avg = Number(r.avg_score);

    // Level 1 selalu terbuka. Level berikutnya terbuka jika level sebelumnya terbuka DAN
    // (belum punya soal untuk kelas ini ATAU sudah tamat dengan rata-rata >= syarat admin).
    const unlocked = prev === null ? true : prev.unlocked && (prev.total === 0 || prev.passed);
    // Lulus level jika ada soal, semua soal sudah pernah benar, dan rata-rata memenuhi batas minimal
    const passed = total > 0 && completed >= total && avg >= l.unlock_min_score;

    // Simpan status level ini sebagai acuan prasyarat untuk level berikutnya
    prev = { unlocked, total, passed };
    return {
      level_id: l.id, name: l.name, theme: l.theme, game_type: l.game_type,
      unlock_min_score: l.unlock_min_score,
      total, completed, avg_score: Math.round(avg), unlocked, passed,
    };
  });
}

// Ambil rekap progres siswa dari DB lalu hitung status tiap levelnya
async function levelStatuses(conn, studentId, grade) {
  const [levels] = await conn.query('SELECT * FROM levels ORDER BY id');
  // Ambil nilai terbaik per soal published di kelas siswa; soal yang belum pernah benar dihitung 0
  const [rows] = await conn.query(
    `SELECT q.level_id, COUNT(*) AS total, SUM(b.best IS NOT NULL) AS completed,
            COALESCE(SUM(b.best), 0) / COUNT(*) AS avg_score
     FROM questions q
     LEFT JOIN (SELECT question_id, MAX(CASE WHEN is_correct = 1 THEN score END) AS best
                FROM student_answers WHERE student_id = ? GROUP BY question_id) b ON b.question_id = q.id
     WHERE q.grade = ? AND q.status = 'published' GROUP BY q.level_id`,
    [studentId, grade]
  );
  return computeStatuses(levels, rows);
}

// Simpan/perbarui snapshot status level ke tabel learning_progress (UPSERT) agar tersimpan permanen
async function syncProgress(conn, studentId, statuses) {
  for (const s of statuses) {
    await conn.query(
      `INSERT INTO learning_progress (student_id, level_id, completed_questions, best_avg_score, is_unlocked)
       VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE completed_questions = VALUES(completed_questions),
         best_avg_score = VALUES(best_avg_score), is_unlocked = VALUES(is_unlocked)`,
      [studentId, s.level_id, s.completed, s.avg_score, s.unlocked ? 1 : 0]
    );
  }
}

module.exports = { computeStatuses, levelStatuses, syncProgress };
