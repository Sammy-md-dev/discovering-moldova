-- 064 | Personal rating for Bad Boys 2019 after 063. Preserve subsequent admin edits.
begin;
do $$
declare bottle public.taste_entries.id%type;
begin
 select e.id into strict bottle from public.taste_entries e join public.wines54 w on w.entry_id=e.id
 where e.slug='carpe-diem-bad-boys' and e.entry_type='product' and e.published and e.personally_tasted and w.vintage='2019'
 for update of e,w;
 insert into public.ratings62(entry_id,vintage,score,favourite,kind,value_code,traits,de,en,ro)
 values(bottle,'2019',4,true,'red',2,array['fruit','spice','soft'],
 'Der Bad Boys trinkt sich einfach hervorragend. Die Verkostungsnotiz von Carpe Diem trifft es für mich genau. Für den Preis würde ich ihn sofort wieder kaufen, auch für einen besonderen Anlass. Als ich zuletzt bei Carpe Diem nachgesehen habe, war er ausverkauft. Vielleicht gab’s nur wenige Flaschen. Ich glaube ja eher, dass er anderen genauso gut schmeckt wie mir.',
 'Bad Boys is such a pleasure to drink. Carpe Diem’s tasting note is spot on for me. At that price, I’d buy it again in a heartbeat, including for a special occasion. The last time I checked at Carpe Diem, it was sold out. Maybe they only had a few bottles. My guess? Other people like it just as much as I do.',
 'Bad Boys se bea cu mare plăcere. Nota de degustare de la Carpe Diem descrie exact ce am simțit și eu. La prețul ăsta, l-aș cumpăra din nou fără să stau pe gânduri, inclusiv pentru o ocazie specială. Ultima dată când am verificat la Carpe Diem, se epuizase. Poate că au avut doar câteva sticle. Eu cred mai degrabă că și altora le place la fel de mult ca mie.')
 on conflict(entry_id) do nothing;
 if not found then raise notice 'Existing rating preserved. Check result.'; end if;
end $$;
commit;
select e.title as wine, x->>'vintage' as vintage,x->'rating'->>'score' as score,
 x->'rating'->>'favourite' as favourite,x->'rating'->>'value_code' as value_code,x->'rating'->'traits' as traits
from jsonb_array_elements(public.wine_guide62()) x join public.taste_entries e on e.id::text=x->>'id'
where e.slug='carpe-diem-bad-boys';
