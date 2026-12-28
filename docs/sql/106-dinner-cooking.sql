-- After 105. Private progress shared by the two confirmed dinner hosts.
begin;
create table if not exists public.cook106(
 dinner uuid primary key references public.dinners81(id) on delete cascade,
 signature text not null, version uuid not null, progress jsonb not null
);
alter table public.cook106 enable row level security;
revoke all on public.cook106 from public,anon,authenticated;

create or replace function public.cooking106(event_id uuid,action text default 'read',payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid(); d public.dinners81%rowtype; team public.dinner_team100%rowtype;
 c public.cook106%rowtype; p jsonb:=payload->'progress'; sig text:=payload->>'signature'; answer jsonb;
begin
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())) then raise exception 'Forbidden';end if;
 select * into d from public.dinners81 where id=event_id and dinner_at>now()-interval '12 hours'
  and (notice102->>'kind') is distinct from 'cancel' for update;
 if not found or (d.owner_id is distinct from me and public.co100(event_id,me) is not true) then raise exception 'Forbidden';end if;
 select * into team from public.dinner_team100 where dinner=event_id;
 answer:=jsonb_build_object('host',d.info->>'host','co',case when public.co100(event_id,team.member_id) then team.co_name end,'owner',d.owner_id=me);
 if action='check' then
  return answer||jsonb_build_object('shopping',coalesce(team.shopping,''),'parts',coalesce(team.split105,'{}'),'kitchen',coalesce(team.kitchen,''),'ids',d.info->'ids','date',d.dinner_at);
 end if;
 if action is null or action not in ('read','save','reset') or length(coalesce(sig,'')) not between 1 and 30000 or octet_length(payload::text)>150000 then raise exception 'INVALID';end if;
 select * into c from public.cook106 where dinner=event_id;
 if action='reset' then
  if d.owner_id is distinct from me or c.version is distinct from (payload->>'version')::uuid then raise exception 'STALE';end if;
  delete from public.cook106 where dinner=event_id;
  return answer;
 end if;
 if c.signature is not null and c.signature<>sig then return answer||jsonb_build_object('mismatch',true,'version',c.version);end if;
 if action='save' then
  if c.version is distinct from (payload->>'version')::uuid then raise exception 'STALE';end if;
  if jsonb_typeof(p->'tasks') is distinct from 'array' or jsonb_array_length(p->'tasks') not between 1 and 500
     or jsonb_typeof(p->'timers') is distinct from 'array' or jsonb_array_length(p->'timers')>30 then raise exception 'INVALID';end if;
  insert into public.cook106 values(event_id,sig,gen_random_uuid(),p)
  on conflict(dinner) do update set version=excluded.version,progress=excluded.progress returning * into c;
 end if;
 return answer||jsonb_build_object('version',c.version,'progress',c.progress);
end $$;
revoke all on function public.cooking106(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.cooking106(uuid,text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.cooking106(uuid,text,jsonb)') as cooking,
has_function_privilege('anon','public.cooking106(uuid,text,jsonb)','execute') as anonymous_access,
has_table_privilege('authenticated','public.cook106','select') as direct_read;
