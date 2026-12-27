-- 053 | Apply after 052 in the Supabase SQL Editor. Forward-only audit, no backfill.
begin;
create table if not exists public.hlm_audit53(
 id bigint generated always as identity primary key,
 happened timestamptz not null default clock_timestamp(),
 txn bigint not null default txid_current(),
 actor uuid, area text not null, entity text not null, target jsonb not null,
 prior jsonb, current_values jsonb, hidden_fields text[] not null,
 version int not null default 1
);
alter table public.hlm_audit53 enable row level security;
revoke all on public.hlm_audit53 from public,anon,authenticated;
create index if not exists audit53_tx on public.hlm_audit53(txn,entity);
create index if not exists audit53_user on public.hlm_audit53(actor,id desc);
create index if not exists audit53_area on public.hlm_audit53(area,id desc);

create or replace function public.capture53() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 a jsonb:=case when tg_op<>'INSERT' then to_jsonb(old) end;
 b jsonb:=case when tg_op<>'DELETE' then to_jsonb(new) end;
 allowed text[]:=string_to_array(tg_argv[1],' ');
 keys text[]:=string_to_array(tg_argv[2],' ');
 ref jsonb; prev jsonb; curr jsonb; masked text[]; last_row public.hlm_audit53%rowtype;
 who uuid:=auth.uid();
 photo text; pattern text:='^https://deetcscjutufirrstphv[.]supabase[.]co/storage/v1/object/authenticated/hlm-photos/([0-9a-f-]{36}[.]jpg)$';
begin
 if tg_table_schema<>'public' then raise exception 'Unexpected schema'; end if;
 if tg_table_name in ('guestbook_entries','recipe_suggestions','taste_suggestions') and tg_op='INSERT' then who:=null; end if;
 select jsonb_object_agg(key,value) into ref from jsonb_each(coalesce(b,a)) where key=any(keys);
 select coalesce(jsonb_object_agg(key,value),'{}') into prev from jsonb_each(a) where key=any(allowed);
 select coalesce(jsonb_object_agg(key,value),'{}') into curr from jsonb_each(b) where key=any(allowed);
 if a is null then prev:=null; end if;
 if b is null then curr:=null; end if;
 select array(select f from unnest(string_to_array(tg_argv[3],' ')) f
  where nullif(a->f,'null') is distinct from nullif(b->f,'null')) into masked;
 -- Only the internal photo filename is retained, never URL parameters.
 photo:=case tg_table_name when 'recipes' then 'cover_url' when 'taste_entries' then 'image_url' when 'taste_media' then 'media_url' end;
 if photo is not null then
  if (a->>photo) ~ pattern then prev:=prev||jsonb_build_object('photo',substring(a->>photo from pattern)); end if;
  if (b->>photo) ~ pattern then curr:=curr||jsonb_build_object('photo',substring(b->>photo from pattern)); end if;
  if ((a->>photo) is null or (a->>photo) ~ pattern) and ((b->>photo) is null or (b->>photo) ~ pattern) then masked:=array_remove(masked,photo); end if;
 end if;
 if prev is not distinct from curr and cardinality(masked)=0 then return null; end if;
 -- Fold temporary editor positions and delete/reinsert operations within one transaction.
 if ref is not null then
  select * into last_row from public.hlm_audit53 where txn=txid_current() and entity=tg_table_name
   and target=ref and actor is not distinct from who order by id desc limit 1;
 end if;
 if last_row.id is not null and last_row.current_values is not distinct from prev then
  masked:=array(select distinct f from unnest(masked||last_row.hidden_fields) f);
  if last_row.prior is not distinct from curr and (curr is null or cardinality(masked)=0) then
   delete from public.hlm_audit53 where id=last_row.id;
  else
   update public.hlm_audit53 set current_values=curr,hidden_fields=masked where id=last_row.id;
  end if;
 else
  insert into public.hlm_audit53(actor,area,entity,target,prior,current_values,hidden_fields)
   values(who,tg_argv[0],tg_table_name,coalesce(ref,'{}'),prev,curr,masked);
 end if;
 return null;
end $$;
revoke all on function public.capture53() from public,anon,authenticated;

