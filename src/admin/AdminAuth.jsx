import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch, getToken, setToken, clearToken } from '../api.js';

const AuthContext = createContext(null);
export const useAdminAuth = () => useContext(AuthContext);

export function AdminAuthProvider({ children }) {
  // checking = verifying a saved login, in = logged in, out = logged out
  const [status, setStatus] = useState(getToken() ? 'checking' : 'out');

  useEffect(() => {
    if (!getToken()) return undefined;
    let alive = true;
    apiFetch('/api/admin/me')
      .then(() => alive && setStatus('in'))
      .catch((err) => {
        if (err.status === 401) clearToken();
        if (alive) setStatus('out');
      });
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (username, password) => {
    const data = await apiFetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    setToken(data.token);
    setStatus('in');
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setStatus('out');
  }, []);

  const value = useMemo(() => ({ status, login, logout }), [status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}