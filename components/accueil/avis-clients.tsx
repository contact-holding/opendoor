"use client";

import { useState } from "react";
import { Outfit, Playfair_Display } from "next/font/google";
import { Star, Plus, Quote, ShieldCheck, MapPin } from "lucide-react";
import ModalNouvelAvis from "@/components/accueil/modal-nouvel-avis";
import Bouton from "@/components/ui/bouton";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const avisDemo = [
  {
    nom: "Nadine Tchamba",
    role: "Locataire · Studio meublé",
    lieu: "Bonapriso, Douala",
    date: "Il y a 4 jours",
    note: 5,
    commentaire:
      "Après deux mois de galère, j'ai trouvé mon studio en 48 heures. Aucun frais caché, photos 100 % conformes et l'agent immobilier d'OpenDoor a tout géré jusqu'à la remise des clés.",
  },
  {
    nom: "Olivier Kamga",
    role: "Propriétaire bailleur",
    lieu: "Makepe, Douala",
    date: "Il y a 1 semaine",
    note: 5,
    commentaire:
      "Je gère deux appartements à distance depuis Yaoundé sans jamais me déplacer. L'agent immobilier sélectionne des candidats sérieux, gère les visites et j'ai loué mon T3 en six jours.",
  },
  {
    nom: "Clarisse Ndiaye",
    role: "Locataire · Villa 3 chambres",
    lieu: "Mboa Manga, Kribi",
    date: "Il y a 2 semaines",
    note: 5,
    commentaire:
      "L'accompagnement de notre agent immobilier sur WhatsApp a tout simplifié. Il a organisé la visite gratuitement dès le lendemain matin et préparé l'état des lieux en toute transparence.",
  },
  {
    nom: "Hervé Mboua",
    role: "Acheteur · Maison familiale",
    lieu: "Logpom, Douala",
    date: "Novembre 2026",
    note: 5,
    commentaire:
      "Pour un achat immobilier, la confiance est essentielle. Tous les documents du bien étaient vérifiés à l'avance par l'agence et l'itinéraire sur la carte m'a permis de repérer le quartier avant la visite.",
  },
  {
    nom: "Stéphanie Fotso",
    role: "Locataire · Appartement T2",
    lieu: "Quartier Administratif, Edéa",
    date: "Novembre 2026",
    note: 4,
    commentaire:
      "Très bonne installation à Edéa. Petit souci de robinetterie la première semaine : j'ai ouvert un ticket sur mon espace et l'agent immobilier a mandaté un technicien dès le lendemain.",
  },
  {
    nom: "Marc-Antoine Biloa",
    role: "Propriétaire · Résidence meublée",
    lieu: "Kribi Centre",
    date: "Octobre 2026",
    note: 5,
    commentaire:
      "Une équipe d'agents immobiliers très pro qui met en valeur les biens pièce par pièce et s'occupe de tout de A à Z. Mes studios affichent complet presque toute l'année.",
  },
];

function initiales(nom: string) {
  return nom
    .split(" ")
    .slice(0, 2)
    .map((mot) => mot[0])
    .join("")
    .toUpperCase();
}

export default function AvisClients() {
  const [modalOuvert, setModalOuvert] = useState(false);

  const avisDouble = [...avisDemo, ...avisDemo];

  return (
    <section
      className={
        outfit.className +
        " border-y border-ligne bg-gradient-to-b from-sable/60 via-fond to-sable/30 py-16 sm:py-20"
      }
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-argile/20 bg-sable px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-argile">
              <ShieldCheck className="h-3.5 w-3.5" />
              Avis vérifiés · 4,9 / 5
            </div>
            <h2 className="mt-3 font-display text-3xl tracking-tight text-encre sm:text-4xl">
              Ce que disent nos utilisateurs
            </h2>
            <p className="mt-2 max-w-xl text-[15px] text-encre/70">
              Retours authentiques de locataires, propriétaires et acheteurs qui utilisent OpenDoor au quotidien.
            </p>
          </div>

          <Bouton
            variante="secondaire"
            onClick={() => setModalOuvert(true)}
            className="shrink-0"
          >
            <Plus className="h-4 w-4" /> Donner mon avis
          </Bouton>
        </div>
      </div>

      {/* Carrousel continu avec pause au survol */}
      <div className="group/piste relative overflow-hidden py-3">
        {/* Dégradés discrets sur les bords gauche/droite */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-fond to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-fond to-transparent sm:w-24"
        />

        <div className="animate-defilement-avis flex w-max gap-6 px-6 group-hover/piste:[animation-play-state:paused]">
          {avisDouble.map((avis, index) => (
            <article
              key={index}
              className="group/carte relative flex w-[340px] shrink-0 flex-col justify-between rounded-3xl border border-ligne/90 bg-fond p-6 shadow-[0_10px_30px_rgba(37,51,46,0.06)] transition-all duration-300 ease-out hover:-translate-y-2 hover:border-argile/45 hover:shadow-[0_20px_45px_rgba(97,24,165,0.14)] sm:w-[390px]"
            >
              <div>
                {/* Haut de carte : guillemet animé + étoiles + badge vérifié */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sable text-argile transition-transform duration-300 group-hover/carte:-rotate-6 group-hover/carte:scale-110">
                    <Quote className="h-4 w-4" />
                  </div>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={
                          "h-4 w-4 transition-transform duration-300 group-hover/carte:scale-110 " +
                          (i < avis.note
                            ? "fill-argile text-argile"
                            : "text-ligne")
                        }
                        style={{ transitionDelay: `${i * 35}ms` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Texte de l'avis : typographie éditoriale Playfair Display, nette et élégante */}
                <p
                  className={
                    playfair.className +
                    " mt-4 text-[17px] leading-[1.65] font-normal italic text-encre/90"
                  }
                >
                  &laquo;&nbsp;{avis.commentaire}&nbsp;&raquo;
                </p>
              </div>

              {/* Pied de carte : auteur + localisation + statut vérifié */}
              <div className="mt-6 border-t border-ligne/70 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-argile text-sm font-bold text-fond shadow-sm transition-transform duration-300 group-hover/carte:scale-105">
                    {initiales(avis.nom)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-[15px] font-semibold text-encre">
                        {avis.nom}
                      </p>
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-argile"
                        aria-label="Avis vérifié"
                      />
                    </div>
                    <p className="truncate text-xs font-medium text-argile/85">
                      {avis.role}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-encre/55">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-argile/70" />
                    {avis.lieu}
                  </span>
                  <span>{avis.date}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ModalNouvelAvis
        ouvert={modalOuvert}
        onFermer={() => setModalOuvert(false)}
      />
    </section>
  );
}
