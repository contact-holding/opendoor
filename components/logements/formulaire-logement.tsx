"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import ChampTexte from "@/components/ui/champ-texte";
import Select from "@/components/ui/select";
import Bouton from "@/components/ui/bouton";
import { creerClientNavigateur } from "@/lib/supabase/client";
import { geocoderAdresse } from "@/lib/geocodage";
import type { ModeLocation, TypeLogement } from "@/types";
import { UploadCloud, X } from "lucide-react";
import Image from "next/image";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const typesLogement = [
  { valeur: "appartement", label: "Appartement" },
  { valeur: "studio", label: "Studio" },
  { valeur: "maison", label: "Maison" },
  { valeur: "villa", label: "Villa" },
  { valeur: "chambre", label: "Chambre" },
];

const modesLocation: { valeur: ModeLocation; label: string }[] = [
  { valeur: "habitation", label: "Habitation (loyer par mois)" },
  { valeur: "meuble", label: "Meublé (tarif par jour)" },
];

const optionsPieces = [
  { valeur: "general", label: "Générale" },
  { valeur: "salon", label: "Salon" },
  { valeur: "chambre", label: "Chambre" },
  { valeur: "cuisine", label: "Cuisine" },
  { valeur: "salle_de_bain", label: "Salle de bain" },
  { valeur: "exterieur", label: "Extérieur" },
];

interface PhotoAvecPiece {
  fichier: File;
  piece: string;
}

