// Form tambah/edit soal dengan validasi terstruktur per field + toast feedback.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useBase } from '../../hooks/useBase.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, FieldError, LEVEL_NAMES } from '../../components/ui.jsx';
import QuestionPreview from '../../components/QuestionPreview.jsx';
import { validateQuestionForm } from '../../utils/validate.js';

// Pilihan operator matematika untuk soal Level 2 dan Level 3
const OPS = ['+', '-', '×', '÷'];
// Nilai awal form kosong untuk membuat soal baru
const blank = () => ({
  title: '', story: '', equation: '', grade: 1, level_id: 1, category_id: '', difficulty: 'easy', explanation: '', status: 'published',
  cards: [{ content: '', pos: '' }, { content: '', pos: '' }, { content: '', pos: '' }],
  clues: [{ content: '', is_correct: false }, { content: '', is_correct: false }],
  correct_op: '-', answer: '',
  steps: [{ a: '', b: '', op: '×', result: '' }, { a: '', b: '', op: '-', result: '' }],
  conclusions: [{ content: '', is_correct: true }, { content: '', is_correct: false }],
  hints: { 1: '', 2: '', 3: '', 4: '' }, time_limit_sec: '',
});

// Ubah data soal dari response API menjadi struktur state form editor
function fromApi(q) {
  const b = blank();
  const opts = (s) => q.options.filter((o) => o.stage === s);
  const cfg = q.config || {};
  return {
    ...b, title: q.title, story: q.story, equation: q.equation || '', grade: q.grade, level_id: q.level_id,
    category_id: q.category_id, difficulty: q.difficulty, explanation: q.explanation || '', status: q.status,
    cards: q.cards.length ? [...q.cards].sort((x, y) => x.label.localeCompare(y.label)).map((c) => ({ content: c.content, pos: c.correct_position ?? '' })) : b.cards,
    clues: opts(1).length ? opts(1).map((o) => ({ content: o.content, is_correct: !!o.is_correct })) : b.clues,
    correct_op: opts(2).find((o) => o.is_correct)?.content || '-',
    answer: cfg.answer ?? '',
    steps: cfg.steps?.length ? cfg.steps.map((s) => ({ a: s.a ?? '', b: s.b, op: s.op, result: s.result })) : b.steps,
    conclusions: opts(4).length ? opts(4).map((o) => ({ content: o.content, is_correct: !!o.is_correct })) : b.conclusions,
    hints: { ...b.hints, ...(cfg.hints || {}) }, time_limit_sec: cfg.time_limit_sec ?? '',
  };
}

// Konversi nilai input angka ke Number (atau null bila kosong)
const num = (v) => (v === '' || v == null ? null : Number(v));

// Susun payload API dari state form sesuai level soal yang dipilih
function toPayload(f) {
  const level = Number(f.level_id);
  const hints = Object.fromEntries(Object.entries(f.hints).filter(([, v]) => String(v).trim()));
  const base = {
    title: f.title.trim(), story: f.story.trim(), equation: f.equation.trim(), grade: Number(f.grade), level_id: level,
    category_id: Number(f.category_id), difficulty: f.difficulty, explanation: f.explanation.trim(), status: f.status,
    cards: [], options: [], config: { hints },
  };
  if (level === 1 || level === 3)
    base.cards = f.cards.map((c) => ({ content: c.content.trim(), correct_position: num(c.pos) }));
  if (level === 2) {
    base.options = [
      ...f.clues.map((c) => ({ stage: 1, content: c.content.trim(), is_correct: c.is_correct })),
      ...OPS.map((o) => ({ stage: 2, content: o, is_correct: o === f.correct_op })),
    ];
    base.config.answer = num(f.answer);
  }
  if (level === 3) {
    base.options = f.conclusions.map((c) => ({ stage: 4, content: c.content.trim(), is_correct: c.is_correct }));
    base.config.steps = f.steps.map((s) => ({ a: num(s.a), b: num(s.b), op: s.op, result: num(s.result) }));
    base.config.time_limit_sec = num(f.time_limit_sec);
  }
  return base;
}

