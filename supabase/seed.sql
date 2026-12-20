-- ============================================================================
-- FICHIER SEED & MISE À JOUR SÉCURISÉE — OPENDOORS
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
