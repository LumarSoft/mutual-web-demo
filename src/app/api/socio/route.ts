import { findSocio } from "@/lib/server/padron";
import { handle, json } from "@/lib/server/http";

// Socio login: the bono and document must match a row of the padrón. Only that
// socio's rows are returned; the padrón itself is never readable from the browser.
export const POST = handle(async (req) => {
  const body = (await req.json().catch(() => null)) as { bono?: unknown; documento?: unknown } | null;
  const bono = typeof body?.bono === "string" ? body.bono.trim() : "";
  const documento = typeof body?.documento === "string" ? body.documento.trim() : "";
  if (!bono || !documento || bono.length > 32 || documento.length > 32) {
    return json({ error: "Datos incompletos" }, 400);
  }
  const socio = await findSocio(bono, documento);
  if (!socio) return json({ error: "Bono o documento incorrectos" }, 404);
  return json(socio);
});
