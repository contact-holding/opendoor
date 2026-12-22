-- ============================================
-- 1. TABLE PROFILS (complète auth.users)
-- ============================================
create table public.profils (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('locataire', 'proprietaire', 'admin')),
  nom text not null,
  prenom text not null,
  telephone text,
  avatar_url text,
  ville text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- déclencheur : crée automatiquement un profil léger et sécurisé à chaque inscription
-- (l'extraction des champs Google OAuth est déportée côté backend Next.js pour ne pas charger la BD)
create or replace function public.gerer_nouvel_utilisateur()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  role_demande text;
  role_valide text;
begin
  role_demande := new.raw_user_meta_data->>'role';

  -- Sécurité : à l'inscription publique, seuls 'locataire' et 'proprietaire' sont autorisés.
  -- Un utilisateur ne peut jamais s'auto-attribuer le rôle 'admin'.
  if role_demande in ('locataire', 'proprietaire') then
    role_valide := role_demande;
  else
    role_valide := 'locataire';
  end if;

  insert into public.profils (id, role, nom, prenom, telephone, avatar_url)
  values (
    new.id,
    role_valide,
    coalesce(nullif(trim(new.raw_user_meta_data->>'nom'), ''), ''),
    coalesce(nullif(trim(new.raw_user_meta_data->>'prenom'), ''), ''),
    nullif(trim(new.raw_user_meta_data->>'telephone'), ''),
    nullif(trim(new.raw_user_meta_data->>'avatar_url'), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists declencheur_nouvel_utilisateur on auth.users;
create trigger declencheur_nouvel_utilisateur
  after insert on auth.users
  for each row execute procedure public.gerer_nouvel_utilisateur();

-- Sécurité : empêche l'escalade vers 'admin' et tout changement de rôle après l'inscription initiale
create or replace function public.proteger_role_profil()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('role', true), '') = 'authenticated' then
    -- Le rôle 'admin' est strictement interdit côté client, et le choix locataire/proprietaire
    -- n'est ajustable que dans les 5 premières minutes suivant la création (retour Google OAuth)
    if new.role not in ('locataire', 'proprietaire')
       or old.role = 'admin'
       or (now() - old.created_at) > interval '5 minutes' then
      raise exception 'Modification du rôle non autorisée';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists declencheur_proteger_role_profil on public.profils;
create trigger declencheur_proteger_role_profil
  before update on public.profils
  for each row execute procedure public.proteger_role_profil();


-- ============================================
-- 2. TABLE LOGEMENTS
-- ============================================
create table public.logements (
  id uuid primary key default gen_random_uuid(),
  proprietaire_id uuid not null references public.profils(id) on delete cascade,
  titre text not null,
  description text not null default '',
  type text not null check (type in ('appartement', 'studio', 'maison', 'villa', 'chambre')),
  ville text not null,
  quartier text not null,
  adresse text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  prix_mensuel integer not null check (prix_mensuel > 0),
  nombre_pieces integer not null check (nombre_pieces > 0),
  surface numeric(6,2) not null check (surface > 0),
  disponible boolean not null default true,
  statut text not null default 'libre' check (statut in ('libre', 'occupe', 'en_reparation')),
  mode_location text not null default 'habitation' check (mode_location in ('habitation', 'meuble')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- 3. TABLE PHOTOS DES LOGEMENTS
-- ============================================
create table public.photos_logements (
  id uuid primary key default gen_random_uuid(),
  logement_id uuid not null references public.logements(id) on delete cascade,
  url text not null,
  ordre integer not null default 0,
  piece text not null default 'general',
  created_at timestamptz not null default now()
);

-- ============================================
-- 4. TABLE EQUIPEMENTS DES LOGEMENTS
-- ============================================
create table public.equipements_logements (
  id uuid primary key default gen_random_uuid(),
  logement_id uuid not null references public.logements(id) on delete cascade,
  nom text not null
);

-- ============================================
-- 5. TABLE CONTRATS
-- ============================================
create table public.contrats (
  id uuid primary key default gen_random_uuid(),
  logement_id uuid not null references public.logements(id) on delete cascade,
  locataire_id uuid not null references public.profils(id) on delete cascade,
  proprietaire_id uuid not null references public.profils(id) on delete cascade,
  date_debut date not null,
  date_fin date,
  montant_loyer integer not null check (montant_loyer > 0),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'actif', 'resilie')),
  signe_par_locataire boolean not null default false,
  signe_par_proprietaire boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- 6. TABLE ETATS DES LIEUX
-- ============================================
create table public.etats_des_lieux (
  id uuid primary key default gen_random_uuid(),
  contrat_id uuid not null references public.contrats(id) on delete cascade,
  type text not null check (type in ('entree', 'sortie')),
  description text not null default '',
  date_realisation date not null default current_date,
  created_at timestamptz not null default now()
);

-- ============================================
-- 7. TABLE HISTORIQUE DES LOYERS (suivi manuel)
-- ============================================
create table public.historique_loyers (
  id uuid primary key default gen_random_uuid(),
  contrat_id uuid not null references public.contrats(id) on delete cascade,
  mois_concerne date not null,
  montant integer not null check (montant > 0),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'recu')),
  enregistre_par uuid references public.profils(id),
  created_at timestamptz not null default now()
);

-- ============================================
-- 8. TABLE INCIDENTS
-- ============================================
create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  logement_id uuid not null references public.logements(id) on delete cascade,
  locataire_id uuid not null references public.profils(id) on delete cascade,
  titre text not null,
  description text not null,
  urgence text not null default 'normale' check (urgence in ('faible', 'normale', 'urgente')),
  statut text not null default 'signale' check (statut in ('signale', 'pris_en_charge', 'resolu')),
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- 9. TABLE LITIGES
-- ============================================
create table public.litiges (
  id uuid primary key default gen_random_uuid(),
  contrat_id uuid not null references public.contrats(id) on delete cascade,
  ouvert_par uuid not null references public.profils(id),
  type text not null,
  description text not null,
  statut text not null default 'ouvert' check (statut in ('ouvert', 'en_cours', 'resolu')),
  created_at timestamptz not null default now(),
  resolu_le timestamptz
);

-- ============================================
-- 10. TABLE MESSAGES
-- ============================================
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  logement_id uuid references public.logements(id) on delete cascade,
  expediteur_id uuid not null references public.profils(id) on delete cascade,
  destinataire_id uuid not null references public.profils(id) on delete cascade,
  contenu text not null,
  lu boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================
-- 11. TABLE FAVORIS
-- ============================================
create table public.favoris (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils(id) on delete cascade,
  logement_id uuid not null references public.logements(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (utilisateur_id, logement_id)
);

-- ============================================
-- 12. TABLE NOTIFICATIONS
-- ============================================
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references public.profils(id) on delete cascade,
  titre text not null,
  message text not null,
  lien text,
  lu boolean not null default false,
  created_at timestamptz not null default now()
);





-- ============================================
-- PERMISSIONS & SÉCURITÉ RLS (ROW LEVEL SECURITY)
-- ============================================

-- Droits d'accès SQL de base (indispensables avec RLS activé)
grant usage on schema public to anon, authenticated;

grant select on
  public.logements,
  public.photos_logements,
  public.equipements_logements,
  public.avis,
  public.points_interet
to anon, authenticated;

grant select, insert, update, delete on
  public.profils,
  public.logements,
  public.photos_logements,
  public.equipements_logements,
  public.contrats,
  public.etats_des_lieux,
  public.historique_loyers,
  public.incidents,
  public.litiges,
  public.messages,
  public.favoris,
  public.notifications,
  public.avis
to authenticated;

-- Fonction utilitaire sécurisée pour vérifier le rôle admin sans récursion infinie sur profils
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profils
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.est_admin() from public;
grant execute on function public.est_admin() to authenticated;

-- Active la sécurité sur toutes les tables
alter table public.profils enable row level security;
alter table public.logements enable row level security;
alter table public.photos_logements enable row level security;
alter table public.equipements_logements enable row level security;
alter table public.contrats enable row level security;
alter table public.etats_des_lieux enable row level security;
alter table public.historique_loyers enable row level security;
alter table public.incidents enable row level security;
alter table public.litiges enable row level security;
alter table public.messages enable row level security;
alter table public.favoris enable row level security;
alter table public.notifications enable row level security;

-- LOGEMENTS : visibles par tout le monde (même non connecté)
create policy "logements_lecture_publique" on public.logements
  for select using (true);

-- LOGEMENTS : un propriétaire ne modifie que ses propres biens (ou admin)
create policy "logements_modification_proprietaire" on public.logements
  for all to authenticated
  using (auth.uid() = proprietaire_id or public.est_admin())
  with check (auth.uid() = proprietaire_id or public.est_admin());

-- PHOTOS / EQUIPEMENTS : lecture publique + gestion par propriétaire du bien
create policy "photos_lecture_publique" on public.photos_logements
  for select using (true);

create policy "photos_gestion_proprietaire" on public.photos_logements
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.logements where id = logement_id and proprietaire_id = auth.uid()
    )
  );

