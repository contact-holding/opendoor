"use client";

import { SlidersHorizontal, RotateCcw } from "lucide-react";
import type { TypeLogement } from "@/types";

const typesLogement: { valeur: TypeLogement; label: string }[] = [
  { valeur: "appartement", label: "Appartement" },
  { valeur: "studio", label: "Studio" },
  { valeur: "maison", label: "Maison" },
  { valeur: "villa", label: "Villa" },
  { valeur: "chambre", label: "Chambre" },
];

export default function FiltreRecherche({
  typeSelectionne,
  onChangerType,
  prixMin,
  prixMax,
  onChangerPrixMin,
  onChangerPrixMax,
}: {
  typeSelectionne: TypeLogement | null;
  onChangerType: (type: TypeLogement | null) => void;
  prixMin: string;
  prixMax: string;
  onChangerPrixMin: (valeur: string) => void;
  onChangerPrixMax: (valeur: string) => void;
}) {
  const aDesFiltres = Boolean(typeSelectionne || prixMin || prixMax);

  function reinitialiser() {
    onChangerType(null);
    onChangerPrixMin("");
    onChangerPrixMax("");
  }

  return (
    <div className="animate-entree flex flex-wrap items-center gap-3 rounded-3xl border border-[#E5D9F5] bg-fond/95 p-4 shadow-[0_12px_32px_rgba(97,24,165,0.06)] backdrop-blur-md sm:p-5">
      <span className="mr-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-argile">
        <SlidersHorizontal className="h-4 w-4" /> Filtrer
      </span>

      <div className="flex flex-wrap items-center gap-2">
        {typesLogement.map((type) => {
          const actif = typeSelectionne === type.valeur;
          return (
            <button
              key={type.valeur}
              type="button"
              onClick={() => onChangerType(actif ? null : type.valeur)}
              className={
                "group relative overflow-hidden rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-300 ease-out active:scale-90 " +
                (actif
                  ? "scale-[1.04] border-argile bg-argile text-fond shadow-[0_6px_16px_rgba(97,24,165,0.28)]"
                  : "border-[#D8C7F0] bg-sable/50 text-encre/80 hover:-translate-y-0.5 hover:border-argile hover:text-fond hover:shadow-sm")
              }
            >
              {!actif && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-argile transition-transform duration-300 ease-out group-hover:translate-x-0"
                />
              )}
              <span className="relative z-10">{type.label}</span>
            </button>
          );
        })}
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2.5 text-sm">
        <input
          type="number"
          placeholder="Prix min"
          value={prixMin}
          onChange={(e) => onChangerPrixMin(e.target.value)}
          className="w-28 rounded-xl border border-[#D8C7F0] bg-sable/30 px-3.5 py-2 text-sm text-encre outline-none transition-all duration-300 focus:border-argile focus:bg-fond focus:shadow-[0_0_0_4px_rgba(97,24,165,0.12)]"
        />
        <span className="text-encre/40">—</span>
        <input
          type="number"
          placeholder="Prix max"
          value={prixMax}
          onChange={(e) => onChangerPrixMax(e.target.value)}
          className="w-28 rounded-xl border border-[#D8C7F0] bg-sable/30 px-3.5 py-2 text-sm text-encre outline-none transition-all duration-300 focus:border-argile focus:bg-fond focus:shadow-[0_0_0_4px_rgba(97,24,165,0.12)]"
        />
        <span className="text-xs font-medium text-encre/50">FCFA</span>

        {aDesFiltres && (
          <button
            type="button"
            onClick={reinitialiser}
            className="ml-1 inline-flex items-center gap-1 rounded-full bg-sable px-3 py-1.5 text-xs font-semibold text-argile transition-all duration-200 hover:scale-105 hover:bg-argile hover:text-fond active:scale-95"
          >
            <RotateCcw className="h-3 w-3" /> Réinitialiser
          </button>
        )}
      </div>
    </div>
  );
}
