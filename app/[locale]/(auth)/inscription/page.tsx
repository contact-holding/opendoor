"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import {
  Home,
  Building2,
  Check,
  Eye,
  EyeOff,
  MailCheck,
  Sparkles,
  Lock,
} from "lucide-react";
import ChampTexte from "@/components/ui/champ-texte";
import { creerClientNavigateur } from "@/lib/supabase/client";
import type { Role } from "@/types";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const choix: {
  role: Extract<Role, "locataire" | "proprietaire">;
  icone: typeof Home;
  titre: string;
  description: string;
}[] = [
  {
    role: "locataire",
    icone: Home,
    titre: "Chercheur de logement",
    description: "Trouver, visiter ou louer un bien",
  },
  {
    role: "proprietaire",
    icone: Building2,
    titre: "Publieur de bien",
    description: "Mettre mes logements en location ou vente",
  },
];

export default function PageInscription() {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale === "en" ? "en" : "fr";

  // Aucun rôle présélectionné au départ : l'utilisateur doit d'abord choisir son profil
  const [roleChoisi, setRoleChoisi] = useState<
    Extract<Role, "locataire" | "proprietaire"> | null
  >(null);
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [enCoursGoogle, setEnCoursGoogle] = useState(false);
  const [emailEnvoye, setEmailEnvoye] = useState(false);

  const [champs, setChamps] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    motDePasse: "",
  });

  async function gererInscriptionGoogle() {
    if (!roleChoisi) {
      setErreur("Veuillez d'abord choisir si vous êtes chercheur de logement ou publieur de bien.");
      return;
    }

    setErreur(null);
    setEnCoursGoogle(true);

    try {
      const supabase = creerClientNavigateur();
      // On mémorise le rôle choisi avant la redirection Google, puis on revient directement
      // sur la page de finalisation (compatible PKCE et hash sans paramètre bloquant)
      sessionStorage.setItem("opendoor_role_oauth", roleChoisi);
      document.cookie = `opendoor_role_oauth=${roleChoisi}; path=/; max-age=600; SameSite=Lax`;

      const urlRetour = `${window.location.origin}/${locale}/finaliser-inscription`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: urlRetour,
        },
      });

      if (error) {
        setErreur(error.message);
        setEnCoursGoogle(false);
      }
    } catch {
      setErreur("Impossible de contacter le serveur d'authentification. Vérifiez votre connexion.");
      setEnCoursGoogle(false);
    }
  }

  async function gererInscription(e: React.FormEvent) {
    e.preventDefault();

    if (!roleChoisi) {
      setErreur("Veuillez d'abord sélectionner votre type de compte ci-dessus.");
      return;
    }

    setErreur(null);
    setEnCours(true);

    try {
      const supabase = creerClientNavigateur();

      const { data, error } = await supabase.auth.signUp({
        email: champs.email.trim(),
        password: champs.motDePasse,
        options: {
          emailRedirectTo: `${window.location.origin}/api/auth/callback?role=${roleChoisi}&locale=${locale}`,
          data: {
            nom: champs.nom.trim(),
            prenom: champs.prenom.trim(),
            telephone: champs.telephone.trim(),
            role: roleChoisi,
          },
        },
      });

      setEnCours(false);

      if (error) {
        setErreur(error.message);
        return;
      }

      // Si la confirmation email est activée dans Supabase, la session est nulle
      if (!data.session) {
        setEmailEnvoye(true);
        return;
      }

      router.push(
        roleChoisi === "proprietaire"
          ? `/${locale}/proprietaire/tableau-de-bord`
          : `/${locale}/locataire/tableau-de-bord`
      );
    } catch {
      setErreur("Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.");
      setEnCours(false);
    }
  }

  if (emailEnvoye) {
    return (
      <div className="animate-entree py-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sable text-argile shadow-sm">
          <MailCheck className="h-8 w-8" />
        </div>
        <h1 className={playfair.className + " mt-5 text-2xl font-semibold text-encre"}>
          Vérifiez votre boîte email
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-encre/70">
          Un lien de confirmation vient d&apos;être envoyé à{" "}
          <span className="font-semibold text-encre">{champs.email}</span>.
          Cliquez dessus pour activer votre compte.
        </p>
        <Link
          href={`/${locale}/connexion`}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-argile px-6 py-3 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce"
        >
          Aller à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-entree">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sable px-3 py-1 text-xs font-semibold text-argile">
        <Sparkles className="h-3.5 w-3.5" />
        Inscription rapide
      </div>

      <h1 className={playfair.className + " mt-3 text-3xl font-semibold tracking-tight text-encre"}>
        Créez votre compte
      </h1>
      <p className="mt-1.5 text-sm text-encre/65">
        Choisissez d&apos;abord votre profil, puis inscrivez-vous avec Google ou par email.
      </p>

      {/* Étape 1 : Choix obligatoire du rôle */}
      <div className="mt-6">
        <p className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-encre/70">
          <span>1. Je souhaite m&apos;inscrire en tant que</span>
          {!roleChoisi && (
            <span className="rounded-full bg-sable px-2.5 py-0.5 text-[11px] font-medium normal-case text-argile">
              Choix requis
            </span>
          )}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {choix.map((option) => {
            const actif = roleChoisi === option.role;
            const Icone = option.icone;
            return (
              <button
                key={option.role}
                type="button"
                onClick={() => {
                  setRoleChoisi(option.role);
                  setErreur(null);
                }}
                className={
                  "group relative flex flex-col rounded-2xl border p-4 text-left transition-all duration-300 ease-out active:scale-[0.98] " +
                  (actif
                    ? "border-argile bg-sable/60 shadow-[0_10px_28px_rgba(97,24,165,0.16)] -translate-y-0.5"
                    : "border-[#E5D9F5] bg-fond hover:-translate-y-0.5 hover:border-argile/50 hover:bg-sable/30 hover:shadow-sm")
                }
              >
                <div className="flex items-center justify-between">
                  <div
                    className={
                      "flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 " +
                      (actif
                        ? "bg-argile text-fond scale-105 shadow-sm"
                        : "bg-sable text-argile group-hover:scale-105")
                    }
                  >
                    <Icone className="h-5 w-5" />
                  </div>

                  <span
                    className={
                      "flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-300 " +
                      (actif
                        ? "scale-100 border-argile bg-argile text-fond"
                        : "scale-90 border-ligne bg-transparent text-transparent")
                    }
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </div>

                <p className="mt-3 text-sm font-semibold text-encre">
                  {option.titre}
                </p>
                <p className="mt-0.5 text-xs text-encre/60">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Étape 2 : Continuer avec Google (activé uniquement après choix du rôle) */}
      <div className="mt-6">
        <button
          type="button"
          onClick={gererInscriptionGoogle}
          disabled={!roleChoisi || enCoursGoogle}
          className={
            "group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full border px-6 py-3.5 text-sm font-semibold transition-all duration-300 " +
            (roleChoisi
              ? "border-[#D8C7F0] bg-fond text-encre shadow-sm hover:-translate-y-0.5 hover:border-argile hover:shadow-[0_10px_24px_rgba(97,24,165,0.14)] active:scale-[0.98]"
              : "cursor-not-allowed border-ligne bg-sable/40 text-encre/40")
          }
        >
          {roleChoisi && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-sable/60 transition-transform duration-300 ease-out group-hover:translate-x-0"
            />
          )}
          <span className="relative z-10 flex items-center gap-2.5">
            {!roleChoisi ? (
              <Lock className="h-4 w-4 text-encre/40" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.15-4.53H2.18v2.85A11 11 0 0 0 12 23z" />
                <path fill="#FBBC05" d="M5.85 14.1a6.6 6.6 0 0 1 0-4.2V7.05H2.18a11 11 0 0 0 0 9.9l3.67-2.85z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.05l3.67 2.85C6.71 7.3 9.14 5.38 12 5.38z" />
              </svg>
            )}
            <span>
              {enCoursGoogle
                ? "Redirection vers Google…"
                : roleChoisi
                  ? "Continuer avec Google"
                  : "Choisissez un profil pour activer Google"}
            </span>
          </span>
        </button>
      </div>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-ligne" />
        <span className="text-xs font-medium text-encre/45">ou par formulaire</span>
        <div className="h-px flex-1 bg-ligne" />
      </div>

      {/* Formulaire classique */}
      <form onSubmit={gererInscription} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ChampTexte
            label="Prénom"
            value={champs.prenom}
            onChange={(e) => setChamps({ ...champs, prenom: e.target.value })}
            placeholder="Ex : Nadine"
            required
          />
          <ChampTexte
            label="Nom"
            value={champs.nom}
            onChange={(e) => setChamps({ ...champs, nom: e.target.value })}
            placeholder="Ex : Tchamba"
            required
          />
        </div>

        <ChampTexte
          label="Email"
          type="email"
          value={champs.email}
          onChange={(e) => setChamps({ ...champs, email: e.target.value })}
          placeholder="vous@exemple.com"
          required
        />

        <ChampTexte
          label="Téléphone"
          type="tel"
          value={champs.telephone}
          onChange={(e) => setChamps({ ...champs, telephone: e.target.value })}
          placeholder="+237 6XX XX XX XX"
          required
        />

        <div className="relative">
          <ChampTexte
            label="Mot de passe"
            type={afficherMotDePasse ? "text" : "password"}
            value={champs.motDePasse}
            onChange={(e) => setChamps({ ...champs, motDePasse: e.target.value })}
            placeholder="Minimum 6 caractères"
            minLength={6}
            className="pr-11"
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
          disabled={enCours || !roleChoisi}
          className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-argile px-6 py-3.5 text-sm font-semibold text-fond shadow-[0_10px_24px_rgba(97,24,165,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-encre transition-transform duration-300 ease-out group-hover:translate-x-0"
          />
          <span className="relative z-10">
            {enCours ? "Création du compte…" : "Créer mon compte"}
          </span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-encre/65">
        Déjà inscrit ?{" "}
        <Link
          href={`/${locale}/connexion`}
          className="font-semibold text-argile transition-colors hover:text-argile-fonce hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
