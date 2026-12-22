"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Search,
  X,
  MapPin,
  Home,
  Sparkles,
  ArrowUpRight,
  RotateCcw,
  ChevronDown,
} from "lucide-react";
import { logementsDemo } from "@/lib/donnees-demo";

const TYPES_BIENS = [
  { id: "tous", label: "Tous les biens" },
  { id: "maison", label: "Maison" },
  { id: "villa", label: "Villa" },
  { id: "studio", label: "Studio" },
  { id: "appartement", label: "Appartement" },
  { id: "chambre", label: "Chambre" },
];

type MenuOuvert = "type" | "ville" | "secteur" | null;

export default function ModalRechercheIntelligente({
  ouvert,
  onFermer,
}: {
  ouvert: boolean;
  onFermer: () => void;
}) {
  const { locale } = useParams();
  const base = locale ? `/${locale}` : "/fr";

  const [requete, setRequete] = useState("");
  const [typeChoisi, setTypeChoisi] = useState("tous");
  const [villeChoisie, setVilleChoisie] = useState("toutes");
  const [secteurChoisi, setSecteurChoisi] = useState("tous");
  const [menuActif, setMenuActif] = useState<MenuOuvert>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const zoneFiltresRef = useRef<HTMLDivElement>(null);
  const [monte, setMonte] = useState(false);

  useEffect(() => {
    setMonte(true);
  }, []);

  // Focus automatique + fermeture avec Échap + blocage du scroll arrière-plan
  useEffect(() => {
    if (!ouvert) return;
    const precedentOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const gererTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (menuActif) {
          setMenuActif(null);
        } else {
          onFermer();
        }
      }
    };
    window.addEventListener("keydown", gererTouche);
    return () => {
      document.body.style.overflow = precedentOverflow;
      clearTimeout(timer);
      window.removeEventListener("keydown", gererTouche);
    };
  }, [ouvert, onFermer, menuActif]);

  // Ferme le menu déroulant si on clique ailleurs dans la modale
  useEffect(() => {
    if (!menuActif) return;
    const gererClicExterne = (e: MouseEvent) => {
      if (
        zoneFiltresRef.current &&
        !zoneFiltresRef.current.contains(e.target as Node)
      ) {
        setMenuActif(null);
      }
    };
    document.addEventListener("mousedown", gererClicExterne);
    return () => document.removeEventListener("mousedown", gererClicExterne);
  }, [menuActif]);

  // Liste unique des villes disponibles
  const villes = useMemo(() => {
    const uniques = Array.from(new Set(logementsDemo.map((l) => l.ville)));
    return uniques.sort();
  }, []);

  // Liste des secteurs (quartiers) filtrés selon la ville sélectionnée
  const secteurs = useMemo(() => {
    const source =
      villeChoisie === "toutes"
        ? logementsDemo
        : logementsDemo.filter((l) => l.ville === villeChoisie);
    const uniques = Array.from(
      new Set(source.map((l) => l.quartier).filter(Boolean) as string[])
    );
    return uniques.sort();
  }, [villeChoisie]);

  // Recherche intelligente en temps réel (sans bouton Rechercher)
  const resultats = useMemo(() => {
    const q = requete.trim().toLowerCase();

    return logementsDemo.filter((logement) => {
      if (typeChoisi !== "tous" && logement.type !== typeChoisi) return false;
      if (villeChoisie !== "toutes" && logement.ville !== villeChoisie)
        return false;
      if (secteurChoisi !== "tous" && logement.quartier !== secteurChoisi)
        return false;

      if (!q) return true;

      const texteRecherche = [
        logement.titre,
        logement.ville,
        logement.quartier ?? "",
        logement.type,
        logement.description ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return q.split(/\s+/).every((mot) => texteRecherche.includes(mot));
    });
  }, [requete, typeChoisi, villeChoisie, secteurChoisi]);

  const labelTypeActif =
    TYPES_BIENS.find((t) => t.id === typeChoisi)?.label ?? "Tous les biens";

  function reinitialiser() {
    setRequete("");
    setTypeChoisi("tous");
    setVilleChoisie("toutes");
    setSecteurChoisi("tous");
    setMenuActif(null);
    inputRef.current?.focus();
  }

  if (!ouvert || !monte) return null;

  return createPortal(
    <div
      className="animate-fond fixed inset-0 z-[9999] flex items-center justify-center bg-encre/50 p-4 backdrop-blur-xl sm:p-6"
      onClick={onFermer}
      role="dialog"
      aria-modal="true"
      aria-label="Recherche intelligente de logement"
    >
      <div
        className="animate-modale flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/30 bg-fond shadow-[0_32px_90px_rgba(21,31,27,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barre de saisie intelligente */}
        <div className="flex items-center gap-3 border-b border-ligne bg-sable/50 px-5 py-4">
          <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#D8C7F0] bg-fond/95 px-4 py-2.5 transition-all duration-300 focus-within:border-argile focus-within:bg-fond focus-within:shadow-[0_0_0_4px_rgba(97,24,165,0.14)]">
            <Search className="h-5 w-5 shrink-0 text-argile transition-transform duration-300" />
            <input
              ref={inputRef}
              type="text"
              value={requete}
              onChange={(e) => setRequete(e.target.value)}
              placeholder="Tapez un mot-clé, une ville, un secteur ou un type (ex : villa Douala, studio Kribi)..."
              className="w-full bg-transparent text-base text-encre outline-none focus:outline-none focus-visible:!outline-none placeholder:text-encre/45"
            />
            {requete && (
              <button
                type="button"
                onClick={() => setRequete("")}
                className="rounded-full p-1 text-argile/70 transition-all duration-200 hover:scale-110 hover:bg-sable hover:text-argile"
                aria-label="Effacer la recherche"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onFermer}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ligne bg-fond text-encre/70 shadow-sm transition-all duration-300 hover:rotate-90 hover:scale-110 hover:border-red-500 hover:bg-red-500 hover:text-white hover:shadow-[0_6px_18px_rgba(239,68,68,0.35)] active:scale-90"
            aria-label="Fermer la recherche"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 menus déroulants séparés : Type, Ville, Secteur (mêmes boutons & animations à l'intérieur) */}
        <div
          ref={zoneFiltresRef}
          className="relative z-20 border-b border-ligne bg-fond px-5 py-3.5"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Menu déroulant Type */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setMenuActif(menuActif === "type" ? null : "type")
                }
                aria-expanded={menuActif === "type"}
                className={
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 active:scale-95 " +
                  (menuActif === "type" || typeChoisi !== "tous"
                    ? "border-argile/40 bg-sable text-argile shadow-sm"
                    : "border-ligne bg-sable/50 text-encre/80 hover:border-argile/40 hover:bg-sable hover:text-argile")
                }
              >
                <Home className="h-3.5 w-3.5 text-argile" />
                <span>
                  Type :{" "}
                  <strong className="font-bold">{labelTypeActif}</strong>
                </span>
                <ChevronDown
                  className={
                    "h-3.5 w-3.5 transition-transform duration-300 " +
                    (menuActif === "type" ? "rotate-180" : "")
                  }
                />
              </button>

              {menuActif === "type" && (
                <div className="animate-modale absolute left-0 top-full z-30 mt-2 w-72 rounded-2xl border border-[#D8C7F0] bg-fond p-3 shadow-[0_18px_45px_rgba(30,27,46,0.16)] sm:w-80">
                  <div className="flex flex-wrap items-center gap-2">
                    {TYPES_BIENS.map((t) => {
                      const actif = typeChoisi === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setTypeChoisi(t.id);
                            setMenuActif(null);
                          }}
                          className={
                            "group relative overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ease-out active:scale-90 " +
                            (actif
                              ? "scale-[1.05] bg-argile text-fond shadow-[0_6px_18px_rgba(97,24,165,0.35)]"
                              : "bg-sable/80 text-encre/80 hover:-translate-y-0.5 hover:text-fond hover:shadow-[0_4px_12px_rgba(97,24,165,0.2)]")
                          }
                        >
                          {!actif && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -translate-x-full bg-argile transition-transform duration-300 ease-out group-hover:translate-x-0"
                            />
                          )}
                          <span className="relative z-10">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Menu déroulant Ville */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setMenuActif(menuActif === "ville" ? null : "ville")
                }
                aria-expanded={menuActif === "ville"}
                className={
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 active:scale-95 " +
                  (menuActif === "ville" || villeChoisie !== "toutes"
                    ? "border-[#7C3AED]/40 bg-sable text-[#7C3AED] shadow-sm"
                    : "border-ligne bg-sable/50 text-encre/80 hover:border-[#7C3AED]/40 hover:bg-sable hover:text-[#7C3AED]")
                }
              >
                <MapPin className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>
                  Ville :{" "}
                  <strong className="font-bold">
                    {villeChoisie === "toutes" ? "Toutes" : villeChoisie}
                  </strong>
                </span>
                <ChevronDown
                  className={
                    "h-3.5 w-3.5 transition-transform duration-300 " +
                    (menuActif === "ville" ? "rotate-180" : "")
                  }
                />
              </button>

              {menuActif === "ville" && (
                <div className="animate-modale absolute left-0 top-full z-30 mt-2 w-64 rounded-2xl border border-[#D8C7F0] bg-fond p-3 shadow-[0_18px_45px_rgba(30,27,46,0.16)] sm:w-72">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVilleChoisie("toutes");
                        setSecteurChoisi("tous");
                        setMenuActif(null);
                      }}
                      className={
                        "group relative overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ease-out active:scale-90 " +
                        (villeChoisie === "toutes"
                          ? "scale-[1.05] bg-[#7C3AED] text-fond shadow-[0_6px_18px_rgba(124,58,237,0.35)]"
                          : "bg-sable/80 text-encre/80 hover:-translate-y-0.5 hover:text-fond hover:shadow-[0_4px_12px_rgba(124,58,237,0.2)]")
                      }
                    >
                      {villeChoisie !== "toutes" && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-[#7C3AED] transition-transform duration-300 ease-out group-hover:translate-x-0"
                        />
                      )}
                      <span className="relative z-10">Toutes</span>
                    </button>
                    {villes.map((v) => {
                      const actif = villeChoisie === v;
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => {
                            setVilleChoisie(v);
                            setSecteurChoisi("tous");
                            setMenuActif(null);
                          }}
                          className={
                            "group relative overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ease-out active:scale-90 " +
                            (actif
                              ? "scale-[1.05] bg-[#7C3AED] text-fond shadow-[0_6px_18px_rgba(124,58,237,0.35)]"
                              : "bg-sable/80 text-encre/80 hover:-translate-y-0.5 hover:text-fond hover:shadow-[0_4px_12px_rgba(124,58,237,0.2)]")
                          }
                        >
                          {!actif && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#7C3AED] transition-transform duration-300 ease-out group-hover:translate-x-0"
                            />
                          )}
                          <span className="relative z-10">{v}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Menu déroulant Secteur */}
            {secteurs.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setMenuActif(menuActif === "secteur" ? null : "secteur")
                  }
                  aria-expanded={menuActif === "secteur"}
                  className={
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 active:scale-95 " +
                    (menuActif === "secteur" || secteurChoisi !== "tous"
                      ? "border-argile-fonce/40 bg-sable text-argile-fonce shadow-sm"
                      : "border-ligne bg-sable/50 text-encre/80 hover:border-argile-fonce/40 hover:bg-sable hover:text-argile-fonce")
                  }
                >
                  <Sparkles className="h-3.5 w-3.5 text-argile-fonce" />
                  <span>
                    Secteur :{" "}
                    <strong className="font-bold">
                      {secteurChoisi === "tous" ? "Tous" : secteurChoisi}
                    </strong>
                  </span>
                  <ChevronDown
                    className={
                      "h-3.5 w-3.5 transition-transform duration-300 " +
                      (menuActif === "secteur" ? "rotate-180" : "")
                    }
                  />
                </button>

                {menuActif === "secteur" && (
                  <div className="animate-modale absolute left-0 top-full z-30 mt-2 w-72 rounded-2xl border border-[#D8C7F0] bg-fond p-3 shadow-[0_18px_45px_rgba(30,27,46,0.16)] sm:w-80">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSecteurChoisi("tous");
                          setMenuActif(null);
                        }}
                        className={
                          "group relative overflow-hidden rounded-full px-3 py-1 text-xs font-medium transition-all duration-300 ease-out active:scale-90 " +
                          (secteurChoisi === "tous"
                            ? "scale-[1.05] bg-argile-fonce text-fond shadow-[0_6px_18px_rgba(76,19,133,0.35)]"
                            : "border border-[#D8C7F0] bg-fond text-encre/75 hover:-translate-y-0.5 hover:border-argile-fonce hover:text-fond hover:shadow-[0_4px_12px_rgba(76,19,133,0.2)]")
                        }
                      >
                        {secteurChoisi !== "tous" && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -translate-x-full bg-argile-fonce transition-transform duration-300 ease-out group-hover:translate-x-0"
                          />
                        )}
                        <span className="relative z-10">Tous</span>
                      </button>
                      {secteurs.map((s) => {
                        const actif = secteurChoisi === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setSecteurChoisi(s);
                              setMenuActif(null);
                            }}
                            className={
                              "group relative overflow-hidden rounded-full px-3 py-1 text-xs font-medium transition-all duration-300 ease-out active:scale-90 " +
                              (actif
                                ? "scale-[1.05] bg-argile-fonce text-fond shadow-[0_6px_18px_rgba(76,19,133,0.35)]"
                                : "border border-[#D8C7F0] bg-fond text-encre/75 hover:-translate-y-0.5 hover:border-argile-fonce hover:text-fond hover:shadow-[0_4px_12px_rgba(76,19,133,0.2)]")
                            }
                          >
                            {!actif && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 -translate-x-full bg-argile-fonce transition-transform duration-300 ease-out group-hover:translate-x-0"
                              />
                            )}
                            <span className="relative z-10">{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {(requete ||
              typeChoisi !== "tous" ||
              villeChoisie !== "toutes" ||
              secteurChoisi !== "tous") && (
              <button
                type="button"
                onClick={reinitialiser}
                className="ml-auto inline-flex items-center gap-1 rounded-full bg-sable px-3 py-1.5 text-xs font-semibold text-argile transition-transform hover:scale-105"
              >
                <RotateCcw className="h-3 w-3" /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* Résultats en temps réel */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-3 flex items-center justify-between text-xs text-encre/60">
            <span>
              {resultats.length}{" "}
              {resultats.length > 1 ? "logements trouvés" : "logement trouvé"}
            </span>
          </div>

          {resultats.length === 0 ? (
            <div className="animate-entree flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8C7F0] bg-sable/40 py-12 text-center">
              <p className="text-sm font-medium text-encre">
                Aucun bien ne correspond à ces critères.
              </p>
              <p className="mt-1 text-xs text-encre/60">
                Essayez un autre secteur ou élargissez votre recherche.
              </p>
              <button
                type="button"
                onClick={reinitialiser}
                className="mt-4 rounded-full bg-argile px-5 py-2 text-xs font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce hover:shadow-md active:scale-95"
              >
                Tout afficher
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {resultats.map((bien, index) => {
                const photo =
                  bien.photos?.[0]?.url ??
                  "/images/placeholders/logement-defaut.jpg";
                return (
                  <Link
                    key={bien.id}
                    href={`${base}/logements/${bien.id}`}
                    onClick={onFermer}
                    style={{ animationDelay: `${Math.min(index * 40, 280)}ms` }}
                    className="animate-entree group flex items-center gap-3.5 rounded-2xl border border-ligne bg-fond p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-argile/45 hover:bg-sable/40 hover:shadow-[0_10px_28px_rgba(97,24,165,0.12)]"
                  >
                    <img
                      src={photo}
                      alt={bien.titre}
                      className="h-16 w-20 shrink-0 rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-encre transition-colors group-hover:text-argile">
                          {bien.titre}
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-encre/30 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-argile" />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-encre/60">
                        {bien.ville}
                        {bien.quartier ? ` · ${bien.quartier}` : ""}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="rounded-full bg-sable px-2.5 py-0.5 text-[11px] font-medium capitalize text-argile">
                          {bien.type}
                        </span>
                        <span className="text-xs font-bold text-argile">
                          {bien.prix_mensuel.toLocaleString("fr-FR")} FCFA/mois
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
