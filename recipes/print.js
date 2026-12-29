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
 #choose122 .print-head124{position:sticky;top:-20px;z-index:2;align-items:center;justify-content:space-between;background:#182226;padding:6px 0}
 #choose122 .print-head124 button{flex:0 0 44px;width:44px;height:44px;padding:0;color:#e8cc8c;font:28px/1 system-ui}
 #choose122 h2{color:#e8cc8c;margin:0;font:700 26px Georgia}
 #choose122 p{margin:8px 0 16px}
 #choose122 div{display:flex;gap:8px;flex-wrap:wrap}
 #choose122 button{flex:1}
 #choose122 button:last-child[data-go]{background:#762345}
 #choose122 button:disabled{opacity:.5}
 #choose122 fieldset{margin:14px 0;border:0;padding:0}
 #choose122 label{display:flex;align-items:center;gap:12px;min-height:44px;border-bottom:1px solid #44534d;cursor:pointer}
 #choose122 input{width:21px;height:21px;accent-color:#932950}
 #choose122 [role=status]:empty{display:none}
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
    const fig=n('figure'),img=n('img');if(new URL(e.currentSrc||e.src,location.href).origin!==location.origin)img.crossOrigin='anonymous';img.src=e.currentSrc||e.src;img.alt=e.alt;fig.append(img);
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
 // A4 PDF made locally. Rasterize one page at a time to preserve all alphabets offline.
 function makePDF(paper){
  const canvas=n('canvas');canvas.width=1190;canvas.height=1684;
  const ctx=canvas.getContext('2d');ctx.scale(2,2);
  const bytes=s=>new TextEncoder().encode(s),chunks=[],offsets=[0],kids=[];
  let size=0,y;
  function put(x){if(typeof x==='string')x=bytes(x);chunks.push(x);size+=x.length}
  function object(id,body){offsets[id]=size;put(id+' 0 obj\n'+body+'\nendobj\n')}
  put('%PDF-1.4\n');
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  function start(){
   ctx.fillStyle='white';ctx.fillRect(0,0,595,842);
   ctx.font='bold 11px sans-serif';ctx.fillStyle='#205043';
   ctx.fillText('Hai la masă!   ·   hailamasa.md',40,36);
   ctx.fillText(String(kids.length+1),530,36);
   ctx.fillStyle='#b79855';ctx.fillRect(40,44,515,1);y=54
  }
  function finish(){
   const id=3+kids.length*3;kids.push(id+' 0 R');
   object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>');
   const draw='q 595 0 0 842 0 0 cm /Im Do Q';
   object(id+1,'<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream');
   const jpeg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.91).split(',')[1]),c=>c.charCodeAt(0));
   if(!jpeg.length)throw Error('PDF');
   offsets[id+2]=size;
   put((id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');
   put(jpeg);put('\nendstream\nendobj\n')
  }
  function room(h){if(y+h>802){finish();start()}}
  function write(value,level=0){
   const h=[16,26,21,18][level];
   if(level){room(h+44);y+=7}
   const font=level?'bold '+[0,20,16,13][level]+'px Georgia,serif':'12px Georgia,serif';
   ctx.font=font;
   function line(s){room(h);ctx.font=font;ctx.fillStyle=level?'#204c3e':'#171c22';y+=h;ctx.fillText(s,40,y)}
   for(const paragraph of value.split('\n')){
    let row='';
    for(let word of paragraph.trim().split(/\s+/)){
     if(row&&ctx.measureText(row+' '+word).width>514){line(row);row=''}
     if(ctx.measureText(word).width>514){
      let part='';for(const c of word){if(ctx.measureText(part+c).width>514){line(part);part=''}part+=c}word=part
     }
     row+=(row?' ':'')+word
    }
    if(row)line(row)
   }
   y+=3
  }
  start();
  for(const el of paper.querySelectorAll('h1,h2,h3,p,li,figure')){
   if(el.tagName==='FIGURE'){
    const img=el.querySelector('img');
    if(img?.naturalWidth){
     const scale=Math.min(515/img.naturalWidth,225/img.naturalHeight);
     const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
     room(h+36);y+=8;ctx.drawImage(img,(595-w)/2,y,w,h);y+=h
    }
   }
   const prefix=el.tagName!=='LI'?'':el.parentNode.tagName==='OL'?([...el.parentNode.children].indexOf(el)+1)+'. ':'• ';
   write(prefix+el.textContent,Number(el.tagName[1])||0)
  }
  finish();canvas.width=0;
  object(2,'<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>');
  const startxref=size;
  put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(const pos of offsets.slice(1))put(String(pos).padStart(10,'0')+' 00000 n \n');
  put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+startxref+'\n%%EOF');
  return new File(chunks,title().replace(/[^\p{L}\p{N} -]/gu,'')+'.pdf',{type:'application/pdf'})
 }
 function clear(){document.getElementById('paper122')?.remove()}
 window.addEventListener('afterprint',clear);
 button.onclick=()=>{
  clear();
  const {count,sections}=collect(),d=n('dialog'),head=n('h2',t('Drucken','Print','Tipărește')),intro=title()+' · '+count+' '+t('Portionen','servings','porții');
  d.id='choose122';head.id='printTitle122';d.setAttribute('aria-labelledby',head.id);
  const presets=n('div'),fields=n('fieldset'),actions=n('div'),compact=n('button',t('Nur Rezept','Recipe only','Doar rețeta')),all=n('button',t('Alles','All','Tot')),cancel=n('button',t('Abbrechen','Cancel','Anulează')),go=n('button',head.textContent);
  go.dataset.go='';fields.setAttribute('aria-label',t('Bereiche','Sections','Secțiuni'));
  const update=()=>pdf.disabled=go.disabled=!sections.some(s=>s.check.checked);
  for(const s of sections){
   const label=n('label'),check=n('input');check.type='checkbox';check.checked=s.compact;s.check=check;label.append(check,s.label);fields.append(label)
  }
  fields.onchange=update;
  compact.onclick=()=>{sections.forEach(s=>s.check.checked=s.compact);update()};
  all.onclick=()=>{sections.forEach(s=>s.check.checked=true);update()};
  const top=n('div'),close=n('button','×');
  top.className='print-head124';close.type='button';
  close.title=t('Schließen','Close','Închide');close.setAttribute('aria-label',close.title);
  top.append(head,close);
  close.onclick=cancel.onclick=()=>d.close();d.onclose=()=>{clear();d.remove()};
  const apple=(navigator.standalone||matchMedia('(display-mode: standalone)').matches)&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const pdf=n('button','PDF'),status=n('p');status.setAttribute('role','status');
  const hint=t('Im Teilen-Menü „Drucken“ wählen.','Choose “Print” in the share sheet.','Alege „Tipărește” în meniul de partajare.');
  if(apple){go.textContent=t('Druck-PDF erstellen','Prepare print PDF','Creează PDF');status.textContent=hint}
  function prepare(asPdf){
   clear();
   const paper=n('div');paper.id='paper122';paper.append(n('small','Hai la masă!  ·  hailamasa.md'),n('h1',intro));
   for(const s of sections)if(s.check.checked)paper.append(n('h2',s.label),s.box.cloneNode(true));
   document.body.append(paper);
   const images=[...paper.querySelectorAll('img')];
   const ready=()=>{
    if(!d.open||!paper.isConnected)return;
    for(const img of images)if(!img.naturalWidth)img.replaceWith(n('small',img.alt||t('Bild nicht verfügbar','Image unavailable','Imagine indisponibilă')));
    const back=n('button',t('Zurück','Back','Înapoi')),print=n('button',head.textContent);
    back.onclick=()=>{clear();d.replaceChildren(top,n('p',intro),presets,fields,status,actions);status.textContent=apple?hint:'';d.scrollTop=0;update()};
    const direct=()=>{
     try{window.print()}catch{status.textContent=t('Bitte PDF verwenden.','Please use PDF.','Folosește PDF.')}
    };
    print.onclick=direct;
    if(!asPdf){
     status.textContent=t('Kein Druckdialog? Wähle PDF.','No print dialog? Choose PDF.','Nu apare dialogul de tipărire? Alege PDF.');
     direct();return
    }
    const bar=n('div'),done=n('button',close.title);done.onclick=close.onclick;bar.append(back,done);
    d.replaceChildren(top,n('p',intro),status);d.scrollTop=0;
    try{
     const file=makePDF(paper),url=URL.createObjectURL(file);
     const save=n('a',t('PDF speichern','Save PDF','Salvează PDF'));
     save.href=url;save.download=file.name;save.style.cssText='display:block;color:#f0d496;padding:14px 0';
     d.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true});
     status.textContent=t('PDF bereit.','PDF ready.','PDF pregătit.');
     d.append(save);
     if(navigator.share&&navigator.canShare?.({files:[file]})){
      const send=n('button',t('Teilen & drucken','Share & print','Partajează și tipărește'));
      send.style.cssText='background:#762345;width:100%';status.textContent=hint;
      send.onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')status.textContent=save.textContent}};
      save.before(send)
     }
    }catch{status.textContent=t('PDF fehlgeschlagen. Versuche den Browserdruck.','PDF failed. Try browser printing.','Eroare PDF. Încearcă tipărirea din browser.')}
    d.append(print,bar);bar.style.marginTop='16px'
   };
   if(images.some(img=>!img.complete)){
    status.textContent=t('Bilder werden geladen …','Loading images …','Se încarcă imaginile …');
    Promise.race([Promise.allSettled(images.map(img=>img.decode())),new Promise(done=>setTimeout(done,8000))]).then(ready)
   }else ready()
  }
  go.onclick=()=>prepare(apple);pdf.onclick=()=>prepare(true);
  presets.append(compact,all);actions.append(cancel);if(!apple)actions.append(pdf);actions.append(go);
  d.append(top,n('p',intro),presets,fields,status,actions);document.body.append(d);update();d.showModal()
 }
})();
