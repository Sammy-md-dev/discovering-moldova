-- 058 | Restaurant favourites and producer tasting summaries. Apply after 057.
begin;
do $$
declare typ text;
begin
 select atttypid::regtype::text into strict typ from pg_attribute where attrelid='public.taste_entries'::regclass and attname='id';
 execute format('create table if not exists public.guide58(entry_id %s primary key references public.taste_entries(id) on delete cascade, dishes jsonb not null default ''[]'', tasting jsonb)',typ);
end $$;
alter table public.guide58 enable row level security;
revoke all on public.guide58 from public,anon,authenticated;
drop trigger if exists audit53 on public.guide58;
create trigger audit53 after insert or update or delete on public.guide58 for each row execute function public.capture53('taste','','entry_id','dishes tasting');

-- Editorial summaries of the linked producers' descriptions. Do not infer the tasted vintage.
insert into public.guide58(entry_id,tasting)
select e.id,jsonb_build_object('year',v.yr,'source',v.url,'de',v.de,'en',v.en,'ro',v.ro)
from (values
 ('carpe-diem-bad-boys','2019','https://www.carpediem.md/our-wines/bad-boys',
 'Carpe Diem beschreibt Schwarzkirschen und dunkle Beeren mit Pfeffer und Vanille. Am Gaumen kommen Maulbeere und Kakao hinzu. Der Abgang ist lang und samtig.',
 'Carpe Diem describes dark cherries and berries with pepper and vanilla. Mulberry and cocoa come through on the palate before a lingering, silky finish.',
 'Carpe Diem descrie cireșe negre și fructe de pădure cu accente de piper și vanilie. În gust apar dude și cacao, iar finalul este lung și catifelat.'),
 ('chateau-cojusna-enigma-2012','2012','https://cojusna.com/product/2012-enigma/',
 'Château Cojușna beschreibt ein kräftiges Rubinrot mit ziegelroten Nuancen. Der Duft erinnert an reife Sauerkirschen, Schokolade und Vanille. Der Wein wirkt weich und samtig und klingt lange nach.',
 'Château Cojușna describes a deep ruby wine with brick-red highlights. Ripe sour cherry, chocolate and vanilla give way to a soft texture and a long finish.',
 'Château Cojușna descrie un vin rubiniu cu reflexe cărămizii. Aromele de vișine coapte se împletesc cu ciocolată și vanilie. Gustul este catifelat, cu un final persistent.')
) v(slug,yr,url,de,en,ro) join public.taste_entries e on e.slug=v.slug join public.wines54 w on w.entry_id=e.id
on conflict(entry_id) do nothing;

