import { NextRequest, NextResponse } from "next/server";
import { creerClientServeur } from "@/lib/supabase/serveur";

/**
 * Extrait proprement le prénom, le nom et l'avatar depuis les métadonnées Google OAuth
 * côté backend Next.js afin d'éviter tout traitement lourd dans PostgreSQL.
 */
function extraireInfosGoogle(meta: Record<string, unknown>) {
  const fullName = String(meta.full_name ?? meta.name ?? "").trim();
  const mots = fullName ? fullName.split(/\s+/) : [];

  const prenom = String(meta.given_name ?? meta.prenom ?? mots[0] ?? "").trim();
  const nom = String(
    meta.family_name ??
      meta.nom ??
      (mots.length > 1 ? mots.slice(1).join(" ") : "")
  ).trim();
  const avatarUrl = String(meta.avatar_url ?? meta.picture ?? "").trim() || null;

  return { prenom, nom, avatarUrl };
}

export async function GET(requete: NextRequest) {
  const url = requete.nextUrl;
  const code = url.searchParams.get("code");
  const locale = url.searchParams.get("locale") === "en" ? "en" : "fr";
  const roleParam = url.searchParams.get("role");
  const nextParam = url.searchParams.get("next");
  const origine = url.origin;

  if (!code) {
    return NextResponse.redirect(`${origine}/${locale}/connexion?erreur=oauth`);
  }

  const supabase = await creerClientServeur();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origine}/${locale}/connexion?erreur=oauth`);
  }

  // Redirection sécurisée pour la réinitialisation de mot de passe
  if (nextParam === `/${locale}/reinitialiser-mot-de-passe`) {
    return NextResponse.redirect(`${origine}${nextParam}`);
  }

  const utilisateur = data.user;
  const infosGoogle = extraireInfosGoogle(
    (utilisateur.user_metadata ?? {}) as Record<string, unknown>
  );

  // Lecture du profil créé automatiquement par le déclencheur SQL
  const { data: profil } = await supabase
    .from("profils")
    .select("role, nom, prenom, telephone, avatar_url")
    .eq("id", utilisateur.id)
    .single();

  // Préparation des champs manquants côté backend
  const misesAJour: Record<string, string> = {};
  if (!profil?.prenom && infosGoogle.prenom) {
    misesAJour.prenom = infosGoogle.prenom;
  }
  if (!profil?.nom && infosGoogle.nom) {
    misesAJour.nom = infosGoogle.nom;
  }
  if (!profil?.avatar_url && infosGoogle.avatarUrl) {
    misesAJour.avatar_url = infosGoogle.avatarUrl;
  }

  // Seuls 'locataire' et 'proprietaire' peuvent être attribués lors de l'inscription Google
  const roleValide =
    roleParam === "locataire" || roleParam === "proprietaire" ? roleParam : null;
  if (roleValide && profil?.role !== "admin" && profil?.role !== roleValide) {
    misesAJour.role = roleValide;
  }

  if (Object.keys(misesAJour).length > 0) {
    await supabase.from("profils").update(misesAJour).eq("id", utilisateur.id);
  }

  const roleFinal = misesAJour.role ?? profil?.role ?? "locataire";

  // Si le numéro de téléphone manque encore, on redirige vers la finalisation du profil
  if (!profil?.telephone) {
    return NextResponse.redirect(`${origine}/${locale}/finaliser-inscription`);
  }

  if (roleFinal === "proprietaire") {
    return NextResponse.redirect(`${origine}/${locale}/proprietaire/tableau-de-bord`);
  }
  if (roleFinal === "admin") {
    return NextResponse.redirect(`${origine}/${locale}/admin/tableau-de-bord`);
  }
  return NextResponse.redirect(`${origine}/${locale}/locataire/tableau-de-bord`);
}

