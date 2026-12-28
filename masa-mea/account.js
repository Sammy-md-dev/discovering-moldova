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
 if(window.hlmJournal){try{await hlmJournal.reconcile91(uid,token,rest);say(()=>t('Favoriten, Profil, Tagebuch und Weinbewertungen synchronisiert','Favourites, profile, journal and wine ratings synced','Favorite, profil, jurnal și evaluări de vin sincronizate'))}catch{say(()=>t('Favoriten synchronisiert. Profil, Tagebuch und Weinbewertungen warten auf den Abgleich.','Favourites synced. Profile and journal sync pending.','Favorite sincronizate. Profilul și jurnalul așteaptă sincronizarea.'))}}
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
 const uid=owner(),root=scope();if(!uid)return;
 if((keys(root).some(k=>JSON.parse(get(k))?.pending)||await window.hlmJournal?.pending(uid).catch(()=>true))&&!confirm(t('Noch nicht synchronisierte Änderungen beim Abmelden verwerfen?','Discard unsynced changes on sign out?','Renunți la modificările nesincronizate la deconectare?')))return;
 try{await (await auth()).signOut({scope:'local'})}catch{}
 if(uid&&uid===owner())localStorage.removeItem(storageKey);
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
   importGuest();notice=()=>'';render();refresh();sync()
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
function render(){
 window.hlmJournal?.invalidate91();
 if(!box)return;
 window.hlmJournal?.profile91(owner()).catch(()=>{});
 box.replaceChildren();
 if(owner()){
  box.append(node('strong',JSON.parse(get(storageKey)).user.email));
  const b=node('button',t('Jetzt abgleichen','Sync now','Sincronizează')),out=node('button',t('Abmelden','Sign out','Deconectare'));
  b.onclick=sync;out.onclick=logout;box.append(node('br'),b,out)
 }else{
  const d=node('details'),form=node('form'),email=node('input'),label=node('label',t('E-Mail-Adresse','Email address','Adresă de e-mail'));
  email.type='email';email.autocomplete='email';email.required=true;label.append(email);
  const btn=node('button',t('Anmeldelink senden','Send sign-in link','Trimite linkul'));btn.type='submit';
  form.append(label,btn);form.onsubmit=e=>{e.preventDefault();send(form,email.value.trim(),btn)};
  d.append(node('summary',t('Anmelden & Favoriten synchronisieren','Sign in & sync favourites','Autentificare și sincronizare')),node('p',t('Freiwillig und ohne Passwort. Beim ersten Anmelden entsteht dein Konto. Deine lokalen Sterne werden übernommen. Neue Tagebucheinträge und Fotos werden in deinem Konto gespeichert. Öffne den Link im selben Browser. In der installierten App den E-Mail-Code verwenden, falls vorhanden.','Optional and passwordless. First sign-in creates an account and imports local stars. New journal entries and photos are stored in your account. Open the link in the same browser. In the installed app use the email code if available.','Opțional, fără parolă. Prima autentificare creează contul și importă favoritele locale. Însemnările și pozele noi sunt salvate în cont. Deschide linkul în același browser. În aplicația instalată folosește codul dacă este disponibil.')),form);box.append(d)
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
   importGuest();render();refresh()
  }catch{say(()=>t('Link ungültig oder in einem anderen Browser geöffnet. Bitte dort einen neuen Link anfordern.','Invalid link or different browser. Request another link in this browser.','Link nevalid sau alt browser. Cere un link nou în acest browser.'));return}
 }
 sync()
}
window.addEventListener('masa-change',sync);
window.addEventListener('online',sync);
window.addEventListener('storage',e=>{if(e.key===storageKey){notice=()=>'';render();refresh();sync()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(render,0)));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()
})();