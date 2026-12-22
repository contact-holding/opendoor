"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  UserCog,
  Save,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import ChampTexte from "@/components/ui/champ-texte";
import { creerClientNavigateur } from "@/lib/supabase/client";
import { libelleRole } from "@/lib/utils";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function PageProfilPartagee() {
  const params = useParams();
  const router = useRouter();
  const langue = params?.locale === "en" ? "en" : "fr";

  const [chargement, setChargement] = useState(true);
  const [utilisateurId, setUtilisateurId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("locataire");

  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [ville, setVille] = useState("");

  const [sauvegardeProfil, setSauvegardeProfil] = useState(false);
  const [messageProfil, setMessageProfil] = useState<string | null>(null);
  const [erreurProfil, setErreurProfil] = useState<string | null>(null);

  const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState("");
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [sauvegardeMdp, setSauvegardeMdp] = useState(false);
  const [messageMdp, setMessageMdp] = useState<string | null>(null);
  const [erreurMdp, setErreurMdp] = useState<string | null>(null);

  useEffect(() => {
    const supabase = creerClientNavigateur();

    async function chargerProfil() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace(`/${langue}/connexion`);
        return;
      }

      setUtilisateurId(user.id);
      setEmail(user.email ?? "");

      const { data: profil, error } = await supabase
        .from("profils")
        .select("role, prenom, nom, telephone, ville")
        .eq("id", user.id)
        .single();

      if (error) {
        setErreurProfil(
          "Impossible de lire votre profil : " + error.message
        );
      } else if (profil) {
        setRole(profil.role);
        setPrenom(profil.prenom ?? "");
        setNom(profil.nom ?? "");
        setTelephone(profil.telephone ?? "");
        setVille(profil.ville ?? "");
      }

      setChargement(false);
    }

    chargerProfil();
  }, [langue, router]);

  async function enregistrerProfil(e: React.FormEvent) {
    e.preventDefault();
    if (!utilisateurId) return;

    setErreurProfil(null);
    setMessageProfil(null);
    setSauvegardeProfil(true);

    try {
      const supabase = creerClientNavigateur();
      const { error } = await supabase
        .from("profils")
        .update({
          prenom: prenom.trim(),
          nom: nom.trim(),
          telephone: telephone.trim() || null,
          ville: ville.trim() || null,
        })
        .eq("id", utilisateurId);

      setSauvegardeProfil(false);

      if (error) {
        setErreurProfil(error.message);
        return;
      }

      setMessageProfil("Vos informations personnelles ont bien été mises à jour.");
      router.refresh();
    } catch {
      setErreurProfil("Impossible d'enregistrer pour le moment.");
      setSauvegardeProfil(false);
    }
  }

  async function changerMotDePasse(e: React.FormEvent) {
    e.preventDefault();
    setErreurMdp(null);
    setMessageMdp(null);

    if (nouveauMotDePasse !== confirmationMotDePasse) {
      setErreurMdp("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setSauvegardeMdp(true);

    try {
      const supabase = creerClientNavigateur();
      const { error } = await supabase.auth.updateUser({
        password: nouveauMotDePasse,
      });

      setSauvegardeMdp(false);

      if (error) {
        setErreurMdp(error.message);
        return;
      }

      setNouveauMotDePasse("");
      setConfirmationMotDePasse("");
      setMessageMdp("Votre mot de passe a été modifié avec succès.");
    } catch {
      setErreurMdp("Erreur lors de la mise à jour du mot de passe.");
      setSauvegardeMdp(false);
    }
  }

  async function gererDeconnexion() {
    const supabase = creerClientNavigateur();
    await supabase.auth.signOut();
    router.push(`/${langue}`);
    router.refresh();
  }

  if (chargement) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sable border-t-argile" />
      </div>
    );
  }

  const initiales =
    `${prenom?.[0] ?? ""}${nom?.[0] ?? ""}`.toUpperCase() || "OD";

  return (
    <div className={jakarta.className + " mx-auto max-w-3xl space-y-6 pb-10"}>
      {/* Carte d'en-tête nette et structurée */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E5D9F5] bg-fond p-6 shadow-[0_10px_30px_rgba(30,27,46,0.05)]">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-argile text-lg font-bold text-fond shadow-sm">
            {initiales}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sable px-2.5 py-0.5 text-xs font-semibold text-argile">
              <UserCog className="h-3.5 w-3.5" />
              {libelleRole(role)}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-encre">
              {`${prenom} ${nom}`.trim() || "Mon profil"}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-encre/70">
              <Mail className="h-3.5 w-3.5 text-argile" />
              {email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={gererDeconnexion}
          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 transition-all duration-200 hover:bg-red-600 hover:text-white active:scale-95"
        >
          <LogOut className="h-4 w-4" />
          Se déconnecter
        </button>
      </div>

      {/* Bloc 1 : Informations personnelles */}
      <form
        onSubmit={enregistrerProfil}
        className="space-y-5 rounded-3xl border border-[#E5D9F5] bg-fond p-6 shadow-[0_10px_30px_rgba(30,27,46,0.05)] sm:p-7"
      >
        <div className="border-b border-ligne pb-3">
          <h2 className="text-lg font-bold text-encre">
            Informations personnelles
          </h2>
          <p className="mt-0.5 text-sm text-encre/70">
            Mettez à jour vos coordonnées utilisées sur la plateforme.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="relative">
            <ChampTexte
              label="Téléphone"
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              placeholder="+237 6XX XX XX XX"
              className="pr-10"
            />
            <Phone className="pointer-events-none absolute right-3.5 top-[41px] h-4 w-4 text-argile/60" />
          </div>

          <div className="relative">
            <ChampTexte
              label="Ville"
              value={ville}
              onChange={(e) => setVille(e.target.value)}
              placeholder="Ex : Douala, Kribi, Yaoundé"
              className="pr-10"
            />
            <MapPin className="pointer-events-none absolute right-3.5 top-[41px] h-4 w-4 text-argile/60" />
          </div>
        </div>

        {erreurProfil && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {erreurProfil}
          </p>
        )}
        {messageProfil && (
          <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {messageProfil}
          </p>
        )}

        <button
          type="submit"
          disabled={sauvegardeProfil}
          className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-argile-clair px-6 py-3 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50 active:scale-[0.98]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-argile-fonce transition-transform duration-300 ease-out group-hover:translate-x-0"
          />
          <span className="relative z-10 inline-flex items-center gap-2">
            <Save className="h-4 w-4" />
            {sauvegardeProfil ? "Enregistrement…" : "Enregistrer mes informations"}
          </span>
        </button>
      </form>

      {/* Bloc 2 : Mot de passe */}
      <form
        onSubmit={changerMotDePasse}
        className="space-y-5 rounded-3xl border border-[#E5D9F5] bg-fond p-6 shadow-[0_10px_30px_rgba(30,27,46,0.05)] sm:p-7"
      >
        <div className="border-b border-ligne pb-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-encre">
            <Lock className="h-4 w-4 text-argile" />
            Sécurité et mot de passe
          </h2>
          <p className="mt-0.5 text-sm text-encre/70">
            Choisissez un mot de passe d&apos;au moins 6 caractères.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="relative">
            <ChampTexte
              label="Nouveau mot de passe"
              type={afficherMdp ? "text" : "password"}
              value={nouveauMotDePasse}
              onChange={(e) => setNouveauMotDePasse(e.target.value)}
              placeholder="Minimum 6 caractères"
              minLength={6}
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setAfficherMdp(!afficherMdp)}
              className="absolute right-3 top-[38px] rounded-lg p-1.5 text-encre/60 transition-colors hover:bg-sable hover:text-argile"
              aria-label={afficherMdp ? "Masquer" : "Afficher"}
            >
              {afficherMdp ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <ChampTexte
            label="Confirmer le mot de passe"
            type={afficherMdp ? "text" : "password"}
            value={confirmationMotDePasse}
            onChange={(e) => setConfirmationMotDePasse(e.target.value)}
            placeholder="Retapez le mot de passe"
            minLength={6}
            required
          />
        </div>

        {erreurMdp && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {erreurMdp}
          </p>
        )}
        {messageMdp && (
          <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {messageMdp}
          </p>
        )}

        <button
          type="submit"
          disabled={sauvegardeMdp}
          className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-argile-clair px-6 py-3 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50 active:scale-[0.98]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-argile-fonce transition-transform duration-300 ease-out group-hover:translate-x-0"
          />
          <span className="relative z-10 inline-flex items-center gap-2">
            <Lock className="h-4 w-4" />
            {sauvegardeMdp ? "Mise à jour…" : "Mettre à jour le mot de passe"}
          </span>
        </button>
      </form>
    </div>
  );
}
