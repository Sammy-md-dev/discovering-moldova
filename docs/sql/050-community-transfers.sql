-- 50 / Requires admin_inbox (45). Place tips remain separate from personal ratings.
begin;
alter table public.inbox_reviews
 add column if not exists linked_existing boolean not null default false,
 add column if not exists show_credit boolean not null default false,
 add column if not exists venue_contact text,
 add column if not exists community_note text;

create or replace function public.admin_community50(p_action text default 'list',p_item text default null,p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 tip public.taste_suggestions%rowtype;
 rev public.inbox_reviews%rowtype;
 target public.taste_entries%rowtype;
 credit boolean:=coalesce((p_data->>'credit')::boolean,false);
 contact text:=nullif(btrim(p_data->>'contact'),'');
 note text:=nullif(btrim(p_data->>'note'),'');
 output jsonb;
begin
 if public.is_admin() is not true then raise exception 'Forbidden';end if;
 if p_action='list' then
 output:=public.admin_inbox('place',null,'list','{}');
 return jsonb_set(output,'{entries}',(select coalesce(jsonb_agg(jsonb_build_object('id',id::text,'title',title,'address',address,'slug',slug,'published',published) order by title),'[]') from public.taste_entries))||'{"transfer":true}'::jsonb;
 end if;
 select * into strict tip from public.taste_suggestions where id::text=p_item for update;
 insert into public.inbox_reviews(source,item) values('place',p_item) on conflict do nothing;
 select * into strict rev from public.inbox_reviews where source='place' and item=p_item for update;
 if rev.archived then raise exception 'Archived';end if;
 if p_action='unlink' and rev.linked_existing then
 update public.inbox_reviews set decision=null,draft_id=null,linked_existing=false,show_credit=false,venue_contact=null,community_note=null where source='place' and item=p_item;
 return '{"ok":true}'::jsonb;
 end if;
 if credit and (tip.publish_name is not true or nullif(btrim(tip.display_name),'') is null) then raise exception 'No consent';end if;
 if nullif(btrim(tip.contact_email),'') is not null and
 position(lower(btrim(tip.contact_email)) in lower(concat_ws(' ',contact,note,case when credit then tip.display_name end,p_data->>'title',p_data->>'address',p_data->>'website_url')))>0 then
 raise exception 'Private email';end if;
 if length(contact)>300 or length(note)>1500 then raise exception 'Too long';end if;
 if p_action='draft' and rev.draft_id is null then
 output:=public.admin_inbox('place',p_item,'draft',p_data);
 select * into strict rev from public.inbox_reviews where source='place' and item=p_item;
 elsif p_action='link' and rev.draft_id is null then
 select * into strict target from public.taste_entries where id::text=p_data->>'entry' for share;
 rev.draft_id:=target.id::text;
 rev.linked_existing:=true;
 elsif p_action='details' and rev.draft_id is not null then
 if rev.draft_id is distinct from p_data->>'entry' then raise exception 'Changed entry';end if;
 else raise exception 'Invalid transfer';end if;
 select * into strict target from public.taste_entries where id::text=rev.draft_id for share;
 if target.published and (credit or note is not null or contact is not null) and (p_data->>'confirm_public') is distinct from 'true' then raise exception 'Confirm publication';end if;
 update public.inbox_reviews set decision='approved',draft_id=rev.draft_id,linked_existing=rev.linked_existing,show_credit=credit,venue_contact=contact,community_note=note where source='place' and item=p_item;
 return jsonb_build_object('id',rev.draft_id);
end $$;
revoke all on function public.admin_community50(text,text,jsonb) from public,anon;
grant execute on function public.admin_community50(text,text,jsonb) to authenticated;

create or replace function public.community_tips50()
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('entry',entry,'credit',credit,'contact',contact,'note',note)) order by entry,credit),'[]')
 from (
 select distinct e.id::text as entry,case when r.show_credit and s.publish_name is true then nullif(btrim(s.display_name),'') end as credit,
 r.venue_contact as contact,r.community_note as note
 from public.inbox_reviews r join public.taste_entries e on e.id::text=r.draft_id
 join public.taste_suggestions s on s.id::text=r.item
 where r.source='place' and r.decision='approved' and e.published
 ) tips where credit is not null or contact is not null or note is not null;
$$;
revoke all on function public.community_tips50() from public;
grant execute on function public.community_tips50() to anon,authenticated;
commit;
select to_regprocedure('public.admin_community50(text,text,jsonb)') as installed,
 to_regprocedure('public.community_tips50()') as public_tips;
