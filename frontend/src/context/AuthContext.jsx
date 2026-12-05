import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { API } from "@/hooks/useCatalog";

const AuthContext = createContext(null);
const TOKEN_KEY = "horizon-account-token";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const headers = useMemo(() => token ? { Authorization: `Bearer ${token}` } : {}, [token]);

  const refreshUser = useCallback(async () => {
    if (!token) { setUser(null); return null; }
    try {
      const { data } = await axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      setUser(data);
      return data;
    } catch (error) {
      if (error.response?.status === 401) logout();
      throw error;
    }
  }, [token, logout]);

  useEffect(() => {
    if (!token) return undefined;
    refreshUser().catch(() => {});
    const timer = window.setInterval(() => refreshUser().catch(() => {}), 45_000);
    return () => window.clearInterval(timer);
  }, [token, refreshUser]);

  useEffect(() => {
    const theme = user?.theme || "dark";
    document.documentElement.dataset.theme = theme;
  }, [user?.theme]);

  const saveToken = (value) => {
    localStorage.setItem(TOKEN_KEY, value);
    setToken(value);
  };

  const login = async (email, password) => {
    const { data } = await axios.post(`${API}/auth/login`, { email, password });
    saveToken(data.token);
    return data;
  };

  const register = async (email, password, nickname) => {
    const { data } = await axios.post(`${API}/auth/register`, { email, password, nickname });
    if (data.token) saveToken(data.token);
    return data;
  };

  const verify = async (email, code) => {
    const { data } = await axios.post(`${API}/auth/verify`, { email, code });
    saveToken(data.token);
    return data;
  };

  const resendCode = async (email) =>
    (await axios.post(`${API}/auth/resend-code`, { email })).data;

  const updateTheme = async (theme) => {
    await axios.patch(`${API}/auth/theme`, { theme }, { headers });
    setUser((current) => current ? { ...current, theme } : current);
  };

  const value = { token, user, headers, login, register, verify, resendCode, logout, refreshUser, updateTheme };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
};
