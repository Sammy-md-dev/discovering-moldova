-- 49. Editorial drafts are private. Publishing changes history only.
begin;
create table if not exists public.hlm_history_drafts49 (
 recipe_key text primary key, payload jsonb not null, base_version text not null,
 saved_at timestamptz not null default now()
);
alter table public.hlm_history_drafts49 enable row level security;
revoke all on public.hlm_history_drafts49 from public,anon,authenticated;
alter table public.recipe_history_countries add column if not exists note_de text, add column if not exists note_en text, add column if not exists note_ro text;
alter table public.recipe_history_sources add column if not exists author text, add column if not exists publication_year integer;

create or replace function public.admin_history49(p_id text default null,p_action text default 'read',p_data jsonb default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 rid public.recipes.id%type;
 live jsonb; draft public.hlm_history_drafts49%rowtype;
 rev text; current_base text; k text; item jsonb; pos int; lang text;
 yr public.recipe_history_sources.publication_year%type;
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 if p_id is null and p_action='read' then
 return (select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'title',r.title,'visible',r.active and r.recipe_published,
 'sections',(select count(*) from public.recipe_history_sections h where h.recipe_id=r.id),
 'draft',d.saved_at) order by r.title),'[]') from public.recipes r left join public.hlm_history_drafts49 d on d.recipe_key=r.id::text);
 end if;
 select id into strict rid from public.recipes where id::text=p_id for update;
 select * into draft from public.hlm_history_drafts49 where recipe_key=p_id;
 live:=jsonb_build_object(
 'sections',(select coalesce(jsonb_agg(to_jsonb(h) order by sort_order),'[]') from public.recipe_history_sections h where recipe_id=rid),
 'countries',(select coalesce(jsonb_agg(to_jsonb(h) order by sort_order,country_code,dish_name),'[]') from public.recipe_history_countries h where recipe_id=rid),
 'sources',(select coalesce(jsonb_agg(to_jsonb(h) order by sort_order,source_url),'[]') from public.recipe_history_sources h where recipe_id=rid));
 current_base:=md5(live::text);
 rev:=md5(current_base||coalesce(draft.payload::text,''));
 if p_action='read' then
 return jsonb_build_object('data',coalesce(draft.payload,live),'version',rev,'draft',draft.saved_at,'conflict',coalesce(draft.base_version<>current_base,false));
 end if;
 if p_version is distinct from rev then raise exception 'STALE';end if;
 if p_action='discard' then
 delete from public.hlm_history_drafts49 where recipe_key=p_id;
 return jsonb_build_object('ok',true);
 end if;
 if draft.base_version<>current_base then raise exception 'STALE';end if;
 if p_action not in ('save','publish') or p_action is null or p_data is null then raise exception 'Invalid action';end if;
 foreach k in array array['sections','countries','sources'] loop
 if jsonb_typeof(p_data->k) is distinct from 'array' then raise exception 'Invalid list';end if;
 end loop;
 if p_action='save' then
 insert into public.hlm_history_drafts49(recipe_key,payload,base_version) values(p_id,p_data,current_base)
 on conflict(recipe_key) do update set payload=excluded.payload,base_version=excluded.base_version,saved_at=clock_timestamp();
 return jsonb_build_object('ok',true);
 end if;
 if jsonb_array_length(p_data->'sections')=0 then raise exception 'INCOMPLETE';end if;
 if exists(select from jsonb_array_elements(p_data->'countries') x group by x->>'country_code',x->>'dish_name' having count(*)>1)
 or exists(select from jsonb_array_elements(p_data->'sources') x group by x->>'source_url' having count(*)>1) then raise exception 'DUPLICATE';end if;
 pos:=0;
 for item in select value from jsonb_array_elements(p_data->'sections') loop
 pos:=pos+1;
 foreach lang in array array['de','en','ro'] loop
 if coalesce(btrim(item->>('title_'||lang)),'')='' or coalesce(btrim(item->>('body_'||lang)),'')='' then raise exception 'INCOMPLETE';end if;
 end loop;
 insert into public.recipe_history_sections(recipe_id,sort_order,title_de,title_en,title_ro,body_de,body_en,body_ro)
 values(rid,pos,item->>'title_de',item->>'title_en',item->>'title_ro',item->>'body_de',item->>'body_en',item->>'body_ro')
 on conflict(recipe_id,sort_order) do update set title_de=excluded.title_de,title_en=excluded.title_en,title_ro=excluded.title_ro,body_de=excluded.body_de,body_en=excluded.body_en,body_ro=excluded.body_ro;
 end loop;
 delete from public.recipe_history_sections where recipe_id=rid and (sort_order>pos or sort_order<1);
 delete from public.recipe_history_countries h where recipe_id=rid and not exists(select from jsonb_array_elements(p_data->'countries') x where x->>'country_code'=h.country_code and x->>'dish_name'=h.dish_name);
 pos:=0;
 for item in select value from jsonb_array_elements(p_data->'countries') loop
 pos:=pos+1;
 if coalesce(item->>'country_code','') !~ '^[A-Z]{2}$' or coalesce(btrim(item->>'dish_name'),'')='' then raise exception 'COUNTRY';end if;
 foreach lang in array array['de','en','ro'] loop
 if coalesce(btrim(item->>('country_'||lang)),'')='' then raise exception 'COUNTRY';end if;
 end loop;
 insert into public.recipe_history_countries(recipe_id,sort_order,country_code,flag,dish_name,country_de,country_en,country_ro,note_de,note_en,note_ro)
 values(rid,pos,item->>'country_code',item->>'flag',item->>'dish_name',item->>'country_de',item->>'country_en',item->>'country_ro',nullif(item->>'note_de',''),nullif(item->>'note_en',''),nullif(item->>'note_ro',''))
 on conflict(recipe_id,country_code,dish_name) do update set sort_order=excluded.sort_order,flag=excluded.flag,country_de=excluded.country_de,country_en=excluded.country_en,country_ro=excluded.country_ro,note_de=excluded.note_de,note_en=excluded.note_en,note_ro=excluded.note_ro;
 end loop;
 delete from public.recipe_history_sources h where recipe_id=rid and not exists(select from jsonb_array_elements(p_data->'sources') x where x->>'source_url'=h.source_url);
 pos:=0;
 for item in select value from jsonb_array_elements(p_data->'sources') loop
 pos:=pos+1;
 if coalesce(btrim(item->>'title'),'')='' or coalesce(item->>'source_url','') !~* '^https?://[^/[:space:]]+[^[:space:]]*$' then raise exception 'SOURCE';end if;
 yr:=nullif(item->>'publication_year','');
 insert into public.recipe_history_sources(recipe_id,sort_order,title,source_url,author,publication_year)
 values(rid,pos,item->>'title',item->>'source_url',nullif(item->>'author',''),yr)
 on conflict(recipe_id,source_url) do update set sort_order=excluded.sort_order,title=excluded.title,author=excluded.author,publication_year=excluded.publication_year;
 end loop;
 delete from public.hlm_history_drafts49 where recipe_key=p_id;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.admin_history49(text,text,jsonb,text) from public,anon;
grant execute on function public.admin_history49(text,text,jsonb,text) to authenticated;
commit;
select to_regprocedure('public.admin_history49(text,text,jsonb,text)') as installed,
(select relrowsecurity from pg_class where oid='public.hlm_history_drafts49'::regclass) as drafts_rls;