create or replace function public.admin_editor58(p_kind text,p_id text default null,p_changes jsonb default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare b jsonb; extra jsonb; ver text; result jsonb; d jsonb; n jsonb; ds jsonb; k text;
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 b:=public.admin_editor54(p_kind,p_id,null,null);
 if p_id is null then return b||jsonb_build_object('bottles',(select coalesce(jsonb_agg(jsonb_build_object('id',e.id::text,'title',e.title,'published',e.published) order by e.title),'[]') from public.wines54 w join public.taste_entries e on e.id=w.entry_id));end if;
 select jsonb_build_object('dishes',dishes,'tasting',tasting) into extra from public.guide58 where entry_id::text=p_id;
 extra:=coalesce(extra,'{"dishes":[],"tasting":null}'::jsonb);
 ver:='58:'||(b->>'version')||':'||md5(extra::text);
 if p_changes is null then return b||jsonb_build_object('guide',extra,'version',ver);end if;
 if p_version is distinct from ver then raise exception 'STALE';end if;
 ds:=p_changes#>'{guide,dishes}';n:=nullif(p_changes#>'{guide,tasting}','null');
 if jsonb_typeof(ds) is distinct from 'array' or jsonb_array_length(ds)>100 then raise exception 'Invalid dishes';end if;
 if n is not null and (not exists(select from public.wines54 where entry_id::text=p_id) and nullif(p_changes->'wine','null') is null
 or coalesce(n->>'source','') !~ '^https://[^[:space:]]+$' or coalesce(n->>'year','') !~ '^([0-9]{4}|NV)$'
 or concat(n->>'de',n->>'en',n->>'ro')='') then raise exception 'Check tasting source, year and text';end if;
 for d in select value from jsonb_array_elements(ds) loop
  if nullif(trim(d->>'name'),'') is null or jsonb_typeof(d->'wines') is distinct from 'array' then raise exception 'Check dish';end if;
  if coalesce(d->>'photo','')<>'' and d->>'photo' !~ '^https://deetcscjutufirrstphv[.]supabase[.]co/storage/v1/object/authenticated/hlm-photos/[a-f0-9-]{36}[.]jpg$' then raise exception 'Select an uploaded dish photo';end if;
  perform nullif(d->>'date','')::date;
  if nullif(d->>'price','')::numeric<0 then raise exception 'Invalid price';end if;
  if coalesce(d->>'recipe','')<>'' and not exists(select from public.recipes where id::text=d->>'recipe') then raise exception 'Invalid recipe';end if;
  for k in select jsonb_array_elements_text(d->'wines') loop
   if not exists(select from public.wines54 where entry_id::text=k) then raise exception 'Invalid pairing';end if;
  end loop;
 end loop;
 result:=public.admin_editor54(p_kind,p_id,p_changes-'guide',b->>'version');
 if ds<>'[]' and not exists(select from public.taste_entries where id::text=result->>'id' and entry_type='place') then raise exception 'Dishes require a place';end if;
 if extra is distinct from p_changes->'guide' then
 insert into public.guide58(entry_id,dishes,tasting) select id,ds,n from public.taste_entries where id::text=result->>'id'
 on conflict(entry_id) do update set dishes=excluded.dishes,tasting=excluded.tasting;
 end if;
 return result;
end $$;
revoke all on function public.admin_editor58(text,text,jsonb,text) from public,anon;
grant execute on function public.admin_editor58(text,text,jsonb,text) to authenticated;

create or replace function public.favourites58() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',e.id::text,'slug',e.slug,'title',e.title,
 'tasting',case when e.entry_type='product' and (nullif(w.vintage,'') is null or w.vintage=g.tasting->>'year') then g.tasting end,
 'dishes',(select coalesce(jsonb_agg((d-'recipe'-'wines')||jsonb_build_object(
 'recipe',case when r.id is not null then jsonb_build_object('slug',r.slug,'title',r.title,'editor',r.editor_page) end,
 'wines',(select coalesce(jsonb_agg(jsonb_build_object('id',v.id::text,'title',v.title,'slug',v.slug)),'[]')
 from public.wines54 a join public.taste_entries v on v.id=a.entry_id where v.published and v.entry_type='product' and (d->'wines') ? v.id::text)
 )),'[]') from jsonb_array_elements(g.dishes) d left join public.recipes r on r.id::text=d->>'recipe' and r.active and r.recipe_published and r.has_recipe_page where e.entry_type='place')
 )),'[]') from public.guide58 g join public.taste_entries e on e.id=g.entry_id left join public.wines54 w on w.entry_id=e.id where e.published
$$;
revoke all on function public.favourites58() from public;
grant execute on function public.favourites58() to anon,authenticated;
create or replace function public.hlm_photo_visible47(object_name text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.recipes r where r.active and r.recipe_published and r.cover_url='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||object_name)
 or exists(select from public.taste_entries e where e.published and e.image_url='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||object_name)
 or exists(select from public.taste_media m join public.taste_entries e on e.id=m.entry_id
 where e.published and m.published and m.media_type='image' and m.media_url='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||object_name)
 or exists(select from public.guide58 g join public.taste_entries e on e.id=g.entry_id cross join lateral jsonb_array_elements(g.dishes) d where e.published and e.entry_type='place' and d->>'photo'='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||object_name);
$$;


create or replace function public.hlm_photo_uses48(p_name text)
returns jsonb language sql stable security definer set search_path='' as $$
 with photo as (select 'https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||p_name as url),
 refs as (
 select 'recipes' as kind,r.title as label,r.recipe_published and r.active as visible from public.recipes r,photo p where r.cover_url=p.url
 union all select 'taste',e.title,e.published from public.taste_entries e,photo p where e.image_url=p.url
 union all select 'taste_media',e.title,e.published and m.published and m.media_type='image' from public.taste_media m left join public.taste_entries e on e.id=m.entry_id cross join photo p where m.media_url=p.url
 union all select 'taste',e.title,e.published and e.entry_type='place' from public.guide58 g join public.taste_entries e on e.id=g.entry_id cross join lateral jsonb_array_elements(g.dishes) d,photo p where d->>'photo'=p.url
 )
 select coalesce(jsonb_agg(to_jsonb(refs) order by label,kind),'[]'::jsonb) from refs;
$$;

commit;
select to_regprocedure('public.admin_editor58(text,text,jsonb,text)') as editor,to_regprocedure('public.favourites58()') as guide,count(tasting) as tasting_notes from public.guide58;
