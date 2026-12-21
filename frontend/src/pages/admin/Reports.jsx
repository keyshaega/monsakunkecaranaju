// Laporan pembelajaran (admin): ringkasan per level/kelas, peringkat siswa, dan semua hasil pengerjaan
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty, LEVEL_NAMES } from '../../components/ui.jsx';
import Results from '../shared/Results.jsx';

// Komponen halaman laporan pembelajaran admin
export default function Reports() {
  // Ambil ringkasan performa per level/kelas dan daftar peringkat siswa
  const state = useFetch(api.summary);
  return (
    <div className="page wide">
      <h1>Laporan Pembelajaran</h1>
      <Async state={state}>
        {({ perLevel, top }) => (
          <div className="two-col">
            {/* Panel statistik rata-rata dan tingkat keberhasilan per level & kelas */}
            <section className="panel">
              <h3>Ringkasan per level & kelas</h3>
              {perLevel.length === 0 ? <Empty>Belum ada data pengerjaan.</Empty> : (
                <div className="table-container table-h-card">
                  <table className="table">
                    <thead><tr><th>Level</th><th>Kelas</th><th>Pengerjaan</th><th>Rata-rata</th><th>Berhasil</th></tr></thead>
                    <tbody>{perLevel.map((r, i) => (
                      <tr key={i}><td className="nowrap">{r.level_id} • {LEVEL_NAMES[r.level_id]}</td><td className="nowrap">Kelas {r.grade}</td><td className="nowrap">{r.attempts}</td><td className="nowrap"><b>{r.avg_score}</b></td><td className="nowrap">{r.success_rate}%</td></tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>
            {/* Panel papan peringkat siswa berdasarkan total poin */}
            <section className="panel">
              <h3>Peringkat siswa (poin)</h3>
              <div className="scroll-list">
                {top.map((s, i) => (
                  <div key={i} className="row-between prog-row"><span>{i + 1}. <b>{s.full_name}</b> <small className="muted">(kelas {s.grade})</small></span><span className="nowrap"><b>{s.total_points}</b> poin • ⭐ {s.total_stars}</span></div>
                ))}
              </div>
            </section>
          </div>
        )}
      </Async>
      {/* Tabel detail seluruh riwayat pengerjaan siswa (mode embedded) */}
      <Results embedded />
    </div>
  );
}
