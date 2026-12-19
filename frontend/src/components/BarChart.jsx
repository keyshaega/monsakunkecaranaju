// Grafik batang sederhana (SVG) buat aktivitas 7 hari
export default function BarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="bar-chart" role="img" aria-label="Grafik aktivitas siswa 7 hari terakhir">
      {data.map((d) => (
        <div key={d.date} className="bar-col">
          <span className="bar-val">{d.count}</span>
          <div className="bar" style={{ height: `${(d.count / max) * 100}%` }} />
          <small>{new Date(d.date).toLocaleDateString('id-ID', { weekday: 'short' })}</small>
        </div>
      ))}
    </div>
  );
}
