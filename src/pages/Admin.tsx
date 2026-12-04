import { useRef, useState, type DragEvent } from "react";
import { Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { toast } from "sonner";
import { Check, CloudUpload, FileSpreadsheet, LoaderCircle, Trophy, UserRound, X } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { CountUp } from "@/components/CountUp";
import { Page, tile } from "@/components/Page";
import { CARGAS, PADRON } from "@/lib/demo";
import { useSession } from "@/lib/session";

export default function AdminPage() {
  const { session } = useSession();
  const [actualizado, setActualizado] = useState(PADRON.actualizado);
  if (!session || session.role !== "admin") return <Navigate to="/" replace />;

  const hour = new Date().getHours();
  const greeting = hour < 13 ? "Buen día" : hour < 20 ? "Buenas tardes" : "Buenas noches";

  return (
    <Page className="min-h-dvh pb-16">
      <AppHeader who="Administración" initials="AD" />

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10">
        <div className="eyebrow">Panel de administración</div>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-pine-950 sm:text-5xl">{greeting}, equipo</h1>
        <p className="mt-2 max-w-2xl text-ink-500">
          Subí el Excel del mes y cada socio va a ver sus cuotas y sus premios actualizados al instante.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          <motion.div className="lg:col-span-8" variants={tile} initial="hidden" animate="show" custom={0}>
            <UploadCard onDone={() => setActualizado("hoy, recién")} />
          </motion.div>
          <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-4">
            <motion.div variants={tile} initial="hidden" animate="show" custom={1}>
              <PadronCard actualizado={actualizado} />
            </motion.div>
            <motion.div className="flex-1" variants={tile} initial="hidden" animate="show" custom={2}>
              <PasosCard />
            </motion.div>
          </div>
        </div>
      </main>
    </Page>
  );
}

/* ------------------------------------------------------------------ */

const STEPS = ["Leyendo archivo", "Validando 3.482 filas", "Actualizando bonos, cuotas y premios", "Padrón actualizado"];

function UploadCard({ onDone }: { onDone: () => void }) {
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
      toast.success("Padrón actualizado: 3.482 bonos");
      onDone();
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

function PadronCard({ actualizado }: { actualizado: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-pine-950 p-6 text-white shadow-lift sm:p-7">
      <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-pine-500/40 blur-3xl" />
      <div aria-hidden className="absolute -bottom-20 left-0 h-48 w-48 rounded-full bg-celeste-400/20 blur-3xl" />
      <div className="relative">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300">Padrón vigente</div>
        <div className="mt-3 font-display text-5xl font-bold">
          <CountUp to={PADRON.bonos} />
        </div>
        <div className="text-sm text-white/60">bonos cargados</div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/10">
            <Trophy className="h-4 w-4 text-gold-300" />
            <div className="mt-2 font-display text-2xl font-bold">
              <CountUp to={PADRON.ganadores} delay={0.2} />
            </div>
            <div className="text-xs text-white/55">con premio</div>
          </div>
          <div className="rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/10">
            <CloudUpload className="h-4 w-4 text-celeste-300" />
            <div className="mt-2 text-sm font-semibold leading-snug">{actualizado}</div>
            <div className="text-xs text-white/55">última carga</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const PASOS = [
  { icon: FileSpreadsheet, titulo: "Exportá el padrón", texto: "El Excel del mes con bonos, cuotas y premios." },
  { icon: CloudUpload, titulo: "Subilo acá", texto: "El sistema lo lee y actualiza todo solo." },
  { icon: UserRound, titulo: "El socio consulta", texto: "Entra con su bono y documento y ve si ganó." },
];

function PasosCard() {
  return (
    <div className="card h-full p-6 sm:p-7">
      <div className="eyebrow">Cómo funciona</div>
      <ol className="mt-4 space-y-4">
        {PASOS.map(({ icon: Icon, titulo, texto }, i) => (
          <li key={titulo} className="flex gap-3.5">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pine-50 text-pine-600 ring-1 ring-pine-100">
              <Icon className="h-[18px] w-[18px]" />
              <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-gold-400 font-mono text-[10px] font-bold text-pine-950">
                {i + 1}
              </span>
            </span>
            <span className="leading-tight">
              <span className="block font-semibold text-ink-900">{titulo}</span>
              <span className="mt-0.5 block text-sm text-ink-500">{texto}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
