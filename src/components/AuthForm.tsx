"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button, Field, Input } from "@/components/ui";

interface AuthFormProps {
  mode: "login" | "register";
  /** Error devuelto por el servidor cuando el formulario se envió sin JavaScript */
  serverError?: ReactNode;
}

export function AuthForm({ mode, serverError }: AuthFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === "register";
  const endpoint = `/api/auth/${isRegister ? "register" : "login"}`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "No se pudo completar la operación");
        setLoading(false);
        return;
      }
      router.replace("/panel");
      router.refresh();
    } catch {
      setError("No hay conexión con el servidor. Inténtalo de nuevo.");
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        {isRegister ? "Crea tu cuenta" : "Bienvenido de nuevo"}
      </h1>
      <p className="mt-2 text-sm text-stone-500">
        {isRegister
          ? "Empieza a construir un currículum que abra puertas."
          : "Inicia sesión para continuar con tus currículums."}
      </p>

      {/* method/action: si el JavaScript no carga, el navegador envía un POST a la API
          (nunca un GET que dejaría la contraseña en la URL) y la API responde con una redirección. */}
      <form method="post" action={endpoint} onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        {isRegister ? (
          <Field label="Nombre completo">
            {(id) => <Input id={id} name="name" autoComplete="name" required placeholder="Ej. Laura Gómez" />}
          </Field>
        ) : null}
        <Field label="Correo electrónico">
          {(id) => <Input id={id} name="email" type="email" autoComplete="email" required placeholder="tu@correo.com" />}
        </Field>
        <Field label="Contraseña" hint={isRegister ? "Mínimo 8 caracteres." : undefined}>
          {(id) => (
            <div className="relative">
              <Input
                id={id}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={isRegister ? 8 : undefined}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 grid w-10 place-items-center text-stone-400 hover:text-ink"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          )}
        </Field>

        {error ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : (
          serverError
        )}

        <Button type="submit" size="lg" loading={loading} className="w-full">
          {isRegister ? "Crear cuenta" : "Iniciar sesión"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-500">
        {isRegister ? "¿Ya tienes cuenta? " : "¿Aún no tienes cuenta? "}
        <Link href={isRegister ? "/login" : "/registro"} className="font-semibold text-gold-dark hover:underline">
          {isRegister ? "Inicia sesión" : "Regístrate gratis"}
        </Link>
      </p>
    </div>
  );
}
