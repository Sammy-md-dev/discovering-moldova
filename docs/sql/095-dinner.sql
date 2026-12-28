-- Run in Supabase SQL Editor. Includes the original 081 for new installations.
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

create extension if not exists pg_net with schema extensions;
create table if not exists public.dinner_delivery95(
 ticket uuid primary key references public.dinner_guests81(token) on delete cascade on update cascade,
 recipient text, saved_by uuid references auth.users(id) on delete set null,
 requested timestamptz, request_id bigint, notified timestamptz
);
create table if not exists public.dinner_claim95(
 visitor uuid primary key references auth.users(id) on delete cascade,
 code uuid unique not null default gen_random_uuid(), expires timestamptz not null
);
create table if not exists public.dinner_limit95(
 sender uuid primary key references auth.users(id) on delete cascade,
 since_at timestamptz not null default now(), sent integer not null default 1
);
alter table public.dinner_delivery95 enable row level security;
alter table public.dinner_claim95 enable row level security;
alter table public.dinner_limit95 enable row level security;
revoke all on public.dinner_delivery95,public.dinner_claim95,public.dinner_limit95 from public,anon,authenticated;

-- Only called within the functions below. Never expose a general mail relay.
create or replace function public.dinner_mail95(dest text,subject_line text,caption text,target text)
returns bigint language plpgsql security invoker set search_path='' as $$
declare secret_key text; req bigint;
begin
 if exists(select from pg_roles where rolname in ('anon','authenticated') and
  (has_table_privilege(oid,'net.http_request_queue','select') or has_table_privilege(oid,'vault.decrypted_secrets','select'))) then
  raise exception 'MAIL_PERMISSIONS';
 end if;
 select decrypted_secret into secret_key from vault.decrypted_secrets where name='HLM_DINNER_RESEND_KEY' limit 1;
 if nullif(trim(secret_key),'') is null then raise exception 'MAIL_SETUP';end if;
 select net.http_post(url:='https://api.resend.com/emails',
 headers:=jsonb_build_object('Authorization','Bearer '||trim(secret_key),'Content-Type','application/json'),
 body:=jsonb_build_object('from','Hai la masă! <noreply@hailamasa.md>','to',jsonb_build_array(dest),
 'subject',subject_line,'html','<div style="background:#123c38;color:#fff4db;text-align:center;padding:30px;font:17px Arial"><h1 style="color:#e5ca86;font-family:Georgia">Hai la masă!</h1><p style="color:#e5ca86">◇ ◆ ◇ ◆ ◇</p><p>'||caption||'</p><p style="padding:18px"><a style="color:white;background:#742348;border:1px solid #e5ca86;padding:13px;border-radius:8px" href="'||target||'">Masa mea →</a></p><p style="font-size:13px">Privater Link · Private link · Link privat</p><i>Culture grows when we share it.</i></div>',
 'text',caption||E'\n'||target),timeout_milliseconds:=8000) into req;
 return req;
end $$;
revoke all on function public.dinner_mail95(text,text,text,text) from public,anon,authenticated;

create or replace function public.dinner_update95() returns trigger
language plpgsql security definer set search_path='' as $$
declare dest text; dt timestamptz; response text;
begin
 if old.token<>new.token then
  delete from public.dinner_delivery95 where ticket in(old.token,new.token);
 elsif new.answer is distinct from old.answer and new.answer is not null then
  begin
   select u.email,d.dinner_at into dest,dt from public.dinners81 d join auth.users u on u.id=d.owner_id
   where d.id=new.dinner and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false)
    and coalesce(d.info->>'notify95','true')='true';
   if dest is not null then
    insert into public.dinner_delivery95(ticket,notified) values(new.token,now())
     on conflict(ticket) do update set notified=now() where dinner_delivery95.notified is null or dinner_delivery95.notified<now()-interval '2 minutes';
    if found then
     response:=case new.answer when 'yes' then 'Zusage · Accepted · Confirmat' else 'Absage · Declined · Refuzat' end;
     perform public.dinner_mail95(dest,'Hai la masă! · '||response,response||' · #'||new.slot||' · '||to_char(dt at time zone 'UTC','YYYY-MM-DD HH24:MI')||' UTC','https://hailamasa.md/menu/dinner.html');
    end if;
   end if;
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
   where x.token=ticket_id and d.owner_id=me and d.dinner_at>now() for update of x;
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
 left join net._http_response r on r.id=m.request_id where d.owner_id=me and m.recipient is not null and d.dinner_at>=now()-interval '14 days'));
end $$;
revoke all on function public.dinner_account95(text,uuid,text) from public,anon,authenticated;
grant execute on function public.dinner_account95(text,uuid,text) to authenticated;
commit;
select to_regprocedure('public.dinner_account95(text,uuid,text)') as dinner_account,
 has_function_privilege('anon','public.dinner_account95(text,uuid,text)','execute') as anon_account,
 exists(select from vault.decrypted_secrets where name='HLM_DINNER_RESEND_KEY' and nullif(trim(decrypted_secret),'') is not null) as mail_key;
