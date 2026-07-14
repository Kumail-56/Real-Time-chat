import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "../types";
import { api } from "../lib/api";
import { store } from "../lib/store";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  refresh: () => void;
  updateProfile: (patch: Partial<User>) => void;
}

const Ctx = createContext<AuthCtx | null>(null);

const SESSION_KEY = "nexus.session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      try {
        const session = JSON.parse(raw);
        if (session.expiresAt > Date.now()) {
          const u = api.users.me(session.userId);
          if (u) setUser(u);
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    store.setPresence(user._id, "online");
    const onUnload = () => store.setPresence(user._id, "offline");
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [user]);

  const persist = (session: any) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    const u = api.users.me(session.userId);
    if (u) setUser(u);
  };

  const login = async (email: string, password: string) => {
    const session = await api.auth.login(email, password);
    persist(session);
  };

  const register = async (input: any) => {
    const session = await api.auth.register(input);
    persist(session);
  };

  const logout = () => {
    if (user) store.setPresence(user._id, "offline");
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  const refresh = () => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return;
    const session = JSON.parse(raw);
    const u = api.users.me(session.userId);
    if (u) setUser({ ...u });
  };

  const updateProfile = (patch: Partial<User>) => {
    if (!user) return;
    const updated = api.users.update(user._id, patch);
    setUser({ ...updated });
  };

  return (
    <Ctx.Provider
      value={{ user, loading, login, register, logout, refresh, updateProfile }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
