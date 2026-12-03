import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  IdCard,
  Instagram,
  LoaderCircle,
  Lock,
  Mail,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserRound,
} from "lucide-react";
import clsx from "clsx";
import { toast } from "sonner";
import { Aurora } from "@/components/Aurora";
import { Logo } from "@/components/Logo";
import { Countdown } from "@/components/Countdown";
import { Page } from "@/components/Page";
import { INSTITUTION, SOCIO, nextDrawDate } from "@/lib/demo";
import { useSession } from "@/lib/session";

type Role = "socio" | "admin";
type Status = "idle" | "loading" | "success";

export default function LoginPage() {
  const drawDate = useMemo(() => nextDrawDate(), []);

  return (
    <Page className="min-h-dvh lg:grid lg:grid-cols-[1.08fr_1fr]">
      <BrandPanel drawDate={drawDate} />

      <section className="relative flex min-h-dvh flex-col lg:min-h-0">
        <MobileHero drawDate={drawDate} />
        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <LoginForm />
        </div>
        <HelpFooter />
      </section>
    </Page>
  );
}

/* ------------------------------------------------------------------ */

function BrandPanel({ drawDate }: { drawDate: Date }) {
  return (
    <aside className="relative hidden overflow-hidden bg-pine-950 text-white lg:flex lg:flex-col">
      <Aurora />
      <div className="relative z-10 flex flex-1 flex-col justify-between p-10 xl:p-14">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/80 ring-1 ring-white/10 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,.2)]" />
            Portal del socio
          </span>
          <span className="text-xs font-medium text-white/40">{INSTITUTION.cuit}</span>
        </div>

        <div className="max-w-xl py-10">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <Logo size={132} halo />
          </motion.div>

          <motion.h1
            className="mt-12 font-display text-5xl font-bold leading-[1.02] tracking-tight xl:text-6xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Tu bono, tus sorteos y tus premios.
            <br />
            <span className="text-shine">En un solo lugar.</span>
          </motion.h1>

          <motion.p
            className="mt-6 max-w-md text-[17px] leading-relaxed text-white/65"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Consultá el estado de tus cuotas, enterate al instante si saliste sorteado y recibí los resultados por WhatsApp.
          </motion.p>

          <motion.div
            className="mt-10 max-w-sm rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/10 backdrop-blur-xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">Próximo sorteo</div>
                <div className="mt-0.5 text-sm text-white/70">
                  Sorteo N.º 32 ·{" "}
                  {drawDate.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })} · 11 h
                </div>
              </div>
              <Sparkles className="h-5 w-5 text-gold-400" />
            </div>
            <Countdown target={drawDate} />
          </motion.div>
        </div>

        <div className="flex items-end justify-between gap-8 border-t border-white/10 pt-6">
          <div className="max-w-md text-xs leading-relaxed text-white/40">
            {INSTITUTION.legal}
            <br />
            {INSTITUTION.igj}
          </div>
          <div className="flex shrink-0 gap-6 text-right">
            {[
              ["3.482", "socios"],
              ["148", "premios"],
              ["31", "sorteos"],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-2xl font-bold">{n}</div>
                <div className="text-[11px] uppercase tracking-wider text-white/45">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

function MobileHero({ drawDate }: { drawDate: Date }) {
  return (
    <div className="relative overflow-hidden rounded-b-[2rem] bg-pine-950 px-5 pb-6 pt-8 text-white lg:hidden">
      <Aurora />
      <div className="relative z-10 flex items-center gap-4">
        <Logo size={64} halo />
        <div className="min-w-0">
          <div className="font-display text-lg font-bold leading-tight">Centro de Suboficiales Retirados</div>
          <div className="text-sm text-white/60">{INSTITUTION.subtitle}</div>
        </div>
      </div>
      <div className="relative z-10 mt-6">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">Próximo sorteo · N.º 32</div>
        <Countdown target={drawDate} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function LoginForm() {
  const navigate = useNavigate();
  const { signIn } = useSession();
  const shake = useAnimationControls();

  const [role, setRole] = useState<Role>("socio");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  const switchRole = (r: Role) => {
    if (status !== "idle") return;
    setRole(r);
    setA("");
    setB("");
  };

  const fillExample = () => {
    if (role === "socio") {
      setA(SOCIO.bono);
      setB(SOCIO.documento.replace(/\D/g, ""));
    } else {
      setA("admin@centroretiradosgn.org.ar");
      setB("demo1234");
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;
    if (!a.trim() || !b.trim()) {
      shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
      toast.error("Completá los dos campos para continuar");
      return;
    }
    // Demo: any credentials are accepted after a short fake round-trip
    setStatus("loading");
    setTimeout(() => {
      setStatus("success");
      setTimeout(() => {
        if (role === "socio") {
          signIn({ role: "socio", bono: a.trim(), documento: b.trim() });
          navigate("/socio");
        } else {
          signIn({ role: "admin", email: a.trim() });
          navigate("/admin");
        }
      }, 650);
    }, 1100);
  };

  return (
    <motion.div className="w-full max-w-[420px]" animate={shake}>
      <div className="mb-8">
        <div className="eyebrow">Bienvenido</div>
        <h2 className="mt-2 font-display text-[34px] font-bold leading-tight tracking-tight text-pine-950">Ingresá a tu cuenta</h2>
        <AnimatePresence mode="wait">
          <motion.p
            key={role}
            className="mt-2 text-[15px] leading-relaxed text-ink-500"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {role === "socio"
              ? "Consultá el estado de tu bono y si saliste ganador en los sorteos."
              : "Accedé al panel para actualizar el padrón y enviar resultados."}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Role switch */}
      <div className="relative grid grid-cols-2 rounded-2xl bg-ivory-200/70 p-1 ring-1 ring-ink-900/5">
        {(
          [
            ["socio", "Socio", UserRound],
            ["admin", "Administrador", ShieldCheck],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            onClick={() => switchRole(value)}
            className={clsx(
              "relative z-10 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors",
              role === value ? "text-pine-950" : "text-ink-500 hover:text-ink-700"
            )}
          >
            {role === value && (
              <motion.span
                layoutId="role-pill"
                className="absolute inset-0 -z-10 rounded-xl bg-white shadow-soft ring-1 ring-ink-900/5"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={role}
            className="space-y-4"
            initial={{ opacity: 0, x: role === "socio" ? -12 : 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: role === "socio" ? 12 : -12 }}
            transition={{ duration: 0.22 }}
          >
            {role === "socio" ? (
              <>
                <Field id="bono" label="Número de bono" icon={<Ticket className="h-[18px] w-[18px]" />} value={a} onChange={setA} inputMode="numeric" autoComplete="off" />
                <Field
                  id="doc"
                  label="Documento"
                  hint="Sin puntos ni espacios"
                  icon={<IdCard className="h-[18px] w-[18px]" />}
                  value={b}
                  onChange={setB}
                  inputMode="numeric"
                  autoComplete="off"
                />
              </>
            ) : (
              <>
                <Field id="email" label="Email" type="email" icon={<Mail className="h-[18px] w-[18px]" />} value={a} onChange={setA} autoComplete="username" />
                <Field
                  id="pass"
                  label="Contraseña"
                  type={showPass ? "text" : "password"}
                  icon={<Lock className="h-[18px] w-[18px]" />}
                  value={b}
                  onChange={setB}
                  autoComplete="current-password"
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="grid h-9 w-9 place-items-center rounded-lg text-ink-400 transition hover:bg-ivory-100 hover:text-ink-700"
                      aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showPass ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                    </button>
                  }
                />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <button
          type="submit"
          disabled={status !== "idle"}
          className={clsx(
            "group relative flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl font-semibold text-white shadow-lift transition-all",
            status === "success" ? "bg-emerald-600" : "bg-pine-900 hover:bg-pine-800 active:scale-[.99]"
          )}
        >
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          <AnimatePresence mode="wait" initial={false}>
            {status === "idle" && (
              <motion.span key="idle" className="flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                Ingresar
                <ArrowRight className="h-[18px] w-[18px] text-gold-300 transition-transform group-hover:translate-x-1" />
              </motion.span>
            )}
            {status === "loading" && (
              <motion.span key="loading" className="flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <LoaderCircle className="h-[18px] w-[18px] animate-spin" />
                Verificando datos…
              </motion.span>
            )}
            {status === "success" && (
              <motion.span key="ok" className="flex items-center gap-2" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
                <Check className="h-5 w-5" strokeWidth={3} />
                ¡Listo!
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-gold-500/40 bg-gold-300/10 px-4 py-3">
        <div className="flex items-center gap-2 text-[13px] text-ink-700">
          <Sparkles className="h-4 w-4 shrink-0 text-gold-600" />
          <span>Demo: se acepta cualquier dato.</span>
        </div>
        <button type="button" onClick={fillExample} className="shrink-0 text-[13px] font-semibold text-pine-700 underline decoration-pine-300 underline-offset-4 hover:text-pine-900">
          Usar ejemplo
        </button>
      </div>
    </motion.div>
  );
}

function Field({
  id,
  label,
  hint,
  icon,
  value,
  onChange,
  type = "text",
  inputMode,
  autoComplete,
  trailing,
}: {
  id: string;
  label: string;
  hint?: string;
  icon: ReactNode;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  inputMode?: "numeric" | "text" | "email";
  autoComplete?: string;
  trailing?: ReactNode;
}) {
  return (
    <div>
      <div className="group relative flex items-center rounded-2xl bg-white shadow-soft ring-1 ring-ink-900/[0.08] transition focus-within:ring-2 focus-within:ring-pine-500">
        <span className="pointer-events-none pl-4 text-ink-400 transition group-focus-within:text-pine-600">{icon}</span>
        <div className="relative flex-1">
          <input
            id={id}
            type={type}
            inputMode={inputMode}
            autoComplete={autoComplete}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder=" "
            className="peer h-14 w-full bg-transparent px-3 pb-1.5 pt-5 text-[15px] font-semibold text-ink-900 outline-none placeholder:text-transparent"
          />
          <label
            htmlFor={id}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[15px] text-ink-400 transition-all peer-focus:top-[15px] peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-pine-600 peer-[:not(:placeholder-shown)]:top-[15px] peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-semibold"
          >
            {label}
          </label>
        </div>
        {trailing && <span className="pr-2">{trailing}</span>}
      </div>
      {hint && <p className="mt-1.5 pl-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

function HelpFooter() {
  return (
    <footer className="px-4 pb-6 sm:px-8">
      <div className="mx-auto flex max-w-[420px] flex-col gap-3 sm:flex-row lg:max-w-none lg:justify-center">
        <a
          href={INSTITUTION.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-soft ring-1 ring-ink-900/5 transition hover:-translate-y-0.5 hover:shadow-lift lg:max-w-xs"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#25D366]/12 text-[#128C7E]">
            <MessageCircle className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-ink-900">{INSTITUTION.whatsapp}</span>
            <span className="block text-xs text-ink-500">{INSTITUTION.whatsappHours}</span>
          </span>
        </a>
        <a
          href={INSTITUTION.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-soft ring-1 ring-ink-900/5 transition hover:-translate-y-0.5 hover:shadow-lift lg:max-w-xs"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#f9ce34]/20 via-[#ee2a7b]/15 to-[#6228d7]/20 text-[#c13584]">
            <Instagram className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold text-ink-900">{INSTITUTION.instagram}</span>
            <span className="block text-xs text-ink-500">Novedades y sorteos en vivo</span>
          </span>
        </a>
      </div>
      <p className="mt-5 text-center text-[11px] text-ink-400 lg:hidden">{INSTITUTION.igj} · {INSTITUTION.cuit}</p>
    </footer>
  );
}
