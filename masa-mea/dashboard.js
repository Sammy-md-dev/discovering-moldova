(()=>{
 const {owner,t,all}=hlmFavourites,board=document.getElementById('board109');
 const n=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a};
 const link=(text,path,cls='line109')=>{const a=n('a',text,cls);a.href=path;return a};
 const diary=()=>hlmJournal.access().click();
 const dinner='../menu/dinner.html',shop='../shopping/index.html',planner='../menu/index.html';
 const lang=()=>t('de-AT','en-GB','ro-RO');
 const date=(v,short=false)=>new Date(v).toLocaleString(lang(),short?{dateStyle:'medium'}:{weekday:'short',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
 let uid=owner(),cloud=null,local=null,seq=0,gen=0,loading=false,updated=0;
 function countdown(){
  const time=board.querySelector('time');if(!time)return;
  const min=Math.ceil((Date.parse(time.dateTime)-Date.now())/60000);
  time.textContent=min<=0?t('Jetzt','Now','Acum'):min>=1440?Math.floor(min/1440)+t(' T. ',' d ',' z ')+Math.floor(min/60%24)+' h':(min>=60?Math.floor(min/60)+' h ':'')+min%60+' min'
 }
 function draw(){
  if(uid!==owner())return refresh();
  board.dataset.guest=String(!uid);
 const next=cloud?.dates?.find(x=>Date.parse(x.date)>Date.now());
  const top=n('section',null,'next109'),tag=n('div',t('Mein nächstes Dinner','My next dinner','Următoarea mea cină'),'eyebrow109');
  top.append(tag);
  if(next){
   const time=n('time');time.dateTime=next.date;tag.append(time);
   top.append(n('h2',date(next.date)),n('p',(next.menu||[]).join(' · ')));
   if(next.id){
    top.append(n('small',[next.host,next.co].filter(Boolean).join(' & ')),n('small',next.yes+t(' zugesagt',' attending',' confirmări')+' · '+next.open+t(' offen',' pending',' în așteptare')+' · '+next.no+t(' abgesagt',' declined',' refuzuri')));
    top.append(link(t('Dinner öffnen','Open dinner','Deschide cina'),dinner+'?event='+encodeURIComponent(next.id),'cta109'))
   }else top.append(n('small',t('Zugesagt bei ','Attending · ','Participi · ')+next.host),link(t('Einladung öffnen','Open invitation','Deschide invitația'),dinner+'#'+encodeURIComponent(next.ticket),'cta109'))
  }else{
   top.append(n('h2',!uid?t('Was kochen wir?','What shall we cook?','Ce gătim?'):!cloud?t('Dinner werden geladen …','Loading dinners …','Se încarcă cinele …'):cloud.failed?t('Deine Dinner','Your dinners','Cinele tale'):t('Noch kein Dinner geplant','No dinner planned yet','Nicio cină planificată')));
   top.append(link(t('Menü planen','Plan a menu','Planifică meniul'),planner,'cta109'))
  }
  if(!uid)top.append(link(t('Anmelden','Sign in','Autentificare'),'#account89','cta109'));
  else top.append(link(t('Profil','Profile','Profil'),'#profile91','cta109'));
  const note=n('small',cloud?.failed?t('Einige Daten fehlen. Bitte Verbindung prüfen und erneut abgleichen.','Some data is unavailable. Check your connection and sync again.','Lipsesc unele date. Verifică conexiunea și sincronizează din nou.'):'','notice109');
  const pair=n('div',null,'duo109'),tasks=n('section',null,'tile109'),inv=n('section',null,'tile109');
  tasks.append(n('h2',t('Meine Aufgaben','My tasks','Sarcinile mele')));
  let basket=cloud?.basket;
  try{
   const stored=JSON.parse(localStorage.getItem('hlm-basket-v1'+(uid?':'+uid:'')));
   if(!uid||stored?._sync?.pending)basket=stored?.items?.filter(i=>!i.done).length||0
  }catch{}
  tasks.append(link(t('Private Einkaufsliste','Private shopping list','Lista privată')+(basket!=null?' · '+basket+t(' offen',' left',' de cumpărat'):''),shop));
  for(const x of cloud?.own||[]){
   if(!x.items?.length&&!x.kitchen?.trim())continue;
   const box=n('div');box.append(n('small',date(x.date)+' · '+x.host));
   if(x.items?.length){
    const a=link(t('Mein Einkauf','My items','Ale mele')+' · '+x.items.length,shop+'?dinner='+encodeURIComponent(x.id)+'&mine=1');
    box.append(a,n('small',x.items.slice(0,3).map(i=>[i.shop,i.line].filter(Boolean).join(' · ')).join(' / ')+(x.items.length>3?' …':'')))
   }
   if(x.kitchen?.trim())box.append(link(t('Gemeinsame Küchenaufgaben','Shared kitchen tasks','Sarcini comune')+' · '+x.kitchen.trim().slice(0,150)+(x.kitchen.trim().length>150?' …':''),dinner+'?event='+encodeURIComponent(x.id)));
   tasks.append(box)
  }
  if(tasks.children.length===2)tasks.append(link(t('Menüplaner','Menu planner','Planificator'),planner));
  inv.append(n('h2',t('Meine Einladungen','My invitations','Invitațiile mele')));
  if(!uid)inv.append(link(t('Für Einladungen anmelden','Sign in for invitations','Autentifică-te pentru invitații'),'#account89'));
  for(const x of cloud?.requests||[])inv.append(link(t('Co-Host bei ','Co-host with ','Co-gazdă cu ')+x.host+' · '+date(x.date),dinner+'?view=received'));
  for(const x of cloud?.pending||[])inv.append(link((x.again?t('Erneut antworten','Reply again','Reconfirmă'):t('Antwort offen','Reply needed','Răspunde'))+' · '+x.host+' · '+date(x.date),dinner+'#'+encodeURIComponent(x.ticket)));
  if(uid&&cloud&&!cloud.failed&&!cloud.pending.length&&!cloud.requests.length)inv.append(n('small',t('Keine Antwort ausständig.','No replies needed.','Nu ai invitații în așteptare.')));
  inv.append(link(t('Alle Dinner','All dinners','Toate cinele'),dinner));
  pair.append(tasks,inv);
  const links=n('div',null,'links'),stats=n('div',null,'stats109');
  let fav;try{fav=all().length}catch{}
  links.append(link(t('Favoriten','Favourites','Preferate')+' · '+(fav??'–'),'#favTitle',''),link(t('Meine Menüs','My menus','Meniurile mele')+' · '+(local?.menus??'–'),'#menus103',''));
  for(const [label,value,path] of [[t('Gerichte','Dishes','Preparate'),local?.dishes],[t('Dinner','Dinners','Cine'),local?.dinners],[t('Weine bewertet','Wines rated','Vinuri evaluate'),local?.wines,'#ratings92']]){
   const a=path?link('',path,''):n('button');if(!path)a.onclick=diary;
   a.append(n('strong',value??'–'),label);stats.append(a)
  }
  const recent=n('section',null,'tile109');
  recent.append(n('h2',t('Mein Kochtagebuch','My cooking journal','Jurnalul meu culinar')));
  for(const r of local?.recent||[]){
   const btn=n('button',null,'recent109');btn.onclick=()=>hlmJournal.open109(r.id);
   if(r.photo){const img=n('img');img.alt='';img.src=r.photo;btn.append(img)}
   const name=n('span',r.name);name.append(n('small',date(r.date,true)));btn.append(name,n('b','›'));recent.append(btn)
  }
  if(!local?.recent?.length){const btn=n('button',t('Tagebuch öffnen','Open journal','Deschide jurnalul'));btn.onclick=diary;recent.append(btn)}
  if(local?.error)recent.append(n('small',t('Speicher nicht verfügbar','Storage unavailable','Stocare indisponibilă')));
  const shelf=n('div',null,'duo109'),wine=n('section',null,'tile109');
  wine.append(n('h2',t('Meine Weinwelt','My wine ranking','Vinurile mele')));
  for(const w of local?.ranking||[]){
   const a=link(w.name,'../taste/index.html#entry-'+encodeURIComponent(w.slug));
   const score=n('small');score.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9Q13 4 18 2M12 7Q5 9 4 2Q11 1 12 7M14 6Q21 3 21 9Q16 10 14 6M5 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M15 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M7.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M12.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 20a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0"/></svg>'.repeat(w.score);
   score.append(' '+w.score+'/5');a.append(score);wine.append(a)
  }
  wine.append(link(local?.wines?t('Alle Bewertungen','All ratings','Toate evaluările'):t('Weine entdecken','Explore wines','Descoperă vinuri'),local?.wines?'#ratings92':'../wine/index.html#all'));
  shelf.append(recent,wine);
  board.replaceChildren(top,note,pair,links,n('h2',t('Meine Statistik','My statistics','Statistica mea')),n('small',t('Gerichte und Dinner im Tagebuch · private Weinbewertungen','Dishes and dinners in your journal · private wine ratings','Preparate și cine din jurnal · evaluări private de vin')),stats,shelf);
  countdown()
 }
 async function refresh(force=false){
  if(uid!==owner()){uid=owner();seq++;gen++;cloud=local=null;updated=0;loading=false;board.replaceChildren()}
  const who=uid,id=++seq;draw();
  hlmJournal.overview109(who).then(x=>{if(id===seq&&owner()===who){local=x;draw()}}).catch(()=>{if(id===seq&&owner()===who){local={error:true};draw()}});
  if(!uid||loading||!window.dashboardLoad109||(!force&&Date.now()-updated<45000))return;
  loading=true;const g=++gen;
  try{const x=await dashboardLoad109(who);if(g===gen&&who===owner())cloud=x}
  catch{if(g===gen)cloud={failed:true}}
  finally{if(g===gen){loading=false;updated=Date.now();draw()}}
 }
 for(const evt of ['ready109','masa88','journal91','pageshow','online'])window.addEventListener(evt,()=>refresh(evt==='pageshow'||evt==='online'));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(true)});
 document.getElementById('account89').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')updated=0});
 setInterval(()=>{if(!document.hidden){countdown();if(uid&&Date.now()-updated>=60000)refresh()}},15000);
 refresh()
})();
