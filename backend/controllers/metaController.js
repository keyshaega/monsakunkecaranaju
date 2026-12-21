// Data referensi: kategori & level (dipakai form soal dan dikelola admin)
const db = require('../config/db');

// GET /categories - daftar semua kategori soal beserta jumlah soal yang memakainya
exports.categories = async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.id, c.name, COUNT(q.id) AS question_count FROM categories c
     LEFT JOIN questions q ON q.category_id = c.id GROUP BY c.id, c.name ORDER BY c.name`);
  res.json(rows);
};

// POST /admin/categories - tambah kategori soal baru dengan validasi panjang & duplikasi
exports.createCategory = async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Nama kategori wajib diisi.' });
  if (name.length < 2 || name.length > 80) return res.status(400).json({ message: 'Nama kategori harus 2–80 karakter.' });
  const [dup] = await db.query('SELECT id FROM categories WHERE name = ?', [name]);
  if (dup.length) return res.status(409).json({ message: 'Kategori sudah ada.' });
  const [r] = await db.query('INSERT INTO categories (name) VALUES (?)', [name]);
  res.status(201).json({ id: r.insertId, message: 'Kategori berhasil ditambahkan.' });
};

// PUT /admin/categories/:id - ubah nama kategori yang sudah ada
exports.updateCategory = async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Nama kategori wajib diisi.' });
  if (name.length < 2 || name.length > 80) return res.status(400).json({ message: 'Nama kategori harus 2–80 karakter.' });
  const [dup] = await db.query('SELECT id FROM categories WHERE name = ? AND id <> ?', [name, req.params.id]);
  if (dup.length) return res.status(409).json({ message: 'Nama kategori sudah dipakai.' });
  const [r] = await db.query('UPDATE categories SET name = ? WHERE id = ?', [name, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
  res.json({ message: 'Kategori diperbarui.' });
};

// DELETE /admin/categories/:id - hapus kategori (ditolak jika masih dipakai oleh soal)
exports.deleteCategory = async (req, res) => {
  const [[used]] = await db.query('SELECT COUNT(*) AS n FROM questions WHERE category_id = ?', [req.params.id]);
  if (used.n) return res.status(409).json({ message: `Kategori masih dipakai ${used.n} soal.` });
  const [r] = await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
  res.json({ message: 'Kategori dihapus.' });
};

// GET /levels - ambil konfigurasi semua level beserta matriks jumlah soal terbit per kelas & level
exports.levels = async (req, res) => {
  const [levels] = await db.query('SELECT * FROM levels ORDER BY id');
  const [matrix] = await db.query(
    "SELECT grade, level_id, COUNT(*) AS total FROM questions WHERE status = 'published' GROUP BY grade, level_id");
  res.json({ levels, matrix });
};

// PUT /admin/levels/:id - ubah nama, tema, dan syarat nilai minimal buka level berikutnya
exports.updateLevel = async (req, res) => {
  const { name, theme, unlock_min_score } = req.body;
  const min = Number(unlock_min_score);
  if (!String(name || '').trim() || !String(theme || '').trim()) return res.status(400).json({ message: 'Nama dan tema wajib diisi.' });
  if (!Number.isInteger(min) || min < 0 || min > 100) return res.status(400).json({ message: 'Syarat nilai harus 0-100.' });
  await db.query('UPDATE levels SET name = ?, theme = ?, unlock_min_score = ? WHERE id = ?',
    [name.trim(), theme.trim(), min, req.params.id]);
  res.json({ message: 'Level diperbarui.' });
};
