// Badge, bonus tamat level, dan tantangan harian. Semua dihitung & disimpan di backend.
const LEVEL_BONUS = 20;                                   // poin bonus saat satu level tamat
const DAILY = { target: 3, points: 15, stars: 2 };        // tantangan harian: 3 soal benar

// Beri badge yang sudah memenuhi syarat. UNIQUE (student_id, reward_id) bikin badge cuma kebuka sekali,
// jadi aman kalau fungsi ini terpanggil berkali-kali.
async function awardBadges(conn, studentId, statuses, { correct, hints }) {
  const [[sp]] = await conn.query(
    'SELECT total_points, total_stars, streak_days FROM student_profiles WHERE user_id = ?', [studentId]);

  const want = [];
  if (correct) want.push('first_win');
  if (correct && hints === 0) want.push('no_hint');
  if (sp.streak_days >= 3) want.push('streak_3');
  if (sp.total_stars >= 10) want.push('star_10');
  if (sp.total_points >= 100) want.push('points_100');
  statuses.filter((s) => s.passed).forEach((s) => want.push(`level${s.level_id}_done`));

  const badges = [];
  let bonus = 0;
  for (const code of want) {
    const [r] = await conn.query(
      'INSERT IGNORE INTO student_rewards (student_id, reward_id) SELECT ?, id FROM rewards WHERE code = ?',
      [studentId, code]);
    if (!r.affectedRows) continue; // sudah punya
    const [[info]] = await conn.query('SELECT name FROM rewards WHERE code = ?', [code]);
    badges.push(info.name);
    if (code.startsWith('level')) bonus += LEVEL_BONUS; // bonus tamat level, sekali per level
  }
  if (bonus)
    await conn.query('UPDATE student_profiles SET total_points = total_points + ? WHERE user_id = ?', [bonus, studentId]);
  return { badges, bonus };
}

// Tantangan harian: kalau hari ini sudah >= 3 soal berbeda dijawab benar, beri bonus SEKALI per hari.
// PRIMARY KEY (student_id, challenge_date) menjamin ga ada bonus ganda walau submit dikirim berulang.
async function awardDaily(conn, studentId) {
  const [[c]] = await conn.query(
    `SELECT COUNT(DISTINCT question_id) AS n FROM student_answers
     WHERE student_id = ? AND is_correct = 1 AND DATE(created_at) = CURDATE()`, [studentId]);
  if (c.n < DAILY.target) return null;
  const [r] = await conn.query('INSERT IGNORE INTO daily_challenges (student_id, challenge_date) VALUES (?, CURDATE())', [studentId]);
  if (!r.affectedRows) return null; // bonus hari ini sudah diambil
  await conn.query(
    'UPDATE student_profiles SET total_points = total_points + ?, total_stars = total_stars + ? WHERE user_id = ?',
    [DAILY.points, DAILY.stars, studentId]);
  return { points: DAILY.points, stars: DAILY.stars };
}

module.exports = { LEVEL_BONUS, DAILY, awardBadges, awardDaily };
