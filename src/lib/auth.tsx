import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api, currentSession, getDB, subscribe, User } from "./store";

/* -------------------------------------------------------------------------
 * Auth context — role-based access control (customer / admin).
 * Production: replace with JWT/session cookies validated server-side.
 * ----------------------------------------------------------------------- */

interface AuthCtx {
  user: User | null;
  login: (email: string, pw: string) => User;
  register: (input: { name: string; email: string; password: string; country: string; referralCode?: string }) => User;
  googleSignIn: () => User;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>(null as any);
export const useAuth = () => useContext(Ctx);

/** Re-render on any data-layer mutation (simulates live API queries). */
export function useDB() {
  const [, setTick] = useState(0);
  useEffect(() => subscribe(() => setTick(t => t + 1)), []);
  return getDB();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const db = useDB();
  const session = currentSession();
  const user = session ? db.users.find(u => u.id === session.userId) ?? null : null;

  const login = useCallback((email: string, pw: string) => api.login(email, pw), []);
  const register = useCallback((input: any) => api.register(input), []);
  const googleSignIn = useCallback(() => api.googleSignIn(), []);
  const logout = useCallback(() => api.logout(), []);

  return <Ctx.Provider value={{ user, login, register, googleSignIn, logout }}>{children}</Ctx.Provider>;
}

/** Route guard — customers only. */
export function RequireUser({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

/** Route guard — admins only. */
export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
