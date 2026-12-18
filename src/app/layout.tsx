import type { Metadata } from "next";
import { Toaster } from "@/components/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MiCV — Currículums profesionales en minutos",
    template: "%s · MiCV",
  },
  description:
    "Crea, personaliza y descarga tu currículum en PDF con plantillas elegantes. Actualízalo cuando quieras y compártelo con un enlace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
