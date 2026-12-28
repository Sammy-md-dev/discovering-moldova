(()=>{
const base='https://deetcscjutufirrstphv.supabase.co',prefix='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/authenticated/hlm-photos/',headers={apikey:'sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM'};
const node=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n};
const page=slug=>'/recipes/recipe.html?dish='+encodeURIComponent(slug);
const cache=new Map();
window.hlmPhoto=async(img,url,anchor)=>{
 if(!url)return;
 const u=new URL(url,location.href);
 if(!['http:','https:'].includes(u.protocol))return;
 let src=u.href;
 if(src.startsWith(prefix)){
 if(!cache.has(src))cache.set(src,fetch(src,{headers,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return URL.createObjectURL(await r.blob())}));
 try{src=await cache.get(src)}catch{cache.delete(src);return}
 }
 img.src=src;if(anchor)anchor.href=src
};
async function read(path){const res=await fetch(base+'/rest/v1/'+path,{headers,cache:'no-store'});if(!res.ok)throw Error();return res.json()}
const list=document.querySelector('#catalogue'),root=document.querySelector('#recipe47');
async function historyFor(id){
 async function script(name){
  const s=node('script');s.src='/recipes/'+name;
  await new Promise((ok,fail)=>{s.onload=ok;s.onerror=fail;document.head.append(s)})
 }
 try{
  if(!window.dmKitchen)await script('kitchen-data.js?v=1');
  if(!window.dmRecipeHistory)await script('recipe-history.js?v=49');
  const data=await window.dmRecipeHistory.load(id);
  return data.sections.length?data:null
 }catch{return null}
}
async function load(){
 const rows=await read('recipes?select=id,slug,title,base_servings,category,cover_url,editor_page&active=eq.true&recipe_published=eq.true&order=title');
 const index=new Map(rows.filter(r=>r.editor_page).map(r=>[r.slug,r]));
 function patch(a){const m=a.pathname.match(/^\/recipes\/([^/]+)\.html$/);if(a.origin===location.origin&&m&&index.has(m[1])&&!a.search)a.href=page(m[1])}
 if(list){
 for(const r of rows){
 const slug=r.slug==='tocanita-de-porc'?'tocanita':r.slug;
 let a=Array.from(list.querySelectorAll('a')).find(x=>x.pathname==='/recipes/'+slug+'.html');
 if(!a&&r.editor_page){const li=node('li');li.dataset.key=r.category||'';a=node('a');a.href=page(r.slug);const img=node('img');img.alt='';img.loading='lazy';img.src='../recipe-placeholder.webp';a.append(img,r.title);li.append(a);list.append(li)}
 if(a&&r.cover_url)hlmPhoto(a.querySelector('img'),r.cover_url)
 }
 document.querySelector('#q')?.dispatchEvent(new Event('input'));
 }
 if(index.size){
 document.querySelectorAll('a[href]').forEach(patch);
 new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1){if(n.matches('a[href]'))patch(n);n.querySelectorAll('a[href]').forEach(patch)}}).observe(document.body,{childList:true,subtree:true})
 }
 if(!root){
 const file=location.pathname.split('/').pop().replace(/\.html$/,'');
 const entry=rows.find(x=>x.slug===(file==='tocanita'?'tocanita-de-porc':file));
 if(entry?.cover_url&&location.pathname.startsWith('/recipes/')){const img=node('img');img.alt=entry.title;img.style.cssText='display:block;width:100%;max-height:65vh;object-fit:contain;margin:16px auto';document.querySelector('main')?.prepend(img);hlmPhoto(img,entry.cover_url)}
 if(entry&&location.pathname.startsWith('/recipes/')&&!document.querySelector('#history-mount,#culture-history,script[src*="recipe-history.js"]')){
 const history=await historyFor(entry.id);
 if(history){
  const slot=node('div');document.querySelector('main')?.append(slot);
  const display=()=>slot.replaceChildren(window.dmRecipeHistory.render(history));display();
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setTimeout(display,0)))
 }
 }
 return
 }
 const dish=index.get(new URLSearchParams(location.search).get('dish'));if(!dish)throw Error();
 const k=window.dmKitchen,{t,loc}=k;
 const [c,history,steps]=await Promise.all([k.catalog(),historyFor(dish.id),read('recipe_steps?recipe_id=eq.'+encodeURIComponent(dish.id)+'&order=sort_order')]);
 const content=c.content.find(x=>x.recipe_id===dish.id)||{},items=c.rows.filter(x=>x.recipe_id===dish.id);
 if(!items.length||!steps.length)throw Error();
 let portions=dish.base_servings;
 document.title=dish.title+' · Hai la masă!';
 function render(){
 document.documentElement.lang=k.lang();
 const h=node('h1',dish.title);root.replaceChildren(h);
 if(dish.cover_url){const img=node('img');img.alt=dish.title;hlmPhoto(img,dish.cover_url);root.append(img)}
 for(const field of ['intro','story_title','story'])if(loc(content,field))root.append(node(field==='story_title'?'h2':'p',loc(content,field)));
 if(history)root.append(window.dmRecipeHistory.render(history));
 const time=[['preparation',t('Vorbereitung','Prep','Pregătire')],['cooking',t('Garen','Cooking','Gătire')],['cooling',t('Abkühlen','Cooling','Răcire')],['resting',t('Ruhezeit','Rest','Repaus')]].filter(([f])=>content[f+'_minutes']).map(([f,l])=>l+' · '+content[f+'_minutes']+(content[f+'_minutes_max']?'–'+content[f+'_minutes_max']:'')+' min');
 if(time.length)root.append(node('p',time.join(' / ')));
 const l=node('label',t('Portionen ','Servings ','Porții ')),p=node('input');p.type='number';p.min=1;p.max=100;p.value=portions;l.append(p);root.append(l,node('h2',t('Zutaten','Ingredients','Ingrediente')));
 const ingredients=node('div');root.append(ingredients);
 function scale(){
 const scaled=items.map(x=>k.scaled(x,portions,dish.base_servings));ingredients.replaceChildren();if(window.hlmCookRecipe)ingredients.append(hlmCookRecipe(dish,portions,c,scaled,steps));
 for(const x of scaled){const row=node('p',k.label(c,x)+(x.optional||x.is_optional?t(' (optional)',' (optional)',' (opțional)'):''));row.append(k.shopLinks(c,x.ingredient_id));ingredients.append(row)}
 const shop=node('details');shop.append(node('summary',t('Einkaufsliste','Shopping list','Lista de cumpărături')),k.shopping(c,scaled));ingredients.append(shop);if(window.bringRecipe)ingredients.append(bringRecipe(dish.slug,portions,k.lang()))
 }
 p.onchange=()=>{portions=Math.min(100,Math.max(1,Math.round(Number(p.value)||dish.base_servings)));p.value=portions;scale()};scale();
 const ol=node('ol');for(const s of steps)ol.append(node('li',loc(s,'instruction')+(s.duration_minutes?' · '+s.duration_minutes+' min':'')));
 root.append(node('h2',t('Zubereitung','Method','Preparare')),ol,node('p',loc(content,'serving')));
 const a=node('a',t('Zum Menüplaner','Menu planner','Planificator'));a.href='../menu/index.html?recipe='+encodeURIComponent(dish.slug);root.append(a);
 }
 render();document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem('dm-language',b.dataset.lang);render()}))
}
if(!location.pathname.startsWith('/admin/'))load().catch(()=>{if(root)root.textContent=window.dmKitchen.t('Rezept derzeit nicht verfügbar.','Recipe currently unavailable.','Rețetă indisponibilă momentan.')})
})();