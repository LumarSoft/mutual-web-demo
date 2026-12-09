import { COLUMNS, toRow, validateRows } from "@/lib/padron";
import { replacePadron, requireAdmin } from "@/lib/server/padron";
import { handle, json } from "@/lib/server/http";

// Writing and deleting thousands of documents takes a few seconds
export const maxDuration = 60;

// Replaces the padrón with the rows the admin read from the monthly Excel
export const POST = handle(async (req) => {
  await requireAdmin(req);
  const body = (await req.json().catch(() => null)) as { rows?: unknown } | null;
  // Each row comes as its values in COLUMNS order
  const valid =
    Array.isArray(body?.rows) &&
    body.rows.every((r) => Array.isArray(r) && r.length === COLUMNS.length && r.every((v) => typeof v === "string"));
  if (!valid) return json({ error: "Formato inválido" }, 400);
  const rows = (body!.rows as string[][]).map((values) => toRow(Object.fromEntries(COLUMNS.map((c, i) => [c, values[i]]))));
  try {
    validateRows(rows);
  } catch (error) {
    return json({ error: (error as Error).message }, 400);
  }
  await replacePadron(rows);
  return json({ filas: rows.length });
});
