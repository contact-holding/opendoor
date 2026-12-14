"use client";

import { useEffect, useState } from "react";

/**
 * Enveloppe d'arrière-plan qui défile à 35 % de la vitesse du scroll (effet parallaxe),
 * tout en respectant la préférence système de réduction des animations.
 */
export default function CalqueParallaxe({
  children,
  vitesse = 0.35,
  className = "",
}: {
  children: React.ReactNode;
  vitesse?: number;
  className?: string;
}) {
  const [decalage, setDecalage] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frameId = 0;

    const mettreAJour = () => {
      setDecalage(window.scrollY * vitesse);
      frameId = 0;
    };

    const gererScroll = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(mettreAJour);
      }
    };

    window.addEventListener("scroll", gererScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", gererScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [vitesse]);

  return (
    <div
      aria-hidden="true"
      className={"pointer-events-none absolute inset-0 will-change-transform " + className}
      style={{
        transform: `translate3d(0, ${decalage}px, 0) scale(1.12)`,
      }}
    >
      {children}
    </div>
  );
}

