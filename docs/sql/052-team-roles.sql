-- 52: additional team roles. Apply after SQL 49. Preserves is_admin() and existing admin allowlist.
begin;
create table if not exists public.hlm_team52(
 member uuid primary key references auth.users(id) on delete cascade,
 role_name text not null check(role_name in ('author','editor','moderator')),
 enabled boolean not null default true,
 changed_at timestamptz not null default clock_timestamp()
);
create table if not exists public.hlm_role_events52(
 actor uuid not null, member uuid not null, event text not null, role_name text not null,
 occurred_at timestamptz not null default clock_timestamp()
);
alter table public.hlm_team52 enable row level security;
alter table public.hlm_role_events52 enable row level security;
revoke all on public.hlm_team52,public.hlm_role_events52 from public,anon,authenticated;

create or replace function public.hlm_role52() returns text
language sql stable security definer set search_path='' as $$
 select case when public.is_admin() is true then 'admin' else coalesce((
 select t.role_name from public.hlm_team52 t join auth.users u on u.id=t.member
 where t.member=auth.uid() and t.enabled and u.email_confirmed_at is not null and u.deleted_at is null
 and (u.banned_until is null or u.banned_until<=now()) and not coalesce(u.is_anonymous,false)
 ),'none') end
$$;

create or replace function public.admin_team52(p_action text default 'list',p_email text default null,
 p_member uuid default null,p_role text default null,p_version timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare target uuid; oldrow public.hlm_team52%rowtype; chosen text;
begin
 if auth.uid() is null or public.is_admin() is not true then raise exception 'Forbidden'; end if;
 if p_action='list' then
 return jsonb_build_object('me',(select email from auth.users where id=auth.uid()),
 'members',(select coalesce(jsonb_agg(jsonb_build_object('id',t.member,'email',u.email,'role',t.role_name,'enabled',t.enabled,'version',t.changed_at) order by u.email),'[]')
 from public.hlm_team52 t join auth.users u on u.id=t.member),
 'events',(select coalesce(jsonb_agg(to_jsonb(e) order by e.occurred_at desc),'[]') from (
 select a.email as actor,b.email as member,v.event,v.role_name,v.occurred_at from public.hlm_role_events52 v
 left join auth.users a on a.id=v.actor left join auth.users b on b.id=v.member order by v.occurred_at desc limit 20) e));
 end if;
 if p_action='add' then
 select id into target from auth.users where lower(email)=lower(btrim(p_email)) and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now());
 if target is null then raise exception 'NO_ACCOUNT';end if;
 else target:=p_member;end if;
 if target=auth.uid() then raise exception 'SELF';end if;
 if p_action in ('add','change') and (p_role is null or p_role not in ('author','editor','moderator')) then raise exception 'ROLE';end if;
 if p_action='add' then
 insert into public.hlm_team52(member,role_name) values(target,p_role) on conflict do nothing;
 if not found then raise exception 'EXISTS';end if;
 chosen:=p_role;
 else
 select * into oldrow from public.hlm_team52 where member=target for update;
 if not found or p_version is distinct from oldrow.changed_at then raise exception 'STALE';end if;
 chosen:=oldrow.role_name;
 if p_action='remove' then delete from public.hlm_team52 where member=target;
 elsif p_action in ('enable','disable','change') then
 if p_action='change' then chosen:=p_role;end if;
 update public.hlm_team52 set role_name=chosen,enabled=case when p_action='change' then enabled else p_action='enable' end,changed_at=clock_timestamp() where member=target;
 else raise exception 'Invalid action';end if;
 end if;
 insert into public.hlm_role_events52(actor,member,event,role_name) values(auth.uid(),target,p_action,chosen);
 return '{"ok":true}'::jsonb;
end $$;

create or replace function public.hlm_moderate52(p_action text default 'list',p_id text default null,p_reply text default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare item public.guestbook_entries%rowtype;
begin
 if public.hlm_role52() not in ('admin','moderator') then raise exception 'Forbidden';end if;
 if p_action='list' then
 return (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc),'[]') from (
 select g.id,g.entry_type,g.message,g.display_name,g.admin_reply,g.status,g.created_at,r.title as recipe,
 md5(to_jsonb(g)::text) as version from public.guestbook_entries g left join public.recipes r on r.id=g.recipe_id
 where g.entry_type in ('guestbook','recipe_feedback')) x);
 end if;
 select * into strict item from public.guestbook_entries where id::text=p_id and entry_type in ('guestbook','recipe_feedback') for update;
 if p_version is distinct from md5(to_jsonb(item)::text) then raise exception 'STALE'; end if;
 if length(p_reply)>2000 then raise exception 'Reply too long';end if;
 if p_action='approve' then
 update public.guestbook_entries set status='approved',published_at=coalesce(published_at,now()),admin_reply=nullif(btrim(p_reply),'') where id=item.id;
 elsif p_action='reject' then
 update public.guestbook_entries set status='rejected',published_at=null where id=item.id;
 elsif p_action='reply' then
 update public.guestbook_entries set admin_reply=nullif(btrim(p_reply),'') where id=item.id;
 else raise exception 'Invalid action'; end if;
 return '{"ok":true}'::jsonb;
end $$;
revoke all on function public.hlm_role52(),public.admin_team52(text,text,uuid,text,timestamptz),public.hlm_moderate52(text,text,text,text) from public,anon;
grant execute on function public.hlm_role52(),public.admin_team52(text,text,uuid,text,timestamptz),public.hlm_moderate52(text,text,text,text) to authenticated;
create or replace function public.admin_history49(p_id text default null,p_action text default 'read',p_data jsonb default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 rid public.recipes.id%type;
 live jsonb; draft public.hlm_history_drafts49%rowtype;
 rev text; current_base text; k text; item jsonb; pos int; lang text;
 yr public.recipe_history_sources.publication_year%type;
begin
 if public.is_admin() is not true then
  case public.hlm_role52()
   when 'editor' then null;
   when 'author' then
    if p_action is null or p_action not in ('read','save') then raise exception 'Forbidden';end if;
   else raise exception 'Forbidden';
  end case;
 end if;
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
 if length(p_data::text)>1000000 then raise exception 'Draft too large';end if;
 foreach k in array array['sections','countries','sources'] loop
 for item in select value from jsonb_array_elements(p_data->k) loop
 if jsonb_typeof(item)<>'object' then raise exception 'Invalid draft';end if;
 if exists(select from jsonb_each(item) f where jsonb_typeof(f.value) not in ('string','number','null','boolean')) then raise exception 'Invalid field';end if;
 if k='countries' and coalesce(item->>'country_code','')<>'' and item->>'country_code' !~ '^[A-Z]{2}$' then raise exception 'COUNTRY';end if;
 end loop;
 end loop;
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
select to_regprocedure('public.admin_team52(text,text,uuid,text,timestamptz)') as team,
to_regprocedure('public.hlm_role52()') as access_role,
to_regprocedure('public.hlm_moderate52(text,text,text,text)') as moderation;