create policy "equipements_lecture_publique" on public.equipements_logements
  for select using (true);

create policy "equipements_gestion_proprietaire" on public.equipements_logements
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.logements where id = logement_id and proprietaire_id = auth.uid()
    )
  );

-- PROFILS : chacun voit et modifie uniquement son propre profil (et l'admin peut consulter tous les profils)
create policy "profils_lecture_personnelle" on public.profils
  for select to authenticated
  using (auth.uid() = id or public.est_admin());

create policy "profils_insertion_personnelle" on public.profils
  for insert to authenticated
  with check (auth.uid() = id);

create policy "profils_modification_personnelle" on public.profils
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- CONTRATS : visibles uniquement par le locataire, le propriétaire concerné ou l'admin
create policy "contrats_acces_concernes" on public.contrats
  for all to authenticated
  using (auth.uid() = locataire_id or auth.uid() = proprietaire_id or public.est_admin());

-- ETATS DES LIEUX & HISTORIQUE DES LOYERS : accessibles aux parties du contrat ou à l'admin
create policy "etats_lieux_acces_concernes" on public.etats_des_lieux
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.contrats
      where id = contrat_id and (locataire_id = auth.uid() or proprietaire_id = auth.uid())
    )
  );

create policy "historique_loyers_acces_concernes" on public.historique_loyers
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.contrats
      where id = contrat_id and (locataire_id = auth.uid() or proprietaire_id = auth.uid())
    )
  );

