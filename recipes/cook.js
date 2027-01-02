(()=>{
const k=window.dmKitchen,{n,t,loc,lang}=k;
const texts={"baba-neagra":[["Mix flour, sugar and baking soda; stir in oil, kefir, milk and Divin.","Mehl, Zucker und Natron mischen, Öl, Kefir, Milch und Divin einrühren.","Amestecă făina, zahărul și bicarbonatul; încorporează uleiul, chefirul, laptele și divinul."],["Beat eggs separately until foamy and fold in.","Eier separat schaumig schlagen und unterrühren.","Bate ouăle separat până devin spumoase și încorporează-le."],["Grease and coat a 4–5 L cast-iron pot with breadcrumbs, fill no more than two thirds and cover.","Gusseisenbräter (4–5 l) fetten und ausstreuen, maximal zu zwei Dritteln füllen und abdecken.","Unge un ceaun de fontă de 4–5 l, tapetează cu pesmet, umple cel mult două treimi și acoperă."],["Bake 2 hours at 200 °C, then 1 hour at 150 °C using conventional heat. Turn off the oven and leave closed for 1 hour. Keep the lid and oven door closed throughout all three phases.","2 Stunden bei 200 °C, dann 1 Stunde bei 150 °C Ober-/Unterhitze backen. Ofen ausschalten und 1 Stunde geschlossen ruhen lassen. Deckel und Backofentür während aller drei Phasen geschlossen lassen.","Coace 2 ore la 200 °C, apoi 1 oră la 150 °C, cu încălzire sus-jos. Oprește cuptorul și lasă-l închis încă o oră. Nu deschide capacul sau ușa cuptorului în niciuna dintre cele trei etape."],["Cool completely and refrigerate.","Vollständig auskühlen lassen und kühl lagern.","Lasă să se răcească complet și păstrează la frigider."]],"sarmale":[["Sauté onions and carrots, briefly fry rinsed rice, then add tomato paste and spices. Cool and mix with raw minced pork.","Zwiebeln und Karotten anschwitzen, gewaschenen Reis kurz mitbraten, Tomatenmark und Gewürze hinzufügen. Abkühlen und mit rohem Faschierten mischen.","Călește ceapa și morcovii, adaugă orezul spălat și călește-l scurt, apoi adaugă pasta de tomate și condimentele. Lasă să se răcească și amestecă cu carnea crudă."],["Trim the thick central rib flat without piercing the leaf. Divide large leaves, add a small amount of filling, fold the sides inward and roll snugly, leaving room for the rice to expand.","Den dicken Mittelstrang flach schneiden, ohne das Blatt zu durchtrennen. Große Blätter teilen, wenig Füllung auflegen, Seiten einschlagen und kompakt rollen, dabei Platz für den quellenden Reis lassen.","Subțiază nervura centrală fără să străpungi frunza. Împarte frunzele mari, adaugă puțină umplutură, îndoaie marginile și rulează, lăsând loc pentru umflarea orezului."],["Layer with cabbage and bacon in the pot, add bay leaves and almost cover with tomatoes and stock.","Mit Kraut und Speck in den Bräter schichten, Lorbeer hinzufügen, mit Tomaten und Brühe beinahe bedecken.","Așază în straturi cu varză și slănină, adaugă dafinul și acoperă aproape complet cu roșii și supă."],["Cook covered at 160 °C conventional heat for 2½–3 hours. Rice and cabbage must be tender and meat reach at least 71 °C internally. Serve with Mămăligă, Brânză, Smântână and Murături.","Zugedeckt bei 160 °C Ober-/Unterhitze 2½–3 Stunden garen. Reis und Kraut müssen weich sein, Fleisch mindestens 71 °C im Kern. Mit Mămăligă, Brânză, Smântână und Murături servieren.","Gătește acoperit la 160 °C, cu încălzire sus-jos, timp de 2½–3 ore. Orezul și varza trebuie să fie moi, iar carnea să atingă cel puțin 71 °C în interior. Servește cu mămăligă, brânză, smântână și murături."]],"tocanita-de-porc":[["Dice the meat and brown in batches.","Fleisch würfeln und portionsweise anbraten.","Taie carnea cuburi și rumenește-o în tranșe."],["Fry onions, garlic and tomato paste, then briefly add paprika.","Zwiebeln, Knoblauch und Tomatenmark anrösten, Paprika kurz hinzufügen.","Călește ceapa, usturoiul și pasta de tomate, apoi adaugă boiaua pentru scurt timp."],["Deglaze with wine and add tomatoes, stock, meat and spices.","Mit Wein ablöschen, Tomaten, Brühe, Fleisch und Gewürze hinzufügen.","Stinge cu vin, adaugă roșiile, supa, carnea și condimentele."],["Simmer gently, covered, for 90–120 minutes; reduce the sauce uncovered if necessary.","90–120 Minuten zugedeckt sanft schmoren; Sauce bei Bedarf offen einkochen.","Fierbe la foc mic, acoperit, 90–120 de minute; dacă este necesar, redu sosul fără capac."]],"mamaliga":[["Bring salted water to a boil.","Wasser mit Salz aufkochen.","Adu apa cu sare la fierbere."],["Gradually whisk in the cornmeal.","Maisgrieß unter Rühren einrieseln lassen.","Adaugă mălaiul treptat, amestecând continuu."],["Cook over low heat for 25–30 minutes, stirring regularly, until done.","Bei niedriger Hitze 25–30 Minuten regelmäßig rühren, bis der Grieß gar ist.","Fierbe la foc mic 25–30 de minute, amestecând regulat, până când mălaiul este fiert."],["Stir in butter, add finely chopped thyme or rosemary to taste, rest for 5 minutes and turn out onto a board.","Butter einrühren, nach Geschmack fein gehackten Thymian oder Rosmarin hinzufügen, 5 Minuten ruhen lassen und auf ein Brett stürzen.","Adaugă untul și, după gust, cimbru sau rozmarin tocat fin, lasă 5 minute și răstoarnă pe un fund de lemn."]]};
const mapping={
 'bors-rosu':['beef-ribs water onion bay salt','beetroot carrot onion potato red-pepper cabbage garlic dill parsley lovage','oil onion carrot red-pepper','beetroot paste passata','beef-ribs potato cabbage','bors-acru','garlic dill parsley lovage salt pepper sugar cream'],
 'ardei-umpluti':['bell-pepper','onion carrot rice oil','mince garlic dill salt pepper paprika','bell-pepper','paste passata stock bay','','cream dill'],
 'salata-olivier':['potato carrot','chicken salt','egg peas','potato carrot chicken egg','potato carrot chicken egg cucumber','peas mayo mustard salt pepper','','salt pepper'],
 'baba-neagra':['flour sugar soda oil kefir milk divin','egg','butter crumbs','',''],
 sarmale:['onion carrot oil rice paste paprika thyme dill salt pepper mince','cabbage','cabbage bacon bay passata stock',''],
 'tocanita-de-porc':['neck oil','onion garlic paste paprika','wine passata stock bay thyme marjoram salt pepper',''],
 mamaliga:['water salt','cornmeal','','butter thyme rosemary']
};
const stages={
 'ardei-umpluti':[[0,1,2,3,4],[5]],
 'salata-olivier':[[0,1,2],[3],[4,5],[6]],
 'baba-neagra':[[0,1,2],[3],[],[],[4]],
 sarmale:[[0,1,2],[3]],'tocanita-de-porc':[[0,1,2],[3]],mamaliga:[[0,1],[2],[3]]
};
const names={'baba-neagra':'Babă Neagră cu Divin',sarmale:'Sarmale moldovenești',mamaliga:'Mămăligă','tocanita-de-porc':'Tocăniță de porc cu mămăligă'};
const local=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
function button(label,fn){
 const b=n('button',label);b.type='button';b.onclick=fn;return b
}
const style=n('style');
style.textContent=`
#cook77{padding:0;border:1px solid #827452;border-radius:20px;background:#171c22;color:#fff4de;width:min(760px,96vw);height:min(900px,96dvh);max-height:96dvh;max-width:96vw;box-sizing:border-box;font:17px/1.45 system-ui;color-scheme:dark;overflow:hidden}
#cook77::backdrop{background:#080e11ed}
#cook77[open]{display:flex;flex-direction:column}
#cook77 .top,#cook77 .bar{background:#103b36;padding:14px clamp(12px,3vw,26px);flex:none}
#cook77 .top{border-bottom:2px solid #c6ac71}
#cook77 .top h2{font:bold clamp(1.45rem,4vw,2.1rem)/1.14 Georgia;margin:5px 0;color:#ffe4a6;overflow-wrap:anywhere}
#cook77 .top small{display:block;color:#f6e5d6;font:15px/1.4 system-ui}
#cook77 .top button{float:right;padding:0;width:44px;margin-left:10px;font-size:26px}
#cook77 .page{flex:1;overflow:auto;overscroll-behavior:contain;padding:clamp(14px,3vw,26px);min-height:0}
#cook77 .instruction{font:500 clamp(21px,3.8vw,30px)/1.4 system-ui;color:#fff6e8;margin:14px 0;overflow-wrap:anywhere}
#cook77 .forecast{font:600 14px/1.35 system-ui;color:#b5edbf;margin-top:6px}
#cook77 .forecast[data-level=amber]{color:#ffdc81}
#cook77 .forecast[data-level=red]{color:#ffb5c6}
#cook77 .actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#cook77 .actions button{font-size:14px;padding:8px}
#cook77 .adjust{margin-top:0}
#cook77 .adjust>div:last-child{font-size:14px;max-height:160px;overflow:auto;margin-top:10px;border-left:2px solid #87934e;padding-left:9px}
#cook77 .peek{background:#242c32;border-left:3px solid #a84271;padding:12px;margin:18px 0;border-radius:6px}
#cook77 .peek strong{color:#e6c688}
#cook77 .peek div{font-weight:bold}
#cook77 .peek p{font-size:16px;margin:6px 0}
#cook77 .change{color:#ffd9e8;background:#702044;border-radius:8px;padding:8px 12px;font-weight:600}
#cook77 .ingredients{border-left:3px solid #d5bc83;background:#242c32;padding:12px 15px;border-radius:6px}
#cook77 ul{padding:0 0 0 20px;margin:6px 0;font:18px/1.5 system-ui}
#cook77 li{margin:4px 0}
#cook77 button,.cook-launch{min-height:46px;background:#203d32;color:#fff4db;border:1px solid #d5bc83;border-radius:9px;font:600 16px/1.25 system-ui;cursor:pointer;padding:11px 14px;touch-action:manipulation}
button.cook-launch{display:block;margin:16px 0;width:100%;background:#702044;text-align:center;padding:15px}
#cook77 button:disabled{opacity:.42}
#cook77 .bar{display:flex;gap:8px;align-items:stretch;padding-bottom:max(12px,env(safe-area-inset-bottom))}
#cook77 .next{flex:1;background:#702044}
#cook77 progress{display:block;width:100%;height:8px;accent-color:#e4c785;margin-top:8px}
#cook77 details{margin:14px 0;padding:0;border:none;background:none}
#cook77 summary{color:#e1c687;font:600 16px system-ui;cursor:pointer}
#cook77 .timers{overflow:auto;max-height:18dvh}
#cook77 .timers button{width:100%;font-size:14px;border-radius:0;text-align:left}
#cook77 .timers .done{background:#87294f}
#cook77 .step-list button{display:block;text-align:left;width:100%;margin-top:5px}
#cook77 [aria-current]{background:#702044}
#cook77 .muted{display:block;font:14px/1.45 system-ui;color:#c5cdc6;margin-top:10px}
@media(max-height:500px){#cook77 .top,#cook77 .bar{padding:6px 10px}#cook77 .top h2{font-size:19px}#cook77 progress{margin-top:2px}}
`;
document.head.append(style);
const variants=fn=>Object.fromEntries(['de','en','ro'].map(l=>[l,fn(l)]));
function recipes(c,rows){return rows.map(r=>({slug:c.ingredients.find(i=>i.id===r.ingredient_id)?.slug,line:k.label(c,r),labels:variants(l=>k.label(c,r,l))}))}
function recipeSteps(slug,source=[]){
 return texts[slug]?texts[slug].map(x=>({text:x[({de:1,en:0,ro:2})[lang()]],translations:{en:x[0],de:x[1],ro:x[2]}})):source.map(s=>({text:loc(s,'instruction'),translations:variants(l=>loc(s,'instruction',l)),minutes:s.duration_minutes}));
}
function item(job,idx,phase){
 const s=job.steps[idx],keys=mapping[job.slug]?.[idx]?.split(' ');
 const use=keys&&mapping[job.slug].length===job.steps.length;
 const ingredients=use?job.all.filter(x=>(x.slugs||[x.slug]).some(id=>keys.includes(id))):job.all;
 return {...job,text:s?.text||phase?.name,translations:s?.translations,ingredients,idx,phase,minutes:s?.minutes||null}
}
function single(job){
 const result=job.steps.map((s,i)=>item(job,i));
 const preheat=({'baba-neagra':200,'ardei-umpluti':170,sarmale:160})[job.slug];
 if(preheat)result.unshift({...job,ingredients:[],text:t('Ofen vorheizen','Preheat oven','Preîncălzește cuptorul')+' · '+preheat+' °C'});
 if(job.slug==='baba-neagra'){
  result[4].minutes=120;
  result.splice(5,0,...[[t('Auf 150 °C reduzieren. Ofen und Deckel geschlossen lassen.','Reduce to 150 °C. Keep oven and lid closed.','Redu la 150 °C. Ține cuptorul și capacul închise.'),60],[t('Ofen ausschalten und geschlossen ruhen lassen.','Switch off the oven and leave closed.','Oprește cuptorul și lasă-l închis.'),60]].map(([text,minutes])=>({...job,text,minutes,ingredients:[]})))
 }
 for(const x of result){
  const at={sarmale:[3,150],'ardei-umpluti':[5,90],'tocanita-de-porc':[3,90],mamaliga:[2,25]}[job.slug];
  if(at&&x.idx===at[0])x.minutes=at[1];
  if(job.slug==='mamaliga'&&x.idx===3)x.minutes=5;
 }
 return result
}
// Stage members can start together. The next stage waits for every member.
function teamForDish(job,agenda,target){
 const {slug,steps}=job;
 const direct=!agenda;
 const prep=agenda?.find(p=>p.resource==='cook')?.min;
 const heat=direct?15:agenda.find(p=>p.resource==='oven'&&p.name.includes('°C')&&!job.parts.some(a=>a.name===p.name))?.min||0;
 const use=(index,owner,minutes,kind='cook')=>({...item(job,index),owner,minutes,kind});
 const phrases=(de,en,ro)=>({de,en,ro});
 const custom=(owner,minutes,translations,keys='',kind='cook')=>({...job,owner,minutes,text:translations[lang()],translations,kind,ingredients:job.all.filter(x=>(x.slugs||[x.slug]).some(id=>keys.split(' ').includes(id)))});
 const oven=(temp,who)=>custom(who,heat,variants(l=>phrases('Ofen vorheizen','Preheat oven','Preîncălzește cuptorul')[l]+' · '+temp+' °C'),'','oven');
 let sets=[];
 if(mapping[slug]?.length===steps.length)switch(slug){
  case 'bors-rosu':
   sets=[
    [custom(0,10,phrases('Rippen in kaltem Wasser ansetzen, aufkochen und abschäumen. Die vorbereiteten ganzen Zwiebeln, Lorbeer und Salz zugeben.','Bring the ribs to a boil in cold water and skim. Add the prepared whole onions, bay leaves and salt.','Pune coastele în apă rece, adu la fierbere și ia spuma. Adaugă ceapa întreagă pregătită, dafinul și sarea.'),'beef-ribs water onion bay salt'),
     custom(1,5,phrases('Die Hälfte der Zwiebeln schälen und ganz für die Brühe bereitstellen. Gemüse waschen.','Peel half the onions and leave them whole for the broth. Wash the vegetables.','Curăță jumătate din cepe și lasă-le întregi pentru supă. Spală legumele.'),'onion beetroot carrot potato cabbage red-pepper')],
    [custom(0,90,phrases('90–120 Minuten sanft köcheln. Erst weitermachen, wenn das Fleisch weich ist.','Simmer for 90–120 minutes. Continue only once the meat is tender.','Fierbe la foc mic 90–120 de minute. Continuă doar când carnea este fragedă.'),'beef-ribs','wait'),use(1,1,15)],
    [custom(0,6,phrases('Rippen, ganze Zwiebeln und Lorbeer herausnehmen. Fleisch auslösen und würfeln.','Remove ribs, whole onions and bay leaves. Debone and dice the meat.','Scoate coastele, ceapa întreagă și dafinul. Desprinde carnea de pe oase și tai-o cuburi.'),'beef-ribs onion bay'),use(2,1,6)],
    [custom(0,20,phrases('Erdäpfel 10 Minuten in der Suppe kochen. Kraut zugeben und weitere 8–10 Minuten garen.','Cook the potatoes in the broth for 10 minutes. Add cabbage and cook for another 8–10 minutes.','Fierbe cartofii în supă 10 minute. Adaugă varza și mai fierbe 8–10 minute.'),'potato cabbage','wait'),use(3,1,20)],
    [custom(0,3,phrases('Fleisch und Rübenmischung in die Suppe geben.','Add the meat and beetroot mixture to the soup.','Adaugă carnea și amestecul de sfeclă în supă.'),'beef-ribs beetroot'),custom(1,3,phrases('Borș acru separat aufkochen.','Bring the borș acru to a boil separately.','Dă borșul acru în clocot separat.'),'bors-acru')],
    [custom(0,5,phrases('Borș acru nach und nach zugießen und kosten. 5 Minuten köcheln.','Gradually add borș acru to taste. Simmer for 5 minutes.','Toarnă borșul acru treptat, după gust. Fierbe 5 minute la foc mic.'),'bors-acru')],
    [custom(0,2,phrases('Knoblauch und Kräuter einrühren. Mit Salz, Pfeffer und bei Bedarf Zucker abschmecken. Herd ausschalten.','Stir in garlic and herbs. Season with salt, pepper and optional sugar. Turn off the heat.','Adaugă usturoiul și verdeața. Potrivește de sare, piper și, la nevoie, zahăr. Oprește focul.'),'garlic dill parsley lovage salt pepper sugar'),custom(1,2,phrases('Brot schneiden und Smântână zum Servieren kalt stellen.','Slice the bread and keep the smântână chilled for serving.','Taie pâinea și păstrează smântâna la rece pentru servire.'),'cream')],
    [custom(0,20,phrases('Zugedeckt 20 Minuten ziehen lassen. Mit Smântână servieren.','Rest covered for 20 minutes. Serve with smântână.','Lasă 20 de minute sub capac. Servește cu smântână.'),'cream','wait')]
   ];
   break;
  case 'ardei-umpluti':
   sets=[[use(0,0,8),use(1,1,15)],[oven(170,0),use(2,1,5)],[use(3,0,10),custom(1,5,phrases('Tomatensauce mit Brühe und Lorbeer vorbereiten.','Prepare tomato sauce with stock and bay leaves.','Pregătește sosul de roșii cu supă și foi de dafin.'),'paste passata stock bay')],[custom(1,2,phrases('Die vorbereitete Sauce zu den gefüllten Paprika geben.','Pour the prepared sauce over the stuffed peppers.','Toarnă sosul pregătit peste ardeii umpluți.'))],[use(5,0,120,'oven')],[use(6,1,2)]];
   break;
  case 'salata-olivier':
   sets=[[use(0,0,steps[0]?.minutes||25,'wait'),use(1,1,25,'wait'),use(2,0,10,'wait')],[use(3,1,30,'wait')],[
    custom(0,25,phrases('Kartoffeln und Karotten schälen und klein würfeln.','Peel and dice the potatoes and carrots.','Curăță cartofii și morcovii și taie-i cubulețe.'),'potato carrot'),
    custom(1,25,phrases('Hühnerfleisch, Eier und abgetropfte Gurken klein würfeln.','Dice the chicken, eggs and drained pickles.','Taie cubulețe carnea de pui, ouăle și castraveții scurși.'),'chicken egg cucumber')
   ],[use(5,0,5)],[use(6,1,60,'wait')],[use(7,0,1)]];
   break;
  case 'sarmale':
   sets=[[use(0,0,25),custom(1,15,phrases('Krautblätter vorbereiten. Dicke Blattrippen flach schneiden und große Blätter teilen.','Prepare cabbage leaves. Trim the thick ribs and halve large leaves.','Pregătește frunzele de varză. Subțiază nervurile groase și împarte frunzele mari.'),'cabbage')],
   [custom(1,25,phrases('Wenig Füllung auflegen, Seiten einschlagen und kompakt rollen. Platz für den Reis lassen.','Add a little filling, fold the sides in and roll, leaving room for the rice to expand.','Pune puțină umplutură, pliază marginile și rulează, lăsând loc orezului.'),'cabbage'),oven(160,0)],
   [use(2,0,10)],[use(3,1,180,'oven')]];
   break;
  case 'baba-neagra':
   sets=[[use(0,0,12),oven(200,1),custom(1,5,phrases('Gusseisenbräter (4–5 l) fetten und mit Semmelbröseln ausstreuen.','Grease the cast-iron pot (4–5 l) and coat it with breadcrumbs.','Unge vasul de fontă (4–5 l) și tapetează-l cu pesmet.'),'butter crumbs')],
   [use(1,0,8)],[custom(1,5,phrases('Den Bräter höchstens zu zwei Dritteln füllen und abdecken.','Fill the pot no more than two-thirds and cover.','Umple vasul cel mult două treimi și acoperă-l.'))],
   [use(3,0,120,'oven')],[custom(1,60,phrases('Auf 150 °C reduzieren. Ofen und Deckel geschlossen lassen.','Reduce to 150 °C. Keep oven and lid closed.','Redu la 150 °C. Ține cuptorul și capacul închise.'),'','oven')],
   [custom(0,60,phrases('Ofen ausschalten und geschlossen ruhen lassen.','Switch the oven off and keep it closed.','Oprește cuptorul și lasă-l închis.'),'','oven')],[use(4,1,120,'wait')]];
   break;
  case 'tocanita-de-porc':
   sets=[[use(0,0,12),custom(1,8,phrases('Zwiebeln und Knoblauch schneiden, Tomatenmark und Paprika bereitstellen.','Chop onions and garlic, measure tomato paste and paprika.','Taie ceapa și usturoiul și pregătește pasta de tomate și boiaua.'),'onion garlic paste paprika')],[use(1,1,8)],[use(2,0,5)],[use(3,1,120,'wait')]];
   break;
  case 'mamaliga':
   sets=[[use(0,0,5),custom(1,3,phrases('Maisgrieß abwiegen und den Schneebesen bereitlegen.','Weigh the cornmeal and get the whisk ready.','Cântărește mălaiul și pregătește telul.'),'cornmeal')],[use(1,1,1)],[use(2,0,30,'wait')],[use(3,1,5,'wait')]];
   break;
 }
 if(!sets.length)sets=steps.map((s,i)=>[use(i,i%2,s.minutes||5,s.minutes?'wait':'cook')]);
 const base={'bors-rosu':25,sarmale:60,'ardei-umpluti':35,'salata-olivier':30,'baba-neagra':25,'tocanita-de-porc':25,mamaliga:5}[slug];
 const result=[];let elapsed=0;
 sets.forEach((group,stage)=>{
  let longest=0;
  for(const x of group){
   if(!x.minutes)continue;
   if(prep&&base&&x.kind==='cook')x.minutes=Math.max(1,Math.round(x.minutes*prep/base));
   x.stage=stage;
   x.phase={start:elapsed,end:elapsed+x.minutes*60000,resource:x.kind,name:x.text};
   x.parts=[x.phase];longest=Math.max(longest,x.minutes*60000);result.push(x)
  }
  elapsed+=longest
 });
 const finish=direct?Date.now()+elapsed:Math.max(...agenda.map(x=>x.end));
 for(const x of result){
  x.phase.start+=finish-elapsed;x.phase.end+=finish-elapsed;
  x.target=direct?finish:+target;x.direct=direct
 }
 return result
}
function recipeButtons(get){
 const wrap=n('div'),one=launch(()=>single(get()));
 wrap.append(one);
 if(window.hlmTeam){
  const pair=launch(()=>teamForDish(get()),true);
  pair.id='cook-two';pair.style.background='#203d32';
  const update=()=>pair.textContent=t('Zu zweit kochen','Cook together','Gătim împreună')+' · 2';
  update();wrap.append(pair);
  if(document.querySelector('article[data-base]'))document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(update,0)))
 }
 if(window.hlmJournal){
  const holder=n('div'),refresh=()=>{
   holder.replaceChildren(hlmJournal.access());
   if(window.hlmShare)holder.append(hlmShare.control(()=>{
    const {slug,title}=get(),img=document.querySelector('#recipe47 img, #personal-story img, main > img, main figure img, article figure img, figure img');
    return {items:[{title,url:hlmShare.recipe(slug),img:img?.currentSrc||img?.src}]}
   }))
  };
  refresh();wrap.append(holder);
  if(document.querySelector('article[data-base]'))for(const x of document.querySelectorAll('[data-lang]'))x.addEventListener('click',()=>setTimeout(refresh,0))
 }
 return wrap
}
function launch(get,team=false){
 const b=button(t('Hai să gătim! · Kochmodus','Hai să gătim! · Cooking mode','Hai să gătim! · Mod de gătit'),async()=>{
  b.disabled=true;
  try{const steps=await get();if(!steps.length||steps.some(x=>!x.text))throw Error();if(team)window.hlmTeam(steps,null,b.dinner106);else openCook(steps)}
  catch(e){b.textContent=t('Schritte nicht geladen · erneut versuchen','Steps unavailable · retry','Pași indisponibili · reîncearcă');console.warn(e)}
  finally{b.disabled=false}
 });
 b.className='cook-launch';return b
}
window.hlmCookRecipe=(r,count,c,rows,steps)=>recipeButtons(()=>({title:r.title,count,slug:r.slug,all:recipes(c,rows),steps:recipeSteps(r.slug,steps)}));
window.hlmCookMenu=(catalog,agenda,target,team=false)=>launch(async()=>{
 const jobs=[...new Set(agenda.map(p=>p.job))];
 await Promise.all(jobs.map(async job=>{
  const r=catalog.recipes.find(x=>x.slug===job.slug);
  const component=catalog.components.find(x=>x.slug===job.slug);
  if(job.side&&component)job.titles=variants(l=>loc(component,"name",l));
  const rows=catalog.rows.filter(x=>job.side?component&&x.component_id===component.id:r&&x.recipe_id===r.id);
  job.all=recipes(catalog,rows.map(x=>k.scaled(x,job.count,job.side?component.base_servings:r.base_servings)));
  const source=!texts[job.slug]&&r?await k.read('recipe_steps?recipe_id=eq.'+encodeURIComponent(r.id)+'&order=sort_order'):[];
  job.steps=recipeSteps(job.slug,source.filter(x=>x.recipe_id===r?.id))
 }));
 if(team&&jobs.length===1&&jobs[0].steps.length&&mapping[jobs[0].slug]?.length===jobs[0].steps.length)return teamForDish(jobs[0],agenda,target);
 const result=[];
 for(const phase of agenda){
  const j=phase.job,part=j.parts.findIndex(x=>x.name===phase.name&&x.resource===phase.resource);
  const mapped=mapping[j.slug]?.length===j.steps.length&&stages[j.slug];
  const indices=mapped?mapped[part]:null;
  if(indices?.length){
   const weights=indices.map(i=>j.steps[i].minutes||1);
   const total=weights.reduce((a,b)=>a+b,0);
   let elapsed=0;
   indices.forEach((i,z)=>{
    const x=item(j,i,phase);
    if(indices.length>1&&phase.resource==='cook'){
     const at=v=>phase.start+Math.round(phase.min*v/total)*60000;
     x.phase={...phase,start:at(elapsed),end:at(elapsed+weights[z]),approx:true};
     elapsed+=weights[z];
    }
    if(!x.minutes&&indices.length===1)x.minutes=phase.min;
    result.push(x)
   })
  }else result.push({...j,phase,text:phase.name,translations:phase.translations,ingredients:part===0?j.all:[],minutes:phase.min,extra:!mapped&&part===0?j.steps:null})
 }
 for(const j of jobs)if(mapping[j.slug]?.length===j.steps.length&&['salata-olivier','ardei-umpluti'].includes(j.slug))result.push(item(j,j.steps.length-1,{start:+target,name:t('Servieren','Serve','Servire')}));
 if(result.length)for(const step of result)step.target=+target;
 return result.sort((a,b)=>a.phase.start-b.phase.start||Number(a.phase.resource!=='oven')-Number(b.phase.resource!=='oven'))
},team);
const legacy=document.querySelector('article[data-base]');
if(legacy?.cookData){
 const slug=location.pathname.split('/').pop().replace('.html','').replace(/^tocanita$/,'tocanita-de-porc');
 const b=recipeButtons(()=>({...legacy.cookData(),slug,title:names[slug],steps:recipeSteps(slug)}));
 legacy.querySelector('ol').before(b);
 document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(()=>b.firstElementChild.textContent=t('Hai să gătim! · Kochmodus','Hai să gătim! · Cooking mode','Hai să gătim! · Mod de gătit'),0)))
}
// Preserve the planned order. Only unstarted work can move when the clock advances.
function livePlan(steps,key,position,clock,date){
 const minute=60000,goal=steps[0].target;
 const storage=key+'-live';
 const empty=()=>({live:false,extra:{},floor:{},paused:0});
 let state=local(storage,empty()),last='';
 const persist=()=>save(storage,state);
 let entered=Date.now();
 function complete(){
  const i=position(),s=steps[i],p=s.phase;
  if(state.paused||p.resource!=='cook'||(s.slug==='mamaliga'&&s.idx===2))return;
  state.actual??={};
  if(state.actual[i]!=null)return;
  state.actual[i]=Math.max(0,Math.ceil((Date.now()-entered)/minute))*minute;
  persist();refresh(true)
 }
 const times=()=>steps.map(s=>s.phase);
 let rows=[];
 function forecast(now){
  const pos=position(),busy={},dish={},result=[],credit={};
  let finish=goal;
  for(const [i,p] of times().entries()){
   const s=steps[i],preheat=p.resource==='oven'&&!s.parts.some(a=>a.name===p.name);
   const id=s.slug,span=(p.end??p.start)-p.start;
   const overlap=i>0&&steps[i-1].slug===id&&steps[i-1].phase.start===p.start&&steps[i-1].phase.end===p.end;
   const prior=preheat?0:overlap?result[i-1].base:dish[id]||0;
   const flexible=p.resource==='cook'&&!(s.slug==='mamaliga'&&s.idx===2);
   let start=Math.max(p.start-(flexible?credit[id]||0:0),prior,busy[p.resource]||0,state.floor[i]||0);
   const running=i===pos&&state.live&&p.resource==='cook';
   const underway=i===pos&&state.live&&state.started===i;
   if(i>=pos&&state.live&&!running&&!underway)start=Math.max(start,now);
   let end=start+span+(state.extra[i]||0);
   if(running&&now>=start)end=Math.max(end,now+(state.paused?Math.max(0,end-Math.max(start,state.paused)):0));
   if(flexible&&state.actual?.[i]!=null){
    end=start+state.actual[i];credit[id]=Math.max(0,p.end-end)
   }else if(!preheat)credit[id]=0;
   if(p.resource)busy[p.resource]=end;
   if(!preheat)dish[id]=overlap?Math.max(dish[id],end):end;
   result.push({start,end,base:prior});finish=Math.max(finish,end)
  }
  rows=result;
  return finish
 }
 const strip=n('div'),tools=n('details'),summary=n('summary',t('Zeitplan anpassen','Adjust schedule','Ajustează planul')),actions=n('div'),hint=n('small'),preview=n('div'),when=n('strong');
 strip.className='forecast';tools.className='adjust';actions.className='actions';preview.className='preview';hint.className='muted';
 const time=ms=>(date(ms)!==date(goal)?date(ms)+' ':'')+clock(ms);
 const rounded=()=>Math.floor(Date.now()/minute)*minute;
 const play=button('',()=>{
  const now=rounded();
  if(!state.live){state.live=true;state.floor[position()]=Math.max(now,state.floor[position()]||0)}
  else if(state.paused){
   const i=position(),p=steps[i].phase;
   if(p.resource==='cook')state.extra[i]=(state.extra[i]||0)+Math.max(0,now-Math.max(rows[i].start,state.paused));
   state.paused=0
  }else state.paused=now;
  persist();refresh(true)
 });
 const adjust=m=>button((m>0?'+':'−')+Math.abs(m)+' min',()=>{
  const i=position();state.extra[i]=Math.max(0,(state.extra[i]||0)+m*minute);persist();refresh(true)
 });
 const reset=button(t('Originalplan','Original plan','Plan inițial'),()=>{state=empty();persist();refresh(true)});
 actions.append(play,adjust(5),adjust(10),adjust(-5),reset);
 hint.textContent=t('Live berücksichtigt die Uhrzeit. +5 und +10 verlängern den aktuellen Schritt. Bei Pause laufen gestartete Küchentimer weiter.','Live follows the clock. +5 and +10 extend this step. Kitchen timers keep running during a pause.','Modul live urmărește ora. +5 și +10 prelungesc pasul curent. Cronometrele continuă în pauză.');
 const all=n('div');tools.append(summary,actions,hint,all);
 function refresh(force=false){
  const now=rounded(),i=position(),s=steps[i];
  if(!force&&last===now)return;last=now;
  const finish=forecast(now),diff=Math.ceil((finish-goal)/minute);
  const label=diff>10?t('Servierzeit gefährdet','Serving time at risk','Servire în pericol'):diff?t('Verzögerung','Delayed','Întârziere'):t('Im Zeitplan','On time','La timp');
  strip.dataset.level=diff>10?'red':diff?'amber':'green';
  strip.textContent=(state.paused?t('Pause','Paused','Pauză')+' · ':'')+label+' · '+t('Servieren ca. ','Serve around ','Servire cca. ')+time(finish)+(diff?' (+'+diff+' min)':'');
  play.textContent=!state.live?t('Live starten','Start live','Pornește live'):state.paused?t('Fortsetzen','Resume','Continuă'):t('Pause','Pause','Pauză');
  summary.textContent=(state.live?(state.paused?play.textContent:t('Live aktiv','Live active','Live activ')):t('Live starten','Start live','Pornește live'))+' · '+t('Zeit & Pause','Timing & pause','Timp și pauză')+(state.extra[i]?' (+'+state.extra[i]/minute+' min)':'');
  const p=s.phase,row=rows[i];
  when.textContent=date(row.start)+' · '+(p.approx?'≈ ':'')+clock(row.start)+(row.end!==row.start?' – '+time(row.end):'')+(p.name===s.text?'':' · '+p.name);
  all.replaceChildren(n('small',t('Geplant für ','Planned for ','Planificat pentru ')+date(goal)+' · '+clock(goal)));
  for(let j=i;j<steps.length;j++)all.append(n('div',time(rows[j].start)+' · '+steps[j].title+' · '+steps[j].phase.name));
  preview.textContent=steps[i+1]?time(rows[i+1].start)+' · '+steps[i+1].title:'';
  const gain=steps.reduce((sum,x,j)=>sum+(state.actual?.[j]!=null?(x.phase.end-x.phase.start-state.actual[j]):0),0);
  if(gain>0)strip.append(n('small',Math.floor(gain/minute)+t(' Min. Handarbeit eingespart',' min saved on prep',' min economisite la pregătire')));
  dialogButtons()
 }
 function dialogButtons(){
  for(const b of document.querySelectorAll('#cook77 .bar button,#cook77 .step-list button')){
   if(state.paused&&!b.disabled){b.disabled=true;b.dataset.paused='yes'}
   if(!state.paused&&b.dataset.paused){b.disabled=false;delete b.dataset.paused}
  }
 }
 function advance(to){
  const i=position(),now=rounded();
  if(state.live&&to>i){
   refresh(true);
   for(let j=i;j<to;j++){
    const r=rows[j];state.floor[j]=r.start;
    if(steps[j].phase.resource==='cook')state.extra[j]=r.end-r.start-(steps[j].phase.end-steps[j].phase.start)
   }
   state.floor[to]=Math.max(now,state.floor[to]||0);
  }
  entered=Date.now();state.started=null;persist()
 }
 function started(){
  if(!state.live||state.paused)return;
  const i=position();
  if(state.started!==i){
   state.started=i;state.floor[i]=Math.max(rounded(),state.floor[i]||0);persist();refresh(true)
  }
 }
 return {strip,tools,when,preview,refresh,advance,started,complete,clear(){state=empty();persist()}}
}
function openCook(steps){
 const dialog=n('dialog'),top=n('div'),page=n('div'),bar=n('div'),timers=n('div');
 dialog.id='cook77';dialog.setAttribute('aria-labelledby','current-dish');
 top.className='top';page.className='page';page.tabIndex=-1;bar.className='bar';timers.className='timers';
 dialog.append(top,timers,page,bar);document.body.append(dialog);
 const key='hlm-cook77-'+steps.map(s=>s.slug+'_'+s.count+'_'+(s.phase?.start||'')).join('.');
 let pos=Math.min(steps.length-1,Math.max(0,Number(local(key,0))||0)),lock=null;
 const journal=window.hlmJournal,started=local(key+'-since',0)||Date.now();
 save(key+'-since',started);
 const limits=steps.map(s=>s.phase?.start).filter(Number.isFinite);
 const duration=limits.length?Math.max(steps[0].target||0,...steps.map(s=>s.phase?.end||0))-Math.min(...limits):
  ({'ardei-umpluti':155,'salata-olivier':steps[0].minutes===50?170:150,'baba-neagra':385,sarmale:240,'tocanita-de-porc':145,mamaliga:40}[steps[0].slug]||0)*60000;
 const timerKey='hlm-cook77-timers';let active=local(timerKey,{});
 const clock=ms=>new Date(ms).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
 const date=ms=>new Date(ms).toLocaleDateString({en:'en-GB',ro:'ro-RO',de:'de-AT'}[lang()],{day:'numeric',month:'short'});
 const live=steps[0].target?livePlan(steps,key,()=>pos,clock,date):null;
 async function wake(){
  if(!dialog.open||document.hidden||lock||!navigator.wakeLock)return;
  try{const ref=await navigator.wakeLock.request('screen');if(!dialog.open){ref.release();return}lock=ref;ref.addEventListener('release',()=>{lock=null})}catch{}
 }
 function tick(){
  live?.refresh();
  for(const b of timers.children){
   const timer=active[b.dataset.id];if(!timer)continue;
   const left=Math.max(0,Math.ceil((timer.end-Date.now())/1000));
   const label=left?[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(x=>String(x).padStart(2,'0')).join(':'):t('Fertig','Done','Gata');
   if(!left&&!b.classList.contains('done')){b.className='done';b.setAttribute('aria-live','assertive')}
   b.textContent=timer.title+' · '+label+'   ×'
  }
 }
 function paintTimers(){
  timers.replaceChildren();
  for(const [id,timer] of Object.entries(active)){
   const b=button(timer.title,()=>{delete active[id];save(timerKey,active);paintTimers()});
   b.dataset.id=id;b.title=t('Timer beenden','Dismiss timer','Oprește cronometrul');timers.append(b)
  }
  tick()
 }
 const interval=setInterval(tick,1000);
 const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
 dialog.onclose=()=>{clearInterval(interval);document.removeEventListener('visibilitychange',wake);lock?.release();document.body.style.overflow=overflow;dialog.remove()};
 document.addEventListener('visibilitychange',wake);
 function go(i){live?.advance(i);pos=i;save(key,i);paint();page.focus({preventScroll:true});page.scrollTop=0}
 function paint(){
  const s=steps[pos],prev=steps[pos-1],next=steps[pos+1],switched=prev&&prev.slug!==s.slug;
  const close=button('×',()=>dialog.close());close.setAttribute('aria-label',t('Schließen','Close','Închide'));
  const name=n('h2',s.title);name.id='current-dish';name.setAttribute('aria-live','polite');
  const status=n('small',t('Schritt','Step','Pas')+' '+(pos+1)+' / '+steps.length+' · '+s.count+t(' Portionen',' servings',' porții'));
  const progress=n('progress');progress.max=steps.length;progress.value=pos+1;progress.setAttribute('aria-label',status.textContent);
  top.replaceChildren(close,status,name,progress);
  page.replaceChildren();
  if(live){top.append(live.strip);page.append(live.tools);live.tools.open=false}
  if(journal){
   const hint=n('div');page.append(hint);journal.remind(hint,[s])
  }
  if(switched){const flag=n('div',t('Rezeptwechsel','Recipe change','Schimbare de rețetă')+' · '+prev.title+' → '+s.title);flag.className='change';page.append(flag)}
  if(live)page.append(live.when);
  const text=n('p',s.text);text.className='instruction';page.append(text);
  if(s.extra?.length){const list=n('ol');s.extra.forEach(x=>list.append(n('li',x.text)));page.append(list)}
  function ingredients(rows){
   const ul=n('ul');for(const r of rows)ul.append(n('li',r.line));return ul
  }
  if(s.ingredients.length){
   const box=n('div');box.className='ingredients';
   box.append(n('strong',s.ingredients===s.all?t('Rezeptzutaten','Recipe ingredients','Ingrediente'):t('Für diesen Schritt','For this step','Pentru acest pas')),ingredients(s.ingredients));page.append(box)
  }
  if(s.all.length&&s.all!==s.ingredients){const all=n('details');all.append(n('summary',t('Alle Zutaten','All ingredients','Toate ingredientele')+' · '+s.title),ingredients(s.all));page.append(all)}
  const mins=n('input');mins.type='number';mins.required=true;mins.placeholder='–';mins.value=s.minutes||'';mins.min=1;mins.max=1440;mins.style.cssText='max-width:76px;font:18px system-ui;padding:9px;color:#fff4db;background:#242c32;border:1px solid #c6ac71;border-radius:8px;box-sizing:border-box';mins.setAttribute('aria-label',t('Minuten','Minutes','Minute'));
  const start=button(t('Timer starten','Start timer','Pornește timerul'),()=>{
   if(!mins.reportValidity())return;
   live?.started();const id=String(Date.now())+'-'+Math.random();active[id]={title:s.title+' · '+t('Schritt','Step','Pas')+' '+(pos+1),end:Date.now()+Number(mins.value)*60000};save(timerKey,active);paintTimers()
  });
  const note=n('small',t('Timer melden sich nur im geöffneten Kochmodus.','Timers alert only while cooking mode is open.','Cronometrele anunță doar în modul de gătit deschis.'));note.className='muted';
  const timing=n('div');timing.style.marginTop='16px';timing.append(mins,' min ',start,note);page.append(timing);
  if(next){
   const peek=n('section');peek.className='peek';
   peek.append(n('strong',t('Als Nächstes','Up next','Urmează')),live?live.preview:n('div',next.title),n('p',next.text));
   if(next.ingredients.length)peek.append(ingredients(next.ingredients));
   page.append(peek)
  }
  const index=n('details');index.className='step-list';index.append(n('summary',t('Schritt auswählen','Choose a step','Alege pasul')));
  steps.forEach((x,i)=>{const b=button((i+1)+' · '+x.title+' — '+x.text.slice(0,55)+(x.text.length>55?'…':''),()=>go(i));if(i===pos)b.setAttribute('aria-current','step');index.append(b)});page.append(index);
  const back=button(t('Zurück','Back','Înapoi'),()=>go(pos-1));back.disabled=!pos;
  const forward=button(next?(next.slug!==s.slug?t('Weiter zu ','Next: ','Urmează ')+next.title:t('Weiter','Next','Înainte')):t('Fertig · Tagebuch','Done · Journal','Gata · Jurnal'),()=>{if(next)go(pos+1);else{save(key,0);save(key+'-since',0);live?.clear();dialog.close();
   if(journal)journal.finish(journal.draft(steps,started,duration))}});
  if(live&&s.phase.resource==='cook'&&!(s.slug==='mamaliga'&&s.idx===2)){
   const nextLabel=next&&next.slug!==s.slug?' → '+next.title:'';
   forward.textContent=t('Schritt erledigt ✓','Step done ✓','Pas gata ✓')+nextLabel;
   const advance=forward.onclick;forward.onclick=()=>{live.complete();advance()}
  }
  forward.className='next';bar.replaceChildren(back,forward);live?.refresh(true)
 }
 const voice=n('div');voice.style.cssText='max-height:28dvh;overflow:auto;flex:none';timers.before(voice);window.hlmVoice?.(dialog,voice);
 paint();paintTimers();dialog.showModal();wake()
}
})();

