// Mengubah jawaban tersimpan (id kartu/opsi) jadi teks yang bisa dibaca guru/siswa.
// Dipakai halaman detail hasil (guru/admin) dan halaman hasil pengerjaan siswa.

// cara baca jawaban per level & tahap
const readers = (cardText, optText) => ({
  1: { 1: (g) => g.map(cardText) },
  2: { 1: (g) => g.map(optText), 2: (g) => [optText(g)], 3: (g) => [g] },
  3: { 1: (g) => g.map(cardText), 2: (g) => g, 3: (g) => g, 4: (g) => [optText(g)] },
});

// a: baris student_answers yang sudah punya level_id dan question_id
async function describeAnswer(conn, a) {
  const [cards] = await conn.query('SELECT id, content FROM question_cards WHERE question_id = ?', [a.question_id]);
  const [opts] = await conn.query('SELECT id, content FROM question_options WHERE question_id = ?', [a.question_id]);
  const [details] = await conn.query(
    'SELECT stage, given_answer, is_correct FROM answer_details WHERE answer_id = ? ORDER BY stage', [a.id]);

  const cardText = (id) => cards.find((c) => c.id === Number(id))?.content ?? String(id);
  const optText = (id) => opts.find((o) => o.id === Number(id))?.content ?? String(id);
  const read = readers(cardText, optText)[a.level_id];

  return details.map((d) => {
    // kolom JSON sudah di-parse oleh mysql2 (angka, teks, atau array), jadi tidak perlu JSON.parse lagi
    const given = d.given_answer;
    let text;
    try {
      text = given == null || given === '' ? ['(kosong)'] : read[d.stage](given);
    } catch {
      text = [JSON.stringify(given)]; // bentuk tak terduga: tampilkan apa adanya
    }
    return { stage: d.stage, is_correct: !!d.is_correct, answer: text };
  });
}

module.exports = { describeAnswer };