export default function FormulaireLogement() {
  const router = useRouter();
  const params = useParams();
  const langue = params?.locale === "en" ? "en" : "fr";

  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoAvecPiece[]>([]);

  const [champs, setChamps] = useState({
    type: "appartement" as TypeLogement,
    mode_location: "habitation" as ModeLocation,
    description: "",
    ville: "",
    quartier: "",
    prix: "",
    nombre_pieces: "",
    whatsapp: "",
  });

  const estMeuble = champs.mode_location === "meuble";

  function gererChangement(nom: string, valeur: string) {
    setChamps((precedent) => ({ ...precedent, [nom]: valeur }));
  }

  function gererAjoutPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;
    const nouvelles = Array.from(e.target.files).map((fichier) => ({
      fichier,
      piece: "general",
    }));
    setPhotos((precedent) => [...precedent, ...nouvelles]);
  }

  function changerPiece(index: number, piece: string) {
    setPhotos((precedent) =>
      precedent.map((p, i) => (i === index ? { ...p, piece } : p))
    );
  }

  function retirerPhoto(index: number) {
    setPhotos((precedent) => precedent.filter((_, i) => i !== index));
  }

  async function gererEnvoi(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setEnregistrement(true);

    try {
      const supabase = creerClientNavigateur();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setErreur("Vous devez être connecté pour proposer un bien.");
        setEnregistrement(false);
        return;
      }

      const coordonnees = await geocoderAdresse(champs.quartier, champs.ville);
      const labelType =
        typesLogement.find((t) => t.valeur === champs.type)?.label ?? "Logement";
      const titreGenere = `${labelType} ${estMeuble ? "meublé" : ""} - ${champs.quartier.trim()}, ${champs.ville.trim()}`
        .replace(/\s+/g, " ")
        .trim();

      const payloadBase = {
        proprietaire_id: user.id,
        titre: titreGenere,
        description: champs.description.trim(),
        type: champs.type,
        ville: champs.ville.trim(),
        quartier: champs.quartier.trim(),
        prix_mensuel: Number(champs.prix),
        nombre_pieces: Number(champs.nombre_pieces),
        surface: 1,
        disponible: true,
        statut: "libre",
        mode_location: champs.mode_location,
        latitude: coordonnees?.latitude ?? null,
        longitude: coordonnees?.longitude ?? null,
        whatsapp: champs.whatsapp.trim() || null,
      };

      let { data: logement, error: erreurLogement } = await supabase
        .from("logements")
        .insert(payloadBase)
        .select()
        .single();

      // Repli automatique si la colonne mode_location n'a pas encore été ajoutée en BD
      if (erreurLogement && erreurLogement.message.includes("mode_location")) {
        const { mode_location: _ignore, ...payloadSansMode } = payloadBase;
        const essai = await supabase
          .from("logements")
          .insert({
            ...payloadSansMode,
            description: `[${estMeuble ? "Meublé - tarif/jour" : "Habitation - loyer/mois"}] ${payloadBase.description}`,
          })
          .select()
          .single();
        logement = essai.data;
        erreurLogement = essai.error;
      }

      if (erreurLogement || !logement) {
        setErreur(
          erreurLogement?.message ??
          "Une erreur est survenue lors de l'enregistrement du logement."
        );
        setEnregistrement(false);
        return;
      }

      // Envoi des photos uniquement si le propriétaire en a ajouté (optionnel)
      for (let i = 0; i < photos.length; i++) {
        const { fichier, piece } = photos[i];
        const extension = fichier.name.split(".").pop() || "jpg";
        const cheminFichier =
          logement.id + "/photo-" + (i + 1) + "-" + Date.now() + "." + extension;

        const { error: erreurUpload } = await supabase.storage
          .from("photos-logements")
          .upload(cheminFichier, fichier);

        if (!erreurUpload) {
          const { data: urlPublique } = supabase.storage
            .from("photos-logements")
            .getPublicUrl(cheminFichier);

          await supabase.from("photos_logements").insert({
            logement_id: logement.id,
            url: urlPublique.publicUrl,
            ordre: i,
            piece,
          });
        }
      }

      setEnregistrement(false);
      router.push(`/${langue}/proprietaire/tableau-de-bord`);
      router.refresh();
    } catch {
      setErreur("Impossible de contacter le serveur. Vérifiez votre connexion.");
      setEnregistrement(false);
    }
  }

  return (
    <form
      onSubmit={gererEnvoi}
      className={
        jakarta.className +
        " space-y-6 rounded-3xl border border-[#E5D9F5] bg-fond p-6 shadow-[0_12px_32px_rgba(30,27,46,0.05)] sm:p-8"
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Type de bien"
          value={champs.type}
          onChange={(e) => gererChangement("type", e.target.value)}
          options={typesLogement}
        />
        <Select
          label="Usage du logement"
          value={champs.mode_location}
          onChange={(e) => gererChangement("mode_location", e.target.value)}
          options={modesLocation}
        />
        <ChampTexte
          label="Ville"
          value={champs.ville}
          onChange={(e) => gererChangement("ville", e.target.value)}
          placeholder="Douala, Kribi, Edéa…"
          required
        />
        <ChampTexte
          label="Quartier"
          value={champs.quartier}
          onChange={(e) => gererChangement("quartier", e.target.value)}
          placeholder="Ex : Bonapriso, Akwa…"
          required
        />
        <ChampTexte
          label={estMeuble ? "Prix par jour (FCFA / jour)" : "Prix par mois (FCFA / mois)"}
          type="number"
          min={1}
          value={champs.prix}
          onChange={(e) => gererChangement("prix", e.target.value)}
          placeholder={estMeuble ? "Ex : 25000" : "Ex : 120000"}
          required
        />
        <ChampTexte
          label="Nombre de pièces"
          type="number"
          min={1}
          value={champs.nombre_pieces}
          onChange={(e) => gererChangement("nombre_pieces", e.target.value)}
          required
        />
      </div>

      <ChampTexte
        label="Numéro WhatsApp (optionnel, ex : 237672307453)"
        value={champs.whatsapp}
        onChange={(e) => gererChangement("whatsapp", e.target.value)}
      />

      <div>
        <label className="mb-2 block text-sm font-semibold text-encre">
          Description
        </label>
        <textarea
          value={champs.description}
          onChange={(e) => gererChangement("description", e.target.value)}
          rows={4}
          placeholder="Décrivez le logement, le quartier, les accès et les avantages..."
          required
          className="w-full rounded-xl border border-ligne bg-fond px-4 py-3 text-sm outline-none transition-all placeholder:text-encre/40 focus:border-argile focus:ring-4 focus:ring-argile/10"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-encre">
          Photos du logement <span className="font-normal text-encre/50">(optionnel)</span>
        </label>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-[#D8C7F0] bg-sable/20 py-8 text-sm font-medium text-encre/60 transition-colors hover:border-argile hover:bg-sable/40 hover:text-argile">
          <UploadCloud className="h-6 w-6" />
          Cliquez pour ajouter des photos (facultatif)
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={gererAjoutPhotos}
          />
        </label>

        {photos.length > 0 && (
          <div className="mt-4 space-y-3">
            {photos.map((photo, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border border-ligne p-2.5"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={URL.createObjectURL(photo.fichier)}
                    alt=""
                    fill
                    className="object-cover"
                  />
                </div>

                <select
                  value={photo.piece}
                  onChange={(e) => changerPiece(index, e.target.value)}
                  className="flex-1 rounded-lg border border-ligne px-3 py-2 text-sm outline-none focus:border-argile"
                >
                  {optionsPieces.map((option) => (
                    <option key={option.valeur} value={option.valeur}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => retirerPhoto(index)}
                  className="shrink-0 rounded-full bg-red-50 p-2 text-red-600 transition-colors hover:bg-red-100"
                  aria-label="Retirer cette photo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {erreur && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {erreur}
        </p>
      )}

      <Bouton
        variante="principal"
        type="submit"
        disabled={enregistrement}
        className="w-full"
      >
        {enregistrement
          ? "Envoi en cours…"
          : "Proposer et publier le logement"}
      </Bouton>
    </form>
  );
}
