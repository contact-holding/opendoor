"use client";

import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import { Mail, MailCheck, ArrowLeft } from "lucide-react";
import ChampTexte from "@/components/ui/champ-texte";
import { creerClientNavigateur } from "@/lib/supabase/client";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function PageMotDePasseOublie() {
  const params = useParams();
  const searchParams = useSearchParams();
  const locale = params?.locale === "en" ? "en" : "fr";

  const erreurUrl =
    searchParams.get("erreur") === "lien_invalide"
      ? "Le lien de réinitialisation est invalide ou a expiré. Veuillez demander un nouveau lien."
      : null;

  const [email, setEmail] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(erreurUrl);

  async function gererEnvoi(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);

    try {
      const supabase = creerClientNavigateur();
      // Redirection directe vers la page client de réinitialisation (compatible PKCE, OTP et hash)
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/${locale}/reinitialiser-mot-de-passe`,
      });

      setEnCours(false);

      if (error) {
        setErreur(error.message);
        return;
      }

      setEnvoye(true);
    } catch {
      setErreur("Impossible de joindre le serveur. Vérifiez votre connexion.");
      setEnCours(false);
    }
  }

  if (envoye) {
    return (
      <div className="animate-entree py-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sable text-argile shadow-sm">
          <MailCheck className="h-8 w-8" />
        </div>
        <h1 className={playfair.className + " mt-5 text-2xl font-semibold text-encre"}>
          Email envoyé
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-encre/70">
          Si un compte existe pour <span className="font-semibold text-encre">{email}</span>, vous recevrez un lien pour choisir un nouveau mot de passe.
        </p>
        <Link
          href={`/${locale}/connexion`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-argile px-6 py-3 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-entree">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sable px-3 py-1 text-xs font-semibold text-argile">
        <Mail className="h-3.5 w-3.5" />
        Récupération
      </div>

      <h1 className={playfair.className + " mt-3 text-3xl font-semibold tracking-tight text-encre"}>
        Mot de passe oublié ?
      </h1>
      <p className="mt-1.5 text-sm text-encre/65">
        Saisissez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
      </p>

      <form onSubmit={gererEnvoi} className="mt-6 space-y-4">
        <ChampTexte
          label="Email du compte"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="vous@exemple.com"
          required
        />

        {erreur && (
          <p className="animate-entree rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
            {erreur}
          </p>
        )}

        <button
          type="submit"
          disabled={enCours}
          className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-argile-clair px-6 py-3.5 text-sm font-semibold text-fond shadow-[0_10px_24px_rgba(139,92,246,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-argile-fonce transition-transform duration-300 ease-out group-hover:translate-x-0"
          />
          <span className="relative z-10">
            {enCours ? "Envoi en cours…" : "Envoyer le lien de réinitialisation"}
          </span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-encre/65">
        <Link
          href={`/${locale}/connexion`}
          className="inline-flex items-center gap-1.5 font-semibold text-argile transition-colors hover:text-argile-fonce hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à la connexion
        </Link>
      </p>
    </div>
  );
}

