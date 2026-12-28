// Private cooking journal. Nothing from this store is added to a team broadcast.
(()=>{
const n=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const button=(text,action)=>{const b=n('button',text);b.type='button';b.onclick=action;return b};
const lang=()=>localStorage.getItem('dm-language')||'en';
const tr=l=>(de,en,ro)=>({de,en,ro})[l]||en;
const title=t=>t('Mein Kochtagebuch','My cooking journal','Jurnalul meu culinar');
const day=(d,l)=>new Date(d).toLocaleDateString(l,{day:'numeric',month:'long',year:'numeric'});
const privacy=t=>owner()?t('Du speicherst Einträge und Fotos privat in deinem Konto. Den Abgleich siehst du unter Masa mea.','Private journal including photos. Check sync in Masa mea.','Jurnal privat cu fotografii. Verifică sincronizarea în Masa mea.'):t('Nur in diesem Browser auf diesem Gerät. Wer ihn nutzt, kann Einträge lesen. Beim Löschen der Websitedaten gehen sie verloren.','Stored only in this browser on this device. Anyone using it can read entries. Clearing site data removes them.','Doar în acest browser pe acest dispozitiv. Oricine îl folosește poate citi jurnalul. Ștergerea datelor site-ului elimină jurnalul.');
const failure=t=>t('Speicher nicht verfügbar. Freien Platz und Browser-Einstellungen prüfen.','Storage unavailable. Check free space and browser settings.','Stocare indisponibilă. Verifică spațiul liber și setările browserului.');
// Guest entries stay in the original database. Signed-in data is partitioned by uid.
const owner=()=>window.hlmFavourites?.owner()||'';
const dbs=new Map();
function open(uid=owner()){
 if(!dbs.has(uid))dbs.set(uid,new Promise((ok,no)=>{
  const req=indexedDB.open('hlm-kitchen-journal'+(uid?'-'+uid:''),1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('entries',{keyPath:'id'});req.result.createObjectStore('photos')};
  req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)
 }).catch(e=>{dbs.delete(uid);throw e}));
 return dbs.get(uid)
}
async function run(fn,write=false,uid=owner()){
 const connection=await open(uid);
 return new Promise((ok,no)=>{
  const tx=connection.transaction(['entries','photos'],write?'readwrite':'readonly');
  tx.onabort=()=>no(tx.error);let req;
  try{req=fn(tx.objectStore('entries'),tx.objectStore('photos'))}catch(e){tx.abort();no(e);return}
  tx.oncomplete=()=>ok(req?.result)
 })
}
const records=uid=>run(a=>a.getAll(),false,uid);
const entries=async(uid=owner())=>(await records(uid)).filter(r=>r.id!=='@profile'&&!r.wine92&&!r.menu103&&!r.removed).sort((a,b)=>b.date-a.date);
const pictures=(id,uid=owner())=>run((a,p)=>p.get(id),false,uid).then(x=>x||[]);
const changed=()=>window.dispatchEvent(new Event('masa-change'));
async function saveRow(data,photos,uid){
 if(uid!==owner())throw Error('account changed');
 if(uid&&photos.reduce((sum,b)=>sum+b.size,0)>8500000)throw Error('size');
 const row=uid?{...data,revision:crypto.randomUUID(),pending:true}:data;
 await run((a,p)=>{a.put(row);p.put(photos,row.id)},true,uid);
 if(uid)changed()
}
const asURL=blob=>new Promise((resolve,reject)=>{
 const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)
});
const fromURL=s=>{
 if(typeof s!=='string'||!s.startsWith('data:image/jpeg;base64,'))throw Error('image');
 return new Blob([Uint8Array.from(atob(s.split(',')[1]),x=>x.charCodeAt(0))],{type:'image/jpeg'})
};
const item=id=>id==='@profile'?'profile':'journal:'+id;
function apply(uid,id,revision,row,images){
 return run((a,p)=>{
  const req=a.get(id);
  req.onsuccess=()=>{
   if(uid!==owner()||req.result?.revision!==revision)return;
   if(row){a.put(row);if(images)p.put(images,id)}
   else{a.delete(id);p.delete(id)}
  }
 },true,uid)
}
async function reconcile91(uid,token,rest){
 const table='masa_private91',query=table+'?owner_id=eq.'+uid;
 const guard=()=>{if(!uid||uid!==owner())throw Error('account changed')};
 const local=new Map((await records(uid)).map(r=>[item(r.id),r]));
 const remote=new Map();
 for(let offset=0;;){
  guard();const rows=await rest(query+'&select=item,revision&order=item.asc&limit=100&offset='+offset,token);
  for(const r of rows)remote.set(r.item,r.revision);
  offset+=rows.length;if(rows.length<100)break
 }
 for(const key of new Set([...local.keys(),...remote.keys()])){
  guard();
  const old=local.get(key),rev=remote.get(key),id=key==='profile'?'@profile':key.slice(8);
  const url=query+'&item=eq.'+encodeURIComponent(key);
  if(old?.pending){
   if(old.removed){
    await rest(url,token,'DELETE');await apply(uid,id,old.revision);continue
   }
   const {pending,revision,...data}=old;
   const photos=await Promise.all((await pictures(id,uid)).map(asURL));guard();
   if((await run(a=>a.get(id),false,uid))?.revision!==revision)continue;
   await rest(table+'?on_conflict=owner_id,item',token,'POST',{owner_id:uid,item:key,revision,payload:{data,photos}});
   await apply(uid,id,revision,{...data,revision});continue
  }
  if(!rev){await apply(uid,id,old.revision);continue}
  if(old?.revision===rev)continue;
  const [rec]=await rest(url+'&select=revision,payload',token);guard();
  if(!rec)continue;
  const {data,photos}=rec.payload;
  if(data.id!==id||(!Array.isArray(data.dishes)&&key!=='profile')||!Array.isArray(photos)||photos.length>3)throw Error('record');
  await apply(uid,id,old?.revision,{...data,pending:false,removed:false,revision:rec.revision},photos.map(fromURL))
 }
 guard();
 document.querySelectorAll('dialog.j83[open]').forEach(d=>d.dispatchEvent(new Event('synced91')));
 window.dispatchEvent(new Event('journal91'));await profile91(uid)
}
async function clear91(uid){
 if(uid)await run((a,p)=>{a.clear();p.clear()},true,uid)
}
async function profile91(uid,force=false){
 const host=document.getElementById('profile91');if(!host)return;
 if(!uid||owner()!==uid){if(!owner())host.replaceChildren();return}
 const [current,guest]=await Promise.all([run(a=>a.get('@profile'),false,uid),records('')]);
 if(owner()!==uid||(!force&&host.querySelector('details[open]')))return;
 const t=tr(lang()),data=current&&!current.removed?current:{};
 const section=n('details'),head=n('summary'),form=n('form'),name=n('input'),locale=n('select'),file=n('input'),avatar=n('img'),status=n('p');
 head.append(n('span',data.name||t('Mein Profil','My profile','Profilul meu')));
 let photo=data.photo||'';
 function display(){avatar.onerror=()=>{avatar.onerror=null;avatar.src='/rebstock.svg'};avatar.src=photo||'/rebstock.svg'}
 avatar.alt='';display();head.prepend(avatar);
 function field(txt,x){const label=n('label',txt);label.append(x);form.append(label)}
 name.maxLength=70;name.autocomplete='nickname';name.value=data.name||'';
 field(t('Anzeigename','Display name','Nume afișat'),name);
 for(const [key,value] of [['de','Deutsch'],['en','English'],['ro','Română']])locale.add(new Option(value,key));
 locale.value=data.language||lang();field(t('Bevorzugte Sprache','Preferred language','Limba preferată'),locale);
 file.type='file';file.accept='image/*';field(t('Profilbild','Profile photo','Fotografie de profil'),file);
 const consent=n('input');consent.type='checkbox';consent.checked=!!(photo&&data.share96);consent.style.cssText='width:22px;height:22px;vertical-align:middle;accent-color:#922655';
 const opt=n('label');opt.append(consent,' ',t('Profilfoto für öffentliche Beiträge erlauben. Du entscheidest bei jedem Beitrag einzeln. Ausschalten und Speichern entfernt es nach dem Abgleich auch bei älteren Beiträgen.','Allow profile photo on public posts. Choose separately for each post. Turn off and save to remove it from previous posts after sync.','Permite fotografia la postări publice. Alegi pentru fiecare mesaj. Dezactivează și salvează pentru a o elimina după sincronizare și din postările vechi.'));form.append(opt);
 const submit=n('button',t('Profil speichern','Save profile','Salvează profilul'));
 submit.type='submit';file.onchange=async()=>{
  if(!file.files[0])return;
  submit.disabled=true;
  try{photo=await asURL(await compress(file.files[0],320));consent.checked=false;display()}
  catch{status.textContent=failure(t)}finally{submit.disabled=false;file.value=''}
 };
 form.append(button(t('Foto entfernen','Remove photo','Elimină fotografia'),()=>{photo='';consent.checked=false;display()}),submit);
 form.onsubmit=async e=>{
  e.preventDefault();submit.disabled=true;
  try{
   await saveRow({id:'@profile',name:name.value.trim(),language:locale.value,photo,share96:photo&&consent.checked?(photo===data.photo&&data.share96||crypto.randomUUID()):null},[],uid);
   if(locale.value!==lang())document.querySelector('[data-lang="'+locale.value+'"]')?.click();
   await profile91(uid,true)
  }catch{submit.disabled=false;status.textContent=failure(t)}
 };
 section.append(head,n('p',t('Dein Profil bleibt privat. Ein Foto kannst du separat freigeben.','Your profile is private. Photo sharing is optional.','Profilul este privat. Poți permite afișarea fotografiei.')),form,status);
 if(window.hlmPass93)section.append(window.hlmPass93(uid));
 const imported=new Set((await records(uid)).map(r=>r.id));
 if(owner()!==uid)return;
 const remaining=guest.filter(r=>r.id!=='@profile'&&!r.removed&&!imported.has(r.id));
 if(remaining.length){
  const copy=button(t('Gastdaten kopieren','Copy guest data','Copiază datele locale')+' · '+remaining.length,async()=>{
   if(!confirm(t('Lokale Menüs, Tagebucheinträge, Fotos und Weinbewertungen in dein Konto kopieren? Das Original bleibt auf diesem Gerät.','Copy guest menus, journal entries, photos and wine ratings to your account? Originals stay on this device.','Copiezi în cont meniurile, însemnările locale, pozele și evaluările de vin? Originalele rămân aici.')))return;
   copy.disabled=true;
   try{
    for(const entry of remaining){
     if(await run(a=>a.get(entry.id),false,uid))continue;
     await saveRow(entry,await pictures(entry.id,''),uid)
    }
    copy.remove();status.textContent=t('Kopiert.','Copied.','Copiat.')
   }catch{status.textContent=failure(t);copy.disabled=false}
  });
  section.append(copy)
 }
 if(!force&&data.language&&['de','en','ro'].includes(data.language)&&localStorage.getItem('pref91:'+uid)!==data.language){
  localStorage.setItem('pref91:'+uid,data.language);
  if(lang()!==data.language)document.querySelector('[data-lang="'+data.language+'"]')?.click()
 }
 host.dataset.uid=uid;host.replaceChildren(section)
}
window.addEventListener('storage',e=>{if(e.key==='masa-session89'||!e.key)invalidate91()});
function invalidate91(){
 window.dispatchEvent(new Event('journal91'));
 document.querySelectorAll('dialog.j83').forEach(d=>{if(d.dataset.uid!==owner())d.close()});
 document.querySelectorAll('.hint83').forEach(x=>x.remove());
 const host=document.getElementById('profile91');if(host&&host.dataset.uid!==owner())host.replaceChildren()
}
function dishes(steps){
 const map=new Map();
 for(const s of steps)if(!map.has(s.slug))map.set(s.slug,{slug:s.slug,title:s.title,count:s.count,notes:'',next:'',taste:''});
 return [...map.values()]
}
const minutes=ms=>Number.isFinite(ms)&&ms>0?Math.max(1,Math.round(ms/60000)):'';
function draft(steps,start,span,people='',id=crypto.randomUUID(),date=Date.now()){
 return {id,date,dishes:dishes(steps),people,wine:'',plan:minutes(span),actual:minutes(date-start)}
}
const css=n('style',`
dialog.j83{box-sizing:border-box;width:min(630px,96vw);max-width:96vw;max-height:92dvh;background:#171c22;color:#f8f2e7;border:1px solid #d5bc83;border-radius:16px;padding:0;overscroll-behavior:contain;font:16px/1.5 system-ui;overflow:auto}
.j83::backdrop{background:#071017d9}
.j83 .pad{padding:16px}.j83 .head{padding:12px 16px;position:sticky;top:0;background:#123c38;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px}
.j83 h2,.j83 h3{margin:0;color:#e5ca86;font:600 23px/1.25 Georgia}.j83 h3{font-size:20px}
.j83 article{margin:14px 0;background:#252c33;border-left:3px solid #a93c6b;border-radius:9px;padding:15px;overflow-wrap:anywhere}
.j83 small{display:block;color:#ced6cf;font:14px/1.5 system-ui}.j83 label{display:block;margin:12px 0}
.j83 input,.j83 textarea,.j83 button,.book83{box-sizing:border-box;font:inherit;color:#fff4db;background:#203d32;border:1px solid #c9ab72;border-radius:8px;min-height:44px;padding:9px;max-width:100%}
.j83 input,.j83 textarea{display:block;width:100%;margin:5px 0;background:#171c22}.j83 textarea{min-height:74px}
.j83 button,.book83{cursor:pointer;margin:4px 6px 4px 0}.j83 button:disabled{opacity:.55}.j83 .save{background:#79234a;font-weight:600}
.j83 .pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.j83 .pair label{min-width:0}
.j83 img{display:block;width:100%;max-height:38vh;object-fit:contain;border-radius:10px}
.j83 p,.hint83{white-space:pre-wrap;overflow-wrap:anywhere}.j83 [role=status]{color:#ffcb98}
.hint83{background:#203d32;border-left:3px solid #e6c688;padding:10px 12px;color:#fff4db;margin:10px 0;border-radius:6px;font:16px/1.5 system-ui}.hint83 summary{cursor:pointer;color:#ecd5a4;font-weight:600}
`);document.head.append(css);
function modal(t,heading){
 const d=n('dialog'),head=n('div'),body=n('div'),urls=[];
 d.dataset.uid=owner();d.className='j83';head.className='head';body.className='pad';d.setAttribute('aria-label',heading);
 const close=button('×',()=>d.close());close.setAttribute('aria-label',t('Schließen','Close','Închide'));
 head.append(n('h2',heading),close);d.append(head,body);document.body.append(d);
 const clear=()=>{urls.splice(0).forEach(u=>URL.revokeObjectURL(u))};
 d.addEventListener('close',()=>{clear();d.remove()},{once:true});
 d.showModal();
 return {d,body,clear,image(blob){const img=n('img');img.alt=t('Mein Gericht','My dish','Preparatul meu');img.src=URL.createObjectURL(blob);urls.push(img.src);return img}}
}
async function compress(file,size=1440){
 const img=new Image(),url=URL.createObjectURL(file);
 try{
  img.src=url;await img.decode();
  const c=n('canvas'),s=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
  c.width=Math.max(1,Math.round(img.naturalWidth*s));c.height=Math.max(1,Math.round(img.naturalHeight*s));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return await new Promise((ok,no)=>c.toBlob(blob=>blob?ok(blob):no(Error()),'image/jpeg',.84))
 }finally{URL.revokeObjectURL(url)}
}
function edit(entry,l,photos=[],saved){
 const t=tr(l),{d,body,clear,image}=modal(t,'Jurnalul meu culinar'),form=n('form'),message=n('p');
 message.setAttribute('role','status');
 body.append(n('strong',day(entry.date,l)),n('small',privacy(t)),form);
 function field(parent,name,value='',kind='text',limit=140){
  const label=n('label',name),x=n(kind==='textarea'?'textarea':'input');
  if(kind!=='textarea')x.type=kind;
  if(kind==='number'){x.min=0;x.max=525600}else x.maxLength=limit;
  x.value=value;label.append(x);parent.append(label);return x
 }
 const dishFields=entry.dishes.map(r=>{
  const card=n('article');form.append(card);card.append(n('h3',r.title+' × '+r.count));
  const taste=field(card,t('Wie hat es geschmeckt?','How did it taste?','Cum a fost la gust?'),r.taste,'textarea',600);
  const next=field(card,t('Was mache ich nächstes Mal anders?','What will I change next time?','Ce schimb data viitoare?'),r.next,'textarea',1000);
  const notes=field(card,t('Meine Notizen','My notes','Notițele mele'),r.notes,'textarea',1500);
  return ()=>({...r,taste:taste.value.trim(),next:next.value.trim(),notes:notes.value.trim()})
 });
 if(entry.memory107){
  const mem=entry.memory107;
  const note=field(form,t('Meine Erinnerung','My memory','Amintirea mea'),mem.notes,'textarea',1500);
  const next=field(form,t('Nächstes Dinner','Next dinner','Cina viitoare'),mem.next,'textarea',1000);
  const remove=mem.photo?button(t('Dinnerfoto aus meiner Kopie entfernen','Remove photo from my copy','Elimină fotografia din copia mea'),()=>{removed=true;remove.disabled=true}):null;
  let removed=false;if(remove)form.append(remove);
  const original=entry;entry={...original};
  form.addEventListener('submit',()=>{entry.memory107={...mem,notes:note.value.trim(),next:next.value.trim(),photo:removed?'':mem.photo}})
 }
 const pair=n('div');pair.className='pair';form.append(pair);
 const plan=field(pair,t('Geplant (Min.)','Planned (min)','Planificat (min)'),entry.plan,'number');
 const actual=field(pair,t('Tatsächlich (Min.)','Actual (min)','Durată (min)'),entry.actual,'number');
 const delta=n('small');form.append(delta);
 function compare(){delta.textContent=plan.value&&actual.value?t('Abweichung','Difference','Diferență')+' · '+(+actual.value>+plan.value?'+':'')+(actual.value-plan.value)+' min':''}
 pair.oninput=compare;compare();
 form.append(n('small',t('Gesamtdauer einschließlich Pausen. Du kannst beide Werte korrigieren.','Elapsed time includes breaks. Both values are editable.','Durata include pauzele. Poți corecta ambele valori.')));
 const people=field(form,t('Mit wem habe ich gekocht?','Who cooked with me?','Cu cine am gătit?'),entry.people);
 const wine=field(form,t('Welchen Wein haben wir getrunken?','Which wine did we drink?','Ce vin am băut?'),entry.wine);
 const list=n('datalist');list.id='wine-'+crypto.randomUUID();wine.setAttribute('list',list.id);form.append(list);
 wine.onfocus=async()=>{
  const read=window.dmKitchen?.read;if(!read||list.children.length)return;
  try{
   const [records,wines]=await Promise.all([read('taste_entries?select=id,title&published=eq.true'),read('rpc/wine_guide62').catch(()=>read('rpc/wine_guide54'))]);
   for(const w of wines){const name=records.find(e=>String(e.id)===String(w.id))?.title;if(name)list.append(n('option',name+(w.vintage&&!name.includes(w.vintage)?' · '+w.vintage:'')))}
  }catch{}
 };
 const files=field(form,t('Fotos vom Ergebnis (bis zu 3)','Photos of the result (up to 3)','Fotografii (cel mult 3)'),'','file');
 files.accept='image/*';files.multiple=true;
 const gallery=n('div'),save=n('button',t('Eintrag speichern','Save entry','Salvează'));save.className='save';save.type='submit';
 function draw(){clear();gallery.replaceChildren();photos.forEach((blob,i)=>gallery.append(image(blob),button(t('Foto entfernen','Remove photo','Elimină fotografia'),()=>{photos.splice(i,1);draw()})));files.disabled=photos.length>=3}
 draw();
 files.onchange=async()=>{
  const selected=[...files.files];files.value='';files.disabled=save.disabled=true;message.textContent='';
  try{
   if(photos.length+selected.length>3){message.textContent=t('Maximal drei Fotos.','Up to three photos.','Cel mult trei fotografii.');return}
   for(const f of selected)photos.push(await compress(f))
  }catch{message.textContent=t('Bild nicht lesbar. Bitte JPEG versuchen.','Cannot read image. Try JPEG.','Încearcă o imagine JPEG.')}
  finally{save.disabled=false;if(d.open)draw()}
 };
 form.append(gallery,message,save,button(t('Schließen','Close','Închide'),()=>d.close()));
 form.onsubmit=async e=>{
  e.preventDefault();if(save.disabled)return;save.disabled=true;
  const data={...entry,dishes:dishFields.map(get=>get()),people:people.value.trim(),wine:wine.value.trim(),plan:plan.value,actual:actual.value,images:photos.length};
  try{await saveRow(data,photos,d.dataset.uid)}
  catch{message.textContent=failure(t);save.disabled=false;return}
  d.close();if(saved)saved();else historyView(l,data.id)
 }
}

