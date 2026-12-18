import { z } from "zod";
import { prisma } from "@/lib/db";
import { errorResponse, guard, handle, readJson } from "@/lib/http";
import { createEmptyResume, createSampleResume, templateDefaults } from "@/resume/defaults";
import { TEMPLATE_IDS } from "@/resume/templates/meta";
import type { TemplateId } from "@/resume/types";

const MAX_RESUMES = 50;

export const GET = handle(async (req: Request) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const resumes = await prisma.resume.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, updatedAt: true, isPublic: true },
  });
  return Response.json(resumes);
});

const createSchema = z.object({
  title: z.string().trim().max(120).optional(),
  template: z.enum(TEMPLATE_IDS as [TemplateId, ...TemplateId[]]).optional(),
  mode: z.enum(["blank", "sample"]).default("blank"),
});

export const POST = handle(async (req: Request) => {
  const { user, error } = await guard(req);
  if (error) return error;
  const parsed = createSchema.safeParse(await readJson(req, 10_000));
  if (!parsed.success) return errorResponse(400, "Datos no válidos");

  const count = await prisma.resume.count({ where: { userId: user.id } });
  if (count >= MAX_RESUMES) return errorResponse(400, `Puedes tener hasta ${MAX_RESUMES} CV.`);

  const { title, template, mode } = parsed.data;
  const data = mode === "sample" ? createSampleResume() : createEmptyResume(user.name, user.email);
  const settings = templateDefaults(template ?? "aurora");
  const resume = await prisma.resume.create({
    data: {
      userId: user.id,
      title: title || (mode === "sample" ? "CV de ejemplo" : "Mi currículum"),
      data: JSON.stringify(data),
      settings: JSON.stringify(settings),
    },
    select: { id: true },
  });
  return Response.json(resume, { status: 201 });
});
