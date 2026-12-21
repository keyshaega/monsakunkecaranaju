// Manajemen kelas (1-3): ringkasan per kelas + daftar siswa, bisa pindah kelas.
import { useState } from 'react';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, Empty } from '../../components/ui.jsx';

// Komponen halaman manajemen kelas SD (kelas 1-3)
export default function Classes() {
  const toast = useToast();
  // Ambil ringkasan data semua kelas
  const classes = useFetch(api.classes);
  // State kelas yang sedang dipilih (default kelas 1)
  const [grade, setGrade] = useState(1);
  // Muat daftar siswa setiap kali pilihan kelas berubah
  const students = useFetch(() => api.users({ role: 'student', grade }), [grade]);

  // Handler untuk memindahkan siswa ke kelas tujuan
  const move = async (u, g) => {
    try {
      await api.updateUser(u.id, {
        full_name: u.full_name,
        email: u.email,
        is_active: !!u.is_active,
        grade: g,
      });
      toast.success(`${u.full_name} berhasil dipindah ke Kelas ${g} SD.`);
      // Muat ulang daftar siswa dan ringkasan jumlah per kelas
      students.reload?.();
      classes.reload?.();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="page wide">
      {/* Judul halaman */}
      <div className="page-head">
        <h1>Manajemen Kelas</h1>
        <p className="muted">Pilih kelas untuk melihat siswa dan memindahkan kelas bila diperlukan.</p>
      </div>
      {/* Kartu pilihan kelas beserta jumlah siswa dan soal terbit */}
      <Async state={classes}>
        {(list) => (
          <div className="three-col">
            {list.map((c) => (
              <button key={c.grade} type="button" className={'panel pick' + (grade === c.grade ? ' on' : '')} onClick={() => setGrade(c.grade)}>
                <b>Kelas {c.grade} SD</b>
                <small>{c.students} siswa ({c.active} aktif)</small>
                <small>Soal terbit: L1 {c.questions[1]} • L2 {c.questions[2]} • L3 {c.questions[3]}</small>
              </button>
            ))}
          </div>
        )}
      </Async>

      {/* Tabel daftar siswa pada kelas yang sedang dipilih */}
      <h3 className="section-title">Siswa Kelas {grade} SD</h3>
      <Async state={students}>
        {(rows) => !rows.length ? <Empty>Belum ada siswa di kelas ini.</Empty> : (
          <div className="table-container table-h-sub">
            <table className="table">
              <thead><tr><th>Nama</th><th>Username</th><th>Status</th><th>Pindah ke kelas</th></tr></thead>
              <tbody>{rows.map((u) => (
                <tr key={u.id}>
                  <td><b>{u.full_name}</b></td>
                  <td className="nowrap">{u.username}</td>
                  <td className="nowrap"><span className={'tag ' + (u.is_active ? 'published' : 'draft')}>{u.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                  <td className="nowrap"><select value={grade} onChange={(e) => move(u, Number(e.target.value))} aria-label={`Kelas ${u.full_name}`}>
                    {[1, 2, 3].map((g) => <option key={g} value={g}>Kelas {g} SD</option>)}
                  </select></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Async>
    </div>
  );
}
