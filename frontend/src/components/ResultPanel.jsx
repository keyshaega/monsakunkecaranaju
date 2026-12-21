// Hasil pengerjaan setelah submit: benar/salah/waktu habis, poin, bonus, bintang, badge baru
import { Link } from 'react-router-dom';
import Mascot from '../assets/Mascot.jsx';

export default function ResultPanel({ result, nextId, onRetry }) {
  // Tentukan status benar/salah, data bonus, dan judul panel sesuai hasil submit
  const ok = result.is_correct;
  const b = result.bonus || {};
  const title = ok ? 'Hebat sekali!' : result.timed_out ? 'Waktu habis!' : 'Hampir berhasil!';
  return (
    <div className={'result ' + (ok ? 'win' : 'try')}>
      <Mascot size={136} className={ok ? 'wiggle' : ''} />
      <h2>{title}</h2>
      <p>{result.feedback}</p>

      {/* Rincian nilai, poin, bintang, bonus, dan pencapaian hanya muncul saat jawaban benar */}
      {ok && (
        <>
          {result.explanation && <div className="alert ok">📖 {result.explanation}</div>}
          <div className="stats">
            <div className="stat yellow"><b>{result.score}</b><span>Nilai</span></div>
            <div className="stat pink"><b>+{result.points_earned}</b><span>Poin</span></div>
            <div className="stat mint"><b>{'⭐'.repeat(result.stars_earned) || '–'}</b><span>Bintang</span></div>
            <div className="stat purple"><b>{result.attempt}</b><span>Percobaan</span></div>
          </div>
          {/* Daftar poin bonus tambahan (tanpa petunjuk, cepat selesai, tamat level, tantangan harian) */}
          {(b.speed > 0 || b.no_hint > 0 || b.level > 0 || b.daily) && (
            <ul className="bonus-list">
              {b.no_hint > 0 && <li>💡 Tanpa petunjuk <b>+{b.no_hint}</b></li>}
              {b.speed > 0 && <li>⚡ Cepat selesai <b>+{b.speed}</b></li>}
              {b.level > 0 && <li>🔓 Level tamat <b>+{b.level}</b></li>}
              {b.daily && <li>🎯 Tantangan harian selesai <b>+{typeof b.daily === 'number' ? b.daily : 15}</b></li>}
            </ul>
          )}
          {/* Info jika soal sudah pernah diselesaikan sehingga tidak menambah poin */}
          {result.points_earned === 0 && <small className="muted">Soal ini sudah pernah kamu selesaikan, jadi poin tidak bertambah lagi.</small>}
          {result.new_badges?.length > 0 && <div className="alert warn">🏅 Badge baru: <b>{result.new_badges.join(', ')}</b></div>}
          {result.level_passed && <div className="alert ok">🔓 Level ini tamat! Cek level berikutnya di Bank Soal.</div>}
        </>
      )}

      {/* Tombol navigasi setelah selesai: ulangi, lihat detail, ke bank soal, atau soal berikutnya */}
      <div className="actions center-actions">
        <button className={'btn ' + (ok ? 'ghost' : 'primary')} onClick={onRetry}>{ok ? 'Ulangi soal ini' : 'Coba lagi'}</button>
        {result.answer_id && <Link className="btn ghost" to={`/siswa/hasil/${result.answer_id}`}>Lihat detail</Link>}
        <Link className="btn ghost" to="/siswa/bank-soal">Bank Soal</Link>
        {ok && nextId && <Link className="btn primary" to={`/siswa/latihan/${nextId}`}>Soal berikutnya →</Link>}
      </div>
    </div>
  );
}
