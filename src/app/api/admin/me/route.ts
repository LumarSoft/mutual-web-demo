import { requireAdmin } from "@/lib/server/padron";
import { handle, json } from "@/lib/server/http";

// Confirms that the signed-in Firebase Auth user is an admin
export const GET = handle(async (req) => json(await requireAdmin(req)));
