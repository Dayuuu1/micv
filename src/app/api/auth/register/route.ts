import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { clientIp, errorResponse, handle, isNativeForm, rateLimit, readBody, sameOrigin, seeOther } from "@/lib/http";
import { createSession } from "@/lib/session";
import { emailSchema, firstIssue, nameSchema, passwordSchema } from "@/lib/validation";

const schema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema });

export const POST = handle(async (req: Request) => {
  // Con JavaScript el formulario envía JSON; sin él, un POST nativo al que se responde con redirecciones.
  const native = isNativeForm(req);
  const fail = (status: number, message: string, code: string) =>
    native ? seeOther(`/registro?error=${code}`) : errorResponse(status, message);

  if (!sameOrigin(req)) return fail(403, "Origen no permitido", "origen");
  if (!rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return fail(429, "Demasiados intentos. Prueba de nuevo más tarde.", "intentos");
  }
  const parsed = schema.safeParse(await readBody(req, 10_000));
  if (!parsed.success) return fail(400, firstIssue(parsed.error), "datos");
  const { name, email, password } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return fail(409, "Ya existe una cuenta con ese correo", "existe");

  const passwordHash = await bcrypt.hash(password, 11);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });
  await createSession(user.id, passwordHash);
  return native ? seeOther("/panel") : Response.json({ ok: true });
});
