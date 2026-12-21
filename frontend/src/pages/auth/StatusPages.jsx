// Halaman status: guru menunggu verifikasi, ditolak, akses ditolak, dan halaman tidak ditemukan
import { Link } from 'react-router-dom';
import Mascot from '../../assets/Mascot.jsx';

// Kerangka kartu status terpusat bermaskot dengan tombol kembali ke halaman login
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

// Halaman saat akun guru baru masih menunggu persetujuan admin
export const PendingTeacher = () => (
  <Card title="Menunggu verifikasi">Pendaftaranmu sudah kami terima. Admin akan memeriksa datamu. Kamu bisa login setelah disetujui.</Card>
);
// Halaman saat pendaftaran guru ditolak oleh admin
export const RejectedTeacher = () => (
  <Card title="Pendaftaran ditolak">Maaf, pendaftaran gurumu belum disetujui admin. Hubungi admin sekolah untuk informasi lebih lanjut.</Card>
);
// Halaman saat user tidak memiliki hak akses (403)
export const Forbidden = () => (
  <Card title="Akses ditolak">Kamu tidak punya izin untuk membuka halaman ini.</Card>
);
// Halaman saat alamat URL tidak dikenali (404)
export const NotFound = () => (
  <Card title="Halaman tidak ditemukan">Alamat yang kamu buka tidak ada. Mungkin salah ketik atau halamannya sudah dipindah.</Card>
);
