// Halaman pengerjaan soal: memilih game sesuai level, membuka sesi di server, mengirim jawaban.
// Satu "sesi" = satu kali mengerjakan. Waktu, petunjuk, dan nilai dicatat server, bukan browser.
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { Async, ErrorBox, Loading } from '../../components/ui.jsx';
import ResultPanel from '../../components/ResultPanel.jsx';
import StoryBuilder from './StoryBuilder.jsx';
import MathDetective from './MathDetective.jsx';
import MathMaster from './MathMaster.jsx';

// Pemetaan ID level ke komponen game yang sesuai
const GAMES = { 1: StoryBuilder, 2: MathDetective, 3: MathMaster };

// Komponen pengelola satu ronde pengerjaan soal (sesi server, submit, dan ulang)
function Round({ q }) {
  const { refresh } = useAuth();
  const toast = useToast();
  // State sesi aktif, hasil penilaian, umpan balik ramah, error, nomor ronde, dan soal berikutnya
  const [session, setSession] = useState(null); // { session_id, startedAt }
  const [result, setResult] = useState(null);   // hasil layar penuh
  const [soft, setSoft] = useState('');         // pesan ramah Level 1 saat salah (papan dipertahankan)
  const [error, setError] = useState('');
  const [round, setRound] = useState(0);        // naik => game dimulai dari awal
  const [nextId, setNextId] = useState(null);

  // Buka sesi pengerjaan baru di server dan catat waktu mulainya
  const begin = useCallback(async () => {
    const s = await api.start(q.id);
    setSession({ ...s, startedAt: Date.now() });
  }, [q.id]);

  // Otomatis mulai sesi saat soal dimuat
  useEffect(() => { begin().catch((e) => setError(e.message)); }, [begin]);

  // Kirim jawaban ke server, tampilkan toast, lalu tampilkan hasil atau siapkan perbaikan
  const submit = async (answers, timedOut = false) => {
    setError('');
    try {
      const r = await api.submit({ session_id: session.session_id, answers, timed_out: timedOut });
      refresh(); // angka bintang di topbar ikut naik
      if (r.is_correct) {
        toast.success(`Hebat! Kamu menyelesaikan soal dengan nilai ${r.score}!`);
      } else if (r.timed_out) {
        toast.warning('Waktu habis! Yuk coba lagi.');
      } else if (q.level_id === 1) {
        toast.warning('Susunan ceritanya hampir tepat. Coba periksa lagi ya!');
      }
      if (r.is_correct || r.timed_out || q.level_id !== 1) {
        setResult(r);
        // Cari rekomendasi soal berikutnya yang belum pernah dikerjakan
        api.questions().then((l) => setNextId(l.find((x) => x.id !== q.id && x.best_score == null)?.id ?? null)).catch(() => {});
      } else {
        // Level 1 salah: pertahankan susunan kartu supaya anak bisa memperbaiki, jangan bocorkan jawaban
        setSoft(r.feedback);
        begin().catch((e) => setError(e.message)); // sesi lama sudah terpakai, siapkan yang baru
      }
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
      if ([404, 409, 410].includes(e.status)) begin().catch(() => {}); // sesi tidak valid -> mulai sesi baru
    }
  };

  // Reset seluruh tampilan ronde untuk mengerjakan soal dari awal lagi
  const retry = () => {
    setResult(null); setSoft(''); setSession(null);
    setRound((n) => n + 1); // game di-reset
    begin().catch((e) => setError(e.message));
  };

  // Tampilkan layar hasil jika sudah dinilai, atau loading/error jika sesi belum siap
  if (result) return <ResultPanel result={result} nextId={nextId} onRetry={retry} />;
  if (!session) return error ? <ErrorBox error={error} onRetry={retry} /> : <Loading />;

  // Pilih komponen permainan berdasarkan level soal
  const Game = GAMES[q.level_id];
  return (
    <>
      <Game key={round} q={q} session={session} onSubmit={submit} />
      {soft && <div className="alert warn" role="status">🙂 {soft}</div>}
      {error && <ErrorBox error={error} />}
    </>
  );
}

// Komponen halaman latihan berdasarkan ID soal di URL
export default function Play() {
  const { id } = useParams();
  // Ambil detail soal dari server berdasarkan parameter ID
  const state = useFetch(() => api.question(id), [id]);
  return (
    <div className="page">
      <Link to="/siswa/bank-soal" className="back">← Kembali ke Bank Soal</Link>
      {/* key=id: pindah soal => sesi baru */}
      <Async state={state}>{(q) => <Round key={q.id} q={q} />}</Async>
    </div>
  );
}
