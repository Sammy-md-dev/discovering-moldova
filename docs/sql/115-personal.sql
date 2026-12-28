-- 115 after 114. Reuses dinner-push worker 114, its existing subscriptions and cron job.
begin;
create table if not exists hlm112.settings115(
 person uuid primary key references auth.users on delete cascade, zone text not null, prefs jsonb not null, changed timestamptz not null default now());
create table if not exists hlm112.mail115(
 person uuid references auth.users on delete cascade, key text, item jsonb not null, received timestamptz default now(), hidden bool default false, primary key(person,key));
create table if not exists hlm112.out115(
 device uuid primary key references hlm112.devices on delete cascade, lease uuid unique not null, key text not null, item jsonb not null);
create table if not exists hlm112.sent115(
 device uuid references hlm112.devices on delete cascade,key text, sent timestamptz default now(), primary key(device,key));
create table if not exists hlm112.feed115(
 src text,id text, released timestamptz not null, primary key(src,id));
do $$ declare k text;begin
 foreach k in array array['settings115','mail115','out115','sent115','feed115'] loop
 execute format('alter table hlm112.%I enable row level security',k);
 execute format('revoke all on hlm112.%I from public,anon,authenticated',k);
 end loop;
end $$;
-- Track publication transitions only. No backfill on installation.
create or replace function hlm112.published115() returns trigger language plpgsql security definer set search_path='' as $$
declare rec jsonb:=to_jsonb(new); visible boolean;
begin
 if tg_op='DELETE' then delete from hlm112.feed115 where src=tg_table_name and id=old.id::text;return old;end if;
 visible:=case when tg_table_name='recipes' then (rec->>'recipe_published')::boolean and (rec->>'active')::boolean else (rec->>'published')::boolean end;
 if visible then
  insert into hlm112.feed115 values(tg_table_name,new.id::text,now()) on conflict do nothing;
 else delete from hlm112.feed115 where src=tg_table_name and id=new.id::text;end if;
 return new;
end $$;
drop trigger if exists release115 on public.recipes;
create trigger release115 after insert or delete or update of recipe_published,active on public.recipes for each row execute function hlm112.published115();
drop trigger if exists release115 on public.taste_entries;
create trigger release115 after insert or delete or update of published on public.taste_entries for each row execute function hlm112.published115();

create or replace function hlm112.digest115(channels text[],cutoff timestamptz,zone_name text) returns jsonb language sql stable set search_path='' as $$
 with published as (
 select 'recipes' topic,r.title,r.slug,f.released from hlm112.feed115 f join public.recipes r on f.src='recipes' and r.id::text=f.id where r.active and r.recipe_published
 union all
 select case when exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id in ('winery','wine')) or exists(select from public.wines54 w where w.entry_id=e.id) then 'wine'
 when exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id in ('event','events','festival')) then 'events' else 'places' end,e.title,e.slug,f.released
 from hlm112.feed115 f join public.taste_entries e on f.src='taste_entries' and f.id=e.id::text where e.published)
 select coalesce(jsonb_agg(to_jsonb(p) order by released desc),'[]') from (select * from published
 where topic=any(channels) and released>=(((cutoff at time zone zone_name)-interval '7 days') at time zone zone_name) and released<cutoff order by released desc,slug limit 4) p
$$;
create or replace function hlm112.quiet115(p jsonb,t time) returns boolean language sql immutable set search_path='' as $$
 select case when not coalesce((p->>'quiet')::boolean,false) then false
 when (p->>'start')::time<(p->>'end')::time then t>=(p->>'start')::time and t<(p->>'end')::time
 else t>=(p->>'start')::time or t<(p->>'end')::time end
