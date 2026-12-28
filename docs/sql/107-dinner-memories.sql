-- After 091 and 106. Guest scores live only as long as their invitation.
begin;
alter table public.dinner_guests81 add column if not exists ratings107 jsonb not null default '[]';
create or replace function public.clear_ratings107() returns trigger language plpgsql set search_path='' as $$
begin
 if new.token is distinct from old.token or new.answer is distinct from 'yes' then new.ratings107:='[]';end if;
 return new;
end $$;
revoke all on function public.clear_ratings107() from public,anon,authenticated;
drop trigger if exists clear_ratings107 on public.dinner_guests81;
create trigger clear_ratings107 before update on public.dinner_guests81 for each row execute function public.clear_ratings107();
create or replace function public.dinner_reply81(ticket uuid, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.dinners81%rowtype; g public.dinner_guests81%rowtype; a text; note text; patch100 jsonb;
begin
 select * into d from public.dinners81 where id=(select dinner from public.dinner_guests81 where token=ticket) and dinner_at>=now()-interval '14 days' for share;
 if not found then return null;end if;
 select * into g from public.dinner_guests81 where token=ticket for update;
 if not found then return null;end if;
 if payload is not null then
  if d.notice102->>'kind'='cancel' and payload->>'action' is distinct from 'forget' then raise exception 'closed';end if;
  if payload->>'action'='reply' and d.notice102 is not null and (payload->>'notice') is distinct from (d.notice102->>'id') then raise exception 'RELOAD102';end if;
  if length(payload::text)>6000 then raise exception 'invalid size';end if;
  if payload->>'action'='feedback' and now()>=d.dinner_at and g.answer='yes' then
   if payload ? 'ratings107' then
    if jsonb_typeof(payload->'ratings107') is distinct from 'array' or jsonb_array_length(payload->'ratings107')<>jsonb_array_length(d.info->'menu') then raise exception 'INVALID';end if;
    if exists(select from jsonb_array_elements(payload->'ratings107') v where v not in ('null'::jsonb,'1','2','3','4','5')) then raise exception 'INVALID';end if;
   end if;
   update public.dinner_guests81 set ratings107=coalesce(payload->'ratings107',ratings107),feedback=nullif(left(trim(payload->>'feedback'),600),'') where token=ticket returning * into g;
  elsif payload->>'action'='forget' then
   update public.dinner_guests81 set again102=false,display_name=null,answer=null,partner=false,dietary=null,consent_at=null,feedback=null where token=ticket returning * into g;
  elsif payload->>'action'='reply' and now()<d.dinner_at then
   a:=payload->>'answer';
   note:=case when a='yes' then nullif(trim(payload->>'dietary'),'') end;
   if a is null or a not in('yes','no') or coalesce(length(trim(payload->>'name')),0) not between 1 and 60
    or length(note)>300 or (note is not null and (payload->>'consent') is distinct from 'true') then raise exception 'invalid reply';end if;
   update public.dinner_guests81 set again102=false,display_name=trim(payload->>'name'),answer=a,partner=(a='yes' and coalesce(payload->>'partner','false')='true'),
    dietary=note,consent_at=case when note is not null then now() end where token=ticket returning * into g;
  else raise exception 'closed';end if;
 end if;
 select d.info||jsonb_build_object('host',(d.info->>'host')||' & '||t.co_name) into patch100 from public.dinner_team100 t where t.dinner=d.id and t.co_name is not null and t.member_id is not null;
 return jsonb_build_object('notice',d.notice102,'info',coalesce(patch100,d.info)-'ids'-'sides'-'slots','mine',to_jsonb(g)-'dinner'-'token','past',now()>=d.dinner_at);
end $$;

revoke all on function public.dinner_reply81(uuid,jsonb) from public;
grant execute on function public.dinner_reply81(uuid,jsonb) to anon,authenticated;

create table if not exists public.memories107(
 dinner uuid primary key references public.dinners81(id) on delete cascade,
 revision uuid not null, wine text not null, photo text not null
);
alter table public.memories107 enable row level security;
revoke all on public.memories107 from public,anon,authenticated;

create or replace function public.memory107(event_id uuid,action text default 'read',payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid(); d public.dinners81%rowtype; m public.memories107%rowtype; j public.masa_private91%rowtype;
 row_id text:='dinner-'||event_id::text; memo jsonb; ratings jsonb; dishes jsonb; newrev uuid;
 image text; wine_name text; people int; next_time text; notes text;
begin
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())) then raise exception 'Forbidden';end if;
 select * into d from public.dinners81 where id=event_id and dinner_at between now()-interval '14 days' and now()
 and notice102->>'kind' is distinct from 'cancel' for update;
 if not found or (d.owner_id is distinct from me and public.co100(event_id,me) is not true) then raise exception 'Forbidden';end if;
 select * into m from public.memories107 where dinner=event_id;
 select * into j from public.masa_private91 where owner_id=me and item='journal:'||row_id for update;
 select 1+count(*)::int+case when exists(select from public.dinner_team100 t where t.dinner=event_id and public.co100(event_id,t.member_id)) then 1 else 0 end
 into people from public.dinner_guests81 where dinner=event_id and answer='yes';
 select jsonb_agg(jsonb_build_object('average',score,'count',votes) order by pos) into ratings
 from (select pos,round(avg((g.ratings107->>(pos-1))::numeric),1) score,count(g.ratings107->>(pos-1)) votes
 from generate_series(1,jsonb_array_length(d.info->'menu')) pos left join public.dinner_guests81 g on g.dinner=event_id and g.answer='yes' group by pos) stats;
 if action='save' then
  if m.revision is distinct from (payload->>'revision')::uuid or j.revision is distinct from (payload->>'journal')::uuid then raise exception 'STALE';end if;
  image:=coalesce(payload->>'photo',m.photo,'');wine_name:=btrim(coalesce(payload->>'wine',''));
  notes:=btrim(coalesce(payload->>'notes',''));next_time:=btrim(coalesce(payload->>'next',''));
  if length(wine_name)>300 or length(notes)>1500 or length(next_time)>1000 or length(image)>2000000 or
   (image<>'' and (image not like 'data:image/jpeg;base64,/9j/%' or substring(image from 24)~'[^A-Za-z0-9+/=]')) then raise exception 'INVALID';end if;
  if m.dinner is null or image<>m.photo or wine_name<>m.wine then
   insert into public.memories107 values(event_id,gen_random_uuid(),wine_name,image) on conflict(dinner)
    do update set revision=excluded.revision,wine=excluded.wine,photo=excluded.photo returning * into m;
  end if;
  memo:=jsonb_build_object('notes',notes,'next',next_time,'ratings',ratings,'photo',image,'ids',d.info->'ids',
   'sides',coalesce(d.info->'sides','[]'),'optional',d.info->'optional','people',people);
  select jsonb_agg(jsonb_build_object('slug','','title',name,'count',people,'notes','','next','','taste','') order by pos)
   into dishes from jsonb_array_elements_text(d.info->'menu') with ordinality as x(name,pos);
  newrev:=gen_random_uuid();
  if j.revision is null then
   insert into public.masa_private91(owner_id,item,revision,payload) values(me,'journal:'||row_id,newrev,
    jsonb_build_object('photos','[]'::jsonb,'data',jsonb_build_object('id',row_id,'date',floor(extract(epoch from d.dinner_at)*1000),
    'dishes',dishes,'people','','wine',wine_name,'plan','','actual','','images',0,'memory107',memo)));
  else
   update public.masa_private91 set revision=newrev,payload=jsonb_set(j.payload,'{data}',(j.payload->'data')||jsonb_build_object('memory107',memo,'wine',wine_name))
    where owner_id=me and item='journal:'||row_id;
  end if;
  j.revision:=newrev;
 elsif action='read' then
  memo:=j.payload#>'{data,memory107}';
 else raise exception 'INVALID';end if;
 return jsonb_build_object('revision',m.revision,'journal',j.revision,'wine',m.wine,'photo',m.photo,
  'notes',memo->>'notes','next',memo->>'next','ratings',ratings);
end $$;
revoke all on function public.memory107(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.memory107(uuid,text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.memory107(uuid,text,jsonb)') as memory,
has_function_privilege('anon','public.memory107(uuid,text,jsonb)','execute') as anonymous_access,
has_table_privilege('authenticated','public.memories107','select') as direct_read;
