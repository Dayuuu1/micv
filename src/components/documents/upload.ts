import type { DocumentInfo } from "@/lib/document-types";

const MAX_BYTES = 20 * 1024 * 1024;
const OK_TYPES = new Set(["application/pdf", "image/jpeg", "image/png"]);
const OK_EXT = /\.(pdf|jpe?g|png)$/i;

/** Sube un documento. attachTo: id de un CV al que anexarlo directamente. */
export async function uploadDocument(file: File, attachTo?: string): Promise<DocumentInfo> {
  if (!OK_TYPES.has(file.type) && !OK_EXT.test(file.name)) {
    throw new Error(`«${file.name}»: formato no admitido. Usa PDF, JPG o PNG.`);
  }
  if (file.size > MAX_BYTES) throw new Error(`«${file.name}» supera los 20 MB.`);
  const params = new URLSearchParams({ name: file.name });
  if (attachTo) params.set("attachTo", attachTo);
  const res = await fetch(`/api/documents?${params}`, {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`«${file.name}»: ${json.error ?? "no se pudo subir"}`);
  return json as DocumentInfo;
}

/**
 * Sube varios archivos uno tras otro.
 * Devuelve los subidos y los mensajes de error (un fallo no detiene el resto).
 */
export async function uploadMany(
  files: File[],
  onProgress: (done: number, total: number) => void,
  attachTo?: string,
): Promise<{ uploaded: DocumentInfo[]; errors: string[] }> {
  const uploaded: DocumentInfo[] = [];
  const errors: string[] = [];
  for (let i = 0; i < files.length; i++) {
    onProgress(i, files.length);
    try {
      uploaded.push(await uploadDocument(files[i], attachTo));
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  onProgress(files.length, files.length);
  return { uploaded, errors };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toLocaleString("es", { maximumFractionDigits: 1 })} MB`;
}

export function docKindLabel(mime: string): string {
  return mime === "application/pdf" ? "PDF" : mime === "image/png" ? "PNG" : "JPG";
}

export function pagesLabel(n: number): string {
  return `${n} ${n === 1 ? "pág." : "págs."}`;
}
