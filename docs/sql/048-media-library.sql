-- 48: run after 47. Read-only inventory and permission to remove unused uploads via Storage API.
begin;
create or replace function public.hlm_photo_uses48(p_name text)
returns jsonb language sql stable security definer set search_path='' as $$
 with photo as (select 'https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||p_name as url),
 refs as (
 select 'recipes' as kind,r.title as label,r.recipe_published and r.active as visible from public.recipes r,photo p where r.cover_url=p.url
 union all select 'taste',e.title,e.published from public.taste_entries e,photo p where e.image_url=p.url
 union all select 'taste_media',e.title,e.published and m.published and m.media_type='image' from public.taste_media m left join public.taste_entries e on e.id=m.entry_id cross join photo p where m.media_url=p.url
 )
 select coalesce(jsonb_agg(to_jsonb(refs) order by label,kind),'[]'::jsonb) from refs;
$$;
revoke all on function public.hlm_photo_uses48(text) from public,anon,authenticated;

create or replace function public.admin_media48()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('name',o.name,'created',o.created_at,
 'bytes',o.metadata->>'size','uses',public.hlm_photo_uses48(o.name)) order by o.created_at desc,o.name),'[]'::jsonb)
 from storage.objects o where o.bucket_id='hlm-photos' and o.name ~ '^[0-9a-f-]{36}[.]jpg$');
end $$;
create or replace function public.hlm_unused48(p_name text)
returns boolean language sql stable security definer set search_path='' as $$
 select case when public.is_admin() is true and p_name ~ '^[0-9a-f-]{36}[.]jpg$'
 then public.hlm_photo_uses48(p_name)='[]'::jsonb else false end;
$$;
revoke all on function public.admin_media48(),public.hlm_unused48(text) from public,anon;
grant execute on function public.admin_media48(),public.hlm_unused48(text) to authenticated;
drop policy if exists hlm48_remove on storage.objects;
drop policy if exists hlm48_guard on storage.objects;
create policy hlm48_remove on storage.objects for delete to authenticated
 using (bucket_id='hlm-photos' and public.hlm_unused48(name));
create policy hlm48_guard on storage.objects as restrictive for delete to authenticated
 using (case when bucket_id='hlm-photos' then public.hlm_unused48(name) else true end);
commit;
select to_regprocedure('public.admin_media48()') as installed,
 (select count(*) from pg_policies where schemaname='storage' and tablename='objects' and policyname in ('hlm48_guard','hlm48_remove')) as delete_policies;
