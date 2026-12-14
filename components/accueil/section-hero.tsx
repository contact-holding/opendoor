"use client";

import { useEffect, useState } from "react";
import BarreRecherche from "@/components/accueil/barre-recherche";
import { ShieldCheck, MessageCircle, Home } from "lucide-react";
import TexteDefilant from "@/components/accueil/texte-defilant";

export default function SectionHero() {
  const [decalageScroll, setDecalageScroll] = useState(0);

  useEffect(() => {
    // Respecte la préférence système de réduction des animations
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frameId = 0;

    const mettreAJourParallaxe = () => {
      // L'image défile à 35 % de la vitesse du scroll pour créer l'effet de profondeur
      setDecalageScroll(window.scrollY * 0.35);
      frameId = 0;
    };

    const gererScroll = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(mettreAJourParallaxe);
      }
    };

    window.addEventListener("scroll", gererScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", gererScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden">
      {/* Calque image avec défilement parallaxe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center will-change-transform"
        style={{
          backgroundImage: "url('/images/hero.PNG')",
          transform: `translate3d(0, ${decalageScroll}px, 0) scale(1.12)`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-encre/85 via-encre/65 to-encre/30" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8 lg:py-32">
        <span className="animate-entree inline-block rounded-full border border-fond/20 bg-fond/10 px-4 py-1.5 text-sm font-medium text-fond backdrop-blur-md">
          👋 Bienvenue
        </span>

        <h1 className="animate-entree mt-5 max-w-3xl font-display text-5xl leading-[1.04] tracking-tight text-fond sm:text-6xl md:text-7xl">
          Où allez-vous ?
        </h1>

        <div className="mt-4 max-w-xl">
          <TexteDefilant />
        </div>

        <div className="animate-entree mt-10 max-w-2xl">
          <BarreRecherche />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-fond/70">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> Propriétaires vérifiés
          </span>
          <span className="flex items-center gap-2">
            <Home className="h-4 w-4" /> 3 villes couvertes
          </span>
          <span className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" /> Contact direct WhatsApp
          </span>
        </div>
      </div>
    </section>
  );
}