// LEVEL 2 — Math Detective: 3 tahap berurutan (cari petunjuk -> pilih operasi -> hitung).
// Tahap berikutnya baru kebuka kalau tahap sebelumnya benar. Boleh kembali melihat tahap yang sudah selesai.
import { useState } from 'react';
import { api } from '../../services/api.js';
import StageFrame from '../../components/StageFrame.jsx';
import Mascot from '../../assets/Mascot.jsx';

// Label langkah, judul tiap tahap, dan nama operasi hitung
const LABELS = ['Cari petunjuk', 'Pilih operasi', 'Hitung jawaban'];
const TITLES = {
  1: '🔍 Pilih angka yang penting dari cerita',
  2: '➕ Pilih operasi yang tepat',
  3: '🧮 Tulis hasil hitunganmu',
};
const OP_NAMES = { '+': 'Penjumlahan', '-': 'Pengurangan', '×': 'Perkalian', '÷': 'Pembagian' };

// Komponen permainan Level 2 (Math Detective) dengan 3 tahap bertahap
export default function MathDetective({ q, session, onSubmit }) {
  const sid = session.session_id;
  // State tahap aktif, status tahap yang sudah benar, dan jawaban siswa per tahap
  const [stage, setStage] = useState(1);
  const [solved, setSolved] = useState({}); // { 1: true, ... } tahap yang sudah benar
  const [ans, setAns] = useState({ 1: [], 2: null, 3: '' });
  // Helper untuk mengubah jawaban pada tahap tertentu
  const set = (k, v) => setAns((a) => ({ ...a, [k]: v }));
  // Pilih atau batalkan pilihan petunjuk pada tahap 1 (bisa pilih lebih dari satu)
  const toggleClue = (id) => set(1, ans[1].includes(id) ? ans[1].filter((x) => x !== id) : [...ans[1], id]);
  // Cek apakah jawaban di tahap aktif sudah diisi agar tombol periksa bisa diklik
  const canCheck = stage === 1 ? ans[1].length > 0 : stage === 2 ? ans[2] != null : ans[3] !== '';

  // Periksa jawaban tahap saat ini ke server dan tandai selesai jika benar
  const check = async () => {
    const r = await api.checkStage({ session_id: sid, stage, answer: ans[stage] });
    if (r.correct) setSolved((s) => ({ ...s, [stage]: true }));
    return r;
  };

  return (
    <>
      <h1>Misi Detektif Matematika</h1>
      {/* Kartu cerita soal dan maskot (bergoyang saat tahap berhasil dijawab) */}
      <section className="equation-card">
        <Mascot size={92} className={solved[stage] ? 'wiggle' : ''} />
        <div className="grow"><b>{q.title}</b><p>{q.story}</p></div>
      </section>

      {/* Bingkai navigasi antar tahap (cek jawaban, petunjuk, kembali, lanjut/kirim) */}
      <StageFrame
        key={stage} labels={LABELS} current={stage} title={TITLES[stage]} icon="🕵️" solved={!!solved[stage]} canCheck={canCheck}
        onCheck={check}
        onHint={async () => (await api.hint({ session_id: sid, stage })).hint}
        onBack={() => setStage(stage - 1)}
        onNext={() => (stage < 3 ? setStage(stage + 1) : onSubmit(ans))}
      >
        {(locked) => (
          <div className="choices">
            {/* Tahap 1: pilih beberapa petunjuk angka dari cerita */}
            {stage === 1 && q.options[1].map((o) => (
              <button key={o.id} disabled={locked} className={'choice' + (ans[1].includes(o.id) ? ' on' : '')} onClick={() => toggleClue(o.id)}>{o.content}</button>
            ))}
            {/* Tahap 2: pilih satu operasi matematika */}
            {stage === 2 && q.options[2].map((o) => (
              <button key={o.id} disabled={locked} className={'choice big' + (ans[2] === o.id ? ' on' : '')} onClick={() => set(2, o.id)}>
                <b>{o.content}</b><small>{OP_NAMES[o.content]}</small>
              </button>
            ))}
            {/* Tahap 3: input angka hasil akhir hitungan */}
            {stage === 3 && (
              <input className="answer-input" type="number" inputMode="numeric" disabled={locked} value={ans[3]}
                onChange={(e) => set(3, e.target.value)} placeholder="Jawabanmu…" aria-label="Jawaban" />
            )}
          </div>
        )}
      </StageFrame>
    </>
  );
}
