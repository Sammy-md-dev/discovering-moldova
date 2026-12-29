// Masa mea · one local key per favourite. Never store session links or private images.
(()=>{
if(window.hlmFavourites)return;
const prefix='hlm-star88:',base=new URL('.',document.currentScript.src);
const n=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const lang=()=>{try{return localStorage.getItem('dm-language')||'en'}catch{return 'en'}};
const t=(de,en,ro)=>({de,en,ro})[lang()]||en;
const owner=()=>{try{return JSON.parse(localStorage.getItem('masa-session89'))?.user?.id||''}catch{return ''}};
const scope=()=>owner()?'masa89:'+owner()+':':prefix;
const active=k=>{const s=localStorage.getItem(k);return !!s&&!JSON.parse(s).removed};
const key=r=>scope()+(r.kind==='recipe'?'recipe:':'entry:')+r.slug;
const url=r=>new URL(r.kind==='recipe'?(r.dynamic?'recipes/recipe.html?dish='+encodeURIComponent(r.slug):'recipes/'+encodeURIComponent(r.slug==='tocanita-de-porc'?'tocanita':r.slug)+'.html'):'taste/index.html#entry-'+encodeURIComponent(r.slug),base).href;
const star='M12 2.5 15 9l7 .8-5.2 4.9 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.8 9 9Z';
const css=n('style',`
button.fav88{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;min-height:44px;padding:9px 12px;margin:6px 6px 6px 0;background:#172920;color:#fff4db;border:1px solid #b8a47a;border-radius:9px;cursor:pointer;font:600 16px system-ui;vertical-align:middle}
button.fav88 svg{display:block;width:22px;height:22px;stroke:#e5ca86;stroke-width:1.75;stroke-linejoin:round;fill:none}
button.fav88[aria-pressed=true]{background:#722244}
button.fav88[aria-pressed=true] svg{fill:#e5ca86}
#catalogue li{position:relative}
#catalogue li button.fav88{position:absolute;top:10px;right:10px;box-shadow:0 2px 6px #0006;margin:0;padding:8px}
#toast88{position:fixed;z-index:10100;bottom:calc(18px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:92vw;background:#173b33;border:1px solid #e5ca86;color:#fff4db;border-radius:12px;padding:10px 15px;box-shadow:0 3px 25px #0006;font:16px system-ui}
#toast88 a{color:#f8d797;margin-left:12px;font-weight:600}
`);document.head.append(css);
let toast,timer;
function notify(msg){
 if(!toast){toast=n('div');toast.id='toast88';toast.setAttribute('role','status');document.body.append(toast)}
 const link=n('a','Masa mea →');link.href=new URL('masa-mea/index.html',base);
 toast.replaceChildren(msg);if(!document.getElementById('masa88'))toast.append(link);
 toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3200)
}
function all(){
 const rows=[];
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i);if(!k?.startsWith(scope()))continue;
  try{
   const r=JSON.parse(localStorage.getItem(k));
   if(!r.removed&&['recipe','wine','place'].includes(r.kind)&&typeof r.title==='string'&&typeof r.slug==='string'&&key(r)===k)rows.push(r)
  }catch{}
 }
 return rows.sort((a,b)=>b.added-a.added)
}
function button(kind,slug,title,dynamic=false,compact=false){
 const r={kind,slug,title,dynamic},b=n('button');
 b.type='button';b.className='fav88';
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+star+'"/></svg>';
 const label=n('span');if(!compact)b.append(label);
 b.refresh88=()=>{
  let on=false;try{on=active(key(r))}catch{}
  const action=on?t('Aus Favoriten entfernen','Remove from favourites','Elimină din favorite'):t('Zu Favoriten hinzufügen','Add to favourites','Adaugă la favorite');
  b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',action+' · '+title);b.title=action;
  label.textContent=on?t('Gemerkt','Saved','Salvat'):t('Merken','Save','Salvează')
 };
 b.onclick=()=>{
  try{
   const id=key(r),on=active(id);
   if(on&&!owner())localStorage.removeItem(id);
   else localStorage.setItem(id,JSON.stringify({...r,added:Date.now(),...(owner()?{removed:on,pending:true}:{})}));
   if(owner())window.dispatchEvent(new Event('masa-change'));
   notify(on?t('Entfernt','Removed','Eliminat'):t('Gespeichert','Saved','Salvat'));refresh()
  }catch{notify(t('Speichern nicht möglich','Storage unavailable','Stocare indisponibilă'))}
 };
 b.refresh88();return b
}
function recipe(a){
 const u=new URL(a.href),dish=u.searchParams.get('dish'),name=dish||u.pathname.split('/').pop().replace(/\.html$/,'');
 return button('recipe',name==='tocanita'?'tocanita-de-porc':name,a.textContent.trim(),!!dish,true)
}
function refresh(){
 document.querySelectorAll('.fav88').forEach(b=>b.refresh88?.());window.dispatchEvent(new Event('masa88'))
}
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(scope())||e.key==='masa-session89'||e.key.startsWith('hlm-basket-v1'))refresh()});
window.addEventListener('pageshow',refresh);
window.hlmFavourites={button,all,recipe,url,t,scope,owner,refresh};
if(owner()||document.getElementById('masa88')){
 const s=n('script');s.src=new URL('masa-mea/account.js?v=116',base);document.head.append(s)
}
function start(){
 document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(refresh,0)));
 if(!location.pathname.includes('/recipes/'))return;
 const main=document.querySelector('main'),catalogue=document.getElementById('catalogue');
 if(!main)return;
 if(catalogue){
  const mount=()=>{for(const a of catalogue.querySelectorAll('li > a'))if(!a.parentNode.querySelector('.fav88'))a.after(recipe(a))};
  mount();new MutationObserver(mount).observe(catalogue,{childList:true});return
 }
 const page=location.pathname.split('/').pop().replace(/\.html$/,'');
 if(!page||page==='index')return;
 const dynamic=page==='recipe',slug=dynamic?new URLSearchParams(location.search).get('dish'):page==='tocanita'?'tocanita-de-porc':page;
 function detail(){
  if(!slug||main.querySelector('.fav88'))return;
  const title=dynamic?main.querySelector('h1')?.textContent:document.title.replace(/ – Discovering Moldova.*$/,'').split(' · ')[0];
  if(!title)return;
  const b=button('recipe',slug,title,dynamic),anchor=main.querySelector('.actions121 .top86')||main.querySelector('.top86, h1, [data-share-title]')||main.querySelector('h2');
  if(anchor)anchor.after(b);else main.prepend(b)
 }
 setTimeout(detail,0);
 if(dynamic)new MutationObserver(detail).observe(main,{childList:true})
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()
})();