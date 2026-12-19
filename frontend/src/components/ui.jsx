// Komponen UI bersama: loading, error, empty state bermaskot, validasi field, modal konfirmasi, kartu statistik.
import { useEffect } from 'react';
import Mascot from '../assets/Mascot.jsx';

export const Loading = ({ text = 'Sedang memuat data…' }) => (
  <div className="loading-box" role="status" aria-live="polite">
    <Mascot size={64} className="mascot-float" />
    <span>{text}</span>
  </div>
);

export const ErrorBox = ({ error, onRetry }) => (
  <div className="alert error alert-row" role="alert">
    <span>{error}</span>
    {onRetry && <button type="button" className="btn ghost sm" onClick={onRetry}>Coba lagi</button>}
  </div>
);

export const Empty = ({ children, title = 'Belum ada data' }) => (
  <div className="empty">
    <Mascot size={78} className="empty-mascot" />
    <strong>{title}</strong>
    <p className="muted">{children}</p>
  </div>
);

export const FieldError = ({ message }) => (
  message ? <span className="field-error" role="alert">{message}</span> : null
);

// Bungkus hasil useFetch: nampilin loading/error, kalau udah ada data panggil children(data)
export function Async({ state, children }) {
  if (state.loading && !state.data) return <Loading />;
  if (state.error) return <ErrorBox error={state.error} onRetry={state.reload} />;
  return state.data ? children(state.data) : null;
}

export function Modal({ title, onClose, children, size = 'md' }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-back" onClick={onClose}>
      <div
        className={`modal modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Konfirmasi buat aksi penting (hapus data, tolak guru, logout, dll)
export function ConfirmModal({
  title = 'Yakin ingin melanjutkan?',
  text,
  note,
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
  tone = 'danger',
  showMascot = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const badgeIcon = tone === 'danger' ? '!' : tone === 'warn' ? '!' : '✓';
  return (
    <Modal title={title} onClose={busy ? undefined : onCancel} size="sm">
      <div className="confirm-body">
        {showMascot ? (
          <Mascot size={74} className="confirm-mascot" />
        ) : (
          <span className={`confirm-badge confirm-${tone}`} aria-hidden="true">{badgeIcon}</span>
        )}
        {text && <p className="confirm-text">{text}</p>}
        {note && <small className="muted confirm-note">{note}</small>}
      </div>
      <div className="actions confirm-actions">
        <button type="button" className="btn ghost" disabled={busy} onClick={onCancel}>{cancelText}</button>
        <button
          type="button"
          className={`btn ${tone === 'danger' ? 'danger' : 'primary'}`}
          disabled={busy}
          onClick={onConfirm}
        >
          {busy ? 'Memproses…' : confirmText}
        </button>
      </div>
    </Modal>
  );
}

export const Stat = ({ tone = 'pink', value, label }) => (
  <div className={`stat ${tone}`}><b>{value}</b><span>{label}</span></div>
);

export { LEVEL_NAMES, fmtDate, fmtDateTime, fmtDuration } from '../utils/format.js';
