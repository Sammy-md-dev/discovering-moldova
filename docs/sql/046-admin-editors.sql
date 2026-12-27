-- Hai la masă / 46. Run after 45. Only the admin RPC is exposed.
begin;
create or replace function public.hlm_write46(tbl text, fields jsonb, conditions jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare cols text; vals text; result jsonb;
begin
 select string_agg(format('%I',key),',' order by key),string_agg(format('v.%I',key),',' order by key)
 into cols,vals from jsonb_object_keys(fields) key;
 if cols is null then raise exception 'Missing fields'; end if;
 if conditions is null then
 execute format('insert into public.%1$I as t (%2$s) select %3$s from jsonb_populate_record(null::public.%1$I,$1) v returning to_jsonb(t)',tbl,cols,vals) into strict result using fields;
 else
 execute format('update public.%1$I t set (%2$s)=row(%3$s) from jsonb_populate_record(null::public.%1$I,$1) v where to_jsonb(t) @> $2 returning to_jsonb(t)',tbl,cols,vals) into strict result using fields,conditions;
 end if;
 return result;
end $$;
revoke all on function public.hlm_write46(text,jsonb,jsonb) from public,anon,authenticated;

create or replace function public.admin_editor46(p_kind text,p_id text default null,p_changes jsonb default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 parent_name text; sets text[]; fk text; tbl text; rec jsonb; bundle jsonb:='{}'; data_rows jsonb;
 fields jsonb; allowed text; field_names text[]; field_name text; obj jsonb; prev jsonb; rid jsonb;
 row_key jsonb; pos int; field_map jsonb:='{}'; target jsonb; version_tag text; child_id text;
begin
 if public.is_admin() is not true then raise exception 'Forbidden'; end if;
 case p_kind
 when 'recipes' then parent_name:='recipes';fk:='recipe_id';sets:=array['recipes','recipe_content','recipe_ingredients','recipe_steps'];
 when 'taste' then parent_name:='taste_entries';fk:='entry_id';sets:=array['taste_entries','taste_entry_categories','taste_media'];
 when 'ingredients' then parent_name:='ingredients';fk:='ingredient_id';sets:=array['ingredients','ingredient_sources'];
 else raise exception 'Unknown module'; end case;
 if p_id is null and p_changes is null then
 return jsonb_build_object('recipes',(select jsonb_agg(jsonb_build_object('id',id,'title',title,'recipe_published',recipe_published,'active',active) order by title) from public.recipes),
 'taste',(select jsonb_agg(jsonb_build_object('id',id,'title',title,'published',published,'address',address) order by title) from public.taste_entries),
 'ingredients',(select jsonb_agg(to_jsonb(i) order by name_en) from public.ingredients i),
 'sources',(select jsonb_agg(to_jsonb(s) order by name) from public.shopping_sources s),
 'categories',(select jsonb_agg(to_jsonb(c) order by id) from public.taste_categories c));
 end if;
 if p_id is distinct from 'new' then
 execute format('select to_jsonb(t) from public.%I t where id::text=$1 for update',parent_name) into strict rec using p_id;
 rid:=rec->'id';
 end if;
 foreach tbl in array sets loop
 allowed:=case tbl
 when 'recipes' then 'title slug category base_servings recipe_published'
 when 'recipe_content' then 'intro_de intro_en intro_ro story_title_de story_title_en story_title_ro story_de story_en story_ro serving_de serving_en serving_ro preparation_minutes cooking_minutes cooking_minutes_max resting_minutes cooling_minutes'
 when 'recipe_ingredients' then 'ingredient_id quantity quantity_max unit optional is_optional scalable note_de note_en note_ro sort_order'
 when 'recipe_steps' then 'instruction_de instruction_en instruction_ro duration_minutes sort_order'
 when 'ingredients' then 'slug name_de name_en name_ro name_ru active note_de note_en note_ro'
 when 'ingredient_sources' then 'source_id sort_order'
 when 'taste_entries' then 'title slug entry_type address website_url instagram_url maps_url image_url description_de description_en description_ro experience_de experience_en experience_ro personally_visited personally_tasted personally_experienced personally_recommended discovery_status coming_soon published'
 when 'taste_entry_categories' then 'category_id'
 when 'taste_media' then 'media_type media_url caption_de caption_en caption_ro is_cover published sort_order' end;
 select array_agg(column_name::text order by ordinal_position) into field_names from information_schema.columns where table_schema='public' and table_name=tbl and column_name=any(string_to_array(allowed,' ')) and is_generated='NEVER';
 if field_names is null then raise exception 'Check schema: %',tbl;end if;
 field_map:=field_map||jsonb_build_object(tbl,field_names);
 if tbl=parent_name then data_rows:=coalesce(rec,'{}');
 else
 execute format('select coalesce(jsonb_agg(to_jsonb(t) order by (to_jsonb(t)->>''sort_order'')::int,to_jsonb(t)::text),''[]'') from public.%I t where to_jsonb(t)->$1::text=$2',tbl) into data_rows using fk,rid;
 end if;
 bundle:=bundle||jsonb_build_object(tbl,data_rows);
 end loop;
 version_tag:=md5(bundle::text);
 if p_changes is null then return jsonb_build_object('data',bundle,'fields',field_map,'version',version_tag); end if;
 if version_tag is distinct from p_version then raise exception 'STALE'; end if;
 foreach tbl in array sets loop
 if not p_changes ? tbl then continue; end if;
 if tbl=parent_name then data_rows:=jsonb_build_array(p_changes->tbl);
 else
 data_rows:=p_changes->tbl;
 if jsonb_typeof(data_rows)<>'array' then raise exception 'Invalid list';end if;
 if tbl='taste_media' and (select count(*) from jsonb_array_elements(data_rows) x where x->>'is_cover'='true')>1 then raise exception 'Multiple covers';end if;
 if tbl in ('ingredient_sources','taste_entry_categories') then
 execute format('delete from public.%I t where to_jsonb(t)->$1::text=$2',tbl) using fk,rid;
 elsif tbl<>'recipe_content' then
 for prev in select value from jsonb_array_elements(bundle->tbl) loop
 if not exists(select 1 from jsonb_array_elements(data_rows) x where x->'id'=prev->'id') then
 if not coalesce(p_changes->'removed'->tbl @> jsonb_build_array(prev->'id'),false) then raise exception 'Missing row'; end if;
 execute format('delete from public.%I t where to_jsonb(t) @> $1',tbl) using jsonb_build_object(fk,rid,'id',prev->'id');
 else
 execute format('update public.%I t set sort_order=sort_order+1000000 %s where to_jsonb(t) @> $1',tbl,case when tbl='taste_media' then ',is_cover=false' else '' end) using jsonb_build_object(fk,rid,'id',prev->'id');
 end if;
 end loop;
 end if;
 end if;
 pos:=0;
 for obj in select value from jsonb_array_elements(data_rows) loop
 pos:=pos+1;fields:='{}';row_key:=null;prev:=null;
 for field_name in select jsonb_array_elements_text(field_map->tbl) loop
 if field_name='sort_order' then fields:=fields||jsonb_build_object(field_name,pos);
 elsif obj ? field_name then
 if field_name like '%_url' and nullif(obj->>field_name,'') is not null and obj->>field_name !~* '^(https?://|\.?\.?/[^/])' then raise exception 'Invalid URL';end if;
 fields:=fields||jsonb_build_object(field_name,obj->field_name);
 end if;
 end loop;
 if tbl=parent_name then
 if rec is not null then row_key:=jsonb_build_object('id',rid); fields:=fields-'slug';
 elsif coalesce(fields->>'slug','') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'Invalid slug';end if;
 if tbl='recipes' then
 if rec is null then fields:=fields||'{"active":false,"recipe_published":false,"has_recipe_page":false}'::jsonb;
 elsif fields->>'recipe_published'='true' and not coalesce((rec->>'has_recipe_page')::boolean,false) then raise exception 'No recipe page';end if;
 end if;
 else
 if rid is null then raise exception 'Missing parent';end if;
 fields:=fields||jsonb_build_object(fk,rid);
 if tbl='recipe_content' then
 if pos>1 then raise exception 'Multiple content records';end if;
 if jsonb_array_length(bundle->tbl)>0 then row_key:=jsonb_build_object(fk,rid); end if;
 elsif tbl not in ('ingredient_sources','taste_entry_categories') and obj->>'id' is not null then
 select value into strict prev from jsonb_array_elements(bundle->tbl) where value->'id'=obj->'id';
 row_key:=jsonb_build_object(fk,rid,'id',prev->'id');
 end if;
 if tbl='recipe_ingredients' then
 if nullif(fields->>'ingredient_id','') is null then raise exception 'INGREDIENT';end if;
 if prev->>'ingredient_id' is distinct from fields->>'ingredient_id' then
 perform 1 from public.ingredients i where i.id::text=fields->>'ingredient_id' and i.active for share;
 if not found then raise exception 'INGREDIENT';end if;
 end if;
 if (fields->>'quantity')::numeric<0 or (fields->>'quantity_max' is not null and (fields->>'quantity' is null or (fields->>'quantity_max')::numeric<(fields->>'quantity')::numeric)) then raise exception 'Invalid quantity'; end if;
 end if;
 end if;
 target:=public.hlm_write46(tbl,fields,row_key);
 if tbl=parent_name then rid:=target->'id';end if;
 end loop;
 end loop;
 return jsonb_build_object('id',rid);
end $$;
revoke all on function public.admin_editor46(text,text,jsonb,text) from public,anon;
grant execute on function public.admin_editor46(text,text,jsonb,text) to authenticated;
commit;
select to_regprocedure('public.admin_editor46(text,text,jsonb,text)') as installed;
