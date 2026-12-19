// Semua route API. Pola: authenticate -> requireRole -> controller.
const router = require('express').Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { wrapAll } = require('../utils/asyncHandler');

const auth = wrapAll(require('../controllers/authController'));
const learning = wrapAll(require('../controllers/learningController'));
const questions = wrapAll(require('../controllers/questionController'));
const reports = wrapAll(require('../controllers/reportController'));
const admin = wrapAll(require('../controllers/adminController'));
const meta = wrapAll(require('../controllers/metaController'));

const any = [authenticate];
const student = [authenticate, requireRole('student')];
const staff = [authenticate, requireRole('teacher', 'admin')];
const adminOnly = [authenticate, requireRole('admin')];

// --- Auth ---
router.post('/auth/register/student', auth.registerStudent);
router.post('/auth/register/teacher', auth.registerTeacher);
router.post('/auth/login', auth.login);
router.post('/auth/logout', ...any, auth.logout);
router.get('/auth/me', ...any, auth.me);
router.put('/auth/profile', ...any, auth.updateProfile);

// --- Siswa ---
router.get('/learning/dashboard', ...student, learning.dashboard);
router.get('/learning/levels', ...student, learning.levels);
router.get('/learning/questions', ...student, learning.questions);
router.get('/learning/questions/:id', ...student, learning.questionDetail);
router.post('/learning/start', ...student, learning.start);
router.post('/learning/check-stage', ...student, learning.checkStage);
router.post('/learning/hint', ...student, learning.hint);
router.post('/learning/submit', ...student, learning.submit);
router.get('/learning/history', ...student, learning.history);
router.get('/learning/history/:id', ...student, learning.historyDetail);
router.get('/learning/progress', ...student, learning.progress);
router.get('/learning/rewards', ...student, learning.rewards);

// --- Bank soal (guru & admin) ---
router.get('/questions', ...staff, questions.list);
router.get('/questions/:id', ...staff, questions.detail);
router.post('/questions', ...staff, questions.create);
router.put('/questions/:id', ...staff, questions.update);   // kepemilikan dicek di controller
router.delete('/questions/:id', ...staff, questions.remove);

// --- Referensi ---
router.get('/categories', ...any, meta.categories);
router.get('/levels', ...any, meta.levels);

// --- Laporan (guru: data sendiri, admin: semua) ---
router.get('/teacher/dashboard', authenticate, requireRole('teacher'), reports.teacherDashboard);
router.get('/reports/students', ...staff, reports.students);
router.get('/reports/results', ...staff, reports.results);
router.get('/reports/results/:id', ...staff, reports.resultDetail);
router.get('/reports/summary', ...adminOnly, reports.summary);

// --- Admin ---
router.get('/admin/dashboard', ...adminOnly, admin.dashboard);
router.get('/admin/users', ...adminOnly, admin.users);
router.get('/admin/users/:id', ...adminOnly, admin.userDetail);
router.put('/admin/users/:id', ...adminOnly, admin.updateUser);
router.delete('/admin/users/:id', ...adminOnly, admin.deleteUser);
router.get('/admin/teachers', ...adminOnly, admin.teachers);
router.get('/admin/teachers/pending', ...adminOnly, (req, res, next) => { req.query.status = 'pending'; admin.teachers(req, res, next); });
router.put('/admin/teachers/:id/approve', ...adminOnly, admin.approveTeacher);
router.put('/admin/teachers/:id/reject', ...adminOnly, admin.rejectTeacher);
router.get('/admin/logs', ...adminOnly, admin.logs);
router.get('/admin/classes', ...adminOnly, admin.classes);
router.post('/admin/categories', ...adminOnly, meta.createCategory);
router.put('/admin/categories/:id', ...adminOnly, meta.updateCategory);
router.delete('/admin/categories/:id', ...adminOnly, meta.deleteCategory);
router.put('/admin/levels/:id', ...adminOnly, meta.updateLevel);

module.exports = router;
