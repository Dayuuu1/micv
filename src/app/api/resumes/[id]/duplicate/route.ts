import { prisma } from "@/lib/db";
import { errorResponse, guard, handle } from "@/lib/http";

export const POST = handle(async (req: Request, ctx: RouteContext<"/api/resumes/[id]/duplicate">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const source = await prisma.resume.findFirst({ where: { id, userId: user.id } });
  if (!source) return errorResponse(404, "CV no encontrado");
  const copy = await prisma.resume.create({
    data: {
      userId: user.id,
      title: `${source.title} (copia)`.slice(0, 120),
      data: source.data,
      settings: source.settings,
      attachmentIds: source.attachmentIds,
      includeAttachments: source.includeAttachments,
    },
    select: { id: true },
  });
  return Response.json(copy, { status: 201 });
});
