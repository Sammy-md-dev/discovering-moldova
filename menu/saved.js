(()=>{
const api=window.hlmJournal.menus;
const t=(de,en,ro)=>({de,en,ro})[localStorage.getItem('dm-language')]||en;
const n=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const button=(txt,fn)=>{const b=n('button',txt);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn()}catch{alert(t('Speichern fehlgeschlagen. Bitte Konto und Speicher prüfen.','Could not save. Check account and storage.','Salvarea a eșuat. Verifică profilul și spațiul.'))}finally{b.disabled=false}};return b};
const title=()=>t('Meine Menüs','My menus','Meniurile mele');
const hub=document.getElementById('menus103');
const link=(text,path)=>{const a=n('a',text);a.href=path;return a};
const privacy=uid=>uid?t('Privat · Abgleich über Masa mea','Private · Sync via Masa mea','Privat · Sincronizare prin Masa mea'):t('Ohne Anmeldung nur in diesem Browser gespeichert.','Signed out · saved in this browser only.','Fără cont, salvare doar în acest browser.');
let generation=0;
async function draw(){
 const version=++generation,uid=api.owner();
 if(hub.dataset.user!==uid)hub.replaceChildren();
 hub.dataset.user=uid;
 const rows=await api.list(uid);
 if(version!==generation||uid!==api.owner())return;
 const bar=n('div');bar.className='links';bar.append(link(t('＋ Neues Menü','＋ New menu','＋ Meniu nou'),'../menu/index.html?new=1'));
 hub.replaceChildren(n('h2',title()+' · '+rows.length),bar,n('small',privacy(uid)));
 for(const row of rows){
  const card=n('article'),buttons=n('div');buttons.className='links';
  const date=new Date(row.day+'T'+row.time);
  card.append(n('h3',row.name),n('small',[row.people+' '+t('Personen','people','persoane'),isNaN(date)?'':date.toLocaleString(document.documentElement.lang||'en',{dateStyle:'medium',timeStyle:'short'}),row.pending?t('Abgleich ausstehend','Sync pending','Sincronizare în așteptare'):''].filter(Boolean).join(' · ')));
  const list=n('ul');
  for(const dish of [...row.dishes,...(row.sides||[])])list.append(n('li',dish.title+' · '+dish.count+' '+t('Port.','serv.','porții')));
  card.append(list);
  buttons.append(button(t('Im Planer öffnen','Open in planner','Deschide în planificator'),()=>{
   if(uid!==api.owner())return;
   sessionStorage.setItem('open-menu103',JSON.stringify({id:row.id,uid}));
   location.href='../menu/index.html?saved=1'
  }),button(t('Löschen','Delete','Șterge'),async()=>{
   if(confirm(t('Gespeichertes Menü löschen?','Delete saved menu?','Ștergi meniul?')+'\n'+row.name))await api.save(row,uid,true)
  }));card.append(buttons);hub.append(card)
 }
}
if(hub){
 const refresh=()=>draw().catch(()=>{hub.textContent=t('Menüs nicht verfügbar.','Menus unavailable.','Meniuri indisponibile.')});
 for(const type of ['masa88','journal91','pageshow','storage'])window.addEventListener(type,refresh);
 document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(refresh,0)));refresh();return
}
const uid=api.owner();
let current=null,name='',message='',missing=false;
const check=()=>{if(uid!==api.owner()){sessionStorage.removeItem('open-menu103');location.replace('./index.html?new=1')}};
for(const e of ['storage','pageshow','masa88'])window.addEventListener(e,check);
window.savedMenus103={
 async restore(c,selected,modules){
  const ref=JSON.parse(sessionStorage.getItem('open-menu103')||'null');
  current=ref&&uid===ref.uid&&(await api.list(uid)).find(r=>r.id===ref.id);
  if(!current||uid!==api.owner()){message=t('Menü nicht verfügbar. Bitte über Masa mea erneut öffnen.','Menu unavailable. Reopen from Masa mea.','Meniu indisponibil. Redeschide din Masa mea.');return false}
  name=current.name;
  for(const d of current.dishes){
   if(c.recipes.some(r=>r.id===d.id&&r.base_servings)&&c.rows.some(x=>x.recipe_id===d.id))selected.set(d.id,d.count);else missing=true
  }
  for(const m of current.sides){
   if(c.components.some(x=>x.id===m.id)&&c.links.some(l=>l.component_id===m.id&&selected.has(l.recipe_id)))modules.set(m.id,m.count);else missing=true
  }
  localStorage.setItem('hlm-guests',String(current.people));
  if(restoreMenu103(current.day,current.time))message=t('Vergangener Termin – morgen vorgeschlagen.','Past date – tomorrow suggested.','Data a trecut. Am propus ziua de mâine.');
  if(missing)message=t('Einige Gerichte sind nicht mehr verfügbar. Bitte als Kopie speichern.','Some dishes are unavailable. Save as a copy.','Unele preparate nu mai sunt disponibile. Salvează o copie.');
  return current.optional
 },
 controls(snapshot,hasDishes){
  const panel=n('section');panel.className='save103';panel.id='save103';
  panel.append(link(title()+' →','../masa-mea/index.html#menus103'));
  const status=n('p',message);status.setAttribute('role','status');
  if(hasDishes){
   const label=n('label',t('Menüname','Menu name','Numele meniului')),input=n('input');input.type='text';input.value=name;input.maxLength=80;input.placeholder=t('z. B. Neujahrsessen','e.g. New Year’s dinner','De exemplu, cina de Anul Nou');input.oninput=()=>{name=input.value;message='';status.textContent=''};label.append(input);panel.append(label);
   async function save(copy){
    if(!name.trim()){input.focus();status.textContent=t('Bitte einen Namen eingeben.','Enter a name.','Introdu un nume.');return}
    const data=snapshot();if(!data.dishes.length)return;
    if(!data.day||!data.time){status.textContent=t('Bitte Serviertag und Uhrzeit prüfen.','Check serving date and time.','Verifică data și ora.');return}
    const rows=await api.list(uid);
    if(!copy&&current){
     const latest=rows.find(x=>x.id===current.id);
     if(!latest||latest.date!==current.date){status.textContent=t('Menü inzwischen geändert. Bitte Kopie speichern.','Menu changed. Save a copy.','Meniu modificat. Salvează o copie.');return}
    }
    const row={...data,id:copy||!current?'menu103-'+crypto.randomUUID():current.id,menu103:true,date:Date.now(),name:name.trim()};
    if(copy&&current?.name===row.name)row.name=(row.name.slice(0,69)+' · '+t('Kopie','Copy','Copie'));
    await api.save(row,uid);current=row;missing=false;name=row.name;
    sessionStorage.setItem('open-menu103',JSON.stringify({id:row.id,uid}));
    message='✓ '+t('Gespeichert','Saved','Salvat')+' · '+name;
    panel.replaceWith(window.savedMenus103.controls(snapshot,true))
   }
   if(!missing)panel.append(button(current?t('Menü aktualisieren','Update menu','Actualizează meniul'):t('Menü speichern','Save menu','Salvează meniul'),()=>save(false)));
   if(current)panel.append(button(t('Als Kopie speichern','Save as copy','Salvează o copie'),()=>save(true)));
   panel.append(n('small',privacy(uid)))
  }
  panel.append(status);return panel
 }
}
})();