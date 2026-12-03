import { useMemo, useRef, useState, type DragEvent } from "react";
import { Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { toast } from "sonner";
import {
  Check,
  CloudUpload,
  Download,
  FileSpreadsheet,
  FileText,
  LoaderCircle,
  Megaphone,
  Paperclip,
  QrCode,
  Search,
  Send,
  Sparkles,
  TrendingUp,
  Users,
  Wifi,
  X,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { CountUp } from "@/components/CountUp";
import { Page, tile } from "@/components/Page";
import { PseudoQR } from "@/components/PseudoQR";
import { Sparkline } from "@/components/Sparkline";
import { CARGAS, COBRANZA, GANADORES, KPIS } from "@/lib/demo";
import { useSession } from "@/lib/session";

export default function AdminPage() {
  const { session } = useSession();
  if (!session || session.role !== "admin") return <Navigate to="/" replace />;

  const hour = new Date().getHours();
  const greeting = hour < 13 ? "Buen día" : hour < 20 ? "Buenas tardes" : "Buenas noches";

  return (
    <Page className="min-h-dvh pb-16">
      <AppHeader
        who="Administración"
        initials="AD"
        extra={
          <span className="hidden items-center gap-1.5 rounded-full bg-pine-50 px-3 py-1.5 text-xs font-semibold text-pine-700 ring-1 ring-pine-200 md:inline-flex">
            <Wifi className="h-3.5 w-3.5" /> Bot de WhatsApp conectado
          </span>
        }
      />

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="eyebrow">Panel de administración</div>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-pine-950 sm:text-5xl">{greeting}, equipo</h1>
            <p className="mt-2 text-ink-500">Así viene el padrón este mes.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => toast.success("Padrón exportado (demo)")}
              className="flex h-11 items-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-ink-700 shadow-soft ring-1 ring-ink-900/5 transition hover:ring-ink-900/15"
            >
              <Download className="h-4 w-4" /> Exportar
            </button>
            <button
              onClick={() => toast("Sorteo N.º 32 programado para el sábado 11 h", { icon: "🎟️" })}
              className="flex h-11 items-center gap-2 rounded-2xl bg-pine-900 px-4 text-sm font-semibold text-white shadow-lift transition hover:bg-pine-800"
            >
              <Sparkles className="h-4 w-4 text-gold-300" /> Nuevo sorteo
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {KPIS.map((k, i) => (
            <motion.div key={k.label} className="card p-5" variants={tile} initial="hidden" animate="show" custom={i}>
              <div className="eyebrow">{k.label}</div>
              <div className="mt-2 flex items-baseline gap-1 font-display text-3xl font-bold text-pine-950 sm:text-4xl">
                <CountUp to={k.value} delay={0.1 * i} />
                {k.suffix && <span className="text-2xl">{k.suffix}</span>}
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-pine-600">
                <TrendingUp className="h-3.5 w-3.5" /> {k.delta}
              </div>
              <div className="mt-3">
                <Sparkline data={k.trend} color={i === 3 ? "#c39a35" : i === 2 ? "#128C7E" : "#2d7d55"} />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          <motion.div className="lg:col-span-7" variants={tile} initial="hidden" animate="show" custom={4}>
            <UploadCard />
          </motion.div>
          <motion.div className="lg:col-span-5" variants={tile} initial="hidden" animate="show" custom={5}>
            <CobranzaCard />
          </motion.div>
          <motion.div className="lg:col-span-12" variants={tile} initial="hidden" animate="show" custom={6}>
            <BroadcastCard />
          </motion.div>
          <motion.div className="lg:col-span-12" variants={tile} initial="hidden" animate="show" custom={7}>
            <WinnersCard />
          </motion.div>
        </div>
      </main>
    </Page>
  );
}

/* ------------------------------------------------------------------ */

const STEPS = ["Leyendo archivo", "Validando 3.482 filas", "Actualizando socios y premios", "Padrón actualizado"];

function UploadCard() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [step, setStep] = useState(-1);
  const [history, setHistory] = useState(CARGAS);

  const pick = (f?: File | null) => {
    if (!f) return;
    if (!/\.xlsx?$/i.test(f.name)) {
      toast.error("Elegí un archivo Excel (.xlsx o .xls)");
      return;
    }
    setFile(f);
    setStep(-1);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    pick(e.dataTransfer.files?.[0]);
  };

  // Demo: walks through the steps without reading the file
  const process = () => {
    if (!file) return;
    STEPS.forEach((_, i) => setTimeout(() => setStep(i), 200 + i * 900));
    setTimeout(() => {
      toast.success("Padrón actualizado: 3.482 socios");
      setHistory((h) => [{ archivo: file.name, filas: 3482, fecha: "Recién", estado: "ok" as const }, ...h].slice(0, 4));
    }, 200 + (STEPS.length - 1) * 900);
  };

  const reset = () => {
    setFile(null);
    setStep(-1);
  };

  const busy = step >= 0 && step < STEPS.length - 1;
  const done = step === STEPS.length - 1;

  return (
    <div className="card h-full p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="eyebrow">Padrón de socios</div>
          <h3 className="mt-1 font-display text-2xl font-bold text-pine-950">Actualizar desde Excel</h3>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-pine-50 text-pine-600">
          <FileSpreadsheet className="h-5 w-5" />
        </span>
      </div>

      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          onClick={() => input.current?.click()}
          className={clsx(
            "mt-5 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition",
            drag ? "border-pine-500 bg-pine-50" : "border-ink-900/10 bg-ivory-50 hover:border-pine-300 hover:bg-pine-50/40"
          )}
        >
          <motion.span
            animate={drag ? { y: -6, scale: 1.08 } : { y: 0, scale: 1 }}
            className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-pine-600 shadow-soft ring-1 ring-ink-900/5"
          >
            <CloudUpload className="h-7 w-7" />
          </motion.span>
          <div className="mt-4 font-semibold text-ink-900">Arrastrá el Excel acá o hacé clic para elegirlo</div>
          <div className="mt-1 text-sm text-ink-400">.xlsx o .xls · hasta 10 MB</div>
          <input ref={input} type="file" accept=".xlsx,.xls" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        </div>
      ) : (
        <div className="mt-5 rounded-3xl bg-ivory-50 p-5 ring-1 ring-ink-900/5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#1d6f42] text-white">
              <FileSpreadsheet className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{file.name}</div>
              <div className="text-xs text-ink-400">{(file.size / 1024).toFixed(0)} KB</div>
            </div>
            {!busy && (
              <button onClick={reset} className="grid h-9 w-9 place-items-center rounded-lg text-ink-400 hover:bg-white hover:text-ink-700" aria-label="Quitar archivo">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {step >= 0 && (
            <div className="mt-5">
              <div className="h-2 overflow-hidden rounded-full bg-ivory-200">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-pine-400 to-pine-700"
                  animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                />
              </div>
              <ul className="mt-4 space-y-2">
                {STEPS.map((s, i) => (
                  <li key={s} className={clsx("flex items-center gap-2.5 text-sm transition", i <= step ? "text-ink-900" : "text-ink-400")}>
                    {i < step || done ? (
                      <Check className="h-4 w-4 text-pine-600" strokeWidth={3} />
                    ) : i === step ? (
                      <LoaderCircle className="h-4 w-4 animate-spin text-pine-600" />
                    ) : (
                      <span className="mx-[5px] h-1.5 w-1.5 rounded-full bg-ink-400/50" />
                    )}
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step < 0 && (
            <button onClick={process} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-pine-900 font-semibold text-white transition hover:bg-pine-800">
              <CloudUpload className="h-4 w-4" /> Procesar y actualizar
            </button>
          )}
          {done && (
            <button onClick={reset} className="mt-5 h-11 w-full rounded-2xl bg-white text-sm font-semibold text-pine-800 ring-1 ring-ink-900/10 hover:bg-pine-50">
              Subir otro archivo
            </button>
          )}
        </div>
      )}

      <div className="mt-6">
        <div className="eyebrow mb-2">Últimas cargas</div>
        <ul className="divide-y divide-ink-900/5">
          <AnimatePresence initial={false}>
            {history.map((c) => (
              <motion.li
                key={c.archivo + c.fecha}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="flex items-center gap-3 py-2.5 text-sm"
              >
                <FileSpreadsheet className="h-4 w-4 shrink-0 text-ink-400" />
                <span className="min-w-0 flex-1 truncate font-medium text-ink-700">{c.archivo}</span>
                <span className="hidden text-ink-400 sm:inline">{c.filas.toLocaleString("es-AR")} filas</span>
                <span className="w-24 text-right text-ink-400">{c.fecha}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}

function CobranzaCard() {
  const max = 100;
  return (
    <div className="card flex h-full flex-col p-6 sm:p-7">
      <div className="eyebrow">Cobranza</div>
      <h3 className="mt-1 font-display text-2xl font-bold text-pine-950">Bonos al día por mes</h3>
      <div className="mt-6 flex flex-1 items-end gap-3" style={{ minHeight: 200 }}>
        {COBRANZA.map((m, i) => {
          const last = i === COBRANZA.length - 1;
          return (
            <div key={m.mes} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className={clsx("text-xs font-bold", last ? "text-pine-800" : "text-ink-400")}>{m.valor}%</span>
              <motion.div
                className={clsx("w-full rounded-xl", last ? "bg-gradient-to-t from-pine-800 to-pine-500" : "bg-pine-100")}
                initial={{ height: 0 }}
                animate={{ height: `${(m.valor / max) * 160}px` }}
                transition={{ delay: 0.4 + i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className="text-xs font-semibold text-ink-500">{m.mes}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-5 rounded-2xl bg-pine-50 px-4 py-3 text-sm text-pine-800 ring-1 ring-pine-100">
        <b>+20 puntos</b> desde junio. Noviembre es el mejor mes del año.
      </div>
    </div>
  );
}

function BroadcastCard() {
  const [msg, setMsg] = useState("¡Ya están los resultados del Sorteo N.º 31! 🎉\nRevisá si saliste ganador ingresando con tu número de bono.");
  const [pdf, setPdf] = useState<string | null>("resultados_sorteo_31.pdf");
  const [audience, setAudience] = useState<"todos" | "ganadores">("todos");
  const [sent, setSent] = useState<number | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const total = audience === "todos" ? 2104 : 24;

  const send = () => {
    if (!msg.trim() && !pdf) {
      toast.error("Escribí un mensaje o adjuntá un PDF");
      return;
    }
    setSent(0);
    const start = performance.now();
    const dur = 2600;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setSent(Math.round(total * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
      else {
        toast.success(`Mensaje enviado a ${total.toLocaleString("es-AR")} socios`);
        setTimeout(() => setSent(null), 1200);
      }
    };
    requestAnimationFrame(tick);
  };

  return (
    <div className="card overflow-hidden">
      <div className="grid lg:grid-cols-[1fr_360px]">
        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="eyebrow">Difusión</div>
              <h3 className="mt-1 font-display text-2xl font-bold text-pine-950">Enviar resultados por WhatsApp</h3>
            </div>
            <button
              onClick={() => setQrOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-ivory-100 px-3 py-2 text-sm font-semibold text-ink-700 ring-1 ring-ink-900/5 hover:bg-ivory-200"
            >
              <QrCode className="h-4 w-4" /> Vincular bot
            </button>
          </div>

          <div className="mt-5 inline-grid grid-cols-2 rounded-2xl bg-ivory-100 p-1 ring-1 ring-ink-900/5">
            {(
              [
                ["todos", "Todos los socios", 2104],
                ["ganadores", "Solo ganadores", 24],
              ] as const
            ).map(([v, l, n]) => (
              <button
                key={v}
                onClick={() => setAudience(v)}
                className={clsx("relative rounded-xl px-4 py-2 text-sm font-semibold transition", audience === v ? "text-pine-950" : "text-ink-500")}
              >
                {audience === v && <motion.span layoutId="aud" className="absolute inset-0 rounded-xl bg-white shadow-soft" />}
                <span className="relative">
                  {l} <span className="text-ink-400">· {n.toLocaleString("es-AR")}</span>
                </span>
              </button>
            ))}
          </div>

          <label className="mt-4 block">
            <span className="sr-only">Mensaje</span>
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              rows={4}
              placeholder="Escribí el mensaje…"
              className="w-full resize-none rounded-2xl bg-ivory-50 p-4 text-[15px] leading-relaxed outline-none ring-1 ring-ink-900/10 focus:ring-2 focus:ring-pine-500"
            />
          </label>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {pdf ? (
              <span className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-100">
                <FileText className="h-4 w-4" /> {pdf}
                <button onClick={() => setPdf(null)} aria-label="Quitar PDF" className="text-red-400 hover:text-red-700">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-ivory-100 px-3 py-2 text-sm font-semibold text-ink-700 ring-1 ring-ink-900/5 hover:bg-ivory-200"
              >
                <Paperclip className="h-4 w-4" /> Adjuntar PDF
              </button>
            )}
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => setPdf(e.target.files?.[0]?.name ?? null)} />
            <span className="ml-auto text-xs text-ink-400">{msg.length} caracteres</span>
          </div>

          <button
            onClick={send}
            disabled={sent !== null}
            className="relative mt-5 flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[#128C7E] font-semibold text-white shadow-lift transition hover:bg-[#0f7a6e]"
          >
            {sent !== null && (
              <motion.span className="absolute inset-y-0 left-0 bg-white/15" style={{ width: `${(sent / total) * 100}%` }} />
            )}
            <span className="relative flex items-center gap-2">
              {sent === null ? (
                <>
                  <Send className="h-4 w-4" /> Enviar a {total.toLocaleString("es-AR")} socios
                </>
              ) : (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Enviando… {sent.toLocaleString("es-AR")} / {total.toLocaleString("es-AR")}
                </>
              )}
            </span>
          </button>
        </div>

        {/* live preview */}
        <div className="relative hidden items-center justify-center bg-gradient-to-br from-pine-900 to-pine-950 p-8 lg:flex">
          <div aria-hidden className="absolute inset-0 opacity-40 grid-lines" />
          <div className="relative w-[250px] rounded-[2.4rem] bg-ink-900 p-2.5 shadow-2xl ring-1 ring-white/10">
            <div className="absolute left-1/2 top-3.5 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-ink-900" />
            <div className="overflow-hidden rounded-[1.9rem] bg-[#e7ded3]">
              <div className="flex items-center gap-2 bg-[#075E54] px-3 pb-2.5 pt-8 text-white">
                <img src="/logo.png" alt="" className="h-7 w-7 rounded-full bg-white p-0.5" />
                <div className="leading-tight">
                  <div className="text-[12px] font-bold">Centro Retirados GN</div>
                  <div className="text-[10px] text-white/70">en línea</div>
                </div>
              </div>
              <div className="flex min-h-[300px] flex-col justify-end gap-2 p-3">
                <AnimatePresence>
                  {pdf && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="flex items-center gap-2 self-start rounded-2xl rounded-tl-sm bg-white p-2.5 text-[11px] shadow-sm"
                    >
                      <span className="grid h-8 w-7 place-items-center rounded bg-red-500 text-[8px] font-bold text-white">PDF</span>
                      <span className="max-w-[140px] truncate font-semibold text-ink-700">{pdf}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                {msg.trim() && (
                  <motion.div layout className="max-w-[92%] self-start whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm bg-white p-2.5 text-[11.5px] leading-snug text-ink-700 shadow-sm">
                    {msg}
                    <div className="mt-1 text-right text-[9px] text-ink-400">11:42</div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {qrOpen && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-pine-950/50 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrOpen(false)}
          >
            <motion.div
              className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl"
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#25D366]/15 text-[#128C7E]">
                <Megaphone className="h-6 w-6" />
              </div>
              <h4 className="mt-4 font-display text-xl font-bold text-pine-950">Vinculá el bot de WhatsApp</h4>
              <p className="mt-1 text-sm text-ink-500">Escaneá el código desde WhatsApp › Dispositivos vinculados. Se renueva cada minuto.</p>
              <div className="mx-auto mt-5 w-fit rounded-2xl bg-white p-3 ring-1 ring-ink-900/10">
                <PseudoQR seed="whatsapp-bot" className="h-48 w-48" />
              </div>
              <button onClick={() => setQrOpen(false)} className="mt-6 h-11 w-full rounded-2xl bg-pine-900 font-semibold text-white hover:bg-pine-800">
                Listo
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function WinnersCard() {
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return GANADORES;
    return GANADORES.filter((g) => [g.bono, g.apellido, g.premio, g.provincia].some((v) => v.toLowerCase().includes(s)));
  }, [q]);

  return (
    <div className="card p-6 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="eyebrow">Ganadores</div>
          <h3 className="mt-1 font-display text-2xl font-bold text-pine-950">Últimos sorteos</h3>
        </div>
        <label className="flex h-11 items-center gap-2 rounded-2xl bg-ivory-50 px-3.5 ring-1 ring-ink-900/10 focus-within:ring-2 focus-within:ring-pine-500 sm:w-72">
          <Search className="h-4 w-4 text-ink-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar bono, socio o premio" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-400" />
        </label>
      </div>

      <div className="-mx-6 mt-5 overflow-x-auto px-6 sm:-mx-7 sm:px-7">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-ink-400">
              <th className="pb-3 font-semibold">Bono</th>
              <th className="pb-3 font-semibold">Socio</th>
              <th className="pb-3 font-semibold">Premio</th>
              <th className="pb-3 font-semibold">Sorteo</th>
              <th className="pb-3 font-semibold">Provincia</th>
              <th className="pb-3 text-right font-semibold">Entrega</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {rows.map((g, i) => (
                <motion.tr
                  key={g.bono}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="border-t border-ink-900/5 transition hover:bg-ivory-50"
                >
                  <td className="py-3 font-mono font-bold text-pine-900">{g.bono}</td>
                  <td className="py-3">
                    <span className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-pine-100 text-[11px] font-bold text-pine-800">
                        {g.apellido
                          .split(/[ ,]+/)
                          .slice(0, 2)
                          .map((p) => p[0])
                          .join("")}
                      </span>
                      <span className="font-semibold text-ink-900">{g.apellido}</span>
                    </span>
                  </td>
                  <td className="py-3 text-ink-700">{g.premio}</td>
                  <td className="py-3 text-ink-500">N.º {g.sorteo}</td>
                  <td className="py-3 text-ink-500">{g.provincia}</td>
                  <td className="py-3 text-right">
                    {g.sorteo < 31 || i % 3 === 1 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-pine-50 px-2.5 py-1 text-xs font-semibold text-pine-700 ring-1 ring-pine-200">
                        <Check className="h-3 w-3" strokeWidth={3} /> Entregado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold-300/25 px-2.5 py-1 text-xs font-semibold text-gold-600 ring-1 ring-gold-400/40">
                        Pendiente
                      </span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="flex flex-col items-center py-10 text-center text-ink-400">
            <Users className="h-6 w-6" />
            <p className="mt-2 text-sm">Sin resultados para “{q}”</p>
          </div>
        )}
      </div>
    </div>
  );
}
