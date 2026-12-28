-- 112 after 110. Deploy dinner-push before running. Requires pg_net and Supabase Vault.
begin;
create extension if not exists pg_cron;
create schema if not exists hlm112;
revoke all on schema hlm112 from public,anon,authenticated;
create table if not exists hlm112.devices(
 id uuid primary key default gen_random_uuid(), person uuid not null references auth.users on delete cascade,
 endpoint text unique not null, sub jsonb not null, lang text not null, previous jsonb not null,
 welcome boolean not null default true, lease uuid, retry timestamptz not null default now(), failures int not null default 0,
 updated timestamptz not null default now());
create table if not exists hlm112.calls(ticket uuid primary key,expires timestamptz not null);
revoke all on all tables in schema hlm112 from public,anon,authenticated;
alter table hlm112.devices enable row level security;
alter table hlm112.calls enable row level security;
-- Single event source for foreground and background. No public user-id override.
create or replace function hlm112.events(me uuid,addr text) returns jsonb language plpgsql stable set search_path='' as $$
declare items jsonb;
begin
 with hosts as (
 select d.*,t.shopping,t.split105 from public.dinners81 d left join public.dinner_team100 t on t.dinner=d.id
 where d.dinner_at>now() and (d.notice102->>'kind') is distinct from 'cancel' and (d.owner_id=me or public.co100(d.id,me))
 ), events as (
 select d.id,d.dinner_at,d.info->>'host' as host,
 case when d.notice102->>'kind'='cancel' then 'cancel'
 when d.dinner_at<=now()-interval '2 hours' and g.answer='yes' and g.feedback is null and g.ratings107='[]' then 'rate'
 when d.dinner_at>now() and d.notice102->>'kind' in ('again','notify') and (g.answer is null or g.answer='yes') then 'change'
 when d.dinner_at>now() and g.answer is null then 'invite' end as kind,
 g.slot::text||coalesce(d.notice102->>'id','') as version,'' as detail
 from public.dinner_delivery95 m join public.dinner_guests81 g on g.token=m.ticket join public.dinners81 d on d.id=g.dinner
 where (m.recipient=addr or m.saved_by=me) and d.dinner_at>=now()-interval '14 days'
 union all
 select d.id,d.dinner_at,d.info->>'host','co',t.revision::text,'' from public.dinner_team100 t join public.dinners81 d on d.id=t.dinner
 where t.member_id=me and t.address=addr and t.co_name is null and d.dinner_at>now() and (d.notice102->>'kind') is distinct from 'cancel'
 union all
 select h.id,h.dinner_at,h.info->>'host',g.answer,g.slot::text||coalesce(g.consent_at::text,''),coalesce(nullif(g.display_name,''),'#'||g.slot)
 from hosts h join public.dinner_guests81 g on g.dinner=h.id where g.answer is not null
 union all
 select h.id,h.dinner_at,h.info->>'host','shop',s.lines,s.qty::text from hosts h cross join lateral (
 select count(*) qty,string_agg(line,chr(10) order by pos) lines from unnest(string_to_array(h.shopping,chr(10))) with ordinality i(line,pos)
 where trim(line)<>'' and line not like '✓ %' and h.split105->((pos-1)::text)->>'who'=case when h.owner_id=me then 'host' else 'co' end
 ) s where s.qty>0
 union all
 select id,dinner_at,info->>'host','prep',dinner_at::text,'' from hosts
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',md5(id::text||kind||version),'event',id,'type',kind,'date',dinner_at,'host',host,'detail',detail) order by dinner_at,kind),'[]') into items from events where kind is not null;
 return items;
end $$;
create or replace function public.notifications110(action text default 'list',payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); addr text; items jsonb; prefs public.alerts110%rowtype;
begin
 select lower(email) into addr from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now());
 if addr is null then raise exception 'Forbidden';end if;
 if action is null or action not in ('list','read','prefs') or length(payload::text)>50000 then raise exception 'Invalid';end if;
 if action<>'list' then
  insert into public.alerts110(owner_id) values(me) on conflict do nothing;
  perform 1 from public.alerts110 where owner_id=me for update;
 end if;
 items:=hlm112.events(me,addr);
 if action='read' then
  update public.alerts110 set seen=coalesce((select jsonb_object_agg(v->>'id',true) from jsonb_array_elements(items) v where seen ? (v->>'id') or (payload->'ids') ? (v->>'id')),'{}') where owner_id=me;
 elsif action='prefs' then
  update public.alerts110 set muted=(select coalesce(jsonb_agg(k),'[]') from unnest(array['invite','reply','change','co','shop','prep','rate']) k where (payload->'muted') ? k) where owner_id=me;
 end if;
 select * into prefs from public.alerts110 where owner_id=me;
 return jsonb_build_object('items',items,'muted',coalesce(prefs.muted,'[]'),'seen',coalesce(prefs.seen,'{}'));
end $$;
revoke all on function public.notifications110(text,jsonb) from public,anon,authenticated;
grant execute on function public.notifications110(text,jsonb) to authenticated;

create or replace function hlm112.snapshot(person_id uuid,addr text) returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_object_agg(v->>'id',case when coalesce(p.muted,'[]') ? (case v->>'type' when 'yes' then 'reply' when 'no' then 'reply' when 'cancel' then 'change' else v->>'type' end)
 or coalesce(p.seen,'{}') ? (v->>'id') then 'skip' else v->>'type' end),'{}')
 from jsonb_array_elements(hlm112.events(person_id,addr)) v left join public.alerts110 p on p.owner_id=person_id
 where v->>'type'<>'prep' or (v->>'date')::timestamptz<=now()+interval '2 hours'
