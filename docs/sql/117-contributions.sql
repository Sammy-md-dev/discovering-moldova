-- 117 · after 068 and 096. Account removal only. Do not delete any account to test.
begin;
create schema if not exists hlm117;
revoke all on schema hlm117 from public,anon,authenticated;
create table if not exists hlm117.byline(
 src text,item text,person uuid references auth.users(id) on delete cascade,primary key(src,item));
create index if not exists person117 on hlm117.byline(person);
create table if not exists hlm117.images(
 object_id uuid primary key,path text not null, version text not null, language text not null, terms text not null,
 accepted timestamptz not null default clock_timestamp(),digest text not null, uploader uuid references auth.users(id) on delete set null);
alter table hlm117.byline enable row level security;
alter table hlm117.images enable row level security;
revoke all on all tables in schema hlm117 from public,anon,authenticated;

-- Track authenticated attribution independently of optional photo permission.
create or replace function hlm117.byline_write() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='DELETE' then
  delete from hlm117.byline where src=tg_table_name and item=old.id::text;
 elsif auth.uid() is not null then
  perform 1 from auth.users where id=auth.uid() and deleted_at is null for share;
  if not found then raise exception 'Inactive account';end if;
  insert into hlm117.byline values(tg_table_name,new.id::text,auth.uid()) on conflict do nothing;
 end if;
 return null;
end $$;

-- Existing owner keys vary between installations. Only inspect author columns, never match names or email.
create or replace function hlm117.owner_columns(rel regclass) returns setof text language sql stable set search_path='' as $$
 select a.attname::text from pg_catalog.pg_attribute a where a.attrelid=rel and not a.attisdropped
 and a.atttypid='uuid'::regtype and a.attname in ('user_id','author_id','owner_id','submitted_by','created_by','visitor_id','author','submitter_id','submitted_by_user_id')
$$;
do $$
declare tab text;k text;rel regclass;
begin
 foreach tab in array array['guestbook_entries','recipe_suggestions','taste_suggestions'] loop
  rel:=format('public.%I',tab)::regclass;
  if exists(select from pg_constraint c where c.conrelid=rel and c.confrelid='auth.users'::regclass
    and c.confdeltype='c' and not exists(select from pg_attribute a where a.attrelid=rel and a.attnum=any(c.conkey)
    and a.attname::text in (select hlm117.owner_columns(rel)))) then raise exception 'Review unknown cascade on %',tab;end if;
  for k in select hlm117.owner_columns(rel) loop
   execute format('alter table public.%I alter column %I drop not null',tab,k);
  end loop;
  execute format('drop trigger if exists byline117 on public.%I',tab);
  execute format('create trigger byline117 after insert or delete on public.%I for each row execute function hlm117.byline_write()',tab);
 end loop;
end $$;
insert into hlm117.byline select source,item,owner_id from public.credit96 on conflict do nothing;

-- Keep the existing unique key for ON CONFLICT, but allow multiple detached authors.
alter table public.wine_reviews68 add column if not exists id117 uuid default gen_random_uuid() not null;
alter table public.wine_reviews68 add column if not exists visible117 boolean not null default false;
do $$ begin
 if not exists(select from pg_constraint where conrelid='public.wine_reviews68'::regclass and conname='review117_pk') then
  alter table public.wine_reviews68 drop constraint wine_reviews68_pkey,
   add constraint review117_pk primary key(id117),
   add constraint reviewer117 unique(author,entry_id,vintage);
  alter table public.wine_reviews68 alter column author drop not null;
  alter table public.wine_reviews68 drop constraint wine_reviews68_author_fkey,
   add constraint reviewer117_fk foreign key(author) references auth.users on delete set null;
 end if;
end $$;

