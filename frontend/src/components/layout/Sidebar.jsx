// Sidebar navigasi kiri yang konsisten untuk seluruh role (Admin, Guru, Siswa).
import { NavLink } from 'react-router-dom';
import Mascot from '../../assets/Mascot.jsx';

const MENU = {
  student: [
    ['/siswa', '🏠', 'Beranda', true],
    ['/siswa/bank-soal', '📘', 'Bank Soal'],
    ['/siswa/progres', '📈', 'Progres Belajar'],
    ['/siswa/riwayat', '🕑', 'Riwayat Belajar'],
    ['/siswa/reward', '🏅', 'Reward'],
    ['/siswa/profil', '🙂', 'Profil'],
  ],
  teacher: [
    ['/guru', '🏠', 'Dashboard', true],
    ['/guru/soal', '📘', 'Bank Soal'],
    ['/guru/kategori', '🏷️', 'Kategori Soal'],
    ['/guru/siswa', '👧', 'Daftar Siswa'],
    ['/guru/hasil', '📝', 'Hasil Pengerjaan'],
    ['/guru/profil', '🙂', 'Profil'],
  ],
  admin: [
    ['/admin', '🏠', 'Dashboard', true],
    ['/admin/pengguna', '👥', 'Pengguna'],
    ['/admin/verifikasi', '✅', 'Verifikasi Guru'],
    ['/admin/soal', '📘', 'Bank Soal'],
    ['/admin/kategori', '🏷️', 'Kategori Soal'],
    ['/admin/kelas', '🏫', 'Manajemen Kelas'],
    ['/admin/level', '🎚️', 'Manajemen Level'],
    ['/admin/laporan', '📊', 'Laporan'],
    ['/admin/log', '🕑', 'Riwayat Aktivitas'],
    ['/admin/profil', '🙂', 'Profil'],
  ],
};

export default function Sidebar({ user, open, onClose, onRequestLogout }) {
  const items = MENU[user.role] || [];
  const roleTag = user.role === 'admin'
    ? 'Panel Admin'
    : user.role === 'teacher'
      ? 'Panel Guru'
      : `Kelas ${user.grade} SD`;

  return (
    <aside className={'left-sidebar' + (open ? ' open' : '')} aria-label="Navigasi utama">
      <div className="sidebar-brand-row">
        <div className="logo">
          <Mascot size={32} alt="" className="brand-icon" />
          <span>monsakun</span>
        </div>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="Tutup menu">✕</button>
      </div>

      <span className="role-tag">{roleTag}</span>

      <nav className="sidebar-nav">
        {items.map(([to, icon, label, end]) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
          >
            <span className="nav-ic" aria-hidden="true">{icon}</span>
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      {user.role === 'student' && (
        <div className="tip-card">
          <strong>Semangat belajar! ✨</strong>
          <small>Luangkan 10 menit hari ini untuk mengumpulkan bintang baru.</small>
        </div>
      )}

      <div className="sidebar-footer">
        <button type="button" className="nav-item logout" onClick={onRequestLogout}>
          <span className="nav-ic" aria-hidden="true">↩</span>
          <span className="nav-label">Keluar</span>
        </button>
      </div>
    </aside>
  );
}
