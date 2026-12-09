"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { signOutFirebase } from "./api";
import type { Admin, Socio } from "./padron";

// Kept in sessionStorage so a reload keeps the user in, and closing the tab logs out
export type Session = { role: "socio"; socio: Socio } | { role: "admin"; admin: Admin } | null;

interface Ctx {
  session: Session;
  // False until the stored session was read in the browser
  ready: boolean;
  signIn: (s: NonNullable<Session>) => void;
  signOut: () => void;
}

const SessionContext = createContext<Ctx | null>(null);
const KEY = "mutual-session";

function readStored(): Session {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(null);
  const [ready, setReady] = useState(false);

  // Read after mount: the server render has no sessionStorage
  useEffect(() => {
    setSession(readStored());
    setReady(true);
  }, []);

  // Stable callbacks: screens use them as effect dependencies
  const signIn = useCallback((s: NonNullable<Session>) => {
    setSession(s);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* storage unavailable: keep in memory */
    }
  }, []);

  const signOut = useCallback(() => {
    // Ends the admin's Firebase session; a no-op for socios
    void signOutFirebase();
    setSession(null);
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ session, ready, signIn, signOut }), [session, ready, signIn, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}

// Session of the given role, or null while loading or when it is missing
// (then it sends the user back to the login screen)
export function useRequireRole<R extends "socio" | "admin">(role: R) {
  const { session, ready } = useSession();
  const router = useRouter();
  const ok = session?.role === role;

  useEffect(() => {
    if (ready && !ok) router.replace("/");
  }, [ready, ok, router]);

  return ok ? (session as Extract<NonNullable<Session>, { role: R }>) : null;
}
