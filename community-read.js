(()=>{const base='https://deetcscjutufirrstphv.supabase.co/rest/v1/',key='sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM';async function api(path,body){const res=await fetch(base+path,{method:body?'POST':'GET',headers:{apikey:key,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});if(!res.ok)throw Error('HTTP '+res.status);return res.json()}function avatar96(a,url){const fallback='/rebstock.svg';if(typeof url!=='string'||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(url))url=fallback;const img=document.createElement('img');img.alt='';img.onerror=()=>{img.onerror=null;img.src=fallback};img.src=url;img.style.cssText='display:inline-block;width:42px;height:42px;border-radius:50%;border:1px solid #d8bc7c;object-fit:cover;vertical-align:middle;margin:0 10px 0 0';a.append(img)}async function run(){const section=document.querySelector('#guestbook,.local-feedback');if(!section)return;const root=document.createElement('div');root.setAttribute('aria-live','polite');(section.querySelector(':scope > details')||section).append(root);let id=null;try{if(section.id!=='guestbook'){const slug=location.pathname.split('/').pop().replace(/\.html$/,'');const rows=await api('recipes?select=id&active=eq.true&slug=eq.'+encodeURIComponent(slug));if(rows.length!==1)throw Error('Recipe not found');id=rows[0].id}const rows=await api('rpc/guestbook96',{p_recipe_id:id}).catch(()=>api('rpc/get_guestbook_entries',{p_recipe_id:id}));for(const row of rows){const a=document.createElement('article');a.style.cssText='border-top:1px solid currentColor;padding:12px 0;overflow-wrap:anywhere';const name=document.createElement('strong');const detached=row.display_name==='Anonymer Masa-Gast';name.textContent=detached?({de:'Anonymer Masa-Gast',en:'Anonymous Masa guest',ro:'Oaspete Masa anonim'}[document.documentElement.lang.split('-')[0]]||'Anonymous Masa guest'):row.display_name||'—';const msg=document.createElement('p');msg.style.whiteSpace='pre-wrap';msg.textContent=row.message;avatar96(a,detached?null:row.avatar96);a.append(name,msg);if(row.admin_reply){const reply=document.createElement('blockquote');reply.style.whiteSpace='pre-wrap';reply.textContent='Matthias: '+row.admin_reply;a.append(reply)}root.append(a)}}catch(e){const p=document.createElement('p');let lang='en';try{lang=localStorage.getItem('dm-language')||'en'}catch{}p.textContent=({de:'Beiträge derzeit nicht verfügbar.',ro:'Mesajele nu sunt disponibile momentan.',en:'Entries currently unavailable.'})[lang]||'Entries currently unavailable.';root.append(p)}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()})();
if((document.querySelector('.local-feedback,#guestbook')&&(()=>{try{return !!localStorage.getItem('masa-session89')}catch{return false}})())||document.getElementById('results')||new URLSearchParams(location.search).has('community-test')){const s=document.createElement('script');s.src=new URL('community-write.js?v=96',document.currentScript.src).href;document.head.append(s)}

(()=>{function collapse(){for(const section of document.querySelectorAll('#guestbook,.local-feedback,.suggest-preview')){if(section.querySelector(':scope > details'))continue;const heading=section.querySelector('h2,h3');if(!heading)continue;const d=document.createElement('details'),s=document.createElement('summary');s.style.cssText='cursor:pointer;font-weight:600;padding:12px 0';s.append(heading);heading.style.display='inline';d.append(s);while(section.firstChild)d.append(section.firstChild);section.append(d)}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',collapse);else collapse()})();
(async()=>{const section=document.querySelector('.coming-next');if(!section)return;try{const res=await fetch('https://deetcscjutufirrstphv.supabase.co/rest/v1/recipes?select=slug,title&active=eq.true&cooking_next=eq.true',{headers:{apikey:'sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM'}});if(!res.ok)return;const [r]=await res.json();if(!r||!/^[a-z0-9-]+$/.test(r.slug))return;const box=document.createElement('section');box.className='about-cook';const img=document.createElement('img');img.src='./recipe-placeholder.webp';img.alt='';const div=document.createElement('div');const h=document.createElement('h2');let lang='en';try{lang=localStorage.getItem('dm-language')||'en'}catch{}h.textContent=({en:'I am cooking next',de:'Das koche ich als Nächstes',ro:'Ce gătesc în continuare'})[lang]||'I am cooking next';const a=document.createElement('a');a.href='./recipes/'+r.slug+'.html';a.textContent=r.title;div.append(h,a);box.append(img,div);section.before(box)}catch{}})();
(()=>{const img=document.querySelector('main > img[src*="-illustration.webp"]');if(!img)return;const title=img.nextElementSibling,desc=title?.nextElementSibling;if(title?.tagName!=='H2'||desc?.tagName!=='P')return;const wrap=document.createElement('section');wrap.style.cssText='display:flex;align-items:center;gap:24px;flex-wrap:wrap;margin:0 0 24px';img.before(wrap);img.style.cssText='display:block;width:240px;max-width:100%;height:auto;border-radius:6px;margin:0';const info=document.createElement('div');info.style.flex='1 1 200px';wrap.append(img,info);info.append(title,desc)})();
(()=>{
function nav(){
 if(document.getElementById('dm-nav'))return;
 const base=location.hostname==='sammy-md-dev.github.io'?'/discovering-moldova/':'/';
 const bar=document.createElement('nav'),brand=document.createElement('strong'),menu=document.createElement('div'),toggle=document.createElement('button');
 bar.id='dm-nav';brand.textContent='Hai la masă!';menu.id='dm-destinations';
 toggle.type='button';toggle.setAttribute('aria-controls',menu.id);toggle.textContent='☰';
 const links=[['index.html','Home','Startseite','Acasă','⌂'],['recipes/index.html','Recipes','Rezepte','Rețete','▤'],['menu/index.html','Menu planner','Menüplaner','Planificator','▤'],['community/index.html','Community','Community','Comunitate','♡'],['taste/index.html','Taste Moldova','Moldau genießen','Gustă Moldova','◇'],['wine/index.html','Wines','Weine','Vinuri',''],['about/index.html','Meet me','Über mich','Despre mine','◎'],['ingredients/index.html','Ingredients','Warenkunde','Ingrediente','▤'],['admin/','Admincenter','Admincenter','Administrare',''],['shopping/index.html','Shopping list','Einkaufsliste','Lista de cumpărături',''],['masa-mea/index.html','Masa mea','Masa mea','Masa mea','']];const anchors=links.map(x=>{const a=document.createElement('a');a.href=base+x[0];a.style.cssText='color:#e5a5c9;text-decoration:none;font-size:clamp(12px,2vw,16px);white-space:nowrap;padding:5px';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','19');svg.setAttribute('height','19');svg.setAttribute('fill','none');svg.setAttribute('stroke','#b8a47a');svg.setAttribute('stroke-width','1.6');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',['M3 11 12 3 21 11 M5 10V21H10V15H14V21H19V10','M3 4H10L12 6 14 4H21V19H14L12 21 10 19H3Z M12 6V21','M12 21 4 13C-2 5 8 1 12 8 16 1 26 5 20 13Z','M7 3H17L18 9Q18 15 12 15Q6 15 6 9Z M12 15V21 M8 21H16 M7 9H17','M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12 M4 21V19Q4 14 12 14Q20 14 20 19V21'][(links.indexOf(x)>2?links.indexOf(x)-1:links.indexOf(x)===2?1:links.indexOf(x))]||'M4 3H20V21H4Z M8 7H16 M8 11H16 M8 15H16');if(x[0]==='shopping/index.html')path.setAttribute('d','M2 9H22 M3 9L5 20H19L21 9 M6 9L10 3 M18 9L14 3 M9 13V16 M15 13V16');if(x[0]==='menu/index.html')path.setAttribute('d','M4 5H20V21H4Z M8 3V7 M16 3V7 M4 10H20 M8 14H11 M14 14H16 M8 17H11');if(x[0]==='wine/index.html')path.setAttribute('d','M12 9Q13 4 18 2M12 7Q5 9 4 2Q11 1 12 7M14 6Q21 3 21 9Q16 10 14 6M5 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M15 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M7.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M12.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 20a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0');if(x[0]==='about/index.html')path.setAttribute('d','M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12 M4 21V19Q4 14 12 14Q20 14 20 19V21');if(x[0]==='masa-mea/index.html')path.setAttribute('d','M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12 M4 21V19Q4 14 12 14Q20 14 20 19V21');if(x[0]==='admin/'){path.setAttribute('d','M7 10V7a5 5 0 0 1 10 0v3 M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z M12 14l1.5 1.5L12 17l-1.5-1.5Z M12 17v1.5');a.className='dm-admin-link';a.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-width:36px;min-height:36px;border:1px solid #59634e;border-radius:4px;background:#242b31';svg.setAttribute('width','22');svg.setAttribute('height','22')}svg.append(path);const label=document.createElement('span');a.style.display='inline-flex';a.style.alignItems='center';a.style.gap='5px';a.append(svg,label);return a});
 menu.append(...[0,1,7,2,9,4,5,3,6,10].map(i=>anchors[i]));
 bar.append(toggle,brand,menu);
 const languageButtons=[...document.querySelectorAll('header [data-lang]')];const picker=document.createElement('div');picker.className='dm-flags';for(const b of languageButtons){const code=b.dataset.lang;b.textContent=({de:'🇦🇹',en:'🇬🇧',ro:'🇲🇩'})[code]||code;b.setAttribute('aria-label',({de:'Deutsch',en:'English',ro:'Română'})[code]||code);b.title=b.getAttribute('aria-label');picker.append(b)}bar.append(picker);picker.append(anchors[8]);
 const style=document.createElement('style');
 style.textContent=`
 html{scroll-padding-top:82px}
 #dm-nav{position:sticky;top:0;z-index:1000;box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex-wrap:nowrap;gap:clamp(8px,1.3vw,24px);padding:8px clamp(8px,1.2vw,20px);background:#171c22;color:#f4eee5;border-bottom:2px solid #87934e;font:16px/1.3 system-ui;white-space:nowrap}
 #dm-nav strong{color:#b8a47a;font-size:17px}
 #dm-destinations,.dm-flags{display:flex;align-items:center;flex:none;gap:clamp(3px,.5vw,10px)}
 #dm-nav a{min-height:40px;box-sizing:border-box;font-size:clamp(14px,1.12vw,16px)!important}
 #dm-destinations a:nth-child(2),#dm-destinations a:nth-child(6),#dm-destinations a:nth-child(8){border-left:1px solid #49534b;padding-left:clamp(9px,1vw,18px)!important}
 #dm-destinations a:hover,#dm-destinations a:focus-visible{background:#203d32}
 #dm-nav .dm-flags{gap:4px}
 #dm-nav button,#dm-nav .dm-admin-link{display:grid;place-items:center;box-sizing:border-box;margin:0;padding:0;width:40px;height:40px;min-width:0;line-height:1;font-size:19px;cursor:pointer;background:#242b31;color:#f4eee5;border:1px solid #59634e;border-radius:4px}
 #dm-nav button[aria-pressed=true]{border-color:#e5a5c9;background:#702044}
 #dm-nav>button{display:none;color:#d5bc83}
 #dm-nav.compact{justify-content:flex-start}
 #dm-nav.compact>button{display:grid}
 #dm-nav.compact .dm-flags{margin-left:auto}
 #dm-nav.compact #dm-destinations{display:none;position:absolute;top:100%;left:0;right:0;max-width:380px;background:#171c22;max-height:calc(100dvh - 72px);overflow:auto;padding:8px 14px;box-shadow:0 12px 24px #0006}
 #dm-nav.compact.open #dm-destinations{display:grid;gap:0}
 #dm-nav.compact #dm-destinations a{border-left:none;padding:10px!important;min-height:46px;font-size:16px!important;gap:10px!important}
 #dm-nav.compact #dm-destinations a:is(:nth-child(2),:nth-child(6),:nth-child(8)){border-top:1px solid #49534b}
 @media(max-width:370px){#dm-nav strong{font-size:14px}#dm-nav button,#dm-nav .dm-admin-link{width:35px}}
 @media(max-width:300px){#dm-nav strong{display:none}}
 header#top,body>header{padding:clamp(20px,4vw,38px) 16px!important} body>header h1{margin:12px 0!important;font-size:clamp(2rem,5vw,3.4rem)!important} body>header p{margin:8px 0!important} header #languages:empty{display:none!important} `;
 document.head.append(style);document.body.prepend(bar);
 function open(show){bar.classList.toggle('open',show);toggle.setAttribute('aria-expanded',String(show));toggle.textContent=show?'×':'☰'}
 function fit(){
  const wasOpen=bar.classList.contains('open');
  bar.classList.remove('compact');
  const compact=bar.scrollWidth>bar.clientWidth;
  bar.classList.toggle('compact',compact);open(compact&&wasOpen)
 }
 toggle.onclick=()=>open(!bar.classList.contains('open'));
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))open(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){open(false);toggle.focus()}});
 bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))open(false)});
 function update(){
  let l='en';try{l=localStorage.getItem('dm-language')||'en'}catch{}
  const name=({de:'Menü',ro:'Meniu'})[l]||'Menu';
  toggle.setAttribute('aria-label',name);bar.setAttribute('aria-label',name);
  anchors.forEach((a,i)=>{const label=links[i][({en:1,de:2,ro:3})[l]||1];if(i===8){a.querySelector('span').hidden=true;a.title=label;a.setAttribute('aria-label',label)}else a.querySelector('span').textContent=label});
  fit()
 }
 const counter=document.createElement('b');
 counter.style.cssText='border-radius:18px;background:#82234c;color:#fff;padding:2px 6px;font:600 13px system-ui';
 anchors[9].append(counter);
 function badge(){let count=0;try{count=JSON.parse(localStorage.getItem('hlm-basket-v1'+(JSON.parse(localStorage.getItem('masa-session89'))?.user?.id?':'+JSON.parse(localStorage.getItem('masa-session89')).user.id:'')))?.items.filter(x=>!x.done).length||0}catch{}
 counter.textContent=String(count);counter.hidden=!count;fit()}
 window.addEventListener('storage',badge);window.addEventListener('pageshow',badge);window.addEventListener('hlm-basket',badge);
 attach110(base,picker,fit);update();badge();window.addEventListener('resize',fit);document.fonts?.ready.then(fit);
 document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setTimeout(update,0)));
}
function attach110(base,picker,fit){
 const labels={
 login118:['Bei Masa mea anmelden','Sign in to Masa mea','Autentifică-te în Masa mea'],
 title:['Benachrichtigungen','Notifications','Notificări'],all:['Alle als gelesen markieren','Mark all as read','Marchează totul ca citit'],settings:['Einstellungen','Settings','Setări'],empty:['Alles erledigt.','All caught up.','Nicio notificare.'],close:['Schließen','Close','Închide'],error:['Keine Verbindung. Erneut versuchen','Unavailable. Try again','Indisponibil. Reîncearcă'],fresh:['Neu','New','Nou'],
 invite:['Dinner-Einladung','Dinner invitation','Invitație la cină'],co:['Als Co-Host eingeladen','Co-host invitation','Invitație de co-gazdă'],reply:['Antworten','Replies','Răspunsuri'],yes:['Zusage','Accepted','Participă'],no:['Absage','Declined','Nu participă'],change:['Dinner geändert','Dinner updated','Cină modificată'],cancel:['Dinner abgesagt','Dinner cancelled','Cină anulată'],shop:['Offene Einkäufe','Shopping tasks','Cumpărături de făcut'],prep:['Kochbeginn','Cooking time','Începutul pregătirii'],soon:['Dinner in weniger als 2 Stunden','Dinner within 2 hours','Cină în următoarele 2 ore'],rate:['Dinner bewerten','Rate dinner','Evaluează cina']};
 const language=()=>localStorage.getItem('dm-language')||'en', t=k=>labels[k][({de:0,en:1,ro:2})[language()]??1];
 function el(tag,txt){const a=document.createElement(tag);if(txt)a.textContent=txt;return a}
 const bell=el('button'),badge=el('span'),box=el('dialog'),style=el('style');
 style.textContent=`
 #dm-nav .bell110{position:relative;color:#dec381}
 .bell110 span:not(:empty){position:absolute;top:-6px;right:-5px;padding:3px 4px;min-width:12px;border-radius:20px;background:#85214b;color:white;font:700 11px/1 system-ui;border:1px solid #deb87b}
 @media(max-width:440px){#dm-nav:has(.bell110) strong{font-size:14px}#dm-nav:has(.bell110) :is(button,.dm-admin-link){width:34px}}
 @media(max-width:355px){#dm-nav:has(.bell110) strong{display:none}}
 #alerts110{margin:auto;padding:18px;width:min(440px,92vw);box-sizing:border-box;max-height:85dvh;overflow:auto;background:#182226;color:#f8f2e7;border:1px solid #bcaa76;border-radius:16px;font:16px/1.45 system-ui}
 #alerts110::backdrop{background:#080b10b3}
 #alerts110 div,#alerts110 label{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px}
 #alerts110 strong,#alerts110 summary{color:#e4c888;cursor:pointer}
 #alerts110 button{font:inherit;margin:4px 0;padding:8px 12px;color:inherit;background:#203e34;border:1px solid #bca673;border-radius:8px}
 #alerts110 a{display:block;color:#f8f2e7;padding:12px 10px;border-bottom:1px solid #465350;overflow-wrap:anywhere;text-decoration:none}
 #alerts110 a.new110{border-left:3px solid #d783a7;background:#243238}
 #alerts110 small{display:block;color:#cfdbd6}#alerts110 details{margin:14px 0 0;padding:8px;background:#1f3031}#alerts110 input{width:20px;height:20px;accent-color:#86254e}`;
 document.head.append(style);
 bell.className='bell110';bell.type='button';bell.setAttribute('aria-haspopup','dialog');
 bell.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10a7 7 0 0114 0c0 4 2 6 2 7H3c0-1 2-3 2-7M10 20q2 3 4 0M12 1v2"/></svg>';
 bell.append(badge);box.id='alerts110';document.body.append(box);
 let data,user=null,busy=0,failed=false,rows=[];
 const session=()=>{try{return JSON.parse(localStorage.getItem('masa-session89'))}catch{return null}};
 const member=s=>s?.access_token&&!s?.user?.is_anonymous&&s?.user?.id||'';
 const account=base+'masa-mea/index.html#account89';
 picker.prepend(bell);
 function update(){
  rows=[];const now=Date.now();
  for(const x of data?.items||[]){
   const group=({yes:'reply',no:'reply',cancel:'change'})[x.type]||x.type;
   if(data.muted.includes(group))continue;
   let key=x.type;
   if(key==='prep'){
    const date=Date.parse(x.date),start=Number(localStorage.getItem('prep110:'+user+':'+x.event+':'+date));
    if(now>=date||now<(start||date-7200000))continue;
    if(!start)key='soon'
   }
   rows.push({...x,key,unread:!data.seen[x.id]})
  }
  rows.sort((a,b)=>Number(b.unread)-Number(a.unread));
  const count=rows.filter(x=>x.unread).length;
  badge.textContent=count?String(count):'';
  bell.setAttribute('aria-label',t('title')+' · '+(user?count:t('login118')));box.setAttribute('aria-label',t('title'))
 }
 const pushText={
 enable:['Push auf diesem Gerät aktivieren','Enable push on this device','Activează notificările push pe acest dispozitiv'],
 disable:['Push auf diesem Gerät ausschalten','Disable push on this device','Dezactivează notificările push pe acest dispozitiv'],
 note:['Kategorien gelten für alle Geräte. Nach dem Einschalten kommt eine Testmeldung.','Categories apply to all devices. A test notification follows activation.','Categoriile se aplică pe toate dispozitivele. După activare primești o notificare de test.'],
 install:['Am iPhone oder iPad über Teilen zum Home-Bildschirm hinzufügen und von dort öffnen.','On iPhone or iPad, use Share to add this app to your Home Screen, then open it there.','Pe iPhone sau iPad, adaugă aplicația pe ecranul principal din meniul de partajare și deschide-o de acolo.'],
 unsupported:['Dieser Browser unterstützt kein Web Push.','This browser does not support web push.','Acest browser nu acceptă notificări push.'],
 denied:['Mitteilungen in den Geräteeinstellungen erlauben.','Allow notifications in device settings.','Permite notificările în setările dispozitivului.'],
 setup:['Push wird eingerichtet. Bitte später erneut öffnen.','Push setup in progress. Try again later.','Notificările push sunt în curs de configurare. Revino mai târziu.'],
 restart:['Bitte alle App-Fenster schließen und die App erneut öffnen.','Close all app windows and reopen the app.','Închide toate ferestrele aplicației și redeschide-o.'],
 ready:['Push ist aktiv. Die gewählten Kategorien gelten auf allen Geräten.','Push is on. Selected categories apply to all devices.','Notificările push sunt active. Categoriile selectate se aplică pe toate dispozitivele.']
 };
 Object.assign(labels,pushText);
 const pushKey='hlm-push112';
 const savedPush=()=>JSON.parse(localStorage.getItem(pushKey)||'null');
 async function callPush(action,payload,uid,topics=false){
  const s=session();if(!uid||uid!==s?.user?.id)throw Error();
  const r=await fetch('https://deetcscjutufirrstphv.supabase.co/rest/v1/rpc/'+(topics?'interests114':'push112'),{method:'POST',cache:'no-store',signal:AbortSignal.timeout(7000),headers:{apikey:'sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM',Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:JSON.stringify(topics?payload:{action,payload})});
  if(!r.ok||uid!==session()?.user?.id)throw Error();
  return r.json()
 }
 async function dropPush(uid){
  const saved=savedPush();
  if(!saved||saved.uid!==uid)return;
  const reg=await navigator.serviceWorker.getRegistration('/');
  const sub=await reg?.pushManager?.getSubscription();
  if(sub)await sub.unsubscribe();
  localStorage.removeItem(pushKey);
  await callPush('off',{device:saved.device},uid)
 }
 window.offPush112=dropPush;
 async function interests(panel){
  const uid=user;
  const tr=(de,en,ro)=>({de,en,ro})[language()]||en;
  const topics={recipes:tr('Neue Rezepte','New recipes','Rețete noi'),wine:tr('Weine und Weingüter','Wines and wineries','Vinuri și crame'),places:tr('Orte und Empfehlungen','Places and tips','Locuri și recomandări'),events:tr('Veranstaltungen','Events','Evenimente'),community:tr('Community und Abstimmungen','Community and polls','Comunitate și voturi'),app:tr('App-Neuigkeiten','App news','Noutăți despre aplicație')};
  const info=el('small',tr('Freiwillig für alle Geräte mit Push. Titel und Text können am Sperrbildschirm erscheinen.','Optional for all push devices. Titles and messages may appear on the lock screen.','Opțional pe toate dispozitivele cu push. Titlul și mesajul pot apărea pe ecranul blocat.'));
  const call=selected=>callPush('',{selected},uid,true);
  try{
   const selected=await call(null);
   if(!Array.isArray(selected)||user!==uid)return;
   panel.append(el('strong',tr('Meine Themen','My interests','Subiectele mele')),info);
   const fields=[];
   for(const [key,name] of Object.entries(topics)){
    const label=el('label',name),c=el('input');c.type='checkbox';c.value=key;c.checked=selected.includes(key);
    fields.push(c);label.append(c);panel.append(label);
    c.onchange=async()=>{
     fields.forEach(x=>x.disabled=true);
     try{const saved=await call(fields.filter(x=>x.checked).map(x=>x.value));fields.forEach(x=>x.checked=saved.includes(x.value))}
     catch{c.checked=!c.checked;info.textContent=t('error')}
     finally{fields.forEach(x=>x.disabled=false)}
    }
   }
  }catch{panel.append(el('small',tr('Themen derzeit nicht verfügbar.','Interests currently unavailable.','Subiectele nu sunt disponibile momentan.')))}
 }
 async function renderPush(panel){
  const uid=user;
  const info=el('small','…'),btn=el('button');btn.type='button';btn.hidden=true;
  panel.replaceChildren(el('strong','Push'),info,btn);
  const say=k=>{info.textContent=t(k)};
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(apple&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)return say('install');
  if(!navigator.serviceWorker||!window.PushManager||!window.Notification)return say('unsupported');
  try{
   const reg=await navigator.serviceWorker.getRegistration('/');
   if(!reg?.active||!reg.pushManager)return say('restart');
   const sub=await reg.pushManager.getSubscription();
   const {key,device}=await callPush('status',{sub:sub?.toJSON()},uid);
   if(!panel.isConnected||uid!==user)return;
   if(device)localStorage.setItem(pushKey,JSON.stringify({uid,device}));
   if(!device&&!key)return say('setup');
   if(!device&&Notification.permission==='denied')return say('denied');
   say(device?'ready':'note');
   btn.textContent=t(device?'disable':'enable');btn.hidden=false;
   btn.onclick=async()=>{
    btn.disabled=true;
    try{
     if(device)await dropPush(uid);
     else{
      const permission=await Notification.requestPermission();
      if(permission!=='granted'){btn.disabled=false;return say('denied')}
      if(uid!==session()?.user?.id)throw Error();
      if(sub)await sub.unsubscribe();
      const raw=atob(key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(key.length/4)*4,'='));
      const current=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,c=>c.charCodeAt(0))});
      try{
       const resp=await callPush('on',{sub:current.toJSON(),key,lang:language()},uid);
       localStorage.setItem(pushKey,JSON.stringify({uid,device:resp.device}))
      }catch(e){await current.unsubscribe();throw e}
     }
     await renderPush(panel)
    }catch{say('error');btn.disabled=false}
   }
  }catch{say('error');btn.hidden=false;btn.textContent='↻';btn.onclick=()=>renderPush(panel)}
 }
 function draw(){
  const expanded=box.querySelector('details')?.open,focus=document.activeElement?.dataset?.pref;
  const top=el('div'),close=el('button','×');close.setAttribute('aria-label',t('close'));close.onclick=()=>box.close();top.append(el('strong',t('title')),close);box.replaceChildren(top);
  if(failed){const retry=el('button',t('error'));retry.onclick=()=>sync('list');box.append(retry)}
  if(!data){if(!failed)box.append(el('p','…'));return}
  if(!rows.length)box.append(el('p',t('empty')));
  const ids=rows.filter(x=>x.unread).map(x=>x.id);
  if(ids.length){const all=el('button',t('all'));all.onclick=()=>sync('read',{ids});box.append(all)}
  for(const x of rows){
   const a=el('a'),id=encodeURIComponent(x.event);
   a.href=base+(x.type==='shop'?'shopping/index.html?dinner='+id+'&mine=1':'menu/dinner.html?'+(['yes','no','prep'].includes(x.type)?'event='+id:['rate','cancel'].includes(x.type)?'view=past':'view=received'));
   if(x.unread)a.className='new110';
   a.append(el('strong',(x.unread?t('fresh')+' · ':'')+t(x.key)+(x.detail?' · '+x.detail:'')),el('small',x.host+' · '+new Date(x.date).toLocaleString(language(),{dateStyle:'medium',timeStyle:'short'})));
   a.onclick=e=>{if(x.unread&&!e.metaKey&&!e.ctrlKey){e.preventDefault();const url=a.href,owner=user;sync('read',{ids:[x.id]}).finally(()=>{if(owner===session()?.user?.id)location.assign(url)})}};box.append(a)
  }
  const settings=el('details');settings.open=!!expanded;settings.append(el('summary',t('settings')));
  for(const k of ['invite','reply','change','co','shop','prep','rate']){
   const label=el('label',t(k)),c=el('input');c.type='checkbox';c.dataset.pref=k;c.checked=!data.muted.includes(k);
   c.onchange=()=>sync('prefs',{muted:[...settings.querySelectorAll('input:not(:checked)')].map(i=>i.dataset.pref)});
   label.append(c);settings.append(label)
  }
  const panel=el('section');panel.style.cssText='display:grid;gap:6px;padding:12px 0;border-top:1px solid #53675c';
  const topicPanel=el('section');settings.append(panel,topicPanel);
  for(const [id,de,en,ro] of [['settings115','Ruhezeiten & Erinnerungen','Quiet hours & reminders','Ore de liniște și mementouri'],['archive115','Nachrichtenarchiv','Message archive','Arhiva de mesaje']]){
   const link=el('a',({de,en,ro})[language()]||en);link.href='/masa-mea/index.html#'+id;link.style.display='block';link.style.padding='10px';settings.append(link)
  }box.append(settings);
  const initPush=()=>{if(settings.open&&!panel.childNodes.length){renderPush(panel);interests(topicPanel)}};
  settings.ontoggle=initPush;initPush();if(focus)settings.querySelector('[data-pref="'+focus+'"]')?.focus()
 }
 async function sync(action='list',payload={}){
  const s=session(),uid=s?.user?.id||'';
  if(member(s)!==user||(!uid&&localStorage.getItem(pushKey))){
   try{const saved=savedPush();if(saved&&saved.uid!==uid){
    localStorage.removeItem(pushKey);
    navigator.serviceWorker?.getRegistration('/').then(reg=>reg?.pushManager?.getSubscription()).then(sub=>sub?.unsubscribe()).catch(()=>{})
   }}catch{}
   user=member(s);data=null;failed=false;busy++;box.close();box.replaceChildren();
   if(user)bell.setAttribute('aria-haspopup','dialog');else bell.removeAttribute('aria-haspopup');
   update();fit()}
  if(!user){
   if(location.hash==='#alerts112')location.replace(account);
   return
  }
  const seq=++busy;
  if(action!=='list')box.querySelectorAll('input,button:not([aria-label])').forEach(n=>n.disabled=true);
  try{
   const r=await fetch('https://deetcscjutufirrstphv.supabase.co/rest/v1/rpc/notifications110',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(9000),headers:{apikey:'sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM',Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:JSON.stringify({action,payload})});
   const result=await r.json();if(!r.ok||!Array.isArray(result?.items))throw Error();
   if(seq!==busy||uid!==session()?.user?.id)return;data=result;failed=false
  }catch{if(seq!==busy)return;failed=true;if(uid!==session()?.user?.id)return}
  update();
  if(location.hash==='#alerts112'&&bell.isConnected){
   history.replaceState(null,'',location.pathname+location.search);
   if(!box.open)box.showModal()
  }
  if(box.open)draw()
 }
 bell.onclick=()=>{
  const current=member(session());
  if(current!==user)sync();
  if(!current){location.href=account;return}
  update();draw();box.showModal();sync()};
 window.addEventListener('masa88',()=>{if(member(session())!==user)sync()});
 window.addEventListener('storage',e=>{if(!e.key||e.key==='masa-session89')sync()});
 picker.addEventListener('click',e=>{if(e.target.closest('[data-lang]'))setTimeout(update,100)});
 const poll=()=>{if(!document.hidden&&!box.open)sync()};
 window.addEventListener('hashchange',()=>{if(location.hash==='#alerts112')sync()});window.addEventListener('pageshow',poll);document.addEventListener('visibilitychange',poll);setInterval(poll,60000);sync()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',nav);else nav()})();
