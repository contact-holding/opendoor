"use client";

import { useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  CheckCircle2,
  Building2,
  Clock,
  Send,
  Sparkles,
} from "lucide-react";
import Bouton from "@/components/ui/bouton";
import CalqueParallaxe from "@/components/partages/calque-parallaxe";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function PageContact() {
  const [envoye, setEnvoye] = useState(false);

  function gererEnvoi(e: React.FormEvent) {
    e.preventDefault();
    setEnvoye(true);
  }

  const lienWhatsapp = "https://wa.me/237672307453";

  return (
    <div className={jakarta.className}>
      {/* HERO avec effet parallaxe */}
      <section className="relative isolate overflow-hidden border-b border-ligne bg-encre">
        <CalqueParallaxe>
          <div
            className="h-full w-full bg-cover bg-center opacity-30"
            style={{ backgroundImage: "url('/images/hero.PNG')" }}
          />
        </CalqueParallaxe>
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="plan-cadastral-contact"
              width="60"
              height="60"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M60 0H0V60"
                fill="none"
                stroke="#FBFAF6"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="url(#plan-cadastral-contact)"
          />
        </svg>

        <div className="relative mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <div className="animate-entree inline-flex items-center gap-2 rounded-full border border-[#D8B4FE]/30 bg-fond/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B4FE] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            Contact
          </div>
          <h1 className="animate-entree mt-4 max-w-2xl text-4xl font-bold tracking-tight text-fond sm:text-5xl md:text-6xl">
            Une question ? Parlons-en.
          </h1>
          <p className="animate-entree mt-5 max-w-xl text-base leading-relaxed text-fond/80 sm:text-lg">
            Que vous cherchiez un logement ou souhaitiez en publier un,
            l&apos;équipe <strong>OpenDoors</strong> vous répond rapidement — par
            email, téléphone ou WhatsApp.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
          {/* COLONNE ORGANISATION */}
          <div className="space-y-6">
            <div className="group rounded-3xl border border-[#E5D9F5] bg-gradient-to-b from-sable/60 to-fond p-7 shadow-[0_12px_36px_rgba(97,24,165,0.07)] transition-all duration-300 hover:-translate-y-1 hover:border-argile/40 hover:shadow-[0_20px_50px_rgba(97,24,165,0.12)]">
              {/* Emblème organisation élégant (remplace l'ancien bonhomme) */}
              <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-3xl border border-[#D8C7F0] bg-fond p-3 shadow-[0_10px_30px_rgba(97,24,165,0.12)] transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/images/accueil/icone-opendoor-avec-back.png"
                  alt="Organisation OpenDoors"
                  className="h-full w-full rounded-2xl object-contain"
                />
                <span
                  className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-fond bg-mousse text-fond shadow-md"
                  title="Organisation vérifiée"
                >
                  <Building2 className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-5 text-center">
                <p className="text-xl font-bold tracking-tight text-encre">
                  L&apos;équipe OpenDoors
                </p>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  <Clock className="h-3.5 w-3.5" />
                  Répond généralement sous 2h
                </div>
              </div>

              {/* Bulle de conseil */}
              <div className="relative mt-6 rounded-2xl rounded-tl-none border border-[#E5D9F5] bg-fond p-5 text-[15px] leading-relaxed text-encre/80 shadow-sm">
                <span className="absolute -top-2 left-6 h-3.5 w-3.5 rotate-45 border-l border-t border-[#E5D9F5] bg-fond" />
                Dites-nous simplement <strong>ce que vous cherchez</strong>,
                dans <strong>quelle ville</strong>, et un moyen de vous{" "}
                <strong>recontacter</strong> — l&apos;équipe OpenDoors
                s&apos;occupe du reste.
              </div>

              <a
                href={lienWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="group/wa mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-mousse px-6 py-3.5 text-[15px] font-semibold text-fond shadow-[0_8px_22px_rgba(77,120,98,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-mousse/90 hover:shadow-lg active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5 transition-transform duration-300 group-hover/wa:scale-110" />
                Discuter sur WhatsApp
              </a>
            </div>

            {/* Coordonnées en cartes interactives */}
            <div className="grid gap-3">
              <div className="group flex items-center gap-4 rounded-2xl border border-ligne bg-fond p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-argile/40 hover:bg-sable/30 hover:shadow-sm">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sable text-argile transition-colors duration-300 group-hover:bg-argile group-hover:text-fond">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-encre/55">
                    Email
                  </p>
                  <p className="text-base font-semibold text-encre">
                    contact@opendoors.app
                  </p>
                </div>
              </div>

              <div className="group flex items-center gap-4 rounded-2xl border border-ligne bg-fond p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-argile/40 hover:bg-sable/30 hover:shadow-sm">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sable text-argile transition-colors duration-300 group-hover:bg-argile group-hover:text-fond">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-encre/55">
                    Téléphone
                  </p>
                  <p className="text-base font-semibold text-encre">
                    +237 6XX XX XX XX
                  </p>
                </div>
              </div>

              <div className="group flex items-center gap-4 rounded-2xl border border-ligne bg-fond p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-argile/40 hover:bg-sable/30 hover:shadow-sm">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sable text-argile transition-colors duration-300 group-hover:bg-argile group-hover:text-fond">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-encre/55">
                    Zones couvertes
                  </p>
                  <p className="text-base font-semibold text-encre">
                    Douala, Kribi, Edéa
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* COLONNE FORMULAIRE */}
          <div className="rounded-3xl border border-[#E5D9F5] bg-fond p-7 shadow-[0_14px_40px_rgba(30,27,46,0.06)] sm:p-9">
            <h2 className="text-2xl font-bold tracking-tight text-encre">
              Envoyez-nous un message
            </h2>
            <p className="mt-1.5 mb-6 text-[15px] text-encre/65">
              Écrivez-nous directement, notre équipe vous répondra rapidement.
            </p>

            <form onSubmit={gererEnvoi} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-encre">
                  Nom complet
                </label>
                <input
                  type="text"
                  placeholder="Ex : Carel Tido"
                  required
                  className="w-full rounded-xl border border-[#D8C7F0] bg-sable/20 px-4 py-3.5 text-[15px] text-encre outline-none transition-all duration-300 placeholder:text-encre/40 focus:border-argile focus:bg-fond focus:shadow-[0_0_0_4px_rgba(97,24,165,0.12)]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-encre">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="vous@exemple.com"
                    required
                    className="w-full rounded-xl border border-[#D8C7F0] bg-sable/20 px-4 py-3.5 text-[15px] text-encre outline-none transition-all duration-300 placeholder:text-encre/40 focus:border-argile focus:bg-fond focus:shadow-[0_0_0_4px_rgba(97,24,165,0.12)]"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-encre">
                    Téléphone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="+237 6XX XX XX XX"
                    className="w-full rounded-xl border border-[#D8C7F0] bg-sable/20 px-4 py-3.5 text-[15px] text-encre outline-none transition-all duration-300 placeholder:text-encre/40 focus:border-argile focus:bg-fond focus:shadow-[0_0_0_4px_rgba(97,24,165,0.12)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-encre">
                  Votre message — précisez la ville et le type de logement si possible
                </label>
                <textarea
                  placeholder="Ex : Je cherche un studio à Douala, quartier Akwa, budget 80 000 FCFA/mois."
                  required
                  rows={5}
                  className="w-full rounded-xl border border-[#D8C7F0] bg-sable/20 px-4 py-3.5 text-[15px] text-encre outline-none transition-all duration-300 placeholder:text-encre/40 focus:border-argile focus:bg-fond focus:shadow-[0_0_0_4px_rgba(97,24,165,0.12)]"
                />
              </div>

              <Bouton
                variante="principal"
                type="submit"
                className="w-full py-3.5 text-[15px]"
              >
                <Send className="h-4 w-4" />
                Envoyer le message
              </Bouton>

              {envoye && (
                <div className="animate-entree flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-[15px] font-medium text-emerald-700">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>
                    Message envoyé à OpenDoors — nous vous répondons sous 48h, merci !
                  </span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
