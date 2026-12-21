// Panel Informasi Pribadi permanen di kolom kanan (menyesuaikan role Admin, Guru, dan Siswa).
// Seluruh data berasal langsung dari endpoint API aplikasi yang sudah berjalan (tanpa data dummy).
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../services/api.js';
import UserAvatar from '../../assets/UserAvatar.jsx';
import { LEVEL_NAMES, fmtDateTime } from '../ui.jsx';

// Peta rute halaman profil dan label badge untuk masing-masing role
const PROFILE_PATH = { student: '/siswa/profil', teacher: '/guru/profil', admin: '/admin/profil' };
const ROLE_BADGE = { student: 'Siswa', teacher: 'Guru', admin: 'Admin' };

// Hook mengambil data ringkasan panel kanan sesuai role (otomatis segar saat pindah halaman/poin berubah)
function usePanelData(user, pathname) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        if (user.role === 'admin') {
          const d = await api.adminDashboard();
          if (active) setData(d);
        } else if (user.role === 'teacher') {
          const d = await api.teacherDashboard();
          if (active) setData(d);
        } else if (user.role === 'student') {
          // Ambil dashboard, daftar badge, dan riwayat siswa secara paralel
          const [dash, rw, hist] = await Promise.all([
            api.dashboard(),
            api.rewards().catch(() => null),
            api.history().catch(() => []),
          ]);
          if (active) setData({ dash, rewards: rw?.rewards || [], history: Array.isArray(hist) ? hist : [] });
        }
      } catch {
        // Biarkan panel tetap menampilkan profil dasar bila API ringkasan sedang sibuk
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [user.id, user.role, user.total_stars, user.total_points, pathname]);

  return { data, loading };
}

