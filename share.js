// Public links and locally rendered cards. No upload or platform SDK.
(()=>{
if(window.hlmShare)return;
const base=new URL('./',document.currentScript.src),root='https://hailamasa.md/';
const el=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const lang=()=>localStorage.getItem('dm-language')||'en';
const tr=l=>(de,en,ro)=>({de,en,ro})[l]||en;
const btn=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b};
// Font Awesome Free 6.7.2 by @fontawesome, Copyright 2024 Fonticons, Inc.
// https://fontawesome.com/license/free · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
// Brand icon paths from https://github.com/FortAwesome/Font-Awesome/tree/6.7.2/svgs/brands rendered in gold.
const logos={"Instagram":["0 0 448 512","M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"],"Facebook":["0 0 512 512","M512 256C512 114.6 397.4 0 256 0S0 114.6 0 256C0 376 82.7 476.8 194.2 504.5V334.2H141.4V256h52.8V222.3c0-87.1 39.4-127.5 125-127.5c16.2 0 44.2 3.2 55.7 6.4V172c-6-.6-16.5-1-29.6-1c-42 0-58.2 15.9-58.2 57.2V256h83.6l-14.4 78.2H287V510.1C413.8 494.8 512 386.9 512 256h0z"],"WhatsApp":["0 0 448 512","M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"],"Viber":["0 0 512 512","M444 49.9C431.3 38.2 379.9.9 265.3.4c0 0-135.1-8.1-200.9 52.3C27.8 89.3 14.9 143 13.5 209.5c-1.4 66.5-3.1 191.1 117 224.9h.1l-.1 51.6s-.8 20.9 13 25.1c16.6 5.2 26.4-10.7 42.3-27.8 8.7-9.4 20.7-23.2 29.8-33.7 82.2 6.9 145.3-8.9 152.5-11.2 16.6-5.4 110.5-17.4 125.7-142 15.8-128.6-7.6-209.8-49.8-246.5zM457.9 287c-12.9 104-89 110.6-103 115.1-6 1.9-61.5 15.7-131.2 11.2 0 0-52 62.7-68.2 79-5.3 5.3-11.1 4.8-11-5.7 0-6.9.4-85.7.4-85.7-.1 0-.1 0 0 0-101.8-28.2-95.8-134.3-94.7-189.8 1.1-55.5 11.6-101 42.6-131.6 55.7-50.5 170.4-43 170.4-43 96.9.4 143.3 29.6 154.1 39.4 35.7 30.6 53.9 103.8 40.6 211.1zm-139-80.8c.4 8.6-12.5 9.2-12.9.6-1.1-22-11.4-32.7-32.6-33.9-8.6-.5-7.8-13.4.7-12.9 27.9 1.5 43.4 17.5 44.8 46.2zm20.3 11.3c1-42.4-25.5-75.6-75.8-79.3-8.5-.6-7.6-13.5.9-12.9 58 4.2 88.9 44.1 87.8 92.5-.1 8.6-13.1 8.2-12.9-.3zm47 13.4c.1 8.6-12.9 8.7-12.9.1-.6-81.5-54.9-125.9-120.8-126.4-8.5-.1-8.5-12.9 0-12.9 73.7.5 133 51.4 133.7 139.2zM374.9 329v.2c-10.8 19-31 40-51.8 33.3l-.2-.3c-21.1-5.9-70.8-31.5-102.2-56.5-16.2-12.8-31-27.9-42.4-42.4-10.3-12.9-20.7-28.2-30.8-46.6-21.3-38.5-26-55.7-26-55.7-6.7-20.8 14.2-41 33.3-51.8h.2c9.2-4.8 18-3.2 23.9 3.9 0 0 12.4 14.8 17.7 22.1 5 6.8 11.7 17.7 15.2 23.8 6.1 10.9 2.3 22-3.7 26.6l-12 9.6c-6.1 4.9-5.3 14-5.3 14s17.8 67.3 84.3 84.3c0 0 9.1.8 14-5.3l9.6-12c4.6-6 15.7-9.8 26.6-3.7 14.7 8.3 33.4 21.2 45.8 32.9 7 5.7 8.6 14.4 3.8 23.6z"],"Telegram":["0 0 496 512","M248,8C111.033,8,0,119.033,0,256S111.033,504,248,504,496,392.967,496,256,384.967,8,248,8ZM362.952,176.66c-3.732,39.215-19.881,134.378-28.1,178.3-3.476,18.584-10.322,24.816-16.948,25.425-14.4,1.326-25.338-9.517-39.287-18.661-21.827-14.308-34.158-23.215-55.346-37.177-24.485-16.135-8.612-25,5.342-39.5,3.652-3.793,67.107-61.51,68.335-66.746.153-.655.3-3.1-1.154-4.384s-3.59-.849-5.135-.5q-3.283.746-104.608,69.142-14.845,10.194-26.894,9.934c-8.855-.191-25.888-5.006-38.551-9.123-15.531-5.048-27.875-7.717-26.8-16.291q.84-6.7,18.45-13.7,108.446-47.248,144.628-62.3c68.872-28.647,83.183-33.623,92.511-33.789,2.052-.034,6.639.474,9.61,2.885a10.452,10.452,0,0,1,3.53,6.716A43.765,43.765,0,0,1,362.952,176.66Z"]};
function logo(name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox',logos[name][0]);svg.setAttribute('width',26);svg.setAttribute('height',26);svg.setAttribute('aria-hidden','true');svg.style.cssText='display:block;flex:none;fill:#e5c889';
 path.setAttribute('d',logos[name][1]);svg.append(path);return svg
}
const style=el('style',`
dialog.share85{box-sizing:border-box;width:min(94vw,560px);max-width:96vw;max-height:92dvh;background:#171c22;color:#fff4db;font:16px/1.45 system-ui;padding:16px;border:1px solid #d5bc83;border-radius:16px;overflow:auto;overscroll-behavior:contain}
.share85::backdrop{background:#091311e0}.share85 h2{color:#e5ca86;font:600 24px Georgia;margin:6px 0 14px}
.share85 canvas{display:block;width:min(100%,290px);height:auto;margin:12px auto;border:1px solid #b8a47a;border-radius:8px}
.share85 small,.share85 label{display:block;margin:8px 0;color:#e3ddcf}
.share85 button,.share85 a,.share85 select,.share85 textarea,button.shareOpen85{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;padding:10px 12px;border:1px solid #ba9e6d;background:#203d32;color:#fff4db;border-radius:8px;text-decoration:none;min-height:44px;font:600 16px/1.35 system-ui;cursor:pointer;margin:4px 5px 4px 0;max-width:100%}
.share85 select,.share85 textarea{display:block;width:100%;font-weight:400;background:#242c32}.share85 textarea{resize:vertical;cursor:text}.share85 button:disabled{opacity:.55}
.share85 button.primary{background:#782448}.share85 .close85{float:right;margin:0 0 8px 10px}.share85 [role=status]{color:#ffdc91}
.share85 .row85{display:flex;flex-wrap:wrap;gap:6px}.share85 .row85>*{flex:1 1 130px;margin:0}.share85 a[hidden]{display:none}

.share85 .brands86{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin:14px 0 8px}
.share85 .brands86>*{flex:1 1 88px;flex-direction:column;gap:5px;margin:0;padding:9px 3px;font:600 14px/1.3 system-ui;min-width:0}
.share85 .brands86>*:hover,button.top86:hover{background:#71304d}
button.top86{width:fit-content;max-width:100%;margin:8px 0 18px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px;padding:12px 14px;color:#fff4db;font:600 16px system-ui}
button.top86 span{display:inline-flex;gap:10px;align-items:center}
button.top86 svg{width:22px;height:22px}
@container(max-width:270px){
 main .actions121 #jump120>svg{display:none}
 main .actions121 #jump120>span{font-size:13px}
}
main .title121{font-size:clamp(2rem,4.2vw,3.35rem)!important;font-weight:700!important;line-height:1.13!important;color:#e8cc8c!important;margin:12px 0 18px!important;text-wrap:balance}
main .actions121{display:flex;align-items:center;gap:10px;margin:0 0 22px;container-type:inline-size}
main .actions121>button{margin:0!important;min-height:48px!important;box-sizing:border-box;border-radius:9px!important;flex-wrap:nowrap;justify-content:center;padding:8px 14px!important;font:600 16px/1.2 system-ui}
main .actions121 .top86>svg{display:none!important}
main .actions121 #jump120{order:3;background:#762345!important;color:#fff4db!important}
main .actions121 #jump120 svg{color:#ebcc89;flex:none}
@container(max-width:680px){
 main .actions121 .top86>span{display:none}
 main .actions121 .top86>svg{display:block!important;margin:0!important}
}
@container(max-width:500px){
 main .actions121 .fav88 span{display:none}
 main .actions121 :is(.fav88,.top86){width:48px;flex:none;padding:0!important;font-size:0!important;gap:0}
 main .actions121 #jump120{flex:1;padding:8px 4px!important;gap:4px!important;font-size:15px!important}
}
.share85 h3{margin:14px 0 4px;color:#e5c889;font:600 20px Georgia}
`);document.head.append(style);
const recipe=slug=>{
 if(!slug)return root+'recipes/';
 const known=['baba-neagra','sarmale','tocanita-de-porc','mamaliga','salata-olivier','ardei-umpluti','bors-rosu'];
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
 const tg=el('a','Telegram'),vb=el('a','Viber'),ig=btn('Instagram',()=>send.click());
 for(const a of [wa,fb,tg]){a.target='_blank';a.rel='noopener noreferrer'}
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
 send.className='primary';row.className='brands86';
 for(const a of [ig,fb,wa,vb,tg]){const name=a.textContent;a.prepend(logo(name));row.append(a)}
 ig.title=t('Instagram im Teilen-Menü auswählen','Choose Instagram in the share sheet','Alege Instagram în meniul de distribuire');
 imageRow.append(send,download);
 d.append(row,el('small',t('Instagram im Teilen-Menü wählen. WhatsApp, Viber und Telegram übernehmen Text und Link. Facebook erhält den Link.','Choose Instagram in the share sheet. WhatsApp, Viber and Telegram get text and link. Facebook gets the link.','Alege Instagram în meniul de distribuire. WhatsApp, Viber și Telegram primesc textul și linkul. Facebook primește linkul.')),link,copy,el('h3',t('Deine Bildkarte','Your image card','Cardul tău')),canvas,status,imageRow,el('small',t('Fehlt deine App in der Auswahl? Speichere das Bild und öffne es in der App.','App missing? Save the image and open it in your app.','Lipsește aplicația? Salvează imaginea și deschide-o în aplicație.')));
 function release(){if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null}
 let timer;
 function update(){
  const item=current(),v=++rev,caption=input.value.trim();
  clearTimeout(timer);release();file=null;ig.disabled=send.disabled=true;download.hidden=true;download.removeAttribute('href');
  vb.href='viber://forward?text='+encodeURIComponent(message());
  tg.href='https://t.me/share/url?url='+encodeURIComponent(item.url)+'&text='+encodeURIComponent([item.title,caption].filter(Boolean).join('\n'));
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
    download.href=objectUrl;download.download=file.name;download.hidden=false;ig.disabled=send.disabled=false;status.textContent=warning
   },'image/jpeg',.92)
  },130)
 }
 input.oninput=choice.onchange=photo.onchange=update;
 document.body.append(d);d.onclose=()=>{clearTimeout(timer);rev++;release();d.remove()};d.showModal();update()
}
function control(make,l=lang()){
 const t=tr(l),b=btn(t('Teilen','Share','Distribuie'),async()=>{
  b.disabled=true;try{open({...await make(),language:l})}finally{b.disabled=false}
 });b.className='shareOpen85';
 const mark=document.createElementNS('http://www.w3.org/2000/svg','svg');
 mark.setAttribute('viewBox','0 0 24 24');mark.setAttribute('aria-hidden','true');mark.style.cssText='width:20px;height:20px;margin-right:6px;flex:none';
 mark.innerHTML='<g stroke="#e5c889" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/></g>';
 b.prepend(mark);return b
}
window.hlmShare={control,entry,recipe,root};
function mountRecipe(){
 const page=location.pathname.split('/').pop().replace(/\.html$/,'');
 if(!location.pathname.includes('/recipes/')||!page||page==='index')return;
 const main=document.querySelector('main');if(!main)return;
 const dynamic=page==='recipe',slug=dynamic?new URLSearchParams(location.search).get('dish'):page==='tocanita'?'tocanita-de-porc':page;
 if(!slug)return;
 function mount(){
  const old=main.querySelector('.top86');if(old)old.remove();
  let heading=dynamic?main.querySelector('h1'):main.querySelector('.title121,[data-share-title]');
  if(dynamic&&!heading)return;
  const title=dynamic?heading.textContent:document.title.split(' – Discovering')[0].split(' · ')[0];
  if(!heading){
   heading=[...main.querySelectorAll('h2,h3')].find(x=>x.offsetHeight&&x.offsetTop<750&&x.textContent.trim().startsWith(title.split(' – ')[0]));
   if(!heading||page==='mamaliga'||page==='ardei-umpluti'){heading=el('h2',title);heading.dataset.shareTitle='1';main.prepend(heading)}
  }
  const b=control(()=>{
   const img=main.querySelector('#recipe47 img,#personal-story img,main > img,figure img');
   return {items:[{title,url:recipe(slug),img:img?.currentSrc||img?.src}]}
  });
  const icons=el('span');icons.append(...Object.keys(logos).map(logo));b.classList.add('top86');b.append(icons);
  b.setAttribute('aria-label',b.textContent);b.title=b.textContent;
  heading.classList.add('title121');
  let row=main.querySelector('.actions121');
  if(!row){
   row=el('div');row.className='actions121';heading.after(row);
   const nav=main.querySelector(':scope > nav[aria-label="Recipe sections"]');
   if(nav)row.after(nav);
  }
  row.prepend(b);
  const fav=main.querySelector('.fav88');if(fav&&!row.contains(fav))b.after(fav)
 }
 mount();
 if(dynamic)new MutationObserver(()=>{if(!main.querySelector('.top86')&&main.querySelector('h1'))mount()}).observe(main,{childList:true});
 document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(mount,0)))
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountRecipe);else mountRecipe();
})();