create or replace function hlm117.detach() returns trigger language plpgsql security definer set search_path='' as $$
declare tab text;k text;rel regclass;changes text;match text;
begin
 if tg_op='UPDATE' and (old.deleted_at is not null or new.deleted_at is null) then return new;end if;
 update public.wine_reviews68 r set author=null,visible117=(
  old.deleted_at is null and old.email_confirmed_at is not null and not coalesce(old.is_anonymous,false)
  and (old.banned_until is null or old.banned_until<=now())
  and exists(select from public.hlm_team52 where member=old.id and enabled and role_name='wine' and wine_alias is not null)
  and exists(select from public.taste_entries e join public.wines54 w on e.id=w.entry_id
   where e.id::text=r.entry_id and e.published and coalesce(w.vintage::text,'')=r.vintage)
 ) where author=old.id;
 foreach tab in array array['guestbook_entries','recipe_suggestions','taste_suggestions'] loop
  rel:=format('public.%I',tab)::regclass;
  changes:='display_name=''Anonymer Masa-Gast''';
  match:='exists(select from hlm117.byline b where b.src=$2 and b.item=g.id::text and b.person=$1)';
  for k in select hlm117.owner_columns(rel) loop
   changes:=changes||format(', %I=null',k);
   match:=match||format(' or g.%I=$1',k);
  end loop;
  if tab='taste_suggestions' then changes:=changes||',publish_name=false,contact_email=null';end if;
  execute format('update public.%I g set %s where %s',tab,changes,match) using old.id,tab;
 end loop;
 delete from public.credit96 where owner_id=old.id;
 delete from hlm117.byline where person=old.id;
 update hlm117.images set uploader=null where uploader=old.id;
 if tg_op='DELETE' then return old;end if;
 return new;
end $$;
drop trigger if exists detach117 on auth.users;
create trigger detach117 before delete or update of deleted_at on auth.users for each row execute function hlm117.detach();
revoke all on all functions in schema hlm117 from public,anon,authenticated;

-- Show only detached ratings which were public at the time of removal.
create or replace function public.wine_guide62() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(x||jsonb_build_object('rating',to_jsonb(t)-'entry_id','reviews',
 (select coalesce(jsonb_agg(jsonb_build_object('name',coalesce(m.wine_alias,'Anonymer Masa-Gast'),'anonymous117',r.author is null,'rating',r.rating) order by m.wine_alias),'[]')
 from public.wine_reviews68 r left join public.hlm_team52 m on m.member=r.author left join auth.users u on u.id=m.member
 where ((r.author is null and r.visible117) or (m.role_name='wine' and m.enabled and m.wine_alias is not null and u.deleted_at is null and u.email_confirmed_at is not null
 and (u.banned_until is null or u.banned_until<=now()) and not coalesce(u.is_anonymous,false)))
 and r.entry_id=x->>'id' and r.vintage=coalesce(x->>'vintage','')))),'[]')
 from jsonb_array_elements(public.wine_guide54()) x
 join public.taste_entries e on e.id::text=x->>'id' and e.published
 left join public.ratings62 t on t.entry_id=e.id and e.personally_tasted and t.vintage is not distinct from (x->>'vintage')
$$;
revoke all on function public.wine_guide62() from public;
grant execute on function public.wine_guide62() to anon,authenticated;

-- Preserve even tips whose only public credit was the author name.
create or replace function public.community_tips50() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_strip_nulls(to_jsonb(t)) order by entry,credit),'[]') from (
 select distinct e.id::text as entry,case when s.display_name='Anonymer Masa-Gast' and not s.publish_name then 'Anonymer Masa-Gast'
 when r.show_credit and s.publish_name then nullif(btrim(s.display_name),'') end as credit,
 r.venue_contact as contact,r.community_note as note
 from public.inbox_reviews r join public.taste_entries e on e.id::text=r.draft_id
 join public.taste_suggestions s on s.id::text=r.item
 where r.source='place' and r.decision='approved' and e.published
 ) t where credit is not null or contact is not null or note is not null
$$;

