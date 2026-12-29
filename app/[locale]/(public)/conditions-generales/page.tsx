import { Plus_Jakarta_Sans } from "next/font/google";
import { ShieldCheck } from "lucide-react";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function PageConditionsGenerales() {
  return (
    <div className={jakarta.className + " mx-auto max-w-4xl px-6 py-16"}>
      <div className="inline-flex items-center gap-2 rounded-full bg-sable px-3.5 py-1 text-xs font-semibold text-argile">
        <ShieldCheck className="h-3.5 w-3.5" />
        Cadre légal OpenDoors
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-encre sm:text-4xl">
        Conditions générales d&apos;utilisation
      </h1>
      <p className="mt-2 text-sm text-encre/60">
        Dernière mise à jour : {new Date().getFullYear()}
      </p>

      <div className="mt-8 space-y-6 rounded-3xl border border-[#E5D9F5] bg-fond p-6 text-[15px] leading-relaxed text-encre/80 shadow-sm sm:p-8">
        <section>
          <h2 className="text-lg font-bold text-encre">1. Objet de la plateforme</h2>
          <p className="mt-2">
            OpenDoors est une plateforme de mise en relation et d'accompagnement immobilier au Cameroun (Douala, Kribi, Edéa). Les visites, réservations et signatures de baux sont encadrées par l'équipe OpenDoors.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-encre">2. Publication des biens</h2>
          <p className="mt-2">
            Les propriétaires et publieurs s'engagent à fournir des informations exactes (localisation, tarifs, disponibilité et photos) concernant les logements proposés.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-encre">3. Responsabilité et accompagnement</h2>
          <p className="mt-2">
            OpenDoors vérifie les annonces publiées et accompagne chaque client et propriétaire tout au long du processus de location ou d'achat.
          </p>
        </section>
      </div>
    </div>
  );
}

