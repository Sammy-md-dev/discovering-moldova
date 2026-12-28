// Shared personal wine scale. No inferred scores.
window.vines62=function(language){
 const L=(de,en,ro)=>({de,en,ro}[language]||en);
 const node=(tag,text='')=>{const x=document.createElement(tag);x.textContent=text;return x};
 const labels=[L('Noch nicht bewertet','Not rated yet','Încă fără notă'),L('Nicht mein Geschmack','Not for me','Nu e pe gustul meu'),L('Einmal reicht mir','Once was enough','O dată mi-a ajuns'),L('Zum richtigen Anlass gerne','For the right occasion','La ocazia potrivită'),L('Bestelle ich gerne wieder','I’d order it again','Aș mai comanda'),L('Den hätte ich gerne immer zu Hause!','I’d always keep a bottle at home!','Aș avea mereu o sticlă acasă!')];
 const kind={red:L('Rotwein','Red','Roșu'),white:L('Weißwein','White','Alb'),rose:L('Rosé','Rosé','Roze'),sparkling:L('Schaumwein','Sparkling','Spumant'),other:L('Sonstige','Other','Altele')};
 const traits={fruit:L('Fruchtig','Fruity','Fructat'),spice:L('Würzig','Spicy','Condimentat'),soft:L('Samtig','Velvety','Catifelat'),fresh:L('Frisch','Fresh','Proaspăt'),dry:L('Nicht zu süß','Not too sweet','Nu prea dulce'),acid:L('Angenehme Säure','Pleasant acidity','Aciditate plăcută'),smooth:L('Wenig bitter','Low bitterness','Puțin amar'),easy:L('Unkompliziert','Easy-going','Lejer'),fine:L('Elegant','Elegant','Elegant'),bold:L('Kräftig','Bold','Intens'),surprise:L('Überraschend','Surprising','Surprinzător'),unique:L('Außergewöhnlich','Distinctive','Deosebit'),balanced:L('Ausgewogen','Balanced','Echilibrat'),memorable:L('Bleibt in Erinnerung','Memorable','Memorabil')};
 const prices={1:L('Würde ich sofort wieder kaufen','I’d buy it again today','L-aș cumpăra din nou imediat'),2:L('Seinen Preis wert','Worth the price','Merită prețul'),3:L('Für besondere Anlässe','For special occasions','Pentru ocazii speciale'),4:L('Für mich zu teuer','Too expensive for me','Prea scump pentru mine')};
 const why=L('Ich mag ihn, weil …','I like it because…','Îmi place pentru că…'),fav=L('Mein Favorit','My favourite','Preferatul meu'),price=L('Preis-Leistung','Value for money','Raport calitate-preț');
 const vine='<svg aria-hidden="true" width="38" height="40" viewBox="0 0 42 46" fill="currentColor"><path d="M21 19C21 9 27 3 35 4q6 2 3 7q-4 3-5-1M21 16Q17 4 9 3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M19 14Q9 18 2 9l5-1L5 2l8 3 2-4Q20 5 19 14M24 15l4-7 2 4 7 1-4 4 2 3q-7 0-11-5"/><g stroke="#182c26" stroke-width="1.5"><circle cx="12" cy="21" r="5.6"/><circle cx="22" cy="21" r="5.6"/><circle cx="32" cy="23" r="5.6"/><circle cx="17" cy="30" r="5.6"/><circle cx="27" cy="31" r="5.6"/><circle cx="22" cy="39" r="5.6"/></g></svg>';
 function ranking(rows){
  const table=node('table'),head=table.createTHead().insertRow(),body=table.createTBody();
  table.style.cssText='grid-column:1/-1;width:100%;border-collapse:collapse;background:#182c26;color:#f4eee5;text-align:left;font:inherit';
  for(const label of [L('Platz','Rank','Loc'),L('Wein','Wine','Vin'),L('Bewertung','Rating','Notă')]){
   const th=node('th',label);th.scope='col';th.style.cssText='padding:10px 5px;color:#d5bc83;font-size:14px';head.append(th)
  }
  for(const {rank,name,score,url,select} of rows){
   const tr=body.insertRow(),pos=tr.insertCell(),wine=tr.insertCell(),stars=tr.insertCell();
   for(const cell of tr.cells)cell.style.cssText='border-top:1px solid #49534b;padding:10px 5px;vertical-align:middle';
   pos.textContent=['','🥇','🥈','🥉'][rank]||rank+'.';pos.setAttribute('aria-label',String(rank));pos.style.textAlign='center';pos.style.width='1%';
   const link=node(url?'a':'button',name);
   link.style.cssText='display:block;background:transparent;border:none;text-align:left;color:#f4eee5;white-space:normal;overflow-wrap:anywhere;padding:6px 0;font:inherit;text-decoration:underline;text-decoration-color:#87934e;text-underline-offset:4px';
   if(url)link.href=url;else{link.type='button';link.onclick=select}
   wine.append(link);
   stars.style.width='1%';
   const line=node('span');line.style.cssText='display:flex;color:#e4c47f';line.setAttribute('role','img');line.setAttribute('aria-label',score+' / 5');
   line.innerHTML=vine.repeat(score);
   for(const icon of line.children)icon.style.cssText='flex:none;width:clamp(16px,4.6vw,29px);height:auto';
   stars.append(line)
  }
  return table
 }
 function panel(r,edit){
  const box=node('section'),line=node('div'),caption=node('strong'),nodes=[];
  let score=r.score||0;
  box.style.cssText='background:#182c26;border-left:3px solid #d5bc83;border-radius:10px;padding:14px;margin:16px 0;overflow-wrap:anywhere';
  box.append(node('h3',L('Kein Sommelier. Einfach mein Geschmack.','Not a sommelier. Just my taste.','Nu sunt somelier. E pur și simplu pe gustul meu.')));
  line.style.cssText='display:flex;flex-wrap:wrap;gap:2px;margin:8px 0';
  const paint=()=>{
   nodes.forEach((v,i)=>{v.style.color=i<score?'#e4c47f':'#748780';if(edit)v.setAttribute('aria-pressed',String(i+1===score))});
   caption.textContent=(score?score+' / 5 · ':'')+labels[score]
  };
  if(edit||score){
   if(edit)box.append(node('p',L('Würde ich ihn wieder bestellen?','Would I order it again?','L-aș mai comanda?')));
   box.append(line,caption);caption.setAttribute('aria-live','polite');
   for(let i=1;i<=5;i++){
    const v=node(edit?'button':'span');nodes.push(v);
    v.style.cssText='width:44px;min-height:44px;min-width:0;padding:2px;background:transparent;border:0;display:grid;place-items:center';
    v.innerHTML=vine;
    if(edit){v.type='button';v.title=i+' / 5 · '+labels[i];v.setAttribute('aria-label',v.title);v.onclick=()=>{score=i;paint();v.dispatchEvent(new Event('change',{bubbles:true}))}}
    line.append(v)
   }
   paint()
  }
  if(!edit){
   if(r.favourite)box.append(node('p','◆ '+fav));
   if(kind[r.kind])box.append(node('p',kind[r.kind]));
   const text=r[language]||r.en||r.de||r.ro;
   if(text||r.traits.length)box.append(node('h4',why));
   if(text){
    const p=node('p'), match=/\bsarmale\b/i.exec(text);
    if(match){
     const link=node('a',match[0]);
     link.href='/recipes/sarmale.html';
     link.style.cssText='color:#e4c47f;text-decoration:underline';
     p.append(text.slice(0,match.index),link,text.slice(match.index+match[0].length));
    }else p.textContent=text;
    box.append(p)
   }
   for(const k of r.traits){const chip=node('span',traits[k]);chip.style.cssText='display:inline-block;padding:4px 10px;margin:2px;background:#32483d;border-radius:14px;color:#f4eddd';box.append(chip)}
   if(prices[r.value_code])box.append(node('p',price+' · '+prices[r.value_code]));
   return box
  }
  const reset=node('button',L('Bewertung entfernen','Clear score','Șterge nota'));reset.type='button';reset.style.display='block';reset.onclick=()=>{score=0;paint();reset.dispatchEvent(new Event('change',{bubbles:true}))};box.append(reset);
  function check(name,on){const l=node('label',name),i=node('input');i.type='checkbox';i.checked=!!on;l.style.cssText='display:inline-flex;align-items:center;margin:5px 12px 5px 0;gap:6px';l.prepend(i);box.append(l);return i}
  function select(name,options,value){const l=node('label',name),s=node('select');s.add(new Option('—',''));for(const [v,t] of Object.entries(options))s.add(new Option(t,v));s.value=value||'';l.append(s);box.append(l);return s}
  const favourite=check(fav,r.favourite),type=select(L('Weinart','Wine type','Tip de vin'),kind,r.kind);
  box.append(node('h4',why));
  const picks=Object.keys(traits).map(k=>[k,check(traits[k],r.traits?.includes(k))]);
  const texts=['de','en','ro'].map(k=>{const l=node('label',k.toUpperCase()),i=node('textarea');i.rows=2;i.value=r[k]||'';l.append(i);box.append(l);return [k,i]});
  const val=select(price,prices,r.value_code);
  box.read=()=>{
   const result={score:score||null,favourite:favourite.checked,kind:type.value||null,value_code:Number(val.value)||null,traits:picks.filter(x=>x[1].checked).map(x=>x[0]),...Object.fromEntries(texts.map(([k,i])=>[k,i.value.trim()]))};
   return Object.values(result).some(x=>Array.isArray(x)?x.length:x)?result:null
  };
  return box
 }
 function reviews(wine){
  const block=document.createDocumentFragment();
  function add(name,rating,anonymous=false){
   const part=panel(rating,false);
   const head=part.querySelector('h3');
   head.textContent=anonymous?L('Anonymer Masa-Gast','Anonymous Masa guest','Oaspete Masa anonim'):name;
   if(anonymous){
    const img=node('img');img.src='/rebstock.svg';img.alt='';img.width=42;img.height=42;img.style.cssText='vertical-align:middle;margin-right:10px;border:1px solid #d8bc7c;border-radius:50%';head.prepend(img)
   }
   block.append(part)
  }
  if(wine.rating)add('Matthias',wine.rating);
  for(const item of wine.reviews||[])add(item.name,item.rating,item.anonymous117===true);
  return block
 }
 return {kind,panel,ranking,reviews}
};