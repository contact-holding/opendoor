"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Playfair_Display } from "next/font/google";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import ChampTexte from "@/components/ui/champ-texte";
import { creerClientNavigateur } from "@/lib/supabase/client";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function PageReinitialiserMotDePasse() {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale === "en" ? "en" : "fr";

  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [afficher, setAfficher] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function gererMiseAJour(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    if (motDePasse !== confirmation) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setEnCours(true);

    try {
      const supabase = creerClientNavigateur();
      const { error } = await supabase.auth.updateUser({
        password: motDePasse,
      });

      setEnCours(false);

      if (error) {
        setErreur(error.message);
        return;
      }

      router.push(`/${locale}/connexion`);
    } catch {
      setErreur("Impossible de mettre à jour le mot de passe. Réessayez.");
      setEnCours(false);
    }
  }

  return (
    <div className="animate-entree">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sable px-3 py-1 text-xs font-semibold text-argile">
        <ShieldCheck className="h-3.5 w-3.5" />
        Sécurité
      </div>

      <h1 className={playfair.className + " mt-3 text-3xl font-semibold tracking-tight text-encre"}>
        Nouveau mot de passe
      </h1>
      <p className="mt-1.5 text-sm text-encre/65">
        Choisissez un nouveau mot de passe d&apos;au moins 6 caractères pour votre compte.
      </p>

      <form onSubmit={gererMiseAJour} className="mt-6 space-y-4">
        <div className="relative">
          <ChampTexte
            label="Nouveau mot de passe"
            type={afficher ? "text" : "password"}
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            placeholder="Minimum 6 caractères"
            minLength={6}
            className="pr-11"
            required
          />
          <button
            type="button"
            onClick={() => setAfficher(!afficher)}
            className="absolute right-3 top-[38px] rounded-lg p-1.5 text-encre/50 transition-colors hover:bg-sable hover:text-argile"
            aria-label={afficher ? "Masquer" : "Afficher"}
          >
            {afficher ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <ChampTexte
          label="Confirmer le mot de passe"
          type={afficher ? "text" : "password"}
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          placeholder="Retapez le mot de passe"
          minLength={6}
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
          className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-argile px-6 py-3.5 text-sm font-semibold text-fond shadow-[0_10px_24px_rgba(97,24,165,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-encre transition-transform duration-300 ease-out group-hover:translate-x-0"
          />
          <span className="relative z-10">
            {enCours ? "Enregistrement…" : "Enregistrer le mot de passe"}
          </span>
        </button>
      </form>
    </div>
  );
}

