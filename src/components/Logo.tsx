"use client";

import clsx from "clsx";

export function Logo({ size = 48, halo = false, className }: { size?: number; halo?: boolean; className?: string }) {
  return (
    <div className={clsx("relative shrink-0", className)} style={{ width: size, height: size }}>
      {halo && (
        <>
          <div className="absolute -inset-6 rounded-full bg-gold-400/20 blur-2xl" />
          <div
            className="absolute -inset-3 animate-spin-slow rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0 20%, rgba(217,184,92,.7) 30%, transparent 40% 70%, rgba(116,172,223,.6) 80%, transparent 90%)",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
              WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
            }}
          />
        </>
      )}
      <div className="relative grid h-full w-full place-items-center rounded-full bg-white shadow-lift ring-1 ring-black/5">
        <img src="/logo.png" alt="Escudo del Centro de Suboficiales Retirados" className="h-[88%] w-[88%] object-contain" />
      </div>
    </div>
  );
}
