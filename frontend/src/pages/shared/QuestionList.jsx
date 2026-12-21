// Bank soal (guru & admin): cari, filter, lihat, edit, hapus.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useBase } from '../../hooks/useBase.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, ConfirmModal, Empty, LEVEL_NAMES, ErrorBox } from '../../components/ui.jsx';

export default function QuestionList() {
  const base = useBase();
  const toast = useToast();
  // State filter pencarian dan penyaringan daftar soal
  const [f, setF] = useState({ search: '', level: '', grade: '', category_id: '', status: '', mine: '' });
  // Helper untuk mengubah satu field filter
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  // Muat daftar soal ulang setiap kali salah satu filter berubah
  const list = useFetch(() => api.listQuestions(f), [f.search, f.level, f.grade, f.category_id, f.status, f.mine]);
  const cats = useFetch(api.categories);
  // State modal konfirmasi hapus, status proses, dan pesan error
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Hapus soal yang dipilih lalu segarkan tabel daftar soal
  const remove = async () => {
    if (!toDelete || busy) return;
    setBusy(true);
    try {
      await api.deleteQuestion(toDelete.id);
      toast.success(`Soal "${toDelete.title}" berhasil dihapus.`);
      setToDelete(null);
      list.reload();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page wide">
      <div className="row-between"><h1>Bank Soal</h1><Link className="btn primary" to={`${base}/soal/baru`}>+ Tambah soal</Link></div>

      {/* Toolbar pencarian judul & filter level, kelas, kategori, status, serta pembuat */}
      <div className="toolbar">
        <input placeholder="Cari judul soal…" value={f.search} onChange={set('search')} />
        <select value={f.level} onChange={set('level')}><option value="">Semua level</option>{[1, 2, 3].map((l) => <option key={l} value={l}>Level {l}</option>)}</select>
        <select value={f.grade} onChange={set('grade')}><option value="">Semua kelas</option>{[1, 2, 3].map((g) => <option key={g} value={g}>Kelas {g}</option>)}</select>
        <select value={f.category_id} onChange={set('category_id')}><option value="">Semua kategori</option>{cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={f.status} onChange={set('status')}><option value="">Semua status</option><option value="published">Terbit</option><option value="draft">Draft</option></select>
        <select value={f.mine} onChange={set('mine')}><option value="">Semua pembuat</option><option value="1">Soal saya</option></select>
      </div>
      {error && <ErrorBox error={error} />}

      {/* Tabel daftar soal beserta tombol Lihat, Edit, dan Hapus (sesuai izin can_edit) */}
      <Async state={list}>
        {(rows) => rows.length === 0 ? <Empty>Belum ada soal yang cocok dengan filter.</Empty> : (
          <>
            <div className="table-meta">
              <span>Menampilkan {rows.length} soal</span>
            </div>
            <div className="table-container table-h-toolbar-meta">
              <table className="table">
                <thead><tr><th>Judul</th><th>Level</th><th>Kelas</th><th>Kategori</th><th>Status</th><th>Pembuat</th><th>Aksi</th></tr></thead>
                <tbody>{rows.map((q) => (
                  <tr key={q.id}>
                    <td><b>{q.title}</b></td>
                    <td className="nowrap">{q.level_id} • {LEVEL_NAMES[q.level_id]}</td>
                    <td className="nowrap">Kelas {q.grade}</td>
                    <td>{q.category}</td>
                    <td className="nowrap"><span className={'tag ' + q.status}>{q.status === 'published' ? 'Terbit' : 'Draft'}</span></td>
                    <td>{q.creator}</td>
                    <td className="row-actions">
                      <Link to={`${base}/soal/${q.id}`}>Lihat</Link>
                      {q.can_edit && <><Link to={`${base}/soal/${q.id}/edit`}>Edit</Link><button className="link danger-text" onClick={() => setToDelete(q)}>Hapus</button></>}
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </Async>

      {/* Modal konfirmasi penghapusan soal */}
      {toDelete && (
        <ConfirmModal
          title="Yakin ingin menghapus data ini?"
          text={`Soal "${toDelete.title}" beserta hasil pengerjaan siswanya akan dihapus.`}
          note="Data yang sudah dihapus tidak dapat dikembalikan."
          confirmText="Ya, Hapus"
          cancelText="Batal"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
