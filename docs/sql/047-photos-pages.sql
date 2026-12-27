-- 47 / Hai la masă. Requires SQL 46. Run as project owner.
begin;
alter table public.recipes add column if not exists editor_page boolean not null default false;
alter table public.recipes add column if not exists cover_url text;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('hlm-photos','hlm-photos',false,5242880,array['image/jpeg'])
on conflict(id) do nothing;
do $$ begin
 if exists(select from storage.buckets where id='hlm-photos' and public) then raise exception 'Expected a private photo bucket';end if;
end $$;

create or replace function public.hlm_photo_visible47(object_name text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.recipes r where r.active and r.recipe_published and r.cover_url='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||object_name)
 or exists(select from public.taste_entries e where e.published and e.image_url='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||object_name)
 or exists(select from public.taste_media m join public.taste_entries e on e.id=m.entry_id
 where e.published and m.published and m.media_type='image' and m.media_url='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||object_name);
$$;
revoke all on function public.hlm_photo_visible47(text) from public;
grant execute on function public.hlm_photo_visible47(text) to anon,authenticated;
drop policy if exists hlm47_scope on storage.objects;
create policy hlm47_scope on storage.objects as restrictive for select to anon,authenticated
 using(case when bucket_id='hlm-photos' then public.hlm_photo_visible47(name) or (case when current_user='authenticated' then public.is_admin() else false end) else true end);
drop policy if exists hlm47_read on storage.objects;
drop policy if exists hlm47_admin on storage.objects;
drop policy if exists hlm47_insert on storage.objects;
create policy hlm47_read on storage.objects for select to anon,authenticated
 using(bucket_id='hlm-photos' and public.hlm_photo_visible47(name));
create policy hlm47_admin on storage.objects for select to authenticated
 using(bucket_id='hlm-photos' and public.is_admin());
create policy hlm47_insert on storage.objects for insert to authenticated
 with check(bucket_id='hlm-photos' and public.is_admin() and name ~ '^[0-9a-f-]{36}[.]jpg$');

create or replace function public.admin_editor47(p_kind text,p_id text default null,p_changes jsonb default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; rec public.recipes%rowtype; managed boolean; publish boolean; cover text;
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 if p_kind<>'recipes' or p_id is null then return public.admin_editor46(p_kind,p_id,p_changes,p_version);end if;
 if p_changes is null then
 result:=public.admin_editor46(p_kind,p_id,null,null);
 return jsonb_set(result,'{fields,recipes}',(result#>'{fields,recipes}')||'["cover_url"]'::jsonb);
 end if;
 if p_id<>'new' then select * into strict rec from public.recipes where id::text=p_id for update;end if;
 managed:=p_id='new' or rec.editor_page or not coalesce(rec.has_recipe_page,false);
 publish:=coalesce((p_changes#>>'{recipes,recipe_published}')::boolean,false);
 cover:=nullif(p_changes#>>'{recipes,cover_url}','');
 if cover is not null and cover !~ '^https://deetcscjutufirrstphv[.]supabase[.]co/storage/v1/object/authenticated/hlm-photos/[0-9a-f-]{36}[.]jpg$' then raise exception 'Invalid cover';end if;
 if managed and not coalesce(rec.has_recipe_page,false) then p_changes:=jsonb_set(p_changes,'{recipes,recipe_published}','false');end if;
 result:=public.admin_editor46(p_kind,p_id,p_changes,p_version);
 if managed and publish and (not exists(select from public.recipe_ingredients where recipe_id::text=result->>'id')
 or not exists(select from public.recipe_steps where recipe_id::text=result->>'id')
 or not exists(select from public.recipes where id::text=result->>'id' and base_servings>0)) then raise exception 'INCOMPLETE';end if;
 if managed then
 update public.recipes set editor_page=true,has_recipe_page=true,recipe_published=publish,
 active=case when publish then true when cooking_next or cooked then active else false end,
 cover_url=cover where id::text=result->>'id';
 else update public.recipes set cover_url=cover where id::text=result->>'id';end if;
 return result;
end $$;
revoke all on function public.admin_editor47(text,text,jsonb,text) from public,anon;
grant execute on function public.admin_editor47(text,text,jsonb,text) to authenticated;
commit;
select to_regprocedure('public.admin_editor47(text,text,jsonb,text)') as installed,
(select not public from storage.buckets where id='hlm-photos') as private_bucket;
