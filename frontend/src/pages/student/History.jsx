// Riwayat belajar: semua pengerjaan siswa, terbaru di atas
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty, fmtDateTime, fmtDuration, LEVEL_NAMES } from '../../components/ui.jsx';

// Komponen halaman riwayat pengerjaan latihan siswa
export default function History() {
  // Ambil daftar 100 riwayat pengerjaan terbaru dari API
  const state = useFetch(api.history);
  return (
    <div className="page wide">
      <h1>Riwayat Belajar</h1>
      <p className="muted">Semua latihan yang pernah kamu kerjakan (100 terakhir).</p>
      {/* Tampilkan tabel riwayat atau pesan kosong jika siswa belum pernah latihan */}
      <Async state={state}>
        {(rows) => !rows.length ? <Empty>Belum ada riwayat. Yuk mulai latihan!</Empty> : (
          <div className="table-container table-h-tall mt-sm">
            <table className="table">
              <thead><tr><th>Waktu</th><th>Soal</th><th>Level</th><th>Percobaan</th><th>Hasil</th><th>Nilai</th><th>Waktu kerja</th><th>Poin</th><th>⭐</th><th>Aksi</th></tr></thead>
              <tbody>{rows.map((h) => (
                <tr key={h.id}>
                  <td className="nowrap">{fmtDateTime(h.created_at)}</td>
                  <td><b>{h.title}</b></td>
                  <td className="nowrap">{LEVEL_NAMES[h.level_id] || h.level_id}</td>
                  <td className="nowrap">ke-{h.attempt_no}</td>
                  <td className="nowrap">
                    {/* Label status hasil pengerjaan: benar, waktu habis, atau salah */}
                    <span className={'tag ' + (h.is_correct ? 'published' : h.timed_out ? 'draft' : 'rejected')}>
                      {h.is_correct ? '✓ Benar' : h.timed_out ? '⏰ Waktu habis' : '✕ Salah'}
                    </span>
                  </td>
                  <td className="nowrap"><b>{h.score}</b></td>
                  <td className="nowrap">{fmtDuration(h.duration_sec)}</td>
                  <td className="nowrap">{h.points_earned}</td>
                  <td className="nowrap">{h.stars_earned}</td>
                  <td className="nowrap"><Link className="btn ghost sm" to={`/siswa/hasil/${h.id}`}>Detail</Link></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Async>
    </div>
  );
}
