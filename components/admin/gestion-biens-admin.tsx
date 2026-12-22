"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Home,
  CheckCircle2,
  Wrench,
  KeyRound,
  X,
  AlertTriangle,
} from "lucide-react";
import { creerClientNavigateur } from "@/lib/supabase/client";
import {
  formaterPrix,
  obtenirStatutLogement,
  libelleStatutLogement,
} from "@/lib/utils";
import type { StatutLogement, TypeLogement } from "@/types";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export interface LogementAdminRow {
  id: string;
  proprietaire_id: string;
  titre: string;
  description: string;
  type: TypeLogement;
  ville: string;
  quartier: string;
  adresse: string | null;
  prix_mensuel: number;
  nombre_pieces: number;
  surface: number;
  disponible: boolean;
  statut?: StatutLogement | null;
  whatsapp: string | null;
  video_url: string | null;
  created_at: string;
  proprietaire?: { nom?: string; prenom?: string } | null;
}

const STYLES_STATUT: Record<StatutLogement, string> = {
  libre: "bg-emerald-50 text-emerald-700 border-emerald-200",
  occupe: "bg-purple-50 text-argile border-[#D8C7F0]",
  en_reparation: "bg-amber-50 text-amber-700 border-amber-200",
};

const FORMULAIRE_VIDE = {
  titre: "",
  description: "",
  type: "appartement" as TypeLogement,
  ville: "",
  quartier: "",
  prix_mensuel: "",
  nombre_pieces: "1",
  surface: "30",
  statut: "libre" as StatutLogement,
  whatsapp: "",
  video_url: "",
};

