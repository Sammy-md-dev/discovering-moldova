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
const cancelled=e=>e.notice?.kind==='cancel';
const cancelTitle=()=>t('Dinner abgesagt','Dinner cancelled','Cină anulată');
const againTitle=()=>t('Bitte erneut zusagen oder absagen','Please RSVP again','Confirmă din nou sau refuză');
function notice102(notice,again=false){
 const box=node('div');box.className='notice102';
 const labels={date:t('Termin','Date and time','Data și ora'),place:t('Treffpunkt','Meeting place','Locul întâlnirii'),wine:t('Wein','Wine','Vin'),menu:t('Menü','Menu','Meniu'),message:t('Nachricht','Message','Mesaj')};
 if(notice?.kind==='cancel'){box.classList.add('stop102');box.append(node('strong',cancelTitle()));return box}
 if(again)box.append(node('strong',againTitle()));
 if(notice?.fields?.length)box.append(node('div',t('Geändert','Updated','Actualizat')+' · '+notice.fields.map(k=>labels[k]).join(' · ')));
 return box
}
function repeat107(data){
 const date=new Date();date.setDate(date.getDate()+1);date.setHours(19,0,0,0);
 sessionStorage.setItem('hlm-apply81',JSON.stringify({ids:data.ids,sides:data.sides||[],optional:!!data.optional,people:Math.min(100,Math.max(1,data.people||1)),date:date.toISOString()}));
 location.href=new URL('../menu/index.html?dinner=1',document.baseURI).href
}
function review107(parent,info,mine){
 if(!Array.isArray(mine.ratings107))return [];
 const group=node('div');group.className='review107';
 group.append(node('h3',t('Wie waren die Gerichte?','How were the dishes?','Cum au fost preparatele?')),node('small',t('Freiwillig · 1 bis 5 Sterne. Die Gastgeber können deine Bewertung sehen.','Optional · 1 to 5 stars. Hosts can see your ratings.','Opțional · 1–5 stele. Gazdele pot vedea evaluările tale.')));
 parent.append(group);
 return info.menu.map((name,i)=>{
  const label=node('label',name),select=node('select');
  select.add(new Option(t('Keine Bewertung','No rating','Fără evaluare'),''));
  for(let j=1;j<=5;j++)select.add(new Option('★'.repeat(j)+' · '+j+'/5',String(j)));
  select.value=String(mine.ratings107[i]||'');label.append(select);group.append(label);return select
 })
}
async function resize107(file){
 const url=URL.createObjectURL(file),img=new Image();
 try{
  img.src=url;await img.decode();
  const c=node('canvas'),s=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight));
  c.width=Math.max(1,Math.round(s*img.naturalWidth));c.height=Math.max(1,Math.round(s*img.naturalHeight));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const photo=c.toDataURL('image/jpeg',.8);
  if(photo.length>2000000||!photo.startsWith('data:image/jpeg;base64,'))throw Error();
  return photo
 }finally{URL.revokeObjectURL(url)}
}
function memory107(a,id,info,people,opened){
 const panel=node('details'),body=node('div'),status=node('p');
 panel.className='memory107';panel.dataset.key='mem-'+id;status.role='status';
 panel.append(node('summary',t('Erinnerungen & Bewertungen','Memories & ratings','Amintiri și evaluări')),body,status);a.append(panel);
 const request=(action,payload={})=>rpc('memory107',{event_id:id,action,payload});
 let loaded=false;
 panel.ontoggle=async()=>{
  if(!panel.open||loaded)return;
  loaded=true;status.textContent=t('Laden …','Loading …','Se încarcă …');
  let x;
  try{x=await request('read')}catch{loaded=false;status.textContent=t('Rückblick nicht verfügbar. Erneut öffnen oder SQL 107 prüfen.','Memories unavailable. Reopen or check SQL 107.','Amintiri indisponibile. Redeschide sau verifică SQL 107.');return}
  if(!panel.isConnected)return;
  status.textContent='';
  const form=node('fieldset');form.style.cssText='padding:0;border:0;min-width:0;margin:0';
  body.append(form);
  form.append(node('h3',t('So hat es den Gästen geschmeckt','Guest ratings','Evaluările invitaților')));
  info.menu.forEach((name,i)=>{
   const r=x.ratings[i],row=node('div');row.className='score107';
   row.append(node('span',name),node('strong',r?.count?'★ '+Number(r.average).toLocaleString(locale())+'/5 · '+r.count+'×':t('Noch offen','Not rated','Fără note')));form.append(row)
  });
  form.append(node('h3',t('Für beide Gastgeber','For both hosts','Pentru ambele gazde')),node('small',t('Foto und Wein sind für beide sichtbar. Jeder kann eine eigene Kopie behalten. Lade nur Fotos mit Zustimmung der Abgebildeten hoch.','Both hosts see the photo and wine and can keep a copy. Ask everyone in the photo first.','Ambele gazde văd fotografia și vinul și pot păstra o copie. Cere acordul persoanelor fotografiate.')));
  const wine=field(form,t('Tatsächlich getrunken','Wine served','Vinul servit'),x.wine||'','text',300);wines96(wine);
  if(info.wine)form.append(button(t('Geplanten Wein übernehmen','Use planned wine','Preia vinul planificat')+' · '+info.wine,()=>{
   wine.readOnly=false;wine.value=info.wine;const pick=wine.parentNode.previousElementSibling?.querySelector('select');if(pick)pick.value='';wine.dispatchEvent(new Event('input',{bubbles:true}))
  }));
  const file=field(form,t('Gemeinsames Dinnerfoto','Dinner photo','Fotografia cinei'),'','file');file.accept='image/*';
  const img=node('img'),remove=button(t('Foto entfernen','Remove photo','Elimină fotografia'),()=>{photo='';file.value='';draw();panel.classList.add('dirty100')});
  img.alt=t('Dinnerfoto','Dinner photo','Fotografia cinei');
  let photo=x.photo||'';
  function draw(){img.hidden=remove.hidden=!photo;if(photo)img.src=photo;else img.removeAttribute('src')}
  form.append(img,remove);draw();
  form.append(node('h3',t('Nur für mich','Private to me','Doar pentru mine')));
  const notes=field(form,t('Meine Erinnerung','My memory','Amintirea mea'),x.notes,'textarea',1500);
  const next=field(form,t('Was mache ich nächstes Mal anders?','What will I change next time?','Ce schimb data viitoare?'),x.next,'textarea',1000);
  form.append(node('small',t('Speichern übernimmt den aktuellen Stand in dein privates Kochtagebuch. Neue Bewertungen kannst du später erneut übernehmen.','Saving copies this snapshot to your private journal. Save again to include later ratings.','Salvarea copiază datele în jurnalul privat. Salvează din nou pentru evaluările ulterioare.')));
  const save=button(t('Rückblick speichern','Save memories','Salvează amintirile'),async()=>{
   form.disabled=true;
   try{
    x=await request('save',{revision:x.revision,journal:x.journal,wine:wine.value,notes:notes.value,next:next.value,...(photo!==(x.photo||'')?{photo}:{})});
    panel.classList.remove('dirty100');status.textContent=t('✓ Im privaten Kochtagebuch gespeichert','✓ Saved in your private journal','✓ Salvat în jurnalul privat')
   }catch(e){status.textContent=e.message}finally{form.disabled=false}
  },true);
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   form.disabled=true;status.textContent='';
   try{photo=await resize107(f);draw()}catch{status.textContent=t('Bild nicht lesbar. Bitte ein kleineres JPEG wählen.','Choose a smaller JPEG.','Alege un JPEG mai mic.')}finally{form.disabled=false;file.value=''}
  };
  panel.oninput=()=>panel.classList.add('dirty100');
  form.append(save)
 };
 if(opened.has(panel.dataset.key))panel.open=true
}

