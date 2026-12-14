"use client";

import { useState } from "react";
import { Search, MapPin } from "lucide-react";
import ModalRechercheIntelligente from "@/components/accueil/modal-recherche-intelligente";

export default function BarreRecherche() {
  const [modalOuverte, setModalOuverte] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOuverte(true)}
        className="group flex w-full items-center justify-between gap-3 rounded-3xl border border-white/70 bg-fond p-3 text-left shadow-[0_20px_55px_rgba(21,31,27,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_65px_rgba(21,31,27,0.28)] sm:p-3.5"
      >
        <div className="flex flex-1 items-center gap-3 rounded-2xl px-3 py-2">
          <MapPin className="h-4 w-4 shrink-0 text-argile transition-transform duration-300 group-hover:scale-110" />
          <span className="text-sm text-encre/55">
            Rechercher une maison, villa, studio, appartement, chambre…
          </span>
        </div>
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-argile text-fond shadow-sm transition-transform duration-300 group-hover:scale-105">
          <Search className="h-4 w-4" />
        </span>
      </button>

      <ModalRechercheIntelligente
        ouvert={modalOuverte}
        onFermer={() => setModalOuverte(false)}
      />
    </>
  );
}