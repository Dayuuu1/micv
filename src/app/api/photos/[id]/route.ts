import { prisma } from "@/lib/db";
import { errorResponse, guard, handle } from "@/lib/http";

export const GET = handle(async (req: Request, ctx: RouteContext<"/api/photos/[id]">) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const { id } = await ctx.params;
  const photo = await prisma.photo.findFirst({ where: { id, userId: user.id } });
  if (!photo) return errorResponse(404, "Foto no encontrada");
  return new Response(Buffer.from(photo.data), {
    headers: {
      "Content-Type": photo.mime,
      // El contenido de un id nunca cambia
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
