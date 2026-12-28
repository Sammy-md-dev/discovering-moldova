-- 059 | Bottle label and https://www.carpediem.md/our-wines/bad-boys
-- After 055. Independent of 058. No publication or media changes.
begin;
do $$
declare
 bottle public.taste_entries.id%type;
 blend constant text:='45 % Fetească Neagră · 45 % Saperavi · 5 % Cabernet Sauvignon · 5 % Merlot';
begin
 select id into strict bottle from public.taste_entries where slug='carpe-diem-bad-boys' and entry_type='product' for update;
 if exists(select from public.taste_entries where id=bottle and published) then raise exception 'Already published. Review manually.';end if;
 update public.wines54 set vintage='2019',grapes=blend where entry_id=bottle
 and coalesce(nullif(trim(vintage),''),'2019')='2019' and coalesce(nullif(trim(grapes),''),blend)=blend;
 if not found then raise exception 'Missing or conflicting wine profile. Review Bad Boys before updating.'; end if;
 update public.taste_entries set
 description_de=case when description_de='Bad Boys ist eine Rotweincuvée der Casa Vinicolă Luca aus der Republik Moldau. Der Wein gehört zur Reihe „Signature Blends“ von Carpe Diem.' then 'Bad Boys ist eine trockene Rotweincuvée von Casa Vinicolă Luca. Der Jahrgang 2019 reifte 20 Monate in französischen Eichenbarriques. 14,5 % vol. · 0,75 l' else description_de end,
 description_en=case when description_en='Bad Boys is a Moldovan red blend from Casa Vinicolă Luca, part of the Carpe Diem Signature Blends collection.' then 'Bad Boys is a dry red blend from Casa Vinicolă Luca. The 2019 vintage spent 20 months in French oak barrels. 14.5% ABV · 750 ml' else description_en end,
 description_ro=case when description_ro='Bad Boys este un cupaj roșu din Republica Moldova, produs de Casa Vinicolă Luca și inclus în colecția Signature Blends de la Carpe Diem.' then 'Bad Boys este un cupaj roșu sec de la Casa Vinicolă Luca. Vinul din recolta anului 2019 a fost maturat 20 de luni în baricuri de stejar francez. 14,5% vol. · 0,75 l' else description_ro end
 where id=bottle;
end $$;
commit;
select e.title as wine,w.vintage,w.grapes,e.published,e.description_de from public.taste_entries e join public.wines54 w on w.entry_id=e.id where e.slug='carpe-diem-bad-boys';
