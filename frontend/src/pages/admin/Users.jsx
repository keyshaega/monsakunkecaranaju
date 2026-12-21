// Manajemen pengguna: cari, filter, aktifkan/nonaktifkan, hapus
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, ConfirmModal, Empty, ErrorBox, fmtDate } from '../../components/ui.jsx';

// Komponen halaman manajemen seluruh pengguna (siswa dan guru)
export default function Users() {
  const toast = useToast();
  // State filter pencarian, peran, dan status aktif
  const [f, setF] = useState({ role: '', search: '', status: '' });
  // Helper untuk memperbarui salah satu nilai filter
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  // Muat ulang daftar pengguna setiap kali filter berubah
  const state = useFetch(() => api.users(f), [f.role, f.search, f.status]);
  // State target akun yang akan dihapus, status proses, dan pesan error
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Handler untuk mengaktifkan atau menonaktifkan akun pengguna
  const toggle = async (u) => {
    setError('');
    try {
      await api.updateUser(u.id, { full_name: u.full_name, email: u.email, grade: u.grade, is_active: !u.is_active });
      toast.success(`Akun ${u.full_name} berhasil ${u.is_active ? 'dinonaktifkan' : 'diaktifkan'}.`);
      state.reload();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    }
  };
  // Handler konfirmasi penghapusan akun pengguna
  const remove = async () => {
    if (!target || busy) return;
    setBusy(true);
    try {
      await api.deleteUser(target.id);
      toast.success(`Akun ${target.full_name} berhasil dihapus.`);
      setTarget(null);
      state.reload();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page wide">
      <h1>Manajemen Pengguna</h1>
      {/* Baris pencarian dan dropdown filter peran/status */}
      <div className="toolbar">
        <input placeholder="Cari nama atau username…" value={f.search} onChange={set('search')} />
        <select value={f.role} onChange={set('role')}><option value="">Semua peran</option><option value="student">Siswa</option><option value="teacher">Guru</option></select>
        <select value={f.status} onChange={set('status')}><option value="">Semua status</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option></select>
      </div>
      {error && <ErrorBox error={error} />}
      {/* Tabel daftar pengguna hasil filter */}
      <Async state={state}>
        {(rows) => rows.length === 0 ? <Empty>Tidak ada pengguna yang cocok.</Empty> : (
          <>
            <div className="table-meta"><span>Menampilkan {rows.length} pengguna</span></div>
            <div className="table-container table-h-toolbar-meta">
              <table className="table">
                <thead><tr><th>Nama</th><th>Username / NIP</th><th>Peran</th><th>Info</th><th>Status</th><th>Daftar</th><th>Aksi</th></tr></thead>
                <tbody>{rows.map((u) => (
                  <tr key={u.id}>
                    <td><b>{u.full_name}</b></td>
                    <td className="nowrap">{u.username}</td>
                    <td className="nowrap">{u.role === 'student' ? 'Siswa' : 'Guru'}</td>
                    <td className="nowrap">{u.role === 'student' ? `Kelas ${u.grade}` : u.verification_status}</td>
                    <td className="nowrap"><span className={'tag ' + (u.is_active ? 'published' : 'draft')}>{u.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                    <td className="nowrap">{fmtDate(u.created_at)}</td>
                    <td className="row-actions">
                      <Link to={`/admin/pengguna/${u.id}`}>Detail</Link>
                      <button className="link" onClick={() => toggle(u)}>{u.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                      <button className="link danger-text" onClick={() => setTarget(u)}>Hapus</button>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </Async>
      {/* Modal konfirmasi sebelum menghapus akun pengguna */}
      {target && (
        <ConfirmModal
          title="Yakin ingin menghapus data ini?"
          text={`Akun ${target.full_name} akan dihapus${target.role === 'teacher' ? ' (soal miliknya dipindahkan ke admin)' : ''}.`}
          note="Data yang sudah dihapus tidak dapat dikembalikan."
          confirmText="Ya, Hapus"
          cancelText="Batal"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setTarget(null)}
        />
      )}
    </div>
  );
}
