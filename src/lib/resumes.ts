import "server-only";
import { normalizeData, normalizeSettings, parseJson } from "@/resume/normalize";
import { buildDocument, renderResume, resumeDisplayName, resumeFileName } from "@/resume/render";
import type { ResumeData, ResumeSettings } from "@/resume/types";
import { prisma } from "./db";
import { appendAttachments, parseAttachmentIds } from "./documents";
import { inlineFontCss } from "./fonts-server";
import { htmlToPdf } from "./pdf";

export interface ResumeDTO {
  id: string;
  title: string;
  data: ResumeData;
  settings: ResumeSettings;
  isPublic: boolean;
  slug: string | null;
  updatedAt: string;
  /** Documentos anexos, en orden */
  attachmentIds: string[];
  includeAttachments: boolean;
}

type ResumeRow = {
  id: string;
  title: string;
  data: string;
  settings: string;
  isPublic: boolean;
  slug: string | null;
  updatedAt: Date;
  attachmentIds: string;
  includeAttachments: boolean;
};

export function toDTO(r: ResumeRow): ResumeDTO {
  return {
    id: r.id,
    title: r.title,
    data: normalizeData(parseJson(r.data)),
    settings: normalizeSettings(parseJson(r.settings)),
    isPublic: r.isPublic,
    slug: r.slug,
    updatedAt: r.updatedAt.toISOString(),
    attachmentIds: parseAttachmentIds(r.attachmentIds),
    includeAttachments: r.includeAttachments,
  };
}

export async function getOwnedResume(userId: string, id: string): Promise<ResumeDTO | null> {
  const r = await prisma.resume.findFirst({ where: { id, userId } });
  return r ? toDTO(r) : null;
}

export async function getPublicResume(slug: string): Promise<(ResumeDTO & { userId: string }) | null> {
  const r = await prisma.resume.findFirst({ where: { slug, isPublic: true } });
  return r ? { ...toDTO(r), userId: r.userId } : null;
}

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Foto como data: URL (solo si pertenece al usuario indicado). */
export async function photoDataUrl(photoId: string | null, userId: string): Promise<string | null> {
  if (!photoId) return null;
  const photo = await prisma.photo.findFirst({ where: { id: photoId, userId } });
  if (!photo || !ALLOWED_MIME.has(photo.mime)) return null;
  return `data:${photo.mime};base64,${Buffer.from(photo.data).toString("base64")}`;
}

export async function renderResumePdf(resume: ResumeDTO, ownerId: string): Promise<{ pdf: Uint8Array; fileName: string }> {
  const { data, settings } = resume;
  const photo = settings.photo.show ? await photoDataUrl(data.basics.photoId, ownerId) : null;
  const out = renderResume(data, settings, { mode: "print", photoSrc: photo });
  const html = buildDocument(out, {
    mode: "print",
    fontCss: inlineFontCss([settings.headingFont, settings.bodyFont]),
    title: resumeDisplayName(data) || resume.title,
    lang: settings.language,
  });
  const pdf = await htmlToPdf(html);
  return { pdf, fileName: `${resumeFileName(data, resume.title)}.pdf` };
}

/** CV en PDF seguido de sus anexos (certificados, constancias...), si los tiene activados. */
export async function renderResumePdfWithAttachments(
  resume: ResumeDTO,
  ownerId: string,
  withAttachments: boolean,
): Promise<{ pdf: Uint8Array; fileName: string }> {
  const cv = await renderResumePdf(resume, ownerId);
  if (!withAttachments || !resume.includeAttachments || !resume.attachmentIds.length) return cv;
  const { pdf, added } = await appendAttachments(cv.pdf, ownerId, resume.attachmentIds, resume.settings.pageSize);
  return added ? { pdf, fileName: cv.fileName.replace(/\.pdf$/, " con anexos.pdf") } : cv;
}

export function pdfResponse(pdf: Uint8Array, fileName: string, disposition: "attachment" | "inline" = "attachment"): Response {
  const ascii = fileName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]/g, "_");
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${ascii.replace(/"/g, "")}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
