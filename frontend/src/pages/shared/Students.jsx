// Daftar siswa yang sudah mengerjakan soal guru
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty, fmtDateTime } from '../../components/ui.jsx';

export default function Students() {
  // Ambil daftar performa siswa yang sudah mengerjakan soal guru
  const state = useFetch(api.students);
  return (
    <div className="page wide">
      <h1>Daftar Siswa</h1>
      <p className="muted">Siswa yang sudah mengerjakan soal buatanmu.</p>
      {/* Tampilkan empty state bila belum ada siswa, atau tabel ringkasan performa */}
      <Async state={state}>
        {(rows) => rows.length === 0 ? <Empty>Belum ada siswa yang mengerjakan soalmu.</Empty> : (
          <div className="table-container table-h-tall">
            <table className="table">
              <thead><tr><th>Nama</th><th>Username</th><th>Kelas</th><th>Pengerjaan</th><th>Benar</th><th>Rata-rata nilai</th><th>Terakhir aktif</th></tr></thead>
              <tbody>{rows.map((s) => (
                <tr key={s.id}>
                  <td><b>{s.full_name}</b></td>
                  <td className="nowrap">{s.username}</td>
                  <td className="nowrap">Kelas {s.grade}</td>
                  <td className="nowrap">{s.attempts}</td>
                  <td className="nowrap">{s.correct}</td>
                  <td className="nowrap"><b>{s.avg_score}</b></td>
                  <td className="nowrap">{fmtDateTime(s.last_active)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Async>
    </div>
  );
}
