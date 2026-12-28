-- 067 | Enigma 2012 personal note after 065. Leave the producer note unchanged.
begin;
do $$
declare
 old_note constant jsonb := $old${
  "de": "Den Enigma 2012 habe ich zu meinem 42. Geburtstag geschenkt bekommen. Geöffnet habe ich ihn zu meinen Sarmale. So fruchtig, so trinkfreudig – der Wein und die Sarmale haben einfach perfekt zusammengepasst. Das war so gut!",
  "en": "I got this bottle of Enigma 2012 for my 42nd birthday. I opened it to go with my homemade sarmale. So fruity and such a pleasure to drink. The wine and the sarmale went perfectly together. It was so good!",
  "ro": "Am primit o sticlă de Enigma 2012 când am împlinit 42 de ani. Am deschis-o la o porție de sarmale făcute de mine. Un vin fructat, pe care îl bei cu drag. S-a potrivit de minune cu sarmalele. Ce bun a fost!"
}$old$;
 new_note constant jsonb := $new${
  "de": "Den Enigma 2012 habe ich zu meinem 42. Geburtstag geschenkt bekommen. Geöffnet habe ich ihn zu meinen Sarmale. Was ich an ihm so mag? Er duftet nach reifen Sauerkirschen, mit einem Hauch von Schokolade und Vanille. Am Gaumen ist er weich und samtig. Die reifen Aromen bleiben noch lange nach dem letzten Schluck. So fruchtig und so trinkfreudig! Der Wein und die Sarmale haben einfach perfekt zusammengepasst. Das war so gut!",
  "en": "I got this bottle of Enigma 2012 for my 42nd birthday. I opened it to go with my homemade sarmale. What I loved most was the smell of ripe sour cherries with hints of chocolate and vanilla. It felt soft and velvety, and those ripe flavours lingered long after the last sip. So fruity and such a pleasure to drink. The wine and the sarmale went perfectly together. It was so good!",
  "ro": "Am primit o sticlă de Enigma 2012 când am împlinit 42 de ani. Am deschis-o la o porție de sarmale făcute de mine. Mi-a plăcut mai ales aroma de vișine coapte, cu note fine de ciocolată și vanilie. Gustul e moale și catifelat, iar aromele de fructe coapte persistă mult după ultima înghițitură. Un vin fructat, pe care îl bei cu drag. S-a potrivit de minune cu sarmalele. Ce bun a fost!"
}$new$;
 current_rating public.ratings62%rowtype;
begin
 select t.* into strict current_rating from public.ratings62 t
 join public.taste_entries e on e.id=t.entry_id join public.wines54 w on w.entry_id=t.entry_id
 where e.slug='chateau-cojusna-enigma-2012' and w.vintage='2012' and t.vintage='2012'
 for update of t;
 if to_jsonb(current_rating) @> new_note and current_rating.traits @> array['fruit','soft'] then return; end if;
 if not (to_jsonb(current_rating) @> old_note) then raise exception 'Personal note changed since 065. Review before merging.'; end if;
 update public.ratings62 set de=new_note->>'de',en=new_note->>'en',ro=new_note->>'ro',
 traits=traits || array(select tag from unnest(array['fruit','soft']) tag where not (tag=any(current_rating.traits)))
 where entry_id=current_rating.entry_id;
end $$;
commit;
select e.title as wine,r.vintage,r.score,r.favourite,r.traits,r.de from public.ratings62 r
join public.taste_entries e on e.id=r.entry_id where e.slug='chateau-cojusna-enigma-2012';
