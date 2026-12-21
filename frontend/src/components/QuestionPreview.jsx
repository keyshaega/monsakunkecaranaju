// Preview soal sebelum disimpan: gambaran kasar tampilan yang dilihat siswa (tidak interaktif)
// Nama operasi matematika yang ditampilkan di pilihan Tahap 2 Level 2
const OP_NAMES = { '+': 'Penjumlahan', '-': 'Pengurangan', '×': 'Perkalian', '÷': 'Pembagian' };

export default function QuestionPreview({ f }) {
  // Normalisasi level ke angka dan saring hanya kartu yang memiliki teks
  const level = Number(f.level_id);
  const cards = f.cards.filter((c) => c.content.trim());
  return (
    <div className="preview">
      {/* Header preview: kelas, judul, dan cerita soal */}
      <small className="eyebrow">PREVIEW • TAMPILAN SISWA KELAS {f.grade}</small>
      <h2>{f.title || '(judul soal)'}</h2>
      <p>{f.story || '(cerita soal)'}</p>

      {/* Preview Level 1: operasi matematika dan kumpulan kartu kalimat */}
      {level === 1 && (
        <>
          <div className="eq">{f.equation || '… + … = ....'}</div>
          <div className="pool">{cards.map((c, i) => (
            <div key={i} className={`s-card ${['pink', 'yellow', 'mint'][i % 3]}`}><span className="badge">{String.fromCharCode(65 + i)}</span><span className="txt">{c.content}</span></div>
          ))}</div>
        </>
      )}

      {/* Preview Level 2: 3 tahap (angka penting, operasi, dan input hasil) */}
      {level === 2 && (
        <>
          <h3>🔍 Tahap 1 — Pilih angka penting</h3>
          <div className="choices">{f.clues.filter((c) => c.content.trim()).map((c, i) => <span key={i} className="choice">{c.content}</span>)}</div>
          <h3>➕ Tahap 2 — Pilih operasi</h3>
          <div className="choices">{Object.entries(OP_NAMES).map(([o, n]) => <span key={o} className="choice big"><b>{o}</b><small>{n}</small></span>)}</div>
          <h3>🧮 Tahap 3 — Tulis hasil</h3><span className="answer-input">…</span>
        </>
      )}

      {/* Preview Level 3: 4 tahap (susun langkah, operasi & hitung, kesimpulan, serta batas waktu) */}
      {level === 3 && (
        <>
          <h3>🧩 Tahap 1 — Susun langkah</h3>
          <div className="pool">{cards.map((c, i) => <div key={i} className="s-card yellow"><span className="badge">{String.fromCharCode(65 + i)}</span><span className="txt">{c.content}</span></div>)}</div>
          <h3>➕ Tahap 2–3 — Operasi & hitung</h3>
          {f.steps.map((s, i) => <p key={i}>Langkah {i + 1}: {s.a === '' ? 'hasil langkah sebelumnya' : s.a} ? {s.b || '…'}</p>)}
          <h3>🏁 Tahap 4 — Kesimpulan</h3>
          <div className="choices col">{f.conclusions.filter((c) => c.content.trim()).map((c, i) => <span key={i} className="choice wide">{c.content}</span>)}</div>
          {f.time_limit_sec && <p className="muted">⏱ Batas waktu {f.time_limit_sec} detik</p>}
        </>
      )}
    </div>
  );
}
