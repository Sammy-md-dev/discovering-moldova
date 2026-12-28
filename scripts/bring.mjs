// From repo root: node scripts/bring.mjs. Review the diff before publishing.
import {readFileSync as read, writeFileSync as write} from 'node:fs';
const paths=['recipes?select=id,slug,title,base_servings,category,cover_url,editor_page&active=eq.true&recipe_published=eq.true&order=title','recipe_ingredients?select=*&order=sort_order','ingredients?select=*'];
const [,root,key]=read('recipes/kitchen-data.js','utf8').match(/const root='([^']+)',key='([^']+)'/);
const [recipes,rows,ingredients]=await Promise.all(paths.map(async path=>{
 const r=await fetch(root+path,{headers:{apikey:key}});
 if(!r.ok)throw Error(path+' '+r.status);
 return r.json()
}));
const names={'tocanita-de-porc':'tocanita'};
const units={pcs:'',clove:'Zehen',bulb:'Knolle',head:'Kopf',tbsp:'EL',tsp:'TL'};
function ingredient(row){
 const i=ingredients.find(x=>x.id===row.ingredient_id);
 if(!i?.name_de)throw Error('Missing ingredient '+row.ingredient_id);
 const number=x=>String(x).replace('.',',');
 const quantity=row.quantity==null?'':number(row.quantity)+(row.quantity_max?'–'+number(row.quantity_max):'');
 return [quantity,units[row.unit]??row.unit,i.name_de,row.note_de==='Größe L'?'(Größe L)':'',row.optional?'(optional)':''].filter(Boolean).join(' ')
}
const manifest={};
if(!recipes.length)throw Error('Empty catalogue');
for(const recipe of recipes){
 const slug=recipe.slug;
 if(!/^[a-z0-9-]+$/.test(slug)||recipe.editor_page)continue;
 const path='recipes/'+(names[slug]||slug)+'.html';
 const html=read(path,'utf8');
 if(!html.includes('bring.js?v=69'))continue;
 const image=html.match(/<img[^>]* src="([^"]+)"/)?.[1];
 const url='https://hailamasa.md/'+path;
 const schema={'@context':'https://schema.org','@type':'Recipe',name:recipe.title,url,
 author:{'@type':'Organization',name:'Hai la masă!',url:'https://hailamasa.md/'},
 image:new URL(image||'/recipe-placeholder.webp',url).href,
 recipeYield:String(recipe.base_servings),recipeCuisine:'Moldovan',
 recipeIngredient:rows.filter(r=>r.recipe_id===recipe.id).map(ingredient)};
 if(!schema.recipeIngredient.length||!recipe.base_servings)throw Error('Incomplete '+slug);
 const tag='<script id="bring-recipe" type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>';
 write(path,html.replace(/<script id="bring-recipe"[^>]*>.*?<\/script>/s,'').replace('</title>',()=>'</title>'+tag));
 manifest[slug]=[url,recipe.base_servings];
}
if(!Object.keys(manifest).length)throw Error('No supported recipes');
const js=read('recipes/bring.js','utf8');
write('recipes/bring.js',js.replace(/const recipes=.*?;\n/,()=> 'const recipes='+JSON.stringify(manifest)+';\n'));
