import { Plus_Jakarta_Sans } from "next/font/google";
import { creerClientServeur } from "@/lib/supabase/serveur";
import GestionBiensAdmin, {
  type LogementAdminRow,
} from "@/components/admin/gestion-biens-admin";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default async function PageBiensAdmin() {
  const supabase = await creerClientServeur();

  const [{ data: authData }, { data: logements }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("logements")
      .select("*, proprietaire:profils(nom, prenom)")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className={jakarta.className + " space-y-6"}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-encre sm:text-3xl">
          Gestion des biens
        </h1>
        <p className="mt-1 text-sm text-encre/65">
          Ajoutez, modifiez, supprimez ou changez le statut (libre, occupé, en réparation) de chaque logement.
        </p>
      </div>

      <GestionBiensAdmin
        logementsInitiaux={(logements ?? []) as LogementAdminRow[]}
        adminId={authData.user?.id ?? ""}
        afficherTitre={false}
      />
    </div>
  );
}
