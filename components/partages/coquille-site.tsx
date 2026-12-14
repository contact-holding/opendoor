"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/partages/header";
import Footer from "@/components/partages/footer";

/**
 * Enveloppe principale du site :
 * affiche le Header et le Footer partout, sauf sur les pages de connexion et d'inscription.
 */
export default function CoquilleSite({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // On vérifie si l'utilisateur se trouve sur une page d'authentification
  const estPageAuth =
    pathname.endsWith("/connexion") || pathname.endsWith("/inscription");

  if (estPageAuth) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
    </>
  );
}