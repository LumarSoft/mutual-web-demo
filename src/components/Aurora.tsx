"use client";

// Slow moving color fields used behind the dark green surfaces
export function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-1/4 -top-1/4 h-[70%] w-[70%] animate-drift rounded-full bg-pine-500/40 blur-[110px]" />
      <div className="absolute -right-1/4 top-1/4 h-[60%] w-[60%] animate-drift-slow rounded-full bg-celeste-400/25 blur-[120px]" />
      <div className="absolute -bottom-1/4 left-1/4 h-[55%] w-[55%] animate-drift rounded-full bg-gold-500/20 blur-[120px]" />
      <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div className="grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />
    </div>
  );
}
