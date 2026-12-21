// Grafik batang sederhana untuk menampilkan aktivitas siswa selama 7 hari terakhir
export default function BarChart({ data }) {
  // Nilai tertinggi (minimal 1 agar tinggi batang tidak dibagi nol)
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="bar-chart" role="img" aria-label="Grafik aktivitas siswa 7 hari terakhir">
      {data.map((d) => (
        <div key={d.date} className="bar-col">
          <span className="bar-val">{d.count}</span>
          {/* Tinggi batang dihitung proporsional terhadap nilai maksimum */}
          <div className="bar" style={{ height: `${(d.count / max) * 100}%` }} />
          {/* Tampilkan nama hari singkat dalam bahasa Indonesia */}
          <small>{new Date(d.date).toLocaleDateString('id-ID', { weekday: 'short' })}</small>
        </div>
      ))}
    </div>
  );
}
