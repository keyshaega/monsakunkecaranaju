// Pilih level + info kelas. Level yang masih terkunci ditandai gembok.
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty } from '../../components/ui.jsx';

// Komponen halaman pemilihan level dan daftar soal latihan siswa
export default function LevelSelect() {
  const { user } = useAuth();
  // Muat daftar level dan daftar soal secara paralel
  const state = useFetch(() => Promise.all([api.levels(), api.questions()]));

  return (
    <div className="page">
      <h1>Bank Soal</h1>
      {/* Info kelas siswa agar tahu soal sudah disesuaikan otomatis */}
      <div className="alert ok">📚 Kamu di <b>Kelas {user.grade} SD</b>. Soal yang muncul sudah disesuaikan dengan kelasmu.</div>
      <Async state={state}>
        {([levels, qs]) => levels.map((l) => {
          // Kelompokkan soal sesuai level masing-masing
          const list = qs.filter((q) => q.level_id === l.level_id);
          return (
            <section key={l.level_id} className={'level-card' + (l.unlocked ? '' : ' locked')}>
              <header>
                <div><b>Level {l.level_id} — {l.name}</b> <small className="muted">{l.theme}</small></div>
                <span className="chip">{l.completed}/{l.total} selesai</span>
              </header>
              {/* Tampilkan syarat pembukaan jika level masih terkunci */}
              {!l.unlocked && <p className="muted">🔒 Selesaikan level sebelumnya dengan nilai minimal {levels[l.level_id - 2]?.unlock_min_score ?? 80}% untuk membuka.</p>}
              {l.unlocked && list.length === 0 && <Empty>Belum ada soal Level {l.level_id} untuk kelasmu.</Empty>}
              {/* Daftar soal yang bisa diklik saat level sudah terbuka */}
              {l.unlocked && (
                <div className="q-list">
                  {list.map((q) => (
                    <Link key={q.id} className="q-item" to={`/siswa/latihan/${q.id}`}>
                      {q.best_score != null ? '✅ ' : ''}{q.title}
                      <small>{q.category} • {q.best_score != null ? `nilai ${q.best_score}` : 'belum dikerjakan'}</small>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </Async>
    </div>
  );
}
