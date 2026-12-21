// Halaman autentikasi terpadu (Form Login/Register di kiri, Maskot & Branding di kanan,
// dipisahkan gelombang asimetris organik). Input terjaga saat ganti mode Login <-> Register.
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Mascot from '../../assets/Mascot.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { api } from '../../services/api.js';
import { FieldError } from '../../components/ui.jsx';
import { validateLogin, validateRegister } from '../../utils/validate.js';

// Rute dashboard tujuan berdasarkan role setelah login berhasil
const HOME = { student: '/siswa', teacher: '/guru', admin: '/admin' };
// Nilai awal form pendaftaran (dipakai saat pertama kali buka dan saat reset)
const INITIAL_REG = {
  full_name: '',
  username: '',
  nip: '',
  email: '',
  grade: '1',
  password: '',
  confirm_password: '',
};

export default function AuthPage({ defaultView }) {
  const { login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const location = useLocation();

  // Tentukan tampilan awal ('login' atau 'register') dari prop atau path URL
  const resolveView = () => {
    if (defaultView) return defaultView;
    return location.pathname === '/daftar' ? 'register' : 'login';
  };

  // Mode aktif (login/register) dan pesan info sukses setelah daftar siswa
  const [view, setView] = useState(resolveView);
  const [notice, setNotice] = useState('');

  // State form login (tetap terjaga saat ganti mode)
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginFieldErr, setLoginFieldErr] = useState({});
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // State form register (tetap terjaga saat ganti mode)
  const [roleMode, setRoleMode] = useState('student');
  const [regForm, setRegForm] = useState(INITIAL_REG);
  const [regFieldErr, setRegFieldErr] = useState({});
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regError, setRegError] = useState('');
  const [regBusy, setRegBusy] = useState(false);

  // Sinkronkan mode tampilan jika user berpindah rute antara /login dan /daftar
  useEffect(() => {
    if (location.pathname === '/daftar') setView('register');
    else if (location.pathname === '/login') setView('login');
  }, [location.pathname]);

  // Ganti mode Login <-> Register sambil bersihkan error dan perbarui URL secara halus
  const switchView = (nextView) => {
    setLoginError('');
    setRegError('');
    setLoginFieldErr({});
    setRegFieldErr({});
    if (nextView === 'register') setNotice('');
    setView(nextView);
    const targetPath = nextView === 'register' ? '/daftar' : '/login';
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  };

  // Handler perubahan input form login (sekaligus hapus error field terkait)
  const setLoginField = (k) => (e) => {
    setLoginForm((prev) => ({ ...prev, [k]: e.target.value }));
    if (loginFieldErr[k]) setLoginFieldErr((prev) => ({ ...prev, [k]: '' }));
    if (loginError) setLoginError('');
  };

  // Handler perubahan input form pendaftaran (sekaligus hapus error field terkait)
  const setReg = (k) => (e) => {
    setRegForm((prev) => ({ ...prev, [k]: e.target.value }));
    if (regFieldErr[k]) setRegFieldErr((prev) => ({ ...prev, [k]: '' }));
    if (regError) setRegError('');
  };

  // Submit login: validasi input, autentikasi ke server, lalu arahkan sesuai role/status akun
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (loginBusy) return;
    const errs = validateLogin(loginForm);
    setLoginFieldErr(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning('Mohon lengkapi username dan kata sandi terlebih dahulu.');
      return;
    }

    setLoginError('');
    setNotice('');
    setLoginBusy(true);
    try {
      const me = await login(loginForm.username.trim(), loginForm.password);
      toast.success(`Selamat datang kembali, ${me.full_name}!`);
      nav(HOME[me.role]);
    } catch (err) {
      // Arahkan guru yang belum diverifikasi atau ditolak ke halaman status masing-masing
      if (err.data?.status === 'pending') {
        toast.warning('Akun gurumu masih menunggu verifikasi admin.');
        return nav('/menunggu-verifikasi');
      }
      if (err.data?.status === 'rejected') {
        toast.error('Pendaftaran gurumu belum disetujui admin.');
        return nav('/ditolak');
      }
      setLoginError(err.message);
      toast.error(err.message);
    } finally {
      setLoginBusy(false);
    }
  };

  // Submit pendaftaran: validasi sesuai role (siswa/guru), kirim ke API, lalu arahkan ke langkah berikut
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (regBusy) return;
    const errs = validateRegister(regForm, roleMode);
    setRegFieldErr(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning('Periksa kembali kolom pendaftaran yang masih belum valid.');
      return;
    }

    setRegError('');
    setRegBusy(true);
    try {
      if (roleMode === 'student') {
        // Daftar akun siswa, lalu isi otomatis username di form login agar langsung bisa masuk
        await api.registerStudent({
          ...regForm,
          full_name: regForm.full_name.trim(),
          username: regForm.username.trim(),
          grade: Number(regForm.grade),
        });
        const createdUsername = regForm.username.trim();
        setRegForm(INITIAL_REG);
        setLoginForm({ username: createdUsername, password: '' });
        setNotice('Akun siswa berhasil dibuat! Silakan masuk menggunakan username dan kata sandimu.');
        toast.success('Registrasi siswa berhasil! Yuk login untuk mulai belajar.');
        switchView('login');
      } else {
        // Daftar akun guru dan arahkan ke halaman tunggu verifikasi admin
        await api.registerTeacher({
          ...regForm,
          full_name: regForm.full_name.trim(),
          nip: regForm.nip.trim(),
          email: regForm.email.trim(),
        });
        toast.success('Pendaftaran guru terkirim! Menunggu verifikasi admin.');
        nav('/menunggu-verifikasi');
      }
    } catch (err) {
      setRegError(err.message);
      toast.error(err.message);
    } finally {
      setRegBusy(false);
    }
  };

  // Penanda apakah tampilan aktif saat ini adalah form pendaftaran
  const isRegister = view === 'register';

  return (
    <div className="auth-shell">
      <div className="auth-bg-orbs" aria-hidden="true">
        <span className="auth-orb orb-pink" />
        <span className="auth-orb orb-mint" />
        <span className="auth-orb orb-yellow" />
        <span className="auth-orb orb-purple" />
        <span className="auth-orb orb-mint-sm" />
      </div>
      <div className="auth-split-card">
        {/* KIRI: Area Form Login / Register (pastel pink bergelombang asimetris di tepi kanan) */}
        <section className="auth-form-pane" aria-live="polite">
          {!isRegister ? (
            /* Form Masuk (Login) */
            <form key="login-form" className="auth-pane-inner is-login auth-switch-anim" onSubmit={handleLoginSubmit} noValidate>
              <div className="auth-pane-head">
                <span className="eyebrow">SELAMAT DATANG DI MONSAKUN</span>
                <h2>Masuk ke Akunmu</h2>
                <p className="muted">Petualangan matematika seru menantimu hari ini!</p>
              </div>

              {notice && <div className="alert ok" role="status">{notice}</div>}

              <div className="auth-fields">
                <label>
                  Username
                  <input
                    className={'auth-input' + (loginFieldErr.username ? ' input-invalid' : '')}
                    value={loginForm.username}
                    onChange={setLoginField('username')}
                    placeholder="Masukkan username (guru: NIP)"
                    autoComplete="username"
                    aria-invalid={!!loginFieldErr.username}
                  />
                  <FieldError message={loginFieldErr.username} />
                </label>

                <label>
                  Kata sandi
                  <div className="with-btn">
                    <input
                      type={showLoginPw ? 'text' : 'password'}
                      className={'auth-input' + (loginFieldErr.password ? ' input-invalid' : '')}
                      value={loginForm.password}
                      onChange={setLoginField('password')}
                      placeholder="Masukkan kata sandi"
                      autoComplete="current-password"
                      aria-invalid={!!loginFieldErr.password}
                    />
                    <button type="button" className="link" onClick={() => setShowLoginPw((v) => !v)}>
                      {showLoginPw ? 'Sembunyi' : 'Lihat'}
                    </button>
                  </div>
                  <FieldError message={loginFieldErr.password} />
                </label>
              </div>

              {loginError && <div className="alert error" role="alert">{loginError}</div>}

              <button className="btn primary pill-btn block mt-sm" disabled={loginBusy}>
                {loginBusy ? 'Memeriksa…' : 'Masuk & Mulai Belajar →'}
              </button>

              <p className="muted center auth-switch-note">
                Belum punya akun?{' '}
                <button type="button" className="auth-switch-btn" onClick={() => switchView('register')}>
                  Daftar sekarang
                </button>
              </p>
            </form>
          ) : (
            /* Form Daftar (Register) dengan pilihan tab Siswa atau Guru */
            <form key="register-form" className="auth-pane-inner is-register auth-switch-anim" onSubmit={handleRegisterSubmit} noValidate>
              <div className="auth-reg-head">
                <span className="eyebrow">BERGABUNG DENGAN MONSAKUN</span>
                <h2>Buat Akun Monsakun</h2>
                <div className="tabs auth-tabs" role="tablist" aria-label="Pilih jenis akun">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roleMode === 'student'}
                    className={roleMode === 'student' ? 'on' : ''}
                    onClick={() => { setRoleMode('student'); setRegError(''); setRegFieldErr({}); }}
                  >
                    👧 Siswa
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roleMode === 'teacher'}
                    className={roleMode === 'teacher' ? 'on' : ''}
                    onClick={() => { setRoleMode('teacher'); setRegError(''); setRegFieldErr({}); }}
                  >
                    👩‍🏫 Guru
                  </button>
                </div>
              </div>

              <div className="auth-reg-body">
                <label>
                  Nama lengkap
                  <input
                    className={'auth-input' + (regFieldErr.full_name ? ' input-invalid' : '')}
                    value={regForm.full_name}
                    onChange={setReg('full_name')}
                    placeholder="Masukkan nama lengkap"
                    autoComplete="name"
                    aria-invalid={!!regFieldErr.full_name}
                  />
                  <FieldError message={regFieldErr.full_name} />
                </label>

                {roleMode === 'student' ? (
                  <div className="auth-field-row">
                    <label>
                      Username
                      <input
                        className={'auth-input' + (regFieldErr.username ? ' input-invalid' : '')}
                        value={regForm.username}
                        onChange={setReg('username')}
                        placeholder="Min. 3 huruf"
                        autoComplete="username"
                        aria-invalid={!!regFieldErr.username}
                      />
                      <FieldError message={regFieldErr.username} />
                    </label>
                    <label>
                      Kelas
                      <select
                        className={'auth-input' + (regFieldErr.grade ? ' input-invalid' : '')}
                        value={regForm.grade}
                        onChange={setReg('grade')}
                      >
                        <option value="1">Kelas 1 SD</option>
                        <option value="2">Kelas 2 SD</option>
                        <option value="3">Kelas 3 SD</option>
                      </select>
                      <FieldError message={regFieldErr.grade} />
                    </label>
                  </div>
                ) : (
                  <>
                    <div className="auth-field-row">
                      <label>
                        NIP (username)
                        <input
                          className={'auth-input' + (regFieldErr.nip ? ' input-invalid' : '')}
                          value={regForm.nip}
                          onChange={setReg('nip')}
                          inputMode="numeric"
                          placeholder="8–20 digit angka"
                          aria-invalid={!!regFieldErr.nip}
                        />
                        <FieldError message={regFieldErr.nip} />
                      </label>
                      <label>
                        Email
                        <input
                          type="email"
                          className={'auth-input' + (regFieldErr.email ? ' input-invalid' : '')}
                          value={regForm.email}
                          onChange={setReg('email')}
                          placeholder="nama@sekolah.sch.id"
                          autoComplete="email"
                          aria-invalid={!!regFieldErr.email}
                        />
                        <FieldError message={regFieldErr.email} />
                      </label>
                    </div>
                    <div className="auth-info-note">
                      ℹ️ Akun guru akan diverifikasi admin sebelum dapat digunakan.
                    </div>
                  </>
                )}

                <div className="auth-field-row">
                  <label>
                    Kata sandi
                    <div className="with-btn">
                      <input
                        type={showRegPw ? 'text' : 'password'}
                        className={'auth-input' + (regFieldErr.password ? ' input-invalid' : '')}
                        value={regForm.password}
                        onChange={setReg('password')}
                        placeholder="Min. 6 karakter"
                        autoComplete="new-password"
                        aria-invalid={!!regFieldErr.password}
                      />
                      <button type="button" className="link" onClick={() => setShowRegPw((v) => !v)}>
                        {showRegPw ? 'Sembunyi' : 'Lihat'}
                      </button>
                    </div>
                    <FieldError message={regFieldErr.password} />
                  </label>

                  <label>
                    Konfirmasi sandi
                    <div className="with-btn">
                      <input
                        type={showRegConfirm ? 'text' : 'password'}
                        className={'auth-input' + (regFieldErr.confirm_password ? ' input-invalid' : '')}
                        value={regForm.confirm_password}
                        onChange={setReg('confirm_password')}
                        placeholder="Ulangi sandi"
                        autoComplete="new-password"
                        aria-invalid={!!regFieldErr.confirm_password}
                      />
                      <button type="button" className="link" onClick={() => setShowRegConfirm((v) => !v)}>
                        {showRegConfirm ? 'Sembunyi' : 'Lihat'}
                      </button>
                    </div>
                    <FieldError message={regFieldErr.confirm_password} />
                  </label>
                </div>

                {regError && <div className="alert error" role="alert">{regError}</div>}
              </div>

              <div className="auth-reg-foot">
                <button className="btn primary pill-btn block" disabled={regBusy}>
                  {regBusy ? 'Mengirim…' : 'Daftar Sekarang'}
                </button>
                <p className="muted center auth-switch-note no-mt">
                  Sudah punya akun?{' '}
                  <button type="button" className="auth-switch-btn" onClick={() => switchView('login')}>
                    Login
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* Gelombang organik asimetris menyatu mulus antara panel pink kiri & area putih kanan */}
          <svg
            className="auth-wave-divider"
            viewBox="0 0 140 600"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M58,0 C134,92 26,186 106,296 C148,354 34,458 110,550 C124,568 122,586 114,600 L140,600 L140,0 Z"
              fill="#FFFFFF"
            />
          </svg>
        </section>

        {/* KANAN: Area Visual & Maskot Tiga Musang */}
        <aside className="auth-visual">
          <div className="auth-visual-top">
            <span className="pill">TEMAN BELAJAR ANAK CERDAS</span>
            <span className="auth-brand">
              <Mascot size={30} alt="" className="brand-icon" />
              <span>MONSAKUN</span>
            </span>
          </div>

          <div className="auth-visual-center">
            <div className="auth-blob-stage">
              <div className="auth-blob-back" aria-hidden="true" />
              <div className="auth-blob-front" aria-hidden="true" />
              <Mascot size={208} className="mascot-float auth-main-mascot" />
            </div>

            <div className="auth-visual-copy">
              <h1>
                Belajar jadi seru,
                <br />
                <em>percaya diri bertumbuh.</em>
              </h1>
              <p>
                Latihan soal matematika interaktif untuk anak SD kelas 1–3. Kumpulkan bintang di setiap petualangan belajar!
              </p>
            </div>
          </div>

          <div className="auth-visual-foot">
            <span className="hero-badge">✓ Kelas 1–3 SD</span>
            <span className="hero-badge">★ Belajar sambil bermain</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
