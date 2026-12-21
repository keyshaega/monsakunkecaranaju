// Hook sederhana untuk mengambil data async: otomatis mengelola state loading, error, dan reload.
import { useEffect, useState } from 'react';

export function useFetch(fn, deps = []) {
  // State hasil fetch dan counter pemicu muat ulang manual
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [tick, setTick] = useState(0);

  // Jalankan ulang pemanggilan API saat deps berubah atau reload() dipanggil
  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    fn()
      .then((data) => !cancelled && setState({ data, loading: false, error: '' }))
      .catch((e) => !cancelled && setState({ data: null, loading: false, error: e.message }));
    // Batalkan update state jika komponen unmount sebelum request selesai
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
