import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { AuthFormError } from "@/components/AuthFormError";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegisterPage({ searchParams }: PageProps<"/registro">) {
  return (
    <AuthForm
      mode="register"
      serverError={
        <Suspense fallback={null}>
          <AuthFormError searchParams={searchParams} />
        </Suspense>
      }
    />
  );
}
