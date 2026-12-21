// CRUD bank soal untuk guru & admin.
// Aturan akses: admin bebas mengelola semua soal, guru hanya boleh ubah/hapus soal buatannya sendiri.
const db = require('../config/db');
const { loadFull, saveChildren } = require('../models/questionModel');
const { validateQuestion } = require('../services/questionValidator');

// Cek hak ubah/hapus: admin atau pembuat soal itu sendiri
const canEdit = (user, q) => user.role === 'admin' || q.created_by === user.id;

// Helper mencatat aktivitas CRUD soal ke activity_logs
const log = (userId, action, detail) =>
  db.query('INSERT INTO activity_logs (user_id, action, detail) VALUES (?,?,?)', [userId, action, detail]);

// GET /questions - daftar bank soal dengan filter level, kelas, kategori, status, judul, atau milik sendiri
exports.list = async (req, res) => {
  const { level, grade, category_id, status, search, mine } = req.query;
  // Susun filter WHERE secara dinamis sesuai parameter query
  const where = ['1=1'];
  const p = [];
  if (level) { where.push('q.level_id = ?'); p.push(Number(level)); }
  if (grade) { where.push('q.grade = ?'); p.push(Number(grade)); }
  if (category_id) { where.push('q.category_id = ?'); p.push(Number(category_id)); }
  if (status) { where.push('q.status = ?'); p.push(status); }
  if (search) { where.push('q.title LIKE ?'); p.push(`%${search}%`); }
  if (mine === '1') { where.push('q.created_by = ?'); p.push(req.user.id); }

  const [rows] = await db.query(
    `SELECT q.id, q.title, q.grade, q.level_id, q.difficulty, q.status, q.created_by, q.created_at, q.updated_at,
            c.name AS category, u.full_name AS creator
     FROM questions q JOIN categories c ON c.id = q.category_id JOIN users u ON u.id = q.created_by
     WHERE ${where.join(' AND ')} ORDER BY q.updated_at DESC`, p);
  // Sertakan flag can_edit agar UI tahu tombol edit/hapus boleh ditampilkan
  res.json(rows.map((q) => ({ ...q, can_edit: canEdit(req.user, q) })));
};

// GET /questions/:id - ambil detail lengkap satu soal beserta kartu & opsinya
exports.detail = async (req, res) => {
  const q = await loadFull(db, req.params.id);
  if (!q) return res.status(404).json({ message: 'Soal tidak ditemukan.' });
  res.json({ ...q, can_edit: canEdit(req.user, q) });
};

// POST /questions - validasi dan simpan soal baru beserta kartu & opsi dalam transaksi
exports.create = async (req, res) => {
  const err = validateQuestion(req.body);
  if (err) return res.status(400).json({ message: err });
  const b = req.body;

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.query(
      `INSERT INTO questions (title, story, equation, grade, level_id, category_id, difficulty, explanation, config, status, created_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [b.title.trim(), b.story.trim(), b.equation?.trim() || null, Number(b.grade), Number(b.level_id),
        Number(b.category_id), b.difficulty, b.explanation?.trim() || null, JSON.stringify(b.config || {}),
        b.status, req.user.id]);
    // Simpan kartu kalimat/langkah dan pilihan opsi terkait soal
    await saveChildren(conn, r.insertId, b.cards, b.options);
    await conn.commit();
    await log(req.user.id, 'create_question', b.title.trim());
    res.status(201).json({ id: r.insertId, message: 'Soal berhasil dibuat.' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

// PUT /questions/:id - perbarui soal yang ada (cek kepemilikan terlebih dahulu)
exports.update = async (req, res) => {
  const existing = await loadFull(db, req.params.id);
  if (!existing) return res.status(404).json({ message: 'Soal tidak ditemukan.' });
  if (!canEdit(req.user, existing)) return res.status(403).json({ message: 'Kamu hanya boleh mengubah soal buatanmu sendiri.' });

  const err = validateQuestion(req.body);
  if (err) return res.status(400).json({ message: err });
  const b = req.body;

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE questions SET title=?, story=?, equation=?, grade=?, level_id=?, category_id=?, difficulty=?,
         explanation=?, config=?, status=? WHERE id=?`,
      [b.title.trim(), b.story.trim(), b.equation?.trim() || null, Number(b.grade), Number(b.level_id),
        Number(b.category_id), b.difficulty, b.explanation?.trim() || null, JSON.stringify(b.config || {}),
        b.status, existing.id]);
    // Ganti ulang data kartu & opsi anak sesuai input terbaru
    await saveChildren(conn, existing.id, b.cards, b.options);
    await conn.commit();
    await log(req.user.id, 'update_question', b.title.trim());
    res.json({ message: 'Soal berhasil diperbarui.' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

// DELETE /questions/:id - hapus soal (cek kepemilikan; relasi anak ikut terhapus lewat cascade)
exports.remove = async (req, res) => {
  const q = await loadFull(db, req.params.id);
  if (!q) return res.status(404).json({ message: 'Soal tidak ditemukan.' });
  if (!canEdit(req.user, q)) return res.status(403).json({ message: 'Kamu hanya boleh menghapus soal buatanmu sendiri.' });
  await db.query('DELETE FROM questions WHERE id = ?', [q.id]); // kartu, opsi, dan jawaban siswa ikut kehapus (cascade)
  await log(req.user.id, 'delete_question', q.title);
  res.json({ message: 'Soal dihapus.' });
};
