import type { Metadata } from "next";
import { Suspense } from "react";
import { ResumeList } from "@/components/dashboard/ResumeList";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toDTO } from "@/lib/resumes";

export const metadata: Metadata = { title: "Mis currículums" };

async function Dashboard() {
  const user = await requireUser();
  const rows = await prisma.resume.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
  return <ResumeList resumes={rows.map(toDTO)} firstName={user.name.split(" ")[0]} />;
}

function DashboardSkeleton() {
  return (
    <div>
      <div className="h-9 w-72 animate-pulse rounded-lg bg-stone-200" />
      <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[210/297] animate-pulse rounded-xl bg-stone-200/70" />
        ))}
      </div>
    </div>
  );
}

export default function PanelPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}
