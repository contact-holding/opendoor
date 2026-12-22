import { Plus_Jakarta_Sans } from "next/font/google";
import { Users, FileSignature, Scale } from "lucide-react";
import { creerClientServeur } from "@/lib/supabase/serveur";
import GestionBiensAdmin, {
  type LogementAdminRow,
} from "@/components/admin/gestion-biens-admin";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default async function PageTableauDeBordAdmin() {
  const supabase = await creerClientServeur();

  const [
    { data: authData },
    { count: nbUtilisateurs },
    { count: nbContrats },
    { count: nbLitiges },
    { data: logements },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("profils").select("*", { count: "exact", head: true }),
    supabase
      .from("contrats")
      .select("*", { count: "exact", head: true })
      .eq("statut", "actif"),
    supabase
      .from("litiges")
      .select("*", { count: "exact", head: true })
      .eq("statut", "ouvert"),
    supabase
      .from("logements")
      .select("*, proprietaire:profils(nom, prenom)")
      .order("created_at", { ascending: false }),
  ]);

  const statsPlateforme = [
    { icone: Users, label: "Utilisateurs", valeur: nbUtilisateurs ?? 0 },
    { icone: FileSignature, label: "Contrats actifs", valeur: nbContrats ?? 0 },
    { icone: Scale, label: "Litiges ouverts", valeur: nbLitiges ?? 0 },
  ];

  return (
    <div className={jakarta.className + " space-y-8"}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-encre sm:text-3xl">
          Tableau de bord administrateur
        </h1>
        <p className="mt-1 text-sm text-encre/65">
          Supervisez la plateforme OpenDoors, mettez à jour le statut des logements et gérez les annonces.
        </p>
      </div>

      {/* Stats générales de la plateforme */}
      <div className="grid gap-4 sm:grid-cols-3">
        {statsPlateforme.map(({ icone: Icone, label, valeur }) => (
          <div
            key={label}
            className="rounded-3xl border border-[#E5D9F5] bg-fond p-5 shadow-[0_8px_24px_rgba(30,27,46,0.04)]"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sable text-argile">
              <Icone className="h-5 w-5" />
            </div>
            <p className="mt-3 text-3xl font-bold text-encre">{valeur}</p>
            <p className="text-sm font-medium text-encre/60">{label}</p>
          </div>
        ))}
      </div>

      {/* Gestion complète des logements (stats occupés/libres/en réparation + CRUD) */}
      <GestionBiensAdmin
        logementsInitiaux={(logements ?? []) as LogementAdminRow[]}
        adminId={authData.user?.id ?? ""}
      />
    </div>
  );
}
