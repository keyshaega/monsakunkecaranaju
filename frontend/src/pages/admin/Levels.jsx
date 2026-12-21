// Atur level (nama, tema, syarat nilai buka level berikutnya) + peta jumlah soal per kelas & level
import { useState } from 'react';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, FieldError } from '../../components/ui.jsx';
import { validateLevelRow } from '../../utils/validate.js';

// Komponen satu baris tabel untuk mengedit pengaturan tiap level
function LevelRow({ l, onSaved }) {
  const toast = useToast();
  // State input lokal per baris, error validasi, dan status simpan
  const [f, setF] = useState({ name: l.name, theme: l.theme, unlock_min_score: l.unlock_min_score });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);

  // Perbarui nilai field dan bersihkan pesan error di field tersebut
  const setField = (k) => (e) => {
    setF((prev) => ({ ...prev, [k]: e.target.value }));
    if (err[k]) setErr((prev) => ({ ...prev, [k]: '' }));
  };

  // Validasi dan simpan perubahan pengaturan level ke API
  const save = async () => {
    if (busy) return;
    const errs = validateLevelRow(f);
    setErr(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning(`Periksa kembali pengaturan Level ${l.id}.`);
      return;
    }
    setBusy(true);
    try {
      await api.updateLevel(l.id, {
        name: f.name.trim(),
        theme: f.theme.trim(),
        unlock_min_score: Number(f.unlock_min_score),
      });
      toast.success(`Pengaturan Level ${l.id} berhasil disimpan!`);
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <tr>
      <td className="nowrap"><b>Level {l.id}</b></td>
      <td>
        <input className={err.name ? 'input-invalid' : ''} value={f.name} onChange={setField('name')} />
        <FieldError message={err.name} />
      </td>
      <td>
        <input className={err.theme ? 'input-invalid' : ''} value={f.theme} onChange={setField('theme')} />
        <FieldError message={err.theme} />
      </td>
      <td>
        <input
          className={'narrow' + (err.unlock_min_score ? ' input-invalid' : '')}
          type="number"
          min="0"
          max="100"
          value={f.unlock_min_score}
          onChange={setField('unlock_min_score')}
        />
        <FieldError message={err.unlock_min_score} />
      </td>
      <td className="nowrap">
        <button type="button" className="btn primary sm" disabled={busy} onClick={save}>
          {busy ? 'Menyimpan…' : 'Simpan'}
        </button>
      </td>
    </tr>
  );
}

// Komponen utama halaman manajemen level
export default function Levels() {
  // Muat daftar level beserta matriks jumlah soal per kelas dan level
  const state = useFetch(api.levelInfo);
  return (
    <div className="page wide">
      <div className="page-head">
        <h1>Manajemen Level</h1>
        <p className="muted">Atur nama, tema, serta syarat nilai minimal untuk membuka level berikutnya.</p>
      </div>
      <Async state={state}>
        {({ levels, matrix }) => (
          <>
            {/* Panel tabel pengaturan tiap level */}
            <section className="panel">
              <h3>Pengaturan level</h3>
              <p className="muted">&quot;Nilai minimal&quot; adalah rata-rata nilai yang harus dicapai siswa di level ini untuk membuka level berikutnya.</p>
              <div className="table-container table-h-compact mt-sm">
                <table className="table">
                  <thead><tr><th>Level</th><th>Nama</th><th>Tema</th><th>Nilai minimal (%)</th><th>Aksi</th></tr></thead>
                  <tbody>{levels.map((l) => <LevelRow key={l.id} l={l} onSaved={state.reload} />)}</tbody>
                </table>
              </div>
            </section>
            {/* Panel matriks distribusi soal terbit per kelas dan level */}
            <section className="panel">
              <h3>Jumlah soal terbit per kelas &amp; level</h3>
              <div className="table-container table-h-card mt-sm">
                <table className="table">
                  <thead><tr><th>Kelas</th>{levels.map((l) => <th key={l.id}>Level {l.id}</th>)}</tr></thead>
                  <tbody>{[1, 2, 3].map((g) => (
                    <tr key={g}>
                      <td><b>Kelas {g} SD</b></td>
                      {levels.map((l) => (
                        // Cari jumlah soal yang cocok dengan pasangan kelas dan level
                        <td key={l.id} className="nowrap">{matrix.find((m) => m.grade === g && m.level_id === l.id)?.total ?? 0}</td>
                      ))}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </Async>
    </div>
  );
}
