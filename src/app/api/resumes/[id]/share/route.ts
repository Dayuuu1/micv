import { randomBytes } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { errorResponse, guard, handle, readJson } from "@/lib/http";
import { normalizeData, parseJson } from "@/resume/normalize";

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export const POST = handle(async (req: Request, ctx: RouteContext<"/api/resumes/[id]/share">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const body = z.object({ isPublic: z.boolean() }).safeParse(await readJson(req, 1000));
  if (!body.success) return errorResponse(400, "Datos no válidos");

  const resume = await prisma.resume.findFirst({ where: { id, userId: user.id } });
  if (!resume) return errorResponse(404, "CV no encontrado");

  let slug = resume.slug;
  if (body.data.isPublic && !slug) {
    const data = normalizeData(parseJson(resume.data));
    const base = slugify(`${data.basics.firstName} ${data.basics.lastName}`) || "cv";
    slug = `${base}-${randomBytes(5).toString("hex")}`;
  }
  const updated = await prisma.resume.update({
    where: { id },
    data: { isPublic: body.data.isPublic, slug },
    select: { isPublic: true, slug: true },
  });
  return Response.json(updated);
});
