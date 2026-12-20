"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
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

export default function MenuLateral({ espace }: { espace: "locataire" | "proprietaire" | "admin" }) {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const { profil } = useUtilisateur();

  const langue = params?.locale === "en" ? "en" : "fr";
  const liens = liensParEspace[espace];

  async function gererDeconnexion() {
    const supabase = creerClientNavigateur();
    await supabase.auth.signOut();
    router.push(`/${langue}`);
    router.refresh();
  }

  return (
    <aside className="flex h-full min-h-screen w-64 shrink-0 flex-col justify-between border-r border-ligne bg-fond p-5">
      <div>
        {profil && (
          <div className="mb-5 rounded-2xl border border-[#E5D9F5] bg-sable/50 p-3.5">
            <p className="truncate text-sm font-semibold text-encre">
              {`${profil.prenom ?? ""} ${profil.nom ?? ""}`.trim() || "Mon compte"}
            </p>
            <p className="mt-0.5 text-xs font-medium text-argile">
              {libelleRole(profil.role)}
            </p>
          </div>
        )}

        <nav className="flex flex-col gap-1">
          {liens.map((lien) => {
            const actif = pathname?.includes(lien.href);
            const Icone = lien.icone;
            return (
              <Link
                key={lien.href}
                href={`/${langue}${lien.href}`}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  actif
                    ? "bg-argile text-fond shadow-sm"
                    : "text-encre/70 hover:translate-x-0.5 hover:bg-sable"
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
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-encre/70 transition-colors hover:bg-sable hover:text-encre"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au site
        </Link>

        <button
          type="button"
          onClick={gererDeconnexion}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
