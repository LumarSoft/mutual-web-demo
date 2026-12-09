import { requireAdmin, resumen } from "@/lib/server/padron";
import { handle, json } from "@/lib/server/http";

export const GET = handle(async (req) => {
  await requireAdmin(req);
  return json(await resumen());
});
