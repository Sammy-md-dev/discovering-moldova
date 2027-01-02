// Shared by the publisher and the admin status check. Anonymous, published data only.
const units={pcs:'',clove:'Zehen',bulb:'Knolle',head:'Kopf',tbsp:'EL',tsp:'TL'};
export const pages=new Map(['ardei-umpluti','baba-neagra','bors-rosu','mamaliga','salata-olivier','sarmale','tocanita-de-porc'].map(s=>[s,s==='tocanita-de-porc'?'tocanita':s]));
function line(row,names){
 const name=names.get(row.ingredient_id);
 if(!name?.trim())throw Error('Missing ingredient '+row.ingredient_id);
 const amount=row.quantity_max??row.quantity;
 if(amount!=null&&!Number.isFinite(Number(amount)))throw Error('Invalid quantity');
 return [amount==null?'':String(amount).replace('.',','),Object.hasOwn(units,row.unit)?units[row.unit]:row.unit,name,row.note_de==='Größe L'?'(Größe L)':'',row.optional?'(optional)':''].filter(Boolean).join(' ')
}
export function compile(recipes,rows,ingredients){
 const names=new Map(ingredients.map(i=>[i.id,i.name_de])),catalog=Object.create(null);
 const pairs=['ro','ru'].map(l=>new Map(ingredients.map(i=>{
  const second=i['name_'+l]?.trim(),de=i.name_de?.trim();
  return [i.id,second&&second!==de?de+' / '+second:de]
 })));
 for(const r of recipes){
  if(!r.active||!r.recipe_published)continue;
  const slug=r.slug;
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||!r.title?.trim()||Object.hasOwn(catalog,slug))throw Error('Invalid published recipe '+r.id);
  if(!pages.has(slug)&&!r.editor_page)continue;
  const items=rows.filter(x=>x.recipe_id===r.id).sort((a,b)=>a.sort_order-b.sort_order||a.id-b.id);
  if(!items.length||!(r.base_servings>0)){console.warn('Incomplete recipe',slug);continue}
  catalog[slug]={name:r.title,base:Number(r.base_servings),ingredients:items.map(x=>line(x,names)),pairs:pairs.map(names=>items.map(x=>line(x,names))),range:items.some(x=>x.quantity_max!=null)};
 }
 return catalog
}
export async function published(root,key){
 async function all(path){
  const out=[];let total;
  do{
   const res=await fetch(root+path+'&limit=500&offset='+out.length,{headers:{apikey:key,Prefer:'count=exact'},cache:'no-store',signal:AbortSignal.timeout(20000)});
   if(!res.ok)throw Error('Public feed unavailable '+res.status);
   const count=res.headers.get('content-range')?.split('/')[1],page=await res.json();
   if(!Array.isArray(page)||!/^\d+$/.test(count)||total!=null&&total!==Number(count))throw Error('Unstable public feed');
   total=Number(count);
   out.push(...page);
   if(out.length>total||(!page.length&&out.length<total))throw Error('Incomplete public feed')
  }while(out.length<total);
  if(new Set(out.map(row=>row.id)).size!==total)throw Error('Duplicate rows');
  return out
 }
 const list=()=>all('recipes?select=id,slug,title,base_servings,active,recipe_published,editor_page&active=eq.true&recipe_published=eq.true&order=slug');
 const recipes=await list();
 const [rows,ingredients]=await Promise.all([
  all('recipe_ingredients?select=id,recipe_id,ingredient_id,quantity,quantity_max,unit,optional,note_de,sort_order&recipe_id=not.is.null&order=id'),
  all('ingredients?select=id,name_de,name_ro,name_ru&order=id')
 ]);
 if(JSON.stringify(recipes)!==JSON.stringify(await list()))throw Error('Publication changed during sync');
 if(recipes.length&&!rows.length)throw Error('Missing ingredient feed');
 return compile(recipes,rows,ingredients)
}
