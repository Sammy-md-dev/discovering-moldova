(()=>{
const k=window.dmKitchen,{n,t,loc,lang}=k;
const texts={"baba-neagra":[["Mix flour, sugar and baking soda; stir in oil, kefir, milk and Divin.","Mehl, Zucker und Natron mischen, Öl, Kefir, Milch und Divin einrühren.","Amestecă făina, zahărul și bicarbonatul; încorporează uleiul, chefirul, laptele și divinul."],["Beat eggs separately until foamy and fold in.","Eier separat schaumig schlagen und unterrühren.","Bate ouăle separat până devin spumoase și încorporează-le."],["Grease and coat a 4–5 L cast-iron pot with breadcrumbs, fill no more than two thirds and cover.","Gusseisenbräter (4–5 l) fetten und ausstreuen, maximal zu zwei Dritteln füllen und abdecken.","Unge un ceaun de fontă de 4–5 l, tapetează cu pesmet, umple cel mult două treimi și acoperă."],["Bake 2 hours at 200 °C, then 1 hour at 150 °C using conventional heat. Turn off the oven and leave closed for 1 hour. Keep the lid and oven door closed throughout all three phases.","2 Stunden bei 200 °C, dann 1 Stunde bei 150 °C Ober-/Unterhitze backen. Ofen ausschalten und 1 Stunde geschlossen ruhen lassen. Deckel und Backofentür während aller drei Phasen geschlossen lassen.","Coace 2 ore la 200 °C, apoi 1 oră la 150 °C, cu încălzire sus-jos. Oprește cuptorul și lasă-l închis încă o oră. Nu deschide capacul sau ușa cuptorului în niciuna dintre cele trei etape."],["Cool completely and refrigerate.","Vollständig auskühlen lassen und kühl lagern.","Lasă să se răcească complet și păstrează la frigider."]],"sarmale":[["Sauté onions and carrots, briefly fry rinsed rice, then add tomato paste and spices. Cool and mix with raw minced pork.","Zwiebeln und Karotten anschwitzen, gewaschenen Reis kurz mitbraten, Tomatenmark und Gewürze hinzufügen. Abkühlen und mit rohem Faschierten mischen.","Călește ceapa și morcovii, adaugă orezul spălat și călește-l scurt, apoi adaugă pasta de tomate și condimentele. Lasă să se răcească și amestecă cu carnea crudă."],["Trim the thick central rib flat without piercing the leaf. Divide large leaves, add a small amount of filling, fold the sides inward and roll snugly, leaving room for the rice to expand.","Den dicken Mittelstrang flach schneiden, ohne das Blatt zu durchtrennen. Große Blätter teilen, wenig Füllung auflegen, Seiten einschlagen und kompakt rollen, dabei Platz für den quellenden Reis lassen.","Subțiază nervura centrală fără să străpungi frunza. Împarte frunzele mari, adaugă puțină umplutură, îndoaie marginile și rulează, lăsând loc pentru umflarea orezului."],["Layer with cabbage and bacon in the pot, add bay leaves and almost cover with tomatoes and stock.","Mit Kraut und Speck in den Bräter schichten, Lorbeer hinzufügen, mit Tomaten und Brühe beinahe bedecken.","Așază în straturi cu varză și slănină, adaugă dafinul și acoperă aproape complet cu roșii și supă."],["Cook covered at 160 °C conventional heat for 2½–3 hours. Rice and cabbage must be tender and meat reach at least 71 °C internally. Serve with Mămăligă, Brânză, Smântână and Murături.","Zugedeckt bei 160 °C Ober-/Unterhitze 2½–3 Stunden garen. Reis und Kraut müssen weich sein, Fleisch mindestens 71 °C im Kern. Mit Mămăligă, Brânză, Smântână und Murături servieren.","Gătește acoperit la 160 °C, cu încălzire sus-jos, timp de 2½–3 ore. Orezul și varza trebuie să fie moi, iar carnea să atingă cel puțin 71 °C în interior. Servește cu mămăligă, brânză, smântână și murături."]],"tocanita-de-porc":[["Dice the meat and brown in batches.","Fleisch würfeln und portionsweise anbraten.","Taie carnea cuburi și rumenește-o în tranșe."],["Fry onions, garlic and tomato paste, then briefly add paprika.","Zwiebeln, Knoblauch und Tomatenmark anrösten, Paprika kurz hinzufügen.","Călește ceapa, usturoiul și pasta de tomate, apoi adaugă boiaua pentru scurt timp."],["Deglaze with wine and add tomatoes, stock, meat and spices.","Mit Wein ablöschen, Tomaten, Brühe, Fleisch und Gewürze hinzufügen.","Stinge cu vin, adaugă roșiile, supa, carnea și condimentele."],["Simmer gently, covered, for 90–120 minutes; reduce the sauce uncovered if necessary.","90–120 Minuten zugedeckt sanft schmoren; Sauce bei Bedarf offen einkochen.","Fierbe la foc mic, acoperit, 90–120 de minute; dacă este necesar, redu sosul fără capac."]],"mamaliga":[["Bring salted water to a boil.","Wasser mit Salz aufkochen.","Adu apa cu sare la fierbere."],["Gradually whisk in the cornmeal.","Maisgrieß unter Rühren einrieseln lassen.","Adaugă mălaiul treptat, amestecând continuu."],["Cook over low heat for 25–30 minutes, stirring regularly, until done.","Bei niedriger Hitze 25–30 Minuten regelmäßig rühren, bis der Grieß gar ist.","Fierbe la foc mic 25–30 de minute, amestecând regulat, până când mălaiul este fiert."],["Stir in butter, add finely chopped thyme or rosemary to taste, rest for 5 minutes and turn out onto a board.","Butter einrühren, nach Geschmack fein gehackten Thymian oder Rosmarin hinzufügen, 5 Minuten ruhen lassen und auf ein Brett stürzen.","Adaugă untul și, după gust, cimbru sau rozmarin tocat fin, lasă 5 minute și răstoarnă pe un fund de lemn."]]};
const mapping={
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
function recipes(c,rows){return rows.map(r=>({slug:c.ingredients.find(i=>i.id===r.ingredient_id)?.slug,line:k.label(c,r)}))}
function recipeSteps(slug,source=[]){
 return texts[slug]?texts[slug].map(x=>({text:x[({de:1,en:0,ro:2})[lang()]]})):source.map(s=>({text:loc(s,'instruction'),minutes:s.duration_minutes}));
}
function item(job,idx,phase){
 const s=job.steps[idx],keys=mapping[job.slug]?.[idx]?.split(' ');
 const use=keys&&mapping[job.slug].length===job.steps.length;
 const ingredients=use?job.all.filter(x=>(x.slugs||[x.slug]).some(id=>keys.includes(id))):job.all;
 return {...job,text:s?.text||phase?.name,ingredients,idx,phase,minutes:s?.minutes||null}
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
function launch(get){
 const b=button(t('Hai să gătim! · Kochmodus','Hai să gătim! · Cooking mode','Hai să gătim! · Mod de gătit'),async()=>{
  b.disabled=true;
  try{const steps=await get();if(!steps.length||steps.some(x=>!x.text))throw Error();openCook(steps)}
  catch(e){b.textContent=t('Schritte nicht geladen · erneut versuchen','Steps unavailable · retry','Pași indisponibili · reîncearcă');console.warn(e)}
  finally{b.disabled=false}
 });
 b.className='cook-launch';return b
}
window.hlmCookRecipe=(r,count,c,rows,steps)=>launch(()=>single({title:r.title,count,slug:r.slug,all:recipes(c,rows),steps:recipeSteps(r.slug,steps)}));
window.hlmCookMenu=(catalog,agenda,target)=>launch(async()=>{
 const jobs=[...new Set(agenda.map(p=>p.job))];
 await Promise.all(jobs.map(async job=>{
  const r=catalog.recipes.find(x=>x.slug===job.slug);
  const component=catalog.components.find(x=>x.slug===job.slug);
  const rows=catalog.rows.filter(x=>job.side?component&&x.component_id===component.id:r&&x.recipe_id===r.id);
  job.all=recipes(catalog,rows.map(x=>k.scaled(x,job.count,job.side?component.base_servings:r.base_servings)));
  const source=!texts[job.slug]&&r?await k.read('recipe_steps?recipe_id=eq.'+encodeURIComponent(r.id)+'&order=sort_order'):[];
  job.steps=recipeSteps(job.slug,source.filter(x=>x.recipe_id===r?.id))
 }));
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
  }else result.push({...j,phase,text:phase.name,ingredients:part===0?j.all:[],minutes:phase.min,extra:!mapped&&part===0?j.steps:null})
 }
 for(const j of jobs)if(mapping[j.slug]?.length===j.steps.length&&['salata-olivier','ardei-umpluti'].includes(j.slug))result.push(item(j,j.steps.length-1,{start:+target,name:t('Servieren','Serve','Servire')}));
 return result.sort((a,b)=>a.phase.start-b.phase.start||Number(a.phase.resource!=='oven')-Number(b.phase.resource!=='oven'))
});
const legacy=document.querySelector('article[data-base]');
if(legacy?.cookData){
 const slug=location.pathname.split('/').pop().replace('.html','').replace(/^tocanita$/,'tocanita-de-porc');
 const b=launch(()=>single({...legacy.cookData(),slug,title:names[slug],steps:recipeSteps(slug)}));
 legacy.querySelector('ol').before(b);
 document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(()=>b.textContent=t('Hai să gătim! · Kochmodus','Hai să gătim! · Cooking mode','Hai să gătim! · Mod de gătit'),0)))
}
function openCook(steps){
 const dialog=n('dialog'),top=n('div'),page=n('div'),bar=n('div'),timers=n('div');
 dialog.id='cook77';dialog.setAttribute('aria-labelledby','current-dish');
 top.className='top';page.className='page';page.tabIndex=-1;bar.className='bar';timers.className='timers';
 dialog.append(top,timers,page,bar);document.body.append(dialog);
 const key='hlm-cook77-'+steps.map(s=>s.slug+'_'+s.count+'_'+(s.phase?.start||'')).join('.');
 let pos=Math.min(steps.length-1,Math.max(0,Number(local(key,0))||0)),lock=null;
 const timerKey='hlm-cook77-timers';let active=local(timerKey,{});
 const clock=ms=>new Date(ms).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
 const date=ms=>new Date(ms).toLocaleDateString({en:'en-GB',ro:'ro-RO',de:'de-AT'}[lang()],{day:'numeric',month:'short'});
 async function wake(){
  if(!dialog.open||document.hidden||lock||!navigator.wakeLock)return;
  try{const ref=await navigator.wakeLock.request('screen');if(!dialog.open){ref.release();return}lock=ref;ref.addEventListener('release',()=>{lock=null})}catch{}
 }
 function tick(){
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
 function go(i){pos=i;save(key,i);paint();page.focus({preventScroll:true});page.scrollTop=0}
 function paint(){
  const s=steps[pos],prev=steps[pos-1],next=steps[pos+1],switched=prev&&prev.slug!==s.slug;
  const close=button('×',()=>dialog.close());close.setAttribute('aria-label',t('Schließen','Close','Închide'));
  const name=n('h2',s.title);name.id='current-dish';name.setAttribute('aria-live','polite');
  const status=n('small',t('Schritt','Step','Pas')+' '+(pos+1)+' / '+steps.length+' · '+s.count+t(' Portionen',' servings',' porții'));
  const progress=n('progress');progress.max=steps.length;progress.value=pos+1;progress.setAttribute('aria-label',status.textContent);
  top.replaceChildren(close,status,name,progress);
  page.replaceChildren();
  if(switched){const flag=n('div',t('Rezeptwechsel','Recipe change','Schimbare de rețetă')+' · '+prev.title+' → '+s.title);flag.className='change';page.append(flag)}
  if(s.phase)page.append(n('strong',date(s.phase.start)+' · '+(s.phase.approx?'≈ ':'')+clock(s.phase.start)+(s.phase.end?' – '+clock(s.phase.end):'')+(s.phase.name===s.text?'':' · '+s.phase.name)));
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
   const id=String(Date.now());active[id]={title:s.title+' · '+t('Schritt','Step','Pas')+' '+(pos+1),end:Date.now()+Number(mins.value)*60000};save(timerKey,active);paintTimers()
  });
  const note=n('small',t('Timer melden sich nur im geöffneten Kochmodus.','Timers alert only while cooking mode is open.','Cronometrele anunță doar în modul de gătit deschis.'));note.className='muted';
  const timing=n('div');timing.style.marginTop='16px';timing.append(mins,' min ',start,note);page.append(timing);
  const index=n('details');index.className='step-list';index.append(n('summary',t('Schritt auswählen','Choose a step','Alege pasul')));
  steps.forEach((x,i)=>{const b=button((i+1)+' · '+x.title+' — '+x.text.slice(0,55)+(x.text.length>55?'…':''),()=>go(i));if(i===pos)b.setAttribute('aria-current','step');index.append(b)});page.append(index);
  const back=button(t('Zurück','Back','Înapoi'),()=>go(pos-1));back.disabled=!pos;
  const forward=button(next?(next.slug!==s.slug?t('Weiter zu ','Next: ','Urmează ')+next.title:t('Weiter','Next','Înainte')):t('Fertig · schließen','Done · close','Gata · închide'),()=>{if(next)go(pos+1);else{save(key,0);dialog.close()}});
  forward.className='next';bar.replaceChildren(back,forward)
 }
 paint();paintTimers();dialog.showModal();wake()
}
})();
