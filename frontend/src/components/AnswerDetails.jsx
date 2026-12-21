// Rincian jawaban per tahap (dipakai halaman detail hasil siswa, guru, dan admin)
export default function AnswerDetails({ details }) {
  // Tampilkan pesan fallback jika data rincian jawaban kosong
  if (!details?.length) return <p className="muted">Rincian jawaban tidak tersedia.</p>;

  // Tampilkan setiap tahap beserta status benar/belum tepat dan daftar jawabannya
  return details.map((s) => (
    <div key={s.stage} className={'alert ' + (s.is_correct ? 'ok' : 'warn')}>
      <b>Tahap {s.stage} {s.is_correct ? '✅ benar' : '❌ belum tepat'}</b>
      <ol>{s.answer.map((a, i) => <li key={i}>{String(a)}</li>)}</ol>
    </div>
  ));
}
