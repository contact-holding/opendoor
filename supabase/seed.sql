-- 3b. COLONNE STATUT SUR LOGEMENTS ('libre' | 'occupe' | 'en_reparation') & 'villa' & 'piece'
-- Script idempotent : peut être relancé plusieurs fois sans erreur.
alter table public.logements
  add column if not exists statut text not null default 'libre';

alter table public.logements
  drop constraint if exists logements_statut_check;
alter table public.logements
  add constraint logements_statut_check
  check (statut in ('libre', 'occupe', 'en_reparation'));

-- Synchronisation initiale à partir de l'ancien booléen `disponible`
update public.logements
set statut = case when disponible then 'libre' else 'occupe' end
where statut is null or (not disponible and statut = 'libre');

-- Autoriser aussi le type 'villa'
alter table public.logements
  drop constraint if exists logements_type_check;
alter table public.logements
  add constraint logements_type_check
  check (type in ('appartement', 'studio', 'maison', 'villa', 'chambre'));

-- Colonne `piece` sur photos_logements pour la galerie par pièce
alter table public.photos_logements
  add column if not exists piece text not null default 'general';

-- Colonne `mode_location` sur logements ('habitation' = prix/mois, 'meuble' = prix/jour)
alter table public.logements
  add column if not exists mode_location text not null default 'habitation';

alter table public.logements
  drop constraint if exists logements_mode_location_check;
alter table public.logements
  add constraint logements_mode_location_check
  check (mode_location in ('habitation', 'meuble'));

