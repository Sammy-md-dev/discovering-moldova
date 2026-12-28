-- Requires 095. Run after all earlier dinner migrations.
begin;
create table if not exists public.dinner_team100(
 dinner uuid primary key references public.dinners81 on delete cascade,
 revision uuid not null default gen_random_uuid(), invite uuid unique,
 address text, member_id uuid references auth.users on delete set null,
 co_name text, notify boolean not null default false, last_sent timestamptz,
 shopping text not null default '', kitchen text not null default ''
);
alter table public.dinner_team100 enable row level security;
revoke all on public.dinner_team100 from public,anon,authenticated;
create or replace function public.co100(event uuid, person uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select from public.dinner_team100 t join auth.users u on u.id=t.member_id where t.dinner=event and t.member_id=person and t.co_name is not null and u.deleted_at is null and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now()))
$$;
revoke all on function public.co100(uuid,uuid) from public,anon,authenticated;

create or replace function public.dinner_team100_rpc(action text, event_id uuid default null, payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); addr text; dest text:=lower(trim(payload->>'email')); d public.dinners81%rowtype; team public.dinner_team100%rowtype; nm text:=trim(payload->>'name'); dt timestamptz; patch jsonb;
begin
 select lower(email) into addr from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now());
 if addr is null then raise exception 'Forbidden';end if;
 if action='pending' then
  return (select coalesce(jsonb_agg(jsonb_build_object('id',e.id,'host',e.info->>'host','date',e.dinner_at,'invite',t.invite) order by e.dinner_at),'[]')
   from public.dinner_team100 t join public.dinners81 e on e.id=t.dinner where t.member_id=me and t.address=addr and t.co_name is null and e.dinner_at>now());
 end if;
 select * into d from public.dinners81 where id=event_id and (dinner_at>now() or (action in ('leave','revoke') and dinner_at>=now()-interval '14 days')) for update;
 if not found or length(payload::text)>40000 then raise exception 'EXPIRED';end if;
 if d.owner_id=me then insert into public.dinner_team100(dinner,revision) values(event_id,event_id) on conflict do nothing;end if;
 select * into team from public.dinner_team100 where dinner=event_id for update;
 if not found then raise exception 'Forbidden';end if;
 if action in ('accept','decline') then
  if team.member_id is distinct from me or team.address is distinct from addr or team.co_name is not null or team.invite is null or team.invite is distinct from (payload->>'invite')::uuid then raise exception 'Forbidden';end if;
  if action='accept' then
   if coalesce(length(nm),0) not between 1 and 80 then raise exception 'NAME';end if;
   update public.dinner_team100 set co_name=nm, notify=coalesce(payload->>'notify','false')='true',revision=gen_random_uuid() where dinner=event_id;
   return 'true';
  end if;
 elsif d.owner_id<>me and not public.co100(event_id,me) then raise exception 'Forbidden';
 elsif action<>'leave' and (payload->>'revision')::uuid is distinct from team.revision then raise exception 'STALE';
 end if;
 if action in ('decline','revoke','leave') then
  if (action='revoke' and d.owner_id<>me) or (action='leave' and (team.member_id is distinct from me or team.co_name is null)) then raise exception 'Forbidden';end if;
  update public.dinner_team100 set invite=null,address=null,member_id=null,co_name=null,notify=false,revision=gen_random_uuid() where dinner=event_id;
 elsif action='invite' and d.owner_id=me then
  if team.invite is not null or team.last_sent>now()-interval '2 minutes' then raise exception 'LIMIT';end if;
  if dest is null or dest=addr or length(dest)>254 or dest!~'^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$' then raise exception 'INVALID_EMAIL';end if;
  insert into public.dinner_limit95 as l(sender) values(me) on conflict(sender) do update
   set sent=case when l.since_at<now()-interval '1 day' then 1 else l.sent+1 end,
       since_at=case when l.since_at<now()-interval '1 day' then now() else l.since_at end
   where l.since_at<now()-interval '1 day' or l.sent<30;
  if not found then raise exception 'LIMIT';end if;

  update public.dinner_team100 set invite=gen_random_uuid(),address=dest,member_id=(select id from auth.users where lower(email)=dest and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and id<>me limit 1),revision=gen_random_uuid(),last_sent=now() where dinner=event_id;
  perform public.dinner_mail95(dest,'Hai la masă! · Co-Host','Einladung als Co-Host · Co-host invitation · Invitație de co-gazdă<br>Masa mea → Meine Dinner · My dinners · Cinele mele','https://hailamasa.md/menu/dinner.html?view=received');
 elsif action='edit' then
  dt:=(payload->>'date')::timestamptz;
  if dt is null or dt<=now() or dt>now()+interval '1 year' or length(coalesce(payload->>'place',''))>100 or length(coalesce(payload->>'message',''))>600 or length(coalesce(payload->>'wine',''))>300 then raise exception 'invalid';end if;
  patch:=jsonb_build_object('date',payload->>'date','place',payload->>'place','message',payload->>'message','wine',payload->>'wine');
  if payload ? 'menu' then
   if jsonb_typeof(payload->'menu') is distinct from 'array' or jsonb_typeof(payload->'ids') is distinct from 'array' or jsonb_typeof(payload->'sides') is distinct from 'array' or jsonb_array_length(payload->'menu') not between 1 and 60 or jsonb_array_length(payload->'ids') not between 1 and 60 then raise exception 'invalid';end if;
   patch:=patch||jsonb_build_object('menu',payload->'menu','ids',payload->'ids','sides',payload->'sides','optional',payload->'optional');
  end if;
  if length((d.info||patch)::text)>12000 then raise exception 'invalid';end if;
  update public.dinners81 set dinner_at=dt,info=info||patch where id=event_id;
  update public.dinner_team100 set revision=gen_random_uuid() where dinner=event_id;
 elsif action='plan' then
  if length(payload->>'shopping')>12000 or length(payload->>'kitchen')>4000 then raise exception 'invalid';end if;
  update public.dinner_team100 set shopping=coalesce(payload->>'shopping',''),kitchen=coalesce(payload->>'kitchen',''),revision=gen_random_uuid() where dinner=event_id;
 else raise exception 'Forbidden';end if;
 return 'true';
