"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { INSTITUTION } from "@/lib/institution";
import { Logo } from "./Logo";
import type { ReactNode } from "react";

export function AppHeader({ who, initials, extra }: { who: string; initials: string; extra?: ReactNode }) {
  const { signOut } = useSession();
  const router = useRouter();
  return (
    <header className="sticky top-0 z-30 border-b border-ink-900/[0.06] bg-ivory-100/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Logo size={38} />
        <div className="min-w-0 leading-tight">
          <div className="truncate font-display text-[15px] font-bold text-pine-900">Centro de Suboficiales Retirados</div>
          <div className="truncate text-xs text-ink-500">{INSTITUTION.subtitle}</div>
        </div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {extra}
          <div className="hidden items-center gap-2.5 rounded-full bg-white py-1 pl-1 pr-3.5 shadow-soft ring-1 ring-ink-900/5 sm:flex">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-pine-600 to-pine-900 text-xs font-bold text-white">
              {initials}
            </div>
            <span className="text-sm font-semibold text-ink-700">{who}</span>
          </div>
          <button
            onClick={() => {
              signOut();
              router.replace("/");
            }}
            className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink-500 shadow-soft ring-1 ring-ink-900/5 transition hover:text-red-600 hover:ring-red-200"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
