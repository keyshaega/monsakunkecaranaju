// Hasil pengerjaan siswa (guru: dari soal sendiri, admin: semua). Klik "Detail" buat lihat jawaban siswa.
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty, fmtDateTime, fmtDuration } from '../../components/ui.jsx';

export default function Results({ embedded = false }) {
  // Muat seluruh daftar hasil pengerjaan dari server
  const state = useFetch(() => api.results());
  // Kata kunci pencarian lokal untuk nama siswa atau judul soal
  const [filter, setFilter] = useState('');
  const base = useLocation().pathname.split('/').slice(0, 2).join('/'); // /guru atau /admin

  return (
    <div className={embedded ? '' : 'page wide'}>
      {embedded ? <h2 className="section-title">Hasil Pengerjaan</h2> : <h1>Hasil Pengerjaan</h1>}
      {/* Input filter pencarian cepat */}
      <div className="toolbar"><input placeholder="Cari nama siswa atau soal…" value={filter} onChange={(e) => setFilter(e.target.value)} /></div>
      <Async state={state}>
        {(rows) => {
          // Saring baris berdasarkan nama siswa atau judul soal lalu hitung tingkat keberhasilan
          const list = rows.filter((r) => (r.student + r.title).toLowerCase().includes(filter.toLowerCase()));
          if (!list.length) return <Empty>Belum ada hasil pengerjaan.</Empty>;
          const ok = list.filter((r) => r.is_correct).length;
          return (
            <>
              <div className="table-meta">
                <span>{list.length} pengerjaan • {Math.round((ok / list.length) * 100)}% berhasil</span>
              </div>
              {/* Tabel ringkasan hasil pengerjaan siswa */}
              <div className={'table-container ' + (embedded ? 'table-h-compact' : 'table-h-toolbar-meta')}>
                <table className="table">
                  <thead><tr><th>Waktu</th><th>Siswa</th><th>Kelas</th><th>Soal</th><th>Percobaan</th><th>Hasil</th><th>Nilai</th><th>Waktu kerja</th><th>Aksi</th></tr></thead>
                  <tbody>{list.map((r) => (
                    <tr key={r.id}>
                      <td className="nowrap">{fmtDateTime(r.created_at)}</td>
                      <td><b>{r.student}</b></td>
                      <td className="nowrap">Kelas {r.grade}</td>
                      <td>{r.title}</td>
                      <td className="nowrap">ke-{r.attempt_no}</td>
                      <td className="nowrap">
                        <span className={'tag ' + (r.is_correct ? 'published' : 'rejected')}>
                          {r.is_correct ? '✓ Benar' : '✕ Salah'}
                        </span>
                      </td>
                      <td className="nowrap"><b>{r.score}</b></td>
                      <td className="nowrap">{fmtDuration(r.duration_sec)}{r.timed_out ? ' ⏰' : ''}</td>
                      <td className="nowrap"><Link className="btn ghost sm" to={`${base}/hasil/${r.id}`}>Detail</Link></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </>
          );
        }}
      </Async>
    </div>
  );
}
