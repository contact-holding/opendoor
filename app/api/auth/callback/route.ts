import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";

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
  const tokenHash = url.searchParams.get("token_hash");
  const typeOtp = url.searchParams.get("type") as EmailOtpType | null;
  const erreurOAuth =
    url.searchParams.get("error_description") || url.searchParams.get("error");
  const locale = url.searchParams.get("locale") === "en" ? "en" : "fr";
  const roleParam = url.searchParams.get("role");
  const nextParam = url.searchParams.get("next");
  const origine = url.origin;

  const estReinitialisation =
    nextParam === `/${locale}/reinitialiser-mot-de-passe` ||
    typeOtp === "recovery";

  if (erreurOAuth) {
    const cible = estReinitialisation
      ? `${origine}/${locale}/mot-de-passe-oublie?erreur=lien_invalide`
      : `${origine}/${locale}/connexion?erreur=oauth&detail=${encodeURIComponent(erreurOAuth)}`;
    return NextResponse.redirect(cible);
  }

  // Préparation de la réponse avec transmission directe des cookies de session Supabase
  const cookiesACopier: {
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }[] = [];

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return requete.cookies.getAll();
        },
        setAll(cookiesAEnregistrer) {
          cookiesAEnregistrer.forEach((c) => cookiesACopier.push(c));
        },
      },
    }
  );

  const redirigerAvecCookies = (destination: string) => {
    const reponse = NextResponse.redirect(destination);
    cookiesACopier.forEach(({ name, value, options }) => {
      reponse.cookies.set(name, value, options);
    });
    return reponse;
  };

  let utilisateur = null;
  let detailErreur = "";

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      utilisateur = data.user;
    } else if (error) {
      detailErreur = error.message;
    }
  } else if (tokenHash && typeOtp) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeOtp,
    });
    if (!error && data.user) {
      utilisateur = data.user;
    } else if (error) {
      detailErreur = error.message;
    }
  } else {
    detailErreur = "Code d'autorisation manquant dans le retour OAuth.";
  }

  if (!utilisateur) {
    if (estReinitialisation) {
      return NextResponse.redirect(
        `${origine}/${locale}/mot-de-passe-oublie?erreur=lien_invalide`
      );
    }
    return NextResponse.redirect(
      `${origine}/${locale}/connexion?erreur=oauth&detail=${encodeURIComponent(detailErreur)}`
    );
  }

  if (estReinitialisation) {
    return redirigerAvecCookies(`${origine}/${locale}/reinitialiser-mot-de-passe`);
  }

  const infosGoogle = extraireInfosGoogle(
    (utilisateur.user_metadata ?? {}) as Record<string, unknown>
  );

  const { data: profil } = await supabase
    .from("profils")
    .select("role, nom, prenom, telephone, avatar_url")
    .eq("id", utilisateur.id)
    .single();

  const misesAJour: Record<string, string> = {};
  if (!profil?.prenom && infosGoogle.prenom) misesAJour.prenom = infosGoogle.prenom;
  if (!profil?.nom && infosGoogle.nom) misesAJour.nom = infosGoogle.nom;
  if (!profil?.avatar_url && infosGoogle.avatarUrl) misesAJour.avatar_url = infosGoogle.avatarUrl;

  const roleValide =
    roleParam === "locataire" || roleParam === "proprietaire" ? roleParam : null;
  if (roleValide && profil?.role !== "admin" && profil?.role !== roleValide) {
    misesAJour.role = roleValide;
  }

  if (Object.keys(misesAJour).length > 0) {
    await supabase.from("profils").update(misesAJour).eq("id", utilisateur.id);
  }

  const roleFinal = misesAJour.role ?? profil?.role ?? "locataire";

  if (!profil?.telephone) {
    return redirigerAvecCookies(`${origine}/${locale}/finaliser-inscription`);
  }

  if (roleFinal === "proprietaire") {
    return redirigerAvecCookies(`${origine}/${locale}/proprietaire/tableau-de-bord`);
  }
  if (roleFinal === "admin") {
    return redirigerAvecCookies(`${origine}/${locale}/admin/tableau-de-bord`);
  }
  return redirigerAvecCookies(`${origine}/${locale}/locataire/tableau-de-bord`);
}