-- Only these fields enter the log. URLs, private text and draft payloads leave field names only.
do $$
declare r record;
begin
 perform 'public.hlm_team52'::regclass;
 for r in select * from (values
 ('recipes','recipes','title slug category base_servings active cooked cooking_next recipe_published has_recipe_page editor_page','id','cover_url'),
 ('recipe_content','recipes','intro_de intro_en intro_ro story_title_de story_title_en story_title_ro story_de story_en story_ro serving_de serving_en serving_ro preparation_minutes cooking_minutes cooking_minutes_max resting_minutes cooling_minutes','recipe_id',''),
 ('recipe_steps','recipes','recipe_id instruction_de instruction_en instruction_ro duration_minutes sort_order','id recipe_id',''),
 ('recipe_ingredients','recipes','recipe_id ingredient_id quantity quantity_max unit optional is_optional scalable note_de note_en note_ro sort_order','id recipe_id',''),
 ('recipe_components','recipes','recipe_id title_de title_en title_ro sort_order','id recipe_id',''),
 ('recipe_component_links','recipes','component_id recipe_id ingredient_id sort_order','id recipe_id component_id ingredient_id',''),
 ('ingredients','ingredients','slug name_de name_en name_ro name_ru active note_de note_en note_ro','id',''),
 ('ingredient_sources','ingredients','ingredient_id source_id sort_order','ingredient_id source_id',''),
 ('shopping_sources','ingredients','name active sort_order','id',''),
 ('taste_entries','taste','title slug entry_type description_de description_en description_ro experience_de experience_en experience_ro personally_visited personally_tasted personally_experienced personally_recommended discovery_status coming_soon published','id','address website_url instagram_url maps_url image_url'),
 ('taste_entry_categories','taste','entry_id category_id','entry_id category_id',''),
 ('taste_categories','taste','name_de name_en name_ro sort_order','id',''),
 ('taste_media','media','entry_id media_type caption_de caption_en caption_ro is_cover published sort_order','id entry_id','media_url'),
 ('recipe_history_sections','history','sort_order title_de title_en title_ro body_de body_en body_ro','recipe_id sort_order',''),
 ('recipe_history_countries','history','sort_order country_code flag dish_name country_de country_en country_ro note_de note_en note_ro','recipe_id country_code dish_name',''),
 ('recipe_history_sources','history','sort_order title author publication_year','recipe_id sort_order','source_url'),
 ('hlm_history_drafts49','history','saved_at','recipe_key','payload'),
 ('guestbook_entries','inbox','recipe_id entry_type status published_at','id','admin_reply message'),
 ('recipe_suggestions','inbox','status published_at','id','admin_reply'),
 ('taste_suggestions','inbox','status published_at','id','admin_reply'),
 ('inbox_reviews','community','archived decision draft_id linked_existing show_credit','source item','venue_contact community_note'),
 ('voting_rounds','community','title active starts_at ends_at status','id',''),
 ('hlm_team52','users','role_name enabled','member','')
 ) as config(tbl,area,fields,keys,masked) loop
 if to_regclass('public.'||r.tbl) is not null then
  execute format('drop trigger if exists audit53 on public.%I',r.tbl);
  execute format('create trigger audit53 after insert or update or delete on public.%I for each row execute function public.capture53(%L,%L,%L,%L)',r.tbl,r.area,r.fields,r.keys,r.masked);
 end if;
 end loop;
end $$;

create or replace function public.admin_audit53(p_area text default null,p_actor text default null,p_days int default 30,p_before bigint default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if public.is_admin() is not true then raise exception 'Forbidden'; end if;
 if p_days is null or p_days not in (0,1,7,30,90) then raise exception 'Invalid period'; end if;
 return jsonb_build_object(
 'actors',(select coalesce(jsonb_agg(jsonb_build_object('id',s.actor,'name',u.email) order by u.email),'[]')
 from (select distinct actor from public.hlm_audit53 where actor is not null) s left join auth.users u on u.id=s.actor),
 'items',(select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc),'[]') from (
 select l.id,l.happened,l.actor,l.area,l.entity,l.target,l.prior,l.current_values,l.hidden_fields,m.email as member_name
 from public.hlm_audit53 l left join auth.users m on l.entity='hlm_team52' and m.id::text=l.target->>'member'
 where (p_area is null or area=p_area or (p_area='media' and ((prior->'photo') is distinct from (current_values->'photo') or hidden_fields && array['cover_url','image_url'])))
 and (p_actor is null or coalesce(actor::text,'-')=p_actor)
 and (p_days=0 or happened>=now()-make_interval(days=>p_days))
 and (p_before is null or l.id<p_before)
 order by l.id desc limit 31) x));
end $$;
revoke all on function public.admin_audit53(text,text,int,bigint) from public,anon,authenticated;
grant execute on function public.admin_audit53(text,text,int,bigint) to authenticated;
commit;
select to_regprocedure('public.admin_audit53(text,text,integer,bigint)') as audit,
 (select count(*) from pg_trigger where tgfoid='public.capture53()'::regprocedure and tgenabled='O') as triggers,
 (select relrowsecurity from pg_class where oid='public.hlm_audit53'::regclass) as audit_rls;
