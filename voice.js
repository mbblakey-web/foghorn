'use strict';
// Foghorn's voice. Best available first: studio recordings, then the natural on-phone voice, then the phone's own voice.
const SILENT=(()=>{const n=1600,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt());w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n,true);return'data:audio/wav;base64,'+btoa(String.fromCharCode(...b))})();
const chan=new Audio(),hornEl=new Audio();chan.preload='auto';hornEl.preload='auto';
const HORNS=[['audio/foghorn.mp3',0,6],['https://cdn.freesound.org/previews/833/833643_7037-lq.mp3',21,6.6]];
let ac=null,hornAt=-1,AUD={},claudeTTS=null,awake=false;
// The list of recordings: last known copy straight away, then the newest.
const LISTED=(async()=>{const u='audio/index.json';let c=null,h=null;try{c=await caches.open('foghorn-audio');h=await c.match(u);if(h)AUD=await h.json()}catch{}
  const net=fetch(u).then(async r=>{if(!r.ok)return;c?.put(u,r.clone()).catch(()=>{});AUD=await r.json()}).catch(()=>{});if(!h)await net})();
// Recordings are fetched before they're needed and kept on the phone, named by their words so a rewrite is never stale.
const HAVE=new Map(),GET=new Map(),SAVED=new Set(),KEPT=140;caches.open('foghorn-audio').then(c=>c.keys()).then(l=>l.forEach(q=>SAVED.add(q.url.slice(q.url.indexOf('audio/'))))).catch(()=>{});
const audioUrl=(s,a)=>`audio/${s.id}.mp3?h=${a.h}`;
function fetchClip(s,savedOnly){const a=recorded(s);if(!a)return Promise.resolve(null);const u=audioUrl(s,a);if(HAVE.has(u))return Promise.resolve(HAVE.get(u));if(GET.has(u))return GET.get(u);if(savedOnly&&!SAVED.has(u))return Promise.resolve(null);
  const p=(async()=>{let c=null,r=null;try{c=await caches.open('foghorn-audio');r=await c.match(u)}catch{}let b=null;if(!r){r=await fetch(u);if(!r.ok||r.status!==200)return null;const m={n:0,all:+r.headers.get('content-length')||6e5,t:performance.now()},bits=[],rd=r.body.getReader();PACE.set(u,m);for(;;){const x=await rd.read();if(x.done)break;bits.push(x.value);m.n+=x.value.length}b=new Blob(bits,{type:'audio/mpeg'});SAVED.add(u);c?.put(u,new Response(b,{headers:{'content-type':'audio/mpeg'}})).then(async()=>{const l=(await c.keys()).filter(q=>q.url.includes('.mp3'));for(const q of l.slice(0,Math.max(0,l.length-KEPT)))c.delete(q)}).catch(()=>{})}
    const o=URL.createObjectURL(b||new Blob([await r.arrayBuffer()],{type:'audio/mpeg'}));HAVE.set(u,o);if(HAVE.size>14){const f=[...HAVE].find(([,v])=>v!==chan.src&&v!==o);if(f){URL.revokeObjectURL(f[1]);HAVE.delete(f[0])}}return o})().catch(()=>null);
  GET.set(u,p);p.finally(()=>{GET.delete(u);PACE.delete(u)});return p}
// Worth waiting for a download that's under way? Only if it's about to land.
const PACE=new Map(),soon=u=>{const m=PACE.get(u);return SAVED.has(u)&&!m?400:m&&m.n&&(m.all-m.n)/(m.n/(performance.now()-m.t))<350?600:0};
let queue=[],busy=false;
// Quietly line up what's likely next, one at a time. "now" jumps the line.
function ready(list,now){if(EMBED)return;const l=list.filter(s=>s&&recorded(s)&&!HAVE.has(audioUrl(s,recorded(s))));if(!now&&navigator.connection?.saveData)return;queue=now?[...l,...queue]:[...l];queue=[...new Set(queue)].slice(0,40);if(now&&busy&&queue.length)fetchClip(queue.shift());if(!busy)drain()}
async function drain(){busy=true;while(queue.length)await fetchClip(queue.shift());busy=false}
function wake(){ // must run inside a tap, so phones allow sound later
  try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}
  if(awake)return;awake=true;chan.src=SILENT;chan.play().catch(()=>{});tryHorn(0)}
