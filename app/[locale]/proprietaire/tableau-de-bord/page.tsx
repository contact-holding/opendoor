import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  Home,
  CheckCircle2,
  KeyRound,
  Wrench,
  Plus,
  Wallet,
  ArrowRight,
} from "lucide-react";
import { creerClientServeur } from "@/lib/supabase/serveur";
import {
  formaterPrix,
  obtenirStatutLogement,
  libelleStatutLogement,
} from "@/lib/utils";
import type { Logement } from "@/types";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const STYLES_BADGE = {
  libre: "bg-emerald-50 text-emerald-700 border-emerald-200",
  occupe: "bg-purple-50 text-argile border-[#D8C7F0]",
  en_reparation: "bg-amber-50 text-amber-700 border-amber-200",
};

export default async function PageTableauDeBordProprietaire({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const langue = locale === "en" ? "en" : "fr";

  const supabase = await creerClientServeur();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: logements } = await supabase
    .from("logements")
    .select("*")
    .eq("proprietaire_id", user?.id)
    .order("created_at", { ascending: false });

  const liste = (logements ?? []) as Logement[];
  const loues = liste.filter((l) => obtenirStatutLogement(l) === "occupe");
  const libres = liste.filter((l) => obtenirStatutLogement(l) === "libre");
  const enReparation = liste.filter(
    (l) => obtenirStatutLogement(l) === "en_reparation"
  );
  const revenuMensuel = loues.reduce((acc, l) => acc + (l.prix_mensuel ?? 0), 0);

  const statistiques = [
    {
      icone: Home,
      label: "Total de mes biens",
      valeur: liste.length,
      couleur: "bg-sable text-argile",
    },
    {
      icone: KeyRound,
      label: "Logements loués",
      valeur: loues.length,
      couleur: "bg-purple-50 text-argile",
    },
    {
      icone: CheckCircle2,
      label: "Logements libres",
      valeur: libres.length,
      couleur: "bg-emerald-50 text-emerald-600",
    },
    {
      icone: Wrench,
      label: "En réparation",
      valeur: enReparation.length,
      couleur: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className={jakarta.className + " space-y-8"}>
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-encre sm:text-3xl">
          Tableau de bord propriétaire
        </h1>
        <p className="mt-1 text-sm text-encre/65">
          Suivez l&apos;état de vos logements loués, libres ou en réparation et proposez de nouveaux biens.
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statistiques.map(({ icone: Icone, label, valeur, couleur }) => (
          <div
            key={label}
            className="rounded-3xl border border-[#E5D9F5] bg-fond p-5 shadow-[0_8px_24px_rgba(30,27,46,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${couleur}`}>
              <Icone className="h-5 w-5" />
            </div>
            <p className="mt-4 text-3xl font-bold text-encre">{valeur}</p>
            <p className="mt-0.5 text-sm font-medium text-encre/60">{label}</p>
          </div>
        ))}
      </div>

      {/* Carte revenu mensuel estimé */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#D8C7F0] bg-gradient-to-r from-sable/70 to-fond p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-argile text-fond shadow-sm">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-argile">
              Revenu mensuel estimé (biens loués)
            </p>
            <p className="mt-0.5 text-2xl font-bold text-encre">
              {formaterPrix(revenuMensuel)}
            </p>
          </div>
        </div>

        <Link
          href={`/${langue}/proprietaire/mes-biens`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-argile hover:underline"
        >
          Voir tous mes biens
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Liste récente des biens */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-encre">Mes logements</h2>
          <Link
            href={`/${langue}/proprietaire/mes-biens/nouveau`}
            className="inline-flex items-center gap-2 rounded-full bg-argile-clair px-5 py-2.5 text-sm font-semibold text-fond shadow-[0_8px_20px_rgba(139,92,246,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-argile-fonce hover:shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Proposer un nouveau logement
          </Link>
        </div>

        {liste.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D8C7F0] bg-sable/25 p-10 text-center">
            <p className="text-base font-semibold text-encre">
              Vous n&apos;avez pas encore proposé de logement
            </p>
            <p className="mt-1 text-sm text-encre/60">
              Ajoutez votre premier bien afin que l&apos;équipe OpenDoors le mette en ligne et suive son occupation.
            </p>
            <Link
              href={`/${langue}/proprietaire/mes-biens/nouveau`}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-argile-clair px-6 py-2.5 text-sm font-semibold text-fond shadow-sm transition-colors duration-300 hover:bg-argile-fonce"
            >
              <Plus className="h-4 w-4" />
              Proposer un logement
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-[#E5D9F5] bg-fond shadow-[0_8px_24px_rgba(30,27,46,0.04)]">
            <table className="w-full min-w-[600px] text-sm">
              <thead className="border-b border-ligne bg-sable/50 text-left text-xs font-semibold uppercase tracking-wider text-encre/60">
                <tr>
                  <th className="px-5 py-3.5">Logement</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Loyer / mois</th>
                  <th className="px-5 py-3.5 text-right">Statut</th>
                </tr>
              </thead>
              <tbody>
                {liste.map((bien) => {
                  const statut = obtenirStatutLogement(bien);
                  return (
                    <tr key={bien.id} className="border-t border-ligne/70 hover:bg-sable/20">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-encre">{bien.titre}</p>
                        <p className="text-xs text-encre/60">
                          {bien.ville}, {bien.quartier}
                        </p>
                      </td>
                      <td className="px-4 py-4 capitalize text-encre/75">{bien.type}</td>
                      <td className="px-4 py-4 font-semibold text-argile">
                        {formaterPrix(bien.prix_mensuel)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${STYLES_BADGE[statut]}`}
                        >
                          {libelleStatutLogement(statut)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