function guestPage(){
 if(!guest){root.append(node('p',t('Link ungültig oder abgelaufen.','Invalid or expired link.','Link invalid sau expirat.')));return}
 const {info,mine,past}=guest,a=node('article');
 if(cancelled(guest)){
  root.append(notice102(guest.notice),node('h2',format(info.date)),node('p',info.host),back());
  if(mine.display_name)root.append(button(t('Meine Antwort löschen','Delete my reply','Șterge răspunsul'),()=>{if(confirm(t('Antwort löschen?','Delete reply?','Ștergi răspunsul?')))return reply({action:'forget'})}));
  return
 }
 if(guest.notice?.fields?.length||mine.again102)root.append(notice102(guest.notice,mine.again102));
 root.append(card(info),button(t('Im Kalender speichern','Add to calendar','Adaugă în calendar'),()=>calendar(info)),a);
 a.append(node('small',t('Persönlicher Link. Wer ihn hat, kann deine Antwort lesen und ändern. Bitte nicht weitergeben.','Anyone with this link can see and edit your reply. Keep it private.','Oricine are linkul poate vedea și modifica răspunsul. Nu îl distribui.')));
 a.append(node('h2',answer(mine.answer)),back());
 if(uid)a.append(button(t('In Masa mea merken','Save to Masa mea','Salvează în Masa mea'),async()=>{await rpc95('save',ticket);msg.textContent='✓ Masa mea'}));
 if(!past){
  const name=field(a,t('Dein Name','Your name','Numele tău'),mine.display_name,'text',60);
  const partner=field(a,t('Ich möchte mitkochen','I’d like to help cook','Vreau să gătesc împreună'),mine.partner,'checkbox');
  const dietary=field(a,t('Allergien oder Unverträglichkeiten (freiwillig)','Allergies or intolerances (optional)','Alergii sau intoleranțe (opțional)'),mine.dietary,'textarea',300);
  const consent=field(a,t('Ich erlaube die Speicherung dieser Angabe für die Menüplanung durch die Gastgeber einschließlich Co-Host.','I agree to storing this information for the host and co-host to plan the menu.','Accept stocarea acestor date pentru planificarea meniului de către gazdă și co-gazdă.'),!!mine.dietary,'checkbox');
  async function send(answer){
   if(!name.value.trim()){name.focus();throw Error(t('Bitte Namen eintragen.','Enter your name.','Scrie numele.'))}
   if(answer==='yes'&&dietary.value.trim()&&!consent.checked)throw Error(t('Hinweis entfernen oder Zustimmung auswählen.','Remove the note or give consent.','Șterge nota sau confirmă acordul.'));
   await reply({action:'reply',notice:guest.notice?.id,name:name.value,answer,partner:answer==='yes'&&partner.checked,dietary:answer==='yes'?dietary.value:'',consent:consent.checked});
   msg.textContent=t('Antwort gespeichert','Reply saved','Răspuns salvat')
  }
  a.append(button(t('Zusagen','Accept','Particip'),()=>send('yes'),true),button(t('Absagen','Decline','Nu particip'),()=>send('no')))
 }else if(mine.answer==='yes'){
  const ratings=review107(a,info,mine);
  const feedback=field(a,t('Wie war der Abend?','How was the evening?','Cum a fost seara?'),mine.feedback,'textarea',600);
  a.append(button(t('Feedback speichern','Save feedback','Salvează impresiile'),async()=>{await reply({action:'feedback',feedback:feedback.value,...(ratings.length?{ratings107:ratings.map(v=>Number(v.value)||null)}:{})});msg.textContent='✓'},true))
 }
 if(mine.answer||mine.again102)a.append(button(t('Meine Antwort löschen','Delete my reply','Șterge răspunsul'),()=>{if(confirm(t('Antwort löschen?','Delete reply?','Ștergi răspunsul?')))return reply({action:'forget'})}));
 a.append(node('small',t('Link bis 14 Tage nach dem Termin gültig.','Link valid for 14 days after the event.','Link valabil 14 zile după eveniment.')))
}
const sessionKey='masa-session89';
function account(){try{return JSON.parse(localStorage.getItem(sessionKey))?.user?.id||''}catch{return ''}}
const uid=account();
let authClient,version=0,mode=['past','received'].find(tab=>tab===new URLSearchParams(location.search).get('view'))||'upcoming',inbox={received:[],sent:[],mail:false},setup=false;
const past=d=>Date.parse(d)<=Date.now();
const texts={
 upcoming:()=>t('Kommend','Upcoming','Urmează'),received:()=>t('Erhalten','Received','Primite'),
 sent:()=>t('Verschickt','Sent','Trimise'),past:()=>t('Archiv','Archive','Arhivă')
};
async function rpc(name,args,visitor=false){
 let access;
 if(visitor||!uid){if(visitor&&(!session?.access_token||(!session.refresh_token&&session.expires_at<=Date.now()/1000+60)))throw Error('Sitzung abgelaufen');await auth();access=session.access_token}
 else{
  if(account()!==uid)throw Error('Masa mea');
  authClient ||= new MasaAuthClient({url:base+'/auth/v1',headers:{apikey:key,Authorization:'Bearer '+key},storageKey:sessionKey,flowType:'pkce',detectSessionInUrl:false});
  const result=await authClient.getSession();
  if(result.data.session?.user.id!==uid)throw Error(t('Bitte erneut anmelden.','Please sign in again.','Autentifică-te din nou.'));
  access=result.data.session.access_token
 }
 const res=await fetch(base+'/rest/v1/rpc/'+name,{method:'POST',cache:'no-store',redirect:'error',headers:{apikey:key,Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify(args)});
 if(account()!==uid)throw Error('Masa mea');
 const data=await res.json();
 if(!res.ok){
  const errors={UNCHANGED:t('Keine Änderungen zum Versenden.','No changes to send.','Nu sunt modificări de trimis.'),STALE:t('Der Plan wurde geändert. Bitte Eingaben sichern und aktualisieren.','Plan changed. Copy your edits and refresh.','Plan modificat. Copiază modificările și actualizează.'),LIMIT:t('Versandlimit erreicht. Bitte später erneut versuchen.','Sending limit reached. Try later.','Limită atinsă. Încearcă mai târziu.'),RENEW:t('Für eine andere Person bitte einen neuen Link erstellen.','Renew the link for another person.','Reînnoiește linkul pentru alt invitat.'),MAIL_SETUP:'Resend · Supabase Vault',MAIL_PERMISSIONS:'Supabase · Vault / pg_net',INVALID_EMAIL:t('E-Mail prüfen','Check email','Verifică adresa')};
  throw Error(errors[data.message]||t('Anfrage fehlgeschlagen.','Request failed.','Cererea a eșuat.'))
 }
 return data
}
const rpc95=(action,ticket_id=null,recipient_email=null)=>rpc('dinner_account95',{action,ticket_id,recipient_email});
function back(){
 const a=node('a','← Masa mea');a.href='../masa-mea/index.html';return a
}
async function host(action='list',event_id=null,payload={},auto=false){
 if(auto&&busy)return;
 if(!auto)busy++;
 try{
 const id=++version;
 const list=await rpc('dinner_host81',{action,event_id,payload});
 if(action==='create'){draft=null;sessionStorage.removeItem('hlm-draft81');mode='upcoming'}
 let next={received:[],sent:[],mail:false};let incomplete=false;
 if(uid)try{next=await rpc95('list');next.pending=await teamCall('pending',null).catch(()=>[])}catch{incomplete=true}
 if(id!==version||account()!==uid)return;
 if(auto&&document.querySelector('#panels95 input:focus,#panels95 textarea:focus,#panels95 .dirty100')&&events.every(e=>list.some(v=>v.id===e.id)))return;
 const before=JSON.stringify([events,inbox,setup]);
 events=list;inbox=next;setup=incomplete;loaded=true;
 if(action==='create'||!$('#panels95'))show();
 else if(!auto||before!==JSON.stringify([events,inbox,setup]))panels()
 }finally{if(!auto)busy--}
}
let busy=0;
function mail95(row,g,sent){
 const email=field(row,t('E-Mail des Gastes','Guest email','E-mailul invitatului'),sent?.email||'','email',254);
 email.autocomplete='off';email.required=true;email.readOnly=!!sent;
 const send=button(sent?t('Erneut senden','Resend','Retrimite'):t('Per E-Mail einladen','Invite by email','Invită prin e-mail'),async()=>{
  if(!email.reportValidity())return;
  const dest=email.value.trim();
  if(!confirm(t('Persönlichen Link jetzt senden an ','Send private link now to ','Trimiți linkul personal acum către ')+dest+'?'))return;
  await rpc95('send',g.token,dest);
  msg.textContent=t('Versand angefordert.','Sending requested.','Trimitere solicitată.');
  await host();setTimeout(()=>poll(),4000)
 });
 row.append(send)
}
const teamCall=(action,event_id,payload={})=>rpc('dinner_team100_rpc',{action,event_id,payload});
async function change100(action,id,data){
 const result=await teamCall(action,id,data);
 if(action==='cancel')mode='past';
 if(action==='accept')mode='upcoming';
 if(action==='edit')sessionStorage.removeItem('menu100');
 await host();msg.textContent=t('Gespeichert','Saved','Salvat');
 if(result&&typeof result.queued==='number')msg.textContent+=' · '+result.queued+' '+t('E-Mails angefordert','emails requested','e-mailuri solicitate')+' · '+result.manual+' '+t('manuell informieren','to contact manually','de anunțat manual');
 return result
}
function pending100(mount,r){
 const a=node('article');a.className='request100';a.append(node('small',t('Einladung als Co-Host','Co-host invitation','Invitație de co-gazdă')),node('h2',r.host+' · '+format(r.date)),node('p',t('Dein Name erscheint auf der Einladung. Du kannst Gäste, Menü und Einkauf verwalten.','Your name appears on the invitation. You can manage guests, menu and shopping.','Numele tău apare pe invitație. Poți gestiona invitații, meniul și cumpărăturile.')));
 const name=field(a,t('Dein Name','Your name','Numele tău'),'','text',80),notify=field(a,t('Antworten per E-Mail melden','Email me about replies','Anunță-mă prin e-mail'),true,'checkbox');
 a.append(button(t('Als Co-Host annehmen','Accept as co-host','Acceptă ca gazdă'),()=>name.value.trim()?change100('accept',r.id,{invite:r.invite,name:name.value.trim(),notify:notify.checked}):name.focus(),true),button(t('Ablehnen','Decline','Refuză'),()=>change100('decline',r.id,{invite:r.invite})));mount.append(a)
}
let catalog101;
function recipes101(parent,initial){
 const box=node('div');box.className='recipes101';parent.append(box);
 const caption=node('strong',t('Rezepte','Recipes','Rețete')),list=node('div'),note=node('small'),hint=node('small');
 box.append(caption,list,note,hint);
 let selected=[...(initial.ids||[])],recipes,links,components,patch={},loading=false;
 const sides=initial.sides||[],same=(a,b)=>String(a)===String(b);
 function change(ids){
  selected=ids;
  const dishes=ids.map(id=>recipes.find(r=>same(id,r.id)));
  const kept=sides.map(id=>components.find(c=>same(c.id,id))).filter(c=>c&&links.some(l=>same(c.id,l.component_id)&&ids.some(i=>same(i,l.recipe_id)))&&!dishes.some(r=>r.slug===c.slug));
  patch={ids:[...ids],sides:kept.map(c=>c.id),optional:!!initial.optional,menu:[...dishes.map(r=>r.title),...kept.map(c=>c['name_'+lang()]||c.name_en||c.name_ro||c.name_de)]};
  box.classList.add('dirty100');draw();
  note.textContent=patch.menu.join(' · ');
  hint.textContent=(kept.length<sides.length?t('Nicht passende Beilagen entfallen. ','Unrelated sides removed. ','Garniturile nepotrivite se elimină. '):'')+t('Einkaufsliste und Aufgaben bitte prüfen.','Review shopping list and tasks.','Verifică lista și sarcinile.');
  box.dispatchEvent(new Event('input',{bubbles:true}))
 }
 function draw(){
  list.replaceChildren();
  const options=recipes.filter(r=>!selected.some(id=>same(id,r.id)));
  const add=(id,index)=>{
   const row=node('div'),pick=node('select');row.className='dish101';
   pick.setAttribute('aria-label',index<0?t('Rezept hinzufügen','Add recipe','Adaugă o rețetă'):t('Rezept ändern','Change recipe','Schimbă rețeta')+' '+(index+1));
   if(index<0)pick.add(new Option('＋ '+pick.getAttribute('aria-label'),''));
   for(const r of recipes)if(options.includes(r)||same(r.id,id))pick.add(new Option(r.title,String(r.id)));
   pick.value=index<0?'':String(id);
   pick.onchange=()=>{
    if(!pick.value)return;
    const ids=selected.slice();ids[index<0?ids.length:index]=recipes.find(r=>same(r.id,pick.value)).id;change(ids)
   };
   row.append(pick);
   if(index>=0&&selected.length>1){
    const remove=button('−',()=>change(selected.filter((_,i)=>i!==index)));
    remove.setAttribute('aria-label',t('Entfernen','Remove','Elimină')+' · '+pick.selectedOptions[0].text);row.append(remove)
   }
   list.append(row)
  };
  selected.forEach(add);if(options.length)add(null,-1)
 }
 async function start(){
  if(loading||recipes||parent.tagName==='DETAILS'&&!parent.open)return;
  loading=true;list.textContent=initial.menu.join(' · ');
  try{
   catalog101 ||= Promise.all(['recipes?select=id,slug,title,base_servings&active=eq.true&recipe_published=eq.true&order=title','recipe_ingredients?select=recipe_id','recipe_components?select=*&active=eq.true','recipe_component_links?select=*'].map(q=>api('/rest/v1/'+q)));
   const [all,rows,parts,relations]=await catalog101;
   components=parts;links=relations;
   recipes=all.filter(r=>r.base_servings&&rows.some(x=>same(x.recipe_id,r.id)));
   if(!recipes.length||!selected.length||selected.some(id=>!recipes.some(r=>same(r.id,id))))throw Error();
   const pos=id=>initial.menu.indexOf(recipes.find(r=>same(r.id,id)).title);
   if(selected.every(id=>pos(id)>=0))selected.sort((a,b)=>pos(a)-pos(b));
   draw()
  }catch{catalog101=null;recipes=null;hint.textContent=t('Rezeptauswahl nicht verfügbar. Das Menü bleibt erhalten.','Recipe selection unavailable. Your menu is unchanged.','Selecția nu este disponibilă. Meniul rămâne neschimbat.')}
  finally{loading=false}
 }
 parent.addEventListener('toggle',start);start();
 return ()=>patch
}
function manage100(a,id,team,info,people,opened,notice,guests){
 const panel=node('div');panel.className='team100';a.append(panel);
 const section=(title,key)=>{
  const d=node('details');d.append(node('summary',title));d.dataset.key=id+key;d.open=opened.has(d.dataset.key);panel.append(d);return d
 };
 const change=(action,body={})=>change100(action,id,{...body,revision:team.revision});
 if(notice?.kind==='cancel'&&!team.name&&!team.address){panel.remove();return}
 const share=section(team.name?'Co-Host · '+team.name:team.address?t('Co-Host · Offen','Co-host · Pending','Co-gazdă · În așteptare'):t('Co-Host einladen','Invite a co-host','Invită o co-gazdă'),'share');
 if(team.owner&&!team.address){
  share.append(node('small',t('Nur für bestehende Konten. Nach Annahme sind auch Gastlinks, E-Mail-Adressen und Allergiehinweise sichtbar.','Existing accounts only. After acceptance, guest links, email addresses and dietary notes are visible too.','Doar conturi existente. După acceptare sunt vizibile și linkurile, adresele de e-mail și alergiile invitaților.')));
  const email=field(share,'E-Mail','','email',254);email.required=true;
  share.append(button(t('Einladung senden','Send invitation','Trimite invitația'),async()=>{
   if(!email.reportValidity()||!confirm(t('Zugriff anbieten und E-Mail senden an ','Offer access and email ','Trimiți invitația la ')+email.value+'?'))return;
   await change('invite',{email:email.value});msg.textContent=t('Versand angefordert. Nur ein bereits bestätigtes Konto kann annehmen.','Sending requested. Only an existing verified account can accept.','Trimitere solicitată. Doar un cont deja confirmat poate accepta.')
  }))
 }else{
  if(team.address)share.append(node('p',team.address));
  share.append(button(team.owner?t('Freigabe zurücknehmen','Revoke access','Revocă accesul'):t('Als Co-Host aussteigen','Leave as co-host','Renunță la rol'),()=>{if(confirm(t('Zugriff beenden? Bereits geteilte Gastlinks bleiben gültig.','End access? Previously shared guest links remain valid.','Închei accesul? Linkurile deja distribuite rămân valabile.')))return change(team.owner?'revoke':'leave')}))
 }
 if(past(info.date)||notice?.kind==='cancel')return;
 const edit=section(t('Dinner & Menü bearbeiten','Edit dinner & menu','Editează cina și meniul'),'edit');
 let saved;try{saved=JSON.parse(sessionStorage.getItem('menu100'))}catch{}
 if(saved?.id===id&&saved.uid===uid&&saved.revision!==team.revision){edit.open=true;edit.append(node('p',t('Der Plan wurde inzwischen geändert. Bitte Menü erneut wählen.','The plan has changed. Please select the menu again.','Planul s-a schimbat. Alege din nou meniul.')));sessionStorage.removeItem('menu100')}
 const update=saved?.id===id&&saved.uid===uid&&saved.revision===team.revision?saved:null;
 if(update){edit.open=true;edit.append(node('p',update.menu.join(' · ')),button(t('Änderung verwerfen','Discard changes','Renunță la modificări'),()=>{sessionStorage.removeItem('menu100');panels()}))}
 const selection=recipes101(edit,update||info);
 const dt=new Date(update?.date||info.date);
 const date=field(edit,t('Termin','Date and time','Data și ora'),new Date(dt-dt.getTimezoneOffset()*60000).toISOString().slice(0,16),'datetime-local'),
 place=field(edit,t('Treffpunkt','Meeting place','Locul întâlnirii'),info.place),
 message=field(edit,t('Nachricht','Message','Mesaj'),info.message,'textarea',600),
 wine=field(edit,t('Wein','Wine','Vin'),info.wine,'text',300);
 let wineLoaded=false;
 const loadWines=()=>{if(edit.open&&!wineLoaded){wineLoaded=true;wines96(wine)}};
 edit.addEventListener('toggle',loadWines);loadWines();
 const delivery=node('select');
 for(const [key,label] of [['save',t('Nur speichern','Save only','Doar salvează')],['notify',t('Gäste über Änderungen informieren','Notify guests of changes','Anunță modificările')],['again',t('Erneute Zusage anfordern','Request a new RSVP','Cere o nouă confirmare')]])delivery.add(new Option(label,key));
 const channels=node('small');
 const emailCount=guests.filter(g=>inbox.sent.some(s=>s.ticket===g.token)).length;
 const countText=emailCount+' '+t('per E-Mail','by email','prin e-mail')+' · '+(guests.length-emailCount)+' '+t('manuell informieren','to contact manually','de anunțat manual');
 const explain=()=>channels.textContent=delivery.value==='save'?t('Bestehende Links zeigen das neue Menü. Keine E-Mail.','Existing links show the updated invitation. No email.','Linkurile arată invitația actualizată. Fără e-mail.'):countText+(delivery.value==='again'?t(' · Zusagen werden wieder offen. Absagen bleiben bestehen.',' · Accepted replies reset to pending. Declines stay unchanged.',' · Confirmările redevin în așteptare. Refuzurile rămân.'):'');
 delivery.onchange=explain;explain();
 edit.append(button(t('Menü im Planer ändern','Change menu in planner','Modifică meniul în planificator'),()=>{
  if(!confirm(t('Lokalen Menüplan ersetzen? Ungespeicherte Eingaben gehen verloren.','Replace local menu plan? Unsaved edits will be lost.','Înlocuiești meniul local? Modificările nesalvate se pierd.')))return;
  const {ids,sides,optional,date}={...info,...(update||{}),...selection()};sessionStorage.setItem('hlm-apply81',JSON.stringify({ids,sides,optional,date,people,edit100:{id,uid,revision:team.revision}}));location.href='./index.html?dinner=1'
 }));
 if(notice!==undefined){
  const label=node('label',t('Beim Speichern','When saving','La salvare'));label.append(delivery);edit.append(label,channels)
 }
 edit.append(button(t('Dinner speichern','Save dinner','Salvează cina'),async()=>{
  if(!(new Date(date.value)>Date.now()))return date.focus();
  if(delivery.value!=='save'&&!confirm(delivery.selectedOptions[0].text+'?\n'+channels.textContent))return;
  await change('edit',{mode:delivery.value,date:new Date(date.value).toISOString(),place:place.value,message:message.value,wine:wine.value,...(update?{ids:update.ids,menu:update.menu,sides:update.sides,optional:update.optional}:{}),...selection()});
  if(delivery.value==='save')msg.textContent=t('Geändert. Bitte Gäste über Änderungen informieren.','Updated. Please inform your guests.','Modificat. Anunță invitații.')
 },true));
 if(team.owner&&notice!==undefined){
  const stop=button(t('Dinner absagen','Cancel dinner','Anulează cina'),async()=>{
   if(!confirm(t('Dinner endgültig absagen und Gäste informieren? Die Einladung bleibt im Archiv.','Cancel dinner permanently and notify guests? It stays in the archive.','Anulezi definitiv și anunți invitații? Cina rămâne în arhivă.')+'\n'+countText))return;
   await change('cancel')
  });stop.className='cancel102';a.append(stop)
 }
 const plan=section(t('Einkauf & Küchenaufgaben','Shopping & kitchen tasks','Cumpărături și sarcini'),'plan');
 if(uid){
  const live=node('a',t('Gemeinsam einkaufen','Shop together','Cumpărăm împreună'));
  live.href='../shopping/index.html?dinner='+encodeURIComponent(id);
  live.style.cssText='display:block;color:#ecd08c;padding:12px 0;font-weight:bold';
  plan.append(live,node('small',t('Speichere Änderungen am Plan vor dem Öffnen. In der gemeinsamen Liste werden Häkchen automatisch gespeichert.','Save plan changes before opening. Shared list checkmarks save automatically.','Salvează planul înainte de deschidere. Bifele din lista comună se salvează automat.')))
 }
 plan.append(node('small',t('Nur für die Gastgeber. Eine Zeile pro Aufgabe.','Hosts only. One item per line.','Doar pentru gazde. Un rând pentru fiecare sarcină.')));
 const shop=field(plan,t('Gemeinsame Einkaufsliste','Shared shopping list','Lista comună de cumpărături'),team.shopping,'textarea',12000);
 const checks=node('div');checks.className='checks100';plan.append(checks);
 function checklist(){
  checks.replaceChildren();
  shop.value.split('\n').forEach((line,i)=>{
   if(!line.trim())return;
   const box=field(checks,line.replace(/^✓ /,''),line.startsWith('✓ '),'checkbox');
   box.onchange=()=>{
    const lines=shop.value.split('\n');lines[i]=(box.checked?'✓ ':'')+lines[i].replace(/^✓ /,'');shop.value=lines.join('\n');
    shop.classList.add('dirty100')
   }
  })
 }
 shop.addEventListener('input',checklist);checklist();
 const importList=button(t('Aus lokaler Einkaufsliste ergänzen','Append local shopping list','Adaugă lista locală'),async()=>{
  const basket=JSON.parse(localStorage.getItem('hlm-basket-v1'+(uid?':'+uid:''))||'null');
  if(!basket?.items?.length)throw Error(t('Zuerst im Menüplaner eine Liste speichern.','Save a list in the menu planner first.','Salvează lista în planificator.'));
  const lines=basket.items.filter(r=>!r.done).map(r=>[r.quantity_max??r.quantity,r.unit,r.ingredient?.['name_'+lang()]||r.ingredient?.name_de||r.ingredient?.name].filter(Boolean).join(' '));
  shop.value=[...new Set([...shop.value.split('\n'),...lines].filter(Boolean))].join('\n');shop.dispatchEvent(new Event('input',{bubbles:true}))
 });plan.append(importList);
 const kitchen=field(plan,t('Wer übernimmt was?','Who does what?','Cine ce face?'),team.kitchen,'textarea',4000);
 plan.append(button(t('Plan speichern','Save plan','Salvează planul'),()=>change('plan',{shopping:shop.value,kitchen:kitchen.value}),true))
}

let jump109=new URLSearchParams(location.search).get('event');
function panels(){
 const mount=$('#panels95');if(!mount)return;
 const entered=new Map([...mount.querySelectorAll('input[data-slot]')].map(e=>[e.dataset.slot,e.value]));
 const opened=new Set([...mount.querySelectorAll('details[open]')].map(d=>d.dataset.key));
 mount.replaceChildren();
 const requests=inbox.pending||[];
 const own=events.slice().sort((a,b)=>Date.parse(a.info.date)-Date.parse(b.info.date));
 const upcoming=own.filter(e=>!cancelled(e)&&!past(e.info.date)),received=inbox.received.filter(r=>!cancelled(r)&&!past(r.date)),prior=inbox.received.filter(r=>cancelled(r)||past(r.date));
 const old=own.filter(e=>cancelled(e)||past(e.info.date)).reverse();
 const counts={upcoming:upcoming.length+received.length+requests.length,received:inbox.received.length+requests.length,sent:own.length,past:prior.length+old.length};
 const tabs=node('div');tabs.className='tabs95';mount.append(tabs);
 for(const k of Object.keys(texts)){
  const b=button(texts[k]()+' · '+counts[k],()=>{mode=k;panels()});
  b.setAttribute('aria-pressed',String(k===mode));tabs.append(b)
 }
 if(setup)mount.append(node('small',t('Kontoeinladungen noch nicht verfügbar. SQL 095 prüfen.','Account invitations unavailable. Check SQL 095.','Verifică SQL 095 pentru invitațiile din cont.')));
 if(mode==='sent')mount.append(node('small',t('Alle eigenen Dinner, auch mit noch ungeteilten Links.','All hosted dinners, including unshared links.','Toate cinele organizate, inclusiv linkurile nedistribuite.')));
 if(!loaded)return;
 if(!counts[mode])mount.append(node('p',t('Hier sind noch keine Dinner.','No dinners here yet.','Nu există încă cine aici.')));
 if(!uid&&mode==='received')mount.append(node('small',t('Melde dich für deinen Posteingang unter Masa mea an.','Sign in to Masa mea to see your inbox.','Autentifică-te în Masa mea pentru a vedea invitațiile.')));
 if(mode==='upcoming'||mode==='received')for(const request of requests)pending100(mount,request);
 const incoming=mode==='received'?inbox.received:mode==='past'?prior:mode==='upcoming'?received:[];
 for(const r of incoming){
  const a=node('article'),link=node('a',t('Einladung öffnen','Open invitation','Deschide invitația')+' →');
  link.href='./dinner.html#'+r.ticket;
  a.append(node('small',texts.received()+' · '+r.host),node('h2',format(r.date)),node('p',r.menu.join(' · ')),node('strong',cancelled(r)?cancelTitle():r.again?againTitle():answer(r.answer)),node('p'),link);mount.append(a)
 }
 const selected=mode==='sent'?own:mode==='past'?old:mode==='upcoming'?upcoming:[];
 for(const {id,info,guests,team,notice} of selected){
  const stopped=notice?.kind==='cancel',broadcast=notice&&notice.kind!=='save';
  const people=guests.filter(g=>g.answer==='yes').length+(team?.name?2:1);
  const a=node('article'),yes=guests.filter(g=>g.answer==='yes').length,no=guests.filter(g=>g.answer==='no').length;
  const cooks=guests.filter(g=>g.answer==='yes'&&g.partner===true).length;
  mount.append(a);a.className='host99';
  if(jump109===id){jump109=null;a.style.scrollMarginTop='90px';requestAnimationFrame(()=>a.scrollIntoView({block:'start'}))}
  const intro=node('header');
  intro.append(node('small',t('Gastgeber','Host','Gazdă')+' · '+info.host+(team?.name?' & '+team.name:'')),node('h2',format(info.date)));
  if(info.place)intro.append(node('p',info.place));
  a.append(intro);
  const menu=node('div');menu.className='menu99';
  for(const [label,value] of [[t('Menü','Menu','Meniu'),info.menu.join(' · ')],[t('Wein','Wine','Vin'),info.wine]]){
   if(value)menu.append(node('small',label),node('div',value))
  }
  const stats=node('div');stats.className='stats99';
  for(const [n,label] of [[yes,t('Zusagen','Attending','Confirmări')],[no,t('Absagen','Declined','Refuzuri')],[guests.length-yes-no,answer(null)],[cooks,t('Kochen mit','Helping cook','Ajută la gătit')]]){
   const cell=node('div');cell.append(node('strong',n),node('small',label));stats.append(cell)
  }
  if(stopped||notice?.fields?.length)a.append(notice102(notice));
  a.append(menu);if(!stopped)a.append(stats);
  if(team&&uid&&(!past(info.date)||team.name||team.address))manage100(a,id,team,info,people,opened,notice,guests);
  if(!stopped&&past(info.date)){
   if(uid&&team)memory107(a,id,info,people,opened);
   if(info.ids?.length)a.append(button(t('Dinner wiederholen','Repeat dinner','Repetă cina'),()=>repeat107({...info,people})))
  }
  a.append(node('h3',t('Gästeliste','Guest list','Invitați')+' · '+guests.length));
  for(const g of guests){
   const sent=inbox.sent.find(m=>m.ticket===g.token);
   const row=node('div'),url=location.origin+location.pathname+'#'+g.token;row.className='answer';a.append(row);
   const head=node('div');head.className='guestHead';
   head.append(node('strong','#'+g.slot+' '+(g.display_name||'')+(stopped?'':' · '+(g.again102?t('Neue Antwort offen','Awaiting new RSVP','Se așteaptă reconfirmarea'):answer(g.answer)))));
   if(!stopped&&g.answer==='yes'){
    const badge=node('span',g.partner===true?t('✓ Kocht mit','✓ Helping cook','✓ Ajută la gătit'):t('Nur zum Essen','Dining only','Doar la masă'));
    badge.className=g.partner===true?'cookBadge active':'cookBadge';head.append(badge)
   }
   row.append(head);
   for(const [label,value] of [[t('Allergien & Unverträglichkeiten','Allergies & intolerances','Alergii și intoleranțe'),g.dietary],[t('Rückmeldung zum Abend','Dinner feedback','Impresii după cină'),g.feedback]]){
    if(!value?.trim())continue;
    const note=node('div');note.className='guestNote';note.append(node('small',label),node('p',value));row.append(note)
   }
   const manual=broadcast&&(sent?.noticeId!==notice.id||sent?.state==='error'||sent?.state==='unknown');
   if(manual)row.append(node('small',t('Bitte persönlich informieren','Please contact directly','Anunță personal')));
   if(sent&&(!broadcast||sent.noticeId===notice.id))row.append(node('small',sent.email+' · '+({pending:t('Wartet','Pending','În așteptare'),accepted:t('Von Resend angenommen','Accepted by Resend','Acceptat de Resend'),error:t('Versandfehler','Sending failed','Eroare de trimitere'),unknown:t('Versand angefordert','Requested','Solicitat')})[sent.state]));
   const actions=node('details');actions.className='links99';actions.dataset.key=g.token;actions.open=opened.has(g.token);
   actions.append(node('summary',manual||stopped?t('Hinweis teilen','Share notice','Distribuie anunțul'):g.answer?t('Einladungslink verwalten','Manage invitation link','Gestionează linkul'):t('Einladung senden','Send invitation','Trimite invitația')),node('small',t('Diesen Link nur mit einer Person teilen.','Share this link with one person only.','Trimite linkul unei singure persoane.')));row.append(actions);
   if(!stopped&&!past(info.date)&&!g.answer&&inbox.mail){
    mail95(actions,g,sent);const field=row.querySelector('input');field.dataset.slot=g.token;
    if(!sent&&entered.has(g.token))field.value=entered.get(g.token)
   }

   actions.append(button(t('Link kopieren','Copy link','Copiază linkul'),async()=>{try{await navigator.clipboard.writeText(url);msg.textContent='✓ #'+g.slot}catch{prompt('Link',url)}}));
   const title=stopped?cancelTitle():g.again102?againTitle():broadcast?t('Aktualisierte Einladung','Updated invitation','Invitație actualizată'):'Hai la masă! 🍽️';
   actions.append(button('WhatsApp',()=>{if(confirm(t('Diesen privaten Link an WhatsApp übergeben? Nur an einen Gast senden.','Open this private link in WhatsApp? Send to one guest only.','Deschizi linkul privat în WhatsApp? Trimite-l unei singure persoane.')))window.open('https://wa.me/?text='+encodeURIComponent(title+' '+url),'_blank','noopener,noreferrer')}));
   if(navigator.share)actions.append(button(t('Teilen','Share','Distribuie'),()=>navigator.share({title,text:title,url}).catch(e=>{if(e.name!=='AbortError')throw e})));
   if(!stopped)actions.append(button(t('Link erneuern','Renew link','Reînnoiește linkul'),()=>{if(confirm(t('Link sperren und Antwort löschen?','Revoke link and delete reply?','Revoci linkul și ștergi răspunsul?')))return host('renew',id,{slot:g.slot})}))
  }
  const footer=node('div');footer.className='actions99';a.append(footer);
  if(!stopped&&Date.parse(info.date)>Date.now()-43200000)footer.append(button((team&&uid&&Date.parse(info.date)>Date.now()-43200000?t('Menü übernehmen & kochen','Use menu & cook','Preia meniul și gătește'):t('Menü übernehmen','Use menu','Preia meniul'))+' · '+people+' '+t('inkl. dir','incl. you','inclusiv tu'),()=>{
   if(!confirm(t('Aktuellen Plan durch dieses Menü ersetzen?','Replace your current menu?','Înlocuiești meniul actual?')))return;
   const {ids,sides,optional,date}=info;sessionStorage.setItem('hlm-apply81',JSON.stringify({ids,sides,optional,date,people,cook106:uid&&team&&Date.parse(date)>Date.now()-43200000?{id,uid}:null}));location.href='./index.html?dinner=1#kitchen-plan'
  },true));
  const cancel=a.querySelector('.cancel102');if(cancel)footer.append(cancel);
  if(team?.owner!==false)footer.append(button(t('Dinner löschen','Delete dinner','Șterge cina'),()=>{if(confirm(t('Alle Links und Antworten löschen?','Delete all links and replies?','Ștergi toate linkurile și răspunsurile?')))return host('remove',id)}))
 }
}
async function wines96(wine){
 const label=node('label',t('Wein aus Hai la masă!','Wine from Hai la masă!','Vin din Hai la masă!')),pick=node('select');
 label.append(pick);wine.parentNode.before(label);pick.add(new Option(t('Keine Auswahl','No selection','Fără selecție'),''));
 pick.disabled=true;
 try{
  const get=async path=>{const r=await fetch(base+'/rest/v1/'+path,{headers:{apikey:key}});if(!r.ok)throw Error();return r.json()};
  const [entries,guide]=await Promise.all([get('taste_entries?select=id,title&published=eq.true&order=title'),get('rpc/wine_guide62').catch(()=>get('rpc/wine_guide54'))]);
  const wines=new Map(guide.map(w=>[String(w.id),w]));
  for(const entry of entries){
   const w=wines.get(String(entry.id));if(!w)continue;
   const name=[entry.title,w.vintage&&!entry.title.includes(w.vintage)&&w.vintage].filter(Boolean).join(' · ');
   pick.add(new Option(name,name))
  }
  if(pick.length<2)throw Error();
  pick.disabled=false;
  pick.onchange=()=>{wine.readOnly=!!pick.value;wine.value=pick.value;wine.dispatchEvent(new Event('input',{bubbles:true}))};
  wine.oninput=()=>{if(!wine.readOnly)pick.value=''}
 }catch{label.replaceWith(node('small',t('Weinliste nicht verfügbar. Du kannst einen Wein eintragen.','Wine list unavailable. Enter a wine below.','Lista nu este disponibilă. Poți scrie vinul mai jos.')))}
}
function hostPage(){
 const link=node('a',t('← Menüplaner','← Menu planner','← Planificator'));link.href='./index.html';
 const top=node('div');top.className='top99';top.append(back(),link);
 root.append(top,node('h1',t('Meine Dinner','My dinners','Cinele mele')));
 const options=node('details');options.className='options99';options.append(node('summary',t('Konto & Hinweise','Account & info','Cont și informații')),node('small',uid?t('Mit deinem Konto verbunden.','Linked to your account.','Conectat la contul tău.'):same));
 if(!uid)options.open=true;
 if(uid&&session?.access_token&&session.user?.is_anonymous!==false){
  const claim=button(t('Frühere Dinner übernehmen','Import previous dinners','Preia cinele anterioare'),async()=>{
   if(!confirm(t('Eigene Dinner aus diesem Browser dauerhaft diesem Konto zuordnen?','Permanently move your dinners from this browser to this account?','Muți definitiv cinele tale din acest browser în acest cont?')))return;
   const code=await rpc('dinner_account95',{action:'prepare'},true);
   if(code){await rpc95('claim',code);await host();claim.remove();msg.textContent='✓ Masa mea'}
   else msg.textContent=t('Keine früheren Dinner gefunden.','No earlier dinners found.','Nu am găsit cine anterioare.')
  });options.append(claim)
 }
 if(draft){
  const a=node('article'),preview=node('div');root.append(a,preview);
  a.append(node('h2',format(draft.date)));
  const selection=recipes101(a,draft);
  const who=field(a,t('Dein Name','Your name','Numele tău'),'','text',80),where=field(a,t('Treffpunkt','Meeting place','Locul întâlnirii')),message=field(a,t('Persönliche Nachricht','Personal note','Mesaj personal'),'','textarea',600),wine=field(a,t('Wein auf der Einladung (auch frei eintragbar)','Wine on invitation (or enter your own)','Vin pe invitație (sau scrie alt vin)')),slots=field(a,t('Gäste ohne dich','Guests excluding you','Invitați fără tine'),Math.max(1,draft.people-1),'number');
  wines96(wine);slots.min=1;slots.max=99;
  const notify=uid?field(a,t('Bei Zu- und Absagen per E-Mail informieren (wenn Versand eingerichtet ist)','Email me about replies when delivery is enabled','Anunță-mă prin e-mail când primesc răspunsuri, dacă trimiterea este activă'),true,'checkbox'):null;
  function info(){return {...draft,...selection(),notify95:!!notify?.checked,host:who.value.trim(),place:where.value,message:message.value,wine:wine.value,slots:Number(slots.value)}}
  const update=()=>preview.replaceChildren(card(info()));update();a.oninput=update;
  a.append(button(t('Persönliche Links erstellen','Create personal links','Creează linkuri individuale'),()=>{
   if(!info().host)return who.focus();
   if(!slots.value||!slots.reportValidity())return slots.focus();
   if(Date.parse(draft.date)<=Date.now())throw Error(t('Wähle im Planer einen zukünftigen Termin.','Choose a future date in the planner.','Alege o dată viitoare.'));
   return host('create',null,info())
  },true))
 }
 const mount=node('section');mount.id='panels95';mount.oninput=e=>{if(e.target.closest('.team100,.request100'))e.target.classList.add('dirty100')};
 options.append(node('small',t('Antworten aktualisieren sich alle 30 Sekunden. Zugriff bis 14 Tage nach dem Dinner.','Replies refresh every 30 seconds. Access expires 14 days after dinner.','Răspunsurile se actualizează la 30 de secunde. Accesul expiră la 14 zile după cină.')));
 const tools=node('div');tools.className='tools99';tools.append(button(t('↻ Aktualisieren','↻ Refresh','↻ Actualizează'),()=>host()),options);root.append(tools,mount);panels()
}
function poll(){if(!ticket&&!document.hidden&&loaded&&account()===uid)host('list',null,{},true).catch(()=>{msg.textContent=t('Aktualisierung fehlgeschlagen','Refresh failed','Actualizare eșuată')})}
function check(){if(account()!==uid){root.replaceChildren();location.reload()}else poll()}
setInterval(poll,30000);
document.addEventListener('visibilitychange',check);
window.addEventListener('pageshow',e=>{if(e.persisted)check()});
window.addEventListener('storage',e=>{if(!e.key||e.key===sessionKey)check()});
function show(){document.documentElement.lang=lang();root.replaceChildren();if(ticket)guestPage();else hostPage()}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{localStorage.setItem('dm-language',b.lang);show()};
window.addEventListener('hashchange',()=>location.reload());
if(/^[0-9a-f-]{36}$/i.test(ticket))reply(null).catch(e=>msg.textContent=e.message);else{show();if(uid||session?.access_token)host().catch(e=>msg.textContent=e.message)}
})();