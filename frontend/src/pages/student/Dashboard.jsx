// Beranda siswa: banner maskot tiga musang, statistik ringkas, misi harian, peta level, dan pintasan belajar.
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Stat } from '../../components/ui.jsx';
import Mascot from '../../assets/Mascot.jsx';

// Singkatan nama hari (Minggu s.d. Sabtu) untuk indikator aktivitas mingguan
const DAY = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];

// Komponen halaman beranda siswa
export default function Dashboard() {
  // Muat seluruh ringkasan data belajar siswa dari API
  const state = useFetch(api.dashboard);
  return (
    <div className="page">
      <Async state={state}>
        {(d) => {
          // Susun daftar 7 hari terakhir dan tandai hari ketika siswa aktif belajar
          const week = Array.from({ length: 7 }, (_, i) => {
            const day = new Date(Date.now() - (6 - i) * 86400000);
            const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
            return { key, label: DAY[day.getDay() === 0 ? 6 : day.getDay() - 1], on: d.active_days.includes(key) };
          });
          // Data misi harian dan nama depan untuk sapaan
          const ch = d.daily_challenge;
          const firstName = d.full_name.split(' ')[0];

          return (
            <>
              {/* Header sapaan siswa beserta info kelas */}
              <div className="dash-welcome">
                <div>
                  <span className="eyebrow">BERANDA BELAJAR • KELAS {d.grade} SD</span>
                  <h1>Halo, {firstName}! Siap berpetualang?</h1>
                </div>
                <Link className="btn ghost sm" to="/siswa/bank-soal">Semua Soal →</Link>
              </div>

              {/* Banner utama dengan rekomendasi soal berikutnya dan maskot */}
              <section className="hero-card">
                <div className="hero-copy">
                  <span className="pill">SATU LATIHAN, SATU LANGKAH MAJU</span>
                  <h2>Angka kecil, petualangan besar!</h2>
                  <p>
                    {d.next_question
                      ? `Rekomendasi berikutnya: ${d.next_question.title}`
                      : 'Semua latihan di level terbuka sudah selesai. Keren banget! 🎉'}
                  </p>
                  <div className="row-actions">
                    {d.next_question ? (
                      <Link className="btn primary" to={`/siswa/latihan/${d.next_question.id}`}>
                        Mulai Latihan →
                      </Link>
                    ) : (
                      <Link className="btn primary" to="/siswa/bank-soal">
                        Jelajahi Bank Soal →
                      </Link>
                    )}
                    <Link className="btn ghost" to="/siswa/reward">🏅 Lihat Reward</Link>
                  </div>
                </div>
                <Mascot size={156} className="mascot-float hero-mascot" />
              </section>

              {/* Ringkasan 4 angka statistik utama siswa */}
              <div className="stats">
                <Stat tone="pink" value={d.done} label="Latihan selesai" />
                <Stat tone="mint" value={`${d.avg_score}%`} label="Rata-rata nilai" />
                <Stat tone="yellow" value={`${d.streak_days} hari`} label="Belajar beruntun" />
                <Stat tone="purple" value={d.total_points} label="Total poin" />
              </div>

              {/* Peta progres level dan kartu misi harian */}
              <div className="bento-two">
                <section className="panel">
                  <header>
                    <h3>Peta Level Belajar</h3>
                    <Link to="/siswa/bank-soal" className="rp-more">Buka Bank Soal</Link>
                  </header>
                  <div className="level-mini-list">
                    {d.levels.map((l) => {
                      // Hitung persentase penyelesaian soal di level ini
                      const pct = l.total ? Math.round((l.completed / l.total) * 100) : 0;
                      return (
                        <Link
                          key={l.level_id}
                          to="/siswa/bank-soal"
                          className={'level-mini-card' + (l.unlocked ? '' : ' locked')}
                        >
                          <div className="row-between">
                            <b>{l.unlocked ? '✨ ' : '🔒 '}Level {l.level_id} • {l.name}</b>
                            <span className="chip">{l.completed}/{l.total}</span>
                          </div>
                          <div className="progress"><i style={{ width: `${pct}%` }} /></div>
                        </Link>
                      );
                    })}
                  </div>
                </section>

                {/* Kartu progres misi harian dan catatan keaktifan 7 hari terakhir */}
                <section className="panel yellow mission-card">
                  <span className="eyebrow">MISI HARI INI</span>
                  <h3>Tantangan {ch.target} soal</h3>
                  <p className="muted">Jawab {ch.target} soal berbeda dengan benar hari ini.</p>
                  <div className="progress"><i style={{ width: `${(ch.done / ch.target) * 100}%` }} /></div>
                  <div className="row-between">
                    <small><b>{ch.done}</b> dari {ch.target} soal</small>
                    <small>{ch.claimed ? '✅ Hadiah diklaim' : `+${ch.bonus_points} poin • ⭐ +${ch.bonus_stars}`}</small>
                  </div>
                  <div className="week">
                    {week.map((w) => (
                      <span key={w.key} className={w.on ? 'on' : ''}>
                        {w.on ? '✓' : '·'}
                        <small>{w.label}</small>
                      </span>
                    ))}
                  </div>
                </section>
              </div>

              {/* Pintasan navigasi cepat ke fitur belajar siswa */}
              <div className="shortcut-grid">
                <Link to="/siswa/bank-soal" className="shortcut-card tone-pink">
                  <span className="shortcut-ic">📘</span>
                  <div><b>Bank Soal</b><small>Pilih level &amp; latihan</small></div>
                </Link>
                <Link to="/siswa/progres" className="shortcut-card tone-mint">
                  <span className="shortcut-ic">📈</span>
                  <div><b>Progres Belajar</b><small>Pantau nilai tiap soal</small></div>
                </Link>
                <Link to="/siswa/riwayat" className="shortcut-card tone-purple">
                  <span className="shortcut-ic">🕑</span>
                  <div><b>Riwayat Belajar</b><small>Lihat hasil sebelumnya</small></div>
                </Link>
                <Link to="/siswa/reward" className="shortcut-card tone-yellow">
                  <span className="shortcut-ic">🏅</span>
                  <div><b>Reward &amp; Badge</b><small>Koleksi pencapaianmu</small></div>
                </Link>
              </div>
            </>
          );
        }}
      </Async>
    </div>
  );
}

