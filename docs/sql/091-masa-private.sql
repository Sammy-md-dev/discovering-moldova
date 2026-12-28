-- Private Masa mea profile and cooking journal. Requires Supabase Auth.
begin;
create table if not exists public.masa_private91 (
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 item text not null check (item='profile' or (item like 'journal:%' and length(item) between 9 and 180)),
 revision uuid not null,
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=12582912),
 primary key(owner_id,item)
);
alter table public.masa_private91 enable row level security;
revoke all on public.masa_private91 from public,anon,authenticated;
grant select,insert,update,delete on public.masa_private91 to authenticated;
drop policy if exists own_private91 on public.masa_private91;
create policy own_private91 on public.masa_private91 for all to authenticated
using (owner_id=(select auth.uid()) and coalesce((select auth.jwt())->>'is_anonymous','true')='false'
 and coalesce((select auth.jwt())->>'email','')<>'');
notify pgrst,'reload schema';
commit;
select relrowsecurity as private_rls, has_table_privilege('anon','public.masa_private91','select') as public_read,
 (select count(*) from pg_policies where schemaname='public' and tablename='masa_private91') as policies
from pg_class where oid='public.masa_private91'::regclass;
