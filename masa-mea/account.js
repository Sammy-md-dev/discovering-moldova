// Masa mea. Separate PKCE session, never reuse the admin or visitor credentials.
(()=>{
const {t,refresh,owner,scope}=hlmFavourites, box=document.getElementById('account89');
const base='https://deetcscjutufirrstphv.supabase.co', apikey='sb_publishable_IdujrswrREdyfbR4OK9A0Q_nEPEQoOM', storageKey='masa-session89';
let client,loading,challenge,working=false,queued=false,notice=()=>'',busy=false;
const get=k=>localStorage.getItem(k),set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.onload=ok;s.onerror=no;s.src=src;document.head.append(s)})}
async function auth(){
 if(!loading)loading=script('/masa-mea/auth-sdk.js?v=89').then(()=>{
 client=new MasaAuthClient({url:base+'/auth/v1',headers:{apikey,Authorization:'Bearer '+apikey},storageKey,flowType:'pkce',detectSessionInUrl:false,autoRefreshToken:true, persistSession:true,experimental:{appendPkceFlowIdToRedirects:false}});
 client.onAuthStateChange(event=>{if(event==='SIGNED_OUT')setTimeout(()=>{render();refresh()},0)});
 return client
 }).catch(e=>{loading=null;throw e});
 return loading
}
function node(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n}
function say(fn){notice=fn;const p=box?.querySelector('[role=status]');if(p)p.textContent=fn()}
const failed=()=>t('Abgleich ausstehend. Bitte Verbindung prüfen und erneut versuchen.','Sync pending. Check your connection and try again.','Sincronizare în așteptare. Verifică conexiunea și reîncearcă.');
async function rest(path,token,method='GET',body){
 const res=await fetch(base+'/rest/v1/'+path,{method,cache:'no-store',redirect:'error',headers:{apikey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(method==='POST'?{Prefer:'resolution=merge-duplicates,return=minimal'}:{})},body:body?JSON.stringify(body):undefined});
 if(!res.ok)throw Error('Request failed');
 return method==='GET'?res.json():null
}
function keys(prefix){return Object.keys(localStorage).filter(k=>k.startsWith(prefix))}
// Only return the fields needed by the account overview, never guest replies or dietary details.
if(box){
 window.dashboardLoad109=async uid=>{
  const {data:{session}}=await (await auth()).getSession();
  const guard=()=>{if(!uid||uid!==owner()||session?.user?.id!==uid||!session?.user?.email)throw Error('Session changed')};
  guard();
  let failed=false;
  async function rpc(name,action,payload={}){
   try{
    guard();
    const res=await fetch(base+'/rest/v1/rpc/'+name,{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000),headers:{apikey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({action,...payload})});
    if(!res.ok)throw Error();
    return await res.json()
   }catch{failed=true;return null}
  }
  const [hosted,inbox,requests,basket]=await Promise.all([rpc('dinner_host81','list'),rpc('dinner_account95','list'),rpc('dinner_team100_rpc','pending'),rpc('shopping104','read')]);
  guard();
  const active=x=>x.notice?.kind!=='cancel'&&Date.parse(x.info?.date||x.date)>Date.now();
  const own=(Array.isArray(hosted)?hosted:[]).filter(active).map(({id,info,guests,team})=>({
   id,date:info.date,host:info.host,menu:info.menu,co:team?.name,owner:team?.owner,kitchen:team?.kitchen,
   yes:(guests||[]).filter(g=>g.answer==='yes').length,open:(guests||[]).filter(g=>!g.answer).length,no:(guests||[]).filter(g=>g.answer==='no').length
  })).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  const received=(inbox?.received||[]).filter(active);
  const pending=received.filter(x=>!x.answer||x.again);
  const dates=own.concat(received.filter(x=>x.answer==='yes'&&!x.again)).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  await Promise.all(own.filter(x=>x.co).map(async x=>{
   const list=await rpc('shopping105','team',{payload:{event:x.id}});
   if(!list||!list.parts)return;
   x.items=list.shopping.split('\n').flatMap((line,i)=>{
    const part=list.parts[i];
    return line.trim()&&!line.startsWith('✓ ')&&part?.who===list.me?[{line,shop:part.shop}]:[]
   })
  }));
  guard();
  return {own,dates,pending,requests:Array.isArray(requests)?requests:[],basket:basket?.contents?.items?.filter(i=>!i.done).length??(basket?0:null),failed}
 };
 window.dispatchEvent(new Event('ready109'))
}

