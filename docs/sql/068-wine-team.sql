-- 068 | Wine team. Requires 052–062 and Supabase Storage. Assign nobody automatically.
begin;
alter table public.hlm_team52 drop constraint if exists hlm_team52_role_name_check;
alter table public.hlm_team52 add constraint hlm_team52_role_name_check check(role_name in ('author','editor','moderator','wine'));
alter table public.hlm_team52 add column if not exists wine_alias text check(length(wine_alias) between 2 and 40 and wine_alias !~ '[@[:cntrl:]]' and lower(wine_alias)<>'matthias');
create unique index if not exists wine_alias68 on public.hlm_team52(lower(wine_alias)) where wine_alias is not null;
create or replace function public.admin_team52(p_action text default 'list',p_email text default null,
 p_member uuid default null,p_role text default null,p_version timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare target uuid; oldrow public.hlm_team52%rowtype; chosen text;
begin
 if auth.uid() is null or public.is_admin() is not true then raise exception 'Forbidden'; end if;
 if p_action='list' then
 return jsonb_build_object('me',(select email from auth.users where id=auth.uid()),
 'members',(select coalesce(jsonb_agg(jsonb_build_object('id',t.member,'email',u.email,'alias',t.wine_alias,'role',t.role_name,'enabled',t.enabled,'version',t.changed_at) order by u.email),'[]')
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
 if p_action in ('add','change') and (p_role is null or p_role not in ('author','editor','moderator','wine')) then raise exception 'ROLE';end if;
 if p_action='add' then
 insert into public.hlm_team52(member,role_name) values(target,p_role) on conflict do nothing;
 if not found then raise exception 'EXISTS';end if;
 chosen:=p_role;
 else
 select * into oldrow from public.hlm_team52 where member=target for update;
 if not found or p_version is distinct from oldrow.changed_at then raise exception 'STALE';end if;
 chosen:=oldrow.role_name;
 if p_action='alias' and chosen='wine' then
 update public.hlm_team52 set wine_alias=nullif(trim(p_email),''),changed_at=clock_timestamp() where member=target;
 elsif p_action='remove' then delete from public.hlm_team52 where member=target;
 elsif p_action in ('enable','disable','change') then
 if p_action='change' then chosen:=p_role;end if;
 update public.hlm_team52 set role_name=chosen,enabled=case when p_action='change' then enabled else p_action='enable' end,changed_at=clock_timestamp() where member=target;
 else raise exception 'Invalid action';end if;
 end if;
 insert into public.hlm_role_events52(actor,member,event,role_name) values(auth.uid(),target,p_action,chosen);
 return '{"ok":true}'::jsonb;
end $$;


-- Reviews belong to the authenticated account, never the wine's original reviewer.
create table if not exists public.wine_reviews68(
 author uuid references auth.users(id) on delete cascade,
 entry_id text, vintage text not null, rating jsonb not null, primary key(author,entry_id,vintage));
alter table public.wine_reviews68 enable row level security;
revoke all on public.wine_reviews68 from public,anon,authenticated;
drop trigger if exists audit53 on public.wine_reviews68;
create trigger audit53 after insert or update or delete on public.wine_reviews68 for each row execute function public.capture53('taste','vintage','author entry_id vintage','rating');
drop trigger if exists history68 on public.taste_entries;
create trigger history68 after update of winery_history61 on public.taste_entries for each row execute function public.capture53('taste','','id','winery_history61');
-- Only new, uniquely named JPEG uploads. No broad read, delete or overwrite permission.
drop policy if exists wine_upload68 on storage.objects;
create policy wine_upload68 on storage.objects for insert to authenticated with check(
 bucket_id='hlm-photos' and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.]jpg$'
 and public.hlm_role52()='wine' and owner_id=auth.uid()::text);
drop policy if exists wine_own_photos68 on storage.objects;
create policy wine_own_photos68 on storage.objects for select to authenticated using(
 bucket_id='hlm-photos' and owner_id=auth.uid()::text and public.hlm_role52()='wine' and name~'^[0-9a-f-]{36}[.]jpg$');
create or replace function public.wine_record68(eid text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',e.id::text,'title',e.title,'published',e.published,'kind',case when w.entry_id is null then 'winery' else 'wine' end,
 'de',e.description_de,'en',e.description_en,'ro',e.description_ro,'photo',e.image_url,
 'note',case when w.entry_id is null then e.winery_history61 else g.tasting end,
 'vintage',w.vintage,'grapes',w.grapes,
 'places',(select coalesce(jsonb_agg(jsonb_build_object('id',l.place_id::text,'purpose',l.purpose) order by l.place_id,l.purpose),'[]') from public.wine_places54 l where l.wine_id=e.id),
 'rating',r.rating)
 from public.taste_entries e left join public.wines54 w on e.id=w.entry_id
 left join public.guide58 g on g.entry_id=e.id
 left join public.wine_reviews68 r on r.entry_id=e.id::text and r.author=auth.uid() and r.vintage=coalesce(w.vintage,'')
 where e.id::text=eid and e.slug is distinct from 'carpe-diem-casa-vinicola-luca' and ((e.entry_type='product' and w.entry_id is not null) or
 (e.entry_type='place' and w.entry_id is null and exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery')
 and not exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id in ('restaurant','bar','club','wine_bar'))))
$$;
revoke all on function public.wine_record68(text) from public,anon,authenticated;

create or replace function public.wine_editor68(p_action text default 'list',p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); nickname text; dest public.taste_entries.id%type; pl public.taste_entries.id%type;
 rec jsonb; k text:=p_data->>'kind'; nm text:=trim(p_data->>'title'); yr text:=nullif(trim(p_data->>'vintage'),'');
 v jsonb; note jsonb:=nullif(p_data->'note','null'); r jsonb:=nullif(p_data->'rating','null');
 cover text; prefix constant text:='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/';
 tip text:=p_data->>'tip'; pub boolean:=coalesce((p_data->>'published')::boolean,false);
begin
 if uid is null or public.hlm_role52() is distinct from 'wine' then raise exception 'Forbidden';end if;
 select wine_alias into strict nickname from public.hlm_team52 where member=uid and enabled and role_name='wine' for share;
 if p_action='list' then
 return jsonb_build_object('alias',nickname,
 'items',(select coalesce(jsonb_agg(j||jsonb_build_object('version',md5(j::text)) order by j->>'title'),'[]') from
 (select public.wine_record68(id::text) as j from public.taste_entries where entry_type in ('place','product')) x where j is not null),
 'places',(select coalesce(jsonb_agg(jsonb_build_object('id',e.id::text,'title',e.title,'address',e.address) order by e.title),'[]') from public.taste_entries e where e.entry_type='place' and e.published),
 'tips',(select coalesce(jsonb_agg(jsonb_build_object('id',s.id::text,'title',substr(s.title,8),'note',s.recommendation,'place',s.address) order by s.created_at desc),'[]')
 from public.taste_suggestions s left join public.inbox_reviews i on i.source='place' and i.item=s.id::text
 where s.category_id='wine' and s.title like '[Wine] %' and i.draft_id is null and not coalesce(i.archived,false) and i.decision is null));
 end if;
 if tip is not null then
 perform 1 from public.taste_suggestions where id::text=tip and category_id='wine' and title like '[Wine] %' for update;
 if not found then raise exception 'Forbidden';end if;
 insert into public.inbox_reviews(source,item) values('place',tip) on conflict do nothing;
 perform 1 from public.inbox_reviews where source='place' and item=tip and not archived and decision is null and draft_id is null for update;
 if not found then raise exception 'STALE';end if;
 if p_action='reject' then
 update public.inbox_reviews set decision='rejected' where source='place' and item=tip;
 return '{"ok":true}'::jsonb;end if;
 if k is distinct from 'wine' then raise exception 'Forbidden';end if;
 end if;
 if p_action is distinct from 'save' or k is null or k not in ('wine','winery') or coalesce(length(nm),0) not between 2 and 180
 or p_data-array['id','version','kind','title','published','de','en','ro','vintage','grapes','note','places','rating','upload','tip']::text[] <> '{}' then raise exception 'Invalid wine';end if;
 if p_data->>'id' is null then
 insert into public.taste_entries(title,slug,entry_type,published,personally_tasted,personally_recommended,personally_experienced,personally_visited,coming_soon,discovery_status)
 values(nm,k||'-'||gen_random_uuid()::text,case when k='wine' then 'product' else 'place' end,false,false,false,false,false,false,'unassessed') returning id into dest;
 insert into public.taste_entry_categories(entry_id,category_id) values(dest,k);
 if k='wine' then insert into public.wines54(entry_id) values(dest);end if;
 else
 select id into strict dest from public.taste_entries where id::text=p_data->>'id' for update;
 rec:=public.wine_record68(dest::text);
 if rec->>'kind' is distinct from k then raise exception 'Forbidden';end if;
 if md5(rec::text) is distinct from p_data->>'version' then raise exception 'STALE';end if;
 if (rec->>'published')::boolean and not pub then raise exception 'Cannot unpublish';end if;
 if pub and not (rec->>'published')::boolean and exists(select from public.taste_media m where m.entry_id=dest and m.published)
 then raise exception 'Admin release required';end if;
 if pub and not (rec->>'published')::boolean and exists(select from public.taste_entries e where e.id=dest and
 (e.personally_recommended or e.personally_tasted or e.personally_visited or e.experience_de is not null or e.experience_ro is not null or e.experience_en is not null))
 then raise exception 'Admin release required';end if;
 end if;
 cover:=rec->>'photo';
 if p_data->>'upload' is not null then
 select prefix||name into strict cover from storage.objects where bucket_id='hlm-photos' and owner_id=uid::text
 and name=p_data->>'upload' and name~'^[0-9a-f-]{36}[.]jpg$' and metadata->>'mimetype'='image/jpeg';
 update public.taste_media set is_cover=false where entry_id=dest and is_cover and media_type='image';
 end if;
 if note is not null and (exists(select from jsonb_each(note) f where jsonb_typeof(f.value) not in ('string','null')) or jsonb_typeof(note)<>'object' or note-array['de','en','ro','source','year']::text[]<>'{}' or coalesce(note->>'source','') !~ '^https://[^[:space:]]+$'
 or concat(note->>'de',note->>'en',note->>'ro')='' or (k='wine' and (coalesce(yr,'') !~ '^([0-9]{4}|NV)$' or note->>'year' is distinct from yr))) then raise exception 'Check source and vintage'; end if;
 if k='wine' then
 if yr is distinct from (rec->>'vintage') and (exists(select from public.ratings62 where entry_id=dest) or exists(select from public.wine_reviews68 where entry_id=dest::text)) then raise exception 'Rated vintage locked';end if;
 if jsonb_typeof(p_data->'places') is distinct from 'array' or (pub and not exists(select from jsonb_array_elements(p_data->'places') a where a->>'purpose'='winery')) then raise exception 'Check winery';end if;
 update public.wines54 set vintage=yr,grapes=nullif(trim(p_data->>'grapes'),'') where entry_id=dest;
 delete from public.wine_places54 where wine_id=dest and exists(select from public.taste_entries e where e.id=place_id and (e.published or public.wine_record68(e.id::text) is not null));
 for v in select value from jsonb_array_elements(p_data->'places') loop
 select e.id into strict pl from public.taste_entries e where e.id::text=v->>'id' and e.entry_type='place' and
 ((v->>'purpose'='winery' and exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery')
 and (e.published or (not pub and public.wine_record68(e.id::text) is not null)))
 or (v->>'purpose' in ('buy','drink','seen') and e.published)) for share;
 insert into public.wine_places54(wine_id,place_id,purpose) values(dest,pl,v->>'purpose');
 end loop;
 insert into public.guide58(entry_id,tasting) values(dest,note) on conflict(entry_id) do update set tasting=excluded.tasting;
 if r is not null then
 if nickname is null or exists(select from jsonb_each(r) f where f.key in ('de','en','ro') and jsonb_typeof(f.value) not in ('string','null')) or jsonb_typeof(r)<>'object' or r-array['score','favourite','kind','value_code','traits','de','en','ro']::text[]<>'{}'
 or jsonb_typeof(r->'score') is distinct from 'number' or r->>'score' not in ('1','2','3','4','5')
 or jsonb_typeof(r->'traits') is distinct from 'array' or jsonb_typeof(r->'favourite') is distinct from 'boolean'
 or r->>'kind' not in ('red','white','rose','sparkling','other') or r->>'value_code' not in ('1','2','3','4')
 or length(r::text)>9000 or exists(select from jsonb_array_elements_text(r->'traits') tag where tag is null or tag not in ('fruit','spice','soft','fresh','dry','acid','easy','fine','bold','surprise','unique','balanced','smooth','memorable'))
 then raise exception 'Invalid rating';end if;
 insert into public.wine_reviews68(author,entry_id,vintage,rating) values(uid,dest::text,coalesce(yr,''),r)
 on conflict(author,entry_id,vintage) do update set rating=excluded.rating;
 else delete from public.wine_reviews68 where author=uid and entry_id=dest::text and vintage=coalesce(yr,'');end if;
 else
 update public.taste_entries set winery_history61=note where id=dest;
 end if;
 update public.taste_entries set title=nm,description_de=p_data->>'de',description_en=p_data->>'en',description_ro=p_data->>'ro',
 published=pub,coming_soon=case when pub then false else coming_soon end,image_url=cover where id=dest;
 if tip is not null then update public.inbox_reviews set decision='approved',draft_id=dest::text,linked_existing=(rec is not null)
 where source='place' and item=tip;end if;
 return jsonb_build_object('id',dest::text);
end $$;
revoke all on function public.wine_editor68(text,jsonb) from public,anon;
grant execute on function public.wine_editor68(text,jsonb) to authenticated;

create or replace function public.wine_guide62() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(x||jsonb_build_object('rating',to_jsonb(t)-'entry_id','reviews',
 (select coalesce(jsonb_agg(jsonb_build_object('name',m.wine_alias,'rating',r.rating) order by m.wine_alias),'[]')
 from public.wine_reviews68 r join public.hlm_team52 m on m.member=r.author join auth.users u on u.id=m.member
 where m.role_name='wine' and m.enabled and m.wine_alias is not null and u.deleted_at is null and u.email_confirmed_at is not null
 and (u.banned_until is null or u.banned_until<=now()) and not coalesce(u.is_anonymous,false)
 and r.entry_id=x->>'id' and r.vintage=coalesce(x->>'vintage','')))),'[]')
 from jsonb_array_elements(public.wine_guide54()) x
 join public.taste_entries e on e.id::text=x->>'id' and e.published
 left join public.ratings62 t on t.entry_id=e.id and e.personally_tasted and t.vintage is not distinct from (x->>'vintage')
$$;
revoke all on function public.wine_guide62() from public;
grant execute on function public.wine_guide62() to anon,authenticated;
commit;
select to_regprocedure('public.wine_editor68(text,jsonb)') as editor,to_regprocedure('public.wine_guide62()') as guide,
 (select relrowsecurity from pg_class where oid='public.wine_reviews68'::regclass) as reviews_rls,
 has_function_privilege('anon','public.wine_editor68(text,jsonb)','execute') as anonymous_edit;
