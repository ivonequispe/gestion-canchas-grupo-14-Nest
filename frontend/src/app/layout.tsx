import type { Metadata } from "next";
import "./globals.css";
import "bootstrap/dist/css/bootstrap.min.css";
import CourtFlowShell from "@/components/layout/CourtFlowShell";

export const metadata: Metadata = {
  title: "CourtFlow | Gestión de canchas",
  description: "Gestión de canchas, horarios y disponibilidad",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body><CourtFlowShell>{children}</CourtFlowShell></body>
    </html>
  );
}
