// Dashboard guru: banner penyambutan, ringkasan mengajar, pintasan cepat, sebaran level, dan aktivitas siswa.
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty, LEVEL_NAMES, Stat, fmtDateTime } from '../../components/ui.jsx';
import Mascot from '../../assets/Mascot.jsx';

export default function TeacherDashboard() {
  const { user } = useAuth();
  // Ambil data ringkasan dashboard guru (statistik, sebaran level, aktivitas terbaru)
  const state = useFetch(api.teacherDashboard);
  // Ambil kata pertama dari nama lengkap untuk sapaan di banner
  const firstName = user.full_name.split(' ')[0];

  return (
    <div className="page">
      {/* Banner sambutan guru dengan aksi cepat tambah/buka soal */}
      <section className="hero-card staff-hero">
        <div className="hero-copy">
          <span className="pill">PANEL GURU • MONSAKUN</span>
          <h1>Halo, {firstName}!</h1>
          <p>Kelola bank soal matematika, pantau progres belajar siswa, dan tinjau hasil pengerjaan terbaru.</p>
          <div className="row-actions">
            <Link className="btn primary" to="/guru/soal/baru">+ Tambah Soal Baru</Link>
            <Link className="btn ghost" to="/guru/soal">Buka Bank Soal</Link>
          </div>
        </div>
        <Mascot size={126} className="hero-mascot" />
      </section>

      <Async state={state}>
        {(d) => {
          // Penyebut minimal 1 agar perhitungan persentase distribusi level tidak dibagi nol
          const totalQ = Math.max(1, d.total_questions || 0);
          return (
            <>
              {/* Kartu ringkasan statistik mengajar */}
              <div className="stats">
                <Stat tone="pink" value={d.total_questions} label="Soal dibuat" />
                <Stat tone="mint" value={d.students} label="Siswa mengerjakan" />
                <Stat tone="yellow" value={`${d.success_rate}%`} label="Tingkat keberhasilan" />
                <Stat tone="purple" value={d.avg_score} label="Rata-rata nilai" />
              </div>

              {/* Grid pintasan cepat ke menu utama guru */}
              <div className="shortcut-grid">
                <Link to="/guru/soal" className="shortcut-card tone-pink">
                  <span className="shortcut-ic">📘</span>
                  <div><b>Bank Soal</b><small>Kelola daftar soal</small></div>
                </Link>
                <Link to="/guru/kategori" className="shortcut-card tone-yellow">
                  <span className="shortcut-ic">🏷️</span>
                  <div><b>Kategori Soal</b><small>Lihat topik materi</small></div>
                </Link>
                <Link to="/guru/siswa" className="shortcut-card tone-mint">
                  <span className="shortcut-ic">👧</span>
                  <div><b>Daftar Siswa</b><small>Performa per siswa</small></div>
                </Link>
                <Link to="/guru/hasil" className="shortcut-card tone-purple">
                  <span className="shortcut-ic">📝</span>
                  <div><b>Hasil Pengerjaan</b><small>Detail jawaban siswa</small></div>
                </Link>
              </div>

              <div className="bento-two">
                {/* Panel kiri: progres bar distribusi jumlah soal tiap level */}
                <section className="panel">
                  <header>
                    <h3>Distribusi Soal per Level</h3>
                    <Link to="/guru/soal" className="rp-more">Lihat semua</Link>
                  </header>
                  {[1, 2, 3].map((l) => {
                    const count = d.levels[l] || 0;
                    const pct = d.total_questions ? Math.round((count / totalQ) * 100) : 0;
                    return (
                      <div key={l} className="prog-row">
                        <div className="row-between">
                          <span><b>Level {l}</b> • {LEVEL_NAMES[l]}</span>
                          <span className="chip">{count} soal</span>
                        </div>
                        <div className="progress"><i style={{ width: `${pct}%` }} /></div>
                      </div>
                    );
                  })}
                </section>

                {/* Panel kanan: daftar aktivitas pengerjaan soal terbaru oleh siswa */}
                <section className="panel">
                  <header>
                    <h3>Aktivitas Pengerjaan Terbaru</h3>
                    <Link to="/guru/hasil" className="rp-more">Semua</Link>
                  </header>
                  {d.recent.length === 0 ? (
                    <Empty title="Belum ada aktivitas">Siswa belum mengerjakan soal buatanmu.</Empty>
                  ) : (
                    <div className="scroll-list">
                      {d.recent.map((r) => (
                        <Link key={r.id} to={`/guru/hasil/${r.id}`} className="activity-row">
                          <div className="grow">
                            <b>{r.student}</b>
                            <small className="muted">{r.title}</small>
                          </div>
                          <div className="activity-end">
                            <span className={'tag ' + (r.is_correct ? 'published' : 'rejected')}>
                              {r.is_correct ? `✓ ${r.score}` : '✕ Salah'}
                            </span>
                            <small className="muted nowrap">{fmtDateTime(r.created_at)}</small>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          );
        }}
      </Async>
    </div>
  );
}

