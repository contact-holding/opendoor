"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { EmailOtpType } from "@supabase/supabase-js";
import { Playfair_Display } from "next/font/google";
import { Eye, EyeOff, ShieldCheck, AlertTriangle, CheckCircle2 } from "lucide-react";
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

  const [verificationEnCours, setVerificationEnCours] = useState(true);
  const [sessionValide, setSessionValide] = useState(false);
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [afficher, setAfficher] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [reussi, setReussi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    const supabase = creerClientNavigateur();
    let actif = true;

    async function verifierLienRecuperation() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");
      const tokenHash = urlParams.get("token_hash");
      const typeOtp = urlParams.get("type") as EmailOtpType | null;
      const erreurLien = urlParams.get("error") || urlParams.get("error_description");

      if (erreurLien) {
        if (actif) {
          setErreur("Ce lien de réinitialisation est invalide ou a expiré.");
          setVerificationEnCours(false);
        }
        return;
      }

      // 1. Vérifier si une session a déjà été ouverte automatiquement (ex: hash #access_token ou PKCE auto)
      const {
        data: { session: sessionExistante },
      } = await supabase.auth.getSession();

      if (sessionExistante) {
        if (actif) {
          setSessionValide(true);
          setVerificationEnCours(false);
        }
        return;
      }

      // 2. Échanger le code PKCE si présent dans l'URL
      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (actif) {
          if (!error && data.session) {
            setSessionValide(true);
          } else {
            setErreur(
              "Impossible de valider ce lien (ouvrez-le dans le même navigateur ou demandez un nouveau lien)."
            );
          }
          setVerificationEnCours(false);
        }
        return;
      }

      // 3. Vérifier un token_hash OTP si présent dans l'URL
      if (tokenHash && typeOtp) {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: typeOtp,
        });
        if (actif) {
          if (!error && data.session) {
            setSessionValide(true);
          } else {
            setErreur("Ce lien de réinitialisation a expiré ou a déjà été utilisé.");
          }
          setVerificationEnCours(false);
        }
        return;
      }

      if (actif) {
        setErreur("Lien de réinitialisation manquant ou expiré.");
        setVerificationEnCours(false);
      }
    }

    const { data: abonnement } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") && session && actif) {
        setSessionValide(true);
        setErreur(null);
        setVerificationEnCours(false);
      }
    });

    verifierLienRecuperation();

    return () => {
      actif = false;
      abonnement.subscription.unsubscribe();
    };
  }, []);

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

      setReussi(true);
      setTimeout(() => {
        router.push(`/${locale}/connexion`);
      }, 1800);
    } catch {
      setErreur("Impossible de mettre à jour le mot de passe. Réessayez.");
      setEnCours(false);
    }
  }

  if (verificationEnCours) {
    return (
      <div className="space-y-4 py-8 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-sable border-t-argile" />
        <p className="text-sm text-encre/65">Vérification de votre lien de sécurité…</p>
      </div>
    );
  }

  if (reussi) {
    return (
      <div className="animate-entree py-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sable text-argile shadow-sm">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className={playfair.className + " mt-5 text-2xl font-semibold text-encre"}>
          Mot de passe modifié !
        </h1>
        <p className="mt-2 text-sm text-encre/70">
          Redirection vers la page de connexion…
        </p>
      </div>
    );
  }

  if (!sessionValide) {
    return (
      <div className="animate-entree py-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className={playfair.className + " mt-5 text-2xl font-semibold text-encre"}>
          Lien invalide ou expiré
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-encre/70">
          {erreur ?? "Ce lien n'est plus valide. Veuillez demander un nouvel email."}
        </p>
        <Link
          href={`/${locale}/mot-de-passe-oublie`}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-argile px-6 py-3 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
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
