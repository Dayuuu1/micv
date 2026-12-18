import "server-only";
import { PDFDocument } from "pdf-lib";
import type { PageSize } from "@/resume/types";
import type { DocumentInfo } from "./document-types";
import { prisma } from "./db";
import { HttpError } from "./http";

/** Límites por archivo y por usuario. */
export const DOC_MAX_BYTES = 20 * 1024 * 1024;
export const DOC_MAX_COUNT = 150;
export const DOC_MAX_TOTAL_BYTES = 300 * 1024 * 1024;

export type DocumentMime = "application/pdf" | "image/jpeg" | "image/png";

export type { DocumentInfo } from "./document-types";

/** Columnas de la lista (nunca el contenido del archivo). */
export const DOCUMENT_INFO_SELECT = {
  id: true,
  title: true,
  fileName: true,
  mime: true,
  size: true,
  pages: true,
  createdAt: true,
} as const;

export function toDocumentInfo(d: { id: string; title: string; fileName: string; mime: string; size: number; pages: number; createdAt: Date }): DocumentInfo {
  return { ...d, createdAt: d.createdAt.toISOString() };
}

export async function listDocuments(userId: string): Promise<DocumentInfo[]> {
  const docs = await prisma.document.findMany({
    where: { userId },
    select: DOCUMENT_INFO_SELECT,
    orderBy: { createdAt: "asc" },
  });
  return docs.map(toDocumentInfo);
}

/** Detecta el tipo real por los primeros bytes (no se confía en la extensión). */
export function sniffDocument(b: Uint8Array): DocumentMime | null {
  // Algunos PDF llevan bytes basura antes de la cabecera: se busca en los primeros 1024
  const head = Buffer.from(b.subarray(0, 1024)).toString("latin1");
  if (head.includes("%PDF-")) return "application/pdf";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  return null;
}

/**
 * Comprueba que el archivo se puede anexar y devuelve su número de páginas.
 * Así un archivo dañado o protegido se rechaza al subirlo y no al generar el PDF.
 */
export async function inspectDocument(bytes: Uint8Array, mime: DocumentMime): Promise<number> {
  if (mime === "application/pdf") {
    let pdf: PDFDocument;
    try {
      pdf = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    } catch {
      throw new HttpError(415, "No se pudo leer el PDF. Comprueba que no esté dañado.");
    }
    if (pdf.isEncrypted) {
      throw new HttpError(415, "El PDF está protegido con contraseña. Quita la protección y vuelve a subirlo.");
    }
    const pages = pdf.getPageCount();
    if (pages < 1) throw new HttpError(415, "El PDF no tiene páginas.");
    if (pages > 100) throw new HttpError(413, "El PDF tiene más de 100 páginas. Divídelo en varios archivos.");
    return pages;
  }
  try {
    const probe = await PDFDocument.create();
    if (mime === "image/png") await probe.embedPng(bytes);
    else await probe.embedJpg(bytes);
  } catch {
    throw new HttpError(415, "No se pudo leer la imagen. Prueba a guardarla de nuevo como JPG o PNG.");
  }
  return 1;
}

/** Título legible a partir del nombre del archivo. */
export function titleFromFileName(name: string): string {
  const base = name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
  return (base || "Documento").slice(0, 160);
}

export function sanitizeTitle(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const t = raw.replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, 160);
  return t || null;
}

const ID_RE = /^[a-z0-9]{10,40}$/i;

/** Lista de IDs de anexos guardada como JSON en el CV (sin duplicados ni basura). */
export function parseAttachmentIds(raw: unknown): string[] {
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  const ids = value.filter((x): x is string => typeof x === "string" && ID_RE.test(x));
  return [...new Set(ids)].slice(0, DOC_MAX_COUNT);
}

const PAGE_PT: Record<PageSize, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
};

/**
 * Añade tras el PDF del CV los documentos anexos, en el orden indicado.
 * Solo se usan documentos del propio usuario; los que ya no existen se omiten.
 */
export async function appendAttachments(
  cvPdf: Uint8Array,
  userId: string,
  ids: string[],
  pageSize: PageSize,
): Promise<{ pdf: Uint8Array; added: number }> {
  if (!ids.length) return { pdf: cvPdf, added: 0 };
  const docs = await prisma.document.findMany({ where: { userId, id: { in: ids } } });
  const byId = new Map(docs.map((d) => [d.id, d]));
  const ordered = ids.map((id) => byId.get(id)).filter((d) => d !== undefined);
  if (!ordered.length) return { pdf: cvPdf, added: 0 };

  const out = await PDFDocument.load(cvPdf);
  const [pw, ph] = PAGE_PT[pageSize];
  const margin = 18;
  let added = 0;

  for (const doc of ordered) {
    try {
      if (doc.mime === "application/pdf") {
        const src = await PDFDocument.load(doc.data, { ignoreEncryption: true, updateMetadata: false });
        const pages = await out.copyPages(src, src.getPageIndices());
        for (const p of pages) out.addPage(p);
        added += pages.length;
      } else if (doc.mime === "image/jpeg" || doc.mime === "image/png") {
        const img = doc.mime === "image/png" ? await out.embedPng(doc.data) : await out.embedJpg(doc.data);
        // Página vertical u horizontal según la forma de la imagen
        const landscape = img.width > img.height;
        const [w, h] = landscape ? [ph, pw] : [pw, ph];
        const scale = Math.min((w - margin * 2) / img.width, (h - margin * 2) / img.height);
        const iw = img.width * scale;
        const ih = img.height * scale;
        const page = out.addPage([w, h]);
        page.drawImage(img, { x: (w - iw) / 2, y: (h - ih) / 2, width: iw, height: ih });
        added += 1;
      }
    } catch (e) {
      // Un anexo dañado no debe impedir descargar el CV
      console.error(`No se pudo anexar el documento ${doc.id}:`, e);
    }
  }
  return { pdf: await out.save(), added };
}
