import type { Metadata } from "next";
import { Suspense } from "react";
import { DocumentsManager } from "@/components/documents/DocumentsManager";
import { requireUser } from "@/lib/auth";
import { listDocuments } from "@/lib/documents";

export const metadata: Metadata = { title: "Mis documentos" };

async function Documents() {
  const user = await requireUser();
  return <DocumentsManager initial={await listDocuments(user.id)} />;
}

export default function DocumentsPage() {
  return (
    <Suspense
      fallback={
        <div>
          <div className="h-10 w-64 animate-pulse rounded-lg bg-stone-200" />
          <div className="mt-8 h-40 animate-pulse rounded-2xl bg-stone-200/70" />
        </div>
      }
    >
      <Documents />
    </Suspense>
  );
}
