import { prisma } from "@/lib/db";
import { parseAttachmentIds } from "@/lib/documents";
import { errorResponse, guard, handle, HttpError, readJson } from "@/lib/http";

/** Guarda los anexos de un CV. Cuerpo: { ids?: string[] (en orden), include?: boolean } */
export const PUT = handle(async (req: Request, ctx: RouteContext<"/api/resumes/[id]/attachments">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const body = await readJson(req, 50_000);
  if (typeof body !== "object" || body === null) throw new HttpError(400, "Datos no válidos");
  const input = body as { ids?: unknown; include?: unknown };

  const resume = await prisma.resume.findFirst({ where: { id, userId: user.id }, select: { attachmentIds: true, includeAttachments: true } });
  if (!resume) return errorResponse(404, "CV no encontrado");

  let ids = parseAttachmentIds(resume.attachmentIds);
  if ("ids" in input) {
    // Solo documentos que existen y son del usuario, en el orden recibido
    const wanted = parseAttachmentIds(input.ids);
    const owned = await prisma.document.findMany({ where: { userId: user.id, id: { in: wanted } }, select: { id: true } });
    const ownedSet = new Set(owned.map((d) => d.id));
    ids = wanted.filter((x) => ownedSet.has(x));
  }
  const include = typeof input.include === "boolean" ? input.include : resume.includeAttachments;

  await prisma.resume.update({ where: { id }, data: { attachmentIds: JSON.stringify(ids), includeAttachments: include } });
  return Response.json({ ids, include });
});
