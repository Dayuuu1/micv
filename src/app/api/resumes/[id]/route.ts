import { prisma } from "@/lib/db";
import { errorResponse, guard, handle, HttpError, readJson } from "@/lib/http";
import { getOwnedResume } from "@/lib/resumes";
import { normalizeData, normalizeSettings } from "@/resume/normalize";

export const GET = handle(async (req: Request, ctx: RouteContext<"/api/resumes/[id]">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const resume = await getOwnedResume(user.id, id);
  if (!resume) return errorResponse(404, "CV no encontrado");
  return Response.json(resume);
});

export const PUT = handle(async (req: Request, ctx: RouteContext<"/api/resumes/[id]">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const body = await readJson(req, 1_500_000);
  if (typeof body !== "object" || body === null) throw new HttpError(400, "Datos no válidos");
  const input = body as Record<string, unknown>;

  const update: { title?: string; data?: string; settings?: string } = {};
  if (typeof input.title === "string") update.title = input.title.trim().slice(0, 120) || "Sin título";
  if ("data" in input) update.data = JSON.stringify(normalizeData(input.data));
  if ("settings" in input) update.settings = JSON.stringify(normalizeSettings(input.settings));
  if (!Object.keys(update).length) return errorResponse(400, "Nada que guardar");

  const result = await prisma.resume.updateMany({ where: { id, userId: user.id }, data: update });
  if (result.count === 0) return errorResponse(404, "CV no encontrado");
  const saved = await prisma.resume.findUniqueOrThrow({ where: { id }, select: { updatedAt: true } });
  return Response.json({ ok: true, updatedAt: saved.updatedAt.toISOString() });
});

export const DELETE = handle(async (req: Request, ctx: RouteContext<"/api/resumes/[id]">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const result = await prisma.resume.deleteMany({ where: { id, userId: user.id } });
  if (result.count === 0) return errorResponse(404, "CV no encontrado");
  return Response.json({ ok: true });
});
