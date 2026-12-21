// Detail + edit satu pengguna (admin) dengan validasi input dan toast notifikasi
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, FieldError, Stat, fmtDate } from '../../components/ui.jsx';
import UserAvatar from '../../assets/UserAvatar.jsx';
import { validateUserEdit } from '../../utils/validate.js';

// Komponen form untuk mengedit profil dan status aktif pengguna
function Form({ u, onSaved }) {
  const toast = useToast();
  // State nilai form, pesan error validasi per field, dan status simpan
  const [f, setF] = useState({ full_name: u.full_name, email: u.email || '', grade: u.grade || 1, is_active: !!u.is_active });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);

  // Perbarui field sesuai tipe input (checkbox, angka kelas, atau teks)
  const setField = (k) => (e) => {
    const val = k === 'is_active' ? e.target.checked : k === 'grade' ? Number(e.target.value) : e.target.value;
    setF((prev) => ({ ...prev, [k]: val }));
    if (err[k]) setErr((prev) => ({ ...prev, [k]: '' }));
  };

  // Validasi form lalu kirim pembaruan data pengguna ke server
  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    const errs = validateUserEdit(f, u.role);
    setErr(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning('Periksa kembali data pengguna yang belum valid.');
      return;
    }
    setBusy(true);
    try {
      const r = await api.updateUser(u.id, {
        ...f,
        full_name: f.full_name.trim(),
        email: f.email.trim(),
      });
      toast.success(r.message || 'Data pengguna berhasil diperbarui.');
      onSaved();
    } catch (eApi) {
      toast.error(eApi.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel form" onSubmit={save} noValidate>
      <h3>Edit data pengguna</h3>
      <label>
        Nama lengkap
        <input className={err.full_name ? 'input-invalid' : ''} value={f.full_name} onChange={setField('full_name')} />
        <FieldError message={err.full_name} />
      </label>
      <label>
        Email
        <input type="email" className={err.email ? 'input-invalid' : ''} value={f.email} onChange={setField('email')} placeholder="opsional untuk siswa" />
        <FieldError message={err.email} />
      </label>
      {u.role === 'student' && (
        <label>
          Kelas
          <select value={f.grade} onChange={setField('grade')}>
            {[1, 2, 3].map((g) => <option key={g} value={g}>Kelas {g} SD</option>)}
          </select>
          <FieldError message={err.grade} />
        </label>
      )}
      <label className="inline"><input type="checkbox" checked={f.is_active} onChange={setField('is_active')} /> Akun aktif</label>
      <button className="btn primary mt-xs" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan perubahan'}</button>
    </form>
  );
}

// Komponen halaman detail satu pengguna berdasarkan ID di URL
export default function UserDetail() {
  const { id } = useParams();
  // Ambil detail dan statistik pengguna dari API
  const state = useFetch(() => api.user(id), [id]);
  return (
    <div className="page">
      <Link to="/admin/pengguna" className="back">← Kembali ke daftar pengguna</Link>
      <Async state={state}>
        {(u) => (
          <>
            {/* Header profil pengguna (avatar, nama, peran, tanggal daftar) */}
            <div className="user-detail-head">
              <UserAvatar size={60} src={u.avatar_url} name={u.full_name} />
              <div>
                <h1>{u.full_name}</h1>
                <p className="muted">
                  {u.role === 'student' ? `Siswa Kelas ${u.grade} SD` : `Guru • NIP ${u.nip} • ${u.verification_status}`} • terdaftar {fmtDate(u.created_at)}
                </p>
              </div>
            </div>
            {/* Statistik sesuai peran: performa belajar untuk siswa, jumlah soal untuk guru */}
            {u.role === 'student' ? (
              <div className="stats">
                <Stat tone="pink" value={u.total_points} label="Poin" />
                <Stat tone="yellow" value={`⭐ ${u.total_stars}`} label="Bintang" />
                <Stat tone="mint" value={u.stats.attempts} label="Pengerjaan" />
                <Stat tone="purple" value={u.stats.avg_score} label="Rata-rata nilai" />
              </div>
            ) : (
              <div className="stats auto"><Stat tone="pink" value={u.stats.questions} label="Soal dibuat" /></div>
            )}
            {/* Reset form otomatis saat data pengguna selesai diperbarui */}
            <Form key={u.id + u.full_name} u={u} onSaved={state.reload} />
          </>
        )}
      </Async>
    </div>
  );
}
