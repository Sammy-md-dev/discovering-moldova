(()=>{
const make=(tag,label)=>{const a=document.createElement(tag);if(label)a.textContent=label;return a};
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.!?,]/g,'').trim().replace(/\s+/g,' ');
window.hlmVoice=(dialog,container,team=false,code=localStorage.getItem('dm-language')||'en')=>{
 const locale=({de:'de-AT',ro:'ro-RO'})[code]||'en-GB';
 const t=(de,en,ro)=>({de,en,ro})[code]||en;
 const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;
 const box=make('details'),head=make('summary'),status=make('small'),toggle=make('button'),say=make('button',t('Schritt vorlesen','Read step','Citește pasul'));
 box.style.cssText='padding:6px 12px;margin:0;background:#203d32;color:#fff4db;max-height:30dvh;overflow:auto;flex:none';
 head.style.cssText='font:600 16px system-ui;cursor:pointer;color:#ecd5a4;padding:5px 0';
 const label=t('Sprachsteuerung','Voice control','Comenzi vocale');
 const hint=make('small',t('Beim Zuhören kann der Browser Sprache online verarbeiten. Hai la masă! speichert keine Aufnahmen.','Your browser may process speech online. Hai la masă! stores no recordings.','Browserul poate procesa vocea online. Hai la masă! nu salvează înregistrări.'));
 const commands=make('small',team?t('Eine Person auswählen. „Schritt starten“, „Schritt erledigt“, „Vorlesen“, „Timer fünf Minuten“, „Mikro aus“.','Select one cook. “Start step”, “Step done”, “Read step”, “Timer five minutes”, “Mic off”.','Alege o persoană. „Începe pasul”, „Pas gata”, „Citește”, „Timer cinci minute”, „Oprește microfonul”.'):t('„Weiter“, „Zurück“, „Vorlesen“, „Timer fünf Minuten“, „Mikro aus“. Im Menü auch „Live starten“, „Pause“, „Fortsetzen“.','“Next”, “Back”, “Read step”, “Timer five minutes”, “Mic off”. For menus also “Start live”, “Pause”, “Resume”.','„Înainte”, „Înapoi”, „Citește”, „Timer cinci minute”, „Oprește microfonul”. În meniu și „Pornește live”, „Pauză”, „Continuă”.'));
 status.setAttribute('role','status');
 for(const b of [toggle,say]){b.type='button';b.style.cssText='float:none;min-height:44px;width:auto;font-size:15px;padding:8px;margin:4px'}
 box.append(head,hint,commands,toggle,say,status);container.append(box);
 let active=false,rec=null,speaking=false,retry,empty=0;
 const unavailable=t('Spracherkennung nicht verfügbar. Verwende die Tasten oder öffne die Seite in Safari.','Voice input unavailable. Use the buttons or try Safari.','Recunoașterea nu este disponibilă. Folosește butoanele sau încearcă Safari.');
 function paint(){
  head.textContent=active?'● '+t('Mikro an','Listening','Ascult')+' · '+label:label;
  toggle.textContent=active?t('Mikro aus','Mic off','Oprește microfonul'):t('Mikro an','Mic on','Pornește microfonul')
 }
 function stop(msg=''){
  active=false;clearTimeout(retry);const prev=rec;rec=null;try{prev?.abort()}catch{}paint();status.textContent=msg
 }
 function current(){
  if(!team)return dialog;
  const cards=dialog.querySelectorAll('.person');
  if(cards.length===1)return cards[0];
  status.textContent=t('Wähle zuerst deinen Namen.','Select your name first.','Alege mai întâi numele tău.')
 }
 function read(){
  const view=current();if(!view||!window.speechSynthesis||speaking)return;
  const msg=[view.querySelector('h2'),view.querySelector(team?'.how':'.instruction'),view.querySelector(team?'ul':'.ingredients ul')].filter(Boolean).map(a=>a.innerText).join('. ');
  if(!msg)return;
  const u=new SpeechSynthesisUtterance(msg);u.lang=locale;speaking=true;
  const prev=rec;rec=null;try{prev?.abort()}catch{}
  u.onend=u.onerror=()=>{speaking=false;if(active)retry=setTimeout(start,400)};
  speechSynthesis.speak(u)
 }
 function command(raw){
  const cmd=normalize(raw);
  if(['mikro aus','mikrofon aus','mic off','opreste microfonul'].includes(cmd))return stop();
  status.textContent=t('Bitte wiederholen','Try again','Repetă comanda');
  const view=current();if(!view)return;
  const run=b=>{if(b&&!b.disabled){status.textContent='✓ '+raw;b.click()}};
  if(['vorlesen','schritt vorlesen','read step','read','citeste','citeste pasul'].includes(cmd))return read();
  const match=cmd.match(/^(?:timer|temporizator) (\w+)(?: (?:minute[n]?|minutes?))?$/);
  if(match){
   const v=Number(match[1])||({eins:1,eine:1,zwei:2,drei:3,funf:5,zehn:10,funfzehn:15,zwanzig:20,one:1,two:2,three:3,five:5,ten:10,fifteen:15,twenty:20,un:1,doua:2,trei:3,cinci:5,zece:10})[match[1]];
   const input=view.querySelector('input[type=number]');
   if(input&&Number.isInteger(v)&&v>0&&v<=1440){input.value=v;run(input.nextElementSibling)}
   return
  }
  if(team){
   const action=view.querySelector('button.primary');
   if(action&&normalize(action.textContent).replace(/ ✓$/,'')===cmd)return run(action);
   if(['schritt erledigt','step done','pas gata'].includes(cmd)&&action&&/timer/i.test(action.textContent))run(action);
   return
  }
  if(['weiter','nachster schritt','schritt erledigt','next','next step','step done','inainte','pas gata'].includes(cmd))return run(view.querySelector('.next'));
  if(['zuruck','back','inapoi'].includes(cmd))return run(view.querySelector('.bar button'));
  const play=view.querySelector('.actions button');if(play&&normalize(play.textContent)===cmd)run(play)
 }
 function start(){
  if(!active||rec||speaking||document.hidden||!dialog.open)return;
  try{
   const r=rec=new Recognizer();r.lang=locale;r.continuous=true;r.interimResults=false;
   r.onresult=e=>{if(rec!==r)return;for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){empty=0;command(e.results[i][0].transcript);break}};
   r.onerror=e=>{if(rec!==r||e.error==='no-speech')return;stop(t('Mikrofon und Sprachfreigabe prüfen.','Check microphone and speech permissions.','Verifică permisiunile microfonului.')+' ('+e.error+')');box.open=true};
   r.onend=()=>{if(rec!==r)return;rec=null;if(active&&++empty<4)retry=setTimeout(start,500);else stop()};
   r.start()
  }catch{stop(unavailable)}
 }
 toggle.onclick=()=>{if(active)return stop();empty=0;active=true;status.textContent='';paint();start();if(active)box.open=false};
 say.onclick=read;say.hidden=!window.speechSynthesis;
 if(!Recognizer){toggle.hidden=true;commands.hidden=true;hint.textContent=unavailable}
 const hide=()=>{if(document.hidden){stop();if(speaking)window.speechSynthesis?.cancel()}};
 document.addEventListener('visibilitychange',hide);
 function dispose(){
  stop();if(speaking)window.speechSynthesis?.cancel();
  document.removeEventListener('visibilitychange',hide);dialog.removeEventListener('close',dispose);box.remove()
 }
 dialog.addEventListener('close',dispose,{once:true});
 paint();return dispose
}
})();