end $$;
revoke all on function public.dinner_team100_rpc(text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.dinner_team100_rpc(text,uuid,jsonb) to authenticated;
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
   where g.dinner=event_id and g.slot=(payload->>'slot')::int and exists(select from public.dinners81 where id=g.dinner and (owner_id=u or public.co100(event_id,u)));
 elsif action<>'list' then raise exception 'invalid action';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'info',d.info,'team',jsonb_build_object('owner',d.owner_id=u,'revision',coalesce(t.revision,d.id),'address',case when d.owner_id=u then t.address end,'name',case when t.member_id is not null then t.co_name end,'shopping',t.shopping,'kitchen',t.kitchen),'guests',
 (select jsonb_agg(to_jsonb(g)-'dinner' order by g.slot) from public.dinner_guests81 g where g.dinner=d.id))
 order by d.created_at desc),'[]'::jsonb) into result from public.dinners81 d left join public.dinner_team100 t on t.dinner=d.id where d.owner_id=u or public.co100(d.id,u);
 return result;
end $$;

create or replace function public.dinner_reply81(ticket uuid, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.dinners81%rowtype; g public.dinner_guests81%rowtype; a text; note text; patch100 jsonb;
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
 select d.info||jsonb_build_object('host',(d.info->>'host')||' & '||t.co_name) into patch100 from public.dinner_team100 t where t.dinner=d.id and t.co_name is not null and t.member_id is not null;
 return jsonb_build_object('info',coalesce(patch100,d.info)-'ids'-'sides'-'slots','mine',to_jsonb(g)-'dinner'-'token','past',now()>=d.dinner_at);
end $$;
revoke all on function public.dinner_host81(text,uuid,jsonb),public.dinner_reply81(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.dinner_host81(text,uuid,jsonb) to authenticated;
grant execute on function public.dinner_reply81(uuid,jsonb) to anon,authenticated;

create or replace function public.dinner_update95() returns trigger
language plpgsql security definer set search_path='' as $$
declare dest text; dt timestamptz; response text; allowed100 boolean;
begin
 if old.token<>new.token then
  delete from public.dinner_delivery95 where ticket in(old.token,new.token);
 elsif new.answer is distinct from old.answer and new.answer is not null then
  begin
   for dest,dt in select u.email,d.dinner_at from public.dinners81 d left join public.dinner_team100 t on t.dinner=d.id join auth.users u on u.id in(d.owner_id,t.member_id)
   where d.id=new.dinner and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false)
    and ((u.id=d.owner_id and coalesce(d.info->>'notify95','true')='true') or (u.id=t.member_id and t.co_name is not null and t.notify)) loop
   if dest is not null then
    if allowed100 is null then
    insert into public.dinner_delivery95(ticket,notified) values(new.token,now())
     on conflict(ticket) do update set notified=now() where dinner_delivery95.notified is null or dinner_delivery95.notified<now()-interval '2 minutes';
    allowed100:=found; end if;
    if allowed100 then
     response:=case new.answer when 'yes' then 'Zusage · Accepted · Confirmat' else 'Absage · Declined · Refuzat' end;
     perform public.dinner_mail95(dest,'Hai la masă! · '||response,response||' · #'||new.slot||' · '||to_char(dt at time zone 'UTC','YYYY-MM-DD HH24:MI')||' UTC','https://hailamasa.md/menu/dinner.html');
    end if;
   end if;
   end loop;
  exception when others then null; -- Delivery failure must not block an RSVP.
  end;
 end if;
 return new;
end $$;
revoke all on function public.dinner_update95() from public,anon,authenticated;
drop trigger if exists dinner_changes95 on public.dinner_guests81;
create trigger dinner_changes95 after update of answer,token on public.dinner_guests81
 for each row execute function public.dinner_update95();

create or replace function public.dinner_account95(action text default 'list',ticket_id uuid default null,recipient_email text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); addr text; visitor_id uuid; code95 uuid; g public.dinner_guests81%rowtype;
 dest text:=lower(trim(recipient_email)); request_id95 bigint; dt timestamptz; available boolean:=false;
begin
 if me is null then raise exception 'Forbidden';end if;
 if action='prepare' then
  if not exists(select from auth.users where id=me and is_anonymous is true) then raise exception 'Forbidden';end if;
  if not exists(select from public.dinners81 where owner_id=me and dinner_at>=now()-interval '14 days') then return null;end if;
  insert into public.dinner_claim95(visitor,expires) values(me,now()+interval '2 minutes')
   on conflict(visitor) do update set expires=excluded.expires,code=gen_random_uuid() returning code into code95;
  return to_jsonb(code95);
 end if;
 select lower(email) into addr from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now());
 if addr is null then raise exception 'Forbidden';end if;
 if action='claim' then
  delete from public.dinner_claim95 where code=ticket_id and expires>now() returning visitor into visitor_id;
  if visitor_id is null or not exists(select from auth.users where id=visitor_id and is_anonymous is true) then raise exception 'EXPIRED';end if;
  update public.dinners81 set owner_id=me where owner_id=visitor_id and dinner_at>=now()-interval '14 days';
  return to_jsonb(true);
 elsif action='save' then
  if not exists(select from public.dinner_guests81 x join public.dinners81 d on x.dinner=d.id where x.token=ticket_id and d.owner_id<>me and d.dinner_at>=now()-interval '14 days') then raise exception 'EXPIRED';end if;
  insert into public.dinner_delivery95(ticket,saved_by) values(ticket_id,me)
  on conflict(ticket) do update set saved_by=me where (dinner_delivery95.recipient is null or dinner_delivery95.recipient=addr) and (dinner_delivery95.saved_by is null or dinner_delivery95.saved_by=me);
  if not found then raise exception 'Forbidden';end if;
  return to_jsonb(true);
 elsif action='send' then
  if dest is null or length(dest)>254 or dest!~'^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$' then raise exception 'INVALID_EMAIL';end if;
  select x.* into g from public.dinner_guests81 x join public.dinners81 d on d.id=x.dinner
   where x.token=ticket_id and (d.owner_id=me or public.co100(d.id,me)) and d.dinner_at>now() for update of x;
  if not found then raise exception 'Forbidden';end if;
  if g.answer is not null or exists(select from public.dinner_delivery95 where ticket=ticket_id and (recipient<>dest or saved_by is not null)) then raise exception 'RENEW';end if;
  if exists(select from public.dinner_delivery95 where ticket=ticket_id and requested>now()-interval '2 minutes') then raise exception 'LIMIT';end if;
  insert into public.dinner_limit95 as l(sender) values(me) on conflict(sender) do update
   set sent=case when l.since_at<now()-interval '1 day' then 1 else l.sent+1 end,
       since_at=case when l.since_at<now()-interval '1 day' then now() else l.since_at end
   where l.since_at<now()-interval '1 day' or l.sent<30;
  if not found then raise exception 'LIMIT';end if;
  select dinner_at into dt from public.dinners81 where id=g.dinner;
  request_id95:=public.dinner_mail95(dest,'Hai la masă! · Einladung · Invitation · Invitație',
   'Einladung zum Dinner · Dinner invitation · Invitație la cină · '||to_char(dt at time zone 'UTC','YYYY-MM-DD HH24:MI')||' UTC',
   'https://hailamasa.md/menu/dinner.html#'||ticket_id);
  insert into public.dinner_delivery95(ticket,recipient,requested,request_id) values(ticket_id,dest,now(),request_id95)
   on conflict(ticket) do update set recipient=excluded.recipient,requested=now(),request_id=excluded.request_id;
  return to_jsonb(true);
 elsif action<>'list' or action is null then raise exception 'Invalid';end if;
 begin
  select exists(select from vault.decrypted_secrets where name='HLM_DINNER_RESEND_KEY' and nullif(trim(decrypted_secret),'') is not null) into available;
 exception when others then available:=false;end;
 return jsonb_build_object('mail',available,'received',(
 select coalesce(jsonb_agg(jsonb_build_object('ticket',x.token,'host',d.info->>'host','date',d.dinner_at,'menu',d.info->'menu','answer',x.answer) order by d.dinner_at),'[]')
 from public.dinner_delivery95 m join public.dinner_guests81 x on x.token=m.ticket join public.dinners81 d on d.id=x.dinner
 where (m.recipient=addr or m.saved_by=me) and d.dinner_at>=now()-interval '14 days'),
 'sent',(select coalesce(jsonb_agg(jsonb_build_object('ticket',m.ticket,'email',m.recipient,'state',case
 when r.status_code between 200 and 299 then 'accepted' when r.id is not null then 'error' when m.requested>now()-interval '90 seconds' then 'pending' else 'unknown' end)),'[]')
 from public.dinner_delivery95 m join public.dinner_guests81 x on x.token=m.ticket join public.dinners81 d on d.id=x.dinner
 left join net._http_response r on r.id=m.request_id where (d.owner_id=me or public.co100(d.id,me)) and m.recipient is not null and d.dinner_at>=now()-interval '14 days'));
end $$;
revoke all on function public.dinner_account95(text,uuid,text) from public,anon,authenticated;
grant execute on function public.dinner_account95(text,uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.dinner_team100_rpc(text,uuid,jsonb)') as cohost,
 has_function_privilege('anon','public.dinner_team100_rpc(text,uuid,jsonb)','execute') as anonymous_access,
 has_table_privilege('authenticated','public.dinner_team100','select') as direct_read;
