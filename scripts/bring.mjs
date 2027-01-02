import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,readdirSync,unlinkSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {pages,published,compile} from '../recipes/bring-data.mjs';
const web='https://hailamasa.md/',folder='recipes/bring/';
const tagPattern=/<script id="bring-recipe"[^>]*>.*?<\/script>/gs;
const json=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function generate(catalog){
 const files=new Map(),manifest=Object.create(null);
 for(const [slug,file] of pages){
  const path='recipes/'+file+'.html';
  files.set(path,read(path,'utf8').replace(tagPattern,''))
 }
 // Borș roșu has a public recipe page before its database ingredients are ready.
 const local=files.get('recipes/bors-rosu.html')?.match(/<script type="application\/json" id="local-ingredients">([\s\S]*?)<\/script>/);
 if(local && !catalog['bors-rosu']){
  const data=JSON.parse(local[1]);
  if(!data.length)throw Error('Missing Borș roșu ingredients');
  const recipe={id:1,slug:'bors-rosu',title:'Borș roșu',base_servings:6,active:true,recipe_published:true};
  const rows=data.map(([,q,u,,,,,quantity_max],id)=>({
   id,recipe_id:1,ingredient_id:id,quantity:q?Number(q):null,quantity_max,
   unit:({bunch:'Bund',sprigs:'Zweige'})[u]||u,sort_order:id
  }));
  const names=data.map(([,,,name_de,,name_ro,name_ru],id)=>({id,name_de,name_ro,name_ru}));
  catalog={...catalog,...compile([recipe],rows,names)};
 }
 for(const [slug,r] of Object.entries(catalog)){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))throw Error('Invalid slug');
  const fixed=pages.has(slug);
  const path=fixed?'recipes/'+pages.get(slug)+'.html':folder+slug+'.html';
  const url=web+path;
  const html=fixed?files.get(path):'<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>'+escape(r.name)+'</title></head><body><main><h1>'+escape(r.name)+'</h1><p><a href="/recipes/recipe.html?dish='+slug+'">Hai la masă! · Zum Rezept / View recipe / Vezi rețeta</a></p><ul>'+r.ingredients.map(i=>'<li>'+escape(i)+'</li>').join('')+'</ul></main></body></html>\n';
  if(!html.includes('</title>'))throw Error('Missing title '+path);
  const image=html.match(/<img[^>]* src="([^"]+)"/)?.[1];
  const schema={'@context':'https://schema.org','@type':'Recipe',name:r.name,url,
   author:{'@type':'Organization',name:'Hai la masă!',url:web},image:new URL(image||'/recipe-placeholder.webp',url).href,
   recipeYield:String(r.base),recipeCuisine:'Moldovan',recipeIngredient:r.ingredients};
  files.set(path,html.replace('</title>',()=>'</title><script id="bring-recipe" type="application/ld+json">'+json(schema)+'</script>'));
  for(const [index,lang] of ['ro','ru'].entries()){
   const variant=folder+'de--'+lang+'--'+slug+'.html';
   const translated={...schema,url:web+variant,recipeIngredient:r.pairs[index]};
   files.set(variant,'<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escape(r.name)+'</title><script id="bring-recipe" type="application/ld+json">'+json(translated)+'</script></head><body><main><h1><a href="'+url+'">'+escape(r.name)+'</a></h1><ul>'+translated.recipeIngredient.map(i=>'<li>'+escape(i)+'</li>').join('')+'</ul></main></body></html>\n');
  }
  manifest[slug]=[url,r.base,r.range]
 }
 const js=read('recipes/bring.js','utf8');
 if(!/const recipes=.*?;\n/.test(js))throw Error('Manifest marker missing');
 files.set('recipes/bring.js',js.replace(/const recipes=.*?;\n/,()=> 'const recipes='+json(manifest)+';\n'));
 files.set(folder+'catalog.json',json(Object.fromEntries(Object.entries(catalog).map(([key,{pairs,...value}])=>[key,value])))+'\n');
 mkdirSync(folder,{recursive:true});
 for(const [path,content] of files)if(!existsSync(path)||read(path,'utf8')!==content)write(path,content);
 for(const name of readdirSync(folder)){
  if(/^[a-z0-9-]+\.html$/.test(name)&&!files.has(folder+name)&&read(folder+name,'utf8').includes('id="bring-recipe"'))unlinkSync(folder+name)
 }
 console.log('Bring! recipes:',Object.keys(catalog).length)
}
export async function sync(){
 const [,root,key]=read('recipes/kitchen-data.js','utf8').match(/const root='([^']+)',key='([^']+)'/);
 const first=await published(root,key);
 if(JSON.stringify(first)!==JSON.stringify(await published(root,key)))throw Error('Recipe data changed. Retry on the next run.');
 generate(first)
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await sync();
