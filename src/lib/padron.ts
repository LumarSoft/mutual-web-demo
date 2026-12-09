import {
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  where,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import { auth, db } from "./firebase";

// Same Firestore layout as the previous system (mutual-web): one document per
// Excel row in "users", admins in "admins" keyed by their Auth uid.

// Excel cells left empty are stored as the string "undefined"
const EMPTY = new Set(["", "undefined", "null"]);
export const hasValue = (v: unknown) => v != null && !EMPTY.has(String(v).trim());

// One entry per Excel row of the bono: a bono that won N times has N rows
export interface Premio {
  fec_gan: string;
  pre_pen: string;
}

export interface Socio {
  apellido: string;
  documento: string;
  cliente: string;
  entidad: string;
  codigo: string;
  fec_mae: string;
  cuopag: string;
  cuopen: string;
  ult_cob: string;
  fupdate: string;
  fupd: string;
  ganador: string;
  fec_gan: string;
  pre_pen: string;
  premios: Premio[];
}

export interface Admin {
  email: string;
  name: string;
}

const COLUMNS = [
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

const str = (v: unknown) => (v == null ? "" : String(v));

/* -------------------------------- socio -------------------------------- */

export class NotFoundError extends Error {}

async function findBono(bono: string, documento: string) {
  const q = query(
    collection(db(), "users"),
    where("codigo", "==", bono),
    where("documento", "==", documento)
  );
  return getDocs(q);
}

export async function signInSocio(bono: string, documento: string): Promise<Socio> {
  // The Excel stores the document as a plain number; the socio may type it with
  // dots or spaces, so try the digits first and then exactly what was typed
  let snap = await findBono(bono, documento.replace(/\D/g, ""));
  if (snap.empty && /\D/.test(documento)) snap = await findBono(bono, documento);
  if (snap.empty) throw new NotFoundError("Bono o documento incorrectos");

  // A bono that won more than once has one row per win in the Excel, so keep
  // the win data of every matching row, not only the first one
  const rows = snap.docs.map((d) => d.data());
  const first = rows[0];
  const socio = Object.fromEntries(COLUMNS.map((c) => [c, str(first[c])])) as Omit<Socio, "premios">;
  return {
    ...socio,
    premios: rows.map((r) => ({ fec_gan: str(r.fec_gan), pre_pen: str(r.pre_pen) })),
  };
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

/* -------------------------------- admin -------------------------------- */

export class InvalidCredentialsError extends Error {}

export async function signInAdmin(email: string, password: string): Promise<Admin> {
  const a = auth();
  // The admin session lasts as long as the tab, like the rest of the session
  await setPersistence(a, browserSessionPersistence);
  try {
    const { user } = await signInWithEmailAndPassword(a, email, password);
    const snap = await getDoc(doc(db(), "admins", user.uid));
    if (!snap.exists()) {
      await signOut(a);
      throw new InvalidCredentialsError("La cuenta no es de administrador");
    }
    const data: DocumentData = snap.data();
    return { email: str(data.email) || email, name: str(data.name) };
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    if (
      error instanceof InvalidCredentialsError ||
      ["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code)
    ) {
      throw new InvalidCredentialsError("Email o contraseña incorrectos");
    }
    throw error;
  }
}

export async function signOutFirebase() {
  try {
    await signOut(auth());
  } catch {
    /* already signed out */
  }
}

export interface Resumen {
  registros: number;
  premios: number;
  actualizado: string | null;
}

export async function getResumen(): Promise<Resumen> {
  const users = collection(db(), "users");
  const [total, ganadores, muestra] = await Promise.all([
    getCountFromServer(users),
    getCountFromServer(query(users, where("pre_pen", "!=", "undefined"))),
    getDocs(query(users, limit(1))),
  ]);
  return {
    registros: total.data().count,
    premios: ganadores.data().count,
    actualizado: muestra.empty ? null : mesAnio(str(muestra.docs[0].data().fupdate)),
  };
}

// Month of the padrón currently loaded, shown on the login screen
export async function getPadronMes(): Promise<string | null> {
  const snap = await getDocs(query(collection(db(), "users"), limit(1)));
  return snap.empty ? null : mesAnio(str(snap.docs[0].data().fupdate));
}

/* ----------------------------- Excel upload ---------------------------- */

export type Paso = "leer" | "validar" | "guardar" | "listo";

export async function readExcel(file: File): Promise<Record<string, string>[]> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
  // Every column is stored as a string, exactly like the previous system did
  // (an empty cell becomes "undefined")
  return raw.map((item) => Object.fromEntries(COLUMNS.map((c) => [c, String(item[c])])));
}

export function validateRows(rows: Record<string, string>[]) {
  if (rows.length === 0) throw new Error("El Excel no tiene filas");
  const missing = ["codigo", "documento"].filter((c) => !rows.some((r) => hasValue(r[c])));
  if (missing.length) throw new Error(`Al Excel le faltan las columnas: ${missing.join(", ")}`);
}

const BATCH = 450;

// Replaces the whole padrón with the Excel rows. New rows are written before
// the old ones are deleted, so a failure halfway never leaves socios without data.
export async function replacePadron(rows: Record<string, string>[], onProgress?: (done: number, total: number) => void) {
  const firestore = db();
  const users = collection(firestore, "users");
  const old = await getDocs(users);
  const total = rows.length + old.size;
  let done = 0;

  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = writeBatch(firestore);
    rows.slice(i, i + BATCH).forEach((row) => batch.set(doc(users), row));
    await batch.commit();
    done += Math.min(BATCH, rows.length - i);
    onProgress?.(done, total);
  }

  const refs = old.docs.map((d) => d.ref);
  for (let i = 0; i < refs.length; i += BATCH) {
    const batch = writeBatch(firestore);
    refs.slice(i, i + BATCH).forEach((ref) => batch.delete(ref));
    await batch.commit();
    done += Math.min(BATCH, refs.length - i);
    onProgress?.(done, total);
  }
}
