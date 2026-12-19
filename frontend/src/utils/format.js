// Helper format yang dipakai banyak halaman
export const LEVEL_NAMES = { 1: 'Story Builder', 2: 'Math Detective', 3: 'Math Master' };

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';

// 125 -> "2m 05d"
export const fmtDuration = (sec) => {
  const s = Math.max(0, Number(sec) || 0);
  return s < 60 ? `${s} dtk` : `${Math.floor(s / 60)} mnt ${String(s % 60).padStart(2, '0')} dtk`;
};
