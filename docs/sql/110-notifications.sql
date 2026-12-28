-- After 107. Current account events only. No tokens or dietary notes.
begin;
create table if not exists public.alerts110(owner_id uuid primary key references auth.users on delete cascade, seen jsonb not null default '{}', muted jsonb not null default '[]');
alter table public.alerts110 enable row level security;
revoke all on public.alerts110 from public,anon,authenticated;
create or replace function public.notifications110(action text default 'list',payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); addr text; items jsonb; prefs public.alerts110%rowtype;
begin
 select lower(email) into addr from auth.users where id=me and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now());
 if addr is null then raise exception 'Forbidden';end if;
 if action is null or action not in ('list','read','prefs') or length(payload::text)>50000 then raise exception 'Invalid';end if;
 if action<>'list' then
  insert into public.alerts110(owner_id) values(me) on conflict do nothing;
  perform 1 from public.alerts110 where owner_id=me for update;
 end if;
 with hosts as (
 select d.*,t.shopping,t.split105 from public.dinners81 d left join public.dinner_team100 t on t.dinner=d.id
 where d.dinner_at>now() and (d.notice102->>'kind') is distinct from 'cancel' and (d.owner_id=me or public.co100(d.id,me))
 ), events as (
 select d.id,d.dinner_at,d.info->>'host' as host,
 case when d.notice102->>'kind'='cancel' then 'cancel'
 when d.dinner_at<=now()-interval '2 hours' and g.answer='yes' and g.feedback is null and g.ratings107='[]' then 'rate'
 when d.dinner_at>now() and d.notice102->>'kind' in ('again','notify') and (g.answer is null or g.answer='yes') then 'change'
 when d.dinner_at>now() and g.answer is null then 'invite' end as kind,
 g.slot::text||coalesce(d.notice102->>'id','') as version,'' as detail
 from public.dinner_delivery95 m join public.dinner_guests81 g on g.token=m.ticket join public.dinners81 d on d.id=g.dinner
 where (m.recipient=addr or m.saved_by=me) and d.dinner_at>=now()-interval '14 days'
 union all
 select d.id,d.dinner_at,d.info->>'host','co',t.revision::text,'' from public.dinner_team100 t join public.dinners81 d on d.id=t.dinner
 where t.member_id=me and t.address=addr and t.co_name is null and d.dinner_at>now() and (d.notice102->>'kind') is distinct from 'cancel'
 union all
 select h.id,h.dinner_at,h.info->>'host',g.answer,g.slot::text||coalesce(g.consent_at::text,''),coalesce(nullif(g.display_name,''),'#'||g.slot)
 from hosts h join public.dinner_guests81 g on g.dinner=h.id where g.answer is not null
 union all
 select h.id,h.dinner_at,h.info->>'host','shop',s.lines,s.qty::text from hosts h cross join lateral (
 select count(*) qty,string_agg(line,chr(10) order by pos) lines from unnest(string_to_array(h.shopping,chr(10))) with ordinality i(line,pos)
 where trim(line)<>'' and line not like '✓ %' and h.split105->((pos-1)::text)->>'who'=case when h.owner_id=me then 'host' else 'co' end
 ) s where s.qty>0
 union all
 select id,dinner_at,info->>'host','prep',dinner_at::text,'' from hosts
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',md5(id::text||kind||version),'event',id,'type',kind,'date',dinner_at,'host',host,'detail',detail) order by dinner_at,kind),'[]') into items from events where kind is not null;
 if action='read' then
  update public.alerts110 set seen=coalesce((select jsonb_object_agg(v->>'id',true) from jsonb_array_elements(items) v where seen ? (v->>'id') or (payload->'ids') ? (v->>'id')),'{}') where owner_id=me;
 elsif action='prefs' then
  update public.alerts110 set muted=(select coalesce(jsonb_agg(k),'[]') from unnest(array['invite','reply','change','co','shop','prep','rate']) k where (payload->'muted') ? k) where owner_id=me;
 end if;
 select * into prefs from public.alerts110 where owner_id=me;
 return jsonb_build_object('items',items,'muted',coalesce(prefs.muted,'[]'),'seen',coalesce(prefs.seen,'{}'));
end $$;
revoke all on function public.notifications110(text,jsonb) from public,anon,authenticated;
grant execute on function public.notifications110(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.notifications110(text,jsonb)') as notifications,has_function_privilege('anon','public.notifications110(text,jsonb)','execute') as anonymous_access,has_table_privilege('authenticated','public.alerts110','select') as direct_read;