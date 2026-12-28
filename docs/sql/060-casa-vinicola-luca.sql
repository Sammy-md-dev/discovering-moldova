-- 060 | Casa Vinicolă Luca. After 055. Preserve publication and existing edits.
-- Family account: https://www.carpediem.md/about-us and Bad Boys 2019 back label.
begin;
do $$
declare p public.taste_entries%rowtype;
begin
 select e.* into strict p from public.taste_entries e
 join public.wine_places54 l on l.place_id=e.id and l.purpose='winery'
 join public.taste_entries w on w.id=l.wine_id
 where w.slug='carpe-diem-bad-boys' and e.entry_type='place'
 and e.slug='carpe-diem-casa-vinicola-luca' for update of e;
 if p.published then raise exception 'Winery already public. Review before editing.';end if;
 update public.taste_entries set
 description_de=coalesce(case when trim(description_de)<>'' then description_de end,$de$Auf der Rückseite von Bad Boys erzählt die Familie Luca, wie es dazu kam, dass zwischen dem Verlust ihres Weinguts und dem Neuanfang rund 60 Jahre lagen.

Seit vier Generationen macht die Familie Wein in der Republik Moldau. Nach ihrer Schilderung deportierten die sowjetischen Behörden 1949 Angehörige der Familie in Arbeitslager nach Sibirien. Der Staat enteignete die Familie und übernahm auch ihre Weinberge und das Weingut.

Nach der Rückkehr arbeitete die Familie wieder im Weinbau. Ion Luca, der Vater der heutigen Generation, war im staatlichen Weingut Cricova tätig. Seine Kinder nahmen den Wiederaufbau des Familienbetriebs in Angriff. Heute tragen die Weine der Casa Vinicolă Luca den Namen Carpe Diem.$de$),
 description_en=coalesce(case when trim(description_en)<>'' then description_en end,$en$On the back label of Bad Boys, the Luca family explains why some 60 years passed between the loss of their winery and the start of its revival.

Four generations of the family have made wine in Moldova. According to their account, Soviet authorities deported members of the family to labour camps in Siberia in 1949. The state took possession of their property, including the vineyards and winery.

After returning home, the family went back to winemaking. Ion Luca, father of the present generation, worked at the state winery in Cricova. His children took on the task of rebuilding the family estate. Today, Casa Vinicolă Luca makes the wines that bear the Carpe Diem name.$en$),
 description_ro=coalesce(case when trim(description_ro)<>'' then description_ro end,$ro$Pe contraeticheta vinului Bad Boys, familia Luca povestește de ce au trecut aproape 60 de ani de la pierderea cramei până la începutul reconstrucției ei.

De patru generații, familia produce vin în Republica Moldova. Potrivit mărturiei familiei, în 1949 autoritățile sovietice au deportat membri ai familiei în lagăre de muncă din Siberia. Statul le-a confiscat averea, inclusiv viile și crama.

După întoarcerea acasă, familia a revenit la vinificație. Ion Luca, tatăl generației de astăzi, a lucrat la combinatul de vinuri din Cricova. Copiii săi au început să reconstruiască afacerea familiei. Astăzi, vinurile produse de Casa Vinicolă Luca poartă numele Carpe Diem.$ro$)
 where id=p.id;
end $$;
commit;
select title as winery,published,description_de is not null as de,description_en is not null as en,description_ro is not null as ro,description_de
from public.taste_entries where slug='carpe-diem-casa-vinicola-luca';
