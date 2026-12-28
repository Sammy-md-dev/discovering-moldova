-- 054 | Personal wine guide. Apply after 053. No example wines or endorsements.
begin;
do $$
declare typ text;
begin
 select atttypid::regtype::text into strict typ from pg_attribute where attrelid='public.taste_entries'::regclass and attname='id';
 execute format('create table if not exists public.wines54(
 entry_id %s primary key references public.taste_entries(id) on delete cascade,
 vintage text check(length(vintage)<=16), grapes text check(length(grapes)<=160))',typ);
 execute format('create table if not exists public.wine_places54(
 wine_id %1$s references public.wines54(entry_id) on delete cascade,
 place_id %1$s references public.taste_entries(id) on delete cascade,
 purpose text check(purpose in (''winery'',''buy'',''drink'')),
 primary key(wine_id,place_id,purpose), check(wine_id<>place_id))',typ);
end $$;
create unique index if not exists wine_producer54 on public.wine_places54(wine_id) where purpose='winery';
alter table public.wines54 enable row level security;
alter table public.wine_places54 enable row level security;
revoke all on public.wines54,public.wine_places54 from public,anon,authenticated;
drop trigger if exists audit53 on public.wines54;
create trigger audit53 after insert or update or delete on public.wines54 for each row execute function public.capture53('taste','vintage grapes','entry_id','');
drop trigger if exists audit53 on public.wine_places54;
create trigger audit53 after insert or update or delete on public.wine_places54 for each row execute function public.capture53('taste','purpose place_id','wine_id place_id purpose','');

create or replace function public.wine_data54(private_mode boolean, target text)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',w.entry_id::text,'vintage',w.vintage,'grapes',w.grapes,
 'places',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id::text,'purpose',l.purpose) order by l.purpose,p.id),'[]')
 from public.wine_places54 l join public.taste_entries p on p.id=l.place_id
 where l.wine_id=w.entry_id and (private_mode or (p.published and p.entry_type='place')))) order by w.entry_id),'[]')
 from public.wines54 w join public.taste_entries e on e.id=w.entry_id
 where (target is null or e.id::text=target) and (private_mode or (e.published and e.entry_type='product'))
$$;
revoke all on function public.wine_data54(boolean,text) from public,anon,authenticated;
create or replace function public.wine_guide54() returns jsonb language sql stable security definer set search_path='' as $$
 select public.wine_data54(false,null)
$$;
revoke all on function public.wine_guide54() from public;
grant execute on function public.wine_guide54() to anon,authenticated;

create or replace function public.admin_editor54(p_kind text,p_id text default null,p_changes jsonb default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 base jsonb; profile jsonb; result jsonb; wine jsonb; link jsonb; expected text;
 wid public.taste_entries.id%type; pid public.taste_entries.id%type;
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 if p_kind is distinct from 'taste' then raise exception 'Invalid module';end if;
 if p_id is null then
  return public.admin_editor47('taste',null,null,null)||jsonb_build_object('places',
    (select coalesce(jsonb_agg(jsonb_build_object('id',e.id::text,'title',e.title,'address',e.address,'published',e.published,
     'winery',exists(select 1 from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery')) order by e.title),'[]')
     from public.taste_entries e where e.entry_type='place'));
 end if;
 base:=public.admin_editor47('taste',p_id,null,null);
 profile:=public.wine_data54(true,p_id)->0;
 expected:=(base->>'version')||':'||md5(coalesce(profile::text,''));
 if p_changes is null then return base||jsonb_build_object('wine',profile,'version',expected);end if;
 if expected is distinct from p_version then raise exception 'STALE';end if;
 wine:=nullif(p_changes->'wine','null'::jsonb);
 if profile is not null and wine is null then raise exception 'Missing wine data';end if;
 result:=public.admin_editor47('taste',p_id,p_changes-'wine',base->>'version');
 select id into strict wid from public.taste_entries where id::text=result->>'id';
 if wine is not null then
  if (p_changes#>>'{taste_entries,entry_type}') is distinct from 'product' or jsonb_typeof(wine->'places') is distinct from 'array' then raise exception 'Invalid wine';end if;
  insert into public.wines54 values(wid,nullif(trim(wine->>'vintage'),''),nullif(trim(wine->>'grapes'),''))
  on conflict(entry_id) do update set vintage=excluded.vintage,grapes=excluded.grapes;
  delete from public.wine_places54 where wine_id=wid;
  for link in select value from jsonb_array_elements(wine->'places') loop
   select e.id into strict pid from public.taste_entries e where e.id::text=link->>'id' and e.entry_type='place'
    and (link->>'purpose'<>'winery' or exists(select 1 from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery')) for share;
   insert into public.wine_places54 values(wid,pid,link->>'purpose');
  end loop;
 end if;
 if exists(select from public.wine_places54 l join public.taste_entries e on l.place_id=e.id where e.id=wid and
 (e.entry_type is distinct from 'place' or (l.purpose='winery' and not exists(select from public.taste_entry_categories c where c.entry_id=wid and c.category_id='winery'))))
 then raise exception 'Place linked to wine';end if;
 return result;
end $$;
revoke all on function public.admin_editor54(text,text,jsonb,text) from public,anon;
grant execute on function public.admin_editor54(text,text,jsonb,text) to authenticated;
commit;
select to_regprocedure('public.admin_editor54(text,text,jsonb,text)') as editor,to_regprocedure('public.wine_guide54()') as guide,
 (select count(*) from pg_trigger where tgfoid='public.capture53()'::regprocedure and tgenabled='O') as triggers;
