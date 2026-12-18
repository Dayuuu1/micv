import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { errorResponse, guard, handle, readJson } from "@/lib/http";
import { createSession, destroySession } from "@/lib/session";
import { firstIssue, nameSchema, passwordSchema } from "@/lib/validation";

const patchSchema = z.union([
  z.object({ name: nameSchema }),
  z.object({ currentPassword: z.string().min(1).max(200), newPassword: passwordSchema }),
]);

export const PATCH = handle(async (req: Request) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const parsed = patchSchema.safeParse(await readJson(req, 10_000));
  if (!parsed.success) return errorResponse(400, firstIssue(parsed.error));

  if ("name" in parsed.data) {
    await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
    return Response.json({ ok: true });
  }

  const { currentPassword, newPassword } = parsed.data;
  const record = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await bcrypt.compare(currentPassword, record.passwordHash))) {
    return errorResponse(400, "La contraseña actual no es correcta");
  }
  const passwordHash = await bcrypt.hash(newPassword, 11);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  // Renueva la sesión actual; las demás quedan invalidadas.
  await createSession(user.id, passwordHash);
  return Response.json({ ok: true });
});

export const DELETE = handle(async (req: Request) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const body = z.object({ password: z.string().min(1).max(200) }).safeParse(await readJson(req, 10_000));
  if (!body.success) return errorResponse(400, "Escribe tu contraseña para confirmar");
  const record = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await bcrypt.compare(body.data.password, record.passwordHash))) {
    return errorResponse(400, "La contraseña no es correcta");
  }
  await prisma.user.delete({ where: { id: user.id } });
  await destroySession();
  return Response.json({ ok: true });
});