async function reconcile(){
 const uid=owner();if(!uid)return;
 const root='masa89:'+uid+':',guard=()=>{if(uid!==owner())throw Error('Session changed')};
 const {data:{session}}=await (await auth()).getSession();
 guard();if(session?.user.id!==uid||!session.user.email)throw Error('Sign in');
 const token=session.access_token,api='masa_stars89',batch=[],sent=new Map();
 for(const k of keys(root)){
  const s=get(k),r=JSON.parse(s);if(!r?.pending)continue;
  const item=k.slice(root.length);
  if(r.removed){guard();await rest(api+'?owner_id=eq.'+uid+'&item=eq.'+encodeURIComponent(item),token,'DELETE')}
  else batch.push({owner_id:uid,item,kind:r.kind,slug:r.slug,title:r.title.slice(0,500),dynamic:!!r.dynamic,added:r.added});
  sent.set(k,s)
 }
 if(batch.length){guard();await rest(api+'?on_conflict=owner_id,item',token,'POST',batch)}
 const remote=new Map();
 for(let offset=0;;){
  guard();const rows=await rest(api+'?select=item,kind,slug,title,dynamic,added&owner_id=eq.'+uid+'&order=item.asc&limit=200&offset='+offset,token);
  for(const {item,...r} of rows)remote.set(root+item,r);
  offset+=rows.length;if(rows.length<200)break
 }
 guard();
 for(const k of new Set([...keys(root),...remote.keys()])){
  const s=get(k);if(JSON.parse(s)?.pending&&sent.get(k)!==s)continue;
  if(remote.has(k))set(k,remote.get(k));else localStorage.removeItem(k)
 }
 refresh();say(()=>t('Favoriten synchronisiert','Favourites synced','Favorite sincronizate'))
 if(window.hlmJournal){try{await hlmJournal.reconcile91(uid,token,rest);say(()=>t('Favoriten, Profil, Menüs, Tagebuch und Weinbewertungen synchronisiert','Favourites, profile, menus, journal and wine ratings synced','Favorite, profil, meniuri, jurnal și evaluări de vin sincronizate'))}catch{say(()=>t('Favoriten synchronisiert. Profil, Menüs, Tagebuch und Weinbewertungen warten auf den Abgleich.','Favourites synced. Profile, menu and journal sync pending.','Favorite sincronizate. Profilul, meniurile și jurnalul așteaptă sincronizarea.'))}}
}
async function sync(){
 if(!owner())return;
 if(working){queued=true;return}
 working=true;
 try{
  say(()=>t('Favoriten werden abgeglichen …','Syncing favourites …','Se sincronizează …'));
  if(navigator.locks)await navigator.locks.request('masa-stars89',reconcile);else await reconcile()
 }catch{say(failed)}finally{working=false;if(queued){queued=false;sync()}}
}
function importGuest(){
 const root=scope();if(!owner())return;
 for(const k of keys('hlm-star88:')){
  try{
   const r=JSON.parse(get(k)),item=k.slice('hlm-star88:'.length);
   if(!['recipe','wine','place'].includes(r.kind)||typeof r.title!=='string'||item!==(r.kind==='recipe'?'recipe:':'entry:')+r.slug)continue;
   set(root+item,{...r,pending:true,removed:false});localStorage.removeItem(k)
  }catch{}
 }
}
async function logout(){
 proof=null;
 const uid=owner(),root=scope();if(!uid)return;
 if((JSON.parse(get("hlm-basket-v1:"+uid)||"null")?._sync?.pending||keys(root).some(k=>JSON.parse(get(k))?.pending)||await window.hlmJournal?.pending(uid).catch(()=>true))&&!confirm(t('Noch nicht synchronisierte Änderungen beim Abmelden verwerfen?','Discard unsynced changes on sign out?','Renunți la modificările nesincronizate la deconectare?')))return;
 try{await window.offPush112?.(uid)}catch{}
 try{await (await auth()).signOut({scope:'local'})}catch{}
 if(uid&&uid===owner())localStorage.removeItem(storageKey);
 if(uid)localStorage.removeItem("hlm-basket-v1:"+uid);
 if(uid)await window.hlmJournal?.clear91(uid).catch(()=>{});
 if(uid)keys(root).forEach(k=>localStorage.removeItem(k));
 notice=()=>'';render();refresh()
}
async function captcha(form){
 if(!window.turnstile)await script('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit');
 let expiry;const target=node('div');form.append(target);
 return new Promise((ok,no)=>{
  expiry=setTimeout(no,110000);
  challenge=turnstile.render(target,{sitekey:'0x4AAAAAAHA08mh6olP-RdfV',size:'flexible',callback:ok,'error-callback':no,'expired-callback':no});
 }).finally(()=>{clearTimeout(expiry);if(challenge!=null)turnstile.remove(challenge);target.remove()})
}
function offerCode(form,email){
 form.querySelector('details')?.remove();
 const d=node('details'),label=node('label',t('Einmalcode','One-time code','Cod unic')),input=node('input'),verify=node('button',t('Code bestätigen','Verify code','Verifică'));
 input.inputMode='numeric';input.autocomplete='one-time-code';input.maxLength=10;input.pattern='[0-9]{6,10}';label.append(input);
 verify.type='button';
 verify.onclick=async()=>{
  if(busy||!input.value||!input.reportValidity())return;
  busy=verify.disabled=true;
  try{
   const api=await auth(),captchaToken=await captcha(form);
   if(!form.isConnected||owner())return;
   const result=await api.verifyOtp({email,token:input.value.trim(),type:'email',options:{captchaToken}});
   if(result.error||!result.data.session?.user.email)throw Error();
   rememberProof(result.data.session);importGuest();notice=()=>'';render();refresh();sync()
  }catch{say(()=>t('Code nicht bestätigt. Bitte prüfe die neueste E-Mail.','Code not verified. Check the latest email.','Cod neconfirmat. Verifică ultimul e-mail.'))}
  finally{busy=verify.disabled=false}
 };
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();verify.click()}};
 d.append(node('summary',t('Code aus der E-Mail eingeben','Enter code from email','Introdu codul din e-mail')),label,verify);
 form.append(d);form.querySelector('[type=email]').oninput=()=>d.remove()
}
async function send(form,email,btn){
 if(busy)return;busy=btn.disabled=true;
 say(()=>t('Anmeldung wird vorbereitet …','Preparing sign-in …','Se pregătește autentificarea …'));
 try{
  if(await rest('rpc/masa_ready89','')!==true)throw Error();
  const api=await auth(),captchaToken=await captcha(form);
  if(!form.isConnected||owner())return;
  const {error}=await api.signInWithOtp({email,options:{emailRedirectTo:'https://hailamasa.md/masa-mea/index.html',captchaToken,shouldCreateUser:true}});
  if(error)throw error;
  offerCode(form,email);
  say(()=>t('Öffne den Link hier oder gib den Code ein, falls die E-Mail einen enthält.','Open the link here or enter the code if included in the email.','Deschide linkul aici sau introdu codul dacă apare în e-mail.'))
 }catch(e){say(()=>e?.status===429?t('Bitte warte vor dem nächsten Versuch.','Please wait before retrying.','Așteaptă înainte să reîncerci.'):t('Anmeldung derzeit nicht möglich. Du kannst als Gast weitermachen.','Sign-in unavailable. Continue as a guest.','Autentificarea nu este disponibilă. Poți continua fără cont.'))}
 finally{busy=btn.disabled=false}
}
// One Supabase identity per address. The password is never part of profile sync.
let proof=null;
function rememberProof(session){
 if(session?.user?.email)proof={uid:session.user.id,token:session.access_token,at:Date.now()}
}
function input93(parent,text,type,autocomplete){
 const label=node('label',text),x=node('input');x.type=type;x.autocomplete=autocomplete;x.required=true;label.append(x);parent.append(label);return x
}
function login93(parent,emailEntry){
 const d=node('details'),form=node('form'),summary=node('summary',t('Mit Passwort anmelden','Sign in with password','Autentificare cu parolă'));
 d.id='login93';
 const email=input93(form,t('E-Mail-Adresse','Email address','Adresă de e-mail'),'email','username');
 const password=input93(form,t('Passwort','Password','Parolă'),'password','current-password');
 const submit=node('button',t('Anmelden','Sign in','Autentificare'));submit.type='submit';
 const forgot=node('button',t('Passwort vergessen?','Forgot password?','Ai uitat parola?'));forgot.type='button';
 forgot.onclick=()=>{
  if(email.value)emailEntry.value=email.value;
  password.value='';d.open=false;emailEntry.focus();
  say(()=>t('Melde dich oben per E-Mail an. Danach kannst du im Profil ein neues Passwort setzen.','Use the email link above, then set a new password in your profile.','Folosește linkul de mai sus, apoi setează o parolă nouă în profil.'))
 };
 form.append(submit,forgot);d.append(summary,form);parent.append(d);
 d.ontoggle=()=>{if(!d.open)password.value='';else if(!email.value)email.value=emailEntry.value};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  busy=submit.disabled=true;
  try{
   const api=await auth(),captchaToken=await captcha(form);
   if(!form.isConnected||owner()||!d.open)return;
   const result=await api.signInWithPassword({email:email.value.trim(),password:password.value,options:{captchaToken}});
   if(result.error||!result.data.session?.user.email)throw Error();
   proof=null;importGuest();notice=()=>'';render();refresh();sync()
  }catch{say(()=>t('Anmeldung fehlgeschlagen. Prüfe deine Eingaben oder nutze den E-Mail-Link.','Sign-in failed. Check your details or use the email link.','Autentificare eșuată. Verifică datele sau folosește linkul din e-mail.'))}
  finally{password.value='';busy=submit.disabled=false}
 }
}
window.hlmPass93=uid=>{
 const d=node('details'),msg=node('p'),form=node('form'),help=node('p');
 d.id='pass93';msg.setAttribute('role','status');
 const email=JSON.parse(get(storageKey))?.user?.email;
 d.append(node('summary',t('Passwort festlegen oder ändern','Set or change password','Setează sau schimbă parola')),help,form,msg);
 const fresh=()=>uid===owner()&&proof?.uid===uid&&proof.token===JSON.parse(get(storageKey))?.access_token&&Date.now()-proof.at<300000;
 const valid=()=>form.isConnected&&uid===owner()&&d.open;
 function draw(){
  form.replaceChildren();msg.textContent='';
  const submit=node('button');submit.type='submit';
  if(!fresh()){
   help.textContent=t('Bestätige zuerst deine E-Mail-Adresse. Gib dafür den Code aus der neuesten E-Mail hier ein.','First verify your email. Enter the code from the latest email here.','Confirmă adresa folosind codul din cel mai recent e-mail.');
   submit.textContent=t('Code anfordern','Request code','Solicită codul');form.append(submit);
   let code;
   form.onsubmit=async e=>{
    e.preventDefault();if(busy||!valid())return;
    busy=submit.disabled=true;
    try{
     const api=await auth(),captchaToken=await captcha(form);
     if(!valid())return;
     if(!code){
      const r=await api.signInWithOtp({email,options:{shouldCreateUser:false,captchaToken,emailRedirectTo:'https://hailamasa.md/masa-mea/index.html'}});
      if(r.error)throw r.error;
      code=input93(form,t('Einmalcode','One-time code','Cod unic'),'text','one-time-code');
      code.inputMode='numeric';code.pattern='[0-9]{6,10}';submit.textContent=t('Code bestätigen','Verify code','Verifică');form.append(submit);code.focus();msg.textContent='';
     }else{
      const r=await api.verifyOtp({email,token:code.value.trim(),type:'email',options:{captchaToken}});
      if(r.error||r.data.session?.user.id!==uid)throw Error();
      rememberProof(r.data.session);draw()
     }
    }catch{msg.textContent=t('Bestätigung fehlgeschlagen. Bitte prüfe die neueste E-Mail oder versuche es später erneut.','Verification failed. Check your latest email or try later.','Confirmare eșuată. Verifică ultimul e-mail sau încearcă mai târziu.')}
    finally{busy=submit.disabled=false}
   };return
  }
  help.textContent=t('Freiwillig. Das Passwort gilt für alle Zugänge mit dieser E-Mail-Adresse, auch für das Admincenter. Die Anmeldung per E-Mail bleibt möglich.','Optional. This password also applies to admin access with this address. Email sign-in stays available.','Opțional. Parola se aplică și accesului administrativ cu aceeași adresă. Autentificarea prin e-mail rămâne disponibilă.');
  const user=node('input');user.autocomplete='username';user.type='email';user.value=email;user.readOnly=true;form.append(user);
  const a=input93(form,t('Neues Passwort · mindestens 8 Zeichen','New password · 8 characters minimum','Parolă nouă · minimum 8 caractere'),'password','new-password');
  const b=input93(form,t('Passwort wiederholen','Repeat password','Repetă parola'),'password','new-password');
  a.minLength=b.minLength=8;
  submit.textContent=t('Passwort speichern','Save password','Salvează parola');form.append(submit);
  form.onsubmit=async e=>{
   e.preventDefault();if(busy||!valid())return;
   if(a.value!==b.value){msg.textContent=t('Passwörter stimmen nicht überein.','Passwords do not match.','Parolele nu coincid.');return}
   if(!fresh()){draw();return}
   busy=submit.disabled=true;
   try{
    const api=await auth();
    if(!valid()||!fresh())return;
    const r=await api.updateUser({password:a.value});
    if(r.error||r.data.user?.id!==uid)throw Error();
    proof=null;form.replaceChildren();help.textContent='';msg.textContent=t('Passwort gespeichert. Du kannst dich jetzt auch damit anmelden.','Password saved. You can now sign in with it.','Parola a fost salvată. O poți folosi la autentificare.')
   }catch{msg.textContent=t('Passwort nicht gespeichert. Wähle ein anderes Passwort oder bestätige deine E-Mail erneut.','Password not saved. Choose a different password or verify your email again.','Parolă nesalvată. Alege alta sau confirmă din nou e-mailul.')}
   finally{a.value=b.value='';busy=submit.disabled=false}
  }
 }
 d.ontoggle=()=>{if(d.open)draw();else form.replaceChildren()};return d
};
// The link is a shortcut only. The admin page authenticates and checks the role independently.
const desk=document.getElementById('desk116');
let check116=0;
async function editorial(){
 if(!desk)return;
 const seq=++check116,uid=owner();
 if(!uid||desk.dataset.uid!==uid)desk.replaceChildren();
 if(!uid)return;
 try{
  const {data:{session}}=await (await auth()).getSession();
  if(seq!==check116||uid!==owner())return;
  if(session?.user?.id!==uid||!session.user.email)throw Error();
  const res=await fetch(base+'/rest/v1/rpc/hlm_role52',{method:'POST',body:'{}',headers:{apikey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error();
  const role=await res.json();
  if(seq!==check116||uid!==owner())return;
  const labels={
   wine:t('Weinredaktion','Wine editor','Redacția de vinuri'),
   moderator:t('Moderation','Moderation','Moderare'),
   author:t('Kulturgeschichte · Entwürfe','Cultural history · Drafts','Istorie culturală · Ciorne'),
   editor:t('Kulturgeschichte · Redaktion','Cultural history · Editor','Istorie culturală · Redactare'),
   admin:t('Admincenter','Admin Center','Administrare')
  };
  if(!Object.hasOwn(labels,role))throw Error();
  const icon={wine:'<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="3" fill="#203d32" stroke="#87934e" stroke-width=".6"/><rect x="2.4" y="2.4" width="19.2" height="19.2" rx="2" stroke="#d5bc83" stroke-width=".25"/><g transform="translate(5 5) scale(.5833)"><path d="M12 9Q13 4 18 2M12 7Q5 9 4 2Q11 1 12 7M14 6Q21 3 21 9Q16 10 14 6M5 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M15 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M7.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M12.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 20a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0"/></g><path d="M12 1l2 2-2 2-2-2z M12 19l2 2-2 2-2-2z" fill="#a72d69" stroke="#d5bc83" stroke-width=".5"/></svg>',admin:'<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="3" fill="#203d32" stroke="#87934e" stroke-width=".6"/><rect x="2.4" y="2.4" width="19.2" height="19.2" rx="2" stroke="#d5bc83" stroke-width=".25"/><g transform="translate(5 5) scale(.5833)"><path d="M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"/></g><path d="M12 1l2 2-2 2-2-2z M12 19l2 2-2 2-2-2z" fill="#a72d69" stroke="#d5bc83" stroke-width=".5"/></svg>',moderator:'<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="3" fill="#203d32" stroke="#87934e" stroke-width=".6"/><rect x="2.4" y="2.4" width="19.2" height="19.2" rx="2" stroke="#d5bc83" stroke-width=".25"/><g transform="translate(5 5) scale(.5833)"><path d="M3 4h18v12H9l-6 5z M7 8h10 M7 12h7"/></g><path d="M12 1l2 2-2 2-2-2z M12 19l2 2-2 2-2-2z" fill="#a72d69" stroke="#d5bc83" stroke-width=".5"/></svg>',history:'<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="3" fill="#203d32" stroke="#87934e" stroke-width=".6"/><rect x="2.4" y="2.4" width="19.2" height="19.2" rx="2" stroke="#d5bc83" stroke-width=".25"/><g transform="translate(5 5) scale(.5833)"><path d="M12 5Q7 2 3 4v15q5-2 9 1q4-3 9-1V4q-4-2-9 1v15"/></g><path d="M12 1l2 2-2 2-2-2z M12 19l2 2-2 2-2-2z" fill="#a72d69" stroke="#d5bc83" stroke-width=".5"/></svg>'};
  const a=node('a'),caption=node('span');
  a.href='../admin/index.html#redaktion';a.innerHTML=icon[role]||icon.history;
  caption.append(node('strong',t('Meine Redaktion','My editorial desk','Redacția mea')),node('small',labels[role]));
  a.append(caption);desk.dataset.uid=uid;
  if(desk.firstChild?.textContent!==a.textContent)desk.replaceChildren(a)
 }catch{if(seq===check116)desk.replaceChildren()}
}
if(desk){
 window.addEventListener('pageshow',e=>{if(e.persisted)editorial()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)editorial()});
 setInterval(()=>{if(!document.hidden&&owner())editorial()},60000)
}
function render(){
 editorial();
 window.hlmJournal?.invalidate91();
 if(!box)return;
 window.hlmJournal?.profile91(owner()).catch(()=>{});
 box.replaceChildren();
 if(owner()){
  box.append(node('strong',JSON.parse(get(storageKey)).user.email));
  const b=node('button',t('Jetzt abgleichen','Sync now','Sincronizează')),out=node('button',t('Abmelden','Sign out','Deconectare'));
  b.onclick=()=>{editorial();sync()};out.onclick=logout;box.append(node('br'),b,out)
 }else{
  const d=node('details'),form=node('form'),email=node('input'),label=node('label',t('E-Mail-Adresse','Email address','Adresă de e-mail'));
  email.type='email';email.autocomplete='email';email.required=true;label.append(email);
  const btn=node('button',t('Anmeldelink senden','Send sign-in link','Trimite linkul'));btn.type='submit';
  form.append(label,btn);form.onsubmit=e=>{e.preventDefault();send(form,email.value.trim(),btn)};
  d.append(node('summary',t('Anmelden & synchronisieren','Sign in & sync','Autentificare și sincronizare')),node('p',t('Per E-Mail oder mit deinem optionalen Passwort. Beim ersten Anmelden entsteht dein Konto. Deine lokalen Sterne werden übernommen. Neue Tagebucheinträge und Fotos werden in deinem Konto gespeichert. Öffne den Link im selben Browser. In der installierten App den E-Mail-Code verwenden, falls vorhanden.','Use email or your optional password. First sign-in creates an account and imports local stars. New journal entries and photos are stored in your account. Open the link in the same browser. In the installed app use the email code if available.','Prin e-mail sau cu parola opțională. Prima autentificare creează contul și importă favoritele locale. Însemnările și pozele noi sunt salvate în cont. Deschide linkul în același browser. În aplicația instalată folosește codul dacă este disponibil.')),form);login93(d,email);box.append(d)
 }
 const p=node('p',notice());p.setAttribute('role','status');box.append(p)
}
async function start(){
 render();
 const cb=window.masaCallback;delete window.masaCallback;
 if(cb){
  try{
   if(!cb.code)throw Error();
   const result=await (await auth()).exchangeCodeForSession(cb.code);
   if(result.error||!result.data.session?.user.email)throw Error();
   rememberProof(result.data.session);importGuest();render();refresh()
  }catch{say(()=>t('Link ungültig oder in einem anderen Browser geöffnet. Bitte dort einen neuen Link anfordern.','Invalid link or different browser. Request another link in this browser.','Link nevalid sau alt browser. Cere un link nou în acest browser.'));return}
 }
 sync()
}
window.addEventListener('masa-change',sync);
window.addEventListener('online',sync);
window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null){notice=()=>'';render();refresh();sync()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(render,0)));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()
})();