import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountForms } from "@/components/dashboard/AccountForms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Mi cuenta" };

async function Account() {
  const user = await requireUser();
  return <AccountForms name={user.name} email={user.email} />;
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Mi cuenta</h1>
      <p className="mt-2 text-sm text-stone-500">Gestiona tus datos de acceso y tu privacidad.</p>
      <Suspense fallback={<div className="mt-10 h-64 animate-pulse rounded-2xl bg-stone-200/70" />}>
        <Account />
      </Suspense>
    </div>
  );
}
