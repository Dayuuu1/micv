import { errorResponse, guard, handle, rateLimit } from "@/lib/http";
import { getOwnedResume, pdfResponse, renderResumePdfWithAttachments } from "@/lib/resumes";

export const GET = handle(async (req: Request, ctx: RouteContext<"/api/resumes/[id]/pdf">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  if (!rateLimit(`pdf:${user.id}`, 30, 60 * 1000)) {
    return errorResponse(429, "Has generado muchos PDF seguidos. Espera un momento.");
  }
  const { id } = await ctx.params;
  const resume = await getOwnedResume(user.id, id);
  if (!resume) return errorResponse(404, "CV no encontrado");
  const params = new URL(req.url).searchParams;
  // ?anexos=0 descarga solo el CV aunque tenga anexos activados
  const { pdf, fileName } = await renderResumePdfWithAttachments(resume, user.id, params.get("anexos") !== "0");
  const inline = params.get("view") === "1";
  return pdfResponse(pdf, fileName, inline ? "inline" : "attachment");
});
