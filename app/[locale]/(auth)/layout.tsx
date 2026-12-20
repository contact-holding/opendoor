"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ArrowLeft } from "lucide-react";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const locale = params?.locale === "en" ? "en" : "fr";

  return (
    <div
      className={
        jakarta.className +
        " relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#F7F3FC] via-fond to-[#EFE7FA] px-4 py-10 sm:px-6"
      }
    >
      {/* Halos décoratifs doux en arrière-plan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-argile/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-28 h-96 w-96 rounded-full bg-[#7C3AED]/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href={`/${locale}`}
            className="group inline-flex items-center gap-2 rounded-full border border-[#E5D9F5] bg-fond px-4 py-2 text-sm font-semibold text-encre shadow-sm transition-all duration-300 hover:-translate-x-0.5 hover:border-argile/40 hover:text-argile"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Retour à l&apos;accueil</span>
          </Link>

          <Link
            href={`/${locale}`}
            className="transition-transform duration-300 hover:scale-105"
          >
            <img
              src="/images/accueil/icone-opendoor.png"
              alt="Open Doors"
              className="h-12 w-auto sm:h-14"
            />
          </Link>
        </div>

        <div className="rounded-3xl border border-[#E5D9F5] bg-fond p-6 shadow-[0_24px_70px_rgba(30,27,46,0.08)] sm:p-9">
          {children}
        </div>
      </div>
    </div>
  );
}