$$;
create or replace function public.personal115(action text default 'read',payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); p jsonb; z text; b jsonb; ch text[]; ver timestamptz;
begin
 if not exists(select from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())) then raise exception 'Forbidden';end if;
 if action='save' then
  z:=payload->>'zone'; p:=payload->'prefs';
  if length(payload::text)>9000 or not exists(select from pg_catalog.pg_timezone_names where name=z)
   or coalesce(p->>'start','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or coalesce(p->>'end','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or p->>'start'=p->>'end'
   or jsonb_typeof(p->'dates') is distinct from 'array' or jsonb_array_length(p->'dates')>30
   or exists(select from unnest(array['quiet','weekly','eve','birthday']) k where jsonb_typeof(p->k) is distinct from 'boolean') then raise exception 'Invalid';end if;
  for b in select * from jsonb_array_elements(p->'dates') loop
   if coalesce(length(trim(b->>'name')),0) not between 1 and 44 or coalesce(b->>'day','') !~ '^[0-9]{2}-[0-9]{2}$' then raise exception 'Invalid birthday';end if;
   perform ('2000-'||(b->>'day'))::date;
  end loop;
  insert into hlm112.settings115 as s values(me,z,p,clock_timestamp()) on conflict(person) do update set zone=excluded.zone,prefs=excluded.prefs,changed=excluded.changed
   where s.changed=(payload->>'version')::timestamptz;
  if not found then raise exception 'STALE';end if;
 elsif action='clear' then update hlm112.mail115 set hidden=true,item='{}' where person=me;
 elsif action='reset' then delete from hlm112.settings115 where person=me;
 elsif action is distinct from 'read' then raise exception 'Invalid';end if;
 select zone,prefs,changed into z,p,ver from hlm112.settings115 where person=me;
 select topics into ch from hlm112.interests where person=me;
 return jsonb_build_object('zone',z,'prefs',p,'version',ver,'topics',coalesce(ch,'{}'),'feed',hlm112.digest115(ch,now(),coalesce(z,'UTC')),
 'archive',coalesce((select jsonb_agg(to_jsonb(m) order by m.received desc) from
 (select item,received from hlm112.mail115 where person=me and not hidden and received>now()-interval '90 days' order by received desc limit 100) m),'[]'));
end $$;
revoke all on function public.personal115(text,jsonb) from public,anon,authenticated;
grant execute on function public.personal115(text,jsonb) to authenticated;
-- Device language is the language chosen when enabling push.
create or replace function hlm112.reminder115(person_id uuid,dev uuid,addr text,l text,p jsonb,z text,at_time timestamptz)
returns jsonb language plpgsql stable set search_path='' as $$
declare localtime115 timestamp:=at_time at time zone z; today date:=localtime115::date; idx int:=case l when 'de' then 1 when 'ro' then 3 else 2 end;
 key115 text; txt text; dest text; entries jsonb; channels text[]; cutoff timestamptz;
begin
 if p is null or localtime115::time<time '09:00' then return null;end if;
 key115:='eve-'||today;
 if (p->>'eve')::bool and not exists(select from hlm112.sent115 s where s.device=dev and s.key=key115)
 and exists(select from public.dinners81 d where (d.dinner_at at time zone z)::date=today+1 and d.notice102->>'kind' is distinct from 'cancel' and
 (d.owner_id=person_id or public.co100(d.id,person_id) or exists(select from public.dinner_guests81 g join public.dinner_delivery95 m on m.ticket=g.token
 where g.dinner=d.id and g.answer='yes' and (m.saved_by=person_id or m.recipient=addr)))) then
 txt:=(array['Morgen ist Dinner. Schau noch einmal ins Menü.','Dinner tomorrow. Check the menu.','Mâine ai o cină. Verifică meniul.'])[idx];dest:='/menu/dinner.html';
 else
  key115:='birthday-'||today;
  if (p->>'birthday')::bool and not exists(select from hlm112.sent115 s where s.device=dev and s.key=key115)
  and exists(select from jsonb_array_elements(p->'dates') b where b->>'day'=to_char(today,'MM-DD') or (b->>'day'='02-29' and to_char(today,'MM-DD')='02-28' and extract(day from today+1)=1)) then
   txt:=(array['Heute gibt es einen Geburtstag zu feiern.','There’s a birthday today.','Astăzi sărbătorim o zi de naștere.'])[idx];dest:='/masa-mea/index.html#dates115';
  else
   cutoff:=((today-((extract(isodow from today)::int)%7))+time '10:00') at time zone z;
   key115:='week-'||(cutoff at time zone z)::date;
   if not (p->>'weekly')::bool or at_time<cutoff or at_time>=cutoff+interval '24 hours' or exists(select from hlm112.sent115 s where s.device=dev and s.key=key115) then return null;end if;
   select topics into channels from hlm112.interests where person=person_id;
   entries:=hlm112.digest115(channels,cutoff,z);
   if jsonb_array_length(entries)=0 then return null;end if;
   txt:=(array['Neu diese Woche','New this week','Noutăți săptămâna aceasta'])[idx]||' · '||jsonb_array_length(entries)||' · '||left(entries->0->>'title',90);
   dest:='/masa-mea/index.html#archive115';
  end if;
 end if;
 return jsonb_build_object('id',key115,'title',case when entries is null then 'Hai la masă!' else 'Săptămâna în bucate' end,'body',txt,'path',dest,'entries',entries);
end $$;
-- Single-use, short-lived cron tickets. Only the server can exchange one for a batch.
create or replace function public.dispatch112(action text,payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r record; snap jsonb; kinds jsonb; batch jsonb:='[]'; pair jsonb; lock_id uuid; result jsonb; news jsonb; campaign_id uuid; archive115 jsonb; msgkey text;
begin
 if action='finish' then
  for result in select * from jsonb_array_elements(payload) loop
   if result->>'state'='ok' then
    insert into hlm112.mail115(person,key,item)
     select d.person,o.key,o.item from hlm112.out115 o join hlm112.devices d on d.id=o.device where o.lease=(result->>'lease')::uuid and d.lease=o.lease
     on conflict do nothing;
    insert into hlm112.sent115(device,key)
     select o.device,o.key from hlm112.out115 o join hlm112.devices d on d.id=o.device where o.lease=(result->>'lease')::uuid and d.lease=o.lease and o.key like any(array['eve-%','week-%','birthday-%'])
     on conflict do nothing;
   end if;
   delete from hlm112.out115 where lease=(result->>'lease')::uuid;
   update hlm112.deliveries set state=case when result->>'state'='ok' then 'ok' when result->>'state'='gone' or attempts>=4 then 'failed' else 'waiting' end,lease=null where lease=(result->>'lease')::uuid;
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
 delete from hlm112.mail115 where received<now()-interval '90 days';
 delete from hlm112.sent115 where sent<now()-interval '14 days';
 delete from hlm112.out115 o using hlm112.devices d where o.device=d.id and d.retry<=now();
 delete from hlm112.campaigns where due<now()-interval '90 days';
 update hlm112.deliveries a set lease=null where a.lease is not null and not exists(select from hlm112.devices z where z.lease=a.lease and z.retry>now());
 update hlm112.deliveries a set state='skipped' from hlm112.campaigns c where a.campaign=c.id and a.state='waiting' and a.lease is null and
 (c.stopped or c.due<now()-interval '1 day' or not exists(select from hlm112.devices z where z.id=a.device)
 or (c.audience<>'test' and not exists(select from hlm112.interests i join hlm112.devices z on z.person=i.person where z.id=a.device and c.topic=any(i.topics))));
 for r in select d.*,lower(u.email) as addr,settings.prefs,settings.zone from hlm112.devices d join auth.users u on u.id=d.person left join hlm112.settings115 settings on settings.person=d.person
  where d.retry<=now() and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
  order by d.retry for update of d skip locked loop
  if hlm112.quiet115(r.prefs,(now() at time zone r.zone)::time) then continue;end if;
  snap:=hlm112.snapshot(r.person,r.addr);
  select coalesce(jsonb_agg(distinct value),'[]') into kinds from jsonb_each_text(snap)
   where value<>'skip' and not (r.previous ? key);
  news:=null;campaign_id:=null;archive115:=null;
  if kinds='[]' and not r.welcome and payload->>'worker'='114' then
   select c.id,jsonb_build_object('id',c.id,'title',c.content->r.lang->>'title','body',c.content->r.lang->>'body','path',c.content->>'path','image',c.content->>'image')
   into campaign_id,news from hlm112.deliveries a join hlm112.campaigns c on c.id=a.campaign
   where a.device=r.id and a.state='waiting' and not c.stopped and c.due<=now()
   and (c.audience<>'dinner' or exists(select from hlm112.targets(c.actor,c.topic,'dinner',null,c.dinner) z where z.device_id=r.id))
   order by c.due limit 1 for update of a skip locked;
  end if;
  if kinds='[]' and not r.welcome and news is null and payload->>'worker'='114' then
   news:=hlm112.reminder115(r.person,r.id,r.addr,r.lang,r.prefs,r.zone,now());
  end if;
  if kinds='[]' and not r.welcome and news is null then
   if snap<>r.previous or r.lease is not null then update hlm112.devices set previous=snap,lease=null where id=r.id;end if;
   continue;
  end if;
  lock_id:=gen_random_uuid();
  if news is not null then
   archive115:=news;msgkey:=news->>'id';news:=news-'entries';
  elsif kinds<>'[]' then
   archive115:=jsonb_build_object('kinds',kinds,'path','/menu/dinner.html');
   msgkey:='dinner-'||md5(snap::text||kinds::text);
  end if;
  if archive115 is not null then
   insert into hlm112.out115 values(r.id,lock_id,msgkey,archive115) on conflict(device) do update set lease=excluded.lease,key=excluded.key,item=excluded.item;
  end if;
  if campaign_id is not null then
   update hlm112.deliveries set lease=lock_id,attempts=attempts+1 where campaign=campaign_id and device=r.id;
  end if;
  update hlm112.devices set lease=lock_id,retry=now()+interval '3 minutes' where id=r.id;
  batch:=batch||jsonb_build_object('lease',lock_id,'sub',r.sub,'snapshot',snap,'lang',r.lang,'kinds',kinds,'news',news);
  exit when jsonb_array_length(batch)>=30;
 end loop;
 return jsonb_build_object('batch',batch,'pair',case when batch<>'[]' then pair end);
end $$;
revoke all on function public.dispatch112(text,jsonb) from public,anon,authenticated;
grant execute on function public.dispatch112(text,jsonb) to service_role;
revoke all on all functions in schema hlm112 from public,anon,authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.personal115(text,jsonb)') as personal,has_function_privilege('anon','public.personal115(text,jsonb)','execute') as anonymous_access,
has_table_privilege('authenticated','hlm112.mail115','select') as direct_read,(select count(*) from pg_trigger where tgname='release115' and tgrelid in ('public.recipes'::regclass,'public.taste_entries'::regclass)) as triggers;
