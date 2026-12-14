"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Bouton from "@/components/ui/bouton";
import MenuUtilisateur from "@/components/partages/menu-utilisateur";

export default function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { locale } = useParams();
  const pathname = usePathname();

  const liens = [
    { label: "Rechercher", href: "/" + locale + "/recherche" },
    { label: "Louer un logement", href: "/" + locale + "/louer-un-logement" },
    { label: "Acheter une maison", href: "/" + locale + "/acheter-une-maison" },
    { label: "À propos", href: "/" + locale + "/a-propos" },
    { label: "Contact", href: "/" + locale + "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/30 bg-fond/40 shadow-[0_8px_32px_rgba(37,51,46,0.08)] backdrop-blur-2xl supports-[backdrop-filter]:bg-fond/35">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href={"/" + locale} className="flex items-center">
          <img src="/images/accueil/icone-opendoor.png" alt="Open Doors" className="h-14 w-auto sm:h-16" />
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {liens.map((lien) => {
            const estActif = pathname === lien.href || pathname.startsWith(lien.href + "/");
            return (
              <Link
                key={lien.href}
                href={lien.href}
                aria-current={estActif ? "page" : undefined}
                className={
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition-all " +
                  (estActif
                    ? "bg-sable font-semibold text-argile"
                    : "text-encre/75 hover:bg-sable/60 hover:text-argile")
                }
              >
                {lien.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Bouton variante="fantome" href={"/" + locale + "/connexion"}>
            Connexion
          </Bouton>
          <Bouton variante="principal" href={"/" + locale + "/inscription"}>
            Publier un bien
          </Bouton>
          <MenuUtilisateur />
        </div>

        <button className="rounded-xl p-2 text-encre transition-colors hover:bg-sable lg:hidden" onClick={() => setMenuOuvert(!menuOuvert)} aria-label="Ouvrir le menu">
          {menuOuvert ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOuvert && (
        <nav className="animate-entree flex flex-col gap-4 border-t border-white/30 bg-fond/80 px-6 py-5 shadow-lg backdrop-blur-2xl lg:hidden">
          {liens.map((lien) => {
            const estActif = pathname === lien.href || pathname.startsWith(lien.href + "/");
            return (
              <Link
                key={lien.href}
                href={lien.href}
                onClick={() => setMenuOuvert(false)}
                aria-current={estActif ? "page" : undefined}
                className={
                  "rounded-xl px-3 py-2 text-sm transition-colors " +
                  (estActif
                    ? "bg-sable font-semibold text-argile"
                    : "text-encre/80 hover:bg-sable/60 hover:text-argile")
                }
              >
                {lien.label}
              </Link>
            );
          })}
          <Bouton variante="fantome" href={"/" + locale + "/connexion"} className="w-full">
            Connexion
          </Bouton>
          <Bouton variante="principal" href={"/" + locale + "/inscription"} className="w-full">
            Publier un bien
          </Bouton>
        </nav>
      )}
    </header>
  );
}