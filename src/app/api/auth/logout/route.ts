import { errorResponse, sameOrigin } from "@/lib/http";
import { destroySession } from "@/lib/session";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return errorResponse(403, "Origen no permitido");
  await destroySession();
  return Response.json({ ok: true });
}
