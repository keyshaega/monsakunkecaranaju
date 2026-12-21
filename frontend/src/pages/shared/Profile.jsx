// Profil (dipakai semua role): kartu identitas bermaskot, informasi akun, dan pengaturan kata sandi terpisah.
import { useState } from 'react';
import { api } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, FieldError, fmtDate } from '../../components/ui.jsx';
import UserAvatar from '../../assets/UserAvatar.jsx';
import { validatePasswordChange, validateProfileInfo } from '../../utils/validate.js';

// Label tampilan role dalam bahasa Indonesia
const ROLE_LABELS = {
  student: 'Siswa',
  teacher: 'Guru',
  admin: 'Administrator',
};

// Konten utama halaman profil setelah data user berhasil dimuat
function ProfileContent({ me, onUpdated }) {
  const { refresh } = useAuth();
  const toast = useToast();

  // Form 1: Informasi akun
  const [info, setInfo] = useState({ full_name: me.full_name, email: me.email || '' });
  const [infoErr, setInfoErr] = useState({});
  const [infoBusy, setInfoBusy] = useState(false);

  // Form 2: Pengaturan kata sandi
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [pwErr, setPwErr] = useState({});
  const [pwBusy, setPwBusy] = useState(false);
  const [showPw, setShowPw] = useState({ cur: false, next: false, conf: false });

  // Handler perubahan input informasi akun (hapus pesan error saat user mengetik)
  const setInfoField = (k) => (e) => {
    setInfo((prev) => ({ ...prev, [k]: e.target.value }));
    if (infoErr[k]) setInfoErr((prev) => ({ ...prev, [k]: '' }));
  };

  // Handler perubahan input kata sandi (hapus pesan error saat user mengetik)
  const setPwField = (k) => (e) => {
    setPw((prev) => ({ ...prev, [k]: e.target.value }));
    if (pwErr[k]) setPwErr((prev) => ({ ...prev, [k]: '' }));
  };

  // Validasi dan simpan pembaruan nama serta email ke server
  const saveInfo = async (e) => {
    e.preventDefault();
    if (infoBusy) return;
    const errs = validateProfileInfo(info, me.role);
    setInfoErr(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning('Periksa kembali informasi akun yang belum valid.');
      return;
    }

    setInfoBusy(true);
    try {
      const r = await api.updateProfile({
        full_name: info.full_name.trim(),
        email: me.role !== 'student' ? info.email.trim() : '',
      });
      toast.success(r.message || 'Profil berhasil disimpan.');
      refresh();
      onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setInfoBusy(false);
    }
  };

  // Validasi dan kirim permintaan ganti kata sandi ke server
  const savePassword = async (e) => {
    e.preventDefault();
    if (pwBusy) return;
    const errs = validatePasswordChange(pw);
    setPwErr(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning('Lengkapi kolom penggantian kata sandi dengan benar.');
      return;
    }

    setPwBusy(true);
    try {
      const r = await api.updateProfile({
        full_name: me.full_name,
        email: me.email || '',
        current_password: pw.current_password,
        new_password: pw.new_password,
      });
      // Kosongkan kolom kata sandi setelah berhasil diperbarui
      setPw({ current_password: '', new_password: '', confirm_password: '' });
      setPwErr({});
      toast.success(r.message || 'Kata sandi berhasil diperbarui.');
    } catch (err) {
      // Tampilkan error tepat di kolom kata sandi lama jika ditolak server
      if (err.message.toLowerCase().includes('lama')) {
        setPwErr({ current_password: err.message });
      }
      toast.error(err.message);
    } finally {
      setPwBusy(false);
    }
  };

  // Teks lencana peran & identitas singkat sesuai role akun
  const roleText = me.role === 'student'
    ? `Siswa • Kelas ${me.grade} SD`
    : me.role === 'teacher'
      ? `Guru • NIP ${me.username}`
      : ROLE_LABELS[me.role];

  return (
    <>
      {/* Kartu identitas pengguna beserta statistik ringkas khusus siswa */}
      <section className="profile-hero">
        <div className="profile-identity">
          <UserAvatar size={88} src={me.avatar_url} name={me.full_name} className="profile-avatar-ring" />
          <div className="profile-meta">
            <span className="pill">{roleText}</span>
            <h2>{me.full_name}</h2>
            <p className="muted">
              Username: <b>{me.username}</b>
              {me.created_at && ` • Bergabung ${fmtDate(me.created_at)}`}
            </p>
          </div>
        </div>

        {me.role === 'student' && (
          <div className="profile-mini-stats">
            <div className="stat yellow"><b>⭐ {me.total_stars}</b><span>Bintang</span></div>
            <div className="stat pink"><b>{me.total_points}</b><span>Poin</span></div>
            <div className="stat mint"><b>{me.streak_days} hari</b><span>Streak</span></div>
          </div>
        )}
      </section>

      {/* Grid dua kolom: Form Informasi Akun dan Form Ganti Kata Sandi */}
      <div className="profile-grid">
        {/* Form pembaruan nama lengkap & email */}
        <form className="panel profile-card" onSubmit={saveInfo} noValidate>
          <div className="card-head">
            <h3>Informasi Akun</h3>
            <p className="muted">Perbarui nama dan detail akun yang ditampilkan di Monsakun.</p>
          </div>

          <label>
            Nama lengkap
            <input
              className={infoErr.full_name ? 'input-invalid' : ''}
              value={info.full_name}
              onChange={setInfoField('full_name')}
              placeholder="Masukkan nama lengkap"
              aria-invalid={!!infoErr.full_name}
            />
            <FieldError message={infoErr.full_name} />
          </label>

          <label>
            Username {me.role === 'teacher' && '(NIP)'}
            <input value={me.username} disabled />
          </label>

          {me.role !== 'student' ? (
            <label>
              Email
              <input
                type="email"
                className={infoErr.email ? 'input-invalid' : ''}
                value={info.email}
                onChange={setInfoField('email')}
                placeholder="nama@sekolah.sch.id"
                aria-invalid={!!infoErr.email}
              />
              <FieldError message={infoErr.email} />
            </label>
          ) : (
            <label>
              Kelas
              <input value={`Kelas ${me.grade} SD`} disabled />
            </label>
          )}

          <div className="profile-card-foot">
            <button className="btn primary" disabled={infoBusy}>
              {infoBusy ? 'Menyimpan…' : 'Simpan Informasi'}
            </button>
          </div>
        </form>

        {/* Form penggantian kata sandi dengan tombol lihat/sembunyi tiap kolom */}
        <form className="panel profile-card" onSubmit={savePassword} noValidate>
          <div className="card-head">
            <h3>Keamanan &amp; Kata Sandi</h3>
            <p className="muted">Ganti kata sandi secara berkala agar akunmu tetap aman.</p>
          </div>

          <label>
            Kata sandi lama
            <div className="with-btn">
              <input
                type={showPw.cur ? 'text' : 'password'}
                className={pwErr.current_password ? 'input-invalid' : ''}
                value={pw.current_password}
                onChange={setPwField('current_password')}
                placeholder="Masukkan kata sandi saat ini"
                autoComplete="current-password"
                aria-invalid={!!pwErr.current_password}
              />
              <button type="button" className="link" onClick={() => setShowPw((s) => ({ ...s, cur: !s.cur }))}>
                {showPw.cur ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
            <FieldError message={pwErr.current_password} />
          </label>

          <label>
            Kata sandi baru
            <div className="with-btn">
              <input
                type={showPw.next ? 'text' : 'password'}
                className={pwErr.new_password ? 'input-invalid' : ''}
                value={pw.new_password}
                onChange={setPwField('new_password')}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                aria-invalid={!!pwErr.new_password}
              />
              <button type="button" className="link" onClick={() => setShowPw((s) => ({ ...s, next: !s.next }))}>
                {showPw.next ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
            <FieldError message={pwErr.new_password} />
          </label>

          <label>
            Konfirmasi kata sandi baru
            <div className="with-btn">
              <input
                type={showPw.conf ? 'text' : 'password'}
                className={pwErr.confirm_password ? 'input-invalid' : ''}
                value={pw.confirm_password}
                onChange={setPwField('confirm_password')}
                placeholder="Ulangi kata sandi baru"
                autoComplete="new-password"
                aria-invalid={!!pwErr.confirm_password}
              />
              <button type="button" className="link" onClick={() => setShowPw((s) => ({ ...s, conf: !s.conf }))}>
                {showPw.conf ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
            <FieldError message={pwErr.confirm_password} />
          </label>

          <div className="profile-card-foot">
            <button className="btn primary" disabled={pwBusy}>
              {pwBusy ? 'Memperbarui…' : 'Perbarui Kata Sandi'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// Halaman pembungkus Profil: muat data user aktif lalu teruskan ke ProfileContent
export default function Profile() {
  const state = useFetch(api.me);
  return (
    <div className="page profile-page">
      <div className="page-head">
        <h1>Profil Saya</h1>
        <p className="muted">Kelola informasi pribadi dan keamanan akun Monsakun milikmu.</p>
      </div>
      <Async state={state}>
        {/* Gunakan key komposit agar state form ikut segar saat data profil berubah */}
        {(me) => <ProfileContent key={me.id + me.full_name + (me.email || '')} me={me} onUpdated={state.reload} />}
      </Async>
    </div>
  );
}
