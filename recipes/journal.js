// Private cooking journal. Nothing from this store is added to a team broadcast.
(()=>{
const n=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const button=(text,action)=>{const b=n('button',text);b.type='button';b.onclick=action;return b};
const lang=()=>localStorage.getItem('dm-language')||'en';
const tr=l=>(de,en,ro)=>({de,en,ro})[l]||en;
const title=t=>t('Mein Kochtagebuch','My cooking journal','Jurnalul meu culinar');
const day=(d,l)=>new Date(d).toLocaleDateString(l,{day:'numeric',month:'long',year:'numeric'});
const privacy=t=>t('Nur in diesem Browser auf diesem Gerät. Wer ihn nutzt, kann Einträge lesen. Beim Löschen der Websitedaten gehen sie verloren.','Stored only in this browser on this device. Anyone using it can read entries. Clearing site data removes them.','Doar în acest browser pe acest dispozitiv. Oricine îl folosește poate citi jurnalul. Ștergerea datelor site-ului elimină jurnalul.');
const failure=t=>t('Speicher nicht verfügbar. Freien Platz und Browser-Einstellungen prüfen.','Storage unavailable. Check free space and browser settings.','Stocare indisponibilă. Verifică spațiul liber și setările browserului.');
let db;
function open(){
 if(!db)db=new Promise((ok,no)=>{
  const req=indexedDB.open('hlm-kitchen-journal',1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('entries',{keyPath:'id'});req.result.createObjectStore('photos')};
  req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)
 }).catch(e=>{db=null;throw e});
 return db
}
async function run(fn,write=false){
 const connection=await open();
 return new Promise((ok,no)=>{
  const tx=connection.transaction(['entries','photos'],write?'readwrite':'readonly');
  tx.onabort=()=>no(tx.error);let req;
  try{req=fn(tx.objectStore('entries'),tx.objectStore('photos'))}catch(e){tx.abort();no(e);return}
  tx.oncomplete=()=>ok(req?.result)
 })
}
const entries=async()=> (await run(a=>a.getAll())).sort((a,b)=>b.date-a.date);
const pictures=id=>run((a,p)=>p.get(id)).then(x=>x||[]);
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
 d.className='j83';head.className='head';body.className='pad';d.setAttribute('aria-label',heading);
 const close=button('×',()=>d.close());close.setAttribute('aria-label',t('Schließen','Close','Închide'));
 head.append(n('h2',heading),close);d.append(head,body);document.body.append(d);
 const clear=()=>{urls.splice(0).forEach(u=>URL.revokeObjectURL(u))};
 d.addEventListener('close',()=>{clear();d.remove()},{once:true});
 d.showModal();
 return {d,body,clear,image(blob){const img=n('img');img.alt=t('Mein Gericht','My dish','Preparatul meu');img.src=URL.createObjectURL(blob);urls.push(img.src);return img}}
}
async function compress(file){
 const img=new Image(),url=URL.createObjectURL(file);
 try{
  img.src=url;await img.decode();
  const c=n('canvas'),s=Math.min(1,1440/Math.max(img.naturalWidth,img.naturalHeight));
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
  try{await run((a,p)=>{a.put(data);p.put(photos,data.id)},true)}
  catch{message.textContent=failure(t);save.disabled=false;return}
  d.close();if(saved)saved();else historyView(l,data.id)
 }
}

function historyView(l=lang(),highlight){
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
    card.append(n('small',day(r.date,l)));
    for(const x of r.dishes){
     card.append(n('h3',x.title+' × '+x.count));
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
    if(window.hlmShare)card.append(hlmShare.control(async()=>{
     const items=r.dishes.map(x=>({title:x.title,url:hlmShare.recipe(x.slug)}));
     return {items,privateEntry:true,photos:r.images?await pictures(r.id).catch(()=>[]):[]}
    },l));
    card.append(button(t('Bearbeiten','Edit','Editează'),async()=>{try{edit(r,l,await pictures(r.id),render)}catch{status.textContent=failure(t)}}),
     button(t('Löschen','Delete','Șterge'),async()=>{
      if(!confirm(t('Eintrag samt Fotos löschen?','Delete entry and photos?','Ștergi însemnarea și fotografiile?')))return;
      try{await run((a,p)=>{a.delete(r.id);p.delete(r.id)},true);render()}catch{status.textContent=failure(t)}
     }))
   }
  }catch{status.textContent=failure(t)}
 }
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
  if(old){edit(old,l,await pictures(old.id));return}
 }catch{}
 edit(entry,l)
}
window.hlmJournal={draft,finish,remind,access};
const holder=document.getElementById('journal83');
if(holder){
 const render=()=>holder.replaceChildren(access());
 render();document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(render,0)))
}
})();