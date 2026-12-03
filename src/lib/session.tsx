import { createContext, useContext, useState, type ReactNode } from "react";

// Demo only: nothing is validated or persisted beyond the browser tab
type Session =
  | { role: "socio"; bono: string; documento: string }
  | { role: "admin"; email: string }
  | null;

interface Ctx {
  session: Session;
  signIn: (s: NonNullable<Session>) => void;
  signOut: () => void;
}

const SessionContext = createContext<Ctx | null>(null);
const KEY = "mutual-demo-session";

function readStored(): Session {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(readStored);

  const signIn = (s: NonNullable<Session>) => {
    setSession(s);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* storage unavailable: keep in memory */
    }
  };

  const signOut = () => {
    setSession(null);
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  };

  return (
    <SessionContext.Provider value={{ session, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
