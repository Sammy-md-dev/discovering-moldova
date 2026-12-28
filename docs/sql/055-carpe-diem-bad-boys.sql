-- 055 | First favourite wine. Run after 054. Draft only. No overwrite on replay.
-- Producer reference https://www.carpediem.md/our-wines/bad-boys describes the 2019 vintage.
begin;
do $$
declare producer public.taste_entries.id%type; bottle public.taste_entries.id%type;
begin
 if to_regclass('public.wines54') is null then raise exception 'Install SQL 054 first'; end if;
 select e.id into producer from public.taste_entries e
 join public.taste_entry_categories c on c.entry_id=e.id and c.category_id='winery'
 where e.entry_type='place' and (lower(e.title) like '%carpe diem%' or e.slug like '%carpe-diem%' or lower(e.title)='casa vinicola luca')
 order by e.published desc,e.id limit 1;
 if producer is null then
  insert into public.taste_entries(slug,title,entry_type,website_url,personally_visited,personally_tasted,personally_experienced,personally_recommended,discovery_status,coming_soon,published)
  values ('carpe-diem-casa-vinicola-luca','Carpe Diem – Casa Vinicolă Luca','place','https://www.carpediem.md/',false,false,false,false,'unassessed',false,false)
  returning id into producer;
  insert into public.taste_entry_categories(entry_id,category_id) values(producer,'winery');
 end if;
 insert into public.taste_entries(slug,title,entry_type,website_url,description_de,description_en,description_ro,personally_visited,personally_tasted,personally_experienced,personally_recommended,discovery_status,coming_soon,published)
 values('carpe-diem-bad-boys','Bad Boys – Carpe Diem','product','https://www.carpediem.md/our-wines/bad-boys',
 'Bad Boys ist eine Rotweincuvée der Casa Vinicolă Luca aus der Republik Moldau. Der Wein gehört zur Reihe „Signature Blends“ von Carpe Diem.',
 'Bad Boys is a Moldovan red blend from Casa Vinicolă Luca, part of the Carpe Diem Signature Blends collection.',
 'Bad Boys este un cupaj roșu din Republica Moldova, produs de Casa Vinicolă Luca și inclus în colecția Signature Blends de la Carpe Diem.',
 false,true,false,true,'known',false,false)
 on conflict (slug) do nothing returning id into bottle;
 if bottle is null then
  if not exists(select from public.taste_entries e join public.wine_places54 l on l.wine_id=e.id
    where e.slug='carpe-diem-bad-boys' and l.purpose='winery' and l.place_id=producer)
  then raise exception 'Existing Bad Boys entry needs manual review';end if;
  return;
 end if;
 insert into public.wines54(entry_id) values(bottle);
 insert into public.wine_places54(wine_id,place_id,purpose) values(bottle,producer,'winery');
end $$;
commit;
select e.title as wine,p.title as winery,e.published,p.published as winery_published,w.vintage
from public.taste_entries e join public.wines54 w on w.entry_id=e.id
join public.wine_places54 l on l.wine_id=e.id and l.purpose='winery'
join public.taste_entries p on p.id=l.place_id where e.slug='carpe-diem-bad-boys';
