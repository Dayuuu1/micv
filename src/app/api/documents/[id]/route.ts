import { prisma } from "@/lib/db";
import { DOCUMENT_INFO_SELECT, parseAttachmentIds, sanitizeTitle, toDocumentInfo } from "@/lib/documents";
import { errorResponse, guard, handle, readJson } from "@/lib/http";

/** Devuelve el archivo (solo a su dueño). ?download=1 para descargarlo. */
export const GET = handle(async (req: Request, ctx: RouteContext<"/api/documents/[id]">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const doc = await prisma.document.findFirst({ where: { id, userId: user.id } });
  if (!doc) return errorResponse(404, "Documento no encontrado");

  const download = new URL(req.url).searchParams.get("download") === "1";
  const ascii = doc.fileName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
  return new Response(Buffer.from(doc.data), {
    headers: {
      "Content-Type": doc.mime,
      "Content-Length": String(doc.size),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
      "Cache-Control": "private, max-age=300",
    },
  });
});

/** Renombra un documento. Cuerpo: { title } */
export const PATCH = handle(async (req: Request, ctx: RouteContext<"/api/documents/[id]">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const body = (await readJson(req, 10_000)) as { title?: unknown } | null;
  const title = sanitizeTitle(body?.title);
  if (!title) return errorResponse(400, "Escribe un nombre para el documento");
  const result = await prisma.document.updateMany({ where: { id, userId: user.id }, data: { title } });
  if (result.count === 0) return errorResponse(404, "Documento no encontrado");
  const doc = await prisma.document.findUniqueOrThrow({ where: { id }, select: DOCUMENT_INFO_SELECT });
  return Response.json(toDocumentInfo(doc));
});

/** Elimina un documento y lo quita de los anexos de todos los CV del usuario. */
export const DELETE = handle(async (req: Request, ctx: RouteContext<"/api/documents/[id]">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const result = await prisma.document.deleteMany({ where: { id, userId: user.id } });
  if (result.count === 0) return errorResponse(404, "Documento no encontrado");

  const resumes = await prisma.resume.findMany({
    where: { userId: user.id, attachmentIds: { contains: id } },
    select: { id: true, attachmentIds: true },
  });
  for (const r of resumes) {
    const ids = parseAttachmentIds(r.attachmentIds).filter((x) => x !== id);
    await prisma.resume.update({ where: { id: r.id }, data: { attachmentIds: JSON.stringify(ids) } });
  }
  return Response.json({ ok: true });
});
