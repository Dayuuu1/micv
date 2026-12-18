import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "./db";
import { readSession, sessionVersion } from "./session";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
}

/** Usuario de la sesión actual (o null). Se memoriza durante la petición. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.uid },
    select: { id: true, email: true, name: true, passwordHash: true },
  });
  if (!user || sessionVersion(user.passwordHash) !== session.v) return null;
  return { id: user.id, email: user.email, name: user.name };
});

/** Para páginas: redirige al login si no hay sesión. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
