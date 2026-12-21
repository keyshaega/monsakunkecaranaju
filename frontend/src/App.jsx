// Peta seluruh halaman aplikasi dan penjaga akses (route guard) berdasarkan role
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext.jsx';

import { Loading } from './components/ui.jsx';
import AuthPage from './pages/auth/AuthPage.jsx';
import { Forbidden, NotFound, PendingTeacher, RejectedTeacher } from './pages/auth/StatusPages.jsx';
import AppLayout from './layouts/AppLayout.jsx';

import Dashboard from './pages/student/Dashboard.jsx';
import LevelSelect from './pages/student/LevelSelect.jsx';
import Play from './pages/student/Play.jsx';
import Progress from './pages/student/Progress.jsx';
import Rewards from './pages/student/Rewards.jsx';
import History from './pages/student/History.jsx';
import ResultDetail from './pages/shared/ResultDetail.jsx';
import Profile from './pages/shared/Profile.jsx';

import QuestionList from './pages/shared/QuestionList.jsx';
import QuestionForm from './pages/shared/QuestionForm.jsx';
import QuestionDetail from './pages/shared/QuestionDetail.jsx';
import Results from './pages/shared/Results.jsx';
import Students from './pages/shared/Students.jsx';

import TeacherDashboard from './pages/teacher/TeacherDashboard.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import Users from './pages/admin/Users.jsx';
import UserDetail from './pages/admin/UserDetail.jsx';
import Teachers from './pages/admin/Teachers.jsx';
import Categories from './pages/admin/Categories.jsx';
import Levels from './pages/admin/Levels.jsx';
import Reports from './pages/admin/Reports.jsx';
import Logs from './pages/admin/Logs.jsx';
import Classes from './pages/admin/Classes.jsx';

// Alamat beranda default untuk masing-masing role
const HOME = { student: '/siswa', teacher: '/guru', admin: '/admin' };

// Pelindung rute: belum login diarahkan ke /login, salah role diarahkan ke /akses-ditolak
function Protected({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen"><Loading text="Menyiapkan Monsakun…" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/akses-ditolak" replace />;
  return children;
}

// Kumpulan rute bersama untuk guru dan admin (bank soal, hasil pengerjaan, dan profil)
const staffRoutes = (
  <>
    <Route path="soal" element={<QuestionList />} />
    <Route path="soal/baru" element={<QuestionForm />} />
    <Route path="soal/:id" element={<QuestionDetail />} />
    <Route path="soal/:id/edit" element={<QuestionForm />} />
    <Route path="hasil" element={<Results />} />
    <Route path="hasil/:id" element={<ResultDetail />} />
    <Route path="profil" element={<Profile />} />
  </>
);

// Komponen root router aplikasi
export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      {/* Rute publik: autentikasi & halaman status */}
      <Route path="/login" element={<AuthPage />} />
      <Route path="/daftar" element={<AuthPage />} />
      <Route path="/menunggu-verifikasi" element={<PendingTeacher />} />
      <Route path="/ditolak" element={<RejectedTeacher />} />
      <Route path="/akses-ditolak" element={<Forbidden />} />

      {/* Rute khusus siswa */}
      <Route path="/siswa" element={<Protected role="student"><AppLayout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="bank-soal" element={<LevelSelect />} />
        <Route path="latihan/:id" element={<Play />} />
        <Route path="progres" element={<Progress />} />
        <Route path="riwayat" element={<History />} />
        <Route path="hasil/:id" element={<ResultDetail />} />
        <Route path="reward" element={<Rewards />} />
        <Route path="profil" element={<Profile />} />
      </Route>

      {/* Rute khusus guru */}
      <Route path="/guru" element={<Protected role="teacher"><AppLayout /></Protected>}>
        <Route index element={<TeacherDashboard />} />
        <Route path="kategori" element={<Categories />} />
        <Route path="siswa" element={<Students />} />
        {staffRoutes}
      </Route>

      {/* Rute khusus admin */}
      <Route path="/admin" element={<Protected role="admin"><AppLayout /></Protected>}>
        <Route index element={<AdminDashboard />} />
        <Route path="pengguna" element={<Users />} />
        <Route path="pengguna/:id" element={<UserDetail />} />
        <Route path="verifikasi" element={<Teachers />} />
        <Route path="kategori" element={<Categories />} />
        <Route path="kelas" element={<Classes />} />
        <Route path="level" element={<Levels />} />
        <Route path="laporan" element={<Reports />} />
        <Route path="log" element={<Logs />} />
        {staffRoutes}
      </Route>

      {/* Redirect halaman root sesuai status login & fallback 404 */}
      <Route path="/" element={<Navigate to={user ? HOME[user.role] : '/login'} replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
