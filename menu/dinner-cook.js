// Dinner-specific ingredient check and account-based team progress.
(()=>{
 const {n,t,lang}=dmKitchen;
 const base='https://deetcscjutufirrstphv.supabase.co',apikey='sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM';
 let client,interval;
 async function call(ctx,action,payload={}){
  client ||= new MasaAuthClient({url:base+'/auth/v1',headers:{apikey,Authorization:'Bearer '+apikey},storageKey:'masa-session89',flowType:'pkce',detectSessionInUrl:false});
  const {data:{session}}=await client.getSession();
  if(!session||session.user.id!==ctx.uid)throw Error('Forbidden');
  const r=await fetch(base+'/rest/v1/rpc/cooking106',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000),
   headers:{apikey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},
   body:JSON.stringify({event_id:ctx.id,action,payload})});
  const x=await r.json();
  if(!r.ok)throw Error(r.status===401?'Forbidden':x.message);
  return x
 }
 const quantity=r=>{
  const q=r.quantity_max??r.quantity,u=({pcs:'Stk.',tsp:'TL',tbsp:'EL',clove:'Zehe(n)',head:'Kopf',bulb:'Knolle(n)'})[r.unit]||r.unit||'';
  return q==null?'':Number(q.toFixed(3))+' '+u+' '
 };
 const normalize=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
 window.dinnerCheck106=(ctx,catalog,rows,card,selected)=>{
  clearInterval(interval);
  const panel=n('div'),title=n('h3',t('Vor dem Kochen','Before cooking','Înainte de gătit')),body=n('div'),note=n('small');
  panel.className='check106';panel.append(title,body,note);card.querySelector('.schedule-fields').after(panel);
  const items=dmKitchen.aggregate(rows).map(r=>{
   const ing=catalog.ingredients.find(i=>i.id===r.ingredient_id)||{};
   const dishes=[...new Set(rows.filter(a=>a.ingredient_id===r.ingredient_id&&a.unit===r.unit).map(a=>a.component_id?dmKitchen.loc(catalog.components.find(v=>v.id===a.component_id)||{},'name'):catalog.recipes.find(v=>v.id===a.recipe_id)?.title).filter(Boolean))];
   const forms=['ro','ru','en'].map(l=>quantity(r)+[...new Set([ing.name_de,ing['name_'+l]||ing.name_en].filter(Boolean))].join(' / '));
   for(const l of ['de','en','ro'])if(ing['name_'+l])forms.push([r.quantity_max??r.quantity,r.unit,ing['name_'+l]].filter(Boolean).join(' '));
   return {name:quantity(r)+(ing['name_'+lang()]||ing.name_de||'?'),dishes,forms:forms.map(normalize)}
  });
  let missing=null,prior='',busy=false;
  note.textContent=t('Zutaten werden geprüft …','Checking ingredients …','Se verifică ingredientele …');
  async function check(){
   if(busy||document.hidden)return;
   if(!panel.isConnected)return
   busy=true;
   try{
    const x=await call(ctx,'check');
    const date=Date.parse(x.date),key='prep110:'+ctx.uid+':'+ctx.id+':'+date;
    function remember(){
     try{
      const [target,start]=JSON.parse(card.dataset.prep||'[]');
      if(start&&Math.abs(target-date)<60000&&date>Date.now())localStorage.setItem(key,String(start));
      else localStorage.removeItem(key)
     }catch{}
    }
    if(!card.hasAttribute('data-observed110')){
     card.dataset.observed110='1';
     new MutationObserver(remember).observe(card,{attributes:true,attributeFilter:['data-prep']})
    }
    remember();
    if(!panel.isConnected)return;
    const stamp=JSON.stringify(x);if(stamp===prior)return;
    prior=stamp;body.replaceChildren();
    ctx.kitchen=x.kitchen;ctx.owner=x.owner;ctx.names=x.co?[x.host,x.co]:null;
    const lines=x.shopping.split('\n').map((line,i)=>({name:normalize(line.replace(/^✓ /,'')),ready:line.startsWith('✓ '),home:x.parts[i]?.home}));
    const pending=[],ready=[],home=[];
    for(const item of items){
     const matches=lines.filter(l=>item.forms.includes(l.name));
     const found=matches.length===1&&matches[0].ready?matches[0]:null;
     (found?found.home?home:ready:pending).push(item)
    }
    missing=pending.length;
    body.append(n('strong',x.host+(x.co?' & '+x.co:'')),n('p',ready.length+' '+t('im Wagen','in cart','în coș')+' · '+home.length+' '+t('zu Hause','at home','acasă')+' · '+missing+' '+t('zu prüfen','to check','de verificat')));
    for(const [list,label] of [[pending,t('Offen oder Menge unklar','Missing or quantity unclear','Lipsă sau cantitate neclară')],[home,t('Schon zu Hause','At home','Acasă')],[ready,t('Eingekauft','Purchased','Cumpărate')]]){
     if(!list.length)continue;
     const details=n('details'),ul=n('ul');details.open=list===pending;
     for(const item of list){const li=n('li',item.name);li.append(n('small',item.dishes.join(' · ')));ul.append(li)}
     details.append(n('summary',label+' · '+list.length),ul);body.append(details)
    }
    if(x.kitchen){const tasks=n('p',x.kitchen);tasks.style.whiteSpace='pre-line';body.append(n('strong',t('Küchenaufgaben','Kitchen tasks','Sarcini în bucătărie')),tasks)}
    if(Date.parse(x.date)>Date.now()){
     const link=n('a',t('Dinnerliste öffnen ↗','Open dinner list ↗','Deschide lista cinei ↗'));link.href='../shopping/index.html?dinner='+encodeURIComponent(ctx.id);link.target='_blank';link.rel='noopener';body.append(link)
    }
    note.textContent=x.co?t('Zu zweit kochen synchronisiert eure Schritte über beide Konten.','Cook together syncs steps between both accounts.','Gătim împreună sincronizează pașii între conturi.'):t('Ohne bestätigten Co-Host bleibt der QR-Modus verfügbar.','Without a confirmed co-host, use QR mode.','Fără co-gazdă confirmată poți folosi codul QR.')
   }catch(e){
    missing=null;ctx.names=null;prior='';body.replaceChildren();
    note.textContent=t('Dinnerliste nicht verfügbar. Zutaten bitte selbst prüfen.','Dinner list unavailable. Check ingredients manually.','Lista nu este disponibilă. Verifică ingredientele manual.')
   }finally{busy=false}
  }
  card.addEventListener('click',e=>{
   const launch=e.target.closest('.cook-launch');if(!launch)return;
   if(missing===null&&busy){e.preventDefault();e.stopImmediatePropagation();return}
   if(missing!==0&&!confirm(t('Noch nicht alle Zutaten bestätigt. Trotzdem kochen?','Some ingredients are unconfirmed. Cook anyway?','Unele ingrediente nu sunt confirmate. Continui?'))){e.preventDefault();e.stopImmediatePropagation();return}
   if(launch.id==='cook-two')launch.dinner106=ctx.names?{...ctx}:null
  },true);
  interval=setInterval(()=>{if(!panel.isConnected)clearInterval(interval);else check()},4000);setTimeout(check,0)
 };
 window.cookSync106=(ctx,state,dlg,status,render,t,apply)=>{
  const signature=JSON.stringify([state.goal,state.tasks.map(a=>[a.slug,a.count,a.start,a.span,a.stage,a.work,a.oven,a.owner])]);
  const initial=structuredClone(state);
  let version=null,busy=false,ready=false,closed=false;
  const compact=s=>({tasks:s.tasks.map(({owner,began,done,gain})=>({owner,began,done,gain})),timers:s.timers.map(({owner,end,title,titles})=>({owner,end,title,titles}))});
  function restore(x){
   const p=x.progress;
   if(!x.co)throw Error('Forbidden');
   if(x.mismatch)throw Error('MISMATCH');
   if(p&&(!Array.isArray(p.tasks)||p.tasks.length!==initial.tasks.length||!Array.isArray(p.timers)))throw Error('INVALID');
   const fresh=structuredClone(initial);
   fresh.names=[x.host,x.co];
   if(p){
    p.tasks.forEach(({owner,began,done,gain},i)=>{
     if(![0,1].includes(owner)||[began,done,gain].some(v=>v!=null&&!Number.isFinite(v)))throw Error('INVALID');
     Object.assign(fresh.tasks[i],{owner,began,done,gain})
    });
    fresh.timers=p.timers.filter(v=>v&&Number.isFinite(v.end)&&[0,1].includes(v.owner)&&typeof v.title==='string')
   }
   Object.assign(state,fresh);version=x.version;ready=true
  }
  async function sync(command){
   if(closed||!dlg.open||(!command&&document.hidden))return;
   if(busy)return;
   busy=true;
   const lock=on=>{for(const element of dlg.querySelectorAll('.grid,.agenda106'))element.inert=on};
   lock(true);
   const backup=structuredClone(state);
   try{
    let x;
    if(command){
     if(!ready)return;
     status.textContent=t('Speichern …','Saving …','Se salvează …');
     if(command==='reset')x=await call(ctx,'reset',{signature,version});
     else{
      if(!apply(...command))return;
      const progress=compact(state);
      Object.assign(state,backup);
      try{x=await call(ctx,'save',{signature,version,progress})}
      catch(e){
       if(e.message!=='STALE'||['stop','timer'].includes(command[0]))throw e;
       const fresh=await call(ctx,'read',{signature});
       const row=command[1];
       if(!fresh.progress||JSON.stringify(fresh.progress.tasks[row],['owner','began','done','gain'])!==JSON.stringify(compact(backup).tasks[row]))throw e;
       restore(fresh);
       if(!apply(...command))throw e;
       const merged=compact(state);Object.assign(state,backup);version=null;
       x=await call(ctx,'save',{signature,version:fresh.version,progress:merged})
      }
     }
    }else x=await call(ctx,'read',{signature});
    if(closed)return;
    if(x.mismatch){
     if(x.owner&&confirm(t('Es gibt einen anderen Zeitplan. Dessen Kochfortschritt zurücksetzen?','Another schedule exists. Reset its progress?','Există alt program. Resetezi progresul?')))x=await call(ctx,'reset',{signature,version:x.version});
     else{alert(t('Bitte denselben Zeitplan wie auf dem anderen Gerät verwenden.','Use the same schedule on both devices.','Folosiți același program pe ambele dispozitive.'));dlg.close();return}
    }
    const changed=!ready||x.version!==version||x.host!==state.names[0]||x.co!==state.names[1];
    if(changed){restore(x);render()}
    status.textContent=t('Kochteam verbunden','Cooking team connected','Echipa conectată')
   }catch(e){
    Object.assign(state,backup);ready=false;
    if(e.message==='Forbidden'){dlg.close();alert(t('Kein gemeinsamer Zugriff mehr.','Shared access ended.','Accesul comun s-a încheiat.'));return}
    status.textContent=e.message==='STALE'?t('Plan geändert. Aktion bitte wiederholen.','Plan changed. Repeat your action.','Plan modificat. Repetă acțiunea.'):t('Keine Synchronisation. Bitte warten.','Sync unavailable. Please wait.','Sincronizare indisponibilă. Așteaptă.');
    if(e.message==='STALE')setTimeout(()=>sync(),100)
   }finally{busy=false;lock(!ready)}
  }
  const timer=setInterval(()=>sync(),3000);
  dlg.addEventListener('close',()=>{closed=true;clearInterval(timer)});
  dlg.querySelector('.grid').inert=true;sync();
  return cmd=>sync(cmd)
 }
})();
