"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Menu as MenuIcon,
  Heart,
  Share2,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  UserCog,
} from "lucide-react";
import { useUtilisateur } from "@/hooks/use-utilisateur";
import { creerClientNavigateur } from "@/lib/supabase/client";
import { cheminTableauDeBord, cheminProfil, libelleRole } from "@/lib/utils";

export default function MenuUtilisateur() {
  const [ouvert, setOuvert] = useState(false);
  const { locale } = useParams();
  const router = useRouter();
  const { profil, estConnecte } = useUtilisateur();

  const langue = locale === "en" ? "en" : "fr";
  const nomComplet = profil
    ? `${profil.prenom ?? ""} ${profil.nom ?? ""}`.trim() || "Mon compte"
    : "";
  const initiales = profil
    ? `${profil.prenom?.[0] ?? ""}${profil.nom?.[0] ?? ""}`.toUpperCase() || "OD"
    : "";

  async function partager() {
    const url = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Open Doors", url });
      } catch {}
    } else {
      await navigator.clipboard.writeText(url);
      alert("Lien copié dans le presse-papier !");
    }
    setOuvert(false);
  }

  async function gererDeconnexion() {
    const supabase = creerClientNavigateur();
    await supabase.auth.signOut();
    setOuvert(false);
    router.push(`/${langue}`);
    router.refresh();
  }

  return (
    <div className="relative">
      {estConnecte && profil ? (
        <button
          type="button"
          onClick={() => setOuvert(!ouvert)}
          className="flex items-center gap-2.5 rounded-full border border-[#D8C7F0] bg-fond/90 py-1.5 pl-1.5 pr-3 text-left shadow-sm transition-all duration-200 hover:border-argile hover:bg-sable/60"
          aria-label="Mon espace"
        >
          {profil.avatar_url ? (
            <img
              src={profil.avatar_url}
              alt={nomComplet}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-argile text-xs font-bold text-fond">
              {initiales}
            </span>
          )}
          <div className="hidden leading-tight xl:block">
            <p className="max-w-[130px] truncate text-xs font-semibold text-encre">
              {nomComplet}
            </p>
            <p className="text-[11px] font-medium text-argile">
              {libelleRole(profil.role)}
            </p>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-encre/60 transition-transform duration-200 ${
              ouvert ? "rotate-180" : ""
            }`}
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOuvert(!ouvert)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ligne hover:bg-sable"
          aria-label="Mon espace"
        >
          <MenuIcon className="h-4 w-4" />
        </button>
      )}

      {ouvert && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOuvert(false)} />
          <div className="animate-modale absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[#E5D9F5] bg-fond p-2 shadow-[0_18px_45px_rgba(37,51,46,0.14)]">
            {estConnecte && profil && (
              <div className="mb-1.5 border-b border-ligne px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-encre">{nomComplet}</p>
                <p className="text-xs font-medium text-argile">{libelleRole(profil.role)}</p>
              </div>
            )}

            {estConnecte &&
              profil &&
              (profil.role === "proprietaire" || profil.role === "admin") && (
                <>
                  <Link
                    href={cheminTableauDeBord(profil.role, langue)}
                    onClick={() => setOuvert(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-encre transition-colors hover:bg-sable"
                  >
                    <LayoutDashboard className="h-4 w-4 text-argile" /> Tableau de bord
                  </Link>
                  <Link
                    href={cheminProfil(profil.role, langue)}
                    onClick={() => setOuvert(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-encre transition-colors hover:bg-sable"
                  >
                    <UserCog className="h-4 w-4 text-argile" /> Mon profil
                  </Link>
                </>
              )}

            <Link
              href={`/${langue}/favoris`}
              onClick={() => setOuvert(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-sable"
            >
              <Heart className="h-4 w-4 text-argile" /> Mes favoris
            </Link>

            <button
              type="button"
              onClick={partager}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-sable"
            >
              <Share2 className="h-4 w-4 text-argile" /> Partager Open Doors
            </button>

            {estConnecte && (
              <button
                type="button"
                onClick={gererDeconnexion}
                className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-ligne px-3 py-2.5 pt-3 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Se déconnecter
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
