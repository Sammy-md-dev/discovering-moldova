-- 063 | Publish only the two reviewed wines. Requires 054–058 and 062.
-- Includes the vintage correction from 059. Existing editorial text and ratings stay intact.
begin;
do $$
declare
 bottle public.taste_entries.id%type;
 enigma public.taste_entries.id%type;
 destination public.taste_entries.id%type;
 r record;
 root constant text := 'https://hailamasa.md/wine/images/';
  blend constant text:='45 % Fetească Neagră · 45 % Saperavi · 5 % Cabernet Sauvignon · 5 % Merlot';
begin
 select id into strict bottle from public.taste_entries where slug='carpe-diem-bad-boys' and entry_type='product' for update;
 select id into strict enigma from public.taste_entries where slug='chateau-cojusna-enigma-2012' and entry_type='product' for update;
 perform 1 from public.wines54 where entry_id in (bottle,enigma) order by entry_id for update;
 if not exists(select from public.wines54 where entry_id=enigma and vintage='2012' and nullif(trim(grapes),'') is not null)
 then raise exception 'Check Enigma 2012 (056)'; end if;
 update public.wines54 set vintage='2019',grapes=blend where entry_id=bottle
 and coalesce(nullif(trim(vintage),''),'2019')='2019' and coalesce(nullif(trim(grapes),''),blend)=blend;
 if not found then raise exception 'Missing or conflicting wine profile. Review Bad Boys before updating.'; end if;
 update public.taste_entries set
 description_de=case when description_de='Bad Boys ist eine Rotweincuvée der Casa Vinicolă Luca aus der Republik Moldau. Der Wein gehört zur Reihe „Signature Blends“ von Carpe Diem.' then 'Bad Boys ist eine trockene Rotweincuvée von Casa Vinicolă Luca. Der Jahrgang 2019 reifte 20 Monate in französischen Eichenbarriques. 14,5 % vol. · 0,75 l' else description_de end,
 description_en=case when description_en='Bad Boys is a Moldovan red blend from Casa Vinicolă Luca, part of the Carpe Diem Signature Blends collection.' then 'Bad Boys is a dry red blend from Casa Vinicolă Luca. The 2019 vintage spent 20 months in French oak barrels. 14.5% ABV · 750 ml' else description_en end,
 description_ro=case when description_ro='Bad Boys este un cupaj roșu din Republica Moldova, produs de Casa Vinicolă Luca și inclus în colecția Signature Blends de la Carpe Diem.' then 'Bad Boys este un cupaj roșu sec de la Casa Vinicolă Luca. Vinul din recolta anului 2019 a fost maturat 20 de luni în baricuri de stejar francez. 14,5% vol. · 0,75 l' else description_ro end
 where id=bottle;
 for r in select * from (values
 (bottle,'winery','casa-vinicola-luca','carpe-diem-casa-vinicola-luca'),
 (enigma,'winery','chateau-cojusna',null),
 (bottle,'buy','carpe-diem','carpe-diem-wine-shop-bar'),
 (bottle,'seen','tiflis-2','tiflis-center'),
 (bottle,'seen','divus',null)
 ) as x(wid,kind,slug,legacy) loop
  select e.id into strict destination from public.taste_entries e
  where e.slug=r.slug and e.published and e.entry_type='place'
  and (r.kind<>'winery' or exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery')) for share;
  delete from public.wine_places54 l using public.taste_entries p
   where l.wine_id=r.wid and l.purpose=r.kind and l.place_id=p.id and p.slug=r.legacy and not p.published;
  insert into public.wine_places54(wine_id,place_id,purpose) values(r.wid,destination,r.kind)
   on conflict(wine_id,place_id,purpose) do nothing;
 end loop;
 insert into public.taste_entry_categories(entry_id,category_id)
 select e.id,'wine' from public.taste_entries e where e.id in (bottle,enigma)
 and not exists(select from public.taste_entry_categories c where c.entry_id=e.id and category_id='wine');
 insert into public.taste_media(entry_id,media_type,media_url,is_cover,published,sort_order,caption_de,caption_en,caption_ro)
 select bottle,'image',root||'bad-boys-2019-label.webp',false,true,10,
 'Bad Boys 2019 · Rücketikett mit Verkostungsnotiz','Bad Boys 2019 · Back label and tasting note','Bad Boys 2019 · Contraetichetă și note de degustare'
 where not exists(select from public.taste_media where entry_id=bottle and media_url=root||'bad-boys-2019-label.webp');
 update public.taste_entries set published=true,coming_soon=false,
 image_url=coalesce(nullif(trim(image_url),''),root||case when id=bottle then 'bad-boys-2019.webp' else 'enigma-2012.jpg' end)
 where id in (bottle,enigma) and (published is not true or coming_soon is not false or nullif(trim(image_url),'') is null);
 if (select count(*) from jsonb_array_elements(public.wine_guide62()) w
 join jsonb_array_elements(public.favourites58()) g on g->>'id'=w->>'id'
 where w->>'id' in (bottle::text,enigma::text) and g->'tasting'->>'year'=w->>'vintage')<>2
 then raise exception 'Missing public wine or matching producer note. Check 058 and 062.'; end if;
end $$;
commit;
select e.title as wine,w.vintage,p.title as winery,e.published,e.image_url
from public.taste_entries e join public.wines54 w on w.entry_id=e.id
join public.wine_places54 l on l.wine_id=e.id and l.purpose='winery'
join public.taste_entries p on p.id=l.place_id
where e.slug in ('carpe-diem-bad-boys','chateau-cojusna-enigma-2012') order by e.title;
