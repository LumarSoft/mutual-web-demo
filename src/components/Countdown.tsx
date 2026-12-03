import { useEffect, useState } from "react";
import clsx from "clsx";

export function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

export function Countdown({ target, tone = "dark" }: { target: Date; tone?: "dark" | "light" }) {
  const t = useCountdown(target);
  const parts = [
    { v: t.days, l: "días" },
    { v: t.hours, l: "horas" },
    { v: t.minutes, l: "min" },
    { v: t.seconds, l: "seg" },
  ];
  return (
    <div className="grid grid-cols-4 gap-2">
      {parts.map((p) => (
        <div
          key={p.l}
          className={clsx(
            "rounded-2xl px-2 py-2.5 text-center",
            tone === "dark" ? "bg-white/[0.07] ring-1 ring-white/10" : "bg-ivory-100 ring-1 ring-ink-900/5"
          )}
        >
          <div
            className={clsx(
              "font-mono text-2xl font-bold tabular-nums leading-none",
              tone === "dark" ? "text-white" : "text-pine-900"
            )}
          >
            {String(p.v).padStart(2, "0")}
          </div>
          <div className={clsx("mt-1 text-[10px] font-semibold uppercase tracking-wider", tone === "dark" ? "text-white/50" : "text-ink-400")}>
            {p.l}
          </div>
        </div>
      ))}
    </div>
  );
}
