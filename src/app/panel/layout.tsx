import Link from "next/link";
import { Suspense } from "react";
import { UserMenu } from "@/components/dashboard/UserMenu";
import { Logo } from "@/components/ui";
import { requireUser } from "@/lib/auth";

async function CurrentUserMenu() {
  const user = await requireUser();
  return <UserMenu name={user.name} email={user.email} />;
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-8">
            <Link href="/panel" aria-label="Mis currículums">
              <Logo />
            </Link>
            <nav className="hidden items-center gap-1 text-sm sm:flex">
              <Link href="/panel" className="rounded-lg px-3 py-2 font-medium text-ink-soft hover:bg-stone-100 hover:text-ink">
                Mis CV
              </Link>
              <Link href="/panel/documentos" className="rounded-lg px-3 py-2 font-medium text-ink-soft hover:bg-stone-100 hover:text-ink">
                Mis documentos
              </Link>
              <Link href="/panel/cuenta" className="rounded-lg px-3 py-2 font-medium text-ink-soft hover:bg-stone-100 hover:text-ink">
                Mi cuenta
              </Link>
            </nav>
          </div>
          <Suspense fallback={<div className="h-9 w-9 animate-pulse rounded-full bg-stone-200" />}>
            <CurrentUserMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">{children}</main>
    </div>
  );
}
