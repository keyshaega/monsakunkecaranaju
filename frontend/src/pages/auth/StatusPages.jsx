// Halaman status: guru menunggu verifikasi, ditolak, dan akses ditolak
import { Link } from 'react-router-dom';
import Mascot from '../../assets/Mascot.jsx';

const Card = ({ title, children }) => (
  <div className="auth-shell">
    <div className="auth-page single status-single">
      <div className="auth-card center auth-switch-anim">
        <Mascot size={124} className="status-mascot" />
        <h2>{title}</h2>
        <p className="muted status-desc">{children}</p>
        <Link className="btn primary" to="/login">Kembali ke Login</Link>
      </div>
    </div>
  </div>
);

export const PendingTeacher = () => (
  <Card title="Menunggu verifikasi">Pendaftaranmu sudah kami terima. Admin akan memeriksa datamu. Kamu bisa login setelah disetujui.</Card>
);
export const RejectedTeacher = () => (
  <Card title="Pendaftaran ditolak">Maaf, pendaftaran gurumu belum disetujui admin. Hubungi admin sekolah untuk informasi lebih lanjut.</Card>
);
export const Forbidden = () => (
  <Card title="Akses ditolak">Kamu tidak punya izin untuk membuka halaman ini.</Card>
);
export const NotFound = () => (
  <Card title="Halaman tidak ditemukan">Alamat yang kamu buka tidak ada. Mungkin salah ketik atau halamannya sudah dipindah.</Card>
);
