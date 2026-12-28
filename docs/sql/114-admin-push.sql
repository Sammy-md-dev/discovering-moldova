-- After 112. No opt-ins, campaigns or deliveries created on installation.
begin;
create table if not exists hlm112.interests(
 person uuid primary key references auth.users on delete cascade, topics text[] not null default '{}');
create table if not exists hlm112.campaigns(
 id uuid primary key, actor uuid references auth.users on delete set null, topic text not null,
 audience text not null, dinner uuid, content jsonb not null, due timestamptz not null,
 created timestamptz not null default now(), stopped boolean not null default false);
create table if not exists hlm112.deliveries(
 campaign uuid references hlm112.campaigns on delete cascade, device uuid,
 state text not null default 'waiting', lease uuid unique, attempts int not null default 0,
 primary key(campaign,device));
alter table hlm112.interests enable row level security;
alter table hlm112.campaigns enable row level security;
alter table hlm112.deliveries enable row level security;
revoke all on hlm112.interests,hlm112.campaigns,hlm112.deliveries from public,anon,authenticated;
create or replace function public.interests114(selected text[] default null) returns text[] language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid();
begin
 if not exists(select from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())) then raise exception 'Forbidden';end if;
 if selected is not null then
  insert into hlm112.interests values(me,array(select distinct k from unnest(selected) k where k in ('recipes','wine','places','events','community','app')))
  on conflict(person) do update set topics=excluded.topics;
 end if;
 return coalesce((select topics from hlm112.interests where person=me),'{}');
end $$;
revoke all on function public.interests114(text[]) from public,anon,authenticated;
grant execute on function public.interests114(text[]) to authenticated;

create or replace function hlm112.targets(actor_id uuid,channel text,scope text,email_address text,event_id uuid)
returns table(device_id uuid) language sql stable set search_path='' as $$
 select d.id from hlm112.devices d join auth.users u on u.id=d.person
 left join hlm112.interests i on i.person=d.person
 where u.deleted_at is null and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
 and ((scope='test' and u.id=actor_id) or (channel=any(i.topics) and (
 scope='all' or (scope='one' and lower(u.email)=lower(trim(email_address))) or
 (scope='dinner' and exists(
 select from public.dinners81 e join public.dinner_guests81 g on g.dinner=e.id join public.dinner_delivery95 m on m.ticket=g.token
 where e.id=event_id and (e.owner_id=actor_id or public.co100(e.id,actor_id)) and e.dinner_at>now() and (e.notice102->>'kind') is distinct from 'cancel' and g.answer='yes'
 and (m.saved_by=u.id or m.recipient=lower(u.email)))))))
$$;

create or replace function public.admin_push114(action text,payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); ch text:=payload->>'topic'; scope text:=payload->>'audience'; ev uuid:=nullif(payload->>'dinner','')::uuid;
 msg jsonb:=payload->'content'; cid uuid:=nullif(payload->>'id','')::uuid; dt timestamptz:=coalesce((payload->>'due')::timestamptz,now()); targets uuid[]; l text;