// Editor daftar item dinamis (tambah/ubah/hapus baris dengan batas min & max)
function ListEditor({ items, setItems, make, min = 2, max = 8, children }) {
  return (
    <>
      {items.map((it, i) => (
        <div key={i} className="edit-row">
          {children(it, i, (patch) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}
          <button type="button" className="link danger-text" disabled={items.length <= min} onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label="Hapus baris">✕</button>
        </div>
      ))}
      <button type="button" className="btn ghost sm" disabled={items.length >= max} onClick={() => setItems([...items, make()])}>+ Tambah</button>
    </>
  );
}

// Panel input kartu kalimat (Level 1) atau kartu langkah (Level 3) beserta urutan jawaban
function CardsEditor({ f, set, noun, error }) {
  return (
    <section className="panel">
      <h3>Kartu {noun}</h3>
      <p className="muted">Isi urutan (1, 2, 3 …) untuk kartu yang jadi jawaban. Kosongkan urutan untuk kartu pengecoh.</p>
      <ListEditor items={f.cards} setItems={(v) => set({ cards: v }, 'cards')} min={3} make={() => ({ content: '', pos: '' })}>
        {(c, i, patch) => (
          <>
            <span className="badge">{String.fromCharCode(65 + i)}</span>
            <input placeholder={`Isi ${noun}`} value={c.content} onChange={(e) => patch({ content: e.target.value })} />
            <input className="narrow" type="number" min="1" placeholder="Urutan" value={c.pos} onChange={(e) => patch({ pos: e.target.value })} />
          </>
        )}
      </ListEditor>
      <FieldError message={error} />
    </section>
  );
}

// Komponen inti form editor soal (mode tambah jika id kosong, mode edit jika id ada)
function Editor({ initial, id }) {
  const base = useBase();
  const nav = useNavigate();
  const toast = useToast();
  // Muat daftar kategori untuk dropdown
  const cats = useFetch(api.categories);
  // State isi form, error validasi per field, toggle preview, error API, dan status simpan
  const [f, setF] = useState(initial);
  const [fieldErr, setFieldErr] = useState({});
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Perbarui sebagian field form sekaligus bersihkan pesan error yang terkait
  const set = (patch, clearKey) => {
    setF((x) => ({ ...x, ...patch }));
    if (error) setError('');
    if (clearKey && fieldErr[clearKey]) setFieldErr((prev) => ({ ...prev, [clearKey]: '' }));
    else {
      const keys = Object.keys(patch);
      if (keys.some((k) => fieldErr[k])) {
        setFieldErr((prev) => {
          const next = { ...prev };
          keys.forEach((k) => { delete next[k]; });
          return next;
        });
      }
    }
  };
  const level = Number(f.level_id);

  // Pilih kategori pertama secara otomatis saat daftar kategori selesai dimuat dan belum ada pilihan
  useEffect(() => { if (!f.category_id && cats.data?.length) set({ category_id: cats.data[0].id }); }, [cats.data]); // eslint-disable-line

  // Validasi dan simpan soal baru atau perubahan soal ke API
  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    const errs = validateQuestionForm(f);
    setFieldErr(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning('Beberapa data soal masih belum lengkap atau tidak valid.');
      return;
    }

    setError('');
    setBusy(true);
    try {
      const payload = toPayload(f);
      if (id) {
        await api.updateQuestion(id, payload);
        toast.success('Soal berhasil diperbarui!');
      } else {
        await api.createQuestion(payload);
        toast.success('Soal baru berhasil ditambahkan!');
      }
      nav(`${base}/soal`);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="page" onSubmit={save} noValidate>
      <Link to={`${base}/soal`} className="back">← Kembali ke Bank Soal</Link>
      <h1>{id ? 'Edit Soal' : 'Tambah Soal Baru'}</h1>
      <p className="muted">Lengkapi detail soal sesuai level permainan yang dipilih.</p>

      {/* Bagian informasi umum soal: judul, cerita, level, kelas, kategori, kesulitan, status */}
      <section className="panel form-grid">
        <label className="span2">
          Judul soal
          <input
            className={fieldErr.title ? 'input-invalid' : ''}
            value={f.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="Contoh: Apel di Keranjang Budi"
          />
          <FieldError message={fieldErr.title} />
        </label>
        <label className="span2">
          Cerita / deskripsi
          <textarea
            rows="3"
            className={fieldErr.story ? 'input-invalid' : ''}
            value={f.story}
            onChange={(e) => set({ story: e.target.value })}
            placeholder="Tuliskan cerita matematika yang jelas dan mudah dipahami anak SD…"
          />
          <FieldError message={fieldErr.story} />
        </label>
        <label>Level (jenis permainan)
          <select value={f.level_id} onChange={(e) => { set({ level_id: Number(e.target.value) }); setFieldErr({}); }}>
            {[1, 2, 3].map((l) => <option key={l} value={l}>Level {l} — {LEVEL_NAMES[l]}</option>)}
          </select>
        </label>
        <label>Kelas
          <select value={f.grade} onChange={(e) => set({ grade: Number(e.target.value) })}>
            {[1, 2, 3].map((g) => <option key={g} value={g}>Kelas {g} SD</option>)}
          </select>
        </label>
        <label>Kategori
          <select
            className={fieldErr.category_id ? 'input-invalid' : ''}
            value={f.category_id}
            onChange={(e) => set({ category_id: e.target.value })}
          >
            {!cats.data?.length && <option value="">Pilih kategori…</option>}
            {cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <FieldError message={fieldErr.category_id} />
        </label>
        <label>Tingkat kesulitan
          <select value={f.difficulty} onChange={(e) => set({ difficulty: e.target.value })}>
            <option value="easy">Mudah</option><option value="medium">Sedang</option><option value="hard">Sulit</option>
          </select>
        </label>
        {level === 1 && (
          <label className="span2">
            Operasi matematika
            <input
              className={fieldErr.equation ? 'input-invalid' : ''}
              placeholder="Contoh: 4 + 3 = ...."
              value={f.equation}
              onChange={(e) => set({ equation: e.target.value })}
            />
            <FieldError message={fieldErr.equation} />
          </label>
        )}
        <label>Status
          <select value={f.status} onChange={(e) => set({ status: e.target.value })}>
            <option value="published">Terbit</option>
            <option value="draft">Draft (disembunyikan dari siswa)</option>
          </select>
        </label>
      </section>

      {/* Bagian khusus Level 1: kartu kalimat */}
      {level === 1 && <CardsEditor f={f} set={set} noun="kalimat" error={fieldErr.cards} />}

      {/* Bagian khusus Level 2: angka penting, operasi benar, dan hasil akhir */}
      {level === 2 && (
        <>
          <section className="panel">
            <h3>Tahap 1 — Angka penting</h3>
            <p className="muted">Centang yang merupakan informasi penting. Sisanya jadi pengecoh.</p>
            <ListEditor items={f.clues} setItems={(v) => set({ clues: v }, 'clues')} make={() => ({ content: '', is_correct: false })}>
              {(c, i, patch) => (
                <>
                  <input type="checkbox" className="check" checked={c.is_correct} onChange={(e) => patch({ is_correct: e.target.checked })} aria-label="Penting" />
                  <input placeholder="contoh: 12 kelereng" value={c.content} onChange={(e) => patch({ content: e.target.value })} />
                </>
              )}
            </ListEditor>
            <FieldError message={fieldErr.clues} />
          </section>
          <section className="panel form-grid">
            <label>Tahap 2 — Operasi yang benar
              <select value={f.correct_op} onChange={(e) => set({ correct_op: e.target.value })}>{OPS.map((o) => <option key={o} value={o}>{o}</option>)}</select>
            </label>
            <label>
              Tahap 3 — Hasil akhir
              <input
                type="number"
                className={fieldErr.answer ? 'input-invalid' : ''}
                value={f.answer}
                onChange={(e) => set({ answer: e.target.value })}
              />
              <FieldError message={fieldErr.answer} />
            </label>
          </section>
        </>
      )}

      {/* Bagian khusus Level 3: kartu langkah, tahapan hitung, kesimpulan, dan batas waktu */}
      {level === 3 && (
        <>
          <CardsEditor f={f} set={set} noun="langkah" error={fieldErr.cards} />
          <section className="panel">
            <h3>Tahapan hitung</h3>
            <p className="muted">Kosongkan &quot;angka pertama&quot; kalau memakai hasil langkah sebelumnya.</p>
            <ListEditor items={f.steps} setItems={(v) => set({ steps: v }, 'steps')} make={() => ({ a: '', b: '', op: '+', result: '' })}>
              {(s, i, patch) => (
                <>
                  <input className="narrow" type="number" placeholder={i === 0 ? 'Angka 1' : 'Hasil lalu'} value={s.a} onChange={(e) => patch({ a: e.target.value })} />
                  <select className="narrow" value={s.op} onChange={(e) => patch({ op: e.target.value })}>{OPS.map((o) => <option key={o}>{o}</option>)}</select>
                  <input className="narrow" type="number" placeholder="Angka 2" value={s.b} onChange={(e) => patch({ b: e.target.value })} />
                  <span>=</span>
                  <input className="narrow" type="number" placeholder="Hasil" value={s.result} onChange={(e) => patch({ result: e.target.value })} />
                </>
              )}
            </ListEditor>
            <FieldError message={fieldErr.steps} />
          </section>
          <section className="panel">
            <h3>Kesimpulan</h3>
            <p className="muted">Pilih satu kalimat yang benar.</p>
            <ListEditor items={f.conclusions} setItems={(v) => set({ conclusions: v }, 'conclusions')} max={5} make={() => ({ content: '', is_correct: false })}>
              {(c, i, patch) => (
                <>
                  <input type="radio" name="concl" className="check" checked={c.is_correct}
                    onChange={() => set({ conclusions: f.conclusions.map((x, j) => ({ ...x, is_correct: j === i })) }, 'conclusions')} aria-label="Benar" />
                  <input placeholder="contoh: Sisa pensil Ibu adalah 11 pensil." value={c.content} onChange={(e) => patch({ content: e.target.value })} />
                </>
              )}
            </ListEditor>
            <FieldError message={fieldErr.conclusions} />
            <label>
              Batas waktu (detik, opsional)
              <input
                className={'narrow' + (fieldErr.time_limit_sec ? ' input-invalid' : '')}
                type="number"
                min="30"
                value={f.time_limit_sec}
                onChange={(e) => set({ time_limit_sec: e.target.value })}
              />
              <FieldError message={fieldErr.time_limit_sec} />
            </label>
          </section>
        </>
      )}

      {/* Kolom petunjuk opsional per tahap untuk Level 2 dan Level 3 */}
      {level > 1 && (
        <section className="panel form-grid">
          <h3 className="span2">Petunjuk per tahap (opsional)</h3>
          {(level === 2 ? [1, 2, 3] : [1, 2, 3, 4]).map((s) => (
            <label key={s} className="span2">Tahap {s}<input value={f.hints[s]} onChange={(e) => set({ hints: { ...f.hints, [s]: e.target.value } })} /></label>
          ))}
        </section>
      )}

      {/* Penjelasan akhir yang muncul setelah siswa menjawab benar */}
      <section className="panel">
        <label>Penjelasan jawaban (ditampilkan setelah siswa benar)<textarea rows="2" value={f.explanation} onChange={(e) => set({ explanation: e.target.value })} /></label>
      </section>

      {/* Error server, tombol preview & simpan, serta panel pratinjau soal */}
      {error && <div className="alert error" role="alert">{error}</div>}
      <div className="actions">
        <button type="button" className="btn ghost" onClick={() => setPreview(!preview)}>{preview ? 'Tutup preview' : '👀 Preview soal'}</button>
        <button className="btn primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan soal'}</button>
      </div>
      {preview && <QuestionPreview f={f} />}
    </form>
  );
}

// Halaman pembungkus form soal: muat data soal jika mode edit dan cek izin ubah
export default function QuestionForm() {
  const { id } = useParams();
  const state = useFetch(() => (id ? api.getQuestion(id) : Promise.resolve(null)), [id]);
  if (!id) return <Editor initial={blank()} />;
  return (
    <Async state={state}>
      {(q) => (q.can_edit ? <Editor initial={fromApi(q)} id={id} /> : <div className="alert error">Kamu hanya boleh mengubah soal buatanmu sendiri.</div>)}
    </Async>
  );
}
