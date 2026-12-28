-- 056 | Enigma 2012. Requires 054 and the winery from 041. Independent of 055.
-- Source https://cojusna.com/product/2012-enigma/ and photographed neck label.
begin;
do $$
declare producer public.taste_entries.id%type; bottle public.taste_entries.id%type;
begin
 if to_regclass('public.wines54') is null then raise exception 'Install SQL 054 first'; end if;
 select e.id into producer from public.taste_entries e
 join public.taste_entry_categories c on c.entry_id=e.id and c.category_id='winery'
 where e.entry_type='place' and e.slug='chateau-cojusna';
 if producer is null then raise exception 'Check winery chateau-cojusna from SQL 041'; end if;
 insert into public.taste_entries(slug,title,entry_type,website_url,description_de,description_en,description_ro,personally_visited,personally_tasted,personally_experienced,personally_recommended,discovery_status,coming_soon,published)
 values('chateau-cojusna-enigma-2012','Enigma 2012 – Château Cojușna','product','https://cojusna.com/product/2012-enigma/',
 'Trockene Rotweincuvée aus der Weinregion Codru in der Republik Moldau. Die Trauben wurden von Hand gelesen. Limitierte Edition, Flasche Nr. 0267.',
 'A dry red blend from Moldova’s Codru wine region, made from hand-picked grapes. Limited edition, bottle no. 0267.',
 'Cupaj roșu sec din regiunea vitivinicolă Codru, Republica Moldova, obținut din struguri culeși manual. Ediție limitată, sticla nr. 0267.',
 false,true,false,true,'known',false,false)
 on conflict (slug) do nothing returning id into bottle;
 if bottle is null then
  if not exists(select from public.taste_entries e join public.wine_places54 l on l.wine_id=e.id
    where e.slug='chateau-cojusna-enigma-2012' and l.purpose='winery' and l.place_id=producer)
  then raise exception 'Existing Enigma entry needs manual review';end if;
  return;
 end if;
 insert into public.wines54(entry_id,vintage,grapes) values(bottle,'2012','Merlot, Fetească Neagră');
 insert into public.wine_places54(wine_id,place_id,purpose) values(bottle,producer,'winery');
end $$;
commit;
select e.title as wine,p.title as winery,e.published,p.published as winery_published,w.vintage,w.grapes
from public.taste_entries e join public.wines54 w on w.entry_id=e.id
join public.wine_places54 l on l.wine_id=e.id and l.purpose='winery'
join public.taste_entries p on p.id=l.place_id where e.slug='chateau-cojusna-enigma-2012';
