import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cheminTableauDeBord } from "@/lib/utils";

const languesSupportees = ["fr", "en"];
const langueParDefaut = "fr";

const reglesParEspace: { prefixe: string; rolesAutorises: string[] }[] = [
  { prefixe: "/proprietaire", rolesAutorises: ["proprietaire"] },
  { prefixe: "/admin", rolesAutorises: ["admin"] },
];

function redirigerAvecCookies(urlCible: URL, reponseSource: NextResponse) {
  const redirection = NextResponse.redirect(urlCible);
  reponseSource.cookies.getAll().forEach((cookie) => {
    redirection.cookies.set(cookie.name, cookie.value);
  });
  return redirection;
}

export async function middleware(requete: NextRequest) {
  const chemin = requete.nextUrl.pathname;

  const langueDejaPresente = languesSupportees.some(
    (langue) => chemin.startsWith("/" + langue + "/") || chemin === "/" + langue
  );

  if (!langueDejaPresente) {
    const nouvelleUrl = new URL(
      "/" + langueParDefaut + chemin + requete.nextUrl.search,
      requete.url
    );
    return NextResponse.redirect(nouvelleUrl);
  }

  const langueActive = chemin.split("/")[1] || langueParDefaut;
  const cheminSansLangue = "/" + chemin.split("/").slice(2).join("/");

  let reponse = NextResponse.next({ request: requete });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return requete.cookies.getAll();
        },
        setAll(cookiesAEnregistrer) {
          cookiesAEnregistrer.forEach(({ name, value }) =>
            requete.cookies.set(name, value)
          );
          reponse = NextResponse.next({ request: requete });
          cookiesAEnregistrer.forEach(({ name, value, options }) =>
            reponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const regleEspace = reglesParEspace.find((regle) =>
    cheminSansLangue.startsWith(regle.prefixe)
  );

  // L'espace chercheur de logement (/locataire) a été retiré : redirection vers l'accueil
  if (cheminSansLangue.startsWith("/locataire")) {
    return redirigerAvecCookies(new URL(`/${langueActive}`, requete.url), reponse);
  }

  // 1. Espace privé sans connexion -> redirection vers la page de connexion
  if (regleEspace && !user) {
    const urlConnexion = new URL(`/${langueActive}/connexion`, requete.url);
    return redirigerAvecCookies(urlConnexion, reponse);
  }

  // 2. Utilisateur connecté : contrôle du rôle pour les espaces privés et pages connexion/inscription
  const estPageConnexionOuInscription =
    cheminSansLangue === "/connexion" || cheminSansLangue === "/inscription";

  if (user && (regleEspace || estPageConnexionOuInscription)) {
    const { data: profil } = await supabase
      .from("profils")
      .select("role")
      .eq("id", user.id)
      .single();

    const roleUtilisateur = profil?.role ?? "proprietaire";

    // Si l'utilisateur est déjà connecté et va sur /connexion ou /inscription -> vers son tableau de bord
    if (estPageConnexionOuInscription) {
      const urlEspace = new URL(
        cheminTableauDeBord(roleUtilisateur, langueActive),
        requete.url
      );
      return redirigerAvecCookies(urlEspace, reponse);
    }

    // Si l'utilisateur tente d'accéder à un espace réservé à un autre rôle -> redirection vers le sien
    if (regleEspace && !regleEspace.rolesAutorises.includes(roleUtilisateur)) {
      const urlEspaceAutorise = new URL(
        cheminTableauDeBord(roleUtilisateur, langueActive),
        requete.url
      );
      return redirigerAvecCookies(urlEspaceAutorise, reponse);
    }
  }

  return reponse;
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|images|.*\\..*).*)"],
};
