"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import Bouton from "@/components/ui/bouton";
import MenuUtilisateur from "@/components/partages/menu-utilisateur";
import { useUtilisateur } from "@/hooks/use-utilisateur";
import { creerClientNavigateur } from "@/lib/supabase/client";
import { cheminTableauDeBord, libelleRole } from "@/lib/utils";

export default function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { locale } = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const { profil, chargement, estConnecte } = useUtilisateur();

  const langue = locale === "en" ? "en" : "fr";

  const liens = [
    { label: "Rechercher", href: `/${langue}/recherche` },
    { label: "Louer un logement", href: `/${langue}/louer-un-logement` },
    { label: "Acheter une maison", href: `/${langue}/acheter-une-maison` },
    { label: "À propos", href: `/${langue}/a-propos` },
    { label: "Contact", href: `/${langue}/contact` },
  ];

  async function deconnexionMobile() {
    const supabase = creerClientNavigateur();
    await supabase.auth.signOut();
    setMenuOuvert(false);
    router.push(`/${langue}`);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/30 bg-fond/40 shadow-[0_8px_32px_rgba(37,51,46,0.08)] backdrop-blur-2xl supports-[backdrop-filter]:bg-fond/35">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href={`/${langue}`} className="flex items-center">
          <img
            src="/images/accueil/icone-opendoor.png"
            alt="Open Doors"
            className="h-16 w-auto sm:h-20"
          />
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
          {chargement ? (
            <div className="h-10 w-36 animate-pulse rounded-full bg-sable/70" />
          ) : estConnecte && profil ? (
            <>
              {(profil.role === "proprietaire" || profil.role === "admin") && (
                <Bouton variante="principal" href={cheminTableauDeBord(profil.role, langue)}>
                  <LayoutDashboard className="h-4 w-4" />
                  Mon espace
                </Bouton>
              )}
              <MenuUtilisateur />
            </>
          ) : (
            <>
              <Bouton variante="fantome" href={`/${langue}/connexion`}>
                Connexion
              </Bouton>
              <Bouton variante="principal" href={`/${langue}/inscription`}>
                Publier un bien
              </Bouton>
              <MenuUtilisateur />
            </>
          )}
        </div>

        <button
          className="rounded-xl p-2 text-encre transition-colors hover:bg-sable lg:hidden"
          onClick={() => setMenuOuvert(!menuOuvert)}
          aria-label="Ouvrir le menu"
        >
          {menuOuvert ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOuvert && (
        <nav className="animate-entree flex flex-col gap-3 border-t border-white/30 bg-fond/90 px-6 py-5 shadow-lg backdrop-blur-2xl lg:hidden">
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

          {estConnecte && profil ? (
            <div className="mt-2 space-y-2.5 border-t border-ligne pt-3">
              <div className="px-2">
                <p className="text-sm font-semibold text-encre">
                  {`${profil.prenom ?? ""} ${profil.nom ?? ""}`.trim() || "Mon compte"}
                </p>
                <p className="text-xs font-medium text-argile">{libelleRole(profil.role)}</p>
              </div>
              {(profil.role === "proprietaire" || profil.role === "admin") && (
                <Bouton
                  variante="principal"
                  href={cheminTableauDeBord(profil.role, langue)}
                  className="w-full"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Mon espace
                </Bouton>
              )}
              <button
                type="button"
                onClick={deconnexionMobile}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100"
              >
                <LogOut className="h-4 w-4" />
                Se déconnecter
              </button>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-2.5 border-t border-ligne pt-3">
              <Bouton variante="fantome" href={`/${langue}/connexion`} className="w-full">
                Connexion
              </Bouton>
              <Bouton variante="principal" href={`/${langue}/inscription`} className="w-full">
                Publier un bien
              </Bouton>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
