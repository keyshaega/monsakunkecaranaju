// Logika penilaian semua level. File ini murni fungsi (tanpa DB), jadi gampang dites.
//
// Bentuk jawaban per tahap:
//  L1 t1: array id kartu (berurutan)
//  L2 t1: array id opsi angka penting | t2: id opsi operasi | t3: angka hasil
//  L3 t1: array id kartu langkah | t2: array simbol operasi | t3: array hasil | t4: id opsi kesimpulan
const OPS = ['+', '-', '×', '÷'];
const STAGES = { 1: [1], 2: [1, 2, 3], 3: [1, 2, 3, 4] };

const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
const ok = (feedback) => ({ correct: true, feedback });
const no = (feedback) => ({ correct: false, feedback });

// kartu yang bener, urut sesuai correct_position (pengecoh = position null)
const expectedCards = (q) =>
  q.cards.filter((c) => c.correct_position != null)
    .sort((a, b) => a.correct_position - b.correct_position).map((c) => c.id);

function gradeCards(q, answer, noun) {
  const expected = expectedCards(q);
  const given = Array.isArray(answer) ? answer.map(Number) : [];
  if (given.length !== expected.length) return no(`Butuh ${expected.length} ${noun}. Coba cek lagi ya!`);
  if (!sameSet(given, expected)) return no(`Ada ${noun} yang belum cocok dengan soal. Baca lagi pelan-pelan ya!`);
  if (given.some((id, i) => id !== expected[i])) return no(`${noun[0].toUpperCase() + noun.slice(1)}nya udah pas, tapi urutannya belum runtut. Coba susun lagi!`);
  return ok(noun === 'kartu' ? 'Hebat! Ceritamu sudah runtut dan sesuai.' : 'Mantap! Urutan langkahnya sudah tepat.');
}

const optionsOf = (q, stage) => q.options.filter((o) => o.stage === stage);

function gradeStage(q, stage, answer) {
  const cfg = q.config || {};
  const lvl = q.level_id;

  if (lvl === 1) return gradeCards(q, answer, 'kartu');

  if (lvl === 2) {
    if (stage === 1) {
      const right = optionsOf(q, 1).filter((o) => o.is_correct).map((o) => o.id);
      const given = Array.isArray(answer) ? answer.map(Number) : [];
      return sameSet(given, right) ? ok('Petunjuk ketemu! Angka pentingnya sudah benar.')
        : no('Belum pas. Ingat, ada angka yang cuma pengecoh lho!');
    }
    if (stage === 2) {
      const right = optionsOf(q, 2).find((o) => o.is_correct);
      return right && Number(answer) === right.id ? ok('Betul! Operasi itu yang tepat.')
        : no('Hmm, coba pikir lagi: ceritanya bertambah atau berkurang?');
    }
    if (stage === 3) {
      const n = Number(answer);
      return answer !== '' && answer != null && Number.isFinite(n) && n === Number(cfg.answer)
        ? ok('Detektif hebat! Jawabanmu benar.') : no('Hitungannya belum pas, coba hitung ulang ya!');
    }
  }

  if (lvl === 3) {
    const steps = cfg.steps || [];
    if (stage === 1) return gradeCards(q, answer, 'langkah');
    if (stage === 2) {
      const given = Array.isArray(answer) ? answer : [];
      return given.length === steps.length && steps.every((s, i) => given[i] === s.op)
        ? ok('Operasinya sudah tepat!') : no('Ada operasi yang belum cocok. Cek tiap langkah lagi ya!');
    }
    if (stage === 3) {
      const given = Array.isArray(answer) ? answer : [];
      const good = given.length === steps.length &&
        steps.every((s, i) => given[i] !== '' && given[i] != null && Number(given[i]) === Number(s.result));
      return good ? ok('Hitungannya benar semua!') : no('Ada hasil yang belum pas. Hitung pelan-pelan, mulai dari langkah pertama.');
    }
    if (stage === 4) {
      const right = optionsOf(q, 4).find((o) => o.is_correct);
      return right && Number(answer) === right.id ? ok('Kesimpulanmu tepat sekali!') : no('Kesimpulannya belum sesuai dengan hasil hitunganmu.');
    }
  }
  return no('Tahap tidak dikenal.');
}

// nilai semua tahap sekaligus (dipakai saat submit akhir)
function gradeAll(q, answers) {
  const details = STAGES[q.level_id].map((stage) => {
    const given = answers ? answers[stage] ?? null : null;
    return { stage, given, ...gradeStage(q, stage, given) };
  });
  return { correct: details.every((d) => d.correct), details };
}

module.exports = { OPS, STAGES, gradeStage, gradeAll };
