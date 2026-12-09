import "server-only";
import { Unauthorized } from "./padron";

export const json = (body: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

// Wraps a route handler: an admin check that fails answers 401, anything else
// unexpected is logged and answers 500 without details
export function handle(fn: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      return await fn(req);
    } catch (error) {
      if (error instanceof Unauthorized) return json({ error: "No autorizado" }, 401);
      console.error(error);
      return json({ error: "Error interno" }, 500);
    }
  };
}
