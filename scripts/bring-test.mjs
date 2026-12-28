import {mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {compile,pages} from '../recipes/bring-data.mjs';
import {generate} from './bring.mjs';
const cwd=process.cwd(),test=mkdtempSync(join(tmpdir(),'bring-'));
try{
 process.chdir(test);mkdirSync('recipes');
 const read=p=>readFileSync(p,'utf8');
 for(const name of pages.values())writeFileSync('recipes/'+name+'.html','<title>Test</title>');
 writeFileSync('recipes/bring.js','const recipes={};\n');
 const recipe={id:1,title:'New </script> recipe',slug:'test-70',active:true,editor_page:true,recipe_published:true,base_servings:4};
 const all=[recipe,{...recipe,slug:'sarmale',editor_page:false,id:2},{...recipe,slug:'draft',recipe_published:false}];
 const ingredients=[{id:11,name_de:'Reis',name_ro:'Orez',name_ru:'Рис'}];
 const rows=[1,2].map(recipe_id=>({recipe_id,ingredient_id:11,quantity:100,quantity_max:150,unit:'g'}));
 const update=()=>generate(compile(all,rows,ingredients));
 update();
 assert(read('recipes/bring/de--ro--test-70.html').includes('150 g Reis / Orez'));
 assert(read('recipes/bring/de--ru--sarmale.html').includes('150 g Reis / Рис'));
 const file='recipes/bring/test-70.html',fixed='recipes/sarmale.html';
 assert(read(file).includes('150 g Reis'));assert(!read(file).includes('New </script>'));
 assert(!read('recipes/bring.js').includes('draft'));assert(read(fixed).includes('150 g Reis'));
 ingredients[0].name_de='Langkornreis';recipe.base_servings=8;rows[0].quantity_max=220;
 update();assert(read(file).includes('220 g Langkornreis'));assert(read(fixed).includes('150 g Langkornreis'));
 assert(read(file).includes('"recipeYield":"8"'));
 const previous=read(fixed);update();assert.equal(previous,read(fixed));
 recipe.active=false;all[1].recipe_published=false;update();
 assert(!existsSync(file));assert.equal(read(fixed),'<title>Test</title>');assert.equal(read('recipes/bring.js'),'const recipes={};\n');
 console.log('PASS')
}finally{process.chdir(cwd);rmSync(test,{recursive:true,force:true})}
