// Kerangka satu tahap (Level 2 & 3): indikator tahap, petunjuk, feedback, kembali, lanjut.
// Tahap baru bisa dilewati kalau sudah dijawab benar. Tahap yang sudah benar terkunci,
// tapi siswa tetap boleh kembali untuk melihatnya.
import { useState } from 'react';

export default function StageFrame({
  labels, current, title, canCheck, onCheck, onHint, onNext, onBack, solved = false, disabled = false, icon = '✨', children,
}) {
  // State umpan balik hasil cek, teks petunjuk, dan status sedang memeriksa
  const [fb, setFb] = useState(solved ? { correct: true, feedback: 'Tahap ini sudah kamu selesaikan ✓' } : null);
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const isLast = current === labels.length;
  const locked = !!fb?.correct || disabled; // benar => jawaban dikunci

  // Periksa jawaban pada tahap aktif lewat callback dari halaman latihan
  const check = async () => {
    setBusy(true);
    try { setFb(await onCheck()); } catch (e) { setFb({ correct: false, feedback: e.message }); } finally { setBusy(false); }
  };
  // Ambil petunjuk untuk tahap ini dari server
  const askHint = async () => { try { setHint(await onHint()); } catch (e) { setHint(e.message); } };

  return (
    <section className="panel stage">
      {/* Indikator progres tahapan (selesai / sedang aktif / belum) */}
      <ol className="stepper">
        {labels.map((l, i) => (
          <li key={l} className={i + 1 < current ? 'done' : i + 1 === current ? 'on' : ''}>
            <span>{i + 1 < current ? '✓' : i + 1}</span> {l}
          </li>
        ))}
      </ol>
      <h3>{title}</h3>
      {/* Render konten interaktif tahap sambil meneruskan status kunci input */}
      {children(locked)}
      {/* Tampilkan petunjuk dan umpan balik pemeriksaan jika tersedia */}
      {hint && !solved && <div className="alert warn">💡 {hint}</div>}
      {fb && (
        <div className={'alert ' + (fb.correct ? 'ok win' : 'warn')} role="status">
          {fb.correct && <span className="spark">{icon}</span>} {fb.feedback}
        </div>
      )}
      {/* Tombol kembali, minta petunjuk, dan periksa/lanjut */}
      <div className="actions">
        <div className="row-actions">
          {current > 1 && <button className="btn ghost" onClick={onBack} disabled={disabled}>← Kembali</button>}
          <button className="btn ghost" onClick={askHint} disabled={locked}>💡 Petunjuk</button>
        </div>
        {fb?.correct
          ? <button className="btn primary" onClick={onNext} disabled={disabled}>{isLast ? 'Selesai →' : 'Lanjut →'}</button>
          : <button className="btn primary" disabled={!canCheck || busy || disabled} onClick={check}>{busy ? 'Memeriksa…' : 'Periksa'}</button>}
      </div>
    </section>
  );
}
