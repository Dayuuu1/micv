import Link from "next/link";
import { Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-1 flex-col items-center justify-center px-6 text-center">
      <Logo />
      <p className="mt-10 font-display text-7xl font-semibold text-gold italic">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">Página no encontrada</h1>
      <p className="mt-3 max-w-md text-stone-500">
        El enlace puede haber caducado, o el currículum ya no es público.
      </p>
      <Link href="/" className="mt-8 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-soft">
        Volver al inicio
      </Link>
    </div>
  );
}
