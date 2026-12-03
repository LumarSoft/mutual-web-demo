import { useEffect, useMemo, useState, type FormEvent, type MouseEvent } from "react";
import { Navigate } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import confetti from "canvas-confetti";
import clsx from "clsx";
import { toast } from "sonner";
import {
  BadgeCheck,
  BellRing,
  CalendarClock,
  Check,
  CircleHelp,
  Gift,
  Instagram,
  LoaderCircle,
  MessageCircle,
  PartyPopper,
  RefreshCw,
  Smartphone,
  Trophy,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { PseudoQR } from "@/components/PseudoQR";
import { Countdown } from "@/components/Countdown";
import { Page, tile } from "@/components/Page";
import { INSTITUTION, SOCIO, nextDrawDate } from "@/lib/demo";
import { useSession } from "@/lib/session";

export default function SocioPage() {
  const { session } = useSession();
  const drawDate = useMemo(() => nextDrawDate(), []);

  if (!session || session.role !== "socio") return <Navigate to="/" replace />;

  const bono = session.bono.replace(/\D/g, "").padStart(6, "0").slice(-6) || SOCIO.bono;
  const today = new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Page className="min-h-dvh pb-16">
      <AppHeader who={`${SOCIO.nombre} ${SOCIO.apellido}`} initials="RF" />

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="eyebrow first-letter:uppercase">{today}</div>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-pine-950 sm:text-5xl">
              Hola, {SOCIO.nombre}
            </h1>
            <p className="mt-2 max-w-xl text-ink-500">
              Este es el estado de tu bono. Si necesitás modificar algún dato, escribinos por WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip tone="green" icon={<BadgeCheck className="h-4 w-4" />}>Cuotas al día</Chip>
            <Chip tone="gold" icon={<Trophy className="h-4 w-4" />}>Ganador × {SOCIO.premios.length}</Chip>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          <motion.div className="lg:col-span-7" variants={tile} initial="hidden" animate="show" custom={0}>
            <BonoTicket bono={bono} />
          </motion.div>
          <motion.div className="lg:col-span-5" variants={tile} initial="hidden" animate="show" custom={1}>
            <PremiosCard />
          </motion.div>

          <motion.div className="lg:col-span-5" variants={tile} initial="hidden" animate="show" custom={2}>
            <CuotasCard />
          </motion.div>
          <motion.div className="lg:col-span-4" variants={tile} initial="hidden" animate="show" custom={3}>
            <SorteoCard drawDate={drawDate} />
          </motion.div>
          <motion.div className="lg:col-span-3" variants={tile} initial="hidden" animate="show" custom={4}>
            <SyncCard />
          </motion.div>

          <motion.div className="lg:col-span-7" variants={tile} initial="hidden" animate="show" custom={5}>
            <WhatsappCard />
          </motion.div>
          <motion.div className="lg:col-span-5" variants={tile} initial="hidden" animate="show" custom={6}>
            <AyudaCard />
          </motion.div>
        </div>
      </main>
    </Page>
  );
}

/* ------------------------------------------------------------------ */

function Chip({ tone, icon, children }: { tone: "green" | "gold"; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold ring-1",
        tone === "green" ? "bg-pine-50 text-pine-700 ring-pine-200" : "bg-gold-300/25 text-gold-600 ring-gold-400/40"
      )}
    >
      {icon}
      {children}
    </span>
  );
}

