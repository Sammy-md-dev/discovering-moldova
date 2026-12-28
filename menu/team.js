(()=>{
const assetBase=new URL('.',document.currentScript.src);
const el=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const btn=(text,action)=>{const a=el('button',text);a.type='button';a.onclick=action;return a};
const minute=60000,clock=ms=>new Date(ms).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
const day=ms=>new Date(ms).toLocaleDateString('de-AT',{day:'2-digit',month:'2-digit'});
const stamp=ms=>day(ms)+' · '+clock(ms);
const left=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const style=el('style',`
#duo{background:#171c22;color:#fff4db;box-sizing:border-box;width:min(1080px,98vw);max-width:98vw;height:96dvh;max-height:96dvh;padding:0;border:1px solid #ba9e6d;border-radius:16px;font:17px/1.45 system-ui;overflow:auto;overscroll-behavior:contain}
#duo::backdrop{background:#081212e8}
#duo .dt{position:sticky;top:0;background:#123c38;z-index:3;padding:12px;border-bottom:1px solid #d5bc83}
#duo .dt button{float:right}
#duo .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:12px;padding:12px}
#duo .person{min-width:0;background:#222b32;border-top:5px solid var(--accent);border-radius:10px;padding:14px;overflow-wrap:anywhere}
#duo h2{color:#f2d89b;font:bold 1.65rem Georgia;margin:12px 0}
#duo .who{color:var(--accent);font-weight:bold;font-size:1.15rem}
#duo .how{font-size:1.24rem;margin:14px 0}
#duo small,#duo time{display:block;color:#ecd5a4}
#duo button,#duo input{box-sizing:border-box;border:1px solid #d5bc83;background:#153b32;color:#fff4db;font:600 16px system-ui;min-height:44px;border-radius:8px;margin:4px;padding:8px;max-width:95%;cursor:pointer}
#duo button.primary{background:#78244b}
#duo input{background:#171c22}
#duo .tools{padding:10px 14px}
#duo progress{width:100%;accent-color:var(--accent);height:8px}
#duo .due{background:#802849;color:white}
#duo details{margin:10px 0}
#duo summary{cursor:pointer;color:#ecd5a4}
#duo img{display:block;width:220px;max-width:100%;margin:12px auto}
#duo li{margin:4px 0}
`);document.head.append(style);
function connect(room,onData,status){
 let socket,stop=false,ref=0,joined=false,interval,retry;
 const topic='realtime:hlm79-'+room;
 function send(event,payload,channel=topic){
  if(socket?.readyState!==1)return;
  socket.send(JSON.stringify({topic:channel,event,payload,ref:String(++ref)}))
 }
 function open(){
  socket=new WebSocket('wss://deetcscjutufirrstphv.supabase.co/realtime/v1/websocket?apikey=sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM&vsn=1.0.0');
  socket.onopen=()=>{send('phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],private:false}});interval=setInterval(()=>send('heartbeat',{},'phoenix'),20000)};
  socket.onmessage=e=>{
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(m.topic!==topic)return;
   if(m.event==='phx_reply'&&!joined){
    joined=m.payload?.status==='ok';status(joined);return
   }
   if(joined&&m.event==='broadcast'&&m.payload?.event==='cook')onData(m.payload.payload)
  };
  socket.onclose=()=>{joined=false;clearInterval(interval);if(!stop){status(false);retry=setTimeout(open,3500)}}
 }
 open();return {post(data){if(joined)send('broadcast',{type:'broadcast',event:'cook',payload:data})},close(){stop=true;clearTimeout(retry);clearInterval(interval);socket.close()}}
}
function team(steps,room,dinner){
 let sharedAction;
 const guest=!!room;
 let language=localStorage.getItem('hlm-team-language')||localStorage.getItem('dm-language')||'en';
 if(!['de','en','ro'].includes(language))language='en';
 const t=(de,en,ro)=>({de,en,ro})[language]||de;
 const dlg=el('dialog'),head=el('div'),grid=el('div'),tools=el('div'),status=el('small'),forecast=el('div'),qr=el('div');
 const key=guest?null:steps[0].direct?'hlm-dish80-'+steps[0].slug+'-'+steps[0].count+'-'+(localStorage.getItem('dm-language')||'de'):'hlm-team80-'+steps.map(s=>s.slug+s.count+'@'+s.phase.start).join('.');
 let state=guest||dinner?null:read(key),socket,connected=false,lastSeen=0,focus=guest?1:-1;
 if(!guest&&!state){
  const owners=new Map(),load=[0,0];
  const tasks=steps.map(s=>{
   if(!owners.has(s.slug))owners.set(s.slug,load[0]<=load[1]?0:1);
   const owner=owners.get(s.slug),p=s.phase;
   const work=p.resource==='cook'&&!(s.slug==='mamaliga'&&s.idx===2);
   const span=s.slug==='salata-olivier'&&s.idx<3&&s.minutes?s.minutes*minute:(p.end??p.start)-p.start;
   load[owner]+=work?span:minute;
   return {owner:s.owner??owner,stage:s.stage,slug:s.slug,title:s.title,count:s.count,text:s.text,lines:s.ingredients.map(x=>x.line),start:p.start,span,work,oven:p.resource==='oven',preheat:p.resource==='oven'&&!s.parts.some(a=>a.name===p.name),timer:s.minutes||0}
  });
  // A single dish still has handoffs. Keep the sequence and share only separate steps.
  if(owners.size===1&&tasks[0].stage==null)tasks.forEach((x,i)=>x.owner=i%2);
  state={language,names:dinner?.names||[t('Person 1','Cook 1','Persoana 1'),t('Person 2','Cook 2','Persoana 2')],tasks,goal:steps[0].target,rev:0,timers:[]}
 }
 // Language selection is local. Only share the translation data and common progress.
 if(!guest&&state.tasks.length===steps.length)state.tasks.forEach((task,i)=>{
  const s=steps[i];if(s.slug!==task.slug)return;
  task.titles=s.titles;
  task.translations=s.translations;
  task.labels=s.ingredients.map(row=>row.labels);
 });
 const title=x=>x.titles?.[language]||x.title;
 const instruction=x=>x.translations?.[language]||x.text;
 const person=i=>/^(Person|Cook|Persoana) [12]$/.test(state.names[i])?t('Person ','Cook ','Persoana ')+(i+1):state.names[i];
 function plan(){
  const tasksCredit={},resource=[0,0],dish={},rows=[],now=Date.now();
  let end=state.goal,oven=0;
  state.tasks.forEach((x,i)=>{
   const prev=state.tasks[i-1],parallel=prev&&prev.slug===x.slug&&prev.start===x.start&&!x.work&&!prev.work;
   const prior=x.stage!=null?Math.max(0,...rows.filter((r,j)=>state.tasks[j].stage<x.stage).map(r=>r.finish)):x.preheat?0:parallel?rows[i-1].prior:dish[x.slug]||0;
   const start=x.began||Math.max(x.work&&tasksCredit[x.slug]?x.start-tasksCredit[x.slug]:x.start,prior,x.oven?oven:0,x.work?resource[x.owner]:0,now);
   const finish=x.done?(x.work?x.done:Math.max(x.done,start+x.span)):Math.max(now,start+x.span);
   rows.push({prior,start,finish});
   if(x.work){resource[x.owner]=finish;tasksCredit[x.slug]=Math.max(0,x.start+x.span-finish)}
   else if(!x.preheat)tasksCredit[x.slug]=0;
   if(x.oven)oven=finish;
   if(!x.preheat)dish[x.slug]=parallel?Math.max(finish,dish[x.slug]):finish;
   end=Math.max(finish,end)
  });
  return {end,rows}
 }
 function publish(){if(!guest){put(key,state);socket?.post({kind:'state',state})}}
 function blocks(y,x){
  return y.slug===x.slug&&!y.done&&!x.preheat&&(x.stage==null||y.stage<x.stage)
 }
 function waiting(x,i){
  if(x.preheat)return 0;
  let ready=0;
  for(const prev of state.tasks.slice(0,i)){
   if(prev.slug!==x.slug||!prev.done||prev.work||(x.stage!=null&&prev.stage===x.stage))continue;
   if(prev.start===x.start&&!x.work)continue;
   ready=Math.max(ready,prev.began+prev.span)
  }
  return ready
 }
 function act(type,i,v){
  if(dinner)return sharedAction?.([type,i,v]);
  applyAction(type,i,v)
 }
 function applyAction(type,i,v){
  if(!state)return;
  if(guest){if(connected)socket.post({kind:'act',type,i,v,rev:state.rev});return}
  const x=state.tasks[i],now=Date.now();
  if(!x||!Number.isInteger(i))return;
  if(type==='start'&&!x.began&&!x.done&&waiting(x,i)<=now&&!state.tasks.slice(0,i).some(y=>blocks(y,x)))x.began=now;
  else if(type==='done'&&!x.done&&x.began){
   x.began=x.began||now;x.done=now;
   if(x.work)x.gain=Math.floor((x.span-(now-x.began))/minute);
   else if(x.span>0&&x.began+x.span>now)state.timers.push({title:x.title,titles:x.titles,owner:x.owner,end:x.began+x.span})
  }else if(type==='swap'&&!x.done&&!x.began)x.owner=1-x.owner;
  else if(type==='timer'&&Number.isInteger(v)&&v>0&&v<=1440&&state.timers.length<30)state.timers.push({title:x.title,titles:x.titles,owner:x.owner,end:now+v*minute});
  else if(type==='stop'&&Number.isInteger(v)&&state.timers[v])state.timers.splice(v,1);
  else return;
  state.rev++;if(dinner)return true;publish();render()
 }
 const book=window.hlmJournal,ending=el('div'),reminder=el('div');
 let shown=false,previousLanguage='',wasOpen=false;
 function journalTick(){
  if(!book||!state.tasks.length)return;
  const allDone=state.tasks.every(x=>x.done);
  if(!allDone){
   wasOpen=true;shown=false;ending.replaceChildren();
   if(previousLanguage!==language){previousLanguage=language;book.remind(reminder,state.tasks,language)}
   return
  }
  reminder.replaceChildren();
  if(state.timers.some(timer=>timer.end>Date.now()))return;
  if(shown)return;
  shown=true;
  const add=()=>{
   const tasks=state.tasks,start=Math.min(...tasks.map(x=>x.began||x.done));
   const span=Math.max(...tasks.map(x=>x.start+x.span),state.goal)-Math.min(...tasks.map(x=>x.start));
   const people=state.names.filter(x=>!/^(Person|Cook|Persoana) [12]$/.test(x)).join(', ');
   const date=Math.max(...tasks.map(x=>x.done),...state.timers.map(x=>x.end));
   const data=book.draft(tasks.map(x=>({...x,title:title(x)})),start,span,people,'team-'+start+'-'+tasks[0].slug,date);
   disposeVoice?.();book.finish(data,language)
  };
  ending.replaceChildren(btn(t('Ins Kochtagebuch','Add to journal','Adaugă în jurnal'),add));
  if(wasOpen&&!document.querySelector('.j83[open]'))add();
  wasOpen=false
 }
 function tick(){
  if(guest&&Date.now()-lastSeen>18000){status.textContent=t('Warte auf das erste Gerät …','Waiting for host …','Aștept primul dispozitiv …');connected=false}
  if(!state)return;
  journalTick();
  const {end}=plan(),late=Math.ceil((end-state.goal)/minute);
  forecast.textContent=t('Servieren ca. ','Serve around ','Servire cca. ')+stamp(end)+(late?' (+'+late+' min)':'');
  forecast.style.color=late>10?'#ffb2ca':late?'#ffdf95':'#bde6bf';
  for(const w of grid.querySelectorAll('[data-wait]')){
   const ms=Number(w.dataset.wait)-Date.now();if(ms<=0){render();return}
   w.textContent=t('Warten · ','Wait · ','Așteaptă · ')+left(ms)
  }
  grid.querySelectorAll('[data-end]').forEach(b=>{
   const ms=Number(b.dataset.end)-Date.now();b.classList.toggle('due',ms<=0);
   b.textContent=b.dataset.title+' · '+(ms<=0?t('Fertig','Done','Gata'):left(ms))+' ×'
  })
 }
 function render(){
  if(!state)return;
  const tasks=state.tasks,names=[person(0),person(1)];const projected=plan().rows;
  if(dinner){
   let all=tools.querySelector('.agenda106');
   if(!all){all=el('details');all.className='agenda106';tools.append(all)}
   const summary=el('summary',t('Wer macht was?','Team schedule','Cine ce face?')+' · '+tasks.filter(x=>x.done).length+' / '+tasks.length);
   summary.style.cssText='color:#e6cb8d;padding:12px;cursor:pointer';
   all.replaceChildren(summary);
   if(dinner.kitchen){const notes=el('p',dinner.kitchen);notes.style.whiteSpace='pre-line';all.append(notes)}
   tasks.map((x,i)=>({x,i})).sort((a,b)=>projected[a.i].start-projected[b.i].start).forEach(({x,i})=>{
    const row=el('p'),label=el('strong',(x.done?'✓ ':'')+stamp(projected[i].start)+' · '+names[x.owner]+' · '+title(x));
    row.append(label,el('br'),el('span',instruction(x)));
    if(!x.began&&!x.done)row.append(btn('⇄ '+names[1-x.owner],()=>act('swap',i)));
    all.append(row)
   })
  }
  grid.replaceChildren();
  const tabs=el('div');tabs.className='tabs';
  for(const z of [-1,0,1]){
   const b=btn(z<0?t('Beide','Both','Ambii'):names[z],()=>{focus=z;render()});
   if(focus===z)b.className='primary';tabs.append(b)
  }
  dlg.querySelector('.tabs')?.remove();grid.before(tabs);
  for(const z of [0,1]){
   if(focus!==-1&&focus!==z)continue;
   const box=el('section');box.className='person';box.style.setProperty('--accent',z?'#f4afce':'#a6dcc0');
   const own=tasks.filter(x=>x.owner===z),pending=own.filter(x=>!x.done),x=pending[0],i=tasks.indexOf(x);
   const who=el('div',names[z]+' · '+(own.length-pending.length)+' / '+own.length);who.className='who';
   const progress=el('progress');progress.max=own.length||1;progress.value=own.length-pending.length;
   box.append(who,progress);grid.append(box);
   state.timers.forEach((timer,j)=>{
    if(timer.owner!==z)return;
    const b=btn('',()=>act('stop',0,j));b.dataset.end=timer.end;b.dataset.title=title(timer);box.append(b)
   });
   const gain=own.reduce((a,y)=>a+(y.gain||0),0);
   if(gain>0)box.append(el('small',gain+t(' Min. Handarbeit eingespart',' min saved on prep',' min economisite la pregătire')));
   if(!x){box.append(el('p',t('Alle Schritte erledigt','All steps completed','Toți pașii finalizați')));continue}
   const blocker=!x.preheat&&tasks.slice(0,i).find(y=>blocks(y,x));
   box.append(el('h2',title(x)+' × '+x.count),el('small',t('Geplant ','Planned ','Planificat ')+stamp(projected[i].start)));
   const how=el('div',instruction(x));how.className='how';box.append(how);
   const list=el('ul');x.lines.forEach((line,j)=>list.append(el('li',x.labels?.[j]?.[language]||line)));box.append(list);
   if(blocker)box.append(el('small',t('Vorher dran: ','First: ','Mai întâi: ')+names[blocker.owner]));
   else if(waiting(x,i)>Date.now()){
    const wait=el('time');wait.dataset.wait=waiting(x,i);box.append(wait)
   }else{
    const main=btn(!x.began?t('Schritt starten','Start step','Începe pasul'):x.work||!x.span?t('Schritt erledigt ✓','Step done ✓','Pas gata ✓'):t('Timer starten & weiter','Start timer & continue','Pornește timerul și continuă'),()=>act(x.began?'done':'start',i));
    main.className='primary';box.append(main)
   }
   if(!x.began)box.append(btn('⇄ '+names[1-z],()=>act('swap',i)));
   const minutes=el('input');minutes.type='number';minutes.min=1;minutes.max=1440;minutes.style.width='78px';minutes.value=x.timer||5;minutes.setAttribute('aria-label',t('Minuten','Minutes','Minute'));
   const line=el('div');line.append(minutes,btn('+ Timer (min)',()=>act('timer',i,Number(minutes.value))));box.append(line);
   if(pending[1])box.append(el('small',t('Danach · ','Next · ','Apoi · ')+title(pending[1])+' · '+instruction(pending[1])))
  }
  tick()
 }

 function link(token){
  socket=connect(token,m=>{
   if(guest&&m?.kind==='state'&&Array.isArray(m.state?.tasks)&&m.state.tasks.length<500&&Array.isArray(m.state.names)&&Array.isArray(m.state.timers)){
    connected=true;lastSeen=Date.now();status.textContent=t('Verbunden','Connected','Conectat');
    if(!state||m.state.rev!==state.rev){state=m.state;render()}
   }else if(!guest&&m?.kind==='hello'){status.textContent=t('Zweites Gerät verbunden','Second device connected','Al doilea dispozitiv conectat');publish()}
   else if(!guest&&m?.kind==='act'){
    if(m.rev===state.rev||['start','done'].includes(m.type))act(m.type,m.i,m.v);else publish()
   }
  },ok=>{
   connected=ok&&!guest;status.textContent=ok?t('Verbindung bereit','Connection ready','Conexiune pregătită'):t('Verbindung unterbrochen','Disconnected','Conexiune întreruptă');
   if(ok)socket.post(guest?{kind:'hello'}:{kind:'state',state})
  })
 }
 dlg.id='duo';head.className='dt';grid.className='grid';tools.className='tools';
 head.append(btn('×',()=>dlg.close()),el('strong','Hai să gătim împreună!'),forecast,status);
 dlg.append(head,tools,grid);document.body.append(dlg);dlg.showModal();
 const picker=el('div'),speech=el('div');
 picker.style.cssText='display:flex;gap:8px;justify-content:center;margin:0 0 6px';
 tools.append(picker,speech,ending,reminder);
 let disposeVoice,refreshOptions=()=>{};
 function localize(){
  dlg.lang=language;shown=false;
  for(const button of picker.children){
   const on=button.lang===language;button.setAttribute('aria-pressed',String(on));button.classList.toggle('primary',on)
  }
  disposeVoice?.();disposeVoice=window.hlmVoice?.(dlg,speech,true,language);
  if(guest)status.textContent=connected?t('Verbunden','Connected','Conectat'):t('Warte auf das erste Gerät …','Waiting for host …','Aștept primul dispozitiv …');
  else status.textContent=socket?t('Teilen aktiv','Sharing enabled','Partajare activă'):'';
  refreshOptions();render()
 }
 for(const [code,flag,name] of [['de','🇦🇹 DE','Deutsch'],['en','🇬🇧 EN','English'],['ro','🇲🇩 RO','Română']]){
  const button=btn(flag,()=>{
   if(code===language)return;
   language=code;localStorage.setItem('hlm-team-language',code);localize()
  });
  button.lang=code;button.setAttribute('aria-label',name);button.style.cssText='min-height:44px;padding:7px 12px;width:auto';picker.append(button)
 }
 localize();
 const refresh=setInterval(tick,1000),heartbeat=setInterval(()=>{if(!guest&&socket)publish();if(guest&&!connected)socket?.post({kind:'hello'})},7500);
 dlg.onclose=()=>{clearInterval(refresh);clearInterval(heartbeat);socket?.close();dlg.remove()};
 if(guest){status.textContent=t('Warte auf das erste Gerät …','Waiting for host …','Aștept primul dispozitiv …');link(room);return}
 if(dinner){
  sharedAction=window.cookSync106(dinner,state,dlg,status,render,t,applyAction);
  if(dinner.owner)tools.append(btn(t('Teamfortschritt zurücksetzen','Reset team progress','Resetează progresul'),()=>{
   if(confirm(t('Fortschritt und Timer für beide löschen?','Clear progress and timers for both?','Ștergi progresul și cronometrele pentru amândoi?')))sharedAction('reset')
  }));
  return
 }
 const options=el('details'),label=el('summary'),optionsTitle=()=>t('Namen & zweites Gerät','Names & second device','Nume și al doilea dispozitiv');
 options.append(label);tools.append(options);
 state.names.forEach((v,i)=>{
  const field=el('input');field.value=person(i);field.maxLength=24;field.setAttribute('aria-label',v);
  field.onchange=()=>{state.names[i]=field.value.trim()||state.names[i];field.value=state.names[i];state.rev++;publish();render()};
  options.append(field)
 });
 const share=btn(t('QR-Code erstellen','Create QR code','Generează cod QR'),async()=>{
  if(socket){socket.close();socket=null;qr.replaceChildren();status.textContent='';share.textContent=t('QR-Code erstellen','Create QR code','Generează cod QR');return}
  share.disabled=true;
  try{
   if(!window.qrcode)await new Promise((ok,fail)=>{const s=el('script');s.src=new URL('qr.js?v=79',assetBase).href;s.onload=ok;s.onerror=fail;document.head.append(s)});
   const token=Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');
   const url=new URL('team.html#'+token,assetBase).href;
   const code=qrcode(0,'M');code.addData(url);code.make();
   const img=el('img');img.src=code.createDataURL(5,20);img.alt='QR';
   const copy=btn(t('Link kopieren','Copy link','Copiază linkul'),async()=>{try{await navigator.clipboard.writeText(url)}catch{const v=el('input');v.value=url;qr.append(v);v.select()}});
   qr.replaceChildren(img,copy);link(token);share.textContent=t('Teilen beenden','Stop sharing','Oprește partajarea')
  }catch{status.textContent=t('Verbindung nicht verfügbar','Connection unavailable','Conexiune indisponibilă')}
  share.disabled=false
 });
 const notice=()=>t('Beim Teilen überträgt Supabase Namen und Kochstand. Wer den Link hat, kann mitmachen. Dieses Gerät geöffnet lassen.','Sharing sends names and progress through Supabase. Anyone with the link can participate. Keep this device open.','Prin partajare, numele și progresul sunt transmise prin Supabase. Oricine are linkul poate participa. Lasă acest dispozitiv deschis.');
 options.append(el('small'),share,qr,btn('',()=>{
  if(confirm(t('Teamfortschritt und Timer zurücksetzen?','Reset team progress and timers?','Resetezi progresul și cronometrele?'))){put(key,null);if(steps[0].direct){const delta=Date.now()-steps[0].phase.start;for(const x of steps){x.phase.start+=delta;x.phase.end+=delta;x.target+=delta}}dlg.close();team(steps)}
 }));
 refreshOptions=()=>{
  label.textContent=optionsTitle();
  options.querySelector('small').textContent=notice();
  options.lastElementChild.textContent=t('Neu beginnen','Restart','Reîncepe');
  share.textContent=socket?t('Teilen beenden','Stop sharing','Oprește partajarea'):t('QR-Code erstellen','Create QR code','Generează cod QR');
  const copy=qr.querySelector('button');if(copy)copy.textContent=t('Link kopieren','Copy link','Copiază linkul');
  options.querySelectorAll('input').forEach((input,i)=>{if(i<2){input.value=person(i);input.setAttribute('aria-label',person(i))}})
 };
 refreshOptions();render();publish()
}
window.hlmTeam=team;
if(/team\.html$/.test(location.pathname)&&/^#[0-9a-f]{48}$/.test(location.hash))team(null,location.hash.slice(1))
})();
