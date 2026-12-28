-- Masa mea: private favourites only. Run in Supabase SQL Editor.
begin;
create table if not exists public.masa_stars89(
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 item text not null,
 kind text not null check (kind in ('recipe','wine','place')),
 slug text not null check (length(slug) between 1 and 250 and slug !~ '[/#?]' and slug not in ('.','..')),
 title text not null check (length(title) between 1 and 500),
 dynamic boolean not null default false,
 added bigint not null check (added between 0 and 9007199254740991),
 primary key(owner_id,item),
 check (item=(case when kind='recipe' then 'recipe:' else 'entry:' end)||slug)
);
alter table public.masa_stars89 enable row level security;
revoke all on public.masa_stars89 from public, anon, authenticated;
grant select,insert,update,delete on public.masa_stars89 to authenticated;
drop policy if exists own_stars on public.masa_stars89;
create policy own_stars on public.masa_stars89 for all to authenticated
 using (owner_id=(select auth.uid()) and coalesce((select auth.jwt())->>'is_anonymous','true')='false' and coalesce((select auth.jwt())->>'email','')<>'');
-- No arguments and no access to account data. The PWA checks readiness before sending mail.
create or replace function public.masa_ready89() returns boolean language sql stable security invoker
 set search_path='' as $$select true$$;
revoke all on function public.masa_ready89() from public;
grant execute on function public.masa_ready89() to anon,authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.masa_ready89()') as ready,relrowsecurity as stars_rls,
 has_table_privilege('anon','public.masa_stars89','select') as public_read
 from pg_class where oid='public.masa_stars89'::regclass;
