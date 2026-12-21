// Area drag & drop buat nyusun kartu (dipakai Level 1 dan Level 3 tahap 1).
// Kartu bisa ditarik ke kotak urutan, dikembalikan ke kumpulan kartu, atau ditukar antar kotak.
import {
  DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors,
} from '@dnd-kit/core';

// Pola warna bergantian untuk tiap kartu agar mudah dibedakan anak
const TONES = ['pink', 'yellow', 'mint', 'yellow', 'pink'];

// Satu kartu yang bisa diseret (draggable) dengan dnd-kit
function Card({ card, tone, index }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: card.id });
  // Terapkan pergeseran posisi & elevasi z-index saat kartu sedang ditarik
  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.6 : 1, zIndex: isDragging ? 10 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} className={`s-card ${tone}`} {...listeners} {...attributes}>
      <span className="badge">{index ?? card.label}</span>
      <span className="txt">{card.content}</span>
      <span className="grip">⋮⋮</span>
    </div>
  );
}

// Kotak urutan tujuan (droppable) untuk meletakkan kartu ke-n
function Slot({ id, n, noun, children }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={'slot' + (isOver ? ' over' : '') + (children ? ' filled' : '')}>
      {children || (
        <>
          <span className="num">{n}</span>
          <div><b>Tarik {noun} ke-{n} ke sini</b><small>atau pindahkan dari kumpulan kartu</small></div>
        </>
      )}
    </div>
  );
}

// Area kumpulan kartu asal (droppable) agar kartu bisa dikembalikan dari kotak urutan
function Pool({ children }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'pool' });
  return <div ref={setNodeRef} className={'pool' + (isOver ? ' over' : '')}>{children}</div>;
}

/**
 * cards    : semua kartu (urutan acak dari server)
 * slots    : array berisi kartu atau null, panjangnya = jumlah kotak
 * onChange : dipanggil dengan array slots yang baru
 */
export default function CardArranger({ cards, slots, onChange, disabled, noun = 'kartu', poolTitle = 'Kartu kalimat', slotTitle = 'Ceritamu' }) {
  // Aktifkan sensor mouse/pointer dan layar sentuh dengan ambang batas gerak agar klik biasa tidak ikut drag
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } })
  );
  // Pisahkan kartu yang sudah masuk kotak urutan dengan kartu yang masih tersisa di pool
  const placed = slots.filter(Boolean);
  const pool = cards.filter((c) => !placed.find((p) => p.id === c.id));
  // Warna kartu konsisten berdasarkan indeks aslinya di daftar cards
  const toneOf = (c) => TONES[cards.findIndex((x) => x.id === c.id) % TONES.length];

  // Tangani akhir aksi drag: pindahkan ke slot, kembalikan ke pool, atau tukar antar slot
  const onDragEnd = ({ active, over }) => {
    if (!over || disabled) return;
    const card = cards.find((c) => c.id === active.id);
    const from = slots.findIndex((s) => s?.id === card.id);
    const next = slots.map((s) => (s?.id === card.id ? null : s)); // cabut dulu dari kotak lama

    if (over.id !== 'pool') {
      const idx = Number(String(over.id).replace('slot-', ''));
      const displaced = next[idx];
      next[idx] = card;
      if (displaced && from >= 0) next[from] = displaced; // kalau kotak tujuan terisi & kartu asalnya dari kotak, tukar
    }
    onChange(next);
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="builder">
        {/* Panel kiri: kumpulan kartu yang belum ditempatkan */}
        <section className="panel">
          <header><h3>{poolTitle}</h3><span className="chip">{cards.length} kartu</span></header>
          <Pool>
            {pool.map((c) => <Card key={c.id} card={c} tone={toneOf(c)} />)}
            {pool.length === 0 && <p className="muted">Semua kartu sudah dipakai.</p>}
          </Pool>
          <small className="muted">ⓘ Tidak semua kartu perlu digunakan.</small>
        </section>
        {/* Panel kanan: kotak urutan jawaban siswa */}
        <section className="panel">
          <header><h3>{slotTitle}</h3><span className="chip mint">{placed.length} dari {slots.length}</span></header>
          <div className="slots">
            {slots.map((s, i) => (
              <Slot key={i} id={`slot-${i}`} n={i + 1} noun={noun}>
                {s && <Card card={s} tone={toneOf(s)} index={i + 1} />}
              </Slot>
            ))}
          </div>
        </section>
      </div>
    </DndContext>
  );
}
