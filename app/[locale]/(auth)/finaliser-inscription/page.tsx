"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Playfair_Display } from "next/font/google";
import { Eye, EyeOff, CheckCircle2, Phone, ShieldCheck } from "lucide-react";
import ChampTexte from "@/components/ui/champ-texte";
import { creerClientNavigateur } from "@/lib/supabase/client";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function PageFinaliserInscription() {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale === "en" ? "en" : "fr";

  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);

  const [utilisateurId, setUtilisateurId] = useState<string | null>(null);
  const [role, setRole] = useState<string>("locataire");
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  useEffect(() => {
    const supabase = creerClientNavigateur();

    async function chargerInfos() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace(`/${locale}/inscription`);
        return;
      }

      setUtilisateurId(user.id);
      setEmail(user.email ?? "");

      const { data: profil } = await supabase
        .from("profils")
        .select("role, nom, prenom, telephone")
        .eq("id", user.id)
        .single();

      if (profil) {
        setRole(profil.role);
        setPrenom(profil.prenom ?? "");
        setNom(profil.nom ?? "");
        setTelephone(profil.telephone ?? "");
      }

      setChargement(false);
    }

    chargerInfos();
  }, [locale, router]);

  async function gererFinalisation(e: React.FormEvent) {
    e.preventDefault();
    if (!utilisateurId) return;

    setErreur(null);
    setEnCours(true);

    try {
      const supabase = creerClientNavigateur();

      // 1. Enregistrement du mot de passe pour permettre aussi la connexion par email
      const { error: erreurAuth } = await supabase.auth.updateUser({
        password: motDePasse,
      });

      if (erreurAuth) {
        setErreur(erreurAuth.message);
        setEnCours(false);
        return;
      }

      // 2. Mise à jour du profil avec le téléphone et les noms confirmés
      const { error: erreurProfil } = await supabase
        .from("profils")
        .update({
          prenom: prenom.trim(),
          nom: nom.trim(),
          telephone: telephone.trim(),
        })
        .eq("id", utilisateurId);

      if (erreurProfil) {
        setErreur("Impossible de mettre à jour votre profil : " + erreurProfil.message);
        setEnCours(false);
        return;
      }

      setEnCours(false);

      if (role === "proprietaire") {
        router.push(`/${locale}/proprietaire/tableau-de-bord`);
      } else if (role === "admin") {
        router.push(`/${locale}/admin/tableau-de-bord`);
      } else {
        router.push(`/${locale}/locataire/tableau-de-bord`);
      }
    } catch {
      setErreur("Erreur réseau. Veuillez réessayer.");
      setEnCours(false);
    }
  }

  if (chargement) {
    return (
      <div className="space-y-4 py-8 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-sable border-t-argile" />
        <p className="text-sm text-encre/60">Récupération de vos informations Google…</p>
      </div>
    );
  }

  return (
    <div className="animate-entree">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sable px-3 py-1 text-xs font-semibold text-argile">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Compte Google vérifié
      </div>

      <h1 className={playfair.className + " mt-3 text-3xl font-semibold tracking-tight text-encre"}>
        Finaliser votre profil
      </h1>
      <p className="mt-1.5 text-sm text-encre/65">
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
            className="absolute right-3 top-[38px] rounded-lg p-1.5 text-encre/50 transition-colors hover:bg-sable hover:text-argile"
            aria-label={afficherMotDePasse ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {afficherMotDePasse ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <p className="flex items-center gap-2 rounded-xl bg-sable/50 px-3 py-2 text-xs text-encre/70">
          <ShieldCheck className="h-4 w-4 shrink-0 text-argile" />
          Ce mot de passe vous permettra de vous reconnecter directement avec votre email.
        </p>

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
            {enCours ? "Enregistrement…" : "Terminer mon inscription"}
          </span>
        </button>
      </form>
    </div>
  );
}

