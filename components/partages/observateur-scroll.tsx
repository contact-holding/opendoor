"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

/**
 * 1. Révèle progressivement les éléments (titres, cartes, formulaires, blocs de grille) au scroll.
 * 2. Projette un voile de flou progressif multi-couches fixé tout en bas de l'écran via createPortal :
 *    même si le haut d'une section est déjà visible et net, toute la partie située en bas de l'écran
 *    reste progressivement floutée et devient nette en montant.
 */
export default function ObservateurScroll() {
  const pathname = usePathname();
  const [monte, setMonte] = useState(false);
  const [enBasDePage, setEnBasDePage] = useState(false);

  const estPageSansFlou =
    /^\/(fr|en)\/(admin|proprietaire|locataire)(\/|$)/.test(pathname) ||
    pathname.endsWith("/connexion") ||
    pathname.endsWith("/inscription") ||
    pathname.endsWith("/finaliser-inscription") ||
    pathname.endsWith("/mot-de-passe-oublie") ||
    pathname.endsWith("/reinitialiser-mot-de-passe");

  useEffect(() => {
    setMonte(true);
  }, []);

  // Révélation progressive granulaire (uniquement sur les pages publiques, jamais sur les formulaires)
  useEffect(() => {
    if (
      estPageSansFlou ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const conteneur = document.querySelector("main");
    if (!conteneur) return;

    const selecteur =
      "main h2, main h3, main article, main .grid > div, [data-scroll-reveal]";

    const observerElements = (
      liste: HTMLElement[],
      observateur: IntersectionObserver
    ) => {
      liste.forEach((el) => {
        if (
          el.dataset.scrollInit === "1" ||
          el.closest(".animate-defilement-avis") ||
          el.closest(".leaflet-container")
        ) {
          return;
        }
        el.dataset.scrollInit = "1";
        el.classList.add("scroll-flou");

        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight - 60) {
          el.classList.add("est-visible");
        }
        observateur.observe(el);
      });
    };

    const observateur = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((entree) => {
          const cible = entree.target as HTMLElement;
          if (entree.isIntersecting) {
            cible.classList.add("est-visible");
          } else if (entree.boundingClientRect.top > window.innerHeight - 40) {
            // Quand l'élément redescend tout en bas, il redevient progressivement flouté
            cible.classList.remove("est-visible");
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -70px 0px",
      }
    );

    observerElements(
      Array.from(document.querySelectorAll<HTMLElement>(selecteur)),
      observateur
    );

    // Observe aussi les éléments chargés dynamiquement (ex: changement de filtre ou vue liste)
    const mutation = new MutationObserver(() => {
      observerElements(
        Array.from(document.querySelectorAll<HTMLElement>(selecteur)),
        observateur
      );
    });
    mutation.observe(conteneur, { childList: true, subtree: true });

    return () => {
      observateur.disconnect();
      mutation.disconnect();
    };
  }, [pathname, estPageSansFlou]);

  // Masque doucement le voile tout en bas de la page pour ne pas flouter le pied du footer
  useEffect(() => {
    if (estPageSansFlou) return;

    const verifierPosition = () => {
      const doc = document.documentElement;
      const aUnScroll = doc.scrollHeight > window.innerHeight + 80;
      const scrollRestant = doc.scrollHeight - (window.scrollY + window.innerHeight);
      setEnBasDePage(!aUnScroll || scrollRestant < 50);
    };

    verifierPosition();
    window.addEventListener("scroll", verifierPosition, { passive: true });
    window.addEventListener("resize", verifierPosition, { passive: true });
    return () => {
      window.removeEventListener("scroll", verifierPosition);
      window.removeEventListener("resize", verifierPosition);
    };
  }, [pathname, estPageSansFlou]);

  if (!monte || estPageSansFlou) return null;

  // Voile progressif subtil rendu dans document.body (discret, élégant et professionnel)
  return createPortal(
    <div
      aria-hidden="true"
      className={
        "pointer-events-none fixed inset-x-0 bottom-0 z-[60] h-20 transition-opacity duration-300 sm:h-24 " +
        (enBasDePage ? "opacity-0" : "opacity-100")
      }
    >
      {/* Couche 1 : léger flou progressif */}
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)",
          maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 100%)",
        }}
      />
      {/* Couche 2 : touche de flou doux tout en bas */}
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          maskImage: "linear-gradient(to top, black 0%, transparent 45%)",
          WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 45%)",
        }}
      />
      {/* Voile lumineux très discret pour fondre la bordure inférieure */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(255,253,250,0.38) 0%, rgba(255,253,250,0.1) 45%, rgba(107, 10, 210, 0) 100%)",
        }}
      />
    </div>,
    document.body
  );
}
