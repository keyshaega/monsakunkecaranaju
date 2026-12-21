// LEVEL 3 — Math Master: 4 tahap (susun langkah -> pilih operasi -> hitung -> kesimpulan).
//
// Timer (opsional, kalau soal punya batas waktu): ini timer BENERAN.
//  - hitung mundur dari waktu mulai sesi di server
//  - saat habis: input dikunci dan jawaban yang sudah ada otomatis dikirim & dinilai
//    (jawaban belum lengkap = tidak lulus, percobaan tetap tercatat)
//  - server juga mengecek sendiri: jawaban masuk setelah batas waktu ditolak walau browser dimanipulasi
import { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api.js';
import CardArranger from '../../components/CardArranger.jsx';
import StageFrame from '../../components/StageFrame.jsx';
import Mascot from '../../assets/Mascot.jsx';

// Label stepper, pilihan operator, dan judul instruksi per tahap
const LABELS = ['Susun langkah', 'Pilih operasi', 'Hitung', 'Kesimpulan'];
const OPS = ['+', '-', '×', '÷'];
const TITLES = {
  1: '🧩 Susun langkah penyelesaian',
  2: '➕ Pilih operasi tiap langkah',
  3: '🧮 Hitung hasil tiap langkah',
  4: '🏁 Pilih kesimpulan yang tepat',
};

// Hook hitung mundur berbasis jam sistem (bukan akumulasi interval) supaya tidak melenceng
function useCountdown(limitSec, startedAt, onExpire) {
  const [left, setLeft] = useState(limitSec);
  const expireRef = useRef(onExpire);
  expireRef.current = onExpire; // selalu pakai callback terbaru (jawaban terbaru)
  const firedRef = useRef(false); // pastikan callback waktu habis hanya jalan sekali

  useEffect(() => {
    if (!limitSec) return undefined;
    // Hitung sisa detik dari waktu mulai sesi dan picu onExpire saat menyentuh 0
    const tick = () => {
      const remain = Math.max(0, Math.ceil(limitSec - (Date.now() - startedAt) / 1000));
      setLeft(remain);
      if (remain === 0 && !firedRef.current) { firedRef.current = true; expireRef.current(); }
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [limitSec, startedAt]);

  return left;
}

// Komponen permainan Level 3 (Math Master) dengan 4 tahap dan timer opsional
export default function MathMaster({ q, session, onSubmit }) {
  const sid = session.session_id;
  // State progres tahap dan jawaban masing-masing tahap (1..4)
  const [stage, setStage] = useState(1);
  const [solved, setSolved] = useState({});
  const [slots, setSlots] = useState(Array(q.required_cards).fill(null));
  const [ops, setOps] = useState(Array(q.steps.length).fill(null));
  const [results, setResults] = useState(Array(q.steps.length).fill(''));
  const [concl, setConcl] = useState(null);
  const [expired, setExpired] = useState(false);
  const sentRef = useRef(false); // cegah kirim ganda (klik "Selesai" bersamaan dengan waktu habis)

  // Gabungkan semua jawaban tahap 1–4 dalam format payload API
  const answer = { 1: slots.map((s) => s?.id ?? null), 2: ops, 3: results, 4: concl };
  // Syarat agar tombol periksa di tahap aktif dapat ditekan
  const canCheck = { 1: slots.every(Boolean), 2: ops.every(Boolean), 3: results.every((r) => r !== ''), 4: concl != null }[stage];
  // Helper untuk mengubah satu elemen array state berdasarkan indeks
  const upd = (arr, setArr, i, v) => setArr(arr.map((x, j) => (j === i ? v : x)));

  // Kirim jawaban akhir sekali saja (baik selesai normal maupun waktu habis)
  const send = (timedOut) => {
    if (sentRef.current) return;
    sentRef.current = true;
    onSubmit(answer, timedOut);
  };

  // Jalankan timer dan format sisa waktu ke MM:SS
  const left = useCountdown(q.time_limit_sec, session.startedAt, () => { setExpired(true); send(true); });
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  // Periksa jawaban tahap aktif ke server
  const check = async () => {
    const r = await api.checkStage({ session_id: sid, stage, answer: answer[stage] });
    if (r.correct) setSolved((s) => ({ ...s, [stage]: true }));
    return r;
  };

  // Teks angka pertama langkah: dari soal, atau hasil langkah sebelumnya jika a bernilai null
  const aText = (s, i) => (s.a ?? (i > 0 && results[i - 1] !== '' ? results[i - 1] : `hasil langkah ${i}`));

  return (
    <>
      {/* Judul dan badge hitung mundur (jika soal memiliki batas waktu) */}
      <div className="row-between">
        <h1>Tantangan Math Master</h1>
        {q.time_limit_sec && (
          <span className={'chip timer' + (left <= 30 ? ' hurry' : '')} role="timer" aria-live="off">
            {expired ? '⏰ Waktu habis!' : `⏱ ${mm}:${ss}`}
          </span>
        )}
      </div>
      {/* Kartu cerita soal dan info bonus waktu */}
      <section className="equation-card">
        <Mascot size={92} className={solved[stage] ? 'wiggle' : ''} />
        <div className="grow">
          <b>{q.title}</b><p>{q.story}</p>
          {q.time_limit_sec && <small className="muted">🎯 Tantangan bonus: selesai dalam separuh waktu untuk +10 poin!</small>}
        </div>
      </section>
      {expired && <div className="alert warn" role="alert">⏰ Waktu habis. Jawabanmu sedang dikirim dan dinilai…</div>}

      {/* Bingkai 4 tahap pengerjaan (dikunci saat waktu habis) */}
      <StageFrame
        key={stage} labels={LABELS} current={stage} title={TITLES[stage]} icon="🏆" solved={!!solved[stage]} canCheck={canCheck}
        disabled={expired}
        onCheck={check}
        onHint={async () => (await api.hint({ session_id: sid, stage })).hint}
        onBack={() => setStage(stage - 1)}
        onNext={() => (stage < 4 ? setStage(stage + 1) : send(false))}
      >
        {(locked) => (
          <>
            {/* Tahap 1: susun kartu langkah sesuai urutan */}
            {stage === 1 && (
              <CardArranger cards={q.cards} slots={slots} onChange={setSlots} disabled={locked}
                noun="langkah" poolTitle="Kartu langkah" slotTitle="Urutan langkahmu" />
            )}
            {/* Tahap 2: pilih operator matematika untuk tiap langkah */}
            {stage === 2 && q.steps.map((s, i) => (
              <div key={i} className="step-row">
                <b>Langkah {i + 1}</b>
                <span className="expr">{aText(s, i)}</span>
                <div className="op-pick">
                  {OPS.map((o) => (
                    <button key={o} disabled={locked} className={'choice op' + (ops[i] === o ? ' on' : '')} onClick={() => upd(ops, setOps, i, o)}>{o}</button>
                  ))}
                </div>
                <span className="expr">{s.b}</span>
              </div>
            ))}
            {/* Tahap 3: isi hasil perhitungan untuk tiap langkah */}
            {stage === 3 && q.steps.map((s, i) => (
              <div key={i} className="step-row">
                <b>Langkah {i + 1}</b>
                <span className="expr">{aText(s, i)} {ops[i]} {s.b} =</span>
                <input className="answer-input sm" type="number" inputMode="numeric" disabled={locked} value={results[i]}
                  onChange={(e) => upd(results, setResults, i, e.target.value)} aria-label={`Hasil langkah ${i + 1}`} />
              </div>
            ))}
            {/* Tahap 4: pilih kesimpulan akhir yang paling tepat */}
            {stage === 4 && (
              <div className="choices col">
                {q.options[4].map((o) => (
                  <button key={o.id} disabled={locked} className={'choice wide' + (concl === o.id ? ' on' : '')} onClick={() => setConcl(o.id)}>{o.content}</button>
                ))}
              </div>
            )}
          </>
        )}
      </StageFrame>
    </>
  );
}
