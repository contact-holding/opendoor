export function formaterPrix(montant: number): string {
  return new Intl.NumberFormat("fr-FR").format(montant) + " FCFA";
}

export function formaterDate(date: string | Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function tronquerTexte(texte: string, longueur: number): string {
  return texte.length > longueur ? texte.slice(0, longueur) + "…" : texte;
}

/**
 * Retourne l'URL du tableau de bord correspondant au rôle de l'utilisateur.
 */
export function cheminTableauDeBord(role: string | undefined, locale = "fr"): string {
  if (role === "proprietaire") return `/${locale}/proprietaire/tableau-de-bord`;
  if (role === "admin") return `/${locale}/admin/tableau-de-bord`;
  return `/${locale}/locataire/tableau-de-bord`;
}

/**
 * Retourne l'URL de la page de profil correspondant au rôle de l'utilisateur.
 */
export function cheminProfil(role: string | undefined, locale = "fr"): string {
  if (role === "proprietaire") return `/${locale}/proprietaire/profil`;
  if (role === "admin") return `/${locale}/admin/profil`;
  return `/${locale}/locataire/profil`;
}

/**
 * Libellé lisible en français pour un rôle technique.
 */
export function libelleRole(role: string | undefined): string {
  if (role === "proprietaire") return "Publieur";
  if (role === "admin") return "Administrateur";
  return "Locataire";
}