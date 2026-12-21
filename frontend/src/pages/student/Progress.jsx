// Progres belajar: status level dan nilai per soal. Riwayat lengkap ada di halaman Riwayat Belajar.
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty } from '../../components/ui.jsx';

// Komponen halaman progres belajar siswa per level dan per soal
export default function Progress() {
  // Ambil data progres level dan nilai terbaik tiap soal dari API
  const state = useFetch(api.progress);
  return (
    <div className="page">
      <h1>Progres Belajar</h1>
      <Async state={state}>
        {(p) => (
          <>
            {/* Kartu ringkasan progres dan status kelulusan tiap level */}
            <div className="three-col">
              {p.levels.map((l) => (
                <section key={l.level_id} className="panel">
                  <b>{l.unlocked ? '' : '🔒 '}Level {l.level_id} • {l.name}</b>
                  <div className="progress"><i style={{ width: `${l.total ? (l.completed / l.total) * 100 : 0}%` }} /></div>
                  <small>{l.completed}/{l.total} soal • rata-rata {l.avg_score}% {l.passed && '• ✅ Tamat'}</small>
                </section>
              ))}
            </div>

            {/* Tabel daftar jumlah percobaan dan nilai terbaik setiap soal */}
            <h3 className="section-title">Nilai per soal</h3>
            {p.questions.length === 0 ? <Empty>Belum ada soal untuk kelasmu.</Empty> : (
              <div className="table-container table-h-sub">
                <table className="table">
                  <thead><tr><th>Soal</th><th>Level</th><th>Percobaan</th><th>Nilai terbaik</th></tr></thead>
                  <tbody>{p.questions.map((q) => (
                    <tr key={q.id}><td><b>{q.title}</b></td><td className="nowrap">Level {q.level_id}</td><td className="nowrap">{q.attempts}</td><td className="nowrap"><b>{q.best_score ?? '-'}</b></td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}

            <Link to="/siswa/riwayat" className="back">Lihat riwayat belajar →</Link>
          </>
        )}
      </Async>
    </div>
  );
}
