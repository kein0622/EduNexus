"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { config } from "./config";
import { api, getToken, setToken } from "./api";
import { decodeToken, isExpired } from "./token";
import { mockLogin } from "./mock-auth";
import type { AuthUser } from "./auth-types";

export type { Role, AuthUser } from "./auth-types";
export { roleLabel, roleHome } from "./auth-types";

interface AuthContextValue {
  user: AuthUser | null;
  /** false until the persisted token has been read/verified */
  ready: boolean;
  loggingIn: boolean;
  /** resolves to the authenticated user; throws on invalid credentials */
  login: (username: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function userFromToken(token: string | null): AuthUser | null {
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload || isExpired(payload)) return null;
  return { username: payload.sub, role: payload.role, name: payload.name };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ user: AuthUser | null; ready: boolean }>(
    { user: null, ready: false },
  );
  const [loggingIn, setLoggingIn] = useState(false);
  const expiryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSession = useCallback(() => {
    setToken(null);
    if (expiryTimer.current) clearTimeout(expiryTimer.current);
    setState({ user: null, ready: true });
  }, []);

  const applyToken = useCallback(
    (token: string) => {
      const payload = decodeToken(token);
      const user = userFromToken(token);
      if (!payload || !user) {
        clearSession();
        return;
      }
      setToken(token); // cookie, so Server Components can read it too
      // auto-logout when the token expires
      if (expiryTimer.current) clearTimeout(expiryTimer.current);
      const ms = payload.exp * 1000 - Date.now();
      expiryTimer.current = setTimeout(clearSession, Math.max(0, ms));
      setState({ user, ready: true });
    },
    [clearSession],
  );

  // hydrate persisted token on mount
  useEffect(() => {
    const token = getToken();
    const user = userFromToken(token);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of persisted session
    if (token && user) applyToken(token);
    else clearSession();
    return () => {
      if (expiryTimer.current) clearTimeout(expiryTimer.current);
    };
  }, [applyToken, clearSession]);

  const login = useCallback(
    async (username: string, password: string) => {
      setLoggingIn(true);
      try {
        const { token } = config.simulate
          ? await mockLogin(username, password)
          : await api.post<{ token: string }>("/auth/login", {
              username,
              password,
            });
        const user = userFromToken(token);
        if (!user) throw new Error("유효하지 않은 토큰입니다.");
        applyToken(token);
        return user;
      } finally {
        setLoggingIn(false);
      }
    },
    [applyToken],
  );

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        ready: state.ready,
        loggingIn,
        login,
        logout: clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
