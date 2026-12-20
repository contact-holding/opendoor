"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  History,
  Wrench,
  Home,
  FileSignature,
  Users,
  Scale,
  LogOut,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";
import { useUtilisateur } from "@/hooks/use-utilisateur";
import { creerClientNavigateur } from "@/lib/supabase/client";
import { libelleRole } from "@/lib/utils";

const liensParEspace = {
  locataire: [
    { label: "Tableau de bord", href: "/locataire/tableau-de-bord", icone: LayoutDashboard },
    { label: "Mes documents", href: "/locataire/mes-documents", icone: FileText },
    { label: "Historique", href: "/locataire/historique", icone: History },
    { label: "Mes incidents", href: "/locataire/mes-incidents", icone: Wrench },
  ],
  proprietaire: [
    { label: "Tableau de bord", href: "/proprietaire/tableau-de-bord", icone: LayoutDashboard },
    { label: "Mes biens", href: "/proprietaire/mes-biens", icone: Home },
    { label: "Mes contrats", href: "/proprietaire/mes-contrats", icone: FileSignature },
    { label: "Historique", href: "/proprietaire/historique", icone: History },
  ],
  admin: [
    { label: "Tableau de bord", href: "/admin/tableau-de-bord", icone: LayoutDashboard },
    { label: "Utilisateurs", href: "/admin/utilisateurs", icone: Users },
    { label: "Biens", href: "/admin/biens", icone: Home },
    { label: "Litiges", href: "/admin/litiges", icone: Scale },
  ],
};

export default function MenuLateral({
  espace,
}: {
  espace: "locataire" | "proprietaire" | "admin";
}) {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const { profil } = useUtilisateur();
  const [menuMobileOuvert, setMenuMobileOuvert] = useState(false);

  const langue = params?.locale === "en" ? "en" : "fr";
  const liens = liensParEspace[espace];

  async function gererDeconnexion() {
    const supabase = creerClientNavigateur();
    await supabase.auth.signOut();
    router.push(`/${langue}`);
    router.refresh();
  }

  const contenuMenu = (
    <>
      <div>
        <div className="mb-5 flex items-center justify-between">
          <Link href={`/${langue}`} className="flex items-center gap-2">
            <img
              src="/images/accueil/icone-opendoor.png"
              alt="Open Doors"
              className="h-10 w-auto"
            />
          </Link>
          <span className="rounded-full bg-sable px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-argile">
            {espace === "proprietaire" ? "Publieur" : espace}
          </span>
        </div>

        <Link
          href={`/${langue}/${espace}/profil`}
          onClick={() => setMenuMobileOuvert(false)}
          className="mb-5 block rounded-2xl border border-[#E5D9F5] bg-sable/50 p-3.5 transition-all hover:border-argile/40 hover:bg-sable/80"
        >
          <p className="truncate text-sm font-semibold text-encre">
            {profil
              ? `${profil.prenom ?? ""} ${profil.nom ?? ""}`.trim() || "Mon compte"
              : "Chargement…"}
          </p>
          <p className="mt-0.5 text-xs font-medium text-argile">
            {profil ? libelleRole(profil.role) : "Espace personnel"}
          </p>
        </Link>

        <nav className="flex flex-col gap-1">
          {liens.map((lien) => {
            const actif = pathname?.includes(lien.href);
            const Icone = lien.icone;
            return (
              <Link
                key={lien.href}
                href={`/${langue}${lien.href}`}
                onClick={() => setMenuMobileOuvert(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  actif
                    ? "bg-argile text-fond shadow-sm"
                    : "text-encre/75 hover:translate-x-0.5 hover:bg-sable hover:text-argile"
                }`}
              >
                <Icone className="h-4 w-4" />
                {lien.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1.5 border-t border-ligne pt-4">
        <Link
          href={`/${langue}`}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-encre/75 transition-colors hover:bg-sable hover:text-encre"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au site
        </Link>

        <button
          type="button"
          onClick={gererDeconnexion}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Se déconnecter
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Barre supérieure sur mobile */}
      <div className="flex items-center justify-between border-b border-ligne bg-fond px-4 py-3 md:hidden">
        <Link href={`/${langue}`} className="flex items-center gap-2">
          <img
            src="/images/accueil/icone-opendoor.png"
            alt="Open Doors"
            className="h-9 w-auto"
          />
          <span className="rounded-full bg-sable px-2.5 py-0.5 text-[11px] font-semibold uppercase text-argile">
            {espace === "proprietaire" ? "Publieur" : espace}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={gererDeconnexion}
            className="rounded-xl p-2 text-red-600 transition-colors hover:bg-red-50"
            aria-label="Se déconnecter"
            title="Se déconnecter"
          >
            <LogOut className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setMenuMobileOuvert(!menuMobileOuvert)}
            className="rounded-xl p-2 text-encre transition-colors hover:bg-sable"
            aria-label="Ouvrir le menu de l'espace"
          >
            {menuMobileOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuMobileOuvert && (
        <div className="animate-entree flex flex-col justify-between gap-6 border-b border-ligne bg-fond p-5 md:hidden">
          {contenuMenu}
        </div>
      )}

      {/* Barre latérale fixe sur ordinateur : toujours visible sur toute la hauteur de l'écran */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between overflow-y-auto border-r border-ligne bg-fond p-5 md:flex">
        {contenuMenu}
      </aside>
    </>
  );
}
