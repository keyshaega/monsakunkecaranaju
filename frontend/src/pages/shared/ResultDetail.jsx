// Halaman "Hasil pengerjaan" / "Detail hasil siswa". Satu komponen untuk 3 role:
// siswa melihat miliknya sendiri, guru/admin melihat hasil siswa (guru hanya dari soal buatannya).
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, Stat, fmtDateTime, fmtDuration } from '../../components/ui.jsx';
import AnswerDetails from '../../components/AnswerDetails.jsx';

export default function ResultDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  // Tentukan endpoint dan link kembali sesuai role pengguna yang sedang login
  const isStudent = user.role === 'student';
  const state = useFetch(() => (isStudent ? api.historyDetail(id) : api.resultDetail(id)), [id]);
  const back = isStudent ? '/siswa/riwayat' : `/${user.role === 'admin' ? 'admin' : 'guru'}/hasil`;

  return (
    <div className="page">
      <Link to={back} className="back">← Kembali</Link>
      <h1>{isStudent ? 'Hasil Pengerjaan' : 'Detail Hasil Siswa'}</h1>
      <Async state={state}>
        {(d) => (
          <>
            {/* Ringkasan informasi soal, nama siswa (untuk guru/admin), waktu, dan nomor percobaan */}
            <section className="panel">
              {!isStudent && <p><b>{d.student}</b></p>}
              <h3>{d.title}</h3>
              {d.story && <p className="muted">{d.story}</p>}
              <small className="muted">{fmtDateTime(d.created_at)} • percobaan ke-{d.attempt_no}</small>
            </section>
            {/* Kartu statistik ringkas: nilai, status hasil, jumlah petunjuk, dan durasi */}
            <div className="stats">
              <Stat tone="yellow" value={d.score} label="Nilai" />
              <Stat tone={d.is_correct ? 'mint' : 'pink'} value={d.is_correct ? 'Benar' : d.timed_out ? 'Waktu habis' : 'Salah'} label="Hasil" />
              <Stat tone="purple" value={`${d.hints_used}x`} label="Petunjuk" />
              <Stat tone="pink" value={fmtDuration(d.duration_sec)} label="Waktu kerja" />
            </div>
            {/* Rincian jawaban per tahap beserta penjelasan soal */}
            <h3>Jawaban per tahap</h3>
            <AnswerDetails details={d.details} />
            {d.explanation && <div className="alert ok">📖 {d.explanation}</div>}
          </>
        )}
      </Async>
    </div>
  );
}
