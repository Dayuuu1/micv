import { prisma } from "@/lib/db";
import { errorResponse, guard, handle } from "@/lib/http";

const MAX_BYTES = 3 * 1024 * 1024;

/** Detecta el tipo real de imagen por sus primeros bytes. */
function sniffImage(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

/** Sube una foto (el cliente ya la recorta y redimensiona). Cuerpo: bytes de la imagen. */
export const POST = handle(async (req: Request) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BYTES) return errorResponse(413, "La imagen supera los 3 MB");
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length === 0) return errorResponse(400, "No se recibió ninguna imagen");
  if (bytes.length > MAX_BYTES) return errorResponse(413, "La imagen supera los 3 MB");
  const mime = sniffImage(bytes);
  if (!mime) return errorResponse(415, "Formato no admitido. Usa JPG, PNG o WebP.");

  const photo = await prisma.photo.create({
    data: { userId: user.id, mime, data: bytes },
    select: { id: true },
  });

  // Limpieza: borra fotos antiguas (más de 1 día) que ya no usa ningún CV.
  const [photos, resumes] = await Promise.all([
    prisma.photo.findMany({
      where: { userId: user.id, createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      select: { id: true },
    }),
    prisma.resume.findMany({ where: { userId: user.id }, select: { data: true } }),
  ]);
  const orphans = photos.filter((p) => !resumes.some((r) => r.data.includes(`"photoId":"${p.id}"`)));
  if (orphans.length) {
    await prisma.photo.deleteMany({ where: { id: { in: orphans.map((p) => p.id) }, userId: user.id } });
  }

  return Response.json(photo, { status: 201 });
});