// Kumpulan widget panel kanan khusus Admin: ringkasan sistem, antrean verifikasi guru, dan log terbaru
function AdminRightWidgets({ d }) {
  return (
    <>
      {/* Statistik ringkas jumlah siswa, guru, soal, dan pengerjaan */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Ringkasan Sistem</h4>
          <Link to="/admin/laporan" className="rp-more">Laporan</Link>
        </div>
        <div className="rp-stat-grid">
          <Link to="/admin/pengguna" className="rp-stat pink">
            <b>{d.students}</b>
            <span>Siswa</span>
          </Link>
          <Link to="/admin/pengguna" className="rp-stat mint">
            <b>{d.teachers}</b>
            <span>Guru</span>
          </Link>
          <Link to="/admin/soal" className="rp-stat purple">
            <b>{d.questions}</b>
            <span>Bank Soal</span>
          </Link>
          <Link to="/admin/hasil" className="rp-stat yellow">
            <b>{d.attempts}</b>
            <span>Pengerjaan</span>
          </Link>
        </div>
      </div>

      {/* Status antrean verifikasi pendaftaran guru */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Verifikasi Guru</h4>
          <Link to="/admin/verifikasi" className="rp-more">Kelola</Link>
        </div>
        <Link
          to="/admin/verifikasi"
          className={'rp-notice ' + (d.pending_teachers > 0 ? 'warn' : 'ok')}
        >
          <span className="rp-notice-ic" aria-hidden="true">{d.pending_teachers > 0 ? '⏳' : '✓'}</span>
          <div>
            <strong>
              {d.pending_teachers > 0
                ? `${d.pending_teachers} guru menunggu`
                : 'Semua terverifikasi'}
            </strong>
            <small>
              {d.pending_teachers > 0
                ? 'Klik untuk meninjau pendaftaran guru.'
                : 'Tidak ada antrean verifikasi baru.'}
            </small>
          </div>
        </Link>
      </div>

      {/* Feed 4 aktivitas administrasi terbaru */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Aktivitas Terbaru</h4>
          <Link to="/admin/log" className="rp-more">Semua</Link>
        </div>
        {d.recent?.length ? (
          <ul className="rp-feed">
            {d.recent.slice(0, 4).map((item) => (
              <li key={item.id}>
                <Link to="/admin/log" className="rp-feed-item">
                  <strong>{item.full_name || 'Sistem'}</strong>
                  <span>{item.action}</span>
                  <small>{fmtDateTime(item.created_at)}</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rp-empty">Belum ada aktivitas administrasi terbaru.</p>
        )}
      </div>
    </>
  );
}

// Kumpulan widget panel kanan khusus Guru: ringkasan mengajar, distribusi soal per level, dan aktivitas siswa
function TeacherRightWidgets({ d }) {
  // Hindari pembagian nol saat menghitung persentase bar soal per level
  const totalQ = Math.max(1, d.total_questions || 0);
  return (
    <>
      {/* Statistik ringkas siswa aktif, soal milik guru, tingkat berhasil, dan nilai rata-rata */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Ringkasan Mengajar</h4>
          <Link to="/guru/hasil" className="rp-more">Hasil</Link>
        </div>
        <div className="rp-stat-grid">
          <Link to="/guru/siswa" className="rp-stat mint">
            <b>{d.students}</b>
            <span>Siswa Aktif</span>
          </Link>
          <Link to="/guru/soal" className="rp-stat pink">
            <b>{d.total_questions}</b>
            <span>Soal Saya</span>
          </Link>
          <Link to="/guru/hasil" className="rp-stat yellow">
            <b>{d.success_rate}%</b>
            <span>Berhasil</span>
          </Link>
          <Link to="/guru/hasil" className="rp-stat purple">
            <b>{d.avg_score}</b>
            <span>Rata-rata</span>
          </Link>
        </div>
      </div>

      {/* Progress bar proporsi jumlah soal guru pada Level 1, 2, dan 3 */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Soal per Level</h4>
          <Link to="/guru/soal" className="rp-more">Bank Soal</Link>
        </div>
        <div className="rp-prog-list">
          {[1, 2, 3].map((lvl) => {
            const count = d.levels?.[lvl] || 0;
            const pct = d.total_questions ? Math.round((count / totalQ) * 100) : 0;
            return (
              <Link key={lvl} to="/guru/soal" className="rp-prog-item">
                <div className="rp-prog-top">
                  <span>L{lvl} • {LEVEL_NAMES[lvl]}</span>
                  <b>{count}</b>
                </div>
                <div className="progress sm"><i style={{ width: `${pct}%` }} /></div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Feed 4 pengerjaan siswa terbaru pada soal buatan guru */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Aktivitas Siswa</h4>
          <Link to="/guru/hasil" className="rp-more">Semua</Link>
        </div>
        {d.recent?.length ? (
          <ul className="rp-feed">
            {d.recent.slice(0, 4).map((r) => (
              <li key={r.id}>
                <Link to={`/guru/hasil/${r.id}`} className="rp-feed-item">
                  <div className="rp-feed-top">
                    <strong>{r.student}</strong>
                    <span className={'rp-dot ' + (r.is_correct ? 'ok' : 'no')}>
                      {r.is_correct ? `${r.score}` : 'Salah'}
                    </span>
                  </div>
                  <span>{r.title}</span>
                  <small>{fmtDateTime(r.created_at)}</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rp-empty">Belum ada pengerjaan siswa pada soalmu.</p>
        )}
      </div>
    </>
  );
}

// Kumpulan widget panel kanan khusus Siswa: bintang/poin/streak, progres level, badge, dan riwayat singkat
function StudentRightWidgets({ d, user }) {
  const { dash, rewards, history } = d;
  // Filter hanya badge yang sudah berhasil diraih siswa
  const earned = rewards.filter((r) => r.earned_at);
  return (
    <>
      {/* Ringkasan koleksi bintang, poin, dan streak harian */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Koleksi Bintang</h4>
          <Link to="/siswa/reward" className="rp-more">Reward</Link>
        </div>
        <div className="rp-stat-grid three">
          <Link to="/siswa/reward" className="rp-stat yellow">
            <b>⭐ {user.total_stars}</b>
            <span>Bintang</span>
          </Link>
          <Link to="/siswa/reward" className="rp-stat pink">
            <b>{user.total_points}</b>
            <span>Poin</span>
          </Link>
          <Link to="/siswa/progres" className="rp-stat mint">
            <b>{user.streak_days} hr</b>
            <span>Streak</span>
          </Link>
        </div>
      </div>

      {/* Progres penyelesaian soal untuk setiap level */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Progres Belajar</h4>
          <Link to="/siswa/progres" className="rp-more">Detail</Link>
        </div>
        <div className="rp-prog-list">
          {dash.levels.map((l) => {
            const pct = l.total ? Math.round((l.completed / l.total) * 100) : 0;
            return (
              <Link key={l.level_id} to="/siswa/bank-soal" className="rp-prog-item">
                <div className="rp-prog-top">
                  <span>{l.unlocked ? '' : '🔒 '}L{l.level_id} • {l.name}</span>
                  <b>{l.completed}/{l.total}</b>
                </div>
                <div className="progress sm"><i style={{ width: `${pct}%` }} /></div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Daftar maksimal 4 badge terbaru atau ajakan mulai latihan */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Pencapaian</h4>
          <Link to="/siswa/reward" className="rp-more">{earned.length}/{rewards.length}</Link>
        </div>
        {earned.length ? (
          <div className="rp-badges">
            {earned.slice(0, 4).map((b) => (
              <Link key={b.id} to="/siswa/reward" className="rp-badge-pill">🏅 {b.name}</Link>
            ))}
          </div>
        ) : (
          <Link to="/siswa/bank-soal" className="rp-notice ok">
            <span className="rp-notice-ic" aria-hidden="true">🌟</span>
            <div>
              <strong>Raih badge pertamamu!</strong>
              <small>Selesaikan latihan untuk membuka pencapaian.</small>
            </div>
          </Link>
        )}
      </div>

      {/* Feed 3 riwayat pengerjaan soal terakhir */}
      <div className="rp-section">
        <div className="rp-section-head">
          <h4>Aktivitas Terakhir</h4>
          <Link to="/siswa/riwayat" className="rp-more">Riwayat</Link>
        </div>
        {history.length ? (
          <ul className="rp-feed">
            {history.slice(0, 3).map((h) => (
              <li key={h.id}>
                <Link to={`/siswa/hasil/${h.id}`} className="rp-feed-item">
                  <div className="rp-feed-top">
                    <strong>{h.title}</strong>
                    <span className={'rp-dot ' + (h.is_correct ? 'ok' : 'no')}>
                      {h.is_correct ? `${h.score}` : 'Coba lagi'}
                    </span>
                  </div>
                  <small>{fmtDateTime(h.created_at)}</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rp-empty">Belum ada aktivitas belajar. Yuk mulai latihan!</p>
        )}
      </div>
    </>
  );
}

// Komponen utama panel kanan: kartu profil singkat + widget dinamis sesuai role
export default function RightPanel({ user, open, onClose }) {
  const location = useLocation();
  const { data, loading } = usePanelData(user, location.pathname);

  // Keterangan identitas tambahan di bawah nama (kelas untuk siswa, NIP untuk guru, @username untuk admin)
  const subInfo = user.role === 'student'
    ? `Kelas ${user.grade} SD`
    : user.role === 'teacher'
      ? `NIP ${user.username}`
      : `@${user.username}`;

  return (
    <aside className={'right-panel' + (open ? ' open' : '')} aria-label="Panel informasi pengguna">
      {/* Header drawer panel kanan (tampil pada layar kecil) */}
      <div className="rp-drawer-bar">
        <span className="eyebrow">INFORMASI AKUN</span>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="Tutup panel">✕</button>
      </div>

      {/* Kartu profil pengguna yang mengarah ke halaman edit profil */}
      <Link to={PROFILE_PATH[user.role]} className="rp-profile-card">
        <UserAvatar size={52} src={user.avatar_url} name={user.full_name} />
        <div className="rp-profile-meta">
          <span className="rp-role-pill">{ROLE_BADGE[user.role]}</span>
          <strong>{user.full_name}</strong>
          <small>{subInfo}</small>
        </div>
        <span className="rp-chevron" aria-hidden="true">›</span>
      </Link>

      {/* Tampilkan skeleton saat muat awal, atau widget sesuai role jika data siap */}
      {loading && !data ? (
        <div className="rp-skeleton-wrap" aria-hidden="true">
          <div className="rp-skeleton" />
          <div className="rp-skeleton tall" />
        </div>
      ) : data ? (
        <div className="rp-widgets">
          {user.role === 'admin' && <AdminRightWidgets d={data} />}
          {user.role === 'teacher' && <TeacherRightWidgets d={data} />}
          {user.role === 'student' && <StudentRightWidgets d={data} user={user} />}
        </div>
      ) : null}
    </aside>
  );
}
