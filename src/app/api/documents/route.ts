import { prisma } from "@/lib/db";
import {
  DOC_MAX_BYTES,
  DOC_MAX_COUNT,
  DOC_MAX_TOTAL_BYTES,
  DOCUMENT_INFO_SELECT,
  inspectDocument,
  listDocuments,
  parseAttachmentIds,
  sanitizeTitle,
  sniffDocument,
  titleFromFileName,
  toDocumentInfo,
} from "@/lib/documents";
import { errorResponse, guard, handle, rateLimit } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  const { user, error } = await guard(req);
  if (error) return error;
  return Response.json(await listDocuments(user.id));
});

/**
 * Sube un documento (PDF, JPG o PNG). Cuerpo: bytes del archivo.
 * ?name=<nombre del archivo>  ·  ?attachTo=<id de CV> para anexarlo directamente a ese CV.
 */
export const POST = handle(async (req: Request) => {
  const { user, error } = await guard(req);
  if (error) return error;
  if (!rateLimit(`upload-doc:${user.id}`, 60, 60 * 1000)) {
    return errorResponse(429, "Has subido muchos archivos seguidos. Espera un momento.");
  }
  const tooBig = `El archivo supera los ${DOC_MAX_BYTES / 1024 / 1024} MB`;
  if (Number(req.headers.get("content-length") ?? 0) > DOC_MAX_BYTES) return errorResponse(413, tooBig);
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length === 0) return errorResponse(400, "No se recibió ningún archivo");
  if (bytes.length > DOC_MAX_BYTES) return errorResponse(413, tooBig);

  const mime = sniffDocument(bytes);
  if (!mime) return errorResponse(415, "Formato no admitido. Sube archivos PDF, JPG o PNG.");

  const usage = await prisma.document.aggregate({ where: { userId: user.id }, _count: true, _sum: { size: true } });
  if (usage._count >= DOC_MAX_COUNT) return errorResponse(409, `Has alcanzado el máximo de ${DOC_MAX_COUNT} documentos`);
  if ((usage._sum.size ?? 0) + bytes.length > DOC_MAX_TOTAL_BYTES) {
    return errorResponse(409, "No queda espacio para más documentos. Elimina alguno que ya no necesites.");
  }

  const pages = await inspectDocument(bytes, mime);
  const url = new URL(req.url);
  const fileName = sanitizeTitle(url.searchParams.get("name")) ?? "documento";
  const title = sanitizeTitle(url.searchParams.get("title")) ?? titleFromFileName(fileName);

  const doc = await prisma.document.create({
    data: { userId: user.id, title, fileName, mime, size: bytes.length, pages, data: bytes },
    select: DOCUMENT_INFO_SELECT,
  });

  // Anexarlo al final de un CV del usuario, si se pidió
  const attachTo = url.searchParams.get("attachTo");
  if (attachTo) {
    const resume = await prisma.resume.findFirst({ where: { id: attachTo, userId: user.id }, select: { attachmentIds: true } });
    if (resume) {
      const ids = [...parseAttachmentIds(resume.attachmentIds), doc.id];
      await prisma.resume.update({ where: { id: attachTo }, data: { attachmentIds: JSON.stringify(ids) } });
    }
  }

  return Response.json(toDocumentInfo(doc), { status: 201 });
});
