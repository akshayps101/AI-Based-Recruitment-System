import { createContext, useContext, useEffect, useMemo, useState } from "react";

import axiosClient from "../api/axiosClient";
import { recruitmentApi } from "../api/recruitmentApi";

const STORAGE_KEY = "talentos_auth";
const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const payload = localStorage.getItem(STORAGE_KEY);
    if (!payload) {
      return { token: "", user: null };
    }
    const parsed = JSON.parse(payload);
    return {
      token: parsed.token || "",
      user: parsed.user || null,
    };
  } catch {
    return { token: "", user: null };
  }
}

export function AuthProvider({ children }) {
  const [{ token, user }, setSession] = useState(readStoredSession);

  useEffect(() => {
    if (token) {
      axiosClient.defaults.headers.common.Authorization = `Bearer ${token}`;
      return;
    }
    delete axiosClient.defaults.headers.common.Authorization;
  }, [token]);

  const login = async (username, password) => {
    const response = await recruitmentApi.login({ username, password });
    const nextSession = { token: response.access_token, user: response.user };
    setSession(nextSession);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    return response.user;
  };

  const logout = () => {
    setSession({ token: "", user: null });
    localStorage.removeItem(STORAGE_KEY);
    delete axiosClient.defaults.headers.common.Authorization;
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
