import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";
import { deleteSecret, getSecret, setSecret } from "./secret";

export type Member = {
  id: string;
  email: string;
  name: string;
  role: string;
  timezone: string;
  deliveryTime: string;
  onboardingComplete: boolean;
  theme: "system" | "light" | "dark";
  hasPhoto?: boolean;
  hasBackground?: boolean;
  profile: {
    cardTheme: string;
    fontStyle?: "classic" | "modern" | "clean";
    textSize?: "small" | "standard" | "large";
    cardFinish?: "gold" | "line" | "none";
    cardBackground?: "default" | "own";
    deliveryChoice: "notification" | "widget" | "both" | "none";
    interests: string[];
    goals: string[];
    notifications: { push: boolean; thoughtOfDay: boolean; email: boolean };
    [key: string]: unknown;
  };
  greeting: string;
  memberNumber: string;
  memberSince: string;
};

type SessionValue = {
  ready: boolean;
  token: string | null;
  user: Member | null;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: (user: Member) => void;
};

const SessionContext = createContext<SessionValue | null>(null);
const KEY = "mind-capital-token";

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<Member | null>(null);

  async function load(next: string | null) {
    setToken(next);
    if (!next) {
      setUser(null);
      return;
    }
    const data = await api<{ user: Member }>("me", { token: next });
    setUser(data.user);
  }

  useEffect(() => {
    getSecret(KEY)
      .then((stored) => load(stored))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  async function persist(next: string, member: Member) {
    await setSecret(KEY, next);
    setToken(next);
    setUser(member);
  }

  const value: SessionValue = {
    ready,
    token,
    user,
    setUser,
    async signIn(email, password) {
      const data = await api<{ token: string; user: Member }>("auth/login", { method: "POST", body: { email, password } });
      await persist(data.token, data.user);
    },
    async register(name, email, password) {
      const data = await api<{ token: string; user: Member }>("auth/register", { method: "POST", body: { name, email, password } });
      await persist(data.token, data.user);
    },
    async signOut() {
      if (token) await api("auth/logout", { method: "POST", token }).catch(() => undefined);
      await deleteSecret(KEY);
      setToken(null);
      setUser(null);
    },
    async refresh() {
      if (token) await load(token);
    },
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("Session is missing.");
  return value;
}