;(()=>{function init(){const footer=document.querySelector('footer');if(!footer||document.getElementById('dm-legal-link'))return;const p=document.createElement('p');p.id='dm-legal-link';const a=document.createElement('a');a.href=new URL('legal/index.html',new URL((location.hostname==='sammy-md-dev.github.io'?'/discovering-moldova/':'/'),location.origin)).href;const guide=document.createElement('a');guide.href=new URL('../features/index.html',a.href).href;
p.append(guide,document.createTextNode(' · '));
const refresh=()=>{guide.textContent=({de:'Funktionsübersicht',en:'Features',ro:'Funcționalități'})[localStorage.getItem('dm-language')]||'Features';a.textContent=({de:'Impressum',en:'Legal notice',ro:'Informații legale'})[localStorage.getItem('dm-language')||'en']||'Legal notice'};p.append(a,document.createTextNode(' · '));const ig=document.createElement('a');ig.href='https://www.instagram.com/hias.md/';ig.textContent='Instagram';p.append(ig);footer.append(p);refresh();document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setTimeout(refresh,0)))}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();
;(()=>{const base=new URL((location.hostname==='sammy-md-dev.github.io'?'/discovering-moldova/':'/'),location.origin);for(const [rel,file] of [['icon','icon-192.png'],['apple-touch-icon','apple-touch-icon.png']]){document.querySelectorAll('link[rel="'+rel+'"],link[rel="shortcut icon"]').forEach(n=>{if(rel==='icon'||n.rel===rel)n.remove()});const n=document.createElement('link');n.rel=rel;n.href=new URL(file,base).href;if(rel==='icon')n.type='image/png';else n.sizes='180x180';document.head.append(n)}})();;(()=>{if(location.hostname!=='hailamasa.md')return;const link=document.createElement('link');link.rel='manifest';link.href='/manifest.webmanifest';document.head.append(link);for(const [name,content] of [['theme-color','#203d32'],['apple-mobile-web-app-capable','yes'],['apple-mobile-web-app-title','Hai la masă!']]){let m=document.querySelector('meta[name="'+name+'"]');if(!m){m=document.createElement('meta');m.name=name;document.head.append(m)}m.content=content}if('serviceWorker'in navigator&&!/^\/(admin|community)(\/|$)/.test(location.pathname))navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(console.warn)})();
;(()=>{if(location.hostname!=='hailamasa.md'||/^\/(admin|community)(\/|$)/.test(location.pathname))return;const token='b024fc58606d418fb8bdf57d34e42c11';
if(!token||document.querySelector('script[data-cf-beacon]'))return;const s=document.createElement('script');s.type='module';s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon',JSON.stringify({token}));document.head.append(s)})();

;(()=>{if(/^\/(?:discovering-moldova\/)?admin(?:\/|$)/.test(location.pathname))return;if(document.querySelector('link[data-dm-design]'))return;const l=document.createElement('link');l.rel='stylesheet';l.dataset.dmDesign='1';l.href=new URL('design-system.css?v=1',new URL(location.hostname==='sammy-md-dev.github.io'?'/discovering-moldova/':'/',location.origin)).href;document.head.append(l)})();
;(()=>{if(!window.hlmPhoto&&!document.querySelector('script[src$="editor-pages.js"],script[src*="editor-pages.js?"]')&&!location.pathname.startsWith('/admin/')){const js=document.createElement('script');js.src='/editor-pages.js';document.head.append(js)}})();