export default function GestionBiensAdmin({
  logementsInitiaux,
  adminId,
  afficherTitre = true,
}: {
  logementsInitiaux: LogementAdminRow[];
  adminId: string;
  afficherTitre?: boolean;
}) {
  const router = useRouter();
  const [logements, setLogements] = useState<LogementAdminRow[]>(logementsInitiaux);
  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState<"tous" | StatutLogement>("tous");
  const [enCoursId, setEnCoursId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "succes" | "erreur";
    texte: string;
  } | null>(null);

  // Modale ajout / modification
  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [bienEnEdition, setBienEnEdition] = useState<LogementAdminRow | null>(null);
  const [formulaire, setFormulaire] = useState(FORMULAIRE_VIDE);
  const [sauvegarde, setSauvegarde] = useState(false);

  // Modale de confirmation de suppression
  const [bienASupprimer, setBienASupprimer] = useState<LogementAdminRow | null>(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  function notifier(type: "succes" | "erreur", texte: string) {
    setNotification({ type, texte });
    setTimeout(() => setNotification(null), 4500);
  }

  const compteurs = useMemo(() => {
    let libres = 0;
    let occupes = 0;
    let enReparation = 0;

    logements.forEach((l) => {
      const s = obtenirStatutLogement(l);
      if (s === "libre") libres += 1;
      else if (s === "occupe") occupes += 1;
      else enReparation += 1;
    });

    return { total: logements.length, libres, occupes, enReparation };
  }, [logements]);

  const logementsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return logements.filter((l) => {
      const statut = obtenirStatutLogement(l);
      if (filtreStatut !== "tous" && statut !== filtreStatut) return false;
      if (!q) return true;
      const cible = `${l.titre} ${l.ville} ${l.quartier} ${l.type} ${l.proprietaire?.prenom ?? ""} ${l.proprietaire?.nom ?? ""}`.toLowerCase();
      return cible.includes(q);
    });
  }, [logements, recherche, filtreStatut]);

  function ouvrirAjout() {
    setBienEnEdition(null);
    setFormulaire(FORMULAIRE_VIDE);
    setModaleOuverte(true);
  }

  function ouvrirEdition(bien: LogementAdminRow) {
    setBienEnEdition(bien);
    setFormulaire({
      titre: bien.titre,
      description: bien.description ?? "",
      type: bien.type,
      ville: bien.ville,
      quartier: bien.quartier,
      prix_mensuel: String(bien.prix_mensuel),
      nombre_pieces: String(bien.nombre_pieces),
      surface: String(bien.surface),
      statut: obtenirStatutLogement(bien),
      whatsapp: bien.whatsapp ?? "",
      video_url: bien.video_url ?? "",
    });
    setModaleOuverte(true);
  }

  async function changerStatut(bien: LogementAdminRow, nouveauStatut: StatutLogement) {
    setEnCoursId(bien.id);
    const supabase = creerClientNavigateur();
    const estDisponible = nouveauStatut === "libre";

    const { error } = await supabase
      .from("logements")
      .update({ statut: nouveauStatut, disponible: estDisponible })
      .eq("id", bien.id);

    setEnCoursId(null);

    if (error) {
      notifier(
        "erreur",
        error.message.includes("column")
          ? "Exécutez d'abord le fichier supabase/seed.sql dans Supabase pour activer la colonne statut."
          : "Impossible de changer le statut : " + error.message
      );
      return;
    }

    setLogements((prev) =>
      prev.map((l) =>
        l.id === bien.id
          ? { ...l, statut: nouveauStatut, disponible: estDisponible }
          : l
      )
    );
    notifier("succes", `« ${bien.titre} » est maintenant marqué : ${libelleStatutLogement(nouveauStatut)}.`);
    router.refresh();
  }

  async function enregistrerBien(e: React.FormEvent) {
    e.preventDefault();
    setSauvegarde(true);
    const supabase = creerClientNavigateur();

    const payload = {
      titre: formulaire.titre.trim(),
      description: formulaire.description.trim(),
      type: formulaire.type,
      ville: formulaire.ville.trim(),
      quartier: formulaire.quartier.trim(),
      prix_mensuel: Number(formulaire.prix_mensuel),
      nombre_pieces: Number(formulaire.nombre_pieces),
      surface: Number(formulaire.surface),
      statut: formulaire.statut,
      disponible: formulaire.statut === "libre",
      whatsapp: formulaire.whatsapp.trim() || null,
      video_url: formulaire.video_url.trim() || null,
    };

    if (bienEnEdition) {
      const { data, error } = await supabase
        .from("logements")
        .update(payload)
        .eq("id", bienEnEdition.id)
        .select("*, proprietaire:profils(nom, prenom)")
        .single();

      setSauvegarde(false);

      if (error || !data) {
        notifier("erreur", error?.message ?? "Erreur lors de la modification.");
        return;
      }

      setLogements((prev) =>
        prev.map((l) => (l.id === bienEnEdition.id ? (data as LogementAdminRow) : l))
      );
      setModaleOuverte(false);
      notifier("succes", "Le logement a bien été modifié.");
      router.refresh();
    } else {
      const { data, error } = await supabase
        .from("logements")
        .insert({ ...payload, proprietaire_id: adminId })
        .select("*, proprietaire:profils(nom, prenom)")
        .single();

      setSauvegarde(false);

      if (error || !data) {
        notifier("erreur", error?.message ?? "Erreur lors de l'ajout.");
        return;
      }

      setLogements((prev) => [data as LogementAdminRow, ...prev]);
      setModaleOuverte(false);
      notifier("succes", "Le nouveau logement a bien été ajouté.");
      router.refresh();
    }
  }

  async function confirmerSuppression() {
    if (!bienASupprimer) return;
    setSuppressionEnCours(true);
    const supabase = creerClientNavigateur();

    const { error } = await supabase
      .from("logements")
      .delete()
      .eq("id", bienASupprimer.id);

    setSuppressionEnCours(false);

    if (error) {
      notifier("erreur", "Suppression impossible : " + error.message);
      return;
    }

    setLogements((prev) => prev.filter((l) => l.id !== bienASupprimer.id));
    notifier("succes", `Le logement « ${bienASupprimer.titre} » a été supprimé.`);
    setBienASupprimer(null);
    router.refresh();
  }

  return (
    <div className={jakarta.className + " space-y-6"}>
      {afficherTitre && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-encre">
              Gestion des logements
            </h2>
            <p className="mt-0.5 text-sm text-encre/65">
              Suivez l&apos;état d&apos;occupation et gérez les biens (ajout, modification, suppression).
            </p>
          </div>
          <button
            type="button"
            onClick={ouvrirAjout}
            className="inline-flex items-center gap-2 rounded-full bg-argile-clair px-5 py-2.5 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce hover:shadow-md active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Ajouter un logement
          </button>
        </div>
      )}

      {notification && (
        <div
          className={
            "animate-entree rounded-2xl border px-4 py-3 text-sm font-medium " +
            (notification.type === "succes"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700")
          }
        >
          {notification.texte}
        </div>
      )}

      {/* Résumé rapide par statut */}
      <div className="grid gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setFiltreStatut("tous")}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            filtreStatut === "tous"
              ? "border-argile bg-sable/60 shadow-sm"
              : "border-ligne bg-fond hover:border-argile/40"
          }`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sable text-argile">
            <Home className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-bold text-encre">{compteurs.total}</p>
            <p className="text-xs font-medium text-encre/60">Tous les biens</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFiltreStatut("libre")}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            filtreStatut === "libre"
              ? "border-emerald-400 bg-emerald-50 shadow-sm"
              : "border-ligne bg-fond hover:border-emerald-300"
          }`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-bold text-encre">{compteurs.libres}</p>
            <p className="text-xs font-medium text-encre/60">Libres</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFiltreStatut("occupe")}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            filtreStatut === "occupe"
              ? "border-argile bg-purple-50 shadow-sm"
              : "border-ligne bg-fond hover:border-argile/40"
          }`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-argile">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-bold text-encre">{compteurs.occupes}</p>
            <p className="text-xs font-medium text-encre/60">Occupés</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFiltreStatut("en_reparation")}
          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            filtreStatut === "en_reparation"
              ? "border-amber-400 bg-amber-50 shadow-sm"
              : "border-ligne bg-fond hover:border-amber-300"
          }`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Wrench className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-bold text-encre">{compteurs.enReparation}</p>
            <p className="text-xs font-medium text-encre/60">En réparation</p>
          </div>
        </button>
      </div>

      {/* Barre de recherche + bouton Ajouter (si titre masqué) */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-ligne bg-fond px-4 py-2.5 focus-within:border-argile">
          <Search className="h-4 w-4 text-encre/45" />
          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par titre, ville, quartier ou propriétaire..."
            className="w-full bg-transparent text-sm text-encre outline-none placeholder:text-encre/45"
          />
        </div>
        {!afficherTitre && (
          <button
            type="button"
            onClick={ouvrirAjout}
            className="inline-flex items-center gap-2 rounded-full bg-argile-clair px-5 py-2.5 text-sm font-semibold text-fond shadow-sm transition-all duration-300 hover:bg-argile-fonce"
          >
            <Plus className="h-4 w-4" />
            Ajouter un logement
          </button>
        )}
      </div>

      {/* Tableau des biens */}
      <div className="overflow-x-auto rounded-3xl border border-[#E5D9F5] bg-fond shadow-[0_8px_28px_rgba(30,27,46,0.04)]">
        <table className="w-full min-w-[780px] text-sm">
          <thead className="border-b border-ligne bg-sable/50 text-left text-xs font-semibold uppercase tracking-wider text-encre/60">
            <tr>
              <th className="px-5 py-3.5">Logement</th>
              <th className="px-4 py-3.5">Propriétaire</th>
              <th className="px-4 py-3.5">Loyer / mois</th>
              <th className="px-4 py-3.5">Statut (modifier)</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {logementsFiltres.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-sm text-encre/55">
                  Aucun logement trouvé pour ces critères.
                </td>
              </tr>
            ) : (
              logementsFiltres.map((bien) => {
                const statutActuel = obtenirStatutLogement(bien);
                return (
                  <tr
                    key={bien.id}
                    className="border-t border-ligne/70 transition-colors hover:bg-sable/20"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-encre">{bien.titre}</p>
                      <p className="text-xs text-encre/60">
                        {bien.ville}, {bien.quartier} ·{" "}
                        <span className="capitalize">{bien.type}</span> ·{" "}
                        {bien.nombre_pieces} p. · {bien.surface} m²
                      </p>
                    </td>
                    <td className="px-4 py-4 text-encre/80">
                      {bien.proprietaire
                        ? `${bien.proprietaire.prenom ?? ""} ${bien.proprietaire.nom ?? ""}`.trim() || "Admin"
                        : "—"}
                    </td>
                    <td className="px-4 py-4 font-semibold text-argile">
                      {formaterPrix(bien.prix_mensuel)}
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={statutActuel}
                        disabled={enCoursId === bien.id}
                        onChange={(e) =>
                          changerStatut(bien, e.target.value as StatutLogement)
                        }
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold outline-none transition-colors ${STYLES_STATUT[statutActuel]} disabled:opacity-50`}
                      >
                        <option value="libre">Libre</option>
                        <option value="occupe">Occupé</option>
                        <option value="en_reparation">En réparation</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => ouvrirEdition(bien)}
                          className="rounded-xl border border-ligne bg-fond p-2 text-encre/75 transition-colors hover:border-argile hover:bg-sable hover:text-argile"
                          title="Modifier"
                          aria-label={`Modifier ${bien.titre}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBienASupprimer(bien)}
                          className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 transition-colors hover:bg-red-600 hover:text-white"
                          title="Supprimer"
                          aria-label={`Supprimer ${bien.titre}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modale Ajout / Modification */}
      {modaleOuverte && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-encre/50 p-4 backdrop-blur-sm"
          onClick={() => setModaleOuverte(false)}
        >
          <div
            className="animate-modale max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E5D9F5] bg-fond p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between border-b border-ligne pb-4">
              <h3 className="text-xl font-bold text-encre">
                {bienEnEdition ? "Modifier le logement" : "Ajouter un logement"}
              </h3>
              <button
                type="button"
                onClick={() => setModaleOuverte(false)}
                className="rounded-full p-2 text-encre/60 hover:bg-red-50 hover:text-red-600"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={enregistrerBien} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                  Titre
                </label>
                <input
                  type="text"
                  required
                  value={formulaire.titre}
                  onChange={(e) => setFormulaire({ ...formulaire, titre: e.target.value })}
                  className="w-full rounded-xl border border-ligne px-4 py-2.5 text-sm outline-none focus:border-argile"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={formulaire.description}
                  onChange={(e) =>
                    setFormulaire({ ...formulaire, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-ligne px-4 py-2.5 text-sm outline-none focus:border-argile"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                    Type
                  </label>
                  <select
                    value={formulaire.type}
                    onChange={(e) =>
                      setFormulaire({ ...formulaire, type: e.target.value as TypeLogement })
                    }
                    className="w-full rounded-xl border border-ligne bg-fond px-4 py-2.5 text-sm outline-none focus:border-argile"
                  >
                    <option value="appartement">Appartement</option>
                    <option value="studio">Studio</option>
                    <option value="maison">Maison</option>
                    <option value="villa">Villa</option>
                    <option value="chambre">Chambre</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                    Statut
                  </label>
                  <select
                    value={formulaire.statut}
                    onChange={(e) =>
                      setFormulaire({
                        ...formulaire,
                        statut: e.target.value as StatutLogement,
                      })
                    }
                    className="w-full rounded-xl border border-ligne bg-fond px-4 py-2.5 text-sm outline-none focus:border-argile"
                  >
                    <option value="libre">Libre</option>
                    <option value="occupe">Occupé</option>
                    <option value="en_reparation">En réparation</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                    Ville
                  </label>
                  <input
                    type="text"
                    required
                    value={formulaire.ville}
                    onChange={(e) => setFormulaire({ ...formulaire, ville: e.target.value })}
                    className="w-full rounded-xl border border-ligne px-4 py-2.5 text-sm outline-none focus:border-argile"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                    Quartier
                  </label>
                  <input
                    type="text"
                    required
                    value={formulaire.quartier}
                    onChange={(e) =>
                      setFormulaire({ ...formulaire, quartier: e.target.value })
                    }
                    className="w-full rounded-xl border border-ligne px-4 py-2.5 text-sm outline-none focus:border-argile"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                    Prix mensuel (FCFA)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formulaire.prix_mensuel}
                    onChange={(e) =>
                      setFormulaire({ ...formulaire, prix_mensuel: e.target.value })
                    }
                    className="w-full rounded-xl border border-ligne px-4 py-2.5 text-sm outline-none focus:border-argile"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                      Pièces
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={formulaire.nombre_pieces}
                      onChange={(e) =>
                        setFormulaire({ ...formulaire, nombre_pieces: e.target.value })
                      }
                      className="w-full rounded-xl border border-ligne px-3 py-2.5 text-sm outline-none focus:border-argile"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-encre/70">
                      Surface (m²)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={formulaire.surface}
                      onChange={(e) =>
                        setFormulaire({ ...formulaire, surface: e.target.value })
                      }
                      className="w-full rounded-xl border border-ligne px-3 py-2.5 text-sm outline-none focus:border-argile"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModaleOuverte(false)}
                  className="rounded-full border border-ligne px-5 py-2.5 text-sm font-medium text-encre/75 hover:bg-sable"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={sauvegarde}
                  className="rounded-full bg-argile-clair px-6 py-2.5 text-sm font-semibold text-fond shadow-sm transition-colors duration-300 hover:bg-argile-fonce disabled:opacity-50"
                >
                  {sauvegarde
                    ? "Enregistrement…"
                    : bienEnEdition
                      ? "Enregistrer les modifications"
                      : "Ajouter ce logement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale Confirmation de suppression */}
      {bienASupprimer && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-encre/50 p-4 backdrop-blur-sm"
          onClick={() => setBienASupprimer(null)}
        >
          <div
            className="animate-modale w-full max-w-md rounded-3xl border border-red-200 bg-fond p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-encre">
              Supprimer ce logement ?
            </h3>
            <p className="mt-1.5 text-sm text-encre/70">
              Voulez-vous vraiment supprimer définitivement{" "}
              <strong>« {bienASupprimer.titre} »</strong> ? Cette action est irréversible.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setBienASupprimer(null)}
                className="rounded-full border border-ligne px-5 py-2 text-sm font-medium text-encre/75 hover:bg-sable"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={suppressionEnCours}
                onClick={confirmerSuppression}
                className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {suppressionEnCours ? "Suppression…" : "Oui, supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

