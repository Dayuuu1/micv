import { authErrorMessage } from "@/lib/auth-errors";

/** Error del formulario de acceso enviado sin JavaScript (llega como ?error=<código>). */
export async function AuthFormError({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const message = authErrorMessage((await searchParams).error);
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </p>
  );
}
