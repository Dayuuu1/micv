import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PublicResume } from "@/components/PublicResume";
import { Spinner } from "@/components/ui";
import { getPublicResume, photoDataUrl } from "@/lib/resumes";
import { resumeDisplayName } from "@/resume/render";

export const metadata: Metadata = {
  title: "Currículum",
  // Los CV públicos se comparten por enlace, pero no se indexan en buscadores
  robots: { index: false, follow: false },
};

async function PublicLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const resume = await getPublicResume(slug);
  if (!resume) notFound();
  const photo = resume.settings.photo.show ? await photoDataUrl(resume.data.basics.photoId, resume.userId) : null;
  return (
    <PublicResume
      slug={slug}
      name={resumeDisplayName(resume.data) || resume.title}
      headline={resume.data.basics.headline}
      data={resume.data}
      settings={resume.settings}
      photoSrc={photo}
    />
  );
}

export default function PublicResumePage({ params }: PageProps<"/cv/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center">
          <Spinner className="size-6" />
        </div>
      }
    >
      <PublicLoader params={params} />
    </Suspense>
  );
}
