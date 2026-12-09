import { padronMes } from "@/lib/server/padron";
import { handle, json } from "@/lib/server/http";

// Month of the padrón loaded, for the login screen badge. Public and cached for
// a few minutes, so visits to the login page do not each read Firestore.
export const GET = handle(async () => {
  const mes = await padronMes();
  return json({ mes }, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" });
});
