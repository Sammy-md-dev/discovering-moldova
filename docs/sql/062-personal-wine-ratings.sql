-- 062 | Optional personal wine ratings. Requires 058. No automatic votes.
begin;
do $$
declare typ text;
begin
 perform 'public.admin_editor58(text,text,jsonb,text)'::regprocedure;
 select atttypid::regtype::text into strict typ from pg_attribute where attrelid='public.taste_entries'::regclass and attname='id';
 execute format('create table if not exists public.ratings62(
 entry_id %s primary key references public.wines54(entry_id) on delete cascade,
 vintage text, score smallint check(score between 1 and 5), favourite boolean not null default false,
 kind text check(kind in (''red'',''white'',''rose'',''sparkling'',''other'')),
 value_code smallint check(value_code between 1 and 4),
 traits text[] not null default array[]::text[],
 de text,en text,ro text)',typ);
end $$;
alter table public.ratings62 enable row level security;
revoke all on public.ratings62 from public,anon,authenticated;
drop trigger if exists audit53 on public.ratings62;
create trigger audit53 after insert or update or delete on public.ratings62 for each row execute function public.capture53('taste','vintage score favourite kind value_code traits de en ro','entry_id','');

create or replace function public.admin_editor62(p_kind text,p_id text default null,p_changes jsonb default null,p_version text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare b jsonb; old_rating jsonb; r jsonb; saved jsonb; ver text; tags text[]; year_text text;
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 b:=public.admin_editor58(p_kind,p_id,null,null);
 if p_id is null then return b;end if;
 select to_jsonb(t)-'entry_id' into old_rating from public.ratings62 t where t.entry_id::text=p_id;
 ver:='62:'||(b->>'version')||':'||md5(coalesce(old_rating::text,''));
 if p_changes is null then return b||jsonb_build_object('rating',old_rating,'version',ver);end if;
 if ver is distinct from p_version then raise exception 'STALE';end if;
 saved:=public.admin_editor58(p_kind,p_id,p_changes-'rating',b->>'version');
 if not (p_changes ? 'rating') then return saved;end if;
 r:=nullif(p_changes->'rating','null');
 if r is null then delete from public.ratings62 where entry_id::text=saved->>'id';return saved;end if;
 select w.vintage into strict year_text from public.wines54 w join public.taste_entries e on e.id=w.entry_id
 where w.entry_id::text=saved->>'id' and e.personally_tasted and e.entry_type='product';
 if old_rating is not null and (old_rating->>'vintage') is distinct from year_text then raise exception 'Use a new wine entry for a different vintage';end if;
 tags:=array(select distinct jsonb_array_elements_text(r->'traits'));
 if not (tags <@ array['fruit','spice','soft','fresh','dry','acid','easy','fine','bold','surprise','unique','balanced','smooth','memorable']) then raise exception 'Invalid trait';end if;
 insert into public.ratings62(entry_id,vintage,score,favourite,kind,value_code,traits,de,en,ro)
 select w.entry_id,year_text,(r->>'score')::smallint,coalesce((r->>'favourite')::boolean,false),r->>'kind',(r->>'value_code')::smallint,tags,r->>'de',r->>'en',r->>'ro'
 from public.wines54 w where w.entry_id::text=saved->>'id'
 on conflict(entry_id) do update set vintage=excluded.vintage, score=excluded.score,favourite=excluded.favourite,kind=excluded.kind,value_code=excluded.value_code,traits=excluded.traits,de=excluded.de,en=excluded.en,ro=excluded.ro;
 return saved;
end $$;
revoke all on function public.admin_editor62(text,text,jsonb,text) from public,anon;
grant execute on function public.admin_editor62(text,text,jsonb,text) to authenticated;

create or replace function public.wine_guide62() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(x||jsonb_build_object('rating',to_jsonb(t)-'entry_id')),'[]')
 from jsonb_array_elements(public.wine_guide54()) x
 join public.taste_entries e on e.id::text=x->>'id' and e.published
 left join public.ratings62 t on t.entry_id=e.id and e.personally_tasted and t.vintage is not distinct from (x->>'vintage')
$$;
revoke all on function public.wine_guide62() from public;
grant execute on function public.wine_guide62() to anon,authenticated;
commit;
select to_regprocedure('public.admin_editor62(text,text,jsonb,text)') as editor,to_regprocedure('public.wine_guide62()') as guide,count(*) as ratings from public.ratings62;
