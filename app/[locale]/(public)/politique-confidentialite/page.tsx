import { Plus_Jakarta_Sans } from "next/font/google";
import { Lock } from "lucide-react";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function PagePolitiqueConfidentialite() {
  return (
    <div className={jakarta.className + " mx-auto max-w-4xl px-6 py-16"}>
      <div className="inline-flex items-center gap-2 rounded-full bg-sable px-3.5 py-1 text-xs font-semibold text-argile">
        <Lock className="h-3.5 w-3.5" />
        Protection des données
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-encre sm:text-4xl">
        Politique de confidentialité
      </h1>
      <p className="mt-2 text-sm text-encre/60">
        Dernière mise à jour : {new Date().getFullYear()}
      </p>

      <div className="mt-8 space-y-6 rounded-3xl border border-[#E5D9F5] bg-fond p-6 text-[15px] leading-relaxed text-encre/80 shadow-sm sm:p-8">
        <section>
          <h2 className="text-lg font-bold text-encre">1. Données collectées</h2>
          <p className="mt-2">
            OpenDoors collecte uniquement les données nécessaires à la gestion de votre compte et de vos biens immobiliers : nom, prénom, adresse email, numéro de téléphone et informations relatives aux logements publiés.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-encre">2. Sécurité et accès</h2>
          <p className="mt-2">
            Vos informations sont hébergées de manière sécurisée et protégées par des règles d'accès strictes. Elles ne sont jamais revendues à des tiers.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-encre">3. Vos droits</h2>
          <p className="mt-2">
            Vous pouvez modifier ou demander la suppression de vos données personnelles à tout moment depuis votre espace profil ou en contactant l'équipe OpenDoors.
          </p>
        </section>
      </div>
    </div>
  );
}

