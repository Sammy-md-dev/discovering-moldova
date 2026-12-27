-- Run once in Supabase SQL Editor. Archiving never changes publication.
begin;
create table if not exists public.inbox_reviews (
 source text not null check(source in ('guest','suggest','place')),
 item text not null, archived boolean not null default false,
 decision text check(decision in ('approved','rejected')),
 draft_id text, primary key(source,item)
);
alter table public.inbox_reviews enable row level security;
revoke all on public.inbox_reviews from public, anon, authenticated;

create or replace function public.admin_inbox(
 p_source text default null, p_item text default null, p_action text default 'list',
 p_data jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 review public.inbox_reviews%rowtype;
 new_id public.taste_entries.id%type;
 label text := btrim(p_data->>'title');
 slug_value text := p_data->>'slug';
 url_value text := nullif(btrim(p_data->>'website_url'),'');
begin
 if public.is_admin() is not true then raise exception 'Forbidden'; end if;
 if p_action='list' then
  return jsonb_build_object(
   'reviews', (select coalesce(jsonb_agg(r),'[]') from public.inbox_reviews r),
   'places', (select coalesce(jsonb_agg(to_jsonb(s) order by s.created_at desc),'[]') from public.taste_suggestions s),
   'categories',(select coalesce(jsonb_agg(c.id order by c.id),'[]') from public.taste_categories c),
   'entries',(select coalesce(jsonb_agg(jsonb_build_object('title',e.title,'slug',e.slug)),'[]') from public.taste_entries e)
  );
 end if;
 if p_source='place' then
  perform 1 from public.taste_suggestions where id::text=p_item for update;
 elsif p_source='guest' then
  perform 1 from public.guestbook_entries where id::text=p_item for update;
 elsif p_source='suggest' then
  perform 1 from public.recipe_suggestions where id::text=p_item for update;
 else raise exception 'Unknown source'; end if;
 if not found then raise exception 'Missing submission'; end if;
 insert into public.inbox_reviews(source,item) values(p_source,p_item) on conflict do nothing;
 select * into review from public.inbox_reviews where source=p_source and item=p_item for update;
 if p_action in ('archive','restore') then
  update public.inbox_reviews set archived=(p_action='archive') where source=p_source and item=p_item;
 elsif p_source='place' and review.draft_id is null and not review.archived then
  if p_action='draft' then
   if coalesce(length(label),0) not between 1 and 180 or coalesce(slug_value,'') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or length(slug_value)>120 or (url_value is not null and url_value !~* '^https?://[^[:space:]]+$')
    or not exists(select 1 from public.taste_categories where id::text=p_data->>'category')
    then raise exception 'Invalid draft'; end if;
   perform pg_advisory_xact_lock(hashtext(lower(label)));
   if exists(select 1 from public.taste_entries where lower(btrim(title))=lower(label) or slug=slug_value)
    then raise exception 'Duplicate entry'; end if;
   insert into public.taste_entries(slug,title,address,website_url,entry_type,personally_visited,personally_tasted,personally_experienced,personally_recommended,discovery_status,coming_soon,published)
   values(slug_value,label,nullif(btrim(p_data->>'address'),''),url_value,'place',false,false,false,false,'to_discover',true,false) returning id into new_id;
   insert into public.taste_entry_categories(entry_id,category_id)
    select new_id,id from public.taste_categories where id::text=p_data->>'category';
   update public.inbox_reviews set decision='approved',draft_id=new_id::text where source=p_source and item=p_item;
  elsif p_action in ('approved','rejected') then
   update public.inbox_reviews set decision=p_action where source=p_source and item=p_item;
  else raise exception 'Unknown action'; end if;
 else raise exception 'Already processed or unsupported action'; end if;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.admin_inbox(text,text,text,jsonb) from public,anon;
grant execute on function public.admin_inbox(text,text,text,jsonb) to authenticated;
commit;
select to_regprocedure('public.admin_inbox(text,text,text,jsonb)') as installed;