function tryHorn(i){if(!HORNS[i]){hornAt=-1;return}hornEl.onerror=()=>tryHorn(i+1);hornEl.onloadedmetadata=()=>{hornAt=i;try{hornEl.currentTime=HORNS[i][1]}catch{}};hornEl.src=HORNS[i][0];hornEl.muted=true;hornEl.play().then(()=>{hornEl.pause();hornEl.muted=false}).catch(()=>{hornEl.muted=false})}
let hornT;
function horn(){navigator.vibrate?.([140,60,220]);if(!st.set.horn)return Promise.resolve();clearTimeout(hornT);const H=HORNS[hornAt];if(!H){synthHorn();return new Promise(r=>setTimeout(r,2300))}
  return new Promise(res=>{let on=false;const go=()=>{if(!on){on=true;setTimeout(res,2100)}};hornEl.muted=false;hornEl.volume=1;try{hornEl.currentTime=H[1]}catch{}hornEl.onplaying=go;hornEl.play().catch(()=>{});setTimeout(()=>{if(!on){on=true;hornEl.pause();synthHorn();setTimeout(res,1800)}},900);
    hornT=setTimeout(()=>{let v=1;const f=setInterval(()=>{v-=.1;if(v<=0){clearInterval(f);hornEl.pause()}else hornEl.volume=v},70)},Math.min(1900,H[2]*1000))})}
function synthHorn(){if(!ac)return;const t=ac.currentTime+.03,f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=300;f.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.25);g.gain.setValueAtTime(.55,t+1.7);g.gain.exponentialRampToValueAtTime(.001,t+3);for(const h of[82,82.6,164,246]){const o=ac.createOscillator(),q=ac.createGain();o.type='sawtooth';o.frequency.value=h;q.gain.value=h>100?.12:.34;o.connect(q);q.connect(f);o.start(t);o.stop(t+3.1)}}
function bell(){navigator.vibrate?.(18);if(!ac||!st.set.horn)return;const t=ac.currentTime;[[880,0,.09],[1318.5,.07,.06]].forEach(([h,d,v])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=h;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d+.9);o.connect(g);g.connect(ac.destination);o.start(t+d);o.stop(t+d+1)})}

// ---------- The natural voice, made on the phone ----------
const N={state:'off',pct:0,w:null,wait:new Map(),n:0,slow:0};
function natural(on){if(!on){N.w?.terminate();N.w=null;N.state='off';N.wait.forEach(f=>f(null));N.wait.clear();return}if(N.w)return;N.state='loading';N.pct=0;
  try{N.w=new Worker('voice-worker.js',{type:'module'})}catch{N.state='failed';return onNatural()}
  N.w.onerror=()=>{N.state='failed';N.w=null;N.wait.forEach(f=>f(null));onNatural()};
  N.w.onmessage=({data:m})=>{if(m.pct!=null){N.pct=m.pct;onNatural()}else if(m.ready){N.state='ready';onNatural()}else if(m.id==null){N.state='failed';N.w=null;onNatural()}else{N.wait.get(m.id)?.(m.err?null:m);N.wait.delete(m.id);if(!m.err)N.slow=N.slow*.7+m.took/Math.max(.5,m.secs)*.3}};N.w.postMessage({load:true})}
