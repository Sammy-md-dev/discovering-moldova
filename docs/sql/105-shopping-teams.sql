-- Run after 104. Keep the existing dinner plan and shopping104 compatible.
begin;
alter table public.dinner_team100 add column if not exists split105 jsonb not null default '{}';

-- Preserve assignments across edits to the text plan, never transfer them to a new co-host.
create or replace function public.align105() returns trigger
language plpgsql set search_path='' as $$
declare
 before_lines text[]:=string_to_array(old.shopping,E'\n');
 after_lines text[]:=string_to_array(new.shopping,E'\n');
 mapped jsonb:='{}'; meta jsonb; names text[]:='{}'; i int; j int; label text;
begin
 if new.shopping=old.shopping and new.member_id is not distinct from old.member_id and new.co_name is not distinct from old.co_name then return new;end if;
 for i in 1..cardinality(before_lines) loop names:=array_append(names,regexp_replace(before_lines[i],'^✓ ',''));end loop;
 for i in 1..cardinality(after_lines) loop
  label:=regexp_replace(after_lines[i],'^✓ ','');
  j:=case when names[i]=label then i else array_position(names,label) end;
  if j is null then continue;end if;
  names[j]:=null;
  meta:=old.split105->((j-1)::text);
  if meta is null then continue;end if;
  if after_lines[i] not like '✓ %' then meta:=meta-'home';end if;
  if meta->>'who'='co' and (new.member_id is distinct from old.member_id or new.co_name is null) then meta:=meta-'who';end if;
  mapped:=mapped||jsonb_build_object((i-1)::text,meta);
 end loop;
 new.split105:=mapped;
 return new;
end $$;
revoke all on function public.align105() from public,anon,authenticated;
drop trigger if exists align105 on public.dinner_team100;
create trigger align105 before update of shopping,member_id,co_name on public.dinner_team100
 for each row execute function public.align105();

create or replace function public.shopping105(action text,payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 ev uuid:=(payload->>'event')::uuid; t public.dinner_team100%rowtype;
 result jsonb; lines text[]; idx int; label text; store_name text; who text:=payload->>'who';
 meta jsonb; parts jsonb; i int; role_name text; host_name text; co text; choices jsonb;
begin
 if action is null or action not in ('team','tick','append','assign','shop','group','home') then raise exception 'INVALID';end if;
 -- 104 verifies the account, active dinner and accepted membership and locks the rows.
 result:=public.shopping104(case when action in ('tick','append') then action else 'team' end,payload);
 select * into t from public.dinner_team100 where dinner=ev;
 select case when owner_id=auth.uid() then 'host' else 'co' end,info->>'host' into role_name,host_name from public.dinners81 where id=ev;
 if t.member_id is not null and public.co100(ev,t.member_id) then co:=t.co_name;end if;
 parts:=coalesce(t.split105,'{}');
 lines:=string_to_array(coalesce(t.shopping,''),E'\n');
 if action in ('shop','assign','home') then
  idx:=(payload->>'index')::int;
  label:=regexp_replace(lines[idx+1],'^✓ ','');
  if label is null or label is distinct from payload->>'label' then raise exception 'STALE';end if;
 end if;
 if action in ('assign','group') then
  if who is null or who not in ('','host','co') or (who='co' and (co is null or payload->>'co' is distinct from co)) then raise exception 'INVALID';end if;
  if action='group' and (payload->>'revision')::uuid is distinct from t.revision then raise exception 'STALE';end if;
  for i in 1..cardinality(lines) loop
   meta:=coalesce(parts->((i-1)::text),'{}');
   if (action='assign' and i=idx+1) or (action='group' and coalesce(meta->>'shop','')=payload->>'shop' and lines[i] not like '✓ %' and btrim(lines[i])<>'') then
    parts:=jsonb_set(parts,array[(i-1)::text],meta||jsonb_build_object('who',who));
   end if;
  end loop;
 elsif action='shop' then
  store_name:=btrim(payload->>'shop');
  if store_name is null or length(store_name)>90 or store_name~'[[:cntrl:]]' then raise exception 'INVALID';end if;
  parts:=jsonb_set(parts,array[idx::text],coalesce(parts->(idx::text),'{}')||jsonb_build_object('shop',store_name));
 elsif action='home' then
  result:=public.shopping104('tick',payload);
  select split105 into parts from public.dinner_team100 where dinner=ev;
  parts:=jsonb_set(parts,array[idx::text],coalesce(parts->(idx::text),'{}')||jsonb_build_object('home',payload->'done'));
 elsif action='append' and payload ? 'sources' then
  for i in 0..jsonb_array_length(payload->'lines')-1 loop
   label:=btrim(regexp_replace(payload->'lines'->>i,E'[\r\n]+',' ','g'));
   idx:=array_position(lines,label)-1;
   if idx is null or parts->(idx::text) ? 'shop' then continue;end if;
   choices:=payload->'sources'->i;
   if jsonb_typeof(choices) is distinct from 'array' then continue;end if;
   select jsonb_agg(s) into choices from (select btrim(value) s from jsonb_array_elements_text(choices) where length(btrim(value)) between 1 and 90 and value!~'[[:cntrl:]]' limit 8) v;
   if choices is not null then
    parts:=jsonb_set(parts,array[idx::text],coalesce(parts->(idx::text),'{}')||jsonb_build_object('shop',choices->>0,'choices',choices));
   end if;
  end loop;
 end if;
 if parts is distinct from coalesce(t.split105,'{}') then
  update public.dinner_team100 set split105=parts,revision=gen_random_uuid() where dinner=ev returning revision into t.revision;
  result:=result||jsonb_build_object('revision',t.revision);
 end if;
 return result||jsonb_build_object('parts',parts,'host',host_name,'co',co,'me',role_name);
end $$;
revoke all on function public.shopping105(text,jsonb) from public,anon,authenticated;
grant execute on function public.shopping105(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.shopping105(text,jsonb)') as shopping,
 has_function_privilege('anon','public.shopping105(text,jsonb)','execute') as anonymous_access,
 has_table_privilege('authenticated','public.dinner_team100','select') as direct_read;
