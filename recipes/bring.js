(()=>{
 const recipes={"ardei-umpluti":["https://hailamasa.md/recipes/ardei-umpluti.html",4,false],"baba-neagra":["https://hailamasa.md/recipes/baba-neagra.html",10,true],"mamaliga":["https://hailamasa.md/recipes/mamaliga.html",6,false],"salata-olivier":["https://hailamasa.md/recipes/salata-olivier.html",6,false],"sarmale":["https://hailamasa.md/recipes/sarmale.html",4,true],"tocanita-de-porc":["https://hailamasa.md/recipes/tocanita.html",9,false]};
 window.bringRecipe=(slug,servings,language,menuTitle)=>{
  const box=document.createElement('span');
  if(!Object.hasOwn(recipes,slug))return box;
  const [url,base]=recipes[slug],count=Math.max(1,Math.min(100,Math.round(Number(servings)||base)));
  const label=({de:'Auf die Bring! Einkaufsliste',ro:'Adaugă în Bring!',en:'Add to Bring!'})[language]||'Add to Bring!';
  const a=document.createElement('a');
  a.href='https://api.getbring.com/rest/bringrecipes/deeplink?'+new URLSearchParams({url,source:'web',baseQuantity:base,requestedQuantity:count});
  a.target='_blank';a.rel='noopener noreferrer';
  a.style.cssText='display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 14px;box-sizing:border-box;max-width:100%;background:#203d32;color:#fff4db;border:1px solid #d5bc83;border-radius:8px;text-decoration:none;font:600 16px/1.35 system-ui;overflow-wrap:anywhere';
  a.innerHTML='<svg aria-hidden="true" width="23" height="23" style="flex:none" viewBox="0 0 24 24" fill="none" stroke="#d5bc83" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9h20M3 9l2 11h14l2-11M6 9l4-6m8 6-4-6M9 13v3m6-3v3"/></svg>';
  a.append((menuTitle||label)+' · '+count+' '+({de:'Port.',en:'serv.',ro:'porții'}[language]||'serv.'));
  box.className='bring-link';box.style.cssText='display:block;margin:12px 0';box.append(a);
  if(!menuTitle){
   const note=document.createElement('small');note.style.cssText='display:block;margin-top:5px;font:14px/1.4 system-ui';
   note.textContent=({de:'Alle Rezeptzutaten auf Deutsch, ohne zusätzliche Beilagen.',en:'All recipe ingredients in German, excluding extra sides.',ro:'Toate ingredientele rețetei în germană, fără garnituri suplimentare.'})[language];
   if(recipes[slug][2]??['sarmale','baba-neagra'].includes(slug))note.textContent+=' '+({de:'Bei Mengenangaben mit Spanne gilt der höhere Wert.',en:'Quantity ranges use the higher amount.',ro:'Pentru intervale se folosește valoarea mai mare.'})[language];box.append(note)
  }
  return box
 };
})();