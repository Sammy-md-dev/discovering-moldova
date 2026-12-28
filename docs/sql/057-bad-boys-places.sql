-- 057 | After 055. No publication changes. Source: owner report, 28 Dec 2026.
begin;
alter table public.wine_places54 drop constraint if exists wine_places54_purpose_check;
alter table public.wine_places54 add constraint wine_places54_purpose_check check(purpose in ('winery','buy','drink','seen'));
do $$
declare w public.taste_entries.id%type; p public.taste_entries.id%type; r record;
begin
 select e.id into strict w from public.taste_entries e join public.wines54 b on b.entry_id=e.id where e.slug='carpe-diem-bad-boys' for update of e;
 for r in select * from (values
 ('carpe-diem-wine-shop-bar','Carpe Diem Wine Shop & Bar','buy','Str. Columna 136, Chișinău','https://www.wineshop.md/','^(vinoteca )?carpe diem( wine.*| bar.*)?$'),
 ('tiflis-center','Tiflis Center','seen',null,null,'tiflis.*(center|centru|centre)'),
 ('divus','DIVUS','seen',null,'https://divus.md/','^(restaurant(ul)? )?divus( restaurant)?$')
 ) as x(slug,title,purpose,address,url,pattern) loop
 select e.id into p from public.taste_entries e where e.entry_type='place'
 and (e.slug=r.slug or lower(trim(e.title))~r.pattern or (r.slug='tiflis-center' and e.slug in ('tiflis-centru','tiflis-centre')))
 and not exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery')
 and not exists(select from public.wine_places54 l where l.place_id=e.id and l.purpose='winery')
 order by (e.slug=r.slug) desc,e.published desc,e.id limit 1;
 if p is null then
  insert into public.taste_entries(slug,title,entry_type,address,website_url,personally_visited,personally_tasted,personally_experienced,personally_recommended,discovery_status,coming_soon,published)
  values(r.slug,r.title,'place',r.address,r.url,false,false,false,false,'unassessed',false,false) returning id into p;
  insert into public.taste_entry_categories(entry_id,category_id)
  select p,c.id from public.taste_categories c where c.id=case when r.purpose='buy' then 'wine_bar' else 'restaurant' end on conflict do nothing;
 end if;
 insert into public.wine_places54(wine_id,place_id,purpose) values(w,p,r.purpose) on conflict do nothing;
 end loop;
 update public.taste_entries set
 experience_de=coalesce(nullif(experience_de,''),'Bad Boys gibt es im Carpe Diem Wine Shop & Bar. Als ich zuletzt nachgesehen habe, war er dort ausverkauft.'),
 experience_en=coalesce(nullif(experience_en,''),'Carpe Diem Wine Shop & Bar carries Bad Boys. It was sold out the last time I checked.'),
 experience_ro=coalesce(nullif(experience_ro,''),'Bad Boys se găsește la Carpe Diem Wine Shop & Bar. Ultima dată când am verificat, stocul era epuizat.')
 where id=w;
end $$;
commit;
select l.purpose,p.title as place,p.published as place_published,e.published as wine_published,e.experience_de
from public.wine_places54 l join public.taste_entries p on p.id=l.place_id join public.taste_entries e on e.id=l.wine_id
where e.slug='carpe-diem-bad-boys' order by l.purpose,p.title;
