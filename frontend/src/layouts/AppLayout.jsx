// Shared Three-Column Dashboard Layout untuk seluruh role (Admin, Guru, Siswa):
// Kiri: Sidebar Navigasi | Tengah: Konten Utama | Kanan: Panel Informasi Pribadi
import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import Mascot from '../assets/Mascot.jsx';
import UserAvatar from '../assets/UserAvatar.jsx';
import { ConfirmModal } from '../components/ui.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import RightPanel from '../components/layout/RightPanel.jsx';

// Komponen kerangka utama halaman setelah login
export default function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const location = useLocation();
  // State buka/tutup drawer mobile (sidebar kiri, panel kanan) dan modal konfirmasi keluar
  const [navOpen, setNavOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Tutup drawer otomatis setiap berpindah halaman
  useEffect(() => {
    setNavOpen(false);
    setPanelOpen(false);
  }, [location.pathname]);

  // Tutup drawer yang terbuka saat pengguna menekan tombol Escape
  useEffect(() => {
    if (!navOpen && !panelOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setNavOpen(false);
        setPanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen, panelOpen]);

  // Jalankan proses logout, tampilkan notifikasi, lalu arahkan ke halaman login
  const doLogout = () => {
    setConfirmLogout(false);
    logout();
    toast.info('Kamu sudah keluar dari Monsakun. Sampai jumpa lagi!');
    nav('/login');
  };

  // True jika salah satu drawer (kiri atau kanan) sedang terbuka
  const anyDrawerOpen = navOpen || panelOpen;

  return (
    <div className="app-shell">
      {/* Header ringkas untuk layar kecil/tablet (tombol menu kiri & tombol panel profil kanan) */}
      <header className="compact-bar">
        <div className="compact-bar-left">
          <button
            type="button"
            className="menu-toggle nav-only-mobile"
            onClick={() => { setPanelOpen(false); setNavOpen(true); }}
            aria-label="Buka menu navigasi"
            aria-expanded={navOpen}
          >
            ☰
          </button>
          <span className="logo nav-only-mobile">
            <Mascot size={28} alt="" className="brand-icon" />
            <span>monsakun</span>
          </span>
        </div>
        <div className="compact-bar-right">
          {user.role === 'student' && (
            <span className="chip star">⭐ {user.total_stars}</span>
          )}
          <button
            type="button"
            className="panel-toggle"
            onClick={() => { setNavOpen(false); setPanelOpen(true); }}
            aria-label="Buka panel informasi pribadi"
            aria-expanded={panelOpen}
          >
            <UserAvatar size={32} src={user.avatar_url} name={user.full_name} />
            <span className="panel-toggle-name">{user.full_name.split(' ')[0]}</span>
          </button>
        </div>
      </header>

      {/* Latar gelap transparan di belakang drawer saat dibuka pada layar kecil */}
      <div
        className={'drawer-backdrop' + (anyDrawerOpen ? ' open' : '')}
        onClick={() => { setNavOpen(false); setPanelOpen(false); }}
        aria-hidden="true"
      />

      {/* Kolom kiri: navigasi utama sesuai role */}
      <Sidebar
        user={user}
        open={navOpen}
        onClose={() => setNavOpen(false)}
        onRequestLogout={() => { setNavOpen(false); setConfirmLogout(true); }}
      />

      {/* Kolom tengah: area isi halaman aktif dari React Router */}
      <main className="main-stage">
        <Outlet />
      </main>

      {/* Kolom kanan: panel informasi profil & ringkasan aktivitas */}
      <RightPanel
        user={user}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
      />

      {/* Modal konfirmasi sebelum benar-benar keluar dari akun */}
      {confirmLogout && (
        <ConfirmModal
          title="Yakin ingin keluar dari Monsakun?"
          text="Jangan lupa kembali belajar bersama kami!"
          cancelText="Tetap di sini"
          confirmText="Ya, Keluar"
          tone="primary"
          showMascot
          onConfirm={doLogout}
          onCancel={() => setConfirmLogout(false)}
        />
      )}
    </div>
  );
}