begin
 if me is null or public.is_admin() is not true then raise exception 'Forbidden' using errcode='42501';end if;
 if action='history' then
  return (select coalesce(jsonb_agg(to_jsonb(h) order by h.created desc),'[]') from (
   select c.id,c.created,c.due,c.stopped,c.topic,c.audience,c.content->'de'->>'title' as title,
   count(*) as total,count(*) filter(where d.state='ok') as accepted,count(*) filter(where d.state='waiting') as pending,
   count(*) filter(where d.state='failed') as failed,count(*) filter(where d.state='skipped') as skipped
   from hlm112.campaigns c join hlm112.deliveries d on d.campaign=c.id group by c.id order by c.created desc limit 50) h);
 end if;
 if action='stop' then
  update hlm112.campaigns set stopped=true where id=cid;
  update hlm112.deliveries set state='skipped' where campaign=cid and state='waiting' and lease is null;
  return '{}';
 end if;
 if coalesce(ch,'') not in ('recipes','wine','places','events','community','app') or coalesce(scope,'') not in ('all','test','one','dinner') then raise exception 'Invalid';end if;
 select array_agg(device_id) into targets from hlm112.targets(me,ch,scope,payload->>'email',ev);
 if action='count' then return jsonb_build_object('count',coalesce(cardinality(targets),0));end if;
 if action is distinct from 'queue' or cid is null or targets is null or cardinality(targets) is distinct from (payload->>'count')::int
 or dt<now()-interval '1 minute' or dt>now()+interval '90 days' or msg is null or length(msg::text)>9000 then raise exception 'Invalid';end if;
 foreach l in array array['de','en','ro'] loop
  if coalesce(length(trim(msg->l->>'title')),0) not between 1 and 75 or coalesce(length(trim(msg->l->>'body')),0) not between 1 and 200 then raise exception 'Invalid text';end if;
 end loop;
 if coalesce(msg->>'path','') !~ '^/([a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]*(\.html)?([?#][a-zA-Z0-9_&=%#.-]*)?$'
 or (coalesce(msg->>'image','')<>'' and msg->>'image' !~ '^/([a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$')
 or length(msg->>'path')>300 or length(msg->>'image')>240 then raise exception 'Invalid link';end if;
 insert into hlm112.campaigns(id,actor,topic,audience,dinner,content,due) values(cid,me,ch,scope,ev,msg,dt) on conflict do nothing;
 if found then insert into hlm112.deliveries(campaign,device) select cid,x from unnest(targets) x;end if;
 return jsonb_build_object('id',cid);
end $$;
revoke all on function public.admin_push114(text,jsonb) from public,anon,authenticated;
grant execute on function public.admin_push114(text,jsonb) to authenticated;
-- Single-use, short-lived cron tickets. Only the server can exchange one for a batch.
create or replace function public.dispatch112(action text,payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r record; snap jsonb; kinds jsonb; batch jsonb:='[]'; pair jsonb; lock_id uuid; result jsonb; news jsonb; campaign_id uuid;
begin
 if action='finish' then
  for result in select * from jsonb_array_elements(payload) loop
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
 delete from hlm112.campaigns where due<now()-interval '90 days';
 update hlm112.deliveries a set lease=null where a.lease is not null and not exists(select from hlm112.devices z where z.lease=a.lease and z.retry>now());
 update hlm112.deliveries a set state='skipped' from hlm112.campaigns c where a.campaign=c.id and a.state='waiting' and a.lease is null and
 (c.stopped or c.due<now()-interval '1 day' or not exists(select from hlm112.devices z where z.id=a.device)
 or (c.audience<>'test' and not exists(select from hlm112.interests i join hlm112.devices z on z.person=i.person where z.id=a.device and c.topic=any(i.topics))));
 for r in select d.*,lower(u.email) as addr from hlm112.devices d join auth.users u on u.id=d.person
  where d.retry<=now() and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
  order by d.retry for update of d skip locked loop
  snap:=hlm112.snapshot(r.person,r.addr);
  select coalesce(jsonb_agg(distinct value),'[]') into kinds from jsonb_each_text(snap)
   where value<>'skip' and not (r.previous ? key);
  news:=null;
  if kinds='[]' and not r.welcome and payload->>'worker'='114' then
   select c.id,jsonb_build_object('id',c.id,'title',c.content->r.lang->>'title','body',c.content->r.lang->>'body','path',c.content->>'path','image',c.content->>'image')
   into campaign_id,news from hlm112.deliveries a join hlm112.campaigns c on c.id=a.campaign
   where a.device=r.id and a.state='waiting' and not c.stopped and c.due<=now()
   and (c.audience<>'dinner' or exists(select from hlm112.targets(c.actor,c.topic,'dinner',null,c.dinner) z where z.device_id=r.id))
   order by c.due limit 1 for update of a skip locked;
  end if;
  if kinds='[]' and not r.welcome and news is null then
   if snap<>r.previous or r.lease is not null then update hlm112.devices set previous=snap,lease=null where id=r.id;end if;
   continue;
  end if;
  lock_id:=gen_random_uuid();
  if news is not null then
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
select to_regprocedure('public.admin_push114(text,jsonb)') as admin_push,to_regprocedure('public.interests114(text[])') as interests,has_function_privilege('anon','public.admin_push114(text,jsonb)','execute') as anonymous_access;