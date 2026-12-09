"use client";

import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import { startAnalytics } from "@/lib/firebase";
import { SessionProvider } from "@/lib/session";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    startAnalytics().catch(() => {
      /* analytics is optional */
    });
  }, []);

  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-center"
        richColors
        toastOptions={{ style: { fontFamily: "var(--font-sans), sans-serif", borderRadius: 16 } }}
      />
    </SessionProvider>
  );
}