-- Separate image licence receipts, never apply to profile or journal images.
create or replace function public.image_terms117(p_lang text,p_version text,p_file text default null,p_digest text default null)
returns text language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();obj uuid;terms text;
begin
 if uid is null or coalesce(public.hlm_role52(),'') not in ('admin','wine') or p_version is distinct from '117.1' then raise exception 'Forbidden or outdated terms';end if;
 perform 1 from auth.users where id=uid and deleted_at is null and email_confirmed_at is not null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now()) for share;
 if not found then raise exception 'Inactive account';end if;
 terms:=case p_lang
 when 'de' then 'Ich habe die nötigen Rechte und Freigaben für dieses Foto. Ich erlaube Hai la masă!, es für redaktionelle Beiträge auf hailamasa.md und in der PWA weltweit, unentgeltlich und nicht exklusiv für die Dauer der Schutzfrist zu speichern, zu vervielfältigen, zuzuschneiden, zu skalieren und öffentlich zugänglich zu machen. Das gilt auch nach Kontolöschung ohne meinen Profilnamen. Meine Rechte am Bild und zwingende gesetzliche Rechte bleiben bestehen.'
 when 'en' then 'I hold the necessary rights and permissions for this photo. I grant Hai la masă! a worldwide, royalty-free, non-exclusive licence for the term of protection to store, reproduce, crop, resize and publicly display it in editorial content on hailamasa.md and its PWA. This continues without my profile name after account deletion. I retain my rights in the photo and all mandatory statutory rights.'
 when 'ro' then 'Dețin drepturile și acordurile necesare pentru această fotografie. Acord proiectului Hai la masă! o licență mondială, gratuită și neexclusivă pe durata protecției pentru stocare, reproducere, decupare, redimensionare și punere la dispoziția publicului în materiale editoriale pe hailamasa.md și în PWA. Licența continuă după ștergerea contului, fără numele meu de profil. Îmi păstrez drepturile asupra imaginii și drepturile legale obligatorii.' end;
 if terms is null then raise exception 'Unknown language';end if;
 if p_file is null then return terms;end if;
 if p_file !~ '^[a-f0-9-]{36}[.]jpg$' or coalesce(p_digest,'') !~ '^[a-f0-9]{64}$' then raise exception 'Invalid image';end if;
 select id into strict obj from storage.objects where bucket_id='hlm-photos' and name=p_file and owner_id=uid::text and metadata->>'mimetype'='image/jpeg';
 insert into hlm117.images(object_id,path,version,language,terms,digest,uploader) values(obj,p_file,p_version,p_lang,terms,p_digest,uid);
 return 'ok';
end $$;
revoke all on function public.image_terms117(text,text,text,text) from public,anon;
grant execute on function public.image_terms117(text,text,text,text) to authenticated;

-- Legacy clients must not publish a new wine upload without the receipt.
create or replace function hlm117.check_cover() returns trigger language plpgsql security definer set search_path='' as $$
declare prefix constant text:='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/';
begin
 if tg_op='UPDATE' and new.image_url is not distinct from old.image_url then return new;end if;
 if starts_with(new.image_url,prefix) and public.hlm_role52()='wine' and not exists(
  select from hlm117.images i join storage.objects o on o.id=i.object_id and o.name=i.path and o.bucket_id='hlm-photos'
  where i.uploader=auth.uid() and prefix||i.path=new.image_url) then raise exception 'Image licence required';end if;
 return new;
end $$;
revoke all on function hlm117.check_cover() from public,anon,authenticated;
drop trigger if exists cover117 on public.taste_entries;
create trigger cover117 before insert or update of image_url on public.taste_entries for each row execute function hlm117.check_cover();

notify pgrst,'reload schema';
commit;
select to_regprocedure('public.image_terms117(text,text,text,text)') as image_terms,
 exists(select from pg_trigger where tgrelid='auth.users'::regclass and tgname='detach117' and tgenabled='O') as detach,
 has_table_privilege('authenticated','hlm117.images','select') as direct_read,
 has_function_privilege('anon','public.image_terms117(text,text,text,text)','execute') as anonymous_upload;
