// Personal tasting notes. Public reviews, rankings and share cards never read this store.
(()=>{
const {t,owner}=hlmFavourites,api=hlmJournal.wines;
if(!api)return;
const n=(tag,text)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;return a};
const button=(text,action)=>{const b=n('button',text);b.type='button';b.onclick=action;return b};
const icon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9Q13 4 18 2M12 7Q5 9 4 2Q11 1 12 7M14 6Q21 3 21 9Q16 10 14 6M5 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M15 11a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M7.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M12.5 15.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 20a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0"/></svg>';
const style=n('style',`
button.note92,.rate92 button,#ratings92 button{box-sizing:border-box;cursor:pointer;background:#203d32;border:1px solid #aa9566;border-radius:9px;color:#fff4db;font:600 16px system-ui;min-height:44px;padding:10px 12px;margin:6px 5px 6px 0}
button.note92{display:flex;align-items:center;gap:8px;max-width:100%}
button.note92 svg,.rate92 svg,#ratings92 svg{width:24px;height:24px;flex-shrink:0;color:#e5ca86;vertical-align:middle}
dialog.rate92{width:min(94vw,480px);box-sizing:border-box;max-height:90dvh;padding:18px;background:#171c22;color:#f6f1e7;border:1px solid #d5bc83;border-radius:15px;overflow:auto;overscroll-behavior:contain;font:16px/1.45 system-ui;text-align:left}
.rate92::backdrop{background:#070c11d9}
.rate92 h2{color:#e5ca86;font:600 24px/1.25 Georgia;margin:4px 0 10px;overflow-wrap:anywhere}
.rate92 small,#ratings92 small{color:#ccd6cf;font:14px/1.4 system-ui;display:block}
.rate92 label{display:block;margin:14px 0}
.rate92 textarea,.rate92 select{width:100%;margin-top:5px;color:#fff4db;font:16px system-ui;padding:9px;min-height:44px;box-sizing:border-box;background:#242b31;border:1px solid #94845d;border-radius:8px}
.rate92 textarea{min-height:80px}
.rate92 .scale92{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.rate92 .scale92 button{margin:0;padding:8px 0;min-width:0}
.rate92 .scale92 svg{width:30px;height:30px;color:#a6b0ac}
.rate92 .scale92 button.on92 svg{color:#f3d683;fill:#d7b969}
.rate92 .scale92 [aria-pressed=true],.rate92 button[type=submit]{background:#722244;border-color:#e5ca86}
.rate92 button:focus-visible,button.note92:focus-visible{outline:3px solid #f4aac9}
#ratings92 article{background:#242b31;border-left:3px solid #a84271;padding:14px;margin:12px 0;border-radius:9px;overflow-wrap:anywhere}
#ratings92 a{color:#f4c2d7}#ratings92 article p{margin:6px 0;white-space:pre-wrap}
#ratings92 article svg{height:20px;width:20px;margin-right:3px}
`);document.head.append(style);
const heading=()=>t('Meine Weinbewertungen','My wine ratings','Evaluările mele de vin');
const privacy=()=>owner()?t('Privat · Nur in deinem Konto.','Private · Only in your account.','Privat · Doar în contul tău.'):t('Privat · Als Gast nur in diesem Browser gespeichert.','Private · Guest notes stay in this browser.','Privat · Fără cont, notițele rămân în acest browser.');
const valueLabels=()=>[t('Keine Angabe','Not rated','Fără evaluare'),t('Gutes Preis-Leistungs-Verhältnis','Good value','Preț bun pentru calitate'),t('Preis in Ordnung','Fair price','Preț corect'),t('Zu teuer','Too expensive','Prea scump'),t('Geschenk','Gift','Cadou')];
const againLabels=()=>['—',t('Ja, definitiv','Definitely','Da, sigur'),t('Vielleicht','Maybe','Poate'),t('Nein','No','Nu')];
const againTitle=()=>t('Wieder trinken?','Drink again?','L-aș mai bea?');
let rows=new Map(),seq=0,current=owner(),failed=false;
function edit(w){
 const uid=owner(),id='wine92-'+w.id,old=rows.get(id),d=n('dialog'),f=n('form'),group=n('div'),status=n('div'),readout=n('p');
 if(document.querySelector('dialog.rate92'))return;
 d.className='rate92';d.dataset.uid=uid;d.setAttribute('aria-labelledby','bottle92');
 const h=n('h2',w.title);h.id='bottle92';f.append(h,n('small',privacy()));
 let score=old?.score||0;
 group.className='scale92';group.setAttribute('role','group');group.setAttribute('aria-label',heading());
 readout.setAttribute('aria-live','polite');
 const draw=()=>{
  readout.textContent=score?score+' / 5 · '+[null,t('Nicht mein Geschmack','Not for me','Nu e pe gustul meu'),t('Eher nicht','Probably not','Mai degrabă nu'),t('Ganz gut','Quite good','Destul de bun'),t('Sehr gut','Very good','Foarte bun'),t('Ein Lieblingswein','A favourite','Unul dintre preferatele mele')][score]:t('Wie gut war der Wein?','How did you like it?','Cât de mult ți-a plăcut?');
  [...group.children].forEach((b,i)=>{b.classList.toggle('on92',i<score);b.setAttribute('aria-pressed',String(i+1===score))})
 };
 for(let i=1;i<=5;i++){const b=button('',()=>{score=i;draw();status.textContent=''});b.innerHTML=icon;b.setAttribute('aria-label',i+' / 5');group.append(b)}
 draw();f.append(readout,group);
 function field(title,k,opts){
  const label=n('label',title),x=n(opts?'select':'textarea');
  if(opts)opts.forEach((v,i)=>x.add(new Option(v,String(i))));else x.maxLength=900;
  x.value=old?.[k]??(opts?'0':'');label.append(x);f.append(label);return x
 }
 const taste=field(t('So schmeckt er für mich','What I taste','Ce gust are pentru mine'),'taste');
 taste.placeholder=t('z. B. fruchtig, weich, reife Sauerkirschen','e.g. fruity, soft, ripe sour cherries','de ex. fructat, catifelat, vișine coapte');
 const value=field(t('Preis-Leistung','Value for money','Raport calitate-preț'),'value',valueLabels());
 const again=field(againTitle(),'again',againLabels());
 const note=field(t('Meine Notiz','My note','Notița mea'),'note');
 note.placeholder=t('Was bleibt mir in Erinnerung?','What made it memorable?','Ce mi-a rămas în minte?');
 status.setAttribute('role','alert');const save=n('button',t('Speichern','Save','Salvează'));save.type='submit';
 async function commit(remove){
  if(save.disabled||uid!==owner())return;
  if(!remove&&!score){status.textContent=t('Wähle eine bis fünf Trauben.','Choose one to five grapes.','Alege de la unu la cinci struguri.');group.firstChild.focus();return}
  save.disabled=true;
  try{
   await api.save({id,wine92:true,bottle:w,score,taste:taste.value.trim(),value:+value.value,again:+again.value,note:note.value.trim(),date:Date.now(),dishes:[]},uid,remove);
   d.close();refresh()
  }catch{save.disabled=false;status.textContent=t('Speichern fehlgeschlagen.','Could not save.','Salvarea a eșuat.')}
 }
 f.onsubmit=e=>{e.preventDefault();commit(false)};
 f.append(status,save,button(t('Abbrechen','Cancel','Anulează'),()=>d.close()));
 if(old)f.append(button(t('Löschen','Delete','Șterge'),()=>{if(confirm(t('Private Bewertung löschen?','Delete private rating?','Ștergi evaluarea privată?')))commit(true)}));
 d.append(f);d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
function label(b){
 const old=rows.get('wine92-'+b.bottle.id);
 b.innerHTML=icon;b.append(document.createTextNode(old?t('Meine Bewertung','My rating','Evaluarea mea')+' · '+old.score+'/5':t('Wein bewerten','Rate wine','Evaluează vinul')));
 b.setAttribute('aria-label',b.textContent+' · '+b.bottle.title)
}
function control(w,e){
 const title=[e.title,w.vintage&&!e.title.includes(w.vintage)&&w.vintage].filter(Boolean).join(' · ');
 const b=button('',()=>edit(b.bottle));b.className='note92';b.bottle={id:String(w.id),title,slug:e.slug};label(b);return b
}
function render(){
 document.querySelectorAll('button.note92').forEach(label);
 const host=document.getElementById('ratings92');if(!host)return;
 const list=[...rows.values()].sort((a,b)=>b.score-a.score||b.date-a.date);
 const open=host.querySelector('article')?host.querySelector('details')?.open:!!list.length;
 const box=n('details');box.open=open;
 box.append(n('summary',heading()+' · '+list.length),n('p',privacy()));
 if(failed)box.append(n('p',t('Bewertungen nicht verfügbar','Ratings unavailable','Evaluări indisponibile')));
 let rank=0,last;
 list.forEach((r,i)=>{
  if(last!==r.score){rank=i+1;last=r.score}
  const a=n('article'),title=n('a',rank+'. '+r.bottle.title);
  title.href='../taste/index.html#entry-'+encodeURIComponent(r.bottle.slug);
  const mark=n('p');mark.innerHTML=icon.repeat(r.score);mark.append(document.createTextNode(' '+r.score+'/5'));
  a.append(title,mark);
  for(const s of [r.taste,r.note])if(s)a.append(n('p',s));
  const meta=[r.value?valueLabels()[r.value]:'',r.again?againTitle()+' '+againLabels()[r.again]:''].filter(Boolean);
  if(meta.length)a.append(n('small',meta.join(' · ')));
  a.append(button(t('Bearbeiten','Edit','Editează'),()=>edit(r.bottle)));box.append(a)
 });
 const link=n('a',t('Zur Weinwelt →','Explore wines →','Descoperă vinuri →'));link.href='../wine/index.html#all';box.append(link);
 host.replaceChildren(box)
}
async function refresh(){
 const ticket=++seq,uid=owner();
 if(uid!==current){current=uid;rows.clear();document.querySelector('dialog.rate92')?.close();render()}
 try{
  const data=await api.list(uid);if(ticket!==seq||uid!==owner())return;
  rows=new Map(data.filter(r=>r.bottle&&Number.isInteger(r.score)&&r.score>=1&&r.score<=5).map(r=>[r.id,r]));failed=false
 }catch{failed=true}
 render()
}
window.hlmWineNotes={control};
window.addEventListener('journal91',refresh);window.addEventListener('pageshow',refresh);
window.addEventListener('storage',e=>{if(!e.key||e.key==='masa-session89')refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',()=>setTimeout(refresh,0)));
refresh()
})();