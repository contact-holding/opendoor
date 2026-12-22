"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  Eye,
  EyeOff,
  CheckCircle2,
  Phone,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import ChampTexte from "@/components/ui/champ-texte";
import { creerClientNavigateur } from "@/lib/supabase/client";
import { cheminTableauDeBord } from "@/lib/utils";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

function lireRoleOAuth(): string | null {
  try {
    const depuisStorage = sessionStorage.getItem("opendoor_role_oauth");
    if (depuisStorage === "locataire" || depuisStorage === "proprietaire") {
      return depuisStorage;
    }
    const match = document.cookie.match(/(?:^|;\s*)opendoor_role_oauth=([^;]+)/);
    const depuisCookie = match?.[1];
    if (depuisCookie === "locataire" || depuisCookie === "proprietaire") {
      return depuisCookie;
    }
  } catch {
    // Ignoré si stockage indisponible
  }
  return null;
}

export default function PageFinaliserInscription() {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale === "en" ? "en" : "fr";

  const [chargement, setChargement] = useState(true);
  const [erreurInitiale, setErreurInitiale] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);

  const [role, setRole] = useState<string>("proprietaire");
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  useEffect(() => {
    const supabase = creerClientNavigateur();
    let actif = true;

    async function chargerInfos() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");
      const erreurGoogle =
        urlParams.get("error_description") || urlParams.get("error");

      if (erreurGoogle) {
        if (actif) {
          setErreurInitiale(`Google a refusé ou annulé l'accès : ${erreurGoogle}`);
          setChargement(false);
        }
        return;
      }

      // 1. Récupérer la session déjà présente ou échanger le code PKCE
      let {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session && code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          if (actif) {
            setErreurInitiale(`Erreur de validation Google : ${error.message}`);
            setChargement(false);
          }
          return;
        }
        session = data.session;
      }

      if (!session) {
        // Petite attente si le client Supabase traite un fragment #access_token
        await new Promise((r) => setTimeout(r, 400));
        const nouvelleSession = await supabase.auth.getSession();
        session = nouvelleSession.data.session;
      }

      if (!session) {
        if (actif) {
          setErreurInitiale(
            "Session Google introuvable ou expirée. Veuillez recommencer l'inscription."
          );
          setChargement(false);
        }
        return;
      }

      // 2. Appel au backend Next.js pour extraire nom/prénom/avatar Google et appliquer le rôle
      const roleChoisi = lireRoleOAuth();
      const reponse = await fetch("/api/auth/profil-google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: roleChoisi }),
      });

      if (!reponse.ok) {
        const corpsErreur = (await reponse.json().catch(() => ({}))) as {
          erreur?: string;
        };
        if (actif) {
          setErreurInitiale(
            corpsErreur.erreur ?? "Impossible de préparer votre profil."
          );
          setChargement(false);
        }
        return;
      }

      const { profil } = (await reponse.json()) as {
        profil: {
          role: string;
          prenom: string;
          nom: string;
          telephone: string;
          email: string;
        };
      };

      // Nettoyage du rôle temporaire mémorisé
      try {
        sessionStorage.removeItem("opendoor_role_oauth");
        document.cookie = "opendoor_role_oauth=; path=/; max-age=0";
      } catch {}

      if (!actif) return;

      // Si le téléphone est déjà renseigné (compte déjà finalisé), on va directement au tableau de bord
      if (profil.telephone) {
        router.replace(cheminTableauDeBord(profil.role, locale));
        return;
      }

      setRole(profil.role);
      setEmail(profil.email);
      setPrenom(profil.prenom);
      setNom(profil.nom);
      setTelephone(profil.telephone);
      setChargement(false);
    }

    chargerInfos();

    return () => {
      actif = false;
    };
  }, [locale, router]);

  async function gererFinalisation(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);

    try {
      const supabase = creerClientNavigateur();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setErreur("Votre session a expiré. Veuillez vous reconnecter.");
        setEnCours(false);
        return;
      }

      const { error: erreurAuth } = await supabase.auth.updateUser({
        password: motDePasse,
      });

      if (erreurAuth) {
        setErreur(erreurAuth.message);
        setEnCours(false);
        return;
      }

      const { error: erreurProfil } = await supabase
        .from("profils")
        .update({
          prenom: prenom.trim(),
          nom: nom.trim(),
          telephone: telephone.trim(),
        })
        .eq("id", user.id);

      if (erreurProfil) {
        setErreur("Impossible de mettre à jour votre profil : " + erreurProfil.message);
        setEnCours(false);
        return;
      }

      setEnCours(false);
      router.push(cheminTableauDeBord(role, locale));
      router.refresh();
    } catch {
      setErreur("Erreur réseau. Veuillez réessayer.");
      setEnCours(false);
    }
  }

  if (chargement) {
    return (
      <div className={jakarta.className + " space-y-4 py-10 text-center"}>
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-sable border-t-argile" />
        <p className="text-sm font-medium text-encre/75">
          Récupération de vos informations Google…
        </p>
      </div>
    );
  }

  if (erreurInitiale) {
    return (
      <div className={jakarta.className + " py-4 text-center"}>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-encre">
          Inscription Google interrompue
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-encre/75">
          {erreurInitiale}
        </p>
        <Link
          href={`/${locale}/inscription`}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-argile px-6 py-3 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce"
        >
          Retour à l&apos;inscription
        </Link>
      </div>
    );
  }

  return (
    <div className={jakarta.className}>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sable px-3 py-1 text-xs font-semibold text-argile">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Compte Google vérifié
      </div>

      <h1 className="mt-3 text-2xl font-bold tracking-tight text-encre sm:text-3xl">
        Finaliser votre profil
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-encre/75">
        Nous avons bien récupéré vos infos Google ({email}). Ajoutez votre numéro de téléphone et un mot de passe pour sécuriser votre accès.
      </p>

      <form onSubmit={gererFinalisation} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ChampTexte
            label="Prénom"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            required
          />
          <ChampTexte
            label="Nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
        </div>

        <div className="relative">
          <ChampTexte
            label="Numéro de téléphone"
            type="tel"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            placeholder="+237 6XX XX XX XX"
            required
          />
          <Phone className="pointer-events-none absolute right-3.5 top-[41px] h-4 w-4 text-argile/60" />
        </div>

        <div className="relative">
          <ChampTexte
            label="Définir un mot de passe"
            type={afficherMotDePasse ? "text" : "password"}
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            placeholder="Minimum 6 caractères"
            minLength={6}
            className="pr-11"
            required
          />
          <button
            type="button"
            onClick={() => setAfficherMotDePasse(!afficherMotDePasse)}
            className="absolute right-3 top-[38px] rounded-lg p-1.5 text-encre/60 transition-colors hover:bg-sable hover:text-argile"
            aria-label={afficherMotDePasse ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {afficherMotDePasse ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <p className="flex items-center gap-2 rounded-xl bg-sable/60 px-3.5 py-2.5 text-xs font-medium text-encre/75">
          <ShieldCheck className="h-4 w-4 shrink-0 text-argile" />
          Ce mot de passe vous permettra aussi de vous reconnecter directement avec votre email.
        </p>

        {erreur && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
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
            {enCours ? "Enregistrement…" : "Terminer mon inscription"}
          </span>
        </button>
      </form>
    </div>
  );
}
