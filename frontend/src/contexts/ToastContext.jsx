// Sistem notifikasi toast global Monsakun (success, error, warning, info)
// Menjaga notifikasi tetap ringkas, pastel, tidak menumpuk, dan mudah dibaca.
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

const ICONS = {
  success: '✓',
  error: '✕',
  warning: '!',
  info: 'i',
};

const TITLES = {
  success: 'Berhasil',
  error: 'Terjadi Kesalahan',
  warning: 'Perhatian',
  info: 'Informasi',
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const timers = useRef(new Map());
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    const t = timers.current.get(id);
    if (t) {
      clearTimeout(t);
      timers.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback((type, message, options = {}) => {
    const text = String(message || '').trim();
    if (!text) return;
    const title = options.title || TITLES[type] || 'Informasi';
    const duration = options.duration ?? (type === 'error' || type === 'warning' ? 4600 : 3400);

    setItems((prev) => {
      // Hindari duplikasi pesan identik yang sedang tampil
      const existing = prev.find((x) => x.type === type && x.message === text);
      if (existing) return prev;
      const id = nextId.current++;
      const trimmed = prev.length >= 3 ? prev.slice(prev.length - 2) : prev;
      const timer = setTimeout(() => dismiss(id), duration);
      timers.current.set(id, timer);
      return [...trimmed, { id, type, title, message: text }];
    });
  }, [dismiss]);

  const value = useMemo(() => ({
    toast: push,
    success: (msg, opts) => push('success', msg, opts),
    error: (msg, opts) => push('error', msg, opts),
    warning: (msg, opts) => push('warning', msg, opts),
    info: (msg, opts) => push('info', msg, opts),
    dismiss,
  }), [push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="region" aria-label="Notifikasi" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`toast toast-${item.type}`} role="status">
            <span className="toast-icon" aria-hidden="true">{ICONS[item.type]}</span>
            <div className="toast-body">
              <strong className="toast-title">{item.title}</strong>
              <p className="toast-msg">{item.message}</p>
            </div>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismiss(item.id)}
              aria-label="Tutup notifikasi"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
