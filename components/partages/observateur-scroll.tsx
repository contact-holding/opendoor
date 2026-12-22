"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

/**
 * 1. Révèle progressivement les éléments situés sous la ligne de flottaison lors du scroll
 *    (transition flou doux -> net + légère montée), tout en garantissant que les éléments
 *    déjà à l'écran au chargement d'une page restent toujours 100 % nets et lisibles.
 * 2. Projette un voile de flou progressif subtil tout en bas de la fenêtre via createPortal.
 */
export default function ObservateurScroll() {
  const pathname = usePathname() ?? "";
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

  useEffect(() => {
    const conteneur = document.querySelector("main");
    if (!conteneur) return;

    // Sur les pages exclues ou si l'utilisateur préfère moins d'animations, tout reste net d'office
    if (
      estPageSansFlou ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      conteneur.querySelectorAll<HTMLElement>(".scroll-flou").forEach((el) => {
        el.classList.add("est-visible");
        el.classList.remove("scroll-flou");
        delete el.dataset.scrollInit;
      });
      return;
    }

    const selecteur =
      "main h2, main h3, main article, main .grid > div, [data-scroll-reveal]";

    const estDansZoneVisible = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      // L'élément se révèle lorsqu'il est bien entré dans l'écran (ou déjà au-dessus)
      return rect.height > 0 && rect.top <= window.innerHeight - 60;
    };

    const revelerVisibles = () => {
      conteneur
        .querySelectorAll<HTMLElement>(".scroll-flou:not(.est-visible)")
        .forEach((el) => {
          if (estDansZoneVisible(el)) {
            el.classList.add("est-visible");
          }
        });
    };

    const observateur = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((entree) => {
          if (entree.isIntersecting) {
            const cible = entree.target as HTMLElement;
            cible.classList.add("est-visible");
            observateur.unobserve(cible);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    const enregistrerCandidats = () => {
      const candidats = Array.from(
        document.querySelectorAll<HTMLElement>(selecteur)
      );

      candidats.forEach((el) => {
        if (
          el.dataset.scrollInit === "1" ||
          el.closest(".animate-defilement-avis") ||
          el.closest(".leaflet-container")
        ) {
          return;
        }
        el.dataset.scrollInit = "1";

        // Les éléments déjà à l'écran dès l'ouverture de la page ne sont JAMAIS floutés
        if (estDansZoneVisible(el)) {
          el.classList.add("scroll-flou", "est-visible");
          return;
        }

        // Seuls les éléments encore plus bas que l'écran démarrent floutés et se révèlent au scroll
        el.classList.add("scroll-flou");
        observateur.observe(el);
      });
    };

    // Initialisation après le premier rendu + vérifications différées pour suivre le reset du scroll Next.js
    const rafId = window.requestAnimationFrame(() => {
      enregistrerCandidats();
      revelerVisibles();
    });
    const timer100 = window.setTimeout(() => {
      enregistrerCandidats();
      revelerVisibles();
    }, 100);
    const timer400 = window.setTimeout(() => {
      enregistrerCandidats();
      revelerVisibles();
    }, 400);
    const timer750 = window.setTimeout(revelerVisibles, 750);

    const mutation = new MutationObserver(() => {
      enregistrerCandidats();
      revelerVisibles();
    });
    mutation.observe(conteneur, { childList: true, subtree: true });

    window.addEventListener("scroll", revelerVisibles, { passive: true });
    window.addEventListener("resize", revelerVisibles, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer100);
      window.clearTimeout(timer400);
      window.clearTimeout(timer750);
      observateur.disconnect();
      mutation.disconnect();
      window.removeEventListener("scroll", revelerVisibles);
      window.removeEventListener("resize", revelerVisibles);

      // Nettoyage complet au changement de page pour ne jamais laisser de classe résiduelle
      conteneur.querySelectorAll<HTMLElement>(".scroll-flou").forEach((el) => {
        el.classList.add("est-visible");
        el.classList.remove("scroll-flou");
        delete el.dataset.scrollInit;
      });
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
    const timer = window.setTimeout(verifierPosition, 200);
    window.addEventListener("scroll", verifierPosition, { passive: true });
    window.addEventListener("resize", verifierPosition, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", verifierPosition);
      window.removeEventListener("resize", verifierPosition);
    };
  }, [pathname, estPageSansFlou]);

  if (!monte || estPageSansFlou) return null;

  return createPortal(
    <div
      aria-hidden="true"
      className={
        "pointer-events-none fixed inset-x-0 bottom-0 z-[60] h-20 transition-opacity duration-300 sm:h-24 " +
        (enBasDePage ? "opacity-0" : "opacity-100")
      }
    >
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)",
          maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          maskImage: "linear-gradient(to top, black 0%, transparent 45%)",
          WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 45%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(255,253,250,0.38) 0%, rgba(255,253,250,0.1) 45%, rgba(255,253,250,0) 100%)",
        }}
      />
    </div>,
    document.body
  );
}
