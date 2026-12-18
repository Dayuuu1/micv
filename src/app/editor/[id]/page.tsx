import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Editor } from "@/components/editor/Editor";
import { Spinner } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { listDocuments } from "@/lib/documents";
import { getOwnedResume, photoDataUrl } from "@/lib/resumes";

export const metadata: Metadata = { title: "Editor" };

async function EditorLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const resume = await getOwnedResume(user.id, id);
  if (!resume) notFound();
  const [photo, documents] = await Promise.all([photoDataUrl(resume.data.basics.photoId, user.id), listDocuments(user.id)]);
  return <Editor resume={resume} initialPhoto={photo} initialDocuments={documents} />;
}

function EditorSkeleton() {
  return (
    <div className="flex h-dvh flex-col">
      <div className="h-14 border-b border-line bg-white" />
      <div className="grid flex-1 place-items-center">
        <div className="flex flex-col items-center gap-3 text-sm text-stone-500">
          <Spinner className="size-6" />
          Cargando editor…
        </div>
      </div>
    </div>
  );
}

export default function EditorPage({ params }: PageProps<"/editor/[id]">) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EditorLoader params={params} />
    </Suspense>
  );
}