function repeat107(data){
 const date=new Date();date.setDate(date.getDate()+1);date.setHours(19,0,0,0);
 sessionStorage.setItem('hlm-apply81',JSON.stringify({ids:data.ids,sides:data.sides||[],optional:!!data.optional,people:Math.min(100,Math.max(1,data.people||1)),date:date.toISOString()}));
 location.href=new URL('../menu/index.html?dinner=1',document.baseURI).href
}
function historyView(l=lang(),highlight,focusId){
 const t=tr(l),{d,body,image,clear}=modal(t,title(t)),status=n('p'),cards=n('div');
 status.setAttribute('role','status');
 body.append(n('small',privacy(t)),status,cards);
 async function render(){
  try{
   const rows=await entries();
   clear();cards.replaceChildren();
   status.textContent=!rows.length?t('Nach dem letzten Kochschritt kannst du hier deinen ersten Eintrag speichern.','Finish a recipe to save your first entry.','Încheie o rețetă pentru prima însemnare.'):highlight?t('✓ Gespeichert','✓ Saved','✓ Salvat'):'';
   highlight=null;
   for(const r of rows){
    const card=n('article');cards.append(card);
    if(focusId&&r.id===focusId){focusId=null;card.style.scrollMarginTop='76px';card.tabIndex=-1;requestAnimationFrame(()=>{if(card.isConnected){card.scrollIntoView({block:'start'});card.focus({preventScroll:true})}})}
    card.append(n('small',day(r.date,l)));
    const memory=r.memory107;
    if(memory){
     if(memory.photo?.startsWith('data:image/jpeg;base64,')){
      const pic=n('img');pic.alt=t('Dinnerfoto','Dinner photo','Fotografia cinei');pic.loading='lazy';pic.style.cssText='max-width:100%;max-height:350px;border-radius:8px';pic.src=memory.photo;card.append(pic)
     }
     if(memory.notes)card.append(n('p',memory.notes));
     if(memory.next)card.append(n('p',t('Nächstes Dinner','Next dinner','Cina viitoare')+' · '+memory.next));
     if(memory.ids?.length)card.append(button(t('Dinner wiederholen','Repeat dinner','Repetă cina'),()=>repeat107(memory)))
    }
    for(const [index,x] of r.dishes.entries()){
     card.append(n('h3',x.title+' × '+x.count));
     const score=memory?.ratings?.[index];if(score?.count)card.append(n('small','★ '+score.average+'/5 · '+score.count+'×'));
     if(x.taste)card.append(n('p',x.taste));
     if(x.next)card.append(n('p',t('Nächstes Mal','Next time','Data viitoare')+' · '+x.next));
     if(x.notes)card.append(n('p',x.notes))
    }
    const meta=[];
    if(r.plan!=='')meta.push(t('Geplant','Planned','Planificat')+' '+r.plan+' min');
    if(r.actual!=='')meta.push(t('Tatsächlich','Actual','Durată')+' '+r.actual+' min');
    if(r.people)meta.push(r.people);
    if(r.wine)meta.push(r.wine);
    card.append(n('small',meta.join(' · ')));
    if(r.images){
     const details=n('details');details.append(n('summary',t('Fotos','Photos','Fotografii')+' · '+r.images));card.append(details);
     details.ontoggle=async()=>{if(details.open&&details.children.length===1)try{const blobs=await pictures(r.id);if(details.isConnected)for(const b of blobs)details.append(image(b))}catch{status.textContent=failure(t)}}
    }
    if(window.hlmShare&&!memory)card.append(hlmShare.control(async()=>{
     const items=r.dishes.map(x=>({title:x.title,url:hlmShare.recipe(x.slug)}));
     return {items,privateEntry:true,photos:r.images?await pictures(r.id).catch(()=>[]):[]}
    },l));
    card.append(button(t('Bearbeiten','Edit','Editează'),async()=>{try{edit(r,l,await pictures(r.id),render)}catch{status.textContent=failure(t)}}),
     button(t('Löschen','Delete','Șterge'),async()=>{
      if(!confirm(t('Eintrag samt Fotos löschen?','Delete entry and photos?','Ștergi însemnarea și fotografiile?')))return;
      try{if(d.dataset.uid!==owner())return;if(owner())await saveRow({id:r.id,removed:true},[],owner());else await run((a,p)=>{a.delete(r.id);p.delete(r.id)},true);render()}catch{status.textContent=failure(t)}
     }))
   }
  }catch{status.textContent=failure(t)}
 }
 d.addEventListener('synced91',()=>{if(d.open&&d.dataset.uid===owner()&&!d.querySelector('details[open]'))render()});
 render()
}
function access(l=lang()){
 const b=button('◇  '+title(tr(l)),()=>historyView(l));b.className='book83';return b
}
async function remind(host,steps,l=lang()){
 const token=crypto.randomUUID();host.dataset.tip=token;host.replaceChildren();
 const t=tr(l);
 try{
  const rows=await entries();
  if(host.dataset.tip!==token)return;
  for(const dish of dishes(steps)){
   const row=rows.find(r=>r.dishes.some(x=>x.slug===dish.slug&&(x.next||x.notes||x.taste)));
   const last=row?.dishes.find(x=>x.slug===dish.slug);
   if(!last||!(last.next||last.notes||last.taste))continue;
   const box=n('details');box.className='hint83';
   box.append(n('summary',t('Beim letzten Mal','Last time','Ultima dată')+' · '+dish.title));
   if(last.next)box.append(n('p',last.next));
   if(last.notes)box.append(n('p',last.notes));
   if(last.taste)box.append(n('p',last.taste));
   box.open=!!last.next;host.append(box)
  }
 }catch{}
}
async function finish(entry,l=lang()){
 try{
  const old=await run(a=>a.get(entry.id));
  if(old&&!old.removed){edit(old,l,await pictures(old.id));return}
 }catch{}
 edit(entry,l)
}
const wines={
 list:async uid=>(await records(uid)).filter(r=>r.wine92&&!r.removed),
 save:async(row,uid,remove)=>{
  if(uid!==owner()||!row.id.startsWith('wine92-'))throw Error('account changed');
  if(remove&&!uid)await run((a,p)=>{a.delete(row.id);p.delete(row.id)},true,'');
  else await saveRow(remove?{id:row.id,removed:true}:row,[],uid)
 }
};
const menus={
 owner,
 list:async(uid=owner())=>(await records(uid)).filter(r=>r.menu103&&r.id.startsWith('menu103-')&&!r.removed).sort((a,b)=>b.date-a.date),
 save:async(row,uid,remove=false)=>{
  if(owner()!==uid||!row.id.startsWith('menu103-')||!row.menu103)throw Error('account changed');
  if(remove&&!uid)await run((a,p)=>{a.delete(row.id);p.delete(row.id)},true,'');
  else await saveRow(remove?{id:row.id,removed:true}:row,[],uid);
  window.dispatchEvent(new Event('journal91'))
 }
};
async function overview109(uid){
 if(uid!==owner())throw Error('account changed');
 const all=(await records(uid)).filter(x=>!x.removed&&x.id!=='@profile');
 const rows=all.filter(x=>!x.wine92&&!x.menu103&&Array.isArray(x.dishes)).sort((a,b)=>b.date-a.date);
 const recent=await Promise.all(rows.slice(0,3).map(async r=>{
  let photo=r.memory107?.photo;
  if(!photo&&r.images){const [first]=await pictures(r.id,uid);if(first)photo=await asURL(first)}
  return {id:r.id,date:r.date,name:r.dishes.map(x=>x.title).join(' · '),photo:photo?.startsWith('data:image/jpeg;base64,')?photo:null}
 }));
 const ranked=all.filter(r=>r.wine92&&r.bottle&&Number.isInteger(r.score)&&r.score>=1&&r.score<=5).sort((a,b)=>b.score-a.score||b.date-a.date);
 return {recent,ranking:ranked.slice(0,3).map(r=>({name:r.bottle.title,slug:r.bottle.slug,score:r.score})),dishes:rows.reduce((n,r)=>n+r.dishes.length,0),dinners:rows.filter(r=>r.memory107).length,wines:ranked.length,menus:all.filter(r=>r.menu103).length}
}
async function stats115(uid){
 if(uid!==owner())throw Error();
 const rows=(await records(uid)).filter(x=>!x.removed&&!x.wine92&&!x.menu103&&Array.isArray(x.dishes));
 if(uid!==owner())throw Error();
 const dishes=new Map();let total=0,paired=0,delta=0,month=0;
 for(const r of rows){
  if(new Date(r.date).toDateString().slice(4,7)===new Date().toDateString().slice(4,7)&&new Date(r.date).getFullYear()===new Date().getFullYear())month++;
  for(const d of r.dishes)if(d.title)dishes.set(d.title,(dishes.get(d.title)||0)+1);
  if(+r.actual>0){total+=+r.actual;if(+r.plan>0){paired++;delta+=r.actual-r.plan}}
 }
 return {count:rows.length,month,total,paired,delta,distinct:dishes.size,top:[...dishes].sort((a,b)=>b[1]-a[1]).slice(0,3)}
}
window.hlmJournal={stats115,overview109,open109:id=>historyView(lang(),null,id),menus,wines,draft,finish,remind,access,reconcile91,profile91,clear91,invalidate91,pending:async uid=>(await records(uid)).some(r=>r.pending)};
const holder=document.getElementById('journal83');
if(holder){
 const render=()=>holder.replaceChildren(access());
 render();document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(render,0)))
}
})();