-- INCIDENTS : visibles par le locataire, le propriétaire du logement concerné ou l'admin
create policy "incidents_acces_locataire" on public.incidents
  for all to authenticated
  using (
    auth.uid() = locataire_id
    or public.est_admin()
    or exists (
      select 1 from public.logements where id = logement_id and proprietaire_id = auth.uid()
    )
  );

-- LITIGES : accessibles aux parties du contrat ou à l'admin
create policy "litiges_acces_concernes" on public.litiges
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.contrats
      where id = contrat_id and (locataire_id = auth.uid() or proprietaire_id = auth.uid())
    )
  );

-- FAVORIS / NOTIFICATIONS / MESSAGES : chacun voit uniquement les siens
create policy "favoris_acces_personnel" on public.favoris
  for all to authenticated
  using (auth.uid() = utilisateur_id)
  with check (auth.uid() = utilisateur_id);

create policy "notifications_acces_personnel" on public.notifications
  for all to authenticated
  using (auth.uid() = utilisateur_id)
  with check (auth.uid() = utilisateur_id);

create policy "messages_acces_concernes" on public.messages
  for all to authenticated
  using (auth.uid() = expediteur_id or auth.uid() = destinataire_id);





  -- Tout le monde peut VOIR les photos (lecture publique)
create policy "photos_logements_lecture_publique"
on storage.objects for select
using (bucket_id = 'photos-logements');

-- Seuls les utilisateurs connectés peuvent AJOUTER des photos
create policy "photos_logements_ajout_connecte"
on storage.objects for insert
to authenticated
with check (bucket_id = 'photos-logements');

-- Un propriétaire ne peut supprimer QUE les photos qu'il a lui-même envoyées
create policy "photos_logements_suppression_proprietaire"
on storage.objects for delete
to authenticated
using (bucket_id = 'photos-logements' and owner = auth.uid());



create table public.avis (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid not null references public.profils(id) on delete cascade,
  note integer not null check (note >= 1 and note <= 5),
  commentaire text not null,
  role_auteur text not null check (role_auteur in ('locataire', 'proprietaire')),
  approuve boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.avis enable row level security;

-- Lecture publique, mais uniquement des avis approuvés (modération avant affichage)
create policy "avis_lecture_publique" on public.avis
  for select using (approuve = true);

-- Un utilisateur connecté peut créer son propre avis
create policy "avis_creation_personnelle" on public.avis
  for insert to authenticated
  with check (auth.uid() = auteur_id);

-- L'admin peut tout gérer (approbation) — géré via policy séparée si tu as un rôle admin identifiable
create policy "avis_gestion_admin" on public.avis
  for all using (
    exists (
      select 1 from public.profils
      where profils.id = auth.uid() and profils.role = 'admin'
    )
  );



  alter table public.logements
  add column video_url text,
  add column whatsapp text;



  create table public.points_interet (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  categorie text not null check (categorie in ('universite', 'marche', 'hopital', 'gare_routiere', 'autre')),
  ville text not null,
  latitude numeric(9,6) not null,
  longitude numeric(9,6) not null
);

alter table public.points_interet enable row level security;

create policy "points_interet_lecture_publique" on public.points_interet
  for select using (true);


  insert into public.points_interet (nom, categorie, ville, latitude, longitude) values
  ('Université de Yaoundé I', 'universite', 'Yaoundé', 3.8667, 11.5017),
  ('Marché Central', 'marche', 'Yaoundé', 3.8608, 11.5177),
  ('Hôpital Central de Yaoundé', 'hopital', 'Yaoundé', 3.8698, 11.5213),
  ('Agence Voyage Yaoundé', 'gare_routiere', 'Yaoundé', 3.8480, 11.5021),
  ('Université de Douala', 'universite', 'Douala', 4.0611, 9.7043),
  ('Marché Central Douala', 'marche', 'Douala', 4.0483, 9.7043),
  ('Hôpital Laquintinie', 'hopital', 'Douala', 4.0430, 9.6980);