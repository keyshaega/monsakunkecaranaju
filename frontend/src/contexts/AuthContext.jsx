// Context global untuk menyimpan status user yang sedang login (token JWT disimpan di localStorage)
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);
// Hook untuk mengakses state & aksi autentikasi di seluruh komponen
export const useAuth = () => useContext(AuthContext);

// Provider autentikasi yang membungkus seluruh aplikasi
export function AuthProvider({ children }) {
  // State profil user aktif & status pengecekan token awal
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  // Saat aplikasi pertama dimuat, validasi token yang tersimpan lewat /auth/me
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api.me().then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  // Login ke server, simpan token di localStorage, lalu muat profil lengkap user
  const login = async (username, password) => {
    const { token } = await api.login({ username, password });
    localStorage.setItem('token', token);
    const me = await api.me();
    setUser(me);
    return me;
  };

  // Hapus token dan kosongkan state user saat keluar
  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  // Muat ulang profil user (mis. setelah dapat bintang/poin baru agar topbar & panel kanan ikut terbarui)
  const refresh = useCallback(() => api.me().then(setUser).catch(() => {}), []);

  return <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>{children}</AuthContext.Provider>;
}
