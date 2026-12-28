-- 065 | Personal rating for Enigma 2012 after 063. Preserve subsequent admin edits.
begin;
do $$
declare bottle public.taste_entries.id%type;
begin
 select e.id into strict bottle from public.taste_entries e join public.wines54 w on w.entry_id=e.id
 where e.slug='chateau-cojusna-enigma-2012' and e.entry_type='product' and e.published and e.personally_tasted and w.vintage='2012'
 for update of e,w;
 insert into public.ratings62(entry_id,vintage,score,favourite,kind,value_code,traits,de,en,ro)
 values(bottle,'2012',5,true,'red',null,array['fruit'],
 'Den Enigma 2012 habe ich zu meinem 42. Geburtstag geschenkt bekommen. Geöffnet habe ich ihn zu meinen Sarmale. So fruchtig, so trinkfreudig – der Wein und die Sarmale haben einfach perfekt zusammengepasst. Das war so gut!',
 'I got this bottle of Enigma 2012 for my 42nd birthday. I opened it to go with my homemade sarmale. So fruity and such a pleasure to drink. The wine and the sarmale went perfectly together. It was so good!',
 'Am primit o sticlă de Enigma 2012 când am împlinit 42 de ani. Am deschis-o la o porție de sarmale făcute de mine. Un vin fructat, pe care îl bei cu drag. S-a potrivit de minune cu sarmalele. Ce bun a fost!')
 on conflict(entry_id) do nothing;
 if not found then raise notice 'Existing rating preserved. Check result.'; end if;
end $$;
commit;
select e.title as wine, x->>'vintage' as vintage,x->'rating'->>'score' as score,
 x->'rating'->>'favourite' as favourite,x->'rating'->>'value_code' as value_code,x->'rating'->'traits' as traits
from jsonb_array_elements(public.wine_guide62()) x join public.taste_entries e on e.id::text=x->>'id'
where e.slug='chateau-cojusna-enigma-2012';
