import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { AuthFormError } from "@/components/AuthFormError";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthForm
      mode="login"
      serverError={
        <Suspense fallback={null}>
          <AuthFormError searchParams={searchParams} />
        </Suspense>
      }
    />
  );
}
