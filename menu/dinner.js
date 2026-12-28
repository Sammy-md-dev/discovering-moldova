(()=>{
const base='https://deetcscjutufirrstphv.supabase.co',key='sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM',site='0x4AAAAAAHA08mh6olP-RdfV';let session;try{session=JSON.parse(localStorage.getItem('dm-visitor-session')||'null')}catch{};const lang=()=>{try{return localStorage.getItem('dm-language')||'en'}catch{return'en'}};const tr=(en,de,ro)=>({en,de,ro})[lang()]||en;async function api(path,method='GET',body,auth=false){const res=await fetch(base+path,{method,headers:{apikey:key,'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+session.access_token}:{}),Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)})});if(!res.ok){const e=await res.json().catch(()=>({}));if(e.code==='PGRST202')throw Error(tr('Invitation service awaiting activation','Einladungsdienst wartet auf Freischaltung','Serviciul de invitații așteaptă activarea'));throw Error(e.code==='23505'?tr('Already voted','Bereits abgestimmt','Ai votat deja'):tr('Request failed','Anfrage fehlgeschlagen','Cerere eșuată')+' ('+res.status+')')}return res.status===204||res.status===201?null:res.json()}function store(s){session=s;try{localStorage.setItem('dm-visitor-session',JSON.stringify(s))}catch{}}let authPromise;async function auth(){if(session?.access_token&&session.expires_at>Date.now()/1000+60)return;if(authPromise)return authPromise;authPromise=(async()=>{if(session?.refresh_token){try{store(await api('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token}));return}catch{}}const token=await challenge();store(await api('/auth/v1/signup','POST',{data:{},gotrue_meta_security:{captcha_token:token}}));if(!session?.access_token)throw Error('No visitor session')})();try{await authPromise}finally{authPromise=null}}let script;function challenge(){return new Promise(async(resolve,reject)=>{const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:9999;background:#171c22eF;display:grid;place-content:center;padding:20px';const inner=document.createElement('div');const cancel=document.createElement('button');cancel.textContent=tr('Cancel','Abbrechen','Anulează');box.append(inner,cancel);document.body.append(box);let widget;const finish=(error,token)=>{if(widget!==undefined)window.turnstile?.remove(widget);box.remove();error?reject(error):resolve(token)};cancel.onclick=()=>finish(Error(tr('Cancelled','Abgebrochen','Anulat')));try{if(!window.turnstile){script ||= new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.onload=ok;s.onerror=no;document.head.append(s)});await script}if(!box.isConnected)return;widget=window.turnstile.render(inner,{sitekey:site,callback:t=>finish(null,t),'error-callback':()=>finish(Error('CAPTCHA failed')),'expired-callback':()=>finish(Error('CAPTCHA expired'))})}catch(e){finish(e)}})}
const t=(de,en,ro)=>tr(en,de,ro),$=s=>document.querySelector(s),root=$('#view'),msg=$('#msg');
const node=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const ticket=location.hash.slice(1);let draft=JSON.parse(sessionStorage.getItem('hlm-draft81')||'null');
const locale=()=>({de:'de-AT',en:'en-GB',ro:'ro-RO'})[lang()]||'en-GB';
const format=d=>new Date(d).toLocaleString(locale(),{dateStyle:'full',timeStyle:'short'});
const stamp=d=>new Date(d).toISOString().replace(/[-:]|\.\d+/g,'');
const answer=a=>a==='yes'?t('Zugesagt','Attending','Particip'):a==='no'?t('Abgesagt','Declined','Nu particip'):t('Offen','Pending','Fără răspuns');
const same=t('Nur auf diesem Gerät und in diesem Browser verwalten. Löschen der Browserdaten kann den Zugriff beenden.','Manage in this browser on this device. Clearing site data can remove access.','Administrează din acest browser și dispozitiv. Ștergerea datelor poate elimina accesul.');
let events=[],guest=null,loaded=false;
function button(label,fn,primary=false){
 const b=node('button',label);b.type='button';if(primary)b.className='primary';
 b.onclick=async()=>{b.disabled=true;msg.textContent='';try{await fn()}catch(e){msg.textContent=e.message||String(e)}finally{b.disabled=false}};return b
}
function field(parent,title,value='',kind='text',limit=100){
 const label=node('label'),x=node(kind==='textarea'?'textarea':'input');
 if(kind!=='textarea')x.type=kind;
 if(kind==='checkbox'){x.checked=value;label.append(x,' '+title)}
 else{x.maxLength=limit;x.value=value??'';label.append(title,x)}
 parent.append(label);return x
}
function trim(){const d=node('div');d.className='trim';d.append(node('span','◇ ◆ ◇'));return d}
function card(info){
 const a=node('article');a.className='card';a.append(trim(),node('h1','Ești invitat!'),node('h2',t('Du bist eingeladen!','You’re invited!','Hai la masă!')),node('strong',info.host),node('p',info.message),node('p',format(info.date)+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone),node('p',info.place),trim());
 const ul=node('ul');for(const dish of info.menu)ul.append(node('li',dish));a.append(ul);
 if(info.wine)a.append(node('h2',info.wine));a.append(trim());return a
}
function calendar(info){
 const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,'\\$&');
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hai la masa//Dinner//RO','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@hailamasa.md','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(info.date),'DTEND:'+stamp(+new Date(info.date)+3*3600000),'SUMMARY:Hai la masă! · '+esc(info.host),'LOCATION:'+esc(info.place),'DESCRIPTION:'+esc([info.message,...info.menu,info.wine].filter(Boolean).join('\n')),'END:VEVENT','END:VCALENDAR',''].map(line=>{
  let out='',length=0;for(const c of line){const bytes=new TextEncoder().encode(c).length;if(length+bytes>74){out+='\r\n ';length=1}out+=c;length+=bytes}return out
 }).join('\r\n');
 const a=node('a');a.download='Hai-la-masa.ics';a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function reply(payload){
 guest=await api('/rest/v1/rpc/dinner_reply81','POST',{ticket,payload});show()
}
function guestPage(){
 if(!guest){root.append(node('p',t('Link ungültig oder abgelaufen.','Invalid or expired link.','Link invalid sau expirat.')));return}
 const {info,mine,past}=guest,a=node('article');
 root.append(card(info),button(t('Im Kalender speichern','Add to calendar','Adaugă în calendar'),()=>calendar(info)),a);
 a.append(node('small',t('Persönlicher Link. Wer ihn hat, kann deine Antwort lesen und ändern. Bitte nicht weitergeben.','Anyone with this link can see and edit your reply. Keep it private.','Oricine are linkul poate vedea și modifica răspunsul. Nu îl distribui.')));
 a.append(node('h2',answer(mine.answer)));
 if(!past){
  const name=field(a,t('Dein Name','Your name','Numele tău'),mine.display_name,'text',60);
  const partner=field(a,t('Ich möchte mitkochen','I’d like to help cook','Vreau să gătesc împreună'),mine.partner,'checkbox');
  const dietary=field(a,t('Allergien oder Unverträglichkeiten (freiwillig)','Allergies or intolerances (optional)','Alergii sau intoleranțe (opțional)'),mine.dietary,'textarea',300);
  const consent=field(a,t('Ich erlaube die Speicherung dieser Angabe für die Menüplanung durch den Gastgeber.','I agree to storing this information for the host to plan the menu.','Accept stocarea acestor date pentru planificarea meniului de către gazdă.'),!!mine.dietary,'checkbox');
  async function send(answer){
   if(!name.value.trim()){name.focus();throw Error(t('Bitte Namen eintragen.','Enter your name.','Scrie numele.'))}
   if(answer==='yes'&&dietary.value.trim()&&!consent.checked)throw Error(t('Hinweis entfernen oder Zustimmung auswählen.','Remove the note or give consent.','Șterge nota sau confirmă acordul.'));
   await reply({action:'reply',name:name.value,answer,partner:answer==='yes'&&partner.checked,dietary:answer==='yes'?dietary.value:'',consent:consent.checked});
   msg.textContent=t('Antwort gespeichert','Reply saved','Răspuns salvat')
  }
  a.append(button(t('Zusagen','Accept','Particip'),()=>send('yes'),true),button(t('Absagen','Decline','Nu particip'),()=>send('no')))
 }else if(mine.answer==='yes'){
  const feedback=field(a,t('Wie war der Abend?','How was the evening?','Cum a fost seara?'),mine.feedback,'textarea',600);
  a.append(button(t('Feedback speichern','Save feedback','Salvează impresiile'),async()=>{await reply({action:'feedback',feedback:feedback.value});msg.textContent='✓'},true))
 }
 if(mine.answer)a.append(button(t('Meine Antwort löschen','Delete my reply','Șterge răspunsul'),()=>{if(confirm(t('Antwort löschen?','Delete reply?','Ștergi răspunsul?')))return reply({action:'forget'})}));
 a.append(node('small',t('Link bis 14 Tage nach dem Termin gültig.','Link valid for 14 days after the event.','Link valabil 14 zile după eveniment.')))
}

async function host(action='list',event_id=null,payload={}){
 await auth();events=await api('/rest/v1/rpc/dinner_host81','POST',{action,event_id,payload},true);
 if(action==='create'){draft=null;sessionStorage.removeItem('hlm-draft81')}
 loaded=true;show()
}
function hostPage(){
 const link=node('a',t('← Menüplaner','← Menu planner','← Planificator'));link.href='./index.html';
 root.append(link,node('h1',t('Meine Einladungen','My invitations','Invitațiile mele')),node('small',same));
 if(draft){
  const a=node('article'),preview=node('div');root.append(a,preview);
  a.append(node('h2',format(draft.date)),node('p',draft.menu.join(' · ')));
  const who=field(a,t('Dein Name','Your name','Numele tău'),'','text',80),where=field(a,t('Treffpunkt','Meeting place','Locul întâlnirii')),message=field(a,t('Persönliche Nachricht','Personal note','Mesaj personal'),'','textarea',600),wine=field(a,t('Wein (optional)','Wine (optional)','Vin (opțional)')),slots=field(a,t('Gäste ohne dich','Guests excluding you','Invitați fără tine'),Math.max(1,draft.people-1),'number');
  slots.min=1;slots.max=99;
  function info(){return {...draft,host:who.value.trim(),place:where.value,message:message.value,wine:wine.value,slots:Number(slots.value)}}
  const update=()=>preview.replaceChildren(card(info()));update();a.oninput=update;
  a.append(button(t('Persönliche Links erstellen','Create personal links','Creează linkuri individuale'),()=>{
   if(!info().host)return who.focus();
   if(!slots.value||!slots.reportValidity())return slots.focus();
   if(Date.parse(draft.date)<=Date.now())throw Error(t('Wähle im Planer einen zukünftigen Termin.','Choose a future date in the planner.','Alege o dată viitoare.'));
   return host('create',null,info())
  },true))
 }
 root.append(button(t('Antworten laden','Load replies','Încarcă răspunsurile'),()=>host()));
 if(loaded&&!events.length)root.append(node('p',t('Noch keine Einladungen.','No invitations yet.','Nicio invitație.')));
 for(const {id,info,guests} of events){
  const a=node('article'),yes=guests.filter(g=>g.answer==='yes').length;
  root.append(a);a.append(node('h2',format(info.date)),node('p',info.menu.join(' · ')),node('strong',yes+' / '+guests.length+' · '+answer('yes')),node('small',t('Pro Person einen eigenen Link privat versenden.','Send a separate private link to each person.','Trimite fiecărei persoane un link privat diferit.')));
  for(const g of guests){
   const row=node('div'),url=location.origin+location.pathname+'#'+g.token;row.className='answer';a.append(row);
   row.append(node('strong','#'+g.slot+' '+(g.display_name||'')+' · '+answer(g.answer)),node('p',[g.partner?t('Kocht mit','Cooking along','Gătește împreună'):null,g.dietary,g.feedback].filter(Boolean).join('\n')));
   row.append(button(t('Link kopieren','Copy link','Copiază linkul'),async()=>{try{await navigator.clipboard.writeText(url);msg.textContent='✓ #'+g.slot}catch{prompt('Link',url)}}));
   if(navigator.share)row.append(button(t('Teilen','Share','Distribuie'),()=>navigator.share({title:'Hai la masă!',url}).catch(e=>{if(e.name!=='AbortError')throw e})));
   row.append(button(t('Link erneuern','Renew link','Reînnoiește linkul'),()=>{if(confirm(t('Link sperren und Antwort löschen?','Revoke link and delete reply?','Revoci linkul și ștergi răspunsul?')))return host('renew',id,{slot:g.slot})}))
  }
  a.append(button(t('Menü übernehmen','Use menu','Preia meniul')+' · '+(yes+1)+' '+t('inkl. dir','incl. you','inclusiv tu'),()=>{
   if(!confirm(t('Aktuellen Plan durch dieses Menü ersetzen?','Replace your current menu?','Înlocuiești meniul actual?')))return;
   const {ids,sides,optional,date}=info;sessionStorage.setItem('hlm-apply81',JSON.stringify({ids,sides,optional,date,people:yes+1}));location.href='./index.html?dinner=1'
  },true),button(t('Dinner löschen','Delete dinner','Șterge cina'),()=>{if(confirm(t('Alle Links und Antworten löschen?','Delete all links and replies?','Ștergi toate linkurile și răspunsurile?')))return host('remove',id)}))
 }
}
function show(){document.documentElement.lang=lang();root.replaceChildren();if(ticket)guestPage();else hostPage()}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{localStorage.setItem('dm-language',b.lang);show()};
window.addEventListener('hashchange',()=>location.reload());
if(/^[0-9a-f-]{36}$/i.test(ticket))reply(null).catch(e=>msg.textContent=e.message);else show()
})();