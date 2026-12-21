// Kumpulan helper validasi input di frontend (melengkapi validasi di backend)

// Cek apakah nilai tidak kosong setelah di-trim
export const isFilled = (v) => String(v ?? '').trim().length > 0;
// Cek format email dasar (ada teks, @, dan domain)
export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
// Cek apakah nilai berupa angka valid (bukan kosong/NaN/Infinity)
export const isFiniteNumber = (v) => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v));

// Validasi form login (username & kata sandi wajib diisi)
export function validateLogin(f) {
  const err = {};
  if (!isFilled(f.username)) err.username = 'Username wajib diisi.';
  if (!isFilled(f.password)) err.password = 'Kata sandi wajib diisi.';
  return err;
}

// Validasi form pendaftaran siswa atau guru berdasarkan roleMode
export function validateRegister(f, roleMode) {
  const err = {};
  const name = String(f.full_name || '').trim();
  if (!name) err.full_name = 'Nama lengkap wajib diisi.';
  else if (name.length < 2) err.full_name = 'Nama lengkap minimal 2 karakter.';

  // Siswa butuh username & kelas (1-3), guru butuh NIP (8-20 digit) & email
  if (roleMode === 'student') {
    const uname = String(f.username || '').trim();
    if (!uname) err.username = 'Username wajib diisi.';
    else if (uname.length < 3) err.username = 'Username minimal 3 karakter.';
    else if (/\s/.test(uname)) err.username = 'Username tidak boleh mengandung spasi.';
    if (![1, 2, 3].includes(Number(f.grade))) err.grade = 'Pilih kelas 1, 2, atau 3 SD.';
  } else {
    const nip = String(f.nip || '').trim();
    if (!nip) err.nip = 'NIP wajib diisi.';
    else if (!/^\d{8,20}$/.test(nip)) err.nip = 'NIP harus berupa 8–20 digit angka.';

    const email = String(f.email || '').trim();
    if (!email) err.email = 'Email wajib diisi.';
    else if (!isValidEmail(email)) err.email = 'Format email tidak valid (contoh: nama@sekolah.sch.id).';
  }

  // Cek panjang kata sandi dan kecocokan konfirmasi
  if (!f.password) err.password = 'Kata sandi wajib diisi.';
  else if (f.password.length < 6) err.password = 'Kata sandi minimal 6 karakter.';

  if (!f.confirm_password) err.confirm_password = 'Konfirmasi kata sandi wajib diisi.';
  else if (f.password !== f.confirm_password) err.confirm_password = 'Konfirmasi kata sandi tidak sama.';

  return err;
}

// Validasi nama kategori soal (wajib diisi, panjang 2-80 karakter)
export function validateCategoryName(name) {
  const clean = String(name || '').trim();
  if (!clean) return 'Nama kategori wajib diisi.';
  if (clean.length < 2) return 'Nama kategori minimal 2 karakter.';
  if (clean.length > 80) return 'Nama kategori maksimal 80 karakter.';
  return '';
}

// Validasi perubahan profil diri (nama wajib; email divalidasi untuk non-siswa)
export function validateProfileInfo(f, role) {
  const err = {};
  const name = String(f.full_name || '').trim();
  if (!name) err.full_name = 'Nama lengkap wajib diisi.';
  else if (name.length < 2) err.full_name = 'Nama lengkap minimal 2 karakter.';

  if (role !== 'student' && isFilled(f.email) && !isValidEmail(f.email)) {
    err.email = 'Format email tidak valid.';
  }
  return err;
}

// Validasi form ganti kata sandi (lama wajib, baru min 6 karakter & berbeda, konfirmasi cocok)
export function validatePasswordChange(f) {
  const err = {};
  if (!f.current_password) err.current_password = 'Kata sandi lama wajib diisi.';
  if (!f.new_password) err.new_password = 'Kata sandi baru wajib diisi.';
  else if (f.new_password.length < 6) err.new_password = 'Kata sandi baru minimal 6 karakter.';
  else if (f.current_password && f.new_password === f.current_password) {
    err.new_password = 'Kata sandi baru harus berbeda dari kata sandi lama.';
  }
  if (!f.confirm_password) err.confirm_password = 'Konfirmasi kata sandi baru wajib diisi.';
  else if (f.new_password !== f.confirm_password) err.confirm_password = 'Konfirmasi kata sandi tidak cocok.';
  return err;
}

// Validasi edit data pengguna oleh admin
export function validateUserEdit(f, role) {
  const err = {};
  const name = String(f.full_name || '').trim();
  if (!name) err.full_name = 'Nama lengkap wajib diisi.';
  else if (name.length < 2) err.full_name = 'Nama lengkap minimal 2 karakter.';

  if (isFilled(f.email) && !isValidEmail(f.email)) err.email = 'Format email tidak valid.';
  if (role === 'student' && ![1, 2, 3].includes(Number(f.grade))) err.grade = 'Pilih kelas 1, 2, atau 3 SD.';
  return err;
}

