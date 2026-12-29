(()=>{
 const main=document.querySelector('main');
 if(!main||!window.dmKitchen)return;
 const {n,t}=dmKitchen;
 const css=n('style');
 css.textContent=`
 main .actions121 .print122,#choose122 button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;background:#203d32;color:#fff4db;border:1px solid #d5bc83;border-radius:9px;cursor:pointer;padding:9px 13px;font:600 16px system-ui}
 main .actions121 .print122 svg{color:#e8cc8c;flex:none}
 @container(max-width:850px){
 main .actions121 .print122 span{display:none}
 main .actions121 .print122{width:46px;flex:none;padding:0!important}
 }
 @container(max-width:745px){
 main .actions121 .top86>span{display:none}
 main .actions121 .top86>svg{display:block!important;margin:0!important}
 }
 @container(max-width:570px){
 main .actions121 .fav88 span{display:none}
 main .actions121 :is(.fav88,.top86){width:46px;flex:none;padding:0!important;font-size:0!important;gap:0}
 main .actions121 #jump120{flex:1;padding:6px 3px!important;font-size:15px!important}
 }
 @container(max-width:340px){
 main .actions121 #jump120 svg{display:none}
 main .actions121 #jump120 span{font-size:13px}
 main .actions121 :is(.fav88,.top86,.print122){width:44px}
 }
 #choose122{box-sizing:border-box;width:min(420px,94vw);max-height:88dvh;overflow:auto;background:#182226;color:#fff4db;border:1px solid #d5bc83;border-radius:16px;padding:20px;font:16px/1.35 system-ui}
 #choose122::backdrop{background:#080b10b3}
 #choose122 h2{color:#e8cc8c;margin:0;font:700 26px Georgia}
 #choose122 p{margin:8px 0 16px}
 #choose122 div{display:flex;gap:8px;flex-wrap:wrap}
 #choose122 button{flex:1}
 #choose122 button:last-child[data-go]{background:#762345}
 #choose122 button:disabled{opacity:.5}
 #choose122 fieldset{margin:14px 0;border:0;padding:0}
 #choose122 label{display:flex;align-items:center;gap:12px;min-height:44px;border-bottom:1px solid #44534d;cursor:pointer}
 #choose122 input{width:21px;height:21px;accent-color:#932950}
 #paper122{display:none}
 @media print{
 html:has(#paper122),body:has(>#paper122){background:white!important;color:black!important;max-width:none!important;margin:0!important;padding:0!important;overflow:visible!important}
 body:has(>#paper122)>:not(#paper122){display:none!important}
 #paper122{display:block!important;font:11pt/1.4 Georgia,serif;color:#151f1b;overflow-wrap:anywhere}
 #paper122 *{color:inherit!important;background:none!important;text-shadow:none!important}
 #paper122 h1,#paper122 h2,#paper122 h3{break-after:avoid;margin:12pt 0 5pt;line-height:1.15}
 #paper122 h1{font-size:23pt!important;border-bottom:1pt solid #926b35;padding-bottom:6pt}
 #paper122 h2{font-size:15pt!important;color:#285142!important}
 #paper122 h3{font-size:12pt!important}
 #paper122 p,#paper122 ul,#paper122 ol{margin:4pt 0;white-space:pre-line}
 #paper122 li{display:list-item!important;margin:2pt 0;padding:0;break-inside:avoid}
 #paper122 ul{list-style:disc outside!important;padding-left:18pt}
 #paper122 ol{list-style:decimal outside!important;padding-left:18pt}
 #paper122 figure{break-inside:avoid;display:inline-block;width:46%;vertical-align:top;margin:1.5%;font-size:9pt}
 #paper122 img{width:100%;height:auto;max-height:65mm;object-fit:contain}
 #paper122 small{font:10pt system-ui}
 }`;
 document.head.append(css);
 const button=n('button');button.className='print122';button.type='button';
 button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17 10.5h2"/></svg><span></span>';
 function mount(){
  const row=main.querySelector('.actions121'),jump=row?.querySelector('#jump120');
  if(!jump){button.remove();return}
  const name=t('Drucken','Print','Tipărește');
  if(button.title!==name){button.title=name;button.setAttribute('aria-label',name);button.lastChild.textContent=name}
  if(!row.contains(button))jump.before(button)
 }
 new MutationObserver(mount).observe(main,{childList:true,subtree:true});
 mount();
 const clean=e=>{
  const copy=e.cloneNode(true);
  copy.querySelectorAll('script,style,input,select,button,textarea,[data-source-note],small,.hint83').forEach(x=>x.remove());
  return copy.textContent.trim()
 };
 const title=()=>main.querySelector('.title121').textContent.trim();
 function collect(){
  const count=main.querySelector('.guest-count #servings,article label input[type=number],#recipe47 label input[type=number]');
  const recipe=count.closest('article,main'),dynamic=recipe.id==='recipe47';
  const sections=[];
  function group(label,compact=false){
   const box=n('section');sections.push({label,compact,box});return box
  }
  const ing=group(t('Zutaten','Ingredients','Ingrediente'),true),ul=n('ul');
  const rows=dynamic?count.closest('label').nextElementSibling.nextElementSibling.querySelectorAll(':scope>p'):recipe.querySelectorAll(':scope>ul>li,:scope>p:has(label input[type=checkbox])');
  for(const row of rows)ul.append(n('li',clean(row.querySelector('label')||row)));
  if(ul.children.length)ing.append(ul);
  const prep=group(t('Zubereitung','Preparation','Preparare'),true),ol=n('ol'),steps=recipe.querySelector(':scope>ol');
  for(const li of steps?.children||[])ol.append(n('li',clean(li)));
  if(ol.children.length)prep.append(ol);
  if(steps?.nextElementSibling?.matches('p'))prep.append(n('p',clean(steps.nextElementSibling)));
  const time=group(t('Kochzeitplan','Cooking timeline','Program de gătit'));
  const timeline=main.querySelector('#recipe-timeline')||(dynamic?null:recipe.querySelector(':scope>section:not(.smart-panel)'));
  for(const p of timeline?.querySelectorAll('p')||[])if(clean(p))time.append(n('p',clean(p)));
  const shopping=group(t('Einkaufsliste','Shopping list','Lista de cumpărături'));
  const list=recipe.querySelector('textarea[readonly]')?.value;
  if(list)shopping.append(n('p',list));
  const history=group(t('Geschichte & Herkunft','Story & origins','Poveste și origini'));
  const other=group(t('Weitere Infos & Tipps','More details & tips','Detalii și sfaturi'));
  const photos=group(t('Bilder','Photos','Fotografii'));
  const skip='.local-feedback,.actions121,nav,dialog,form,.market,.smart-panel,.hint83,[data-tip],#draft-recipe,#recipe-timeline,.hlm-export,.bring-link,[hidden]';
  for(const e of main.querySelectorAll('h2,h3,h4,p,li,blockquote,tr,img')){
   if(e.closest(skip)||e.closest('figure')&&e.tagName!=='IMG'||!e.getClientRects().length&&!e.closest('details'))continue;
   if(e.tagName==='IMG'){
    if(!e.src||e.closest('button')||(e.naturalWidth&&e.naturalWidth<75))continue;
    const fig=n('figure'),img=n('img');img.src=e.currentSrc||e.src;img.alt=e.alt;fig.append(img);
    const cap=e.closest('figure')?.querySelector('figcaption');if(cap)fig.append(n('figcaption',clean(cap)));
    photos.append(fig);continue
   }
   if(e.matches('.title121')||timeline?.contains(e)||e.closest('li li,blockquote p,li p,tr p')||e.closest('textarea'))continue;
   if(recipe.contains(e)){
    if(dynamic&&(count.compareDocumentPosition(e)&4))continue;
    if(!dynamic&&(!e.matches('article>p')||e.querySelector('input')||e===steps?.nextElementSibling||recipe.dataset.base))continue
   }
   if(e.closest('article[data-base],.recipe-details article')&&!recipe.contains(e))continue;
   const val=e.matches('tr')?[...e.cells].map(clean).join(' · '):clean(e);
   if(!val||val===title())continue;
   const dest=e.closest('#personal-story,#history-mount,#culture-history,.heritage-article,#charity-story')?history:other;
   dest.append(n(e.matches('h2,h3,h4')?'h3':'p',val))
  }
  return {count:count.value,sections:sections.filter(s=>s.box.childElementCount)}
 }
 function clear(){document.getElementById('paper122')?.remove()}
 window.addEventListener('afterprint',clear);
 button.onclick=()=>{
  clear();
  const {count,sections}=collect(),d=n('dialog'),head=n('h2',t('Drucken','Print','Tipărește')),intro=title()+' · '+count+' '+t('Portionen','servings','porții');
  d.id='choose122';head.id='printTitle122';d.setAttribute('aria-labelledby',head.id);
  const presets=n('div'),fields=n('fieldset'),actions=n('div'),compact=n('button',t('Nur Rezept','Recipe only','Doar rețeta')),all=n('button',t('Alles','All','Tot')),cancel=n('button',t('Abbrechen','Cancel','Anulează')),go=n('button',head.textContent);
  go.dataset.go='';fields.setAttribute('aria-label',t('Bereiche','Sections','Secțiuni'));
  const update=()=>go.disabled=!sections.some(s=>s.check.checked);
  for(const s of sections){
   const label=n('label'),check=n('input');check.type='checkbox';check.checked=s.compact;s.check=check;label.append(check,s.label);fields.append(label)
  }
  fields.onchange=update;
  compact.onclick=()=>{sections.forEach(s=>s.check.checked=s.compact);update()};
  all.onclick=()=>{sections.forEach(s=>s.check.checked=true);update()};
  cancel.onclick=()=>d.close();d.onclose=()=>d.remove();
  go.onclick=async()=>{
   const paper=n('div');paper.id='paper122';paper.append(n('small','Hai la masă!  ·  hailamasa.md'),n('h1',intro));
   for(const s of sections)if(s.check.checked)paper.append(n('h2',s.label),s.box);
   document.body.append(paper);d.close();
   const images=[...paper.querySelectorAll('img')];
   if(images.length){
    await Promise.race([Promise.allSettled(images.map(img=>img.decode())),new Promise(done=>setTimeout(done,8000))]);
    for(const img of images)if(!img.naturalWidth)img.replaceWith(n('small',img.alt||t('Bild nicht verfügbar','Image unavailable','Imagine indisponibilă')))
   }
   if(paper.isConnected)window.print()
  };
  presets.append(compact,all);actions.append(cancel,go);d.append(head,n('p',intro),presets,fields,actions);document.body.append(d);update();d.showModal()
 }
})();
