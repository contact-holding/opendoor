-- ============================================================================
-- FICHIER SEED & MISE À JOUR SÉCURISÉE — OPENDOORS
-- À exécuter dans : Supabase Dashboard > SQL Editor
-- Ce script peut être relancé plusieurs fois sans danger (idempotent).
-- ============================================================================

-- 1. MISE À JOUR DU DÉCLENCHEUR D'INSCRIPTION (léger : extraction Google faite côté backend)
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
  -- Un visiteur ne peut jamais s'auto-attribuer le rôle 'admin'.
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


-- 2. PROTECTION DU RÔLE (bloque l'escalade vers 'admin' et les changements après 5 min)
create or replace function public.proteger_role_profil()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('role', true), '') = 'authenticated' then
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


-- 3. DROITS D'ACCÈS SQL (GRANT) + POLITIQUES RLS COMPLÈTES (CORRIGE "permission denied for table profils")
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

drop policy if exists "profils_lecture_personnelle" on public.profils;
create policy "profils_lecture_personnelle" on public.profils
  for select to authenticated
  using (auth.uid() = id or public.est_admin());

drop policy if exists "profils_insertion_personnelle" on public.profils;
create policy "profils_insertion_personnelle" on public.profils
  for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profils_modification_personnelle" on public.profils;
create policy "profils_modification_personnelle" on public.profils
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "logements_modification_proprietaire" on public.logements;
create policy "logements_modification_proprietaire" on public.logements
  for all to authenticated
  using (auth.uid() = proprietaire_id or public.est_admin())
  with check (auth.uid() = proprietaire_id or public.est_admin());

drop policy if exists "contrats_acces_concernes" on public.contrats;
create policy "contrats_acces_concernes" on public.contrats
  for all to authenticated
  using (auth.uid() = locataire_id or auth.uid() = proprietaire_id or public.est_admin());

drop policy if exists "etats_lieux_acces_concernes" on public.etats_des_lieux;
create policy "etats_lieux_acces_concernes" on public.etats_des_lieux
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.contrats
      where id = contrat_id and (locataire_id = auth.uid() or proprietaire_id = auth.uid())
    )
  );

drop policy if exists "historique_loyers_acces_concernes" on public.historique_loyers;
create policy "historique_loyers_acces_concernes" on public.historique_loyers
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.contrats
      where id = contrat_id and (locataire_id = auth.uid() or proprietaire_id = auth.uid())
    )
  );

drop policy if exists "incidents_acces_locataire" on public.incidents;
create policy "incidents_acces_locataire" on public.incidents
  for all to authenticated
  using (
    auth.uid() = locataire_id
    or public.est_admin()
    or exists (
      select 1 from public.logements where id = logement_id and proprietaire_id = auth.uid()
    )
  );

drop policy if exists "litiges_acces_concernes" on public.litiges;
create policy "litiges_acces_concernes" on public.litiges
  for all to authenticated
  using (
    public.est_admin() or exists (
      select 1 from public.contrats
      where id = contrat_id and (locataire_id = auth.uid() or proprietaire_id = auth.uid())
    )
  );

drop policy if exists "favoris_acces_personnel" on public.favoris;
create policy "favoris_acces_personnel" on public.favoris
  for all to authenticated
  using (auth.uid() = utilisateur_id)
  with check (auth.uid() = utilisateur_id);

drop policy if exists "notifications_acces_personnel" on public.notifications;
create policy "notifications_acces_personnel" on public.notifications
  for all to authenticated
  using (auth.uid() = utilisateur_id)
  with check (auth.uid() = utilisateur_id);

drop policy if exists "messages_acces_concernes" on public.messages;
create policy "messages_acces_concernes" on public.messages
  for all to authenticated
  using (auth.uid() = expediteur_id or auth.uid() = destinataire_id);


-- 4. PROMOTION SÉCURISÉE DU COMPTE ADMINISTRATEUR
-- Remplacez l'email ci-dessous par votre email admin créé dans Authentication > Users.
do $$
declare
  admin_uid uuid;
  email_admin text := 'admin@opendoor.cm';
begin
  select id into admin_uid
  from auth.users
  where email = email_admin
  limit 1;

  if admin_uid is null then
    raise notice 'Aucun compte trouvé pour %. Créez d''abord cet utilisateur dans Authentication > Users, puis relancez ce script.', email_admin;
  else
    insert into public.profils (id, role, nom, prenom)
    values (admin_uid, 'admin', 'Admin', 'OpenDoor')
    on conflict (id) do update
      set role = 'admin';

    raise notice 'Le compte % a bien été configuré avec le rôle admin.', email_admin;
  end if;
end $$;