let onNatural=()=>{};
const made=new Map();
function clip(text){const k=hashText(st.set.natvoice+text);if(made.has(k))return made.get(k);
  const p=(async()=>{const key='https://foghorn.voice/'+k;let c=null;try{c=await caches.open('foghorn-voice');const h=await c.match(key);if(h)return URL.createObjectURL(await h.blob())}catch{}
    if(N.state!=='ready')return null;const m=await new Promise(r=>{const id=++N.n;N.wait.set(id,r);N.w.postMessage({id,text:text.trim(),voice:st.set.natvoice})});if(!m)return null;const b=new Blob([m.wav],{type:'audio/wav'});c?.put(key,new Response(b)).catch(()=>{});return URL.createObjectURL(b)})();
  made.set(k,p);p.then(u=>{if(!u)made.delete(k)});if(made.size>160){const f=made.keys().next().value;made.get(f).then(u=>u&&URL.revokeObjectURL(u));made.delete(f)}return p}
const prime=(s,n=99)=>{if(N.state==='ready'&&!recorded(s))scriptOf(s).slice(0,n).forEach(clip)};

// ---------- Playback ----------
const P={s:null,parts:[],i:0,on:false,tok:0,ended:0};
const scriptOf=s=>splitText(s.t);
const recorded=s=>{const a=AUD[s.id];return a&&a.h===hashText(s.t)?a:null};
function voices(){try{return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang))}catch{return[]}}
function pickVoice(){const v=voices();return v.find(x=>x.voiceURI===st.set.voice)||v.find(x=>/premium|enhanced|natural|neural/i.test(x.name)&&/US|GB/i.test(x.lang))||v.find(x=>/\b(ava|zoe|evan|samantha|google us)\b/i.test(x.name))||v.find(x=>/en.US/i.test(x.lang))||v[0]}
const playUrl=(u,tok)=>new Promise(r=>{const end=ok=>{chan.onended=chan.onerror=chan.onpause=null;r(ok)};chan.onended=()=>end(true);chan.onerror=()=>end(false);chan.src=u;chan.playbackRate=st.set.rate;chan.play().catch(()=>end(false));const w=setInterval(()=>{if(tok!==P.tok){clearInterval(w);end(true)}else if(chan.ended)clearInterval(w)},150)});
async function utter(text,tok){
  if(N.state==='ready'&&st.set.natural&&$('talk').hidden){const u=await clip(text);if(tok!==P.tok)return;if(u&&await playUrl(u,tok))return;if(tok!==P.tok)return}
  if(claudeTTS){try{return await claudeTTS.speak(text,{language:'en',rate:Math.min(1.5,st.set.rate)})}catch(e){if(tok!==P.tok||/stop/i.test(e?.code||''))return}}
  return new Promise(done=>{let over=false,began=false,timer;const end=()=>{if(!over){over=true;clearTimeout(timer);done()}},timed=()=>{timer=setTimeout(end,text.split(/\s+/).length*330/st.set.rate)};
    if(!('speechSynthesis'in window))return timed();const u=new SpeechSynthesisUtterance(text),v=pickVoice();if(v)u.voice=v;u.lang=v?.lang||'en-US';u.rate=st.set.rate*.98;u.onstart=()=>{began=true};u.onend=end;u.onerror=()=>{if(tok!==P.tok||began)end();else{clearTimeout(timer);timed()}};P.u=u;speechSynthesis.speak(u);timer=setTimeout(()=>{if(!began&&tok===P.tok){speechSynthesis.cancel();timed()}},2600)})}
