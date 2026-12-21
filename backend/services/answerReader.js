// Mengubah jawaban tersimpan (ID kartu/opsi) menjadi teks yang mudah dibaca guru/siswa.
// Dipakai halaman detail hasil (guru/admin) dan halaman riwayat pengerjaan siswa.

// Pemetaan cara mengubah jawaban mentah jadi array teks per level dan per tahap
const readers = (cardText, optText) => ({
  1: { 1: (g) => g.map(cardText) },
  2: { 1: (g) => g.map(optText), 2: (g) => [optText(g)], 3: (g) => [g] },
  3: { 1: (g) => g.map(cardText), 2: (g) => g, 3: (g) => g, 4: (g) => [optText(g)] },
});

// Ubah seluruh detail jawaban siswa (a: baris student_answers) menjadi daftar teks per tahap
async function describeAnswer(conn, a) {
  // Ambil teks kartu, opsi soal, dan rincian jawaban per tahap dari DB
  const [cards] = await conn.query('SELECT id, content FROM question_cards WHERE question_id = ?', [a.question_id]);
  const [opts] = await conn.query('SELECT id, content FROM question_options WHERE question_id = ?', [a.question_id]);
  const [details] = await conn.query(
    'SELECT stage, given_answer, is_correct FROM answer_details WHERE answer_id = ? ORDER BY stage', [a.id]);

  // Helper cari teks kartu/opsi berdasarkan ID; fallback ke ID jika tidak ditemukan
  const cardText = (id) => cards.find((c) => c.id === Number(id))?.content ?? String(id);
  const optText = (id) => opts.find((o) => o.id === Number(id))?.content ?? String(id);
  const read = readers(cardText, optText)[a.level_id];

  // Format setiap tahap menjadi { stage, is_correct, answer }
  return details.map((d) => {
    // Kolom JSON sudah di-parse oleh mysql2 (angka, teks, atau array), jadi tidak perlu JSON.parse lagi
    const given = d.given_answer;
    let text;
    try {
      text = given == null || given === '' ? ['(kosong)'] : read[d.stage](given);
    } catch {
      text = [JSON.stringify(given)]; // fallback jika bentuk data tidak terduga
    }
    return { stage: d.stage, is_correct: !!d.is_correct, answer: text };
  });
}

module.exports = { describeAnswer };
