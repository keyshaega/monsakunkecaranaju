// Klien HTTP terpusat untuk semua request ke backend (token JWT otomatis disertakan di header).
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Fungsi inti pemanggil API: menyusun query string, menyisipkan Bearer token, dan menstandarkan error
async function request(path, { method = 'GET', body, query } = {}) {
  const token = localStorage.getItem('token');
  // Ubah objek query menjadi query string sambil membuang nilai kosong/null
  const qs = query
    ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null)).toString()
    : '';
  let res;
  try {
    res = await fetch(BASE + path + qs, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Tangani kegagalan jaringan / server tidak aktif
    throw Object.assign(new Error('Koneksi ke server bermasalah. Pastikan server berjalan dan coba lagi.'), { status: 0, data: {} });
  }
  const data = await res.json().catch(() => ({}));
  // Lempar Error dengan status & payload respons jika HTTP tidak 2xx
  if (!res.ok) throw Object.assign(new Error(data.message || 'Terjadi kesalahan saat memproses permintaan.'), { status: res.status, data });
  return data;
}

// Helper singkat untuk method POST, PUT, dan DELETE
const post = (path, body) => request(path, { method: 'POST', body });
const put = (path, body) => request(path, { method: 'PUT', body });
const del = (path) => request(path, { method: 'DELETE' });

// Kumpulan method API yang dikelompokkan berdasarkan fitur/role
export const api = {
  // Autentikasi & profil
  login: (b) => post('/auth/login', b),
  registerStudent: (b) => post('/auth/register/student', b),
  registerTeacher: (b) => post('/auth/register/teacher', b),
  me: () => request('/auth/me'),
  updateProfile: (b) => put('/auth/profile', b),

  // Pembelajaran siswa
  dashboard: () => request('/learning/dashboard'),
  levels: () => request('/learning/levels'),
  questions: (level) => request('/learning/questions', { query: { level } }),
  question: (id) => request(`/learning/questions/${id}`),
  start: (question_id) => post('/learning/start', { question_id }),
  checkStage: (b) => post('/learning/check-stage', b),
  hint: (b) => post('/learning/hint', b),
  submit: (b) => post('/learning/submit', b),
  history: () => request('/learning/history'),
  historyDetail: (id) => request(`/learning/history/${id}`),
  progress: () => request('/learning/progress'),
  rewards: () => request('/learning/rewards'),

  // Bank soal & data referensi (guru/admin)
  listQuestions: (query) => request('/questions', { query }),
  getQuestion: (id) => request(`/questions/${id}`),
  createQuestion: (b) => post('/questions', b),
  updateQuestion: (id, b) => put(`/questions/${id}`, b),
  deleteQuestion: (id) => del(`/questions/${id}`),
  categories: () => request('/categories'),
  levelInfo: () => request('/levels'),

  // Laporan & dashboard guru
  teacherDashboard: () => request('/teacher/dashboard'),
  students: () => request('/reports/students'),
  results: (query) => request('/reports/results', { query }),
  resultDetail: (id) => request(`/reports/results/${id}`),
  summary: () => request('/reports/summary'),

  // Administrasi (khusus admin)
  adminDashboard: () => request('/admin/dashboard'),
  users: (query) => request('/admin/users', { query }),
  user: (id) => request(`/admin/users/${id}`),
  updateUser: (id, b) => put(`/admin/users/${id}`, b),
  deleteUser: (id) => del(`/admin/users/${id}`),
  teachers: (status) => request('/admin/teachers', { query: { status } }),
  approveTeacher: (id) => put(`/admin/teachers/${id}/approve`),
  rejectTeacher: (id) => put(`/admin/teachers/${id}/reject`),
  logs: () => request('/admin/logs'),
  classes: () => request('/admin/classes'),
  createCategory: (name) => post('/admin/categories', { name }),
  updateCategory: (id, name) => put(`/admin/categories/${id}`, { name }),
  deleteCategory: (id) => del(`/admin/categories/${id}`),
  updateLevel: (id, b) => put(`/admin/levels/${id}`, b),
};
