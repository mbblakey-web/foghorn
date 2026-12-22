// Always tries the network first, so a push reaches your phone the next time you open the app. Falls back to the saved copy offline.
const SHELL='foghorn-shell',LIB='foghorn-lib',TILES='foghorn-tiles';
const FILES=['./','index.html','app.css','app.js','art.js','stories.js','more.js','places.js','guide.js','talk.js','stops.json','city.js','voice.js','voice-worker.js','version.json','manifest.webmanifest','fonts/anton.woff','fonts/dmsans.woff','icons/horn-180.png','icons/horn-192.png','icons/horn-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const DATA='foghorn-data';
const late=ms=>new Promise((_,no)=>setTimeout(no,ms));
async function fresh(r){const c=await caches.open(SHELL),net=fetch(new Request(r.url,{cache:'no-cache'})).then(x=>{if(x.ok)c.put(r.url,x.clone());return x});net.catch(()=>{});try{return await Promise.race([net,late(4000)])}catch{return(await c.match(r.url,{ignoreSearch:true}))||(r.mode==='navigate'&&await c.match('./'))||net}}
async function keep(r,name,max){const c=await caches.open(name),hit=await c.match(r);if(hit)return hit;const x=await fetch(r);if(x.ok){await c.put(r,x.clone());if(max){const k=await c.keys();if(k.length>max)await Promise.all(k.slice(0,k.length-max).map(q=>c.delete(q)))}}return x}
// City records change slowly: reuse a saved answer for a week, and fall back to it offline.
async function week(r){const c=await caches.open(DATA),hit=await c.match(r);if(hit&&Date.now()-(+hit.headers.get('x-at')||0)<6048e5)return hit;try{const x=await fetch(r);if(!x.ok)return hit||x;const h=new Headers(x.headers);h.set('x-at',Date.now());const y=new Response(await x.blob(),{status:200,headers:h});await c.put(r,y.clone());const k=await c.keys();if(k.length>900)await Promise.all(k.slice(0,200).map(q=>c.delete(q)));return y}catch(e){if(hit)return hit;throw e}}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;if(u.pathname.includes('/audio/')){if(u.pathname.endsWith('foghorn.mp3')&&!r.headers.has('range'))e.respondWith(fresh(r));return} // the app keeps stories itself
  if(u.origin===location.origin)e.respondWith(fresh(r));else if(u.host==='data.sf.gov')e.respondWith(week(r));else if(u.host==='cdn.jsdelivr.net')e.respondWith(keep(r,LIB));else if(u.host==='tiles.openfreemap.org')e.respondWith(keep(r,TILES,500))});
