// LEVEL 1 — Story Builder: pilih kartu yang cocok dengan operasi, susun jadi cerita yang runtut.
import { useState } from 'react';
import CardArranger from '../../components/CardArranger.jsx';
import Mascot from '../../assets/Mascot.jsx';

export default function StoryBuilder({ q, onSubmit }) {
  const [slots, setSlots] = useState(Array(q.required_cards).fill(null));
  const [busy, setBusy] = useState(false);
  const full = slots.every(Boolean);

  const check = async () => {
    setBusy(true);
    try { await onSubmit({ 1: slots.map((s) => s.id) }); } finally { setBusy(false); }
  };

  return (
    <>
      <h1>Yuk, susun cerita yang tepat!</h1>
      <p className="muted">Pilih {q.required_cards} kartu kalimat yang cocok, lalu seret ke kotak cerita sesuai urutannya.</p>

      <section className="equation-card">
        <small className="eyebrow">SUSUN CERITA UNTUK</small>
        <div className="eq">{q.equation}</div>
        <div className="grow"><b>{q.title}</b><small className="muted">{q.story}</small></div>
        <Mascot size={86} />
      </section>

      <CardArranger cards={q.cards} slots={slots} onChange={setSlots} noun="kartu" />

      <div className="alert warn">Baca lagi ceritamu. Sudah runtut dan sesuai angka?</div>
      <div className="actions">
        <button className="btn ghost" onClick={() => setSlots(Array(slots.length).fill(null))}>↺ Atur ulang</button>
        <button className="btn primary" disabled={!full || busy} onClick={check}>{busy ? 'Memeriksa…' : 'Periksa Cerita →'}</button>
      </div>
      {!full && <small className="muted">Isi semua kotak untuk memeriksa ceritamu.</small>}
    </>
  );
}
