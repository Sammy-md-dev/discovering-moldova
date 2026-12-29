(()=>{const root='https://deetcscjutufirrstphv.supabase.co/rest/v1/',key='sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM';const lang=()=>['de','en','ro'].includes(localStorage.getItem('dm-language'))?localStorage.getItem('dm-language'):'en';const t=(de,en,ro)=>({de,en,ro})[lang()];const n=(tag,txt)=>{const x=document.createElement(tag);if(txt!=null)x.textContent=txt;return x};async function read(q){const r=await fetch(root+q,{headers:{apikey:key},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}const num=(x,l=lang())=>new Intl.NumberFormat(l,{maximumFractionDigits:2}).format(x);const unit=(u,l=lang(),q=1)=>({de:{pcs:'Stk.',tsp:'TL',tbsp:'EL',clove:'Zehe',bulb:'Knolle',head:'Kopf'},ro:{pcs:'buc.',tsp:q>1?'lingurițe':'linguriță',tbsp:q>1?'linguri':'lingură',clove:q>1?'căței':'cățel',bulb:q>1?'căpățâni':'căpățână',head:q>1?'căpățâni':'căpățână'},en:{}})[l][u]||u||'';const loc=(o,k,l=lang())=>o?.[k+'_'+l]||o?.[k+'_en']||'';async function catalog(){const [recipes,rows,ingredients,sources,assign,components,links,content]=await Promise.all(['recipes?select=id,slug,title,base_servings,cooked&active=eq.true&recipe_published=eq.true','recipe_ingredients?select=*&order=sort_order','ingredients?select=*','shopping_sources?select=*','ingredient_sources?select=*&order=sort_order','recipe_components?select=*&active=eq.true','recipe_component_links?select=*','recipe_content?select=*'].map(read));
// Keep older copies of the Olivier story consistent with the revised introduction.
const olivier=content.find(c=>c.recipe_id===recipes.find(r=>r.slug==='salata-olivier')?.id);
if(olivier)for(const [lang,intro,start,cut,end] of [
 [
  "de",
  "Zu Silvester gab es bei uns früher immer einen „französischen Salat“ aus Gemüseallerlei, Schinken, Kartoffeln und Mayonnaise. Zusammen mit einem Selleriesalat mit Mandarinen, Hühnerfleisch und Mandeln wurde er über die Jahre zu einer kleinen Familientradition.",
  "Als ich kürzlich",
  "Und nein,",
  "Traditionen müssen"
 ],
 [
  "en",
  "We used to have a “French salad” every New Year’s Eve, made with mixed vegetables, ham, potatoes and mayonnaise. Over the years, it became a little family tradition alongside a celery salad with mandarins, chicken and almonds.",
  "Recently, while scrolling",
  "And no,",
  "Traditions do not"
 ],
 [
  "ro",
  "De Revelion aveam mereu pe masă o „salată franțuzească” din legume asortate, șuncă, cartofi și maioneză. Cu timpul, alături de o salată de țelină cu mandarine, carne de pui și migdale, a devenit o mică tradiție de familie.",
  "Recent, în timp",
  "Și nu,",
  "Tradițiile nu"
 ]
]){
 const key='story_'+lang,old=olivier[key]||'';
 const a=old.indexOf(start),b=old.indexOf(cut,a),c=old.indexOf(end,b);
 if(a>0&&b>a&&c>b)olivier[key]=intro+'\n\n'+old.slice(a,b)+old.slice(c);
}
return {recipes,rows,ingredients,sources,assign,components,links,content}}function stores(c,id){return c.assign.filter(a=>a.ingredient_id===id).map(a=>c.sources.find(s=>s.id===a.source_id)).filter(Boolean)}function scaled(row,servings,base){const f=row.scalable?servings/base:1;return {...row,quantity:row.quantity==null?null:Number(row.quantity)*f,quantity_max:row.quantity_max==null?null:Number(row.quantity_max)*f}}function label(c,row,l=lang()){const i=c.ingredients.find(i=>i.id===row.ingredient_id);return (row.quantity==null?'':num(row.quantity,l)+(row.quantity_max==null?'':'–'+num(row.quantity_max,l))+' '+unit(row.unit,l,row.quantity_max??row.quantity)+' ')+(loc(i,'name',l)||'#'+row.ingredient_id)+(loc(row,'note',l)?' — '+loc(row,'note',l):'')}function shopLinks(c,id){const s=n('small');s.style.display='block';stores(c,id).forEach((x,i)=>{if(i)s.append(' · ');const a=n('a',(x.favorite?'♡ ':'')+x.name);a.href='../about/index.html#'+(x.favorite?'favorite-spices':'my-shopping');s.append(a)});return s}function check(text,checked,change){const l=n('label'),b=n('input');b.type='checkbox';b.checked=checked;b.onchange=()=>change(b.checked);l.append(b,' '+text);return l}function copyBox(text){const a=n('textarea');a.readOnly=true;a.rows=8;a.style.width='100%';a.value=text;const b=n('button',t('Einkaufsliste kopieren','Copy shopping list','Copiază lista'));b.onclick=async()=>{try{await navigator.clipboard.writeText(a.value);b.textContent=t('Kopiert','Copied','Copiat')}catch{a.focus();a.select()}};const d=n('div');d.append(a,b);return d}function aggregate(rows){const map=new Map();for(const r of rows){const k=[r.ingredient_id,r.unit,r.quantity==null?'unknown':'number'].join('|');if(!map.has(k)){map.set(k,{...r,notes:[]});}else if(r.quantity!=null){const a=map.get(k),max=(a.quantity_max??a.quantity)+(r.quantity_max??r.quantity);a.quantity+=r.quantity;a.quantity_max=max===a.quantity?null:max}const a=map.get(k);for(const l of ['de','en','ro']){const k='note_'+l;a[k]=[...new Set([a[k],r[k]].filter(Boolean))].join('; ')}}return [...map.values()]}function shopping(c,rows,marked){const itemKey=r=>JSON.stringify([r.ingredient_id,r.unit,r.quantity==null]),available=r=>!marked?.has(itemKey(r));const groups=new Map();for(const r of aggregate(rows)){const ss=stores(c,r.ingredient_id),key=ss[0]?.name||t('Ohne Bezugsquelle','No source assigned','Fără sursă');if(!groups.has(key))groups.set(key,[]);groups.get(key).push({r,ss})}const out=n('div'),lines=[];for(const [name,items] of groups){out.append(n('h3',name));lines.push({name,items});for(const {r,ss} of items){const line=label(c,r)+(ss.length>1?' ('+ss.slice(1).map(s=>s.name).join(' / ')+')':'');const mark=check(line,!available(r),yes=>{if(!marked)return;if(yes)marked.add(itemKey(r));else marked.delete(itemKey(r));refresh()});mark.firstChild.dataset.item=itemKey(r);out.append(mark,n('br'));lines.push({r,ss})}lines.push('')}const tools=n('div');out.append(tools);function refresh(){const open=rows.filter(available);tools.replaceChildren();if(!open.length){tools.append(n('p',t('Alle Zutaten vorhanden.','All items checked.','Ai toate ingredientele.')));return}const copy=copyBox('');copy.refresh=()=>{const l=localStorage.getItem('hlm-shopping-locale')==='ru'?'ru':'ro';copy.querySelector('textarea').value=lines.filter(e=>!e||e.items?.some(x=>available(x.r))||(e.r&&available(e.r))).map(entry=>{if(!entry||entry.name)return entry.name||'';const {r,ss}=entry,i=c.ingredients.find(x=>x.id===r.ingredient_id),q=r.quantity==null?'':num(r.quantity)+(r.quantity_max==null?'':'–'+num(r.quantity_max))+' '+({pcs:'Stk.',tsp:'TL',tbsp:'EL',clove:'Zehe(n)',bulb:'Knolle(n)',head:'Kopf'}[r.unit]||r.unit||'')+' ';return '• '+q+[...new Set([i?.name_de,i?.['name_'+l]||i?.name_en].filter(Boolean))].join(' / ')+(r.note_de?' — '+r.note_de:'')+(ss.length>1?' ('+ss.slice(1).map(s=>s.name).join(' / ')+')':'')}).join('\n')};copy.refresh();tools.append(copy);if(window.hlmExport&&window.hlmPair)tools.append(window.hlmExport(c,open,null,copy))}refresh();return out}window.dmKitchen={read,catalog,lang,t,n,loc,label,scaled,shopLinks,shopping,aggregate};})();
;(()=>{
 const file=location.pathname.split('/').pop().replace(/\.html$/,'');
 if(!location.pathname.includes('/recipes/')||!file||file==='index')return;
 const slug=file==='recipe'?new URLSearchParams(location.search).get('dish'):file==='tocanita'?'tocanita-de-porc':file;
 if(!slug)return;
 const {n,t,read}=window.dmKitchen;
 read('rpc/favourites58').then(rows=>{
  const box=n('section');box.style.cssText='max-width:820px;margin:24px auto;padding:18px;background:#203d32;color:#f4eddd;border-radius:12px';
  function paint(){
   box.replaceChildren(n('h2',t('Wo ich das gerne esse','Where I love to eat this','Unde îmi place să mănânc acest preparat')));
   for(const g of rows)for(const d of g.dishes.filter(d=>d.recipe?.slug===slug)){
    const p=n('p'),add=(label,key)=>{const a=n('a',label);a.href='../taste/#entry-'+encodeURIComponent(key);a.style.color='#d5bc83';p.append(a)};
    add(g.title+' · '+d.name,g.slug);
    if(d.wines.length){p.append(n('br'),t('Dazu empfehle ich ','I recommend pairing it with ','Recomand alături de '));d.wines.forEach((v,i)=>{if(i)p.append(', ');add(v.title,v.slug)})}
    box.append(p)
   }
  }
  paint();if(box.children.length===1)return;
  document.querySelector('main')?.after(box);document.addEventListener('click',e=>{if(e.target.closest('[data-lang]'))setTimeout(paint,0)})
 }).catch(()=>{})
})();

// Shared shopping export. No Listonic request until the visitor chooses it.
;(()=>{
 const {n,t,lang,scaled,aggregate}=window.dmKitchen;
 const units={
  de:['Stk.','TL','EL','Zehe(n)','Knolle(n)','Kopf'],
  en:['pcs','tsp','tbsp','clove(s)','bulb(s)','head(s)'],
  ro:['buc.','lingurițe','linguri','căței','căpățâni','căpățâni'],
  ru:['шт.','ч. л.','ст. л.','зубч.','гол.','коч.','г','мл','кг','л']
 };
 let sdk;
 function loadSDK(){
  if(window.ListonicButton)return Promise.resolve(window.ListonicButton);
  if(!sdk)sdk=new Promise((resolve,reject)=>{
   const s=n('script');
   s.src='https://embed.listonic.com/v1/listonic-button.min.js';
   s.referrerPolicy='no-referrer';
   s.onload=()=>window.ListonicButton?resolve(window.ListonicButton):reject();
   s.onerror=reject;
   document.head.append(s);
  }).catch(e=>{sdk=null;throw e});
  return sdk;
 }
 function reminders(items){
  const box=n('details'),head=n('summary'),arrow=n('span','⌄');
  box.style.cssText='display:block;width:100%;margin:12px 0;padding:0;border:0;box-sizing:border-box';
  hlmAppButton(head,'listonic');
  head.innerHTML='<svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#e6cb8d" stroke-width="1.5" style="flex:none"><rect x="2" y="2" width="22" height="22" rx="5"/><circle cx="7.5" cy="7.5" r="1.7"/><circle cx="7.5" cy="13" r="1.7"/><circle cx="7.5" cy="18.5" r="1.7"/><path stroke-linecap="round" d="M12 7.5h8M12 13h8M12 18.5h8"/></svg>';
  arrow.style.cssText='margin-left:auto;color:#d5bc83';
  head.append(t('Apple Erinnerungen','Apple Reminders','Mementouri Apple'),arrow);
  box.ontoggle=()=>arrow.textContent=box.open?'⌃':'⌄';
  const lines=items.map(x=>x.replace(/\s+/gu,' ').trim());
  const info=n('p',t('Jede Zutat wird eine eigene Erinnerung. Beim erneuten Import entstehen Duplikate.','Each ingredient becomes a separate reminder. Importing again creates duplicates.','Fiecare ingredient devine un memento separat. Un nou import creează duplicate.'));
  const help=n('details'),how=n('summary',t('Kurzbefehl einmal einrichten','Set up the shortcut once','Configurează o singură dată'));
  how.style.cssText='cursor:pointer;font:600 16px/1.4 system-ui;color:inherit;margin:10px 0';
  const steps=n('ol');
  steps.style.cssText='padding-left:22px;line-height:1.5';
  for(const step of [
   t('In Erinnerungen eine Liste „Hai la masă!“ erstellen.','Create a list called “Hai la masă!” in Reminders.','Creează lista „Hai la masă!” în Mementouri.'),
   t('In Kurzbefehle auf + tippen und den Kurzbefehl genau „Hai la masă!“ nennen. In den Details „Im Share-Sheet anzeigen“ aktivieren und Text als Eingabe zulassen.','In Shortcuts, tap + and name the shortcut exactly “Hai la masă!”. Enable Show in Share Sheet in Details and accept text.','În Scurtături, apasă + și folosește numele exact „Hai la masă!”. În detalii, activează afișarea în meniul de partajare și acceptă text.'),
   t('„Text teilen“ hinzufügen. Als Text die Kurzbefehleingabe auswählen und an neuen Zeilen trennen.','Add Split Text. Split Shortcut Input by New Lines.','Adaugă Divizare text. Separă datele de intrare ale scurtăturii după linii noi.'),
   t('„Mit jedem wiederholen“ auf den geteilten Text anwenden.','Use Repeat with Each on the split text.','Repetă pentru fiecare element din textul divizat.'),
   t('Innerhalb der Schleife „Neue Erinnerung hinzufügen“ einsetzen. Als Titel das aktuelle Wiederholungsobjekt und als Liste „Hai la masă!“ auswählen. Speichern.','Inside the loop add Add New Reminder. Set the title to Repeat Item and the list to “Hai la masă!”. Save.','În interiorul buclei adaugă un memento nou. Alege elementul curent drept titlu și lista „Hai la masă!”. Salvează.')
  ])steps.append(n('li',step));
  help.append(how,steps);
  const preview=n('ul');preview.style.cssText='padding-left:22px;font:15px/1.6 system-ui';
  lines.forEach(x=>preview.append(n('li',x)));
  const run=n('a',t('Kurzbefehl starten','Run shortcut','Rulează scurtătura')+' · '+lines.length);
  run.href='shortcuts://run-shortcut?name='+encodeURIComponent('Hai la masă!')+'&input=text&text='+encodeURIComponent(lines.join('\n'));
  run.style.cssText='display:block;padding:12px;background:#203d32;color:#fff4db;border:1px solid #d5bc83;border-radius:8px;font:600 16px/1.35 system-ui;text-decoration:none;text-align:center';
  const hint=n('small',t('Falls der Link nicht öffnet, über „Teilen“ den Kurzbefehl „Hai la masă!“ auswählen.','If the link fails, select the “Hai la masă!” shortcut via Share.','Dacă linkul nu se deschide, alege scurtătura „Hai la masă!” prin Partajare.'));
  box.append(head,info,help,preview,run);
  if(navigator.share){
   const share=n('button',t('Teilen','Share','Partajare'));
   share.type='button';share.style.cssText=run.style.cssText+';margin:8px 0;width:100%';
   share.onclick=async()=>{try{await navigator.share({text:lines.join('\n')})}catch(e){if(e.name!=='AbortError')hint.textContent=t('Bitte den Kurzbefehl direkt starten.','Please run the shortcut directly.','Rulează scurtătura direct.')}};
   box.append(share,hint);
  }
  return box;
 }
 function panel(c,rows,count,copy){
  const box=n('details'), select=n('select'),list=n('textarea'),controls=n('div');
  const group=n('div');
  group.className='hlm-export';
  group.append(box);
  box.style.cssText='display:block;width:100%;border:0;padding:0;margin:12px 0;box-sizing:border-box';
  const heading=n('summary');
  hlmAppButton(heading,'listonic');
  heading.append('Listonic'+(count?' · '+count+' '+t('Port.','serv.','porții'):''));
  const chevron=n('span','⌄');chevron.style.cssText='margin-left:auto;color:#d5bc83';
  heading.append(chevron);
  box.ontoggle=()=>chevron.textContent=box.open?'⌃':'⌄';
  if(!document.getElementById('hlm-app-style')){
   const css=n('style','.hlm-export>details>summary::-webkit-details-marker{display:none}.hlm-export>details>summary::before,.hlm-export>details>summary::after{content:none!important}.hlm-export>details>summary:hover,.bring-link a:hover{filter:brightness(1.15)}');
   css.id='hlm-app-style';document.head.append(css)
  }
  const title=t('Einkaufssprache','Shopping language','Limba listei');
  select.setAttribute('aria-label',title);
  for(const [code,label] of Object.entries({ro:'Deutsch / Română',ru:'Deutsch / Русский'}))select.add(new Option(label,code));
  
  select.value=hlmPair();select.style.cssText='max-width:100%;font:16px system-ui;background:#203d32;color:#fff4db;border:1px solid #d5bc83;border-radius:8px;min-height:44px;padding:8px';
  const label=n('label',title+' ');label.append(select);
  label.style.cssText='display:block;margin:12px 0';
  list.readOnly=true;
  list.setAttribute('aria-label',heading.textContent);
  list.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit;padding:8px;margin-bottom:10px';
  controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center';
  const note=n('small',t('Bei Mengenbereichen gilt die größere Menge. Erst beim Senden erhält Listonic die Liste und die Seitenadresse.','Ranges use the higher amount. Only sending to Listonic shares the list and page URL with them.','Pentru intervale se folosește cantitatea maximă. Listonic primește lista și adresa paginii doar la trimitere.'));
  box.append(heading,list,controls,note);list.style.marginTop='10px';
  if(copy)copy.prepend(label);
  function paint(){
   const l='de';
   const items=aggregate(rows).map(r=>{
    const i=c.ingredients.find(x=>x.id===r.ingredient_id);
    const name=[...new Set([i?.name_de,i?.['name_'+select.value]||i?.name_en].filter(Boolean))].join(' / ');
    if(!name)return '';
    const q=r.quantity_max??r.quantity;
    const singular={de:["Stk.","TL","EL","Zehe","Knolle","Kopf"],ro:["buc.","linguriță","lingură","cățel","căpățână","căpățână"],en:["pc","tsp","tbsp","clove","bulb","head"]};
    const u=(q===1&&singular[l]||units[l])[['pcs','tsp','tbsp','clove','bulb','head','g','ml','kg','l'].indexOf(r.unit)]||r.unit||'';
    return [q==null?'':Number(q.toFixed(3)),q==null?'':u,name].filter(x=>x!=='').join(' ');
   });
   controls.replaceChildren();group.children[1]?.remove();
   if(!items.length||items.includes('')){
    list.value=t('Liste unvollständig','Incomplete list','Listă incompletă');return;
   }
   group.append(reminders(items));
   list.value=items.join('\n');if(copy)copy.refresh();list.rows=Math.min(8,items.length);
   const button=(title,fn)=>{
    const b=n('button',title);b.type='button';b.onclick=fn;
    b.style.cssText='background:#203d32;color:#fff4d8;border:1px solid #cbb579;border-radius:7px;min-height:44px;padding:8px 14px;font:inherit;cursor:pointer';
    controls.append(b);return b;
   };
   const send=button(t('An Listonic senden','Send to Listonic','Trimite la Listonic'),async()=>{
    send.disabled=true;send.textContent='Listonic …';
    try{
     if(/access_token|refresh_token|[?&#](code|token|password)=/i.test(location.href))throw Error();
     const timeout=new Promise((_,fail)=>setTimeout(fail,15000));
     const api=await Promise.race([loadSDK(),timeout]);
     if(!send.isConnected)return;
     const el=n('div');
     el.className='listonic-button';
     el.dataset.name='Hai la masă!';
     el.dataset.items=items.map(x=>x.replace(/[<>,%\r\n]/g,' ')).join(', ');
     el.dataset.style=JSON.stringify({buttonText:t('Listonic öffnen','Open Listonic','Deschide Listonic'),primaryColor:'#203d32',fontFamily:'system-ui'});
     await Promise.race([api.initButton(el),timeout]);
     send.replaceWith(el);
    }catch{send.textContent=t('Listonic nicht verfügbar','Listonic unavailable','Listonic indisponibil')}
   });

   button(t('Kopieren','Copy','Copiază'),async e=>{
    const b=e.currentTarget;
    try{await navigator.clipboard.writeText(list.value);b.textContent=t('Kopiert','Copied','Copiat')}
    catch{list.focus();list.select()}
   });
   if(navigator.share)button(t('Teilen …','Share …','Distribuie …'),async()=>{
    try{await navigator.share({text:list.value})}catch(e){if(e.name!=='AbortError'){list.focus();list.select()}}
   });
  }
  select.onchange=()=>{localStorage.setItem('hlm-shopping-locale',select.value);document.querySelectorAll('.bring-link a[data-slug]').forEach(a=>{const link=new URL(a.href);link.searchParams.set('url','https://hailamasa.md/recipes/bring/de--'+select.value+'--'+a.dataset.slug+'.html');a.href=link.href});paint()};
  paint();return group;
 }
 window.hlmExport=panel;
 window.hlmLiveExport=(article,data,count,base)=>{
  article.querySelector('.hlm-export')?.remove();
  if(!data||!window.hlmPair)return;
  const ingredients=data.rows.map(r=>({...r.ingredients,id:r.ingredients.slug}));
  const rows=data.rows.map(r=>({...scaled(r,count,base),ingredient_id:r.ingredients.slug}));
  article.querySelector('#copy-list').after(panel({ingredients},rows,count));
 };
})();
