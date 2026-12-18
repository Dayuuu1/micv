import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import deskImg from "@/assets/images/desk.jpg";
import { TemplateThumb } from "@/components/preview/TemplateThumb";
import { Logo } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";

async function RedirectIfAuthenticated() {
  const user = await getCurrentUser();
  if (user) redirect("/panel");
  return null;
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen flex-1 lg:grid-cols-[1fr_1.05fr]">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="MiCV, inicio" className="self-start">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</div>
        <p className="text-center text-xs text-stone-400">© MiCV · Tus datos solo te pertenecen a ti.</p>
      </div>
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image src={deskImg} alt="" fill placeholder="blur" sizes="52vw" className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-ink/80 via-ink/70 to-ink/90" />
        <div className="absolute inset-0 bg-[radial-gradient(40rem_30rem_at_70%_20%,rgba(168,131,79,0.35),transparent_70%)]" />
        <div className="relative flex h-full flex-col justify-center px-16">
          <div className="mx-auto w-full max-w-[400px] rotate-2 overflow-hidden rounded-md shadow-2xl ring-1 ring-white/10">
            <TemplateThumb template="ejecutivo" />
          </div>
          <blockquote className="mx-auto mt-12 max-w-md text-center">
            <p className="font-display text-2xl leading-snug text-white italic">
              “Un buen currículum no cuenta todo lo que hiciste: muestra lo mejor de quién eres.”
            </p>
          </blockquote>
        </div>
      </div>
    </div>
  );
}