// Validasi satu baris konfigurasi level (nama, tema, dan syarat nilai minimal 0-100)
export function validateLevelRow(f) {
  const err = {};
  if (!isFilled(f.name)) err.name = 'Nama level wajib diisi.';
  if (!isFilled(f.theme)) err.theme = 'Tema level wajib diisi.';
  const score = Number(f.unlock_min_score);
  if (!isFiniteNumber(f.unlock_min_score) || !Number.isInteger(score) || score < 0 || score > 100) {
    err.unlock_min_score = 'Nilai minimal harus angka bulat 0–100.';
  }
  return err;
}

// Validasi form pembuatan/edit soal sesuai aturan masing-masing level (Level 1, 2, dan 3)
export function validateQuestionForm(f) {
  const err = {};
  const level = Number(f.level_id);
  // Validasi kolom umum soal
  if (!isFilled(f.title)) err.title = 'Judul soal wajib diisi.';
  if (!isFilled(f.story)) err.story = 'Cerita atau deskripsi soal wajib diisi.';
  if (![1, 2, 3].includes(Number(f.grade))) err.grade = 'Kelas harus 1, 2, atau 3.';
  if (![1, 2, 3].includes(level)) err.level_id = 'Level tidak valid.';
  if (!Number(f.category_id)) err.category_id = 'Kategori soal wajib dipilih.';

  // Helper validasi kartu berurutan (dipakai Level 1 untuk kalimat & Level 3 untuk langkah)
  const checkCards = (label) => {
    if (f.cards.length < 3 || f.cards.length > 8) return `Isi ${label} antara 3 sampai 8 buah.`;
    if (f.cards.some((c) => !isFilled(c.content))) return `Semua isi ${label} wajib diisi.`;
    const pos = f.cards.map((c) => c.pos).filter((p) => p !== '' && p != null).map(Number);
    if (pos.some((p) => !Number.isInteger(p) || p < 1)) return 'Urutan jawaban harus berupa angka bulat mulai dari 1.';
    if (pos.length < 2) return `Tentukan minimal 2 ${label} jawaban beserta urutannya.`;
    const sorted = [...pos].sort((a, b) => a - b);
    if (!sorted.every((p, i) => p === i + 1)) return 'Urutan jawaban harus berurutan 1, 2, 3, … tanpa loncat atau kembar.';
    return '';
  };

  // Aturan khusus Level 1: wajib ada persamaan matematika dan kartu kalimat
  if (level === 1) {
    if (!isFilled(f.equation)) err.equation = 'Operasi matematika wajib diisi untuk Level 1 (contoh: 4 + 3 = ....).';
    const cardErr = checkCards('kartu kalimat');
    if (cardErr) err.cards = cardErr;
  }

  // Aturan khusus Level 2: pilihan angka penting (minimal 2, minimal 1 benar) dan angka jawaban akhir
  if (level === 2) {
    if (f.clues.length < 2) err.clues = 'Minimal 2 pilihan angka penting harus diisi.';
    else if (f.clues.some((c) => !isFilled(c.content))) err.clues = 'Semua pilihan tahap 1 wajib diisi.';
    else if (!f.clues.some((c) => c.is_correct)) err.clues = 'Centang minimal 1 angka penting yang benar.';
    if (!isFiniteNumber(f.answer)) err.answer = 'Hasil jawaban akhir wajib diisi dengan angka.';
  }

  // Aturan khusus Level 3: kartu langkah, tahapan hitung berantai, kesimpulan, dan batas waktu opsional
  if (level === 3) {
    const cardErr = checkCards('kartu langkah');
    if (cardErr) err.cards = cardErr;

    if (f.steps.length < 2) err.steps = 'Minimal 2 tahapan hitung harus diisi.';
    else {
      for (const [i, s] of f.steps.entries()) {
        if (i === 0 && !isFiniteNumber(s.a)) { err.steps = 'Langkah 1 wajib memiliki angka pertama.'; break; }
        if (s.a !== '' && s.a != null && !isFiniteNumber(s.a)) { err.steps = `Angka pertama langkah ${i + 1} harus berupa angka.`; break; }
        if (!isFiniteNumber(s.b) || !isFiniteNumber(s.result)) { err.steps = `Angka kedua dan hasil langkah ${i + 1} wajib berupa angka.`; break; }
      }
    }

    if (f.conclusions.length < 2) err.conclusions = 'Minimal 2 pilihan kesimpulan harus diisi.';
    else if (f.conclusions.some((c) => !isFilled(c.content))) err.conclusions = 'Semua kalimat kesimpulan wajib diisi.';
    else if (f.conclusions.filter((c) => c.is_correct).length !== 1) err.conclusions = 'Pilih tepat 1 kalimat kesimpulan yang benar.';

    if (f.time_limit_sec !== '' && f.time_limit_sec != null) {
      const t = Number(f.time_limit_sec);
      if (!Number.isFinite(t) || t < 30) err.time_limit_sec = 'Batas waktu minimal 30 detik (atau kosongkan).';
    }
  }

  return err;
}
