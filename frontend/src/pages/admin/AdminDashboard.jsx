// Dashboard admin: banner penyambutan, ringkasan statistik, pintasan manajemen, grafik 7 hari, dan aktivitas terbaru.
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Stat, fmtDateTime } from '../../components/ui.jsx';
import BarChart from '../../components/BarChart.jsx';
import Mascot from '../../assets/Mascot.jsx';

// Komponen utama halaman dashboard admin
export default function AdminDashboard() {
  // Ambil data admin yang sedang login dan muat ringkasan dashboard
  const { user } = useAuth();
  const state = useFetch(api.adminDashboard);
  // Ambil kata pertama nama untuk sapaan di banner
  const firstName = user.full_name.split(' ')[0];

  return (
    <div className="page">
      {/* Banner sambutan dan aksi cepat */}
      <section className="hero-card staff-hero">
        <div className="hero-copy">
          <span className="pill">PANEL ADMINISTRATOR • MONSAKUN</span>
          <h1>Halo, {firstName}!</h1>
          <p>Pantau aktivitas pembelajaran, verifikasi pendaftaran guru, serta kelola bank soal dan kelas dengan mudah.</p>
          <div className="row-actions">
            <Link className="btn primary" to="/admin/verifikasi">Verifikasi Guru</Link>
            <Link className="btn ghost" to="/admin/soal/baru">+ Tambah Soal</Link>
          </div>
        </div>
        <Mascot size={126} className="hero-mascot" />
      </section>

      {/* Konten utama setelah data dashboard selesai dimuat */}
      <Async state={state}>
        {(d) => (
          <>
            {/* Peringatan jika masih ada guru yang menunggu verifikasi */}
            {d.pending_teachers > 0 && (
              <div className="alert warn alert-row">
                <span>⏳ Ada <b>{d.pending_teachers} guru</b> menunggu persetujuan verifikasi.</span>
                <Link className="btn primary sm" to="/admin/verifikasi">Periksa sekarang →</Link>
              </div>
            )}

            {/* Kartu ringkasan statistik utama */}
            <div className="stats five">
              <Stat tone="pink" value={d.students} label="Siswa terdaftar" />
              <Stat tone="mint" value={d.teachers} label="Guru terdaftar" />
              <Stat tone="yellow" value={d.pending_teachers} label="Menunggu verifikasi" />
              <Stat tone="purple" value={d.questions} label="Bank soal" />
              <Stat tone="pink" value={d.attempts} label={`Pengerjaan • rata² ${d.avg_score}`} />
            </div>

            {/* Pintasan cepat ke halaman manajemen */}
            <div className="shortcut-grid">
              <Link to="/admin/pengguna" className="shortcut-card tone-pink">
                <span className="shortcut-ic">👥</span>
                <div><b>Pengguna</b><small>Kelola siswa &amp; guru</small></div>
              </Link>
              <Link to="/admin/verifikasi" className="shortcut-card tone-yellow">
                <span className="shortcut-ic">✅</span>
                <div><b>Verifikasi Guru</b><small>{d.pending_teachers} menunggu</small></div>
              </Link>
              <Link to="/admin/kelas" className="shortcut-card tone-mint">
                <span className="shortcut-ic">🏫</span>
                <div><b>Manajemen Kelas</b><small>Kelas 1–3 SD</small></div>
              </Link>
              <Link to="/admin/laporan" className="shortcut-card tone-purple">
                <span className="shortcut-ic">📊</span>
                <div><b>Laporan</b><small>Ringkasan &amp; peringkat</small></div>
              </Link>
            </div>

            {/* Grafik aktivitas 7 hari dan log aktivitas sistem terbaru */}
            <div className="bento-two">
              <section className="panel">
                <header>
                  <h3>Aktivitas Siswa 7 Hari Terakhir</h3>
                  <Link to="/admin/laporan" className="rp-more">Laporan</Link>
                </header>
                <BarChart data={d.chart} />
              </section>

              <section className="panel">
                <header>
                  <h3>Aktivitas Sistem Terbaru</h3>
                  <Link to="/admin/log" className="rp-more">Lihat semua</Link>
                </header>
                <div className="scroll-list">
                  {/* Daftar log aktivitas terbaru */}
                  {d.recent.map((r) => (
                    <div key={r.id} className="row-between prog-row">
                      <span><b>{r.full_name || 'Sistem'}</b> • {r.action}</span>
                      <small className="muted nowrap">{fmtDateTime(r.created_at)}</small>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </Async>
    </div>
  );
}

