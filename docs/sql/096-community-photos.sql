-- Requires 050 and 091. Retain the existing moderation rules and grants.
begin;
create table if not exists public.credit96(
 source text not null, item text not null, owner_id uuid not null references auth.users(id) on delete cascade,
 consent text not null, primary key(source,item)
);
alter table public.credit96 enable row level security;
revoke all on public.credit96 from public,anon,authenticated;

create or replace function public.attach96() returns trigger language plpgsql security definer set search_path='' as $$
declare stamp text;
begin
 if tg_op='DELETE' then
  delete from public.credit96 where source=tg_table_name and item=old.id::text;
  return old;
 end if;
 if (nullif(current_setting('request.headers',true),'')::jsonb->>'x-client-info') is distinct from 'hlm-photo96' then return new; end if;
 if nullif(trim(new.display_name),'') is null then raise exception 'Name required';end if;
 select p.payload#>>'{data,share96}' into stamp from public.masa_private91 p join auth.users u on u.id=p.owner_id
 where p.owner_id=auth.uid() and p.item='profile' and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
 and (p.payload#>>'{data,photo}') like 'data:image/jpeg;base64,%';
 if nullif(stamp,'') is null then raise exception 'Enable photo in Masa mea first';end if;
 insert into public.credit96 values(tg_table_name,new.id::text,auth.uid(),stamp);
 return new;
end $$;
revoke all on function public.attach96() from public,anon,authenticated;
drop trigger if exists photo96 on public.guestbook_entries;
create trigger photo96 after insert or delete on public.guestbook_entries for each row execute function public.attach96();
drop trigger if exists photo96 on public.taste_suggestions;
create trigger photo96 after insert or delete on public.taste_suggestions for each row execute function public.attach96();

create or replace function public.detach96() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.item='profile' and (tg_op='DELETE' or old.payload#>>'{data,share96}' is distinct from new.payload#>>'{data,share96}' or old.payload#>>'{data,photo}' is distinct from new.payload#>>'{data,photo}') then
  delete from public.credit96 where owner_id=old.owner_id;
 end if;
 return null;
end $$;
revoke all on function public.detach96() from public,anon,authenticated;
drop trigger if exists remove_photo96 on public.masa_private91;
create trigger remove_photo96 after update or delete on public.masa_private91 for each row execute function public.detach96();

create or replace function public.avatar96(src text, entry_id text) returns text language sql stable security invoker set search_path='' as $$
 select p.payload#>>'{data,photo}' from public.credit96 c join public.masa_private91 p on p.owner_id=c.owner_id and p.item='profile'
 where c.source=src and c.item=entry_id and c.consent=p.payload#>>'{data,share96}'
 and length(p.payload#>>'{data,photo}') between 25 and 300000 and (p.payload#>>'{data,photo}') ~ '^data:image/jpeg;base64,[a-zA-Z0-9+/]+=*$'
$$;
revoke all on function public.avatar96(text,text) from public,anon,authenticated;

create or replace function public.guestbook96(p_recipe_id public.recipes.id%TYPE) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare part jsonb; rec jsonb; found_id text; result jsonb:='[]';
begin
 for part in select to_jsonb(x) from public.get_guestbook_entries(p_recipe_id) x loop
  for rec in select value from jsonb_array_elements(case when jsonb_typeof(part)='array' then part else jsonb_build_array(part) end) loop
   if jsonb_typeof(rec)<>'object' then continue;end if;
   select case when count(*)=1 then min(g.id::text) end into found_id from public.guestbook_entries g
   where g.recipe_id is not distinct from p_recipe_id and g.status='approved'
   and g.message=rec->>'message' and g.display_name=rec->>'display_name'
   and (rec->>'id' is null or g.id::text=rec->>'id');
   result:=result||jsonb_build_array(rec||jsonb_build_object('avatar96',public.avatar96('guestbook_entries',found_id)));
  end loop;
 end loop;
 return result;
end $$;
revoke all on function public.guestbook96(public.recipes.id%TYPE) from public;
grant execute on function public.guestbook96(public.recipes.id%TYPE) to anon,authenticated;

create or replace function public.tips96() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(tip||jsonb_build_object('avatar96',(
  select case when count(*)=1 then public.avatar96('taste_suggestions',min(s.id::text)) end
  from public.inbox_reviews r join public.taste_suggestions s on s.id::text=r.item
  where r.source='place' and r.decision='approved' and r.show_credit and s.publish_name is true
  and r.draft_id=tip->>'entry' and btrim(s.display_name)=tip->>'credit'
  and r.community_note is not distinct from (tip->>'note') and r.venue_contact is not distinct from (tip->>'contact')
 ))),'[]') from jsonb_array_elements(public.community_tips50()) tip
$$;
revoke all on function public.tips96() from public;
grant execute on function public.tips96() to anon,authenticated;
notify pgrst,'reload schema';
commit;
select to_regproc('public.guestbook96') as guestbook,to_regproc('public.tips96') as tips,
 has_table_privilege('anon','public.credit96','select') as public_read;
