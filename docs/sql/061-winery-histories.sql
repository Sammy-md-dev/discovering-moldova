-- 061 | Public editorial history, independent of personal experience and draft links.
begin;
alter table public.taste_entries add column if not exists winery_history61 jsonb;
with stories(slug,source,de,en,ro) as (values
('asconi-winery',
'https://asconiwinery.com/',
'1994 gründete eine Familie in Puhoi das Weingut Asconi. Beim Ausbau des Betriebs verband sie moderne Kellertechnik mit den Traditionen des Dorfes. Wer heute in Puhoi zu Gast ist, kann zu den Weinen auch die Küche der Region kennenlernen.',
'Asconi began as a family winery in Puhoi in 1994. As the business grew, the family brought modern equipment into the cellar while keeping village traditions alive. Today visitors can discover the food of the region alongside its wines.',
'Asconi a luat naștere în 1994, ca afacere de familie în satul Puhoi. Pe măsură ce vinăria a crescut, familia a îmbinat tehnologia modernă cu tradițiile satului. Astăzi, oaspeții descoperă aici și bucătăria locului, alături de vinuri.'),
('cricova',
'https://cricova.md/en/istorie/',
'Die Keller von Cricova verdanken ihre Form dem Steinabbau. 1952 schlugen die Weinfachleute Petru Ungureanu und Nicolae Sobolev vor, die zurückgebliebenen Stollen als Lager zu nutzen. So begann die Geschichte des Weinguts unter der Erde.',
'Stone quarrying gave Cricova its cellars. In 1952, wine specialists Petru Ungureanu and Nicolae Sobolev proposed storing wine in the tunnels left behind by the quarry workers. The winery’s story began underground.',
'Galeriile de la Cricova au apărut în urma extragerii pietrei de construcție. În 1952, specialiștii în vinificație Petru Ungureanu și Nicolae Sobolev au propus ca vinurile să fie păstrate în aceste tuneluri. Așa a început, în subteran, istoria vinăriei.'),
('chateau-vartely',
'https://vartely.md/en/compania/',
'Die Anfänge des Betriebs reichen bis 1996 zurück. 2004 brachte das Unternehmen die Marke Château Vartely auf den Markt. Vier Jahre später eröffnete es einen eigenen Gästekomplex. Die Weine führen zwei Landschaften zusammen – Codru im Zentrum und den Bugeac im Süden.',
'The business traces its roots to 1996. It launched the Château Vartely brand in 2004 and opened its visitor complex four years later. Its vineyards span two landscapes, Codru in central Moldova and Bugeac in the south.',
'Începuturile afacerii datează din 1996. Marca Château Vartely a fost lansată în 2004, iar patru ani mai târziu s-a deschis complexul turistic. Podgoriile vinăriei se întind în două zone, Codru în centrul țării și Bugeac în sud.'),
('milestii-mici',
'https://wineofmoldova.com/en/milestii-mici-winery/',
'Als die Geschichte von Mileștii Mici 1969 begann, waren die Keller schon da. In den Stollen hatte man zuvor Stein abgebaut. In den 1970er-Jahren kamen große Eichenfässer hinzu. Darin lagerten nun Weine aus verschiedenen Teilen der Republik Moldau.',
'When the winery began in 1969, its cellars were already there. Quarry workers had cut the tunnels at Mileștii Mici to extract stone. In the 1970s, large oak casks arrived to store wines from vineyards across Moldova.',
'Când a început istoria vinăriei Mileștii Mici, în 1969, galeriile existau deja. Din ele se extrăsese piatră. În anii 1970 au fost instalate butoaie mari de stejar, în care au început să se păstreze vinuri din diferite podgorii ale Moldovei.'),
('castel-mimi',
'https://castelmimi.md/en/castel-mimi-wine-resort-the-first-5-star-zero-emission-hotel-in-the-republic-of-moldova/',
'1893 legte Constantin Mimi in Bulboaca den Grundstein für sein Weingut. Später öffnete die Familie Trofim das Anwesen für Gäste. 2023 kamen hier die Staats- und Regierungschefs der Europäischen Politischen Gemeinschaft zu ihrem Gipfeltreffen zusammen.',
'Constantin Mimi founded his estate in Bulboaca in 1893. The Trofim family later welcomed visitors to the château and its cellars. In 2023, European leaders gathered here for the European Political Community summit.',
'În 1893, Constantin Mimi a pus bazele domeniului său din Bulboaca. Mai târziu, familia Trofim a deschis castelul și beciurile pentru vizitatori. În 2023, aici s-au reunit liderii europeni la summitul Comunității Politice Europene.'),
('purcari',
'https://purcariwineries.com/en/about/',
'Purcari führt seine Gründung auf einen Erlass von 1827 zurück, der in Bessarabien ein auf Weinbau spezialisiertes Gut schuf. Gut ein halbes Jahrhundert später kam ein Wein des Hauses bis nach Paris. Der Chronik des Weinguts zufolge gewann Negru de Purcari dort 1878 auf der Weltausstellung Gold.',
'Purcari traces its origins to an 1827 decree establishing a wine estate in Bessarabia. Half a century later, a wine from the estate reached Paris. According to the winery’s history, Negru de Purcari won gold at the 1878 World’s Fair.',
'Purcari își leagă începuturile de un decret din 1827 prin care a fost înființată în Basarabia o gospodărie specializată în viticultură. O jumătate de secol mai târziu, vinul a ajuns la Paris. Potrivit cronicii vinăriei, Negru de Purcari a câștigat aurul la Expoziția Universală din 1878.'),
('vinaria-poiana',
'https://poiana.wine/despre-noi/',
'Schon in den Anfangsjahren richtete Poiana mit Unterstützung der Gemeinden Ulmu und Horodca ein Gebiet für nachhaltigen Weinbau ein. Vierzehn Jahre nach Beginn des Projekts öffnete das Weingut 2017 seine Türen für Gäste. Im Restaurant rückten auch die Erzeugnisse der umliegenden Dörfer in den Mittelpunkt.',
'Early on, Poiana worked with the local authorities in Ulmu and Horodca to set aside an area for sustainable viticulture. In 2017, fourteen years into the project, the winery welcomed its first guests. The restaurant gave local produce a place alongside the wines.',
'Încă de la început, cu sprijinul primăriilor din Ulmu și Horodca, Poiana a delimitat o zonă pentru viticultură durabilă. În 2017, la paisprezece ani de la începutul proiectului, vinăria a primit primii oaspeți. Restaurantul a adus la masă, alături de vinuri, produsele locale.'),
('crama-mircesti',
'https://moldova.travel/en/a/wine-holidays',
'Nach Jahren in deutschen Weingütern kehrte Arcadie Foșnea in sein Heimatdorf Mircești zurück. Dort restaurierte er ein altes Herrenhaus und gründete eine kleine, unabhängige Kellerei. Später kamen Gästezimmer und ein Restaurant dazu.',
'After working at wineries in Germany, Arcadie Foșnea returned to his home village of Mircești. He restored an old manor house and founded a small independent winery. Guest rooms and a restaurant followed.',
'După ce a lucrat în crame din Germania, Arcadie Foșnea s-a întors în satul natal, Mircești. A restaurat un conac vechi și a înființat o mică vinărie independentă. Mai târziu au apărut camere pentru oaspeți și un restaurant.'),
('chateau-cojusna',
'https://cojusna.com/despre-noi/',
'Château Cojușna führt seine Anfänge auf die Gründung der Firma Migdal-P im Jahr 1995 zurück. Von 1997 bis 1999 entstand der Betrieb in Cojușna. 2005 und 2006 pflanzte das Unternehmen in der Weinregion Codru auf mehr als 200 Hektar Reben.',
'Château Cojușna traces its beginnings to the founding of Migdal-P in 1995. The company built its winery in Cojușna between 1997 and 1999. In 2005 and 2006 it planted more than 200 hectares of vines in the Codru region.',
'Istoria Château Cojușna începe în 1995, odată cu înființarea companiei Migdal-P. Între 1997 și 1999 a fost construită fabrica din Cojușna. În 2005 și 2006, compania a plantat peste 200 de hectare de viță-de-vie în regiunea Codru.'),
('crama-tudor',
'https://wineofmoldova.com/en/crama-tudor-winery/',
'In Sadova im Bezirk Călărași führt Tudor Aghenie die Weinbautradition seiner Familie in sechster Generation fort. Am Waldrand, nahe den Reben, hat er den Hof für Gäste geöffnet. Neben dem Weinkeller stehen Holzhäuser und ein Ofen, in dem gefüllte Weinblätter und Plăcinte garen.',
'In Sadova, in the district of Călărași, Tudor Aghenie is the sixth generation of his family to make wine. He opened the estate to guests at the forest’s edge near the vines. Wooden cottages and an oven for stuffed vine leaves and plăcinte now stand alongside the cellar.',
'În Sadova, raionul Călărași, Tudor Aghenie este a șasea generație de vinificatori din familie. La marginea pădurii, lângă vii, a început să primească oaspeți. Alături de beci se află căsuțe de lemn și un cuptor în care se gătesc sarmale în foi de viță și plăcinte.'),
('casa-vinicola-luca',
'https://www.carpediem.md/about-us',
'Auf der Rückseite von Bad Boys erzählt die Familie Luca, wie es dazu kam, dass zwischen dem Verlust ihres Weinguts und dem Neuanfang rund 60 Jahre lagen.

Seit vier Generationen macht die Familie Wein in der Republik Moldau. Nach ihrer Schilderung deportierten die sowjetischen Behörden 1949 Angehörige der Familie in Arbeitslager nach Sibirien. Der Staat enteignete die Familie und übernahm auch ihre Weinberge und das Weingut.

Nach der Rückkehr arbeitete die Familie wieder im Weinbau. Ion Luca, der Vater der heutigen Generation, war im staatlichen Weingut Cricova tätig. Seine Kinder nahmen den Wiederaufbau des Familienbetriebs in Angriff. Heute tragen die Weine der Casa Vinicolă Luca den Namen Carpe Diem.',
'On the back label of Bad Boys, the Luca family explains why some 60 years passed between the loss of their winery and the start of its revival.

Four generations of the family have made wine in Moldova. According to their account, Soviet authorities deported members of the family to labour camps in Siberia in 1949. The state took possession of their property, including the vineyards and winery.

After returning home, the family went back to winemaking. Ion Luca, father of the present generation, worked at the state winery in Cricova. His children took on the task of rebuilding the family estate. Today, Casa Vinicolă Luca makes the wines that bear the Carpe Diem name.',
'Pe contraeticheta vinului Bad Boys, familia Luca povestește de ce au trecut aproape 60 de ani de la pierderea cramei până la începutul reconstrucției ei.

De patru generații, familia produce vin în Republica Moldova. Potrivit mărturiei familiei, în 1949 autoritățile sovietice au deportat membri ai familiei în lagăre de muncă din Siberia. Statul le-a confiscat averea, inclusiv viile și crama.

După întoarcerea acasă, familia a revenit la vinificație. Ion Luca, tatăl generației de astăzi, a lucrat la combinatul de vinuri din Cricova. Copiii săi au început să reconstruiască afacerea familiei. Astăzi, vinurile produse de Casa Vinicolă Luca poartă numele Carpe Diem.')
)
update public.taste_entries e set winery_history61=to_jsonb(s)-'slug'
from stories s where e.slug=s.slug and e.entry_type='place' and e.winery_history61 is null
and exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery');
commit;
select count(*) as published_wineries,count(e.winery_history61) as histories,
coalesce(array_agg(e.slug) filter(where e.winery_history61 is null),'{}') as missing
from public.taste_entries e where e.published and e.entry_type='place'
and exists(select from public.taste_entry_categories c where c.entry_id=e.id and c.category_id='winery');
