// Riwayat aktivitas sistem (200 terakhir)
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Empty, fmtDateTime } from '../../components/ui.jsx';

// Komponen halaman daftar log aktivitas sistem
export default function Logs() {
  // Ambil daftar log aktivitas terbaru dari API
  const state = useFetch(api.logs);
  return (
    <div className="page wide">
      <h1>Riwayat Aktivitas</h1>
      {/* Tampilkan tabel log atau status kosong jika belum ada data */}
      <Async state={state}>
        {(rows) => rows.length === 0 ? <Empty>Belum ada aktivitas.</Empty> : (
          <div className="table-container table-h-tall mt-sm">
            <table className="table">
              <thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Detail</th></tr></thead>
              <tbody>{rows.map((l) => (
                <tr key={l.id}>
                  <td className="nowrap">{fmtDateTime(l.created_at)}</td>
                  <td className="nowrap"><b>{l.full_name || 'Sistem'}</b> {l.role && <small className="muted">({l.role})</small>}</td>
                  <td className="nowrap">{l.action}</td>
                  <td>{l.detail || '-'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Async>
    </div>
  );
}
