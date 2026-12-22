import { NextRequest, NextResponse } from "next/server";
import { creerClientServeur } from "@/lib/supabase/serveur";

/**
 * Extrait proprement le prénom, le nom et l'avatar depuis les métadonnées Google OAuth
 * côté backend Next.js.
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

export async function POST(requete: NextRequest) {
  const supabase = await creerClientServeur();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ erreur: "Non authentifié" }, { status: 401 });
  }

  let roleDemande: string | null = null;
  try {
    const corps = (await requete.json()) as { role?: string };
    roleDemande = corps?.role ?? null;
  } catch {
    // Corps optionnel
  }

  const infosGoogle = extraireInfosGoogle(
    (user.user_metadata ?? {}) as Record<string, unknown>
  );

  const { data: profil, error: erreurLecture } = await supabase
    .from("profils")
    .select("role, nom, prenom, telephone, avatar_url")
    .eq("id", user.id)
    .single();

  if (erreurLecture) {
    return NextResponse.json({ erreur: erreurLecture.message }, { status: 400 });
  }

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

  // Seuls les comptes publieurs ('proprietaire') sont créés via l'inscription publique
  const roleValide = roleDemande === "proprietaire" ? "proprietaire" : "proprietaire";

  if (profil?.role !== "admin" && profil?.role !== roleValide) {
    misesAJour.role = roleValide;
  }

  if (Object.keys(misesAJour).length > 0) {
    const { error: erreurMaj } = await supabase
      .from("profils")
      .update(misesAJour)
      .eq("id", user.id);

    if (erreurMaj) {
      return NextResponse.json({ erreur: erreurMaj.message }, { status: 400 });
    }
  }

  return NextResponse.json({
    profil: {
      role: misesAJour.role ?? profil?.role ?? "proprietaire",
      prenom: misesAJour.prenom ?? profil?.prenom ?? "",
      nom: misesAJour.nom ?? profil?.nom ?? "",
      telephone: profil?.telephone ?? "",
      email: user.email ?? "",
    },
  });
}

