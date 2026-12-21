// Poin, bintang, streak, dan koleksi badge
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Stat, fmtDate } from '../../components/ui.jsx';

// Komponen halaman reward, poin, bintang, streak, dan koleksi badge siswa
export default function Rewards() {
  // Muat ringkasan poin dan daftar badge dari API
  const state = useFetch(api.rewards);
  return (
    <div className="page">
      <h1>Reward & Pencapaian</h1>
      <Async state={state}>
        {(d) => (
          <>
            {/* Kartu statistik poin, bintang, streak, dan jumlah badge diraih */}
            <div className="stats">
              <Stat tone="pink" value={d.total_points} label="Poin" />
              <Stat tone="yellow" value={`⭐ ${d.total_stars}`} label="Bintang" />
              <Stat tone="mint" value={`${d.streak_days} hari`} label="Streak belajar" />
              <Stat tone="purple" value={`${d.rewards.filter((r) => r.earned_at).length}/${d.rewards.length}`} label="Badge" />
            </div>
            {/* Grid koleksi semua badge (terbuka jika sudah diraih, tergembok jika belum) */}
            <h3>Koleksi badge</h3>
            <div className="badge-grid">
              {d.rewards.map((r) => (
                <div key={r.id} className={'badge-card' + (r.earned_at ? ' earned' : '')}>
                  <div className="big-emoji">{r.earned_at ? '🏅' : '🔒'}</div>
                  <b>{r.name}</b><small>{r.description}</small>
                  {r.earned_at && <small className="muted">Diraih {fmtDate(r.earned_at)}</small>}
                </div>
              ))}
            </div>
          </>
        )}
      </Async>
    </div>
  );
}
