import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const finish = ({ token, user: u }) => {
    localStorage.setItem('token', token);
    setUser(u);
    return u;
  };
  const login = async (email, password) => finish((await api.post('/auth/login', { email, password })).data);
  const register = async (payload) => finish((await api.post('/auth/register', payload)).data);
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };
  const setFavourites = (favourites) => setUser((u) => (u ? { ...u, favourites } : u));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setFavourites }}>{children}</AuthContext.Provider>
  );
}
