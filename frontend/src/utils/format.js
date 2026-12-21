// Helper format teks, tanggal, dan durasi yang dipakai di banyak halaman

// Nama tampilan untuk setiap ID level
export const LEVEL_NAMES = { 1: 'Story Builder', 2: 'Math Detective', 3: 'Math Master' };

// Format tanggal ke format Indonesia singkat (contoh: "12 Mei 2026")
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

// Format tanggal beserta jam & menit (contoh: "12 Mei, 09.30")
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';

// Format durasi detik menjadi teks ramah baca (contoh: 125 -> "2 mnt 05 dtk")
export const fmtDuration = (sec) => {
  const s = Math.max(0, Number(sec) || 0);
  return s < 60 ? `${s} dtk` : `${Math.floor(s / 60)} mnt ${String(s % 60).padStart(2, '0')} dtk`;
};
