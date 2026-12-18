import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { clientIp, errorResponse, handle, isNativeForm, rateLimit, readBody, sameOrigin, seeOther } from "@/lib/http";
import { createSession } from "@/lib/session";
import { emailSchema, firstIssue } from "@/lib/validation";

const schema = z.object({ email: emailSchema, password: z.string().min(1, "Escribe tu contraseña").max(200) });

// Hash ficticio para igualar el tiempo de respuesta cuando el correo no existe.
let dummyHash: string | null = null;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync("micv-dummy-password", 11));

export const POST = handle(async (req: Request) => {
  // Con JavaScript el formulario envía JSON; sin él, un POST nativo al que se responde con redirecciones.
  const native = isNativeForm(req);
  const fail = (status: number, message: string, code: string) =>
    native ? seeOther(`/login?error=${code}`) : errorResponse(status, message);

  if (!sameOrigin(req)) return fail(403, "Origen no permitido", "origen");
  const parsed = schema.safeParse(await readBody(req, 10_000));
  if (!parsed.success) return fail(400, firstIssue(parsed.error), "faltan");
  const { email, password } = parsed.data;

  if (!rateLimit(`login:${clientIp(req)}:${email}`, 8, 15 * 60 * 1000)) {
    return fail(429, "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.", "intentos");
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? getDummyHash());
  if (!user || !ok) return fail(401, "Correo o contraseña incorrectos", "credenciales");

  await createSession(user.id, user.passwordHash);
  return native ? seeOther("/panel") : Response.json({ ok: true });
});
