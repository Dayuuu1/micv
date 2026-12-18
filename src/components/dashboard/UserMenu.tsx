"use client";

import { FileText, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Menu } from "@/components/ui";

export function UserMenu({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }

  return (
    <Menu
      label="Menú de usuario"
      trigger={
        <span className="flex cursor-pointer items-center gap-3 rounded-full py-1 pr-1 pl-3 hover:bg-stone-100">
          <span className="hidden text-right leading-tight sm:block">
            <span className="block text-sm font-medium text-ink">{name}</span>
            <span className="block text-xs text-stone-500">{email}</span>
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-ink text-[13px] font-semibold text-white">
            {initials || "?"}
          </span>
        </span>
      }
      items={[
        { label: "Mis currículums", icon: FileText, onSelect: () => router.push("/panel") },
        { label: "Mi cuenta", icon: UserRound, onSelect: () => router.push("/panel/cuenta") },
        "separator",
        { label: "Cerrar sesión", icon: LogOut, onSelect: logout },
      ]}
    />
  );
}
