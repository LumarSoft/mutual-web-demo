import {
  browserSessionPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";
import { COLUMNS, toRow, type Admin, type Resumen, type Row, type Socio } from "./padron";

// Browser side of the API routes. The browser never reads Firestore directly:
// the security rules deny it, and the routes use the Admin SDK on the server.

export class NotFoundError extends Error {}
export class InvalidCredentialsError extends Error {}
export class SessionExpiredError extends Error {}
export class ApiError extends Error {}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  const body = await res.json().catch(() => ({}));
  if (res.status === 404) throw new NotFoundError(body.error);
  if (res.status === 401) throw new SessionExpiredError(body.error);
  if (res.status === 413) throw new ApiError("El archivo es demasiado grande para subirlo de una vez");
  // Server failures carry no useful detail for the user
  if (res.status >= 500) throw new ApiError("No se pudo completar la operación. Probá de nuevo.");
  if (!res.ok) throw new ApiError(body.error || `HTTP ${res.status}`);
  return body as T;
}

/* -------------------------------- socio -------------------------------- */

export function signInSocio(bono: string, documento: string): Promise<Socio> {
  return call<Socio>("/api/socio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bono, documento }),
  });
}

export async function getPadronMes(): Promise<string | null> {
  return (await call<{ mes: string | null }>("/api/padron")).mes;
}

/* -------------------------------- admin -------------------------------- */

// Calls an admin route with the Firebase Auth ID token of the signed-in admin
async function adminCall<T>(path: string, init: RequestInit = {}): Promise<T> {
  const a = auth();
  // After a reload Firebase restores the signed-in user asynchronously
  await a.authStateReady();
  if (!a.currentUser) throw new SessionExpiredError("No hay sesión de administrador");
  const token = await a.currentUser.getIdToken();
  return call<T>(path, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } });
}

export async function signInAdmin(email: string, password: string): Promise<Admin> {
  const a = auth();
  // The admin session lasts as long as the tab, like the rest of the session
  await setPersistence(a, browserSessionPersistence);
  try {
    await signInWithEmailAndPassword(a, email, password);
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code)) {
      throw new InvalidCredentialsError("Email o contraseña incorrectos");
    }
    throw error;
  }
  try {
    return await adminCall<Admin>("/api/admin/me");
  } catch (error) {
    await signOutFirebase();
    // A valid Firebase user that is not in "admins"
    if (error instanceof SessionExpiredError) throw new InvalidCredentialsError("La cuenta no es de administrador");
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

export function getResumen(): Promise<Resumen> {
  return adminCall<Resumen>("/api/admin/resumen");
}

export async function uploadPadron(rows: Row[]): Promise<number> {
  const { filas } = await adminCall<{ filas: number }>("/api/admin/padron", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Values in COLUMNS order instead of objects: half the size, far from the
    // 4.5 MB request limit of Vercel functions
    body: JSON.stringify({ rows: rows.map((r) => COLUMNS.map((c) => r[c])) }),
  });
  return filas;
}

/* ----------------------------- Excel reading ---------------------------- */

export async function readExcel(file: File): Promise<Row[]> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws).map(toRow);
}
