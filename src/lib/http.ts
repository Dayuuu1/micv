import "server-only";
import { getCurrentUser, type CurrentUser } from "./auth";

export function errorResponse(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

/**
 * Protección CSRF adicional: en peticiones que modifican datos, el Origin
 * (si el navegador lo envía) debe coincidir con el host de la aplicación.
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type Guarded = { user: CurrentUser; error?: undefined } | { user?: undefined; error: Response };

/** Comprueba sesión (y origen en métodos de escritura) para rutas de API. */
export async function guard(req: Request): Promise<Guarded> {
  if (req.method !== "GET" && req.method !== "HEAD" && !sameOrigin(req)) {
    return { error: errorResponse(403, "Origen no permitido") };
  }
  const user = await getCurrentUser();
  if (!user) return { error: errorResponse(401, "Debes iniciar sesión") };
  return { user };
}

/** Lee un cuerpo JSON con límite de tamaño. */
export async function readJson(req: Request, maxBytes = 1_000_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "El contenido es demasiado grande");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "JSON no válido");
  }
}

/** ¿La petición viene de un formulario HTML enviado sin JavaScript? */
export function isNativeForm(req: Request): boolean {
  return (req.headers.get("content-type") ?? "").startsWith("application/x-www-form-urlencoded");
}

/** Lee el cuerpo como JSON o, si es un formulario nativo, como sus campos. */
export async function readBody(req: Request, maxBytes = 1_000_000): Promise<unknown> {
  if (!isNativeForm(req)) return readJson(req, maxBytes);
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "El contenido es demasiado grande");
  return Object.fromEntries(new URLSearchParams(text));
}

/** Redirección 303 tras un POST, siempre a una ruta de la propia aplicación. */
export function seeOther(path: `/${string}`): Response {
  return new Response(null, { status: 303, headers: { Location: path } });
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Envuelve un handler para convertir HttpError en respuestas JSON. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return errorResponse(e.status, e.message);
      console.error(e);
      return errorResponse(500, "Error interno del servidor");
    }
  };
}

/** Limitador sencillo en memoria (por proceso). */
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    }
    return true;
  }
  b.count++;
  return b.count <= limit;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
