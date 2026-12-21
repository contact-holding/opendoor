"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import { Eye, EyeOff, KeyRound, LogIn } from "lucide-react";
import ChampTexte from "@/components/ui/champ-texte";
import { creerClientNavigateur } from "@/lib/supabase/client";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function PageConnexion() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const locale = params?.locale === "en" ? "en" : "fr";

  const detailUrl = searchParams.get("detail");
  const erreurUrl =
    searchParams.get("erreur") === "oauth"
      ? detailUrl ||
        "La connexion avec Google a échoué ou a été annulée. Veuillez réessayer."
      : null;

  const [champs, setChamps] = useState({ email: "", motDePasse: "" });
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);
  const [erreur, setErreur] = useState<string | null>(erreurUrl);
  const [enCours, setEnCours] = useState(false);

  async function gererConnexion(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);

    try {
      const supabase = creerClientNavigateur();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: champs.email.trim(),
        password: champs.motDePasse,
      });

      if (error || !data.user) {
        setErreur("Email ou mot de passe incorrect.");
        setEnCours(false);
        return;
      }

      const { data: profil } = await supabase
        .from("profils")
        .select("role")
        .eq("id", data.user.id)
        .single();

      setEnCours(false);

      if (profil?.role === "proprietaire") {
        router.push(`/${locale}/proprietaire/tableau-de-bord`);
      } else if (profil?.role === "admin") {
        router.push(`/${locale}/admin/tableau-de-bord`);
      } else {
        router.push(`/${locale}/locataire/tableau-de-bord`);
      }
      router.refresh();
    } catch {
      setErreur("Impossible de joindre le serveur. Vérifiez votre connexion.");
      setEnCours(false);
    }
  }

  return (
    <div className="animate-entree">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sable px-3 py-1 text-xs font-semibold text-argile">
        <KeyRound className="h-3.5 w-3.5" />
        Espace membre
      </div>

      <h1 className={playfair.className + " mt-3 text-3xl font-semibold tracking-tight text-encre"}>
        Connexion
      </h1>
      <p className="mt-1.5 text-sm text-encre/65">
        Accédez à votre tableau de bord OpenDoor avec votre email et votre mot de passe.
      </p>

      <form onSubmit={gererConnexion} className="mt-6 space-y-4">
        <ChampTexte
          label="Email"
          type="email"
          value={champs.email}
          onChange={(e) => setChamps({ ...champs, email: e.target.value })}
          placeholder="vous@exemple.com"
          required
        />

        <div className="relative">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-encre">Mot de passe</span>
            <Link
              href={`/${locale}/mot-de-passe-oublie`}
              className="text-xs font-medium text-argile transition-colors hover:text-argile-fonce hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <input
            type={afficherMotDePasse ? "text" : "password"}
            value={champs.motDePasse}
            onChange={(e) => setChamps({ ...champs, motDePasse: e.target.value })}
            placeholder="Votre mot de passe"
            className="w-full rounded-xl border border-ligne bg-fond px-4 py-3 pr-11 text-sm outline-none transition-all placeholder:text-encre/40 focus:border-argile focus:ring-4 focus:ring-argile/10"
            required
          />
          <button
            type="button"
            onClick={() => setAfficherMotDePasse(!afficherMotDePasse)}
            className="absolute right-3 top-[38px] rounded-lg p-1.5 text-encre/50 transition-colors hover:bg-sable hover:text-argile"
            aria-label={afficherMotDePasse ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {afficherMotDePasse ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {erreur && (
          <p className="animate-entree rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
            {erreur}
          </p>
        )}

        <button
          type="submit"
          disabled={enCours}
          className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-argile px-6 py-3.5 text-sm font-semibold text-fond shadow-[0_10px_24px_rgba(97,24,165,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-encre transition-transform duration-300 ease-out group-hover:translate-x-0"
          />
          <span className="relative z-10 inline-flex items-center gap-2">
            <LogIn className="h-4 w-4" />
            {enCours ? "Connexion en cours…" : "Se connecter"}
          </span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-encre/65">
        Pas encore de compte ?{" "}
        <Link
          href={`/${locale}/inscription`}
          className="font-semibold text-argile transition-colors hover:text-argile-fonce hover:underline"
        >
          Créer un compte
        </Link>
      </p>
    </div>
  );
}
