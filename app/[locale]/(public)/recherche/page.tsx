"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Outfit, Playfair_Display } from "next/font/google";
import { Sparkles, SearchX, MapPin } from "lucide-react";
import CarteLogement from "@/components/logements/carte-logement";
import CarteInteractiveWrapper from "@/components/logements/carte-interactive-wrapper";
import FiltreRecherche from "@/components/logements/filtre-recherche";
import BasculeVue from "@/components/logements/bascule-vue";
import { logementsDemo } from "@/lib/donnees-demo";
import type { TypeLogement } from "@/types";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function PageRecherche() {
  const searchParams = useSearchParams();
  const villeUrl = searchParams.get("ville")?.toLowerCase().trim();
  const typeUrl = searchParams.get("type") as TypeLogement | null;

  const [vue, setVue] = useState<"liste" | "carte">("liste");
  const [typeSelectionne, setTypeSelectionne] =
    useState<TypeLogement | null>(typeUrl ?? null);
  const [prixMin, setPrixMin] = useState("");
  const [prixMax, setPrixMax] = useState("");

  const resultats = logementsDemo.filter((logement) => {
    const correspondVille = villeUrl
      ? logement.ville.toLowerCase().includes(villeUrl) ||
        logement.quartier.toLowerCase().includes(villeUrl)
      : true;

    const correspondType = typeSelectionne
      ? logement.type === typeSelectionne
      : true;

    const correspondPrixMin = prixMin
      ? logement.prix_mensuel >= Number(prixMin)
      : true;

    const correspondPrixMax = prixMax
      ? logement.prix_mensuel <= Number(prixMax)
      : true;

    return (
      correspondVille &&
      correspondType &&
      correspondPrixMin &&
      correspondPrixMax
    );
  });

  function reinitialiserTout() {
    setTypeSelectionne(null);
    setPrixMin("");
    setPrixMax("");
  }

  return (
    <div className={outfit.className + " min-h-screen bg-gradient-to-b from-sable/45 via-fond to-fond"}>
      {/* En-tête éditorial animé */}
      <div className="border-b border-ligne/70 bg-gradient-to-r from-sable/60 via-fond to-sable/40">
        <div className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
          <div className="animate-entree flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-argile/20 bg-fond/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-argile shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Catalogue vérifié · {resultats.length}{" "}
                {resultats.length > 1 ? "biens disponibles" : "bien disponible"}
              </div>

              <h1
                className={
                  playfair.className +
                  " mt-3 text-3xl font-semibold tracking-tight text-encre sm:text-4xl"
                }
              >
                {searchParams.get("ville") ? (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-7 w-7 text-argile" />
                    Logements à {searchParams.get("ville")}
                  </span>
                ) : (
                  "Logements à Douala, Kribi et Edéa"
                )}
              </h1>

              <p className="mt-2 max-w-xl text-sm text-encre/65 sm:text-base">
                Explorez nos biens sélectionnés et accompagnés par nos agents immobiliers, en vue liste ou directement sur la carte.
              </p>
            </div>

            <BasculeVue vue={vue} onChangerVue={setVue} />
          </div>

          <div className="mt-7">
            <FiltreRecherche
              typeSelectionne={typeSelectionne}
              onChangerType={setTypeSelectionne}
              prixMin={prixMin}
              prixMax={prixMax}
              onChangerPrixMin={setPrixMin}
              onChangerPrixMax={setPrixMax}
            />
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="mx-auto max-w-6xl px-6 py-8 sm:py-10">
        {resultats.length === 0 ? (
          <div className="animate-entree flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D8C7F0] bg-sable/30 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sable text-argile">
              <SearchX className="h-7 w-7" />
            </div>
            <p className="mt-4 text-base font-semibold text-encre">
              Aucun logement ne correspond à ces critères.
            </p>
            <p className="mt-1 text-sm text-encre/60">
              Essayez d&apos;élargir votre budget ou de changer de type de bien.
            </p>
            <button
              type="button"
              onClick={reinitialiserTout}
              className="mt-5 rounded-full bg-argile px-6 py-2.5 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce hover:shadow-md active:scale-95"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : vue === "liste" ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resultats.map((logement, index) => (
              <div
                key={logement.id}
                className="animate-entree"
                style={{ animationDelay: `${Math.min(index * 55, 330)}ms` }}
              >
                <CarteLogement logement={logement} />
              </div>
            ))}
          </div>
        ) : (
          <div className="animate-entree h-[600px] overflow-hidden rounded-3xl border border-[#E5D9F5] shadow-[0_20px_50px_rgba(97,24,165,0.1)]">
            <CarteInteractiveWrapper logements={resultats} />
          </div>
        )}
      </div>
    </div>
  );
}