;(()=>{
 const main=document.querySelector('main'),header=document.querySelector('header');
 if(!main||!header||!location.pathname.includes('/recipes/'))return;
 const find=()=>main.querySelector('.guest-count #servings,article label input[type=number],#recipe47 label input[type=number]')?.closest('.guest-count,label');
 const button=document.createElement('button');
 button.type='button';button.id='jump120';
 button.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;margin:12px auto;min-height:44px;padding:8px 22px;background:#203d32;border:1px solid #d5bc83;border-radius:9px;color:#f5dc9b;font:600 16px/1.35 system-ui;cursor:pointer';
 button.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13m-6-6 6 6 6-6M5 21h14"/></svg><span></span>';
 function refresh(){
  const show=!!find();
  if(!show){button.remove();return}
  const label=window.dmKitchen.t('Zum Rezept','Jump to recipe','Sari la rețetă');
  if(button.lastChild.textContent!==label)button.lastChild.textContent=label;
  const row=main.querySelector('.actions121');
  if(row){if(!row.contains(button))row.append(button)}
  else if(!button.isConnected)header.before(button)
 }
 button.onclick=()=>{
  const target=find();if(!target)return;
  target.tabIndex=-1;
  target.style.scrollMarginTop=((document.getElementById('dm-nav')?.offsetHeight||0)+16)+'px';
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'})
 };
 const observer=new MutationObserver(refresh);
 observer.observe(main,{childList:true,subtree:true});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('click',e=>{if(e.target.closest('[data-lang]'))setTimeout(refresh,20)});
 refresh()
})();