$$;
create or replace function public.push112(action text,payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); addr text; s jsonb:=payload->'sub'; ep text:=s->>'endpoint'; pub text; device uuid;
begin
 select lower(email) into addr from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now()) for update;
 if addr is null or length(payload::text)>4500 then raise exception 'Forbidden';end if;
 if action='off' then
  delete from hlm112.devices where person=me and id=(payload->>'device')::uuid;
  return '{}';
 end if;
 select decrypted_secret::jsonb->>'publicKey' into pub from vault.decrypted_secrets where name='HLM_VAPID112';
 if action='status' then
  select id into device from hlm112.devices where person=me and endpoint=ep and sub->'keys'=s->'keys';
  return jsonb_build_object('key',pub,'device',device);
 end if;
 if action is distinct from 'on' or pub is null or payload->>'key' is distinct from pub
 or coalesce(ep,'') !~ '^https://(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)/[a-zA-Z0-9_~./:%?&=-]+$'
 or length(ep)>1800 or coalesce(s#>>'{keys,p256dh}','') !~ '^B[A-Za-z0-9_-]{86}$'
 or coalesce(s#>>'{keys,auth}','') !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'Invalid subscription';end if;
 if (select count(*) from hlm112.devices where person=me and endpoint<>ep)>=10 then raise exception 'Device limit';end if;
 insert into hlm112.devices as d(person,endpoint,sub,lang,previous)
 values(me,ep,s,case when payload->>'lang' in ('de','ro') then payload->>'lang' else 'en' end,hlm112.snapshot(me,addr))
 on conflict(endpoint) do update set lang=excluded.lang,updated=now() where d.person=me and d.sub->'keys'=excluded.sub->'keys'
 returning id into device;
 if device is null then raise exception 'Reset subscription';end if;
 return jsonb_build_object('device',device);
end $$;
revoke all on function public.push112(text,jsonb) from public,anon,authenticated;
grant execute on function public.push112(text,jsonb) to authenticated;
-- Single-use, short-lived cron tickets. Only the server can exchange one for a batch.
create or replace function public.dispatch112(action text,payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r record; snap jsonb; kinds jsonb; batch jsonb:='[]'; pair jsonb; lock_id uuid; result jsonb;
begin
 if action='finish' then
  for result in select * from jsonb_array_elements(payload) loop
   if result->>'state'='gone' then
    delete from hlm112.devices where lease=(result->>'lease')::uuid;
   elsif result->>'state'='ok' then
    update hlm112.devices set previous=result->'snapshot',welcome=false,failures=0,lease=null,retry=now() where lease=(result->>'lease')::uuid;
   else
    update hlm112.devices set failures=failures+1,retry=now()+make_interval(mins=>least(360,1<<least(9,failures))),lease=null where lease=(result->>'lease')::uuid;
   end if;
  end loop;
  return '{}';
 end if;
 if action is distinct from 'claim' then raise exception 'Forbidden';end if;
 delete from hlm112.calls where ticket=(payload->>'ticket')::uuid and expires>now();
 if not found then raise exception 'Forbidden';end if;
 perform pg_advisory_xact_lock(112,112);
 select decrypted_secret::jsonb into pair from vault.decrypted_secrets where name='HLM_VAPID112';
 if pair is null then
  if payload#>>'{pair,privateKey}' is null then raise exception 'Missing credentials';end if;
  pair:=payload->'pair';
  perform vault.create_secret(pair::text,'HLM_VAPID112');
 end if;
 for r in select d.*,lower(u.email) as addr from hlm112.devices d join auth.users u on u.id=d.person
  where d.retry<=now() and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
  order by d.retry for update of d skip locked loop
  snap:=hlm112.snapshot(r.person,r.addr);
  select coalesce(jsonb_agg(distinct value),'[]') into kinds from jsonb_each_text(snap)
   where value<>'skip' and not (r.previous ? key);
  if kinds='[]' and not r.welcome then
   if snap<>r.previous or r.lease is not null then update hlm112.devices set previous=snap,lease=null where id=r.id;end if;
   continue;
  end if;
  lock_id:=gen_random_uuid();
  update hlm112.devices set lease=lock_id,retry=now()+interval '3 minutes' where id=r.id;
  batch:=batch||jsonb_build_object('lease',lock_id,'sub',r.sub,'snapshot',snap,'lang',r.lang,'kinds',kinds);
  exit when jsonb_array_length(batch)>=30;
 end loop;
 return jsonb_build_object('batch',batch,'pair',case when batch<>'[]' then pair end);
end $$;
revoke all on function public.dispatch112(text,jsonb) from public,anon,authenticated;
grant execute on function public.dispatch112(text,jsonb) to service_role;
create or replace function hlm112.tick() returns void language plpgsql security definer set search_path='' as $$
declare token uuid:=gen_random_uuid();
begin
 delete from hlm112.calls where expires<=now();
 if not exists(select from hlm112.devices where retry<=now()) and exists(select from vault.secrets where name='HLM_VAPID112') then return;end if;
 insert into hlm112.calls values(token,now()+interval '55 seconds');
 perform net.http_post(url:='https://deetcscjutufirrstphv.supabase.co/functions/v1/dinner-push',
  headers:='{"Content-Type":"application/json"}'::jsonb,body:=jsonb_build_object('ticket',token),timeout_milliseconds:=45000);
end $$;
revoke all on all functions in schema hlm112 from public,anon,authenticated;
select cron.schedule('hlm-dinner-push-112','* * * * *','select hlm112.tick()');
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.push112(text,jsonb)') as push,has_function_privilege('anon','public.push112(text,jsonb)','execute') as anonymous_access,has_function_privilege('authenticated','public.dispatch112(text,jsonb)','execute') as client_dispatch,exists(select from cron.job where jobname='hlm-dinner-push-112' and active) as scheduled;
