// Nyimpen data user yang lagi login (token ada di localStorage)
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  // pas halaman dibuka ulang, cek token masih valid atau engga
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api.me().then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const { token } = await api.login({ username, password });
    localStorage.setItem('token', token);
    const me = await api.me();
    setUser(me);
    return me;
  };

  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  // dipanggil habis dapat bintang/poin supaya angka di topbar ikut update
  const refresh = useCallback(() => api.me().then(setUser).catch(() => {}), []);

  return <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>{children}</AuthContext.Provider>;
}
