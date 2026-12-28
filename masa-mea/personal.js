(()=>{
const root=document.querySelector('#personal115'),{owner,t,all,url}=window.hlmFavourites;
const node=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const button=(text,fn)=>{const a=node('button',text);a.type='button';a.onclick=fn;return a};
const link=(text,path)=>{const a=node('a',text),u=new URL(path,location.href);if(u.origin===location.origin)a.href=u.href;return a};
const entry=r=>link(r.title,url({...r,kind:r.topic==='recipes'?'recipe':'place',dynamic:!['sarmale','tocanita-de-porc','baba-neagra','mamaliga','salata-olivier','ardei-umpluti'].includes(r.slug)}));
const base='https://deetcscjutufirrstphv.supabase.co/rest/v1/',apikey='sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM';
async function request(path,data){
 const headers={apikey},options={headers,cache:'no-store'};
 if(data){headers.Authorization='Bearer '+JSON.parse(localStorage.getItem('masa-session89')).access_token;headers['Content-Type']='application/json';options.method='POST';options.body=JSON.stringify(data)}
 const r=await fetch(base+path,options);if(!r.ok)throw Error();return r.json()
}
async function picks(box){
 const fav=all(),out=[];
 if(!fav.length)return box.append(node('p',t('Markiere zuerst ein Rezept, einen Wein oder Ort mit dem Stern.','Star a recipe, wine or place first.','Adaugă mai întâi o rețetă, un vin sau un loc la favorite.')));
 for(const recipes of [true,false]){
  const saved=new Set(fav.filter(x=>(x.kind==='recipe')===recipes).map(x=>x.slug));if(!saved.size)continue;
  const [items,edges]=await Promise.all((recipes?['recipes?select=id,slug,title&active=eq.true&recipe_published=eq.true','recipe_ingredients?select=recipe_id,ingredient_id&ingredient_id=not.is.null']:['taste_entries?select=id,slug,title&published=eq.true','taste_entry_categories?select=entry_id,category_id']).map(x=>request(x)));
  const map=new Map();
  for(const e of edges){const k=recipes?e.recipe_id:e.entry_id;if(!map.has(k))map.set(k,new Set());map.get(k).add(recipes?e.ingredient_id:e.category_id)}
  const liked=items.filter(x=>saved.has(x.slug));
  for(const x of items.filter(x=>x.slug&&!saved.has(x.slug))){
   let best=0,why;
   for(const y of liked){
    const n=[...(map.get(x.id)||[])].filter(k=>map.get(y.id)?.has(k)).length;
    if(n>best){best=n;why=y.title}
   }
   if(best)out.push({x,best,why,recipes})
  }
 }
 for(const {x,best,why,recipes} of out.sort((a,b)=>b.best-a.best).slice(0,5)){
  box.append(entry({...x,topic:recipes?'recipes':'places'}),node('small',why+' · '+(recipes?t('Gemeinsame Zutaten','Shared ingredients','Ingrediente comune'):t('Gemeinsame Kategorien','Shared categories','Categorii comune'))+' · '+best))
 }
 if(!out.length)box.append(node('p',t('Noch keine passenden Vorschläge.','No matches yet.','Încă nu există potriviri.')))
}
async function stats(box,uid){
 const s=await hlmJournal.stats115(uid);
 for(const [name,value] of [[t('Kocheinträge','Cooking sessions','Sesiuni de gătit'),s.count],[t('Diesen Monat','This month','Luna aceasta'),s.month],[t('Verschiedene Gerichte','Distinct dishes','Preparate diferite'),s.distinct],[t('Erfasste Kochzeit','Recorded time','Durată înregistrată'),s.total?s.total+' min':'–']])box.append(node('p',name+' · '+value));
 if(s.paired)box.append(node('p',t('Ist minus Plan','Actual minus planned','Durata reală minus cea planificată')+' ('+s.paired+') · '+(s.delta>0?'+':'')+s.delta+' min'));
 for(const [title,count] of s.top)box.append(node('small',count+' × '+title))
}
function archive(box,data,save){
 box.append(node('small',t('Vom Push-Dienst angenommen · letzte 90 Tage · bis zu 100 Einträge','Accepted by the push service · last 90 days · up to 100 items','Acceptate de serviciul push · ultimele 90 de zile · maximum 100 de mesaje')));
 const names={yes:t('Zusage','Accepted','Participă'),no:t('Absage','Declined','Nu participă'),co:t('Co-Host','Co-host','Co-gazdă'),change:t('Änderung','Update','Modificare'),cancel:t('Abgesagt','Cancelled','Anulată'),shop:t('Einkauf','Shopping','Cumpărături'),prep:t('Vorbereitung','Preparation','Pregătire'),rate:t('Rückblick','Review','Evaluare')};
 for(const {item,received} of data.archive){
  const a=node('article');a.append(node('small',new Date(received).toLocaleString(document.documentElement.lang)),link(item.title||item.kinds?.map(k=>names[k]||'Dinner').join(' · ')||'Dinner',item.path||'/menu/dinner.html'));
  if(item.body)a.append(node('p',item.body));
  for(const r of item.entries||[])a.append(entry(r));box.append(a)
 }
 if(!data.archive.length)box.append(node('p',t('Noch leer.','No messages yet.','Niciun mesaj.')));
 else box.append(button(t('Archiv leeren','Clear archive','Golește arhiva'),()=>{if(confirm(t('Alle archivierten Nachrichten löschen?','Delete all archived messages?','Ștergi toate mesajele arhivate?')))save('clear')}))
}
function settings(box,data,save){
 const p=data.prefs||{},form=node('form'),controls={},dates=node('div');
 const field=(parent,k,label,type,value)=>{
  const l=node('label'),x=node('input');x.type=type;
  if(type==='checkbox'){x.checked=!!value;l.append(x,label)}else{x.required=true;x.value=value;l.append(label,x)}
  if(k){x.name=k;controls[k]=x}parent.append(l);return x
 };
 const check=(k,...labels)=>field(form,k,t(...labels),'checkbox',p[k]);
 const zone=field(form,'zone',t('Zeitzone','Time zone','Fus orar'),'text',data.zone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC');
 const list=node('datalist');list.id='zones115';zone.setAttribute('list',list.id);
 for(const z of new Set(['UTC','Europe/Chisinau','Europe/Vienna',...Intl.supportedValuesOf?.('timeZone')||[]]))list.append(new Option(z,z));form.append(list);
 check('quiet','Alle Push-Meldungen pausieren','Pause all push alerts','Pauză pentru toate notificările push');
 const pair=node('div');pair.className='pair';form.append(pair);
 field(pair,'start',t('Von','From','De la'),'time',p.start||'22:00');field(pair,'end',t('Bis','Until','Până la'),'time',p.end||'08:00');
 check('eve','Dinner am Folgetag · ab 9 Uhr','Dinner tomorrow · from 9 am','Cina de mâine · de la 09:00');
 check('weekly','Wochenrückblick · Sonntag ab 10 Uhr','Weekly roundup · Sunday from 10 am','Rezumat săptămânal · duminică de la 10:00');
 form.append(node('small',t('Wähle an der Glocke Rezepte, Wein, Orte oder Events. Ohne neue Beiträge entfällt der Rückblick.','Choose recipes, wine, places or events at the bell. No roundup without new posts.','Alege rețete, vin, locuri sau evenimente la clopoțel. Fără noutăți nu trimitem rezumatul.')),link(t('Push & Themen an der Glocke','Push & topics at the bell','Notificări și teme'),'#alerts112'));
 if(data.feed?.length){form.append(node('strong',t('Vorschau · letzte 7 Tage','Preview · last 7 days','Previzualizare · ultimele 7 zile')));for(const r of data.feed)form.append(entry(r))}
 check('birthday','Geburtstag heute · ab 9 Uhr','Birthday today · from 9 am','Zi de naștere azi · de la 09:00');
 form.append(node('small',t('Privat · ohne Geburtsjahr. Am 29. Februar erinnern wir sonst am 28.','Private · no year. Feb 29 falls back to Feb 28.','Privat · fără an. Pentru 29 februarie folosim 28 în anii obișnuiți.')),dates);
 function row(r={}){
  if(dates.children.length>=30)return;
  const a=node('article'),q=node('div');q.className='pair';dates.append(a);
  const name=field(a,null,t('Name','Name','Nume'),'text',r.name||'');name.maxLength=44;name.pattern='.*[^ ].*';a.append(q);
  const day=field(q,null,t('Tag','Day','Zi'),'number',r.day?.slice(3)||''),month=field(q,null,t('Monat','Month','Lună'),'number',r.day?.slice(0,2)||'');
  day.min=month.min=1;day.max=31;month.max=12;
  a.append(button(t('Entfernen','Remove','Elimină'),()=>a.remove()));
  a.read=()=>({name:name.value.trim(),day:[month,day].map(x=>x.value.padStart(2,'0')).join('-')})
 }
 (p.dates||[]).forEach(row);
 form.append(button(t('+ Geburtstag','+ Birthday','+ Aniversare'),()=>row()));
 const submit=node('button',t('Speichern','Save','Salvează'));submit.type='submit';form.append(submit);
 form.onsubmit=e=>{e.preventDefault();const prefs={dates:[...dates.children].map(a=>a.read())};
 for(const k of ['quiet','weekly','eve','birthday','start','end'])prefs[k]=controls[k].type==='checkbox'?controls[k].checked:controls[k].value;
 save('save',{zone:zone.value.trim(),prefs,version:data.version})};
 box.append(form)
}
let last;
function reveal(){
 const d=document.getElementById(location.hash.slice(1)==='dates115'?'settings115':location.hash.slice(1));
 if(d&&root.contains(d)&&d.tagName==='DETAILS'){d.open=true;requestAnimationFrame(()=>d.scrollIntoView())}
}
function render(){
 const uid=owner(),key=uid+'|'+t('de','en','ro');if(last===key)return;last=key;
 root.replaceChildren(node('h2',t('Für mich','For me','Pentru mine')));
 function panel(id,title,draw,privateOnly=false){
  const d=node('details'),box=node('div'),status=node('small');status.setAttribute('role','status');d.id=id;
  d.append(node('summary',title),box,status);root.append(d);let serial=0;
  async function load(action='read',payload={}){
   if(!d.isConnected||uid!==owner())return;
   if(privateOnly&&!uid){box.replaceChildren(link(t('Bitte zuerst anmelden','Sign in first','Autentifică-te mai întâi'),'#account89'));return}
   const seq=++serial,tmp=node('div');status.textContent='…';
   try{
    if(privateOnly){
     const result=await request('rpc/personal115',{action,payload});draw(tmp,result,load)
    }else await draw(tmp,uid);
    if(seq!==serial||!d.isConnected||owner()!==uid)return;
    box.replaceChildren(tmp);status.textContent=action==='read'?'':t('Gespeichert','Saved','Salvat')
   }catch{
    if(seq!==serial)return;
    status.textContent=action==='read'?t('Daten nicht verfügbar. Bitte erneut öffnen.','Data unavailable. Please reopen.','Date indisponibile. Redeschide secțiunea.'):t('Nicht gespeichert. Angaben und Verbindung prüfen, bei Konflikt neu öffnen.','Not saved. Check input and connection, reopen after a conflict.','Nesalvat. Verifică datele și conexiunea, redeschide în caz de conflict.')
   }
  }
  d.ontoggle=()=>{if(d.open)load()};d.reload=()=>{if(d.open)load()}
 }
 panel('discover115',t('Ideen aus meinen Favoriten','Ideas from my favourites','Idei din favorite'),picks);
 panel('stats115',t('Meine Kochstatistik','My cooking statistics','Statisticile mele de gătit'),stats);
 panel('settings115',t('Ruhezeiten & Erinnerungen','Quiet hours & reminders','Ore de liniște și mementouri'),settings,true);
 panel('archive115',t('Nachrichtenarchiv','Message archive','Arhiva de mesaje'),archive,true);
 reveal()
}
for(const ev of ['masa88','storage','pageshow'])window.addEventListener(ev,render);
window.addEventListener('hashchange',reveal);
window.addEventListener('journal91',()=>root.querySelector('#stats115')?.reload());
document.addEventListener('click',e=>{if(e.target.closest('[data-lang]'))setTimeout(render,0)});
render()
})();