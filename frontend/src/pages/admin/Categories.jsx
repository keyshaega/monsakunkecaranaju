// Halaman Kategori Soal: tampilan rapi, proporsional, dengan kartu beraksen pastel.
// Admin: kelola penuh (tambah, ubah, hapus). Guru: tampilan daftar kategori (read-only).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, ConfirmModal, Empty, FieldError } from '../../components/ui.jsx';
import { validateCategoryName } from '../../utils/validate.js';

// Variasi warna kartu dan ikon default untuk tiap kategori
const TONES = ['pink', 'mint', 'yellow', 'purple'];
const CAT_ICONS = ['➕', '➖', '✖️', '➗', '🧩', '📐', '🔢', '⭐'];

// Komponen halaman manajemen dan daftar kategori soal
export default function Categories() {
  const { user } = useAuth();
  const toast = useToast();
  // Cek hak akses: hanya admin yang bisa tambah, ubah, dan hapus kategori
  const isAdmin = user.role === 'admin';
  const state = useFetch(api.categories);

  // State form tambah, pencarian, edit inline, konfirmasi hapus, dan status loading
  const [name, setName] = useState('');
  const [nameErr, setNameErr] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // Menyimpan { id, name } saat edit inline
  const [editErr, setEditErr] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  // Handler untuk membuat kategori baru
  const create = async (e) => {
    e.preventDefault();
    if (busy) return;
    // Validasi nama kategori sebelum kirim ke server
    const err = validateCategoryName(name);
    setNameErr(err);
    if (err) {
      toast.warning(err);
      return;
    }
    setBusy(true);
    try {
      await api.createCategory(name.trim());
      setName('');
      setNameErr('');
      toast.success('Kategori baru berhasil ditambahkan!');
      state.reload();
    } catch (errApi) {
      setNameErr(errApi.message);
      toast.error(errApi.message);
    } finally {
      setBusy(false);
    }
  };

  // Handler untuk menyimpan perubahan nama kategori yang sedang diedit
  const saveEdit = async () => {
    if (!editing || busy) return;
    const err = validateCategoryName(editing.name);
    setEditErr(err);
    if (err) {
      toast.warning(err);
      return;
    }
    setBusy(true);
    try {
      await api.updateCategory(editing.id, editing.name.trim());
      setEditing(null);
      setEditErr('');
      toast.success('Nama kategori berhasil diperbarui!');
      state.reload();
    } catch (errApi) {
      setEditErr(errApi.message);
      toast.error(errApi.message);
    } finally {
      setBusy(false);
    }
  };

  // Handler konfirmasi hapus kategori yang dipilih
  const confirmRemove = async () => {
    if (!toDelete || busy) return;
    setBusy(true);
    try {
      await api.deleteCategory(toDelete.id);
      toast.success(`Kategori "${toDelete.name}" berhasil dihapus.`);
      setToDelete(null);
      state.reload();
    } catch (errApi) {
      toast.error(errApi.message);
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page wide">
      {/* Header halaman dan ringkasan jumlah kategori serta soal */}
      <div className="page-head row-between">
        <div>
          <h1>Kategori Soal</h1>
          <p className="muted">
            {isAdmin
              ? 'Kelola pengelompokan materi matematika agar bank soal lebih rapi dan mudah dicari.'
              : 'Daftar kategori materi matematika yang tersedia di bank soal Monsakun.'}
          </p>
        </div>
        {state.data && (
          <div className="row-actions">
            <span className="chip pink">{state.data.length} kategori</span>
            <span className="chip mint">
              {state.data.reduce((sum, c) => sum + Number(c.question_count || 0), 0)} total soal
            </span>
          </div>
        )}
      </div>

      {/* Form tambah kategori (khusus admin) dan kolom pencarian */}
      <div className="cat-controls">
        {isAdmin && (
          <form className="panel cat-add-card" onSubmit={create} noValidate>
            <div className="cat-add-row">
              <div className="grow">
                <label className="compact-label">
                  Tambah kategori baru
                  <input
                    className={nameErr ? 'input-invalid' : ''}
                    placeholder="Contoh: Penjumlahan, Soal Cerita, Perkalian…"
                    value={name}
                    onChange={(e) => { setName(e.target.value); if (nameErr) setNameErr(''); }}
                    aria-invalid={!!nameErr}
                  />
                </label>
                <FieldError message={nameErr} />
              </div>
              <button className="btn primary" disabled={busy}>
                {busy ? 'Menyimpan…' : '+ Tambah Kategori'}
              </button>
            </div>
          </form>
        )}

        <div className="toolbar">
          <input
            placeholder="Cari nama kategori soal…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {!isAdmin && (
            <Link className="btn primary" to="/guru/soal">Buka Bank Soal →</Link>
          )}
        </div>
      </div>

      {/* Daftar kartu kategori hasil filter pencarian */}
      <Async state={state}>
        {(rows) => {
          // Saring kategori berdasarkan kata kunci pencarian
          const filtered = rows.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase()));
          if (filtered.length === 0) {
            return (
              <Empty title={rows.length === 0 ? 'Belum ada kategori' : 'Kategori tidak ditemukan'}>
                {rows.length === 0
                  ? 'Tambahkan kategori pertama untuk mulai mengelompokkan soal.'
                  : 'Coba gunakan kata kunci pencarian yang lain.'}
              </Empty>
            );
          }
          return (
            <div className="category-scroll">
              <div className="category-grid">
                {filtered.map((c, idx) => {
                  // Pilih warna dan ikon secara bergantian per kartu
                  const tone = TONES[idx % TONES.length];
                  const icon = CAT_ICONS[idx % CAT_ICONS.length];
                  const isEditing = editing?.id === c.id;
                  return (
                    <article key={c.id} className={`category-card tone-${tone}`}>
                      <div className="category-card-top">
                        <span className={`category-icon ${tone}`} aria-hidden="true">{icon}</span>
                        <span className="chip">{c.question_count} soal</span>
                      </div>

                      {/* Tampilkan input edit inline jika kartu ini sedang diedit */}
                      {isEditing ? (
                        <div className="category-edit-box">
                          <input
                            className={editErr ? 'input-invalid' : ''}
                            value={editing.name}
                            onChange={(e) => { setEditing({ ...editing, name: e.target.value }); if (editErr) setEditErr(''); }}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); saveEdit(); } if (e.key === 'Escape') { setEditing(null); setEditErr(''); } }}
                            autoFocus
                          />
                          <FieldError message={editErr} />
                          <div className="row-actions mt-xs">
                            <button type="button" className="btn primary sm" disabled={busy} onClick={saveEdit}>Simpan</button>
                            <button type="button" className="btn ghost sm" disabled={busy} onClick={() => { setEditing(null); setEditErr(''); }}>Batal</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <h3 className="category-name">{c.name}</h3>
                          <p className="muted category-sub">
                            {Number(c.question_count) > 0
                              ? `Digunakan pada ${c.question_count} soal latihan.`
                              : 'Belum memiliki soal di kategori ini.'}
                          </p>
                          <div className="category-foot">
                            {isAdmin ? (
                              <div className="row-actions">
                                <button
                                  type="button"
                                  className="btn ghost sm"
                                  onClick={() => { setEditing({ id: c.id, name: c.name }); setEditErr(''); }}
                                >
                                  Ubah
                                </button>
                                <button
                                  type="button"
                                  className="link danger-text"
                                  onClick={() => setToDelete(c)}
                                >
                                  Hapus
                                </button>
                              </div>
                            ) : (
                              <Link className="link" to="/guru/soal">Lihat soal →</Link>
                            )}
                          </div>
                        </>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          );
        }}
      </Async>

      {/* Modal konfirmasi sebelum menghapus kategori */}
      {toDelete && (
        <ConfirmModal
          title="Yakin ingin menghapus data ini?"
          text={`Kategori "${toDelete.name}" akan dihapus dari daftar kategori.`}
          note="Data yang sudah dihapus tidak dapat dikembalikan."
          confirmText="Ya, Hapus"
          cancelText="Batal"
          busy={busy}
          onConfirm={confirmRemove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
