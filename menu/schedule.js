// Intervals are half-open. Each recipe keeps its own sequence.
(()=>{
const {t,n,loc,lang}=dmKitchen;
const key='hlm-cooking-76',minute=60000;
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const settings=read(key);
window.restoreMenu103=(date,time)=>{
 const overdue=!(new Date(date+'T'+time)>new Date());
 settings.date=overdue?'':date;settings.time=time||'18:00';
 return overdue
};
const pad=x=>String(x).padStart(2,'0');
const dateKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const clock=ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
const day=ms=>new Date(ms).toLocaleDateString({en:'en-GB',ro:'ro-RO',de:'de-AT'}[lang()],{weekday:'short',day:'numeric',month:'short'});
const duration=m=>(m>=60?Math.floor(m/60)+' h ':'')+(m%60?m%60+' min':'');
const timerKey=key+'-timers';
let timers=read(timerKey);
function tick(){
 const host=document.getElementById('running-timers');
 if(!host)return;
 for(const el of host.querySelectorAll('time')){
  const timer=timers[el.dataset.id];if(!timer)continue;
  const left=Math.max(0,Math.ceil((timer.end-Date.now())/1000));
  el.textContent=left?[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(pad).join(':'):t('Fertig','Done','Gata');
  if(!left&&!el.classList.contains('expired')){
   el.classList.add('expired');el.parentElement.setAttribute('role','alert');
   host.querySelector('[aria-live]').textContent=timer.name+' · '+el.textContent;
  }
 }
}
function showTimers(){
 const host=document.getElementById('running-timers');if(!host)return;
 host.replaceChildren();host.hidden=!Object.keys(timers).length;
 if(host.hidden)return;
 host.append(n('strong',t('Küchentimer','Kitchen timers','Cronometre')));
 const alert=n('small');alert.setAttribute('aria-live','polite');host.append(alert);
 for(const [id,timer] of Object.entries(timers)){
  const row=n('div'),time=n('time'),stop=n('button',t('Beenden','Dismiss','Închide'));
  time.dataset.id=id;stop.onclick=()=>{delete timers[id];save(timerKey,timers);showTimers()};
  row.append(n('span',timer.name),time,stop);host.append(row)
 }
 tick()
}
setInterval(tick,1000);
addEventListener('pageshow',()=>{timers=read(timerKey);showTimers()});
addEventListener('storage',e=>{if(e.key===timerKey){timers=read(timerKey);showTimers()}});
const phase=(name,min,resource='')=>({name,min:Number(min),resource});
const phrases=(de,en,ro)=>({de,en,ro});
const localizedPhase=(translations,min,resource='')=>({...phase(translations[lang()],min,resource),translations});
const withTemp=(words,temp)=>Object.fromEntries(Object.entries(words).map(([l,s])=>[l,s+' · '+temp]));
function phases(r,d){
 const phase=localizedPhase,t=phrases;
 const prep=t('Vorbereiten','Prepare','Pregătire'),cook=t('Garen','Cook','Gătire'),cool=t('Abkühlen','Cool','Răcire'),rest=t('Ruhen lassen','Rest','Repaus');
 const work=m=>phase(prep,m,'cook'),oven=(m,c)=>phase(withTemp(cook,c+' °C'),m,'oven');
 switch(r.slug){
  case 'baba-neagra':return [work(25),oven(120,200),oven(60,150),phase(t('Im ausgeschalteten Ofen ruhen lassen','Rest in switched-off oven','Repaus în cuptorul oprit'),60,'oven'),phase(t('Vollständig auskühlen','Cool completely','Răcire completă'),120)];
  case 'sarmale':return [work(60),oven(180,160)];
  case 'tocanita-de-porc':return [work(25),phase(t('Schmoren','Braise','Înăbușire'),120)];
  case 'mamaliga':return [work(5),phase(t('Kochen und rühren','Cook and stir','Fierbe și amestecă'),30,'cook'),phase(rest,5)];
 }
 const minutes=d?.cooking_minutes_max??d?.cooking_minutes;
 if(!d||d.preparation_minutes==null||minutes==null)return [];
 if(r.slug==='salata-olivier')return [phase(cook,minutes),phase(cool,d.cooling_minutes),phase(t('Schneiden und vermengen','Dice and mix','Taie și amestecă'),d.preparation_minutes,'cook'),phase(t('Im Kühlschrank durchziehen lassen','Chill in refrigerator','Lasă la frigider'),d.resting_minutes)];
 return [work(d.preparation_minutes),d.oven_temperature_c?oven(minutes,d.oven_temperature_c):phase(cook,minutes),phase(cool,d.cooling_minutes),phase(rest,d.resting_minutes)]
}
function arrange(jobs,target,heat){
 const agenda=[],warnings=[];
 for(const job of jobs){
  const goal=new Date(target);
  if(job.early)goal.setDate(goal.getDate()-1);
  let end=+goal,block,reason;
  for(;;){
   let pos=end;
   block=job.parts.slice().reverse().map(p=>{
    const finish=pos;pos-=p.min*minute;return {...p,start:pos,end:finish,job}
   }).reverse();
   const first=block.find(p=>p.resource==='oven');
   if(first&&heat)block.push({...localizedPhase(withTemp(phrases('Ofen vorheizen','Preheat oven','Preîncălzește cuptorul'),first.name.split(' · ').pop()),heat,'oven'),start:first.start-heat*minute,end:first.start,job});
   let move=0;
   for(const a of block)for(const b of agenda){
    if(!a.resource||a.resource!==b.resource||a.start>=b.end||b.start>=a.end)continue;
    move=Math.max(move,a.end-b.start);
    if(!reason||a.resource==='oven')reason=a.resource
   }
   if(!move)break;
   end-=move
  }
  if(reason){
   const why=reason==='oven'?t('Ofen belegt','Oven in use','Cuptor ocupat'):t('Parallele Handarbeit','Overlapping hands-on work','Activități simultane');
   warnings.push(job.title+' · '+why+' · '+duration((+goal-end)/minute).trim()+' '+t('früher fertig.','early.','mai devreme.'));
   if(!job.flexible)warnings.push(t('Früheres Garende prüfen. Für gleichzeitiges heißes Servieren ggf. Garfolge oder Geräte ändern.','Check the earlier finish. Serving hot together may require another appliance or a different sequence.','Verifică ora de finalizare. Pentru servire la cald poate fi nevoie de alt aparat sau de altă ordine.'))
  }
  agenda.push(...block)
 }
 return {agenda:agenda.sort((a,b)=>a.start-b.start||a.end-b.end),warnings:[...new Set(warnings)]}
}
window.hlmMenuTime=(catalog,selected,sides)=>{
 showTimers();
 const card=n('section');card.id='kitchen-plan';
 const head=n('h2',t('3. Dein Kochzeitplan','3. Cooking schedule','3. Planul de gătit'));
 const fields=n('div'),out=n('div'),options=n('details');
 fields.className='schedule-fields';
 const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
 function field(container,title,type,value,id){
  const label=n('label',title),input=n('input');input.type=type;input.id=id;input.value=value;
  label.append(input);container.append(label);return input
 }
 const date=field(fields,t('Serviertag','Serving date','Ziua servirii'),'date',settings.date||dateKey(tomorrow),'serve-date');
 const time=field(fields,t('Uhrzeit','Serve at','Ora servirii'),'time',settings.time||'18:00','serve-time');
 options.append(n('summary',t('Vortag, Vorheizen & Zeitangaben','Day before, preheating & timings','Ziua precedentă, preîncălzire și durate')));
 const heat=field(options,t('Vorheizen (Min.)','Preheat (min)','Preîncălzire (min)'),'number',settings.heat??15,'preheat');
 heat.min=0;heat.max=90;
 const dishes=catalog.recipes.filter(r=>selected.has(r.id)).map(r=>({...r,count:selected.get(r.id)}));
 for(const m of sides)if(!dishes.some(r=>r.slug===m.slug))dishes.push({...m,slug:m.slug||'side-'+m.id,title:loc(m,'name'),side:true});
 const jobs=[];
 for(const r of dishes){
  const id=r.slug,flexible=['baba-neagra','salata-olivier'].includes(id);
  const rec=r.side?catalog.recipes.find(x=>x.slug===id):r;
  const d=rec&&catalog.content.find(x=>x.recipe_id===rec.id);
  const parts=phases(r,d).filter(p=>p.min>0);
  const job={side:!!r.side,title:r.title,slug:id,parts,flexible,count:r.count,rank:({mamaliga:0,sarmale:1,'ardei-umpluti':2,'salata-olivier':4,'baba-neagra':5})[id]??3};
  if(flexible){
   const l=n('label'),b=n('input');b.type='checkbox';b.checked=settings[id]??(id==='baba-neagra');
   l.append(b,' '+r.title+' · '+t('am Vortag','day before','în ajun'));options.append(l);
   job.early=b.checked;b.onchange=()=>{job.early=settings[id]=b.checked;draw()}
  }
  const task=parts.find(p=>p.resource==='cook');
  if(task){
   const key='prep-'+id+'-'+r.count,base=task.min;
   if(Number.isInteger(settings[key])&&settings[key]>0&&settings[key]<=720)task.min=settings[key];
   const input=field(options,r.title+' × '+r.count+' · '+task.name+' (min)','number',task.min,'prep-'+id);
   input.min=1;input.max=720;
   input.onchange=()=>{task.min=Number(input.value)&&input.validity.valid?Number(input.value):base;input.value=task.min;settings[key]=task.min;draw()}
  }
  if(!parts.length){
   const key='manual-'+id;
   const manual=field(options,r.title+' · '+t('Handarbeit (Min.)','Hands-on (min)','Lucru manual (min)'),'number',settings[key]||'',key);
   manual.min=1;manual.max=720;
   const update=()=>{const v=Number(manual.value);job.parts=v&&manual.validity.valid?[localizedPhase(phrases('Vorbereiten','Prepare','Pregătire'),v,'cook')]:[];settings[key]=job.parts.length?v:null};
   update();manual.onchange=()=>{update();draw()}
  }
  jobs.push(job)
 }
 jobs.sort((a,b)=>a.rank-b.rank);
 const tip=n('small',t('Richtwerte für eine Person und einen Backofen. Garzeiten am oberen Ende der Spanne. Mengen ändern die Zeiten nicht automatisch. Timer laufen ab dem Antippen und melden sich nur auf dieser Seite.','Estimates for one cook and one oven, using the longer cooking times. Portions do not automatically change timings. Timers start on tap and alert only on this page.','Estimări pentru o persoană și un cuptor, folosind duratele maxime. Porțiile nu modifică automat timpii. Cronometrele pornesc la apăsare și anunță doar pe această pagină.'));
 card.append(head,fields,options,tip,out);
 function draw(){
  card.dataset.prep='';
  out.replaceChildren();
  const target=new Date(date.value+'T'+time.value);
  if(!Number.isFinite(+target)||!heat.value||!heat.validity.valid){out.append(n('p',t('Datum, Uhrzeit und Vorheizdauer prüfen.','Check date, time and preheat duration.','Verifică data, ora și preîncălzirea.')));return}
  Object.assign(settings,{date:date.value,time:time.value,heat:Number(heat.value)});save(key,settings);
  const valid=jobs.filter(j=>j.parts.length);
  const {agenda,warnings}=arrange(valid,target,settings.heat);
  if(agenda.length)card.dataset.prep=JSON.stringify([+target,+agenda[0].start]);
  for(const j of jobs)if(!j.parts.length)warnings.push(j.title+' · '+t('Zeit fehlt. Bitte oben ergänzen.','Missing duration. Enter it above.','Durata lipsește. Completeaz-o mai sus.'));
  if(agenda[0]?.start<Date.now())warnings.push(t('Der erste Arbeitsschritt liegt in der Vergangenheit.','The first step is in the past.','Primul pas este în trecut.'));
  if(agenda.length){
   const banner=n('div');banner.className='first-step';
   banner.append(n('small',t('Beginnen am','Start on','Începe pe')),n('strong',day(agenda[0].start)+' · '+clock(agenda[0].start)),n('span',agenda[0].job.title+' · '+agenda[0].name));out.append(banner)
  }
  for(const note of warnings){const p=n('p',note);p.className='plan-warning';out.append(p)}
  if(agenda.length&&window.hlmCookMenu){
   out.append(hlmCookMenu(catalog,agenda,target));
   if(window.hlmTeam){
    const team=hlmCookMenu(catalog,agenda,target,true);
    team.id='cook-two';team.style.background='#203d32';
    team.textContent=t('Zu zweit kochen','Cook together','Gătim împreună')+' · 2';
    out.append(team)
   }
  }
  let last='';
  const lines=[];
  for(const p of agenda){
   if(last!==day(p.start)){last=day(p.start);out.append(n('h3',last));lines.push(last)}
   const row=n('div'),body=n('div'),start=n('strong',clock(p.start)),timer=n('button','▷ '+duration(p.min).trim());
   row.className='phase '+p.resource;
   const name=p.job.title+' · '+p.name;
   const until=(dateKey(new Date(p.start))!==dateKey(new Date(p.end))?day(p.end)+' ':'')+clock(p.end);
   body.append(n('b',p.job.title+' × '+p.job.count),n('small',p.name+' · '+t('bis ','until ','până la ')+until));
   lines.push(clock(p.start)+' – '+until+' '+name);
   timer.setAttribute('aria-label',t('Timer starten','Start timer','Pornește cronometrul')+' · '+name+' · '+duration(p.min));
   timer.onclick=()=>{
    const id=p.job.slug+'-'+p.start;
    if(timers[id]){document.getElementById('running-timers').scrollIntoView();return}
    timers[id]={name,end:Date.now()+p.min*minute};save(timerKey,timers);showTimers();document.getElementById('running-timers').scrollIntoView({block:'center'})
   };
   row.append(start,body,timer);out.append(row)
  }
  const finish=day(target)+' · '+clock(+target)+' · '+t('Servieren','Serve','Servire');
  out.append(n('h3',finish));
  if(!agenda.length)return;
  const copy=n('button',t('Zeitplan kopieren','Copy schedule','Copiază planul'));
  copy.onclick=async()=>{const text=[...warnings,...lines,finish].join('\n');try{await navigator.clipboard.writeText(text);copy.textContent=t('Kopiert','Copied','Copiat')}catch{const area=n('textarea');area.value=text;out.append(area);area.select()}};
  out.append(copy)
 }
 date.onchange=time.onchange=heat.onchange=draw;draw();
 return card
};
})();
