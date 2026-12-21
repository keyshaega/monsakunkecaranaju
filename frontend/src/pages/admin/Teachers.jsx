// Verifikasi guru: setujui atau tolak pendaftaran
import { useState } from 'react';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Async, ConfirmModal, Empty, ErrorBox, fmtDate } from '../../components/ui.jsx';

// Daftar tab filter status dan label bahasa Indonesia untuk status verifikasi
const TABS = [['pending', 'Menunggu'], ['approved', 'Disetujui'], ['rejected', 'Ditolak'], ['', 'Semua']];
const LABEL = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' };

// Komponen halaman verifikasi pendaftaran guru
export default function Teachers() {
  const toast = useToast();
  // State tab aktif (default 'pending') dan data guru sesuai tab
  const [tab, setTab] = useState('pending');
  const state = useFetch(() => api.teachers(tab), [tab]);
  // State target guru yang akan ditolak, pesan error, dan status proses
  const [reject, setReject] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Handler menyetujui pendaftaran guru
  const approve = async (t) => {
    setError('');
    try {
      await api.approveTeacher(t.id);
      toast.success(`Guru ${t.full_name} berhasil disetujui.`);
      state.reload();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    }
  };
  // Handler konfirmasi menolak pendaftaran guru
  const doReject = async () => {
    if (!reject || busy) return;
    setBusy(true);
    try {
      await api.rejectTeacher(reject.id);
      toast.warning(`Pendaftaran ${reject.full_name} ditolak.`);
      setReject(null);
      state.reload();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
      setReject(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page wide">
      <h1>Verifikasi Guru</h1>
      {/* Tombol tab filter status verifikasi */}
      <div className="tabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {error && <ErrorBox error={error} />}
      {/* Tabel daftar guru sesuai tab yang dipilih */}
      <Async state={state}>
        {(rows) => rows.length === 0 ? <Empty>Tidak ada data guru di tab ini.</Empty> : (
          <div className="table-container table-h-tabs">
            <table className="table">
              <thead><tr><th>Nama</th><th>NIP</th><th>Email</th><th>Tanggal daftar</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>{rows.map((t) => (
                <tr key={t.id}>
                  <td><b>{t.full_name}</b></td>
                  <td className="nowrap">{t.nip}</td>
                  <td>{t.email}</td>
                  <td className="nowrap">{fmtDate(t.created_at)}</td>
                  <td className="nowrap"><span className={'tag ' + t.verification_status}>{LABEL[t.verification_status]}</span></td>
                  <td className="row-actions">
                    {t.verification_status !== 'approved' && <button className="btn primary sm" onClick={() => approve(t)}>Setujui</button>}
                    {t.verification_status !== 'rejected' && <button className="btn danger sm" onClick={() => setReject(t)}>Tolak</button>}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Async>
      {/* Modal konfirmasi sebelum menolak pendaftaran guru */}
      {reject && (
        <ConfirmModal
          title="Tolak pendaftaran guru?"
          text={`Pendaftaran ${reject.full_name} (NIP ${reject.nip}) akan ditolak.`}
          note="Guru yang ditolak tidak dapat login sebelum disetujui kembali."
          confirmText="Ya, Tolak"
          cancelText="Batal"
          busy={busy}
          onConfirm={doReject}
          onCancel={() => setReject(null)}
        />
      )}
    </div>
  );
}
