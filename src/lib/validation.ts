import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().max(200).pipe(z.email("Introduce un correo válido"));
export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(200, "La contraseña es demasiado larga");
export const nameSchema = z
  .string()
  .trim()
  .min(2, "Escribe tu nombre (mínimo 2 caracteres)")
  .max(80, "El nombre es demasiado largo");

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Datos no válidos";
}
