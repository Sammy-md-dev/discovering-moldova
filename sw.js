const CACHE='hailamasa-public-v1';const CORE=['/offline.html','/icon-192.png','/icon-512.png'];self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(CORE);await Promise.allSettled(["/recipes/kitchen-data.js?v=125","/recipes/print.js?v=124","/favourites.js?v=116","/masa-mea/account.js?v=116","/masa-mea/personal.js?v=115","/recipes/journal.js?v=115","/community-read.js?v=118","/community-read.js?v=115","/menu/index.html","/features/index.html","/menu/dinner-cook.js?v=110","/menu/team.js?v=106","/recipes/cook.js?v=127","/menu/saved.js?v=103","/menu/schedule.js?v=110","/rebstock.svg","/menu/dinner.html","/menu/dinner.js?v=109","/wine/notes.js?v=92","/masa-mea/account.js?v=104","/masa-mea/auth-sdk.js?v=89","/masa-mea/index.html","/masa-mea/dashboard.js?v=109","/masa-mea/account.js?v=112","/favourites.js?v=112","/recipes/journal.js?v=109","/favourites.js?v=94","/community-read.js?v=114","/recipes/journal.js?v=107","/share.js?v=86","/recipes/index.html","/recipes/ardei-umpluti.html","/recipes/bring.js?v=130","/share.js?v=129","/recipes/cook.js?v=131","/recipes/bors-rosu.html","/bors-rosu-illustration.webp","/recipes/kitchen-data.js?v=129","/ardei-teller.webp","/ardei-fuellung.webp","/ardei-karotten.webp","/ardei-reis.webp","/ardei-topf.webp","/ardei-paprika.webp","/olivier.webp","/shopping/index.html","/recipes/kitchen-data.js?v=75","/recipes/bring.js?v=72","/community-read.js?v=75","/design-system.css?v=1"].map(path=>c.add(new Request(path,{cache:"reload"}))))})));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hailamasa-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));function allowed(u){return !u.searchParams.has('code')&&!u.searchParams.has('error')&&u.origin===self.location.origin&&!/^\/(admin|community)(\/|$)/.test(u.pathname)&&!/(community-write|turnstile)/i.test(u.pathname)}self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||!allowed(u)||r.headers.has('authorization'))return;if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r);if(res.ok&&res.type==='basic'&&allowed(new URL(res.url)))await c.put(r,res.clone());return res}catch{return await c.match(r,{ignoreSearch:true})||await c.match('/offline.html')}})());return}if(!['script','style','image','font','manifest'].includes(r.destination))return;e.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r);if(res.ok&&res.type==='basic'&&allowed(new URL(res.url)))await c.put(r,res.clone());return res}catch{return await c.match(r)||Response.error()}})())});
self.addEventListener('push',e=>{
 let p={};try{p=e.data.json()||{}}catch{}
 const lang=['de','en','ro'].includes(p.lang)?p.lang:'en';
 const messages={
 welcome:['Push ist auf diesem Gerät aktiv.','Push is on for this device.','Notificările push sunt active pe acest dispozitiv.'],
 invite:['Neue Dinner-Einladung','New dinner invitation','Invitație nouă la cină'],
 yes:['Neue Zusage zum Dinner','A guest accepted','Un invitat a confirmat'],
 no:['Ein Gast hat abgesagt','A guest declined','Un invitat a refuzat'],
 co:['Du bist als Co-Host eingeladen','Co-host invitation','Invitație de co-gazdă'],
 change:['Ein Dinner wurde geändert','Dinner updated','Cină modificată'],
 cancel:['Ein Dinner wurde abgesagt','Dinner cancelled','Cină anulată'],
 shop:['Offene Einkäufe für dein Dinner','Shopping tasks for your dinner','Cumpărături de făcut pentru cină'],
 prep:['Dinner in zwei Stunden oder früher. Zeitplan prüfen.','Dinner within two hours. Check the schedule.','Cină în următoarele două ore. Verifică programul.'],
 rate:['Wie war das Dinner?','How was dinner?','Cum a fost cina?'],
 updates:['Neuigkeiten in Masa mea','Updates in Masa mea','Noutăți în Masa mea']};
 if(p.kind==='news'&&p.news){
  const m=p.news;
  const local=s=>{try{const u=new URL(s,self.location.origin);return s&&u.origin===self.location.origin?u.href:undefined}catch{return undefined}};
  e.waitUntil(self.registration.showNotification(m.title,{body:m.body,lang,tag:'hlm-news-'+m.id,icon:'/icon-192.png',image:local(m.image),data:{bell112:true,link:local(m.path)}}));return
 }
 const body=(Object.hasOwn(messages,p.kind)?messages[p.kind]:messages.updates)[['de','en','ro'].indexOf(lang)];
 e.waitUntil(self.registration.showNotification('Hai la masă!',{body,lang,icon:'/icon-192.png',tag:'hlm-'+(p.kind||'updates'),data:{bell112:true}}))
});
self.addEventListener('notificationclick',e=>{
 if(!e.notification.data?.bell112)return;
 e.notification.close();
 const link=e.notification.data.link;
 e.waitUntil(self.clients.openWindow(link&&new URL(link).origin===self.location.origin?link:'/masa-mea/index.html#alerts112'))
});