function BonoTicket({ bono }: { bono: string }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  const docMasked = SOCIO.documento.replace(/^(\d{2})\.(\d{3})/, "$1.•••");

  return (
    <div className="h-full [perspective:1200px]" onMouseMove={onMove} onMouseLeave={reset}>
      <motion.div
        style={{ rotateX: rx, rotateY: ry }}
        className="relative flex h-full min-h-[260px] overflow-hidden rounded-3xl bg-pine-950 text-white shadow-lift"
      >
        {/* background art */}
        <div aria-hidden className="absolute inset-0">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-pine-500/40 blur-3xl" />
          <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-celeste-400/20 blur-3xl" />
          <svg className="absolute inset-0 h-full w-full opacity-[0.08]" aria-hidden>
            <defs>
              <pattern id="guilloche" width="28" height="28" patternUnits="userSpaceOnUse">
                <circle cx="14" cy="14" r="13" fill="none" stroke="#fff" strokeWidth=".6" />
                <circle cx="0" cy="0" r="13" fill="none" stroke="#fff" strokeWidth=".6" />
                <circle cx="28" cy="28" r="13" fill="none" stroke="#fff" strokeWidth=".6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#guilloche)" />
          </svg>
          <motion.div
            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent"
            style={{ left: glareX, x: "-50%" }}
          />
        </div>

        {/* main */}
        <div className="relative flex flex-1 flex-col justify-between p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300">Bono contribución</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80 ring-1 ring-white/15">
              Vigente 2026
            </span>
          </div>

          <div className="my-6">
            <div className="text-xs text-white/50">Número de bono</div>
            <div className="mt-1 font-mono text-5xl font-bold tracking-[0.12em] sm:text-6xl">
              <span className="text-shine">{bono}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <TicketField label="Titular" value={`${SOCIO.apellido}, ${SOCIO.nombre}`} />
            <TicketField label="Documento" value={docMasked} mono />
            <TicketField label="Cuotas" value={`${SOCIO.cuotasPagas} de ${SOCIO.cuotasTotales}`} className="hidden sm:block" />
          </div>
        </div>

        {/* stub */}
        <div className="relative hidden w-40 shrink-0 flex-col items-center justify-center gap-3 border-l-2 border-dashed border-white/15 p-5 sm:flex">
          <span className="absolute -left-[11px] -top-3 h-6 w-5 rounded-full bg-ivory-100" />
          <span className="absolute -bottom-3 -left-[11px] h-6 w-5 rounded-full bg-ivory-100" />
          <div className="rounded-xl bg-white p-2">
            <PseudoQR seed={bono} />
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-white/50">Participa</div>
            <div className="font-display text-sm font-bold">Sorteo N.º 32</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function TicketField({ label, value, mono, className }: { label: string; value: string; mono?: boolean; className?: string }) {
  return (
    <div className={className}>
      <div className="text-[11px] uppercase tracking-wider text-white/45">{label}</div>
      <div className={clsx("mt-0.5 truncate text-[15px] font-semibold", mono && "font-mono")}>{value}</div>
    </div>
  );
}

function PremiosCard() {
  useEffect(() => {
    const key = "mutual-demo-confetti";
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    const t = setTimeout(() => {
      const colors = ["#d9b85c", "#74acdf", "#2d7d55", "#ffffff"];
      confetti({ particleCount: 90, spread: 70, origin: { x: 0.75, y: 0.35 }, colors, disableForReducedMotion: true });
      setTimeout(() => confetti({ particleCount: 60, spread: 100, origin: { x: 0.6, y: 0.3 }, colors, disableForReducedMotion: true }), 250);
    }, 700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative h-full overflow-hidden rounded-3xl bg-gradient-to-br from-gold-300 via-gold-400 to-gold-500 p-6 text-pine-950 shadow-glow sm:p-7">
      <div aria-hidden className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/30 blur-2xl" />
      <Trophy aria-hidden className="absolute -bottom-6 -right-4 h-40 w-40 rotate-12 text-pine-950/[0.07]" strokeWidth={1.5} />
      <div className="relative">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-pine-950 text-gold-300">
            <PartyPopper className="h-5 w-5" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-pine-900/70">Tus premios</span>
        </div>
        <h3 className="mt-4 font-display text-[28px] font-bold leading-tight">¡Saliste ganador {SOCIO.premios.length} veces!</h3>
        <p className="mt-1 text-sm text-pine-950/70">Felicitaciones. Coordiná la entrega con la comisión.</p>
        <ul className="mt-5 space-y-2.5">
          {SOCIO.premios.map((p, i) => (
            <motion.li
              key={p.titulo}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.12 }}
              className="flex items-center gap-3 rounded-2xl bg-white/55 p-3 ring-1 ring-white/60 backdrop-blur"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-gold-600 shadow-sm">
                <Gift className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.titulo}</span>
                <span className="block text-xs text-pine-950/60">{p.sorteo}</span>
              </span>
              <Check className="h-4 w-4 shrink-0 text-pine-700" strokeWidth={3} />
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CuotasCard() {
  const { cuotasPagas: pagas, cuotasTotales: total } = SOCIO;
  const pendientes = total - pagas;
  const r = 52;
  const c = 2 * Math.PI * r;
  const meses = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

  return (
    <div className="card h-full p-6 sm:p-7">
      <div className="eyebrow">Estado de cuotas</div>
      <div className="mt-4 flex items-center gap-6">
        <div className="relative h-32 w-32 shrink-0">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r={r} fill="none" stroke="#ebe6d9" strokeWidth="12" />
            <motion.circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke="url(#ring)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={c}
              initial={{ strokeDashoffset: c }}
              animate={{ strokeDashoffset: c * (1 - pagas / total) }}
              transition={{ delay: 0.4, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
            <defs>
              <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#4a9a6f" />
                <stop offset="1" stopColor="#123d2b" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <div className="font-display text-3xl font-bold text-pine-950">{Math.round((pagas / total) * 100)}%</div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">pagado</div>
            </div>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          <Stat dot="bg-pine-600" label="Cuotas pagas" value={pagas} />
          <Stat dot="bg-ivory-200 ring-1 ring-ink-900/10" label="Cuotas pendientes" value={pendientes} />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-12 gap-1.5">
        {meses.map((m, i) => (
          <div key={i} className="text-center">
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.5 + i * 0.04 }}
              className={clsx("h-7 origin-bottom rounded-md", i < pagas ? "bg-pine-600" : "bg-ivory-200 ring-1 ring-inset ring-ink-900/5")}
            />
            <div className="mt-1 text-[10px] font-semibold text-ink-400">{m}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ dot, label, value }: { dot: string; label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-ivory-50 px-4 py-3 ring-1 ring-ink-900/5">
      <span className="flex items-center gap-2 text-sm text-ink-500">
        <span className={clsx("h-2.5 w-2.5 rounded-full", dot)} />
        {label}
      </span>
      <span className="font-display text-xl font-bold text-pine-950">{value}</span>
    </div>
  );
}

function SorteoCard({ drawDate }: { drawDate: Date }) {
  return (
    <div className="card flex h-full flex-col p-6 sm:p-7">
      <div className="flex items-center justify-between">
        <div className="eyebrow">Próximo sorteo</div>
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
      </div>
      <div className="mt-3 font-display text-2xl font-bold text-pine-950">Sorteo N.º 32</div>
      <div className="mt-1 text-sm text-ink-500 first-letter:uppercase">
        {drawDate.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })} · 11 h · Vivo en Instagram
      </div>
      <div className="mb-5 mt-5">
        <Countdown target={drawDate} tone="light" />
      </div>
      <button
        onClick={() => toast.success("Te vamos a avisar 1 hora antes del sorteo")}
        className="mt-auto flex items-center justify-center gap-2 rounded-2xl bg-ivory-100 py-3 text-sm font-semibold text-pine-800 ring-1 ring-ink-900/5 transition hover:bg-pine-50"
      >
        <CalendarClock className="h-4 w-4" />
        Recordármelo
      </button>
    </div>
  );
}

function SyncCard() {
  return (
    <div className="card flex h-full flex-col justify-between gap-6 p-6 sm:p-7">
      <div>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-celeste-300/30 text-celeste-500">
          <RefreshCw className="h-5 w-5" />
        </span>
        <div className="eyebrow mt-5">Última actualización</div>
        <div className="mt-1 font-display text-2xl font-bold text-pine-950">{SOCIO.ultimaActualizacion}</div>
      </div>
      <p className="text-sm leading-relaxed text-ink-500">Tus datos se sincronizan con el padrón oficial cada mes.</p>
    </div>
  );
}

function WhatsappCard() {
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"edit" | "saving" | "saved">("edit");

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 8) {
      toast.error("El número debe tener al menos 8 dígitos");
      return;
    }
    setState("saving");
    setTimeout(() => {
      setState("saved");
      toast.success("¡Listo! Vas a recibir los resultados por WhatsApp");
    }, 1000);
  };

  return (
    <div className="card relative h-full overflow-hidden p-6 sm:p-7">
      <div className="grid gap-6 md:grid-cols-[1fr_220px] md:items-center">
        <div>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#25D366]/15 text-[#128C7E]">
            <BellRing className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-bold text-pine-950">Resultados en tu WhatsApp</h3>
          <p className="mt-1 text-sm text-ink-500">Dejanos tu celular y te avisamos apenas termine cada sorteo.</p>

          {state === "saved" ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-pine-50 px-4 py-3 ring-1 ring-pine-200"
            >
              <span className="flex items-center gap-2.5 font-semibold text-pine-800">
                <Check className="h-4 w-4" strokeWidth={3} />
                +54 {phone}
              </span>
              <button onClick={() => setState("edit")} className="text-sm font-semibold text-pine-700 underline underline-offset-4">
                Cambiar
              </button>
            </motion.div>
          ) : (
            <form onSubmit={save} className="mt-5 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
              <label className="flex h-12 flex-auto items-center rounded-2xl bg-ivory-50 ring-1 ring-ink-900/10 focus-within:ring-2 focus-within:ring-pine-500">
                <span className="flex items-center gap-1.5 border-r border-ink-900/10 px-3 text-sm font-semibold text-ink-500">
                  <Smartphone className="h-4 w-4" /> +54
                </span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  placeholder="341 569 0470"
                  aria-label="Número de celular"
                  className="h-full min-w-0 flex-1 bg-transparent px-3 font-semibold outline-none placeholder:font-normal placeholder:text-ink-400"
                />
              </label>
              <button
                disabled={state === "saving"}
                className="flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#128C7E] px-5 text-sm font-semibold text-white transition hover:bg-[#0f7a6e]"
              >
                {state === "saving" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                Activar avisos
              </button>
            </form>
          )}
        </div>

        {/* message preview */}
        <div className="hidden rounded-[1.6rem] bg-[#e7ded3] p-3 shadow-inner ring-1 ring-ink-900/5 md:block">
          <div className="mb-2 flex items-center gap-2 px-1">
            <img src="/logo.png" alt="" className="h-6 w-6 rounded-full bg-white p-0.5" />
            <span className="text-[11px] font-bold text-ink-700">Centro Retirados GN</span>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.9, type: "spring", stiffness: 260, damping: 20 }}
            className="rounded-2xl rounded-tl-sm bg-white p-3 text-[12px] leading-snug text-ink-700 shadow-sm"
          >
            <b>Resultados Sorteo N.º 31</b> 🎉
            <br />
            1.º premio: bono <b>048213</b>
            <br />
            ¡Felicitaciones a los ganadores!
            <div className="mt-1 text-right text-[10px] text-ink-400">11:42 ✓✓</div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function AyudaCard() {
  return (
    <div className="relative h-full overflow-hidden rounded-3xl bg-pine-900 p-6 text-white shadow-lift sm:p-7">
      <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-pine-500/40 blur-3xl" />
      <div className="relative">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-gold-300 ring-1 ring-white/15">
          <CircleHelp className="h-5 w-5" />
        </span>
        <h3 className="mt-4 font-display text-2xl font-bold">¿Algún dato no coincide?</h3>
        <p className="mt-1 text-sm text-white/65">Comunicate con soporte y lo corregimos. {INSTITUTION.whatsappHours}.</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <a
            href={INSTITUTION.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white py-3 text-sm font-semibold text-pine-900 transition hover:bg-gold-300"
          >
            <MessageCircle className="h-4 w-4" />
            {INSTITUTION.whatsapp}
          </a>
          <a
            href={INSTITUTION.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 text-sm font-semibold ring-1 ring-white/15 transition hover:bg-white/15"
          >
            <Instagram className="h-4 w-4" />
            Instagram
          </a>
        </div>
      </div>
    </div>
  );
}
