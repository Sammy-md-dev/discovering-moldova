-- Run once in Supabase SQL Editor. Re-runnable.
begin;
create table if not exists public.dinners81(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 info jsonb not null, dinner_at timestamptz not null, created_at timestamptz not null default now()
);
create table if not exists public.dinner_guests81(
 token uuid primary key default gen_random_uuid(), dinner uuid not null references public.dinners81(id) on delete cascade,
 slot int not null, display_name text, answer text check(answer in ('yes','no')), partner boolean not null default false,
 dietary text, consent_at timestamptz, feedback text, unique(dinner,slot)
);
alter table public.dinners81 enable row level security;
alter table public.dinner_guests81 enable row level security;
revoke all on public.dinners81,public.dinner_guests81 from public,anon,authenticated;

create or replace function public.dinner_host81(action text, event_id uuid default null, payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); dt timestamptz; number_guests integer; result jsonb;
begin
 if u is null then raise exception 'authentication required'; end if;
 delete from public.dinners81 where dinner_at < now()-interval '14 days';
 if action='create' then
  perform pg_advisory_xact_lock(hashtext(u::text));
  if (select count(*) from public.dinners81 where owner_id=u)>=12 then raise exception 'limit';end if;
  dt:=(payload->>'date')::timestamptz;
  number_guests:=(payload->>'slots')::integer;
  if dt is null or dt<=now() or dt>now()+interval '1 year' or number_guests is null or number_guests not between 1 and 99
   or length(payload::text)>12000 or coalesce(length(trim(payload->>'host')),0) not between 1 and 80
   or coalesce(jsonb_array_length(payload->'menu'),0) not between 1 and 60 then raise exception 'invalid';end if;
  insert into public.dinners81(owner_id,info,dinner_at) values(u,payload,dt) returning id into event_id;
  insert into public.dinner_guests81(dinner,slot) select event_id,i from generate_series(1,number_guests) i;
 elsif action='remove' then
  delete from public.dinners81 where id=event_id and owner_id=u;
 elsif action='renew' then
  update public.dinner_guests81 g set token=gen_random_uuid(),answer=null,display_name=null,partner=false,dietary=null,consent_at=null,feedback=null
   where g.dinner=event_id and g.slot=(payload->>'slot')::int and exists(select from public.dinners81 where id=g.dinner and owner_id=u);
 elsif action<>'list' then raise exception 'invalid action';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'info',d.info,'guests',
 (select jsonb_agg(to_jsonb(g)-'dinner' order by g.slot) from public.dinner_guests81 g where g.dinner=d.id))
 order by d.created_at desc),'[]'::jsonb) into result from public.dinners81 d where d.owner_id=u;
 return result;
end $$;

create or replace function public.dinner_reply81(ticket uuid, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.dinners81%rowtype; g public.dinner_guests81%rowtype; a text; note text;
begin
 select * into d from public.dinners81 where id=(select dinner from public.dinner_guests81 where token=ticket) and dinner_at>=now()-interval '14 days';
 if not found then return null;end if;
 select * into g from public.dinner_guests81 where token=ticket for update;
 if not found then return null;end if;
 if payload is not null then
  if length(payload::text)>2400 then raise exception 'invalid size';end if;
  if payload->>'action'='feedback' and now()>=d.dinner_at and g.answer='yes' then
   update public.dinner_guests81 set feedback=nullif(left(trim(payload->>'feedback'),600),'') where token=ticket returning * into g;
  elsif payload->>'action'='forget' then
   update public.dinner_guests81 set display_name=null,answer=null,partner=false,dietary=null,consent_at=null,feedback=null where token=ticket returning * into g;
  elsif payload->>'action'='reply' and now()<d.dinner_at then
   a:=payload->>'answer';
   note:=case when a='yes' then nullif(trim(payload->>'dietary'),'') end;
   if a is null or a not in('yes','no') or coalesce(length(trim(payload->>'name')),0) not between 1 and 60
    or length(note)>300 or (note is not null and (payload->>'consent') is distinct from 'true') then raise exception 'invalid reply';end if;
   update public.dinner_guests81 set display_name=trim(payload->>'name'),answer=a,partner=(a='yes' and coalesce(payload->>'partner','false')='true'),
    dietary=note,consent_at=case when note is not null then now() end where token=ticket returning * into g;
  else raise exception 'closed';end if;
 end if;
 return jsonb_build_object('info',d.info-'ids'-'sides'-'slots','mine',to_jsonb(g)-'dinner'-'token','past',now()>=d.dinner_at);
end $$;
revoke all on function public.dinner_host81(text,uuid,jsonb),public.dinner_reply81(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.dinner_host81(text,uuid,jsonb) to authenticated;
grant execute on function public.dinner_reply81(uuid,jsonb) to anon,authenticated;
commit;
select to_regprocedure('public.dinner_host81(text,uuid,jsonb)') as host,
 to_regprocedure('public.dinner_reply81(uuid,jsonb)') as guest,
 has_function_privilege('anon','public.dinner_host81(text,uuid,jsonb)','execute') as anon_host;
