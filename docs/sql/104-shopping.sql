-- After 100 and 102. One private basket per confirmed account.
begin;
create table if not exists public.baskets104(
 owner_id uuid primary key references auth.users(id) on delete cascade,
 list_id uuid not null, version uuid not null, contents jsonb not null
);
alter table public.baskets104 enable row level security;
revoke all on public.baskets104 from public,anon,authenticated;

create or replace function public.shopping104(action text default 'read', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); b public.baskets104%rowtype; d public.dinners81%rowtype; team public.dinner_team100%rowtype;
 ev uuid; idx integer; lines text[]; line text; change_item record; updated jsonb; label text; token uuid;
begin
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())) then raise exception 'Forbidden';end if;
 if payload is null or octet_length(payload::text)>1500000 then raise exception 'INVALID';end if;
 if action='dinners' then
  return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'date',dinner_at,'host',info->>'host','menu',info->'menu') order by dinner_at),'[]') from public.dinners81 where (owner_id=me or public.co100(id,me)) and (notice102->>'kind') is distinct from 'cancel' and dinner_at>now());
 end if;
 if action in ('team','tick','append') then
  ev:=(payload->>'event')::uuid;
  select * into d from public.dinners81 where id=ev and dinner_at>now() and (notice102->>'kind') is distinct from 'cancel' for share;
  if not found then raise exception 'Forbidden';end if;
  select * into team from public.dinner_team100 where dinner=ev for update;
  if d.owner_id is distinct from me and public.co100(ev,me) is not true then raise exception 'Forbidden';end if;
  if action<>'team' then
   if team.dinner is null then insert into public.dinner_team100(dinner) values(ev) returning * into team;end if;
   lines:=string_to_array(team.shopping,E'\n');
   if action='tick' then
    idx:=(payload->>'index')::integer+1;
    label:=regexp_replace(lines[idx],'^✓ ','');
    if label is null or label is distinct from (payload->>'label') or jsonb_typeof(payload->'done') is distinct from 'boolean' then raise exception 'STALE';end if;
    lines[idx]:=case when (payload->>'done')::boolean then '✓ ' else '' end||label;
   else
    if jsonb_typeof(payload->'lines') is distinct from 'array' or jsonb_array_length(payload->'lines')>500 then raise exception 'INVALID';end if;
    foreach line in array array(select jsonb_array_elements_text(payload->'lines')) loop
     line:=btrim(regexp_replace(line,E'[\r\n]+',' ','g'));
     if coalesce(length(line),0) not between 1 and 500 or line like '✓ %' then raise exception 'INVALID';end if;
     if not (line=any(lines) or ('✓ '||line)=any(lines)) then lines:=array_append(lines,line);end if;
    end loop;
   end if;
   if length(array_to_string(lines,E'\n'))>12000 then raise exception 'FULL';end if;
   update public.dinner_team100 set shopping=array_to_string(lines,E'\n'),revision=gen_random_uuid() where dinner=ev returning * into team;
  end if;
  return jsonb_build_object('shopping',coalesce(team.shopping,''),'revision',team.revision);
 end if;
 if action<>'read' then perform pg_advisory_xact_lock(hashtext('basket104'||me::text));end if;
 select * into b from public.baskets104 where owner_id=me;
 if action='replace' then
  updated:=payload->'contents';token:=(payload->>'list')::uuid;
  if token is null or jsonb_typeof(updated->'items') is distinct from 'array' or jsonb_typeof(updated->'dishes') is distinct from 'array' or jsonb_array_length(updated->'items') not between 1 and 500 then raise exception 'INVALID';end if;
  if b.list_id is distinct from token then
   if b.version is distinct from (payload->>'version')::uuid then raise exception 'STALE';end if;
   insert into public.baskets104 values(me,token,gen_random_uuid(),updated) on conflict(owner_id) do update set list_id=excluded.list_id,version=excluded.version,contents=excluded.contents returning * into b;
  end if;
 elsif action='clear' then
  if b.owner_id is not null and b.version is distinct from (payload->>'version')::uuid then raise exception 'STALE';end if;
  delete from public.baskets104 where owner_id=me;
  return '{}'::jsonb;
 elsif action='checks' then
  if b.list_id is null or b.list_id is distinct from (payload->>'list')::uuid or jsonb_typeof(payload->'checks') is distinct from 'object' then raise exception 'STALE';end if;
  updated:=b.contents;
  for change_item in select * from jsonb_each(payload->'checks') loop
   idx:=change_item.key::integer;
   if idx<0 or idx>=jsonb_array_length(updated->'items') or jsonb_typeof(change_item.value)<>'boolean' then raise exception 'INVALID';end if;
   updated:=jsonb_set(updated,array['items',idx::text,'done'],change_item.value);
  end loop;
  update public.baskets104 set contents=updated,version=gen_random_uuid() where owner_id=me returning * into b;
 elsif action is distinct from 'read' then raise exception 'INVALID';end if;
 if b.owner_id is null then return '{}'::jsonb;end if;
 if action='read' and b.version::text=payload->>'version' then return '{"unchanged":true}'::jsonb;end if;
 return jsonb_build_object('list',b.list_id,'version',b.version,'contents',b.contents);
end $$;
revoke all on function public.shopping104(text,jsonb) from public,anon,authenticated;
grant execute on function public.shopping104(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.shopping104(text,jsonb)') as shopping,has_function_privilege('anon','public.shopping104(text,jsonb)','execute') as anonymous_access,has_table_privilege('authenticated','public.baskets104','select') as direct_read;
