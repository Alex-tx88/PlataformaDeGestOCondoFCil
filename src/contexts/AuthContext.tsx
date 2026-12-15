import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authService } from "../services/authService";
import type { AuthSession } from "../types";

interface AuthContextValue {
  session: AuthSession | null;
  loading: boolean;
  startDemoSession: (identityId: string) => void;
  refreshSession: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => authService.getSession());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = authService.getSession();
      if (!current) setSession(null);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      startDemoSession: (identityId) => {
        setSession(authService.startDemoSession(identityId));
      },
      refreshSession: () => {
        if (session) setSession(authService.refreshSession(session));
      },
      logout: () => {
        authService.logout();
        setSession(null);
      },
    }),
    [loading, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return context;
}
