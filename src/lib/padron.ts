// Padrón data model and pure helpers, shared by the browser and the API routes.
// Same Firestore layout as the previous system (mutual-web): one document per
// Excel row in "users", admins in "admins" keyed by their Auth uid.

// Excel cells left empty are stored as the string "undefined"
const EMPTY = new Set(["", "undefined", "null"]);
export const hasValue = (v: unknown) => v != null && !EMPTY.has(String(v).trim());

export const COLUMNS = [
  "documento",
  "apellido",
  "cliente",
  "entidad",
  "codigo",
  "fec_mae",
  "ganador",
  "cuopag",
  "cuopen",
  "ult_cob",
  "fupdate",
  "fupd",
  "fec_gan",
  "pre_pen",
] as const;

export type Row = Record<(typeof COLUMNS)[number], string>;

// One entry per Excel row of the bono: a bono that won N times has N rows
export interface Premio {
  fec_gan: string;
  pre_pen: string;
}

export interface Socio extends Row {
  premios: Premio[];
}

export interface Admin {
  email: string;
  name: string;
}

export interface Resumen {
  registros: number;
  premios: number;
  actualizado: string | null;
}

// Largest padrón accepted in one upload; the current one has about 5.600 rows
export const MAX_ROWS = 50000;

// Every column as a string, exactly like the previous system stored it
// (an empty cell becomes "undefined")
export function toRow(item: Record<string, unknown>): Row {
  return Object.fromEntries(COLUMNS.map((c) => [c, String(item[c])])) as Row;
}

export function validateRows(rows: Row[]) {
  if (rows.length === 0) throw new Error("El Excel no tiene filas");
  if (rows.length > MAX_ROWS) throw new Error(`El Excel tiene más de ${MAX_ROWS.toLocaleString("es-AR")} filas`);
  const missing = ["codigo", "documento"].filter((c) => !rows.some((r) => hasValue(r[c as keyof Row])));
  if (missing.length) throw new Error(`Al Excel le faltan las columnas: ${missing.join(", ")}`);
}

// Prizes won by the bono, one per Excel row, oldest first. Only exact duplicate
// rows are collapsed, so the same prize won twice shows twice.
export function premiosGanados(socio: Socio): string[] {
  const rows = socio.premios.length ? socio.premios : [{ fec_gan: socio.fec_gan, pre_pen: socio.pre_pen }];
  return rows
    .filter((p) => hasValue(p.pre_pen))
    .filter((p, i, all) => all.findIndex((o) => o.fec_gan === p.fec_gan && o.pre_pen === p.pre_pen) === i)
    .sort((a, b) => Number(a.fec_gan) - Number(b.fec_gan))
    .map((p) => p.pre_pen);
}

// Excel stores dates as days since 1899-12-30
export function excelDate(serial: string): Date | null {
  const n = Number(serial);
  if (!hasValue(serial) || !Number.isFinite(n) || n <= 0) return null;
  return new Date(new Date(1899, 11, 30).getTime() + n * 86400000);
}

// "Noviembre 2026"
export function mesAnio(serial: string): string | null {
  const d = excelDate(serial);
  if (!d) return null;
  const s = d.toLocaleDateString("es-AR", { month: "long", year: "numeric" }).replace(" de ", " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
