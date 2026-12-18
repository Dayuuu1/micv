import { clientIp, errorResponse, handle, rateLimit } from "@/lib/http";
import { getPublicResume, pdfResponse, renderResumePdf } from "@/lib/resumes";

export const GET = handle(async (req: Request, ctx: RouteContext<"/api/public/[slug]/pdf">) => {
  if (!rateLimit(`public-pdf:${clientIp(req)}`, 10, 60 * 1000)) {
    return errorResponse(429, "Demasiadas descargas seguidas. Espera un momento.");
  }
  const { slug } = await ctx.params;
  const resume = await getPublicResume(slug);
  if (!resume) return errorResponse(404, "CV no encontrado");
  const { pdf, fileName } = await renderResumePdf(resume, resume.userId);
  return pdfResponse(pdf, fileName);
});
