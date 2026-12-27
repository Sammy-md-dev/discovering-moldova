-- 51 / Media assignments. Requires 47 and 48. No file deletion or change to publication status.
begin;
create or replace function public.admin_assign51(p_name text,p_kind text,p_target text,p_action text default 'inspect',p_expected text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 url text:='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/'||p_name;
 current_url text; visible boolean; label text; place_id public.taste_entries.id%type;
 cover_id public.taste_media.id%type; gallery_id public.taste_media.id%type;
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 if p_name is null or p_name !~ '^[0-9a-f-]{36}[.]jpg$' or not exists(select from storage.objects where bucket_id='hlm-photos' and name=p_name) then raise exception 'PHOTO_MISSING';end if;
 if p_kind='recipe' then
 select r.cover_url,r.active and r.recipe_published,r.title into strict current_url,visible,label from public.recipes r where r.id::text=p_target for update;
 elsif p_kind in ('place','gallery') then
 select e.id,e.image_url,e.published,e.title into strict place_id,current_url,visible,label from public.taste_entries e where e.id::text=p_target for update;
 select m.id into gallery_id from public.taste_media m where m.entry_id=place_id and m.media_url=url and m.media_type='image' limit 1 for update;
 if p_kind='gallery' then
 current_url:=case when gallery_id is not null or current_url=url then url else null end;
 else
 select m.id into cover_id from public.taste_media m where m.entry_id=place_id and m.is_cover and m.published and m.media_type='image' limit 1 for update;
 if cover_id is not null then select m.media_url into current_url from public.taste_media m where m.id=cover_id;end if;
 end if;
 else raise exception 'Invalid target';end if;
 if p_action='inspect' then
 return jsonb_build_object('title',label,'current',current_url,'visible',visible,'assigned',coalesce(current_url=url,false));
 end if;
 if p_action is distinct from 'assign' or current_url is distinct from p_expected then raise exception 'STALE';end if;
 if current_url=url then return '{"ok":true}'::jsonb;end if;
 if p_kind='recipe' then
 update public.recipes set cover_url=url where id::text=p_target;
 elsif p_kind='gallery' then
 insert into public.taste_media(entry_id,media_url,media_type,is_cover,published,sort_order)
 select place_id,url,'image',false,true,coalesce(max(sort_order),0)+1 from public.taste_media where entry_id=place_id;
 else
 if cover_id is not null then update public.taste_media set is_cover=false where id=cover_id;end if;
 if gallery_id is not null then
 update public.taste_media set is_cover=false where entry_id=place_id and is_cover and media_type='image';
 update public.taste_media set is_cover=true,published=true where id=gallery_id;
 else
 update public.taste_entries set image_url=url where id=place_id;
 end if;
 end if;
 return '{"ok":true}'::jsonb;
end $$;
revoke all on function public.admin_assign51(text,text,text,text,text) from public,anon;
grant execute on function public.admin_assign51(text,text,text,text,text) to authenticated;
commit;
select to_regprocedure('public.admin_assign51(text,text,text,text,text)') as installed;
