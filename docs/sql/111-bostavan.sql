-- 111 | Independent of alerts. Sources for the history and Wine Crime
-- https://bostavan.md/en/history/
-- https://wineofmoldova.com/en/bostavan-winery/
-- https://results.concoursmondial.com/en/results/2022/176957-wine-crime-rose-2021
begin;
do $$
declare p public.taste_entries.id%type;
begin
 select id into p from public.taste_entries where entry_type='place' and (slug='bostavan' or title ilike '%bostavan%' or website_url ~* '^https?://(www\.)?bostavan\.md(/|$)') order by published desc,id limit 1;
 if p is null then
  insert into public.taste_entries(slug,title,entry_type,website_url,personally_visited,personally_tasted,personally_experienced,personally_recommended,discovery_status,coming_soon,published)
  values ('bostavan','Vinăria Bostavan','place','https://bostavan.md/',false,false,false,false,'unassessed',false,true) returning id into p;
 end if;
 insert into public.taste_entry_categories(entry_id,category_id) values(p,'winery') on conflict do nothing;
 update public.taste_entries set
 description_de=coalesce(nullif(trim(description_de),''),'Von Vinăria Bostavan in der Republik Moldau stammt die Weinserie Wine Crime. Der Rosé 2021 gewann beim Concours Mondial de Bruxelles 2022 Silber.'),
 description_en=coalesce(nullif(trim(description_en),''),'Moldova’s Bostavan winery makes the Wine Crime range. Its 2021 rosé won silver at the 2022 Concours Mondial de Bruxelles.'),
 description_ro=coalesce(nullif(trim(description_ro),''),'Vinăria Bostavan din Republica Moldova produce gama Wine Crime. Vinul rosé din 2021 a obținut medalia de argint la Concours Mondial de Bruxelles în 2022.'),
 winery_history61=coalesce(winery_history61,jsonb_build_object('source','https://bostavan.md/en/history/',
 'de','Die Geschichte von Bostavan begann 2002. Winzer Victor Bostan kaufte die Kellereien in Etulia und Onești. Heute gehören auch Weinberge in Moscovei dazu. 2015 stellte das Weingut die Kollektion DOR vor.',
 'en','Bostavan dates back to 2002. Winemaker Victor Bostan acquired the cellars in Etulia and Onești. The estate also grows grapes in Moscovei. In 2015 the winery introduced its DOR collection.',
 'ro','Povestea vinăriei Bostavan a început în 2002. Vinificatorul Victor Bostan a cumpărat cramele din Etulia și Onești. Astăzi vinăria cultivă viță-de-vie și la Moscovei. În 2015 a lansat colecția DOR.'))
 where id=p;
end $$;
commit;
select title as winery,published,winery_history61 is not null as history from public.taste_entries where entry_type='place' and (title ilike '%bostavan%' or slug='bostavan');