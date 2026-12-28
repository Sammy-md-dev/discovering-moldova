// Public links and locally rendered cards. No upload or platform SDK.
(()=>{
if(window.hlmShare)return;
const base=new URL('./',document.currentScript.src),root='https://hailamasa.md/';
const el=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const lang=()=>localStorage.getItem('dm-language')||'en';
const tr=l=>(de,en,ro)=>({de,en,ro})[l]||en;
const btn=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b};
const style=el('style',`
dialog.share85{box-sizing:border-box;width:min(94vw,560px);max-width:96vw;max-height:92dvh;background:#171c22;color:#fff4db;font:16px/1.45 system-ui;padding:16px;border:1px solid #d5bc83;border-radius:16px;overflow:auto;overscroll-behavior:contain}
.share85::backdrop{background:#091311e0}.share85 h2{color:#e5ca86;font:600 24px Georgia;margin:6px 0 14px}
.share85 canvas{display:block;width:min(100%,290px);height:auto;margin:12px auto;border:1px solid #b8a47a;border-radius:8px}
.share85 small,.share85 label{display:block;margin:8px 0;color:#e3ddcf}
.share85 button,.share85 a,.share85 select,.share85 textarea,button.shareOpen85{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;padding:10px 12px;border:1px solid #ba9e6d;background:#203d32;color:#fff4db;border-radius:8px;text-decoration:none;min-height:44px;font:600 16px/1.35 system-ui;cursor:pointer;margin:4px 5px 4px 0;max-width:100%}
.share85 select,.share85 textarea{display:block;width:100%;font-weight:400;background:#242c32}.share85 textarea{resize:vertical;cursor:text}.share85 button:disabled{opacity:.55}
.share85 button.primary{background:#782448}.share85 .close85{float:right;margin:0 0 8px 10px}.share85 [role=status]{color:#ffdc91}
.share85 .row85{display:flex;flex-wrap:wrap;gap:6px}.share85 .row85>*{flex:1 1 130px;margin:0}.share85 a[hidden]{display:none}
`);document.head.append(style);
const recipe=slug=>{
 if(!slug)return root+'recipes/';
 const known=['baba-neagra','sarmale','tocanita-de-porc','mamaliga','salata-olivier','ardei-umpluti'];
 return root+'recipes/'+(known.includes(slug)?(slug==='tocanita-de-porc'?'tocanita':slug)+'.html':'recipe.html?dish='+encodeURIComponent(slug))
};
const entry=slug=>root+'taste/#entry-'+encodeURIComponent(slug);
let qr;
function loadQR(){
 if(window.qrcode)return Promise.resolve();
 return qr??=new Promise((yes,no)=>{const s=el('script');s.src=new URL('menu/qr.js?v=79',base);s.onload=yes;s.onerror=no;document.head.append(s)})
}
async function picture(src){
 const local=src instanceof Blob,im=new Image();
 if(!local&&!/^https?:$/.test(new URL(src,document.baseURI).protocol))throw Error();
 const url=local?URL.createObjectURL(src):new URL(src,document.baseURI).href;
 try{im.crossOrigin='anonymous';im.referrerPolicy='no-referrer';im.src=url;await im.decode();return im}finally{if(local)URL.revokeObjectURL(url)}
}
function draw(c,name,url,image,caption){
 c.width=1080;c.height=1350;
 const g=c.getContext('2d'),gold='#e5c889',ivory='#fff4db';
 g.fillStyle='#103b36';g.fillRect(0,0,1080,1350);
 const shade=g.createLinearGradient(0,350,1040,1350);shade.addColorStop(0,'#103b36');shade.addColorStop(.65,'#192328');shade.addColorStop(1,'#571938');
 g.fillStyle=shade;g.fillRect(0,0,1080,1350);
 g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(32,32,1016,1286);
 const text=(s,y,size,color=ivory,max=910,x=540)=>{g.textAlign='center';g.fillStyle=color;g.font='bold '+size+'px Georgia,serif';g.fillText(s,x,y,max)};
 function band(y){
  for(let i=-6;i<=6;i++){
   g.save();g.translate(540+i*68,y);g.rotate(Math.PI/4);g.strokeStyle=gold;g.lineWidth=2;g.strokeRect(-15,-15,30,30);g.fillStyle=i%2?'#a7ac68':'#cd497e';g.fillRect(-9,-9,18,18);g.restore()
  }
 }
 text('Hai la masă!',124,74,gold);band(186);
 if(image){
  const scale=Math.max(920/image.width,558/image.height),w=920/scale,h=558/scale;
  g.drawImage(image,(image.width-w)/2,(image.height-h)/2,w,h,80,240,920,558)
 }else{
  g.save();g.translate(540,444);g.scale(1.6,1.6);
  for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.strokeStyle=gold;g.strokeRect(-24,42,48,48);g.fillStyle=i%2?'#c24b78':'#95a15c';g.fillRect(-12,54,24,24)}g.restore()
 }
 function lines(s,y,size,limit){
  const words=s.trim().split(/\s+/),rows=[''];g.font='bold '+size+'px Georgia,serif';
  for(const word of words){
   const next=(rows.at(-1)+' '+word).trim();
   if(g.measureText(next).width>900&&rows.at(-1)&&rows.length<limit)rows.push(word);else rows[rows.length-1]=next
  }
  rows.forEach((v,i)=>text(v,y+size*1.1*(i-(rows.length-1)/2),size));
 }
 lines(name,image?910:755,name.length>35?58:76,2);
 if(caption)lines(caption,image?1045:955,37,2);
 let hasQR=false;
 try{
  const code=window.qrcode(0,'M');code.addData(url);code.make();
  const count=code.getModuleCount(),cell=Math.floor(196/(count+8)),side=cell*(count+8);
  if(cell>=2){
   const x=986-side,y=1200-Math.floor(side/2);
   g.fillStyle='white';g.fillRect(x,y,side,side);g.fillStyle='#111';
   for(let r=0;r<count;r++)for(let j=0;j<count;j++)if(code.isDark(r,j))g.fillRect(x+(j+4)*cell,y+(r+4)*cell,cell,cell);
   hasQR=true
  }
 }catch{}
 const cx=hasQR?425:540;
 text('hailamasa.md',1190,57,gold,630,cx);text('Culture grows when we share it.',1250,32,ivory,650,cx)
}
function open({items,photos=[],language=lang(),privateEntry=false}){
 const t=tr(language),d=el('dialog'),heading=t('Teilen','Share','Distribuie'),close=btn('×',()=>d.close());
 d.className='share85';d.lang=language;d.setAttribute('aria-label',heading);close.className='close85';close.setAttribute('aria-label',t('Schließen','Close','Închide'));
 const choice=el('select'),photo=el('select'),input=el('textarea'),canvas=el('canvas'),status=el('p'),link=el('small');
 status.setAttribute('role','status');canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t('Vorschau','Preview','Previzualizare'));
 d.append(close,el('h2',heading));
 const field=(title,x)=>{const l=el('label',title);l.append(x);d.append(l)};
 items.forEach((a,i)=>choice.add(new Option(a.title,String(i))));
 if(items.length>1)field(t('Gericht','Dish','Preparat'),choice);
 if(privateEntry)d.append(el('small',t('Du teilst nur das gewählte Gericht, deinen neuen Text und auf Wunsch ein Foto. Namen und Tagebuchnotizen bleiben privat.','Only the dish, your new text and an optional photo are shared. Names and journal notes stay private.','Distribui doar preparatul, textul nou și opțional o fotografie. Numele și notițele rămân private.')));
 photo.add(new Option(t('Ohne Foto','No photo','Fără fotografie'),'-1'));
 photos.forEach((_,i)=>photo.add(new Option(t('Foto ','Photo ','Fotografia ')+(i+1),String(i))));
 if(photos.length)field(t('Bild für die Karte','Image for card','Imagine pentru card'),photo);
 input.rows=2;input.maxLength=85;field(t('Eigener Text (optional)','Your text (optional)','Text propriu (opțional)'),input);
 const wa=el('a','WhatsApp'),fb=el('a','Facebook'),download=el('a',t('Bild speichern','Save image','Salvează imaginea'));
 for(const a of [wa,fb]){a.target='_blank';a.rel='noopener noreferrer'}
 const row=el('div'),imageRow=el('div');row.className=imageRow.className='row85';
 const current=()=>items[Number(choice.value)],message=()=>[current().title,input.value.trim(),current().url].filter(Boolean).join('\n');
 const copy=btn(t('Text & Link kopieren','Copy text & link','Copiază textul și linkul'),async()=>{
  try{await navigator.clipboard.writeText(message());status.textContent=t('Kopiert','Copied','Copiat')}catch{prompt(heading,message())}
 });
 let file,objectUrl,rev=0;
 const send=btn(t('Bild teilen …','Share image …','Distribuie imaginea …'),async()=>{
  if(!file)return;
  try{
   if(!navigator.share||!navigator.canShare?.({files:[file]})){download.click();status.textContent=t('Öffne das gespeicherte Bild in deiner App.','Open the saved image in your app.','Deschide imaginea salvată în aplicație.');return}
   await navigator.share({files:[file]})
  }catch(e){if(e.name!=='AbortError')status.textContent=t('Bitte Bild speichern und in der App öffnen.','Save the image and open it in the app.','Salvează imaginea și deschide-o în aplicație.')}
 });
 send.className='primary';row.append(wa,fb);imageRow.append(send,download);
 d.append(link,row,el('small',t('WhatsApp übernimmt Text und Link. Facebook erhält nur den öffentlichen Link.','WhatsApp gets text and link. Facebook gets the public link only.','WhatsApp primește textul și linkul. Facebook primește doar linkul public.')),copy,el('h3','Instagram · WhatsApp · Facebook'),canvas,status,imageRow,el('small',t('„Bild teilen“ öffnet die App-Auswahl, wenn verfügbar. Sonst speichere die Karte und öffne sie in deiner App.','“Share image” opens available apps. Otherwise save the card and open it in your app.','„Distribuie imaginea” deschide aplicațiile disponibile. Altfel salvează cardul și deschide-l în aplicație.')));
 function release(){if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null}
 let timer;
 function update(){
  const item=current(),v=++rev,caption=input.value.trim();
  clearTimeout(timer);release();file=null;send.disabled=true;download.hidden=true;download.removeAttribute('href');
  wa.href='https://wa.me/?text='+encodeURIComponent(message());fb.href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(item.url);
  link.textContent=item.title+' · '+item.url;link.style.overflowWrap='anywhere';
  canvas.hidden=true;canvas.style.display='none';status.textContent='…';
  timer=setTimeout(async()=>{
   let img=null,warning='';
   const src=photos[Number(photo.value)]||item.img;
   if(src)try{img=await picture(src)}catch{warning=t('Foto nicht geladen. Karte ohne Foto.','Photo unavailable. Card without photo.','Fotografie indisponibilă. Card fără fotografie.')}
   await loadQR().catch(()=>{qr=null});
   if(v!==rev||!d.open)return;
   draw(canvas,item.title,item.url,img,caption);
   canvas.hidden=false;canvas.style.display='block';
   canvas.toBlob(blob=>{
    if(v!==rev||!d.open)return;
    if(!blob){status.textContent=t('Bild nicht verfügbar','Image unavailable','Imagine indisponibilă');return}
    file=new File([blob],'hai-la-masa.jpg',{type:'image/jpeg'});objectUrl=URL.createObjectURL(file);
    download.href=objectUrl;download.download=file.name;download.hidden=false;send.disabled=false;status.textContent=warning
   },'image/jpeg',.92)
  },130)
 }
 input.oninput=choice.onchange=photo.onchange=update;
 document.body.append(d);d.onclose=()=>{clearTimeout(timer);rev++;release();d.remove()};d.showModal();update()
}
function control(make,l=lang()){
 const t=tr(l),b=btn('↗ '+t('Teilen','Share','Distribuie'),async()=>{
  b.disabled=true;try{open({...await make(),language:l})}finally{b.disabled=false}
 });b.className='shareOpen85';return b
}
window.hlmShare={control,entry,recipe,root};
})();