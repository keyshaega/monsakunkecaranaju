// Detail soal lengkap dengan kunci jawaban (cuma buat guru/admin)
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useBase } from '../../hooks/useBase.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, ConfirmModal, LEVEL_NAMES, fmtDate } from '../../components/ui.jsx';

export default function QuestionDetail() {
  const { id } = useParams();
  const base = useBase();
  const nav = useNavigate();
  const toast = useToast();
  // Ambil detail soal beserta kunci jawaban berdasarkan id di URL
  const state = useFetch(() => api.getQuestion(id), [id]);
  // State modal konfirmasi hapus & indikator proses penghapusan
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  // Hapus soal lewat API lalu kembali ke daftar bank soal
  const remove = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await api.deleteQuestion(id);
      toast.success('Soal berhasil dihapus.');
      nav(`${base}/soal`);
    } catch (e) {
      toast.error(e.message);
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <Link to={`${base}/soal`} className="back">← Kembali ke Bank Soal</Link>
      <Async state={state}>
        {(q) => {
          // Urutkan kartu berdasarkan posisi benar (kartu pengecoh di akhir)
          const cards = [...q.cards].sort((a, b) => (a.correct_position ?? 99) - (b.correct_position ?? 99));
          // Helper untuk menyaring opsi jawaban sesuai nomor tahap
          const opts = (s) => q.options.filter((o) => o.stage === s);
          return (
            <>
              {/* Judul soal dan tombol Edit/Hapus jika pengguna punya hak ubah */}
              <div className="row-between">
                <h1>{q.title}</h1>
                {q.can_edit && (
                  <div className="row-actions">
                    <Link className="btn ghost sm" to={`${base}/soal/${q.id}/edit`}>Edit</Link>
                    <button className="btn danger sm" onClick={() => setConfirm(true)}>Hapus</button>
                  </div>
                )}
              </div>
              <p className="muted">
                Level {q.level_id} • {LEVEL_NAMES[q.level_id]} • Kelas {q.grade} • {q.category} • {q.difficulty} •{' '}
                {q.status === 'published' ? 'Terbit' : 'Draft'} • oleh {q.creator} • dibuat {fmtDate(q.created_at)} • diperbarui {fmtDate(q.updated_at)}
              </p>

              {/* Cerita soal dan persamaan matematika (jika ada) */}
              <section className="panel"><h3>Cerita</h3><p>{q.story}</p>{q.equation && <div className="eq">{q.equation}</div>}</section>

              {/* Daftar kartu kalimat (Level 1) atau kartu langkah (Level 3) */}
              {q.cards.length > 0 && (
                <section className="panel"><h3>Kartu ({q.level_id === 3 ? 'langkah' : 'kalimat'})</h3>
                  <ul className="key-list">{cards.map((c) => (
                    <li key={c.id} className={c.correct_position ? 'right' : ''}>
                      <b>{c.label}.</b> {c.content} {c.correct_position ? <span className="tag published">Urutan {c.correct_position}</span> : <span className="tag draft">Pengecoh</span>}
                    </li>))}</ul>
                </section>
              )}

              {/* Kunci jawaban khusus Level 2 (petunjuk, operasi, dan hasil akhir) */}
              {q.level_id === 2 && (
                <section className="panel">
                  <h3>Tahap 1 — Petunjuk</h3>
                  <ul className="key-list">{opts(1).map((o) => <li key={o.id} className={o.is_correct ? 'right' : ''}>{o.content} {o.is_correct ? '✅' : ''}</li>)}</ul>
                  <h3>Tahap 2 — Operasi benar</h3><p><b>{opts(2).find((o) => o.is_correct)?.content}</b></p>
                  <h3>Tahap 3 — Jawaban</h3><p><b>{q.config.answer}</b></p>
                </section>
              )}

              {/* Kunci jawaban khusus Level 3 (tahapan hitung, kesimpulan, dan batas waktu) */}
              {q.level_id === 3 && (
                <section className="panel">
                  <h3>Tahapan hitung</h3>
                  <ul className="key-list">{(q.config.steps || []).map((s, i) => (
                    <li key={i} className="right">Langkah {i + 1}: {s.a ?? 'hasil langkah sebelumnya'} {s.op} {s.b} = <b>{s.result}</b></li>))}</ul>
                  <h3>Kesimpulan</h3>
                  <ul className="key-list">{opts(4).map((o) => <li key={o.id} className={o.is_correct ? 'right' : ''}>{o.content} {o.is_correct ? '✅' : ''}</li>)}</ul>
                  {q.config.time_limit_sec && <p className="muted">Batas waktu: {q.config.time_limit_sec} detik</p>}
                </section>
              )}

              {/* Penjelasan jawaban dan daftar petunjuk per tahap (opsional) */}
              {q.explanation && <section className="panel"><h3>Penjelasan jawaban</h3><p>{q.explanation}</p></section>}
              {q.config.hints && Object.values(q.config.hints).some(Boolean) && (
                <section className="panel"><h3>Petunjuk</h3>
                  <ul>{Object.entries(q.config.hints).filter(([, v]) => v).map(([k, v]) => <li key={k}>Tahap {k}: {v}</li>)}</ul></section>
              )}

              {/* Modal konfirmasi sebelum menghapus soal */}
              {confirm && (
                <ConfirmModal
                  title="Yakin ingin menghapus data ini?"
                  text={`Soal "${q.title}" beserta hasil pengerjaan siswanya akan dihapus.`}
                  note="Data yang sudah dihapus tidak dapat dikembalikan."
                  confirmText="Ya, Hapus"
                  cancelText="Batal"
                  busy={busy}
                  onConfirm={remove}
                  onCancel={() => setConfirm(false)}
                />
              )}
            </>
          );
        }}
      </Async>
    </div>
  );
}