function hush(){P.tok++;P.on=false;chan.pause();try{claudeTTS?.stop()}catch{}try{speechSynthesis.cancel()}catch{}}
const sayNow=async t=>{hush();const tok=P.tok;P.on=true;for(const x of splitText(t)){await utter(x,tok);if(tok!==P.tok)return false}P.on=false;P.ended=Date.now();return true};
async function play(s,i=0,blast=false){
  const same=P.s===s;hush();const tok=P.tok;if(P.s!==s){P.s=s;P.parts=scriptOf(s)}P.i=i;P.on=true;if(!recorded(s))P.parts.slice(i,i+2).forEach(x=>st.set.natural&&clip(x));player();if(!recorded(s)&&!Object.keys(AUD).length)await Promise.race([LISTED,new Promise(r=>setTimeout(r,1500))]);if(tok!==P.tok)return;
  const a=recorded(s),got=a&&fetchClip(s,!blast);if(blast)await horn();if(tok!==P.tok)return;
  try{if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:s.n,artist:'Foghorn SF',album:s.a,artwork:[{src:'icons/horn-512.png',sizes:'512x512',type:'image/png'}]});navigator.mediaSession.setActionHandler('pause',()=>toggle(s));navigator.mediaSession.setActionHandler('play',()=>toggle(s))}}catch{}
  const src=a&&(HAVE.get(audioUrl(s,a))||await Promise.race([got,new Promise(r=>setTimeout(()=>r(null),soon(audioUrl(s,a))))])||audioUrl(s,a));if(tok!==P.tok)return;
  if(a){const full=new URL(src,location.href).href,at=()=>{chan.currentTime=a.t[i]||0};const ok=await new Promise(r=>{let w;const end=v=>{clearInterval(w);buffering(false);chan.onended=chan.onerror=chan.onwaiting=chan.onplaying=null;r(v)};chan.onended=()=>end(true);chan.onerror=()=>end(false);chan.onwaiting=()=>buffering(true);chan.onplaying=()=>{buffering(false);if(src===audioUrl(s,a))setTimeout(()=>{if(tok===P.tok)ready([s],true)},9000)};buffering(true);if(same&&chan.src===full&&chan.readyState>0&&!chan.error)at();else{chan.src=full;chan.onloadedmetadata=()=>{chan.onloadedmetadata=null;if(i)at()}}chan.playbackRate=st.set.rate;chan.play().catch(()=>end(false));w=setInterval(()=>{if(tok!==P.tok)return end(true);let k=0;while(k+1<a.t.length&&chan.currentTime>=a.t[k+1]-.05)k++;if(k!==P.i&&chan.currentTime>0){P.i=k;player()}},140)});if(tok!==P.tok)return;if(ok)return done(s)}
  while(tok===P.tok&&P.i<P.parts.length){player();P.parts.slice(P.i+1,P.i+3).forEach(x=>st.set.natural&&clip(x));await utter(P.parts[P.i],tok);if(tok!==P.tok)return;P.i++}
  if(tok===P.tok)done(s)}
const buffering=v=>document.body.classList.toggle('buffering',v);
function done(s){P.on=false;P.i=0;P.ended=Date.now();finished(s)}
function toggle(s){if(P.on&&P.s===s){hush();player()}else{wake();play(s,P.s===s?P.i:0)}}
function jump(d){if(!P.s)return;const was=P.on;P.i=Math.min(P.parts.length-1,Math.max(0,P.i+d));if(was)play(P.s,P.i);else player()}

// ---------- Listening ----------
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
function listen(onText){return new Promise((ok,no)=>{if(!SR)return no('none');hush();chan.src='';try{rec=new SR()}catch{return no('none')}let t='',heardAny=false,q;rec.lang='en-US';rec.interimResults=true;rec.maxAlternatives=1;rec.onresult=e=>{heardAny=true;t=[...e.results].map(r=>r[0].transcript).join(' ').trim();onText(t);clearTimeout(q);if(t)q=setTimeout(()=>{try{rec?.stop()}catch{}},e.results[e.results.length-1].isFinal?350:950)};rec.onerror=e=>{clearTimeout(g);no(e.error)};rec.onend=()=>{clearTimeout(g);rec=null;t?ok(t):no(heardAny?'quiet':'no-speech')};const g=setTimeout(()=>{try{rec?.stop()}catch{}},9000);try{rec.start()}catch{no('none')}})}
const deafen=()=>{try{rec?.abort()}catch{}rec=null};
