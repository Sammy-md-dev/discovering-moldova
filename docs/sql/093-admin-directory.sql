-- Requires 052 and 091. Read-only, administrators only. No journal or rating rows.
begin;
create or replace function public.admin_directory93(p_search text default '', p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare q text:=lower(left(btrim(coalesce(p_search,'')),160));
begin
 if auth.uid() is null or public.is_admin() is not true then
  raise exception 'Forbidden' using errcode='42501';
 end if;
 return (
  with registered as (
   select u.email,u.created_at,u.last_sign_in_at,
    u.email_confirmed_at is not null as confirmed,
    u.banned_until>now() as blocked,
    case when u.id=auth.uid() then 'admin' else t.role_name end as team_role,
    t.enabled as role_enabled,
    case when p.payload#>>'{data,language}' in ('de','en','ro') then p.payload#>>'{data,language}' end as preferred_language
   from auth.users u
   left join public.hlm_team52 t on t.member=u.id
   left join public.masa_private91 p on p.owner_id=u.id and p.item='profile'
   where u.deleted_at is null and not coalesce(u.is_anonymous,false)
    and nullif(u.email,'') is not null and strpos(lower(u.email),q)>0
  ), page as (
   select * from registered order by created_at desc,email
   limit 20 offset greatest(coalesce(p_offset,0),0)
  )
  select jsonb_build_object('total',(select count(*) from registered),'rows',
   coalesce(jsonb_agg(to_jsonb(page) order by created_at desc,email),'[]'::jsonb)) from page
 );
end $$;
revoke all on function public.admin_directory93(text,integer) from public,anon,authenticated;
grant execute on function public.admin_directory93(text,integer) to authenticated;
notify pgrst,'reload schema';
commit;
select to_regprocedure('public.admin_directory93(text,integer)') as directory,
 has_function_privilege('anon','public.admin_directory93(text,integer)','execute') as anonymous_access;
