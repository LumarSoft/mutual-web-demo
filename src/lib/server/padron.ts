import "server-only";
import { COLUMNS, mesAnio, type Admin, type Resumen, type Row, type Socio } from "@/lib/padron";
import { adminAuth, adminDb } from "./firebase-admin";

const str = (v: unknown) => (v == null ? "" : String(v));

/* -------------------------------- socio -------------------------------- */

async function findBono(bono: string, documento: string) {
  return adminDb().collection("users").where("codigo", "==", bono).where("documento", "==", documento).get();
}

// The socio's rows, or null when the bono and document do not match
export async function findSocio(bono: string, documento: string): Promise<Socio | null> {
  // The Excel stores the document as a plain number; the socio may type it with
  // dots or spaces, so try the digits first and then exactly what was typed
  let snap = await findBono(bono, documento.replace(/\D/g, ""));
  if (snap.empty && /\D/.test(documento)) snap = await findBono(bono, documento);
  if (snap.empty) return null;

  // A bono that won more than once has one row per win in the Excel, so keep
  // the win data of every matching row, not only the first one
  const rows = snap.docs.map((d) => d.data());
  const first = rows[0];
  const socio = Object.fromEntries(COLUMNS.map((c) => [c, str(first[c])])) as Row;
  return { ...socio, premios: rows.map((r) => ({ fec_gan: str(r.fec_gan), pre_pen: str(r.pre_pen) })) };
}

// Month of the padrón currently loaded, shown on the login screen
export async function padronMes(): Promise<string | null> {
  const snap = await adminDb().collection("users").limit(1).get();
  return snap.empty ? null : mesAnio(str(snap.docs[0].data().fupdate));
}

/* -------------------------------- admin -------------------------------- */

export class Unauthorized extends Error {}

// The admin behind a request: a Firebase Auth ID token in the Authorization
// header whose uid has a document in "admins"
export async function requireAdmin(req: Request): Promise<Admin> {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new Unauthorized("Missing token");
  // Outside the try: a missing server configuration is a 500, not a 401
  const auth = adminAuth();
  let uid: string;
  let email: string | undefined;
  try {
    ({ uid, email } = await auth.verifyIdToken(token));
  } catch {
    throw new Unauthorized("Invalid token");
  }
  const snap = await adminDb().collection("admins").doc(uid).get();
  if (!snap.exists) throw new Unauthorized("Not an admin");
  const data = snap.data() ?? {};
  return { email: str(data.email) || str(email), name: str(data.name) };
}

export async function resumen(): Promise<Resumen> {
  const users = adminDb().collection("users");
  const [total, premios, mes] = await Promise.all([
    users.count().get(),
    users.where("pre_pen", "!=", "undefined").count().get(),
    padronMes(),
  ]);
  return { registros: total.data().count, premios: premios.data().count, actualizado: mes };
}

const BATCH = 450;

// Replaces the whole padrón with the given rows. New rows are written before the
// old ones are deleted, so a failure halfway never leaves socios without data.
export async function replacePadron(rows: Row[]) {
  const db = adminDb();
  const users = db.collection("users");
  const old = await users.select().get();

  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = db.batch();
    rows.slice(i, i + BATCH).forEach((row) => batch.set(users.doc(), row));
    await batch.commit();
  }

  const refs = old.docs.map((d) => d.ref);
  for (let i = 0; i < refs.length; i += BATCH) {
    const batch = db.batch();
    refs.slice(i, i + BATCH).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
}
