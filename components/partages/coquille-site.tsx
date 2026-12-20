"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/partages/header";
import Footer from "@/components/partages/footer";
import BulleWhatsapp from "@/components/partages/bulle-whatsapp";

/**
 * Enveloppe principale du site :
 * - Pages d'authentification : contenu centré sans Header ni Footer
 * - Espaces privés (locataire, propriétaire, admin) : uniquement leur propre layout avec MenuLateral
 * - Pages publiques : Header + contenu + Footer + bulle WhatsApp
 */
export default function CoquilleSite({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";

  const estPageAuth =
    pathname.endsWith("/connexion") ||
    pathname.endsWith("/inscription") ||
    pathname.endsWith("/finaliser-inscription") ||
    pathname.endsWith("/mot-de-passe-oublie") ||
    pathname.endsWith("/reinitialiser-mot-de-passe");

  if (estPageAuth) {
    return <main className="min-h-screen">{children}</main>;
  }

  const estEspacePrive = /^\/(fr|en)\/(admin|proprietaire|locataire)(\/|$)/.test(
    pathname
  );

  if (estEspacePrive) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <BulleWhatsapp />
    </>
  );
}
