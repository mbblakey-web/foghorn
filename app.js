'use strict';
// Foghorn SF. Plain JavaScript, no build step: edit, bump version.json, push.
const $=i=>document.getElementById(i),qs=(s,r=document)=>r.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const by=Object.fromEntries(S.map(s=>[s.id,s])),THEMES=['History','Crime','Film & TV','Sports','Books & music'];
const TOURART={wander:['bridge','Film & TV'],barbary:['whiskey','History'],date:['coit','Books & music'],noir:['falcon','Crime'],mission:['dolores','History'],haight:['dead','Books & music']};
const PROMPTS=['What would your fortune say about today?','Which building here would you live in, and what would you hang on the wall?','What book would you defend in court?','Which story about you do people always get wrong?','What would you leave behind to make this city more beautiful?'];
const EMBED=(()=>{try{return self!==top}catch{return true}})();

// ---------- Saved state (on this phone only) ----------
const DEF={v:1,heard:{},wiki:{},walks:[],set:{pace:45,rate:1,voice:'',mi:true,look:'auto',wiki:true,horn:true},intro:false,seen:''};
let st=structuredClone(DEF);
try{const x=JSON.parse(localStorage.getItem('foghorn'));if(x)st={...st,...x,set:{...DEF.set,...x.set}}}catch{}
const save=()=>{try{localStorage.setItem('foghorn',JSON.stringify(st))}catch{toast('Your phone is out of storage for Foghorn.')}};

// ---------- Geometry ----------
const RAD=Math.PI/180,KM=111320;
const vec=(a,b)=>[(b[1]-a[1])*KM*Math.cos(a[0]*RAD),(b[0]-a[0])*KM],dist=(a,b)=>Math.hypot(...vec(a,b));
const bearing=(a,b)=>{const[x,y]=vec(a,b);return(Math.atan2(x,y)/RAD+360)%360};
const dirName=b=>['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(b/45)%8];
const fmt=m=>st.set.mi?(m<305?Math.round(m*3.281/10)*10+' ft':(m/1609.34).toFixed(1)+' mi'):(m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km');
const big=m=>(m/(st.set.mi?1609.34:1000)).toFixed(2),unit=()=>st.set.mi?'miles':'km';
const clock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const tourLen=t=>t.s.slice(1).reduce((d,id,i)=>d+dist(by[t.s[i]].c,by[id].c),0)*1.3;

// ---------- Live state ----------
let tour=T[1],pos=null,acc=0,head=null,W=null,view='walk',filter='All';
const place=()=>pos||[37.7953,-122.4079];
const isHeard=id=>W?.sim?W.told.has(id):!!st.heard[id];
const pool=()=>tour.s?tour.s.map(i=>by[i]):S;
const left=()=>pool().filter(s=>!isHeard(s.id)&&!W?.skip.has(s.id));
const near=a=>a.slice().sort((x,y)=>dist(place(),x.c)-dist(place(),y.c));
const nextUp=()=>tour.s?left()[0]:near(left())[0];

// ---------- Sky: the app's light follows the real time of day ----------
function sky(){const h=new Date().getHours()+new Date().getMinutes()/60;return h<5.5||h>=19.5?'night':h<8.5?'dawn':h<16.5?'day':'gold'}
const SKY={dawn:{land:'#f0dfd6',sea:'#5b8fa3',park:'#b3c4a0',road:'#fff8f2',main:'#eeb193',build:'#e4cdc3',ink:'#4a3a4c',fog:'247,232,226'},day:{land:'#ecefe6',sea:'#2f8291',park:'#a9c79a',road:'#ffffff',main:'#f0c08c',build:'#dcdfd3',ink:'#17404b',fog:'240,244,241'},gold:{land:'#f6dcb8',sea:'#1f6475',park:'#b9b67a',road:'#fff3dd',main:'#e88958',build:'#ebc596',ink:'#4b2a33',fog:'255,232,208'},night:{land:'#1b3540',sea:'#0a1a26',park:'#1f4a45',road:'#34525c',main:'#a9553d',build:'#24434e',ink:'#e6e1d2',fog:'118,142,152'}};
let pal=SKY.day;
function look(){const k=st.set.look==='dark'?'night':st.set.look==='light'?'day':sky();pal=SKY[k];document.documentElement.classList.toggle('dark',k==='night')}

// ---------- Map: live vector map when online, hand-drawn sketch map otherwise ----------
let M=null,V={c:[37.7975,-122.4065],z:14.6},follow=true;
const COAST=[[37.8107,-122.477],[37.806,-122.46],[37.8075,-122.442],[37.809,-122.43],[37.8065,-122.4235],[37.8098,-122.417],[37.8105,-122.4105],[37.806,-122.402],[37.8,-122.397],[37.7955,-122.3925],[37.788,-122.387],[37.781,-122.387],[37.7775,-122.388],[37.77,-122.3855],[37.762,-122.3815],[37.7475,-122.375],[37.735,-122.372],[37.727,-122.357],[37.72,-122.366],[37.709,-122.38],[37.66,-122.385],[37.66,-122.497],[37.7083,-122.502],[37.735,-122.507],[37.76,-122.511],[37.7785,-122.5145],[37.788,-122.506],[37.788,-122.491],[37.793,-122.484],[37.802,-122.479]];
const PARKS=[[[37.7744,-122.454],[37.7661,-122.453],[37.764,-122.5105],[37.7713,-122.5115]],[[37.8095,-122.476],[37.8045,-122.449],[37.789,-122.447],[37.788,-122.472],[37.791,-122.483]],[[37.7613,-122.428],[37.7613,-122.4262],[37.7581,-122.4259],[37.7581,-122.4277]]];
const ROADS=[[[37.7945,-122.3945],[37.7625,-122.435]],[[37.8065,-122.4255],[37.775,-122.4193]],[[37.7879,-122.4034],[37.7795,-122.511]],[[37.7952,-122.4029],[37.8067,-122.4188]],[[37.775,-122.4193],[37.7485,-122.4183]],[[37.8055,-122.4475],[37.7625,-122.4395]]];
const HOODS=[['North Beach',37.8045,-122.411],['Chinatown',37.7935,-122.4095],['Downtown',37.788,-122.399],['The Mission',37.757,-122.4175],['The Castro',37.7625,-122.4395],['Haight',37.7712,-122.4435],['Golden Gate Park',37.7692,-122.483],['Presidio',37.7985,-122.466],['The Marina',37.803,-122.4365],['Outer Richmond',37.7765,-122.497],['Sunset',37.754,-122.492],['SoMa',37.779,-122.4045]];
const merc=c=>[(c[1]+180)/360,(1-Math.log(Math.tan(c[0]*RAD)+1/Math.cos(c[0]*RAD))/Math.PI)/2];
const unmerc=(x,y)=>[Math.atan(Math.sinh(Math.PI*(1-2*y)))/RAD,x*360-180];
function proj(c){if(M){const p=M.project([c[1],c[0]]);return[p.x,p.y]}const k=512*2**V.z,a=merc(c),b=merc(V.c);return[(a[0]-b[0])*k+innerWidth/2,(a[1]-b[1])*k+innerHeight/2]}
const zoom=()=>M?M.getZoom():V.z,mpp=()=>78271.5*Math.cos(37.78*RAD)/2**zoom();
function fit(cv){const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);return[x,w,h]}
const trace=(x,pts,P,shut)=>{x.beginPath();pts.forEach((c,i)=>{const p=P(c);i?x.lineTo(...p):x.moveTo(...p)});if(shut)x.closePath()};
function sketch(x,w,h,P,labels){
  x.fillStyle=pal.sea;x.fillRect(0,0,w,h);x.lineJoin=x.lineCap='round';
  for(const[k,a]of[[26,.12],[13,.2]]){trace(x,COAST,P,1);x.strokeStyle='#fff';x.globalAlpha=a;x.lineWidth=k;x.stroke()}x.globalAlpha=1;
  trace(x,COAST,P,1);x.fillStyle=pal.land;x.fill();for(const p of PARKS){trace(x,p,P,1);x.fillStyle=pal.park;x.fill()}
  for(const r of ROADS){trace(x,r,P);x.strokeStyle=pal.main;x.lineWidth=labels?5:2;x.stroke()}
  if(labels){x.fillStyle=pal.ink;x.globalAlpha=.6;x.font='600 14px "DM Sans",sans-serif';x.textAlign='center';for(const[n,a,b]of HOODS)x.fillText(n,...P([a,b]));x.globalAlpha=1}
}
function veil(x,w,h,P,m,a){ // fog, with holes wherever you have been
  x.fillStyle=`rgba(${pal.fog},${a})`;x.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){const cx=((i*.37+.1)%1)*w,cy=((i*.61+.2)%1)*h,r=w*.42,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${pal.fog},.34)`);g.addColorStop(1,`rgba(${pal.fog},0)`);x.fillStyle=g;x.fillRect(0,0,w,h)}
  x.globalCompositeOperation='destination-out';
  const hole=(c,r)=>{const[px,py]=P(c);if(px<-r||py<-r||px>w+r||py>h+r)return;const g=x.createRadialGradient(px,py,r*.35,px,py,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)};
  for(const s of S)if(isHeard(s.id))hole(s.c,Math.max(labelsafe(w)*.05,190/m));
  for(const k in st.wiki)if(st.wiki[k].c)hole(st.wiki[k].c,Math.max(8,90/m));
  for(const wk of st.walks)for(const p of wk.track)hole(p,Math.max(4,70/m));
  if(W)W.track.forEach((p,i)=>{if(i%3===0)hole(p,Math.max(10,80/m))});
  if(pos&&w>300)hole(pos,Math.max(70,110/m));
  x.globalCompositeOperation='source-over';
}
const labelsafe=w=>Math.max(300,Math.min(w,500));
let queued=false;
const draw=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paintMap()})}};
function paintMap(){
  if(view!=='walk')return;
  if(!M){const[x,w,h]=fit($('base'));sketch(x,w,h,proj,true)}
  const[x,w,h]=fit($('fog'));veil(x,w,h,proj,mpp(),.5);
  if(tour.s){trace(x,tour.s.map(i=>by[i].c),proj);x.setLineDash([2,10]);x.lineCap='round';x.lineWidth=4;x.strokeStyle=pal.ink;x.globalAlpha=.55;x.stroke();x.setLineDash([]);x.globalAlpha=1}
  if(W?.track.length>1){trace(x,W.track,proj);x.lineJoin=x.lineCap='round';x.lineWidth=6;x.strokeStyle='#cf3f27';x.stroke()}
  const n=nextUp(),put=[];
  for(const s of[...(n?[n]:[]),...S.filter(s=>s!==n)]){
    const el=pins[s.id],[px,py]=proj(s.c),off=px<-40||py<-40||px>w+40||py>h+40;el.hidden=off;if(off)continue;
    const inTour=!tour.s||tour.s.includes(s.id),hit=!inTour||put.some(q=>Math.hypot(q[0]-px,q[1]-py)<44);if(!hit)put.push([px,py]);
    el.className='pin'+(s===n?' next':hit?' dot':'')+(isHeard(s.id)?'':' veiled');el.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
  }
  const y=$('you');y.hidden=!pos;if(pos){const p=proj(pos);y.style.transform=`translate(${p[0]}px,${p[1]}px)`;y.classList.toggle('horn',!!(P.on&&W))}
}
function center(c,z){const off=Math.min(110,innerHeight*.14);if(M)M.easeTo({center:[c[1],c[0]],zoom:z||M.getZoom(),offset:[0,-off],duration:W?.sim?0:600});else{if(z)V.z=z;const k=512*2**V.z,m=merc(c);V.c=unmerc(m[0],m[1]+off/k);draw()}}
function frameTour(){
  const cs=tour.s?tour.s.map(i=>by[i].c):near(S).slice(0,6).map(s=>s.c),la=cs.map(c=>c[0]),ln=cs.map(c=>c[1]),a=[Math.min(...la),Math.min(...ln)],b=[Math.max(...la),Math.max(...ln)];
  const m=merc(a),n=merc(b),z=Math.log2(Math.min((innerWidth-100)/Math.max(n[0]-m[0],1e-7),(innerHeight-440)/Math.max(m[1]-n[1],1e-7))/512);
  follow=false;center([(a[0]+b[0])/2,(a[1]+b[1])/2],Math.min(16,Math.max(11,z)));
}
const pins={};
for(const s of S){const b=document.createElement('button');b.className='pin';b.setAttribute('aria-label',s.n);b.innerHTML=art(s.id,s.th);b.onclick=()=>openStory(s);pins[s.id]=b;$('pins').append(b)}
$('pins').insertAdjacentHTML('beforeend','<div id="you" hidden><i></i></div>');
{ // touch handling for the sketch map
  const t=new Map(),el=$('map');let pd=0;
  const move=(dx,dy)=>{const k=512*2**V.z,m=merc(V.c);V.c=unmerc(m[0]-dx/k,m[1]-dy/k);follow=false;draw()};
  el.onpointerdown=e=>{if(M)return;t.set(e.pointerId,[e.clientX,e.clientY]);el.setPointerCapture(e.pointerId);pd=0};
  el.onpointermove=e=>{const o=t.get(e.pointerId);if(!o||M)return;const n=t.size;move((e.clientX-o[0])/n,(e.clientY-o[1])/n);t.set(e.pointerId,[e.clientX,e.clientY]);if(n===2){const[a,b]=[...t.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)V.z=Math.min(17.5,Math.max(10.5,V.z+Math.log2(d/pd)));pd=d;draw()}};
  el.onpointerup=el.onpointercancel=e=>{t.delete(e.pointerId);pd=0};
  el.onwheel=e=>{if(M)return;e.preventDefault();V.z=Math.min(17.5,Math.max(10.5,V.z-e.deltaY/400));draw()};
}
function mapStyle(){const f=['Noto Sans Regular'],L=(id,type,sl,paint,x={})=>({id,type,source:'o','source-layer':sl,paint,...x}),w=(a,b)=>['interpolate',['exponential',1.5],['zoom'],11,a,17,b];return{version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{o:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},layers:[
  {id:'bg',type:'background',paint:{'background-color':pal.land}},L('lc','fill','landcover',{'fill-color':pal.park,'fill-opacity':.55},{filter:['in','class','wood','grass']}),L('pk','fill','park',{'fill-color':pal.park}),L('wt','fill','water',{'fill-color':pal.sea}),
  L('bd','fill','building',{'fill-color':pal.build},{minzoom:14}),L('path','line','transportation',{'line-color':pal.main,'line-width':1.4,'line-dasharray':[2,2]},{filter:['in','class','path','pedestrian'],minzoom:14}),
  L('rd','line','transportation',{'line-color':pal.road,'line-width':w(.5,11)},{filter:['in','class','minor','service','tertiary'],layout:{'line-cap':'round','line-join':'round'}}),L('mj','line','transportation',{'line-color':pal.main,'line-width':w(1.4,14)},{filter:['in','class','secondary','primary','trunk','motorway'],layout:{'line-cap':'round','line-join':'round'}}),
  L('rn','symbol','transportation_name',{'text-color':pal.ink,'text-halo-color':pal.land,'text-halo-width':1.4},{minzoom:14.5,layout:{'symbol-placement':'line','text-field':['coalesce',['get','name:en'],['get','name']],'text-font':f,'text-size':12}}),
  L('pl','symbol','place',{'text-color':pal.ink,'text-halo-color':pal.land,'text-halo-width':1.6},{filter:['in','class','neighbourhood','suburb','quarter'],maxzoom:15.5,layout:{'text-field':['get','name'],'text-font':f,'text-size':14}})]}}
function liveMap(){
  if(EMBED||M||!navigator.onLine)return;
  const go=()=>{if(M||!window.maplibregl)return;let m;try{m=new maplibregl.Map({container:'map',style:mapStyle(),center:[V.c[1],V.c[0]],zoom:V.z,minZoom:10.5,maxZoom:18,attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false})}catch{return}
    m.touchZoomRotate.disableRotation();m.on('load',()=>{M=m;$('base').hidden=true;$('credit').innerHTML='<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © OpenMapTiles, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';draw()});m.on('move',draw);m.on('dragstart',()=>{follow=false})};
  if(window.maplibregl)return go();if(qs('#mljs'))return;
  const B='https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.1/dist/maplibre-gl.',l=document.createElement('link'),s=document.createElement('script');l.rel='stylesheet';l.href=B+'css';s.src=B+'js';s.id='mljs';s.onload=go;s.onerror=()=>s.remove();document.head.append(l,s);
}
$('stage').insertAdjacentHTML('beforeend','<div id="credit">Sketch map</div>');

// ---------- Sound ----------
let ac=null;
function wake(){try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}}
function horn(){if(!st.set.horn||!ac)return Promise.resolve();try{const t=ac.currentTime+.05,g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0,t);for(const[a,b,v]of[[0,.85,.5],[1.05,1.9,.42]]){g.gain.linearRampToValueAtTime(v,t+a+.12);g.gain.setValueAtTime(v,t+b-.25);g.gain.linearRampToValueAtTime(0,t+b)}
  for(const[a,b,h]of[[0,.9,155],[1.05,2,104]])for(const k of[1,1.005,2]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=h*k;const q=ac.createGain();q.gain.value=k===2?.12:.3;o.connect(q);q.connect(f);o.start(t+a);o.stop(t+b)}}catch{}navigator.vibrate?.([90,70,160]);return new Promise(r=>setTimeout(r,2050))}
const P={s:null,parts:[],i:0,on:false,tok:0};
const split=t=>t.match(/(?:[A-Z]\.){2,}[^.!?]*[.!?]+["”]?\s*|[^.!?]+(?:[A-Z]\.(?:[A-Z]\.)*[^.!?]*)*[.!?]+["”]?\s*|[^.!?]+$/g)||[t];
function voices(){try{return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang))}catch{return[]}}
function pickVoice(){const v=voices();return v.find(x=>x.voiceURI===st.set.voice)||v.find(x=>/premium|enhanced|natural/i.test(x.name)&&/US|GB/i.test(x.lang))||v.find(x=>/samantha|ava|google us/i.test(x.name))||v.find(x=>/en.US/i.test(x.lang))||v[0]}
function utter(text,tok){return new Promise(done=>{
  let over=false,began=false,timer;const end=()=>{if(!over){over=true;clearTimeout(timer);done()}},timed=()=>{timer=setTimeout(end,text.split(/\s+/).length*340/st.set.rate)};
  if(!('speechSynthesis'in window))return timed();
  const u=new SpeechSynthesisUtterance(text),v=pickVoice();if(v)u.voice=v;u.lang=v?.lang||'en-US';u.rate=st.set.rate*.97;u.onstart=()=>{began=true};u.onend=end;u.onerror=e=>{if(tok!==P.tok)end();else if(!began){clearTimeout(timer);timed()}else end()};P.u=u;speechSynthesis.speak(u);
  timer=setTimeout(()=>{if(!began&&tok===P.tok){speechSynthesis.cancel();timed()}},2600)})}
function hush(){P.tok++;P.on=false;try{speechSynthesis.cancel()}catch{}}
async function play(s,i=0,blast=false){
  hush();const tok=P.tok;if(P.s!==s){P.s=s;P.parts=split(s.n+'. '+s.t)}P.i=i;P.on=true;player();if(blast)await horn();
  while(tok===P.tok&&P.i<P.parts.length){player();await utter(P.parts[P.i],tok);if(tok!==P.tok)return;P.i++}
  if(tok===P.tok){P.on=false;P.i=0;P.ended=Date.now();player(true);trigger()}
}
function toggle(s){if(P.on&&P.s===s){hush();player()}else{wake();play(s,P.s===s?P.i:0)}}
function jump(d){if(!P.s)return;const was=P.on;P.i=Math.min(P.parts.length-1,Math.max(0,P.i+d));if(was)play(P.s,P.i);else player()}
function player(){
  const m=$('mini');m.hidden=!P.on||!$('story').hidden||view==='walk';if(!m.hidden)m.innerHTML=`<span class="pic">${art(P.s.id,P.s.th)}</span><b>${esc(P.s.n)}</b><span>Open</span>`;
  if(!$('story').hidden&&shown){const live=shown===P.s;$('story').classList.toggle('telling',live&&(P.on||P.i>0));document.querySelectorAll('#words span').forEach((e,i)=>{e.className=live?(i+1===P.i?'now':i+1<P.i?'was':''):''});const b=$('s-play');b.innerHTML=ICON[live&&P.on?'pause':'play'];b.setAttribute('aria-label',live&&P.on?'Pause':'Play')}
  if(W){$('pk-now').textContent=P.on?'Now telling: '+P.s.n:'Listening for the next story'}
  dock();draw();
}
const ICON={play:'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',arrow:'<svg viewBox="0 0 24 24"><path d="M12 2l7 19-7-5-7 5z"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};

// ---------- Walking ----------
let gps=null,lock=null;
const wakeLock=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(W&&!W.sim)wakeLock();checkUpdate()});
function begin(sim){
  wake();hush();P.s=null;W={sim,t0:Date.now(),used:0,last:Date.now(),paused:false,dist:0,track:[],told:new Set,skip:new Set,tour:tour.id};follow=true;
  if(sim){const n=pool()[0].c;pos=[n[0]-.0011,n[1]-.0009];acc=0;center(pos,16);requestAnimationFrame(simStep)}
  else{
    if(!navigator.geolocation||EMBED){W=null;toast('Live location works once Foghorn is installed on your phone.','Try a practice walk',()=>begin(true));return dock()}
    try{DeviceOrientationEvent?.requestPermission?.().then(r=>r==='granted'&&compass()).catch(()=>{});if(!window.DeviceOrientationEvent?.requestPermission)compass()}catch{}
    wakeLock();gps=navigator.geolocation.watchPosition(fix,lost,{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
    utter('Foghorn is listening. Eyes up, and enjoy the walk.',P.tok)}
  dock();draw();
}
function compass(){const f=e=>{const h=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h!=null){head=h;spin()}};addEventListener('ondeviceorientationabsolute'in window?'deviceorientationabsolute':'deviceorientation',f)}
function lost(e){if(e.code===1){stopGps();W=null;dock();toast('Location is off for Foghorn. Allow it in your phone settings, then start again.')}else toast('Lost your location for a moment. Still trying.')}
function stopGps(){if(gps!=null)navigator.geolocation.clearWatch(gps);gps=null;lock?.release?.().catch?.(()=>{});lock=null}
function fix(p){
  const c=[p.coords.latitude,p.coords.longitude];acc=p.coords.accuracy||0;const first=!pos||!W?.track.length;
  if(acc>120){pos??=c;return toast('Your location is rough right now. It sharpens outdoors.')}
  pos=c;step(c);if(first||follow)center(c,first?16:0);
}
function step(c){
  if(!W||W.paused)return;const t=Date.now(),l=W.track.at(-1);
  if(!l)W.track.push([...c,t]);
  else{const d=dist(l,c),dt=(t-l[2])/1000;if(W.gap){W.track.push([...c,t]);W.gap=false}else if(d>Math.max(5,Math.min(acc,25)*.5)&&(W.sim||d/Math.max(dt,1)<40)){W.dist+=d;W.track.push([...c,t])}else if(d>=2000){W.track.push([...c,t])}}
  if(!W.sim&&t-(W.saved||0)>8000){W.saved=t;st.live=pack();save()}
  trigger();dock();draw();
}
const elapsed=()=>W?(W.used+(W.paused?0:Date.now()-W.last))/1000:0;
const pack=()=>{const k=Math.ceil(W.track.length/300);return{t:W.t0,dur:Math.round(elapsed()),dist:Math.round(W.dist),tour:W.tour,heard:[...W.told],track:W.track.filter((_,i)=>i%k===0||i===W.track.length-1).map(p=>[+p[0].toFixed(5),+p[1].toFixed(5),p[2]])}};
let simT=0;
function simStep(t){if(!W?.sim){simT=0;return}const dt=simT?Math.min(.1,(t-simT)/1000):0;simT=t;if(!P.on&&!W.paused){const n=nextUp();if(n){const d=dist(pos,n.c),k=d?Math.min(1,Math.max(45,d/6)*dt/d):1;pos=[pos[0]+(n.c[0]-pos[0])*k,pos[1]+(n.c[1]-pos[1])*k];if(follow)center(pos);step(pos)}}requestAnimationFrame(simStep)}
function trigger(){
  if(!W||W.paused||P.on||!pos)return;const r=+st.set.pace+Math.min(acc,30),s=near(left()).find(s=>dist(pos,s.c)<=r+(s.r||0));
  if(s)return arrive(s);
  if(tour.s&&!left().length){if(!W.done){W.done=true;toast('That was the last story on this walk.','Finish',finish)}return}
  if(!W.sim&&st.set.wiki&&!tour.s&&Date.now()-(P.ended||W.t0)>75e3)wikiNear().then(a=>{const w=a.find(x=>dist(pos,x.c)<r+60);if(w&&W&&!P.on)arrive(w)}).catch(()=>{});
}
function arrive(s){
  W.told.add(s.id);if(!W.sim){if(s.wiki)st.wiki[s.id]={n:s.n,c:s.c,t:Date.now()};else st.heard[s.id]??=Date.now();save()}
  play(s,0,true);if(W.sim||!$('pocket').hidden)return;if($('story').hidden&&$('panel').hidden)openStory(s,true)
}
let wc={at:null,list:[]};
async function wikiNear(){
  if(!wc.at||dist(wc.at,pos)>150){const r=await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch&ggscoord=${pos[0].toFixed(5)}%7C${pos[1].toFixed(5)}&ggsradius=500&ggslimit=20&prop=extracts%7Ccoordinates%7Cinfo&exintro=1&explaintext=1&exsentences=5&exlimit=20&colimit=20&inprop=url`),j=await r.json();
    wc={at:pos.slice(),list:Object.values(j.query?.pages||{}).filter(p=>p.coordinates&&(p.extract||'').length>160).map(p=>({id:'w'+p.pageid,wiki:true,n:p.title,a:'From Wikipedia, not checked by Foghorn',c:[p.coordinates[0].lat,p.coordinates[0].lon],th:'Wikipedia',t:p.extract.replace(/\s*\([^()]*\)/g,'').replace(/\s+/g,' ').trim(),s:[[p.title+' on Wikipedia, CC BY-SA','https://en.wikipedia.org/?curid='+p.pageid]]}))}}
  return near(wc.list.filter(w=>!st.wiki[w.id]&&!W?.told.has(w.id)));
}
$('b-here').onclick=async()=>{wake();const ask=async()=>{if(!pos)return toast('Start a walk first, so Foghorn knows where you are.');toast('Looking around you…');try{const s=(await wikiNear())[0];if(!s)return toast('Nothing new nearby. Try another block.');$('toast').hidden=true;if(W)W.told.add(s.id);if(W&&!W.sim){st.wiki[s.id]={n:s.n,c:s.c,t:Date.now()};save()}openStory(s,true);play(s)}catch{toast('That needs a connection. Try again in a moment.')}};
  if(pos||EMBED||!navigator.geolocation)return ask();navigator.geolocation.getCurrentPosition(p=>{pos=[p.coords.latitude,p.coords.longitude];center(pos,16);ask()},ask,{timeout:12000})};
function finish(){if(!W)return;hush();stopGps();const w=pack(),sim=W.sim;$('pocket').hidden=true;delete st.live;if(!sim&&(w.dist>30||w.heard.length)){st.walks.unshift(w);}save();W=null;if(sim)pos=null;$('toast').hidden=true;dock();draw();recap(w,sim)}
function pause(){if(!W.paused){W.used+=Date.now()-W.last;W.paused=true;hush()}else{W.last=Date.now();W.paused=false;W.gap=true;trigger()}dock()}
setInterval(()=>{if(!W)return;const e=$('d-time');if(e)e.textContent=clock(elapsed());if(!$('pocket').hidden){$('pk-time').textContent=clock(elapsed());$('pk-dist').textContent=big(W.dist)+(st.set.mi?' mi':' km')}},1000);

// ---------- Dock on the map ----------
let dkey='';
function spin(){const a=qs('.arrow svg'),n=nextUp();if(a&&n)a.style.transform=`rotate(${bearing(place(),n.c)-(head||0)}deg)`}
function dock(){
  const n=nextUp(),d=$('dock'),k=[!!W,W?.paused,P.on,P.on&&P.s.id,n?.id,tour.id,Object.keys(st.heard).length].join();
  const where=n&&pos?`${fmt(dist(pos,n.c))} ${dirName(bearing(pos,n.c))}`:n?.a;
  if(k!==dkey){dkey=k;const s=P.on&&W?P.s:n;
    d.innerHTML=(W?`<div class="stats"><div><div class="num" id="d-dist"></div><span>${unit()}</span></div><div><div class="num" id="d-time">${clock(elapsed())}</div><span>${W.paused?'paused':'moving'}</span></div><div><div class="num" id="d-n">${W.told.size}</div><span>${W.told.size===1?'story':'stories'}</span></div></div>`:'')+
    (s?`<button class="nx" id="d-next"><span class="pic">${art(s.id,s.th,{fog:P.on?0:.5})}</span><span class="grow"><span class="sm soft">${P.on&&W?'Now telling':W?'Next':esc(tour.n)+(tour.s?', first up':', closest to you')}</span><b>${esc(s.n)}</b><span class="sm soft" id="d-where"></span></span>${P.on||!pos?'':`<span class="arrow">${ICON.arrow}</span>`}</button>`:`<b class="num" style="font-size:24px">You have cleared every story here</b><p class="soft">Pick another walk from Stories.</p>`)+
    `<div class="row">${W?`<button class="btn small" id="d-pause">${W.paused?'Resume':'Pause'}</button>${P.on?'<button class="btn small" id="d-skip">Skip</button>':W.sim?'':'<button class="btn small" id="d-pocket">Pocket mode</button>'}<button class="btn small hot grow" id="d-end">Finish</button>`:`<button class="btn hot grow" id="d-go">Start walking</button><button class="btn" id="d-sim">Practice</button>`}</div>`;
    const on=(i,f)=>{const e=$(i);if(e)e.onclick=f};on('d-next',()=>openStory(s));on('d-go',()=>begin(false));on('d-sim',()=>begin(true));on('d-pause',pause);on('d-end',finish);on('d-skip',()=>{hush();P.ended=Date.now();player();trigger()});on('d-pocket',()=>{$('pocket').hidden=false;player()});
  }
  if(W)$('d-dist').textContent=big(W.dist);const w=$('d-where');if(w)w.textContent=P.on&&W?P.s.a:where;spin();
}
{let h;const b=$('pk-open');b.onpointerdown=()=>{b.classList.add('hold');h=setTimeout(()=>{$('pocket').hidden=true;b.classList.remove('hold')},800)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{clearTimeout(h);b.classList.remove('hold')}}
$('b-me').onclick=()=>{if(pos){follow=true;center(pos,16)}else frameTour()};

// ---------- Story sheet ----------
let shown=null;
function openStory(s,auto){
  shown=s;const e=$('story'),dp=tour.id==='date'&&tour.s.includes(s.id)?PROMPTS[tour.s.indexOf(s.id)]:null,got=st.heard[s.id];
  e.innerHTML=`<div class="hero">${art(s.id,s.th)}<button class="round x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="body"><p class="soft">${esc(s.th)}</p><h2>${esc(s.n)}</h2><p class="soft">${esc(s.a)}</p>
  <p id="words">${split(s.t).map(x=>`<span>${esc(x)}</span>`).join('')}</p>${dp?`<div class="ask"><p class="soft sm">Ask each other</p><h3 style="font-size:23px;margin-top:4px">${dp}</h3></div>`:''}
  ${s.wiki?'':`<p class="soft sm">${got?'Fog lifted here on '+new Date(got).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})+'.':'You can listen from anywhere. Walk here to lift the fog and earn the stamp.'}</p>`}
  <div class="row" style="margin:16px 0"><button class="btn small" id="s-share">Send a postcard</button><a class="btn small" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.c}&travelmode=walking">Google Maps</a><a class="btn small" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=${s.c}&dirflg=w">Apple Maps</a></div>
  <p class="soft sm">Sources: ${s.s.map(([a,u])=>`<a target="_blank" rel="noopener" href="${esc(u)}">${esc(a)}</a>`).join(', ')}</p></div>
  <div class="ctl"><button class="side" id="s-back" aria-label="Back one sentence"><svg class="ic" viewBox="0 0 24 24"><path d="M11 6l-7 6 7 6zM20 6l-7 6 7 6z"/></svg></button><button class="big" id="s-play"></button><button class="side" id="s-fwd" aria-label="Forward one sentence"><svg class="ic" viewBox="0 0 24 24"><path d="M13 6l7 6-7 6zM4 6l7 6-7 6z"/></svg></button></div>`;
  e.hidden=false;e.scrollTop=0;qs('.x',e).onclick=()=>{e.hidden=true;shown=null;player()};$('s-play').onclick=()=>toggle(s);$('s-back').onclick=()=>jump(-1);$('s-fwd').onclick=()=>jump(1);$('s-share').onclick=()=>postcard(s);player();
}

// ---------- Stories page ----------
function tales(){
  $('v-tales').innerHTML=`<h1>Stories</h1><div class="rail">${T.map(t=>`<button class="poster" data-t="${t.id}">${art(...TOURART[t.id])}<div><b>${esc(t.n)}</b><span>${esc(t.d)}</span><span>${t.s?`${t.s.length} stories, about ${fmt(tourLen(t))}. ${t.s.filter(i=>st.heard[i]).length} heard`:'Every story, plus Wikipedia'}</span></div></button>`).join('')}</div>
  <h2>All ${S.length} stories</h2><div class="chips">${['All',...THEMES].map(t=>`<button data-f="${esc(t)}" aria-pressed="${t===filter}">${esc(t)}</button>`).join('')}</div><div class="tiles">${S.filter(s=>filter==='All'||s.th===filter).map(s=>`<button class="tile" data-s="${s.id}"><div class="pic">${art(s.id,s.th,{fog:st.heard[s.id]?0:.35})}</div><b>${esc(s.n)}</b><span>${esc(s.a)}</span></button>`).join('')}</div>`;
}
$('v-tales').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)openStory(by[b.dataset.s]);else if(b.dataset.f){filter=b.dataset.f;const y=$('v-tales').scrollTop;tales();$('v-tales').scrollTop=y}else if(b.dataset.t){if(W)return toast('Finish the walk you are on first.');tour=T.find(t=>t.id===b.dataset.t);go('walk');frameTour()}};

// ---------- Passport ----------
const totals=()=>({d:st.walks.reduce((a,w)=>a+w.dist,0),n:Object.keys(st.heard).filter(i=>by[i]).length});
function weeks(){const wk=t=>{const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return Math.round(d/6048e5)},set=new Set(st.walks.map(w=>wk(w.t)));let c=wk(Date.now()),n=0;if(!set.has(c))c--;while(set.has(c--))n++;return n}
function badges(){const{d,n}=totals(),h=id=>!!st.heard[id],g=a=>a.filter(h).length,th=t=>S.filter(s=>s.th===t).map(s=>s.id),B=(n,d,a,b)=>({n,d,a:Math.min(a,b),b}),best=T.filter(t=>t.s).sort((x,y)=>g(y.s)/y.s.length-g(x.s)/x.s.length)[0];
  return[B('First blast','Hear a story where it happened',n,1),B('Whole walk','Finish every stop on one walk',g(best.s),best.s.length),B('Night watch','Lift the fog somewhere after 9 pm',Object.values(st.heard).some(t=>new Date(t).getHours()>=21||new Date(t).getHours()<4)?1:0,1),B('Gumshoe','Hear every crime story',g(th('Crime')),th('Crime').length),B('Extra innings','Hear every sports story',g(th('Sports')),th('Sports').length),B('Golden Gate marathon','Walk 26.2 miles in all',Math.floor(d/1609.34*10)/10,26.2),B('Karl who?','Clear all the fog',n,S.length)]}
const mini=t=>{if(t.length<2)return'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="5" fill="#ffe3b0"/></svg>';const p=route(t,64,64,12);return`<svg viewBox="0 0 64 64"><path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#ffe3b0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
function route(t,w,h,pad){const m=t.map(merc),xs=m.map(p=>p[0]),ys=m.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),k=Math.min((w-2*pad)/Math.max(x1-x0,1e-7),(h-2*pad)/Math.max(y1-y0,1e-7));return m.map(p=>[w/2+(p[0]-(x0+x1)/2)*k,h/2+(p[1]-(y0+y1)/2)*k])}
function pass(){
  const{d,n}=totals();
  $('v-pass').innerHTML=`<h1>Passport</h1><div class="city"><canvas id="cityc"></canvas><div><div class="num">${Math.round(n/S.length*100)}%</div>of the city out of the fog</div></div>
  <div class="quad"><div><div class="num">${(d/(st.set.mi?1609.34:1000)).toFixed(1)}</div><span>${unit()}</span></div><div><div class="num">${st.walks.length}</div><span>walks</span></div><div><div class="num">${n}/${S.length}</div><span>stories</span></div><div><div class="num">${weeks()}</div><span>week streak</span></div></div>
  <h2>Stamps</h2><div class="stamps">${S.map((s,i)=>`<button class="stamp ${st.heard[s.id]?'got':''}" style="--r:${(i*37%17)-8}deg" data-s="${s.id}"><div class="pic">${art(s.id,s.th,{fog:st.heard[s.id]?0:1})}</div>${esc(s.n)}</button>`).join('')}</div>
  <h2>Badges</h2><div>${badges().map(b=>`<div class="badge ${b.a>=b.b?'got':''}"><div class="grow"><b>${b.n}</b><div class="sm soft">${b.d}</div><div class="bar"><i style="width:${b.a/b.b*100}%"></i></div></div><div class="n">${b.a>=b.b?'Done':b.a+'/'+b.b}</div></div>`).join('')}</div>
  <h2>Your walks</h2><div>${st.walks.map((w,i)=>`<button class="log" data-w="${i}">${mini(w.track)}<span class="grow"><b>${esc(T.find(t=>t.id===w.tour)?.n||'Walk')}</b><br><span class="soft sm">${new Date(w.t).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}, ${clock(w.dur)}, ${w.heard.length} ${w.heard.length===1?'story':'stories'}</span></span><b>${fmt(w.dist)}</b></button>`).join('')||'<p class="soft">Your first walk will show up here with its route, distance and stories.</p>'}</div>`;
  const[x,w,h]=fit($('cityc')),a=merc([37.8125,-122.522]),b=merc([37.7,-122.35]),k=Math.max(w/(b[0]-a[0]),h/(b[1]-a[1]))*.98,Q=c=>{const m=merc(c);return[(m[0]-a[0])*k,(m[1]-a[1])*k+h*.03]};sketch(x,w,h,Q,false);
  const o=document.createElement('canvas');o.width=w;o.height=h;veil(o.getContext('2d'),w,h,Q,40075016*Math.cos(37.78*RAD)/k,.42);x.drawImage(o,0,0,w,h);for(const s of S){const p=Q(s.c);x.beginPath();x.arc(...p,st.heard[s.id]?5:3,0,7);x.fillStyle=st.heard[s.id]?'#cf3f27':'#ffffffd0';x.fill()}
}
$('v-pass').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)openStory(by[b.dataset.s]);else if(b.dataset.w)recap(st.walks[b.dataset.w],false,+b.dataset.w)};

// ---------- Posters to share ----------
const img=svg=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
function wrap(x,t,w){const o=[];let l='';for(const k of t.split(' ')){if(x.measureText(l+' '+k).width>w&&l){o.push(l);l=k}else l=l?l+' '+k:k}return[...o,l]}
async function poster({pic,th,title,lines,track}){
  await Promise.all([document.fonts.load('100px Anton'),document.fonts.load('500 40px "DM Sans"')]).catch(()=>{});
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),i=await img(art(pic,th,{size:1350}).replace('preserveAspectRatio="xMidYMid slice"','preserveAspectRatio="xMidYMid meet"'));
  x.drawImage(i,-135,-150,1350,1350);x.fillStyle=PAL[th].h2;x.fillRect(0,1150,1080,200);
  if(track?.length>1){x.fillStyle=PAL[th].ink+'99';x.fillRect(0,0,1080,1350);const p=route(track,1080,820,130);x.lineJoin=x.lineCap='round';for(const[w,f]of[[26,'#ffffff30'],[12,'#ffe3b0']]){x.beginPath();p.forEach((q,n)=>n?x.lineTo(q[0],q[1]+60):x.moveTo(q[0],q[1]+60));x.lineWidth=w;x.strokeStyle=f;x.stroke()}for(const[q,f]of[[p[0],'#fff'],[p.at(-1),'#cf3f27']]){x.beginPath();x.arc(q[0],q[1]+60,20,0,7);x.fillStyle=f;x.fill()}}
  const g=x.createLinearGradient(0,700,0,1350);g.addColorStop(0,PAL[th].ink+'00');g.addColorStop(.55,PAL[th].ink+'ee');x.fillStyle=g;x.fillRect(0,700,1080,650);
  x.fillStyle='#fff';let z=132;x.font=z+'px Anton';let L=wrap(x,title,940);while(L.length>2&&z>70){z-=8;x.font=z+'px Anton';L=wrap(x,title,940)}let y=1190-(L.length-1)*z*1.1-(lines.length-1)*56;for(const l of L){x.fillText(l,70,y);y+=z*1.1}y-=z*1.1-64;x.font='500 42px "DM Sans"';for(const l of lines){x.fillText(l,70,y);y+=56}
  x.font='44px Anton';x.textAlign='right';x.fillText('Foghorn SF',1010,1300);return new Promise(r=>c.toBlob(r,'image/png'));
}
async function send(blob,name,text){const f=new File([blob],name,{type:blob.type});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],...(text?{text}:{})});return true}}catch(e){if(e.name==='AbortError')return true}
  if(EMBED)return false;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);return true}
async function shareView(title,blob,name,text,extra=''){
  const u=await new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(blob)});
  panel(title,`<img id="shot" alt="${esc(text)}" src="${u}"><div class="row"><button class="btn hot grow" id="p-send">Share</button>${extra}</div><p class="soft sm" style="margin-top:14px;text-align:center">Or press and hold the picture to save it.</p>`);
  $('p-send').onclick=async()=>{if(!await send(blob,name,text))toast('Sharing opens from the installed app. Press and hold the picture for now.')};
}
async function postcard(s){try{shareView('Postcard',await poster({pic:s.id,th:s.th,title:s.n,lines:[s.a]}),'foghorn-postcard.png',s.n+', '+s.a)}catch{toast('That postcard did not come out. Try once more.')}}
async function recap(w,sim,ix){
  const t=T.find(t=>t.id===w.tour),n=w.heard.length,a=w.heard.map(i=>by[i]).find(Boolean),b=await poster({pic:a?a.id:'bridge',th:a?a.th:'Film & TV',title:big(w.dist)+' '+unit(),lines:[(t?.n||'A walk')+', San Francisco',`${n} ${n===1?'story':'stories'} in ${clock(w.dur)}`],track:w.track});
  await shareView(sim?'Practice walk':'Your walk',b,'foghorn-walk.png',`I walked ${big(w.dist)} ${unit()} of San Francisco with Foghorn.`,sim?'':'<button class="btn" id="p-gpx">Send to Strava</button>');
  $('panel').querySelector('.body').insertAdjacentHTML('beforeend',(sim?'<p class="ask">Practice walks do not lift the fog or add to your distance. The real ones will.</p>':'<p class="soft sm" id="gpxh" style="text-align:center">Strava takes this as a GPX file: save it, then upload it at strava.com/upload/select.</p>')+(w.heard.length?`<h2 style="font-size:27px;margin-top:26px">Heard on the way</h2>${w.heard.map(i=>by[i]?.n||st.wiki[i]?.n||'A story from Wikipedia').map(x=>`<p class="badge">${esc(x)}</p>`).join('')}`:'')+(ix!=null?'<button class="btn small" id="p-del" style="margin-top:22px">Delete this walk</button>':''));
  if($('p-gpx'))$('p-gpx').onclick=()=>send(new Blob([`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Foghorn SF" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(t?.n||'Walk')} with Foghorn</name><type>walking</type><trkseg>${w.track.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}"><time>${new Date(p[2]).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`],{type:'application/gpx+xml'}),'foghorn-walk.gpx');
  if($('p-del')){let sure=false;$('p-del').onclick=()=>{if(!sure){sure=true;$('p-del').textContent='Tap again to delete for good';return}st.walks.splice(ix,1);save();$('panel').hidden=true;pass()}}
}

// ---------- Settings ----------
function panel(title,html){const e=$('panel');e.setAttribute('aria-label',title);e.innerHTML=`<div class="body"><div class="top"><h2>${esc(title)}</h2><button class="round x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${html}</div>`;e.hidden=false;e.scrollTop=0;qs('.x',e).onclick=()=>{e.hidden=true;if(view==='pass')pass()}}
let ver={v:'',notes:''},installer=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e});
const installed=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
$('b-set').onclick=()=>{
  const o=(v,l,c)=>`<option value="${esc(v)}" ${String(v)===String(c)?'selected':''}>${esc(l)}</option>`,x=st.set,sel=(k,l,a)=>`<label class="set">${l}<select data-k="${k}">${a.map(([v,t])=>o(v,t,x[k])).join('')}</select></label>`,sw=(k,l)=>`<label class="set">${l}<input class="sw" type="checkbox" role="switch" data-k="${k}" ${x[k]?'checked':''}></label>`;
  panel('Settings',(installed()||EMBED?'':`<div class="ask"><b>Put Foghorn on your home screen</b><p class="soft">${installer?'One tap and it is a real app.':/iphone|ipad/i.test(navigator.userAgent)?'In Safari, tap Share, then Add to Home Screen.':'Open your browser menu and choose Install app or Add to Home screen.'}</p>${installer?'<button class="btn small hot" id="p-inst" style="margin-top:12px">Install</button>':''}</div>`)+
  sel('pace','I am usually',[[45,'Walking'],[70,'Running'],[110,'Biking'],[170,'Driving']])+sel('voice','Voice',[['','Best on this phone'],...voices().map(v=>[v.voiceURI,v.name])])+sel('rate','Speaking speed',[[.85,'Slower'],[1,'Normal'],[1.15,'Brisk'],[1.3,'Fast']])+sel('look','Look',[['auto','Follow the sky'],['light','Always day'],['dark','Always night']])+sw('mi','Miles')+sw('horn','Sound the foghorn')+sw('wiki','Fill quiet blocks from Wikipedia')+
  `<div class="set"><span>Your progress lives only on this phone</span></div><div class="row" style="margin:16px 0"><button class="btn small" id="p-exp">Save a backup</button><label class="btn small">Restore<input type="file" id="p-imp" accept="application/json,.json" hidden></label></div><p class="soft sm">Keep the screen on while you walk; Pocket mode stops stray taps. If you lock the phone, stories pause.</p><p class="soft sm" style="margin-top:10px">${ver.v?'Version '+esc(ver.v)+'. ':''}Map data © OpenStreetMap contributors, © OpenMapTiles, tiles by OpenFreeMap. Type: Anton and DM Sans.</p>`);
  $('panel').onchange=e=>{const k=e.target.dataset.k;if(k){st.set[k]=e.target.type==='checkbox'?e.target.checked:['pace','rate'].includes(k)?+e.target.value:e.target.value;save();dkey='';if(k==='look'){look();if(M)M.setStyle(mapStyle())}if(k==='voice'||k==='rate'){hush();utter('This is how I sound.',P.tok)}dock();draw()}else if(e.target.id==='p-imp')e.target.files[0]?.text().then(t=>{const j=JSON.parse(t);if(!j.heard||!Array.isArray(j.walks))throw 0;st={...structuredClone(DEF),...j,set:{...DEF.set,...j.set}};delete st.live;save();dkey='';look();dock();draw();toast('Progress restored.')}).catch(()=>toast('That file is not a Foghorn backup.'))};
  $('p-exp').onclick=async()=>{if(!await send(new Blob([JSON.stringify(st)],{type:'application/json'}),'foghorn-backup.json'))toast('Backups work from the installed app.')};
  if($('p-inst'))$('p-inst').onclick=()=>{installer.prompt();installer=null;$('panel').hidden=true};
};

// ---------- Shell ----------
let tt;function toast(m,label,f){const t=$('toast');t.innerHTML=`<span>${esc(m)}</span>${label?`<button>${esc(label)}</button>`:''}`;t.hidden=false;clearTimeout(tt);if(label)qs('button',t).onclick=()=>{t.hidden=true;f()};tt=setTimeout(()=>{t.hidden=true},label?12000:4200)}
function go(v){view=v;for(const k of['walk','tales','pass'])$('v-'+k).classList.toggle('on',k===v);document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(v==='tales')tales();if(v==='pass')pass();player()}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)};
$('mini').onclick=()=>P.s&&openStory(P.s);
addEventListener('keydown',e=>{if(e.key==='Escape'){for(const i of['panel','story'])if(!$(i).hidden){qs('.x',$(i)).click();break}}});
addEventListener('resize',draw);addEventListener('online',liveMap);
async function checkUpdate(){if(EMBED)return;try{const j=await(await fetch('version.json',{cache:'no-store'})).json();if(!ver.v){ver=j;if(st.seen&&st.seen!==j.v)toast('Updated. '+j.notes);st.seen=j.v;save()}else if(j.v!==ver.v)toast('A new Foghorn is ready.','Update',()=>{if(W)return toast('Finish your walk, then update.');location.reload()})}catch{}}
if('serviceWorker'in navigator&&!EMBED)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
function intro(){const e=$('intro');e.innerHTML=art('bridge','Film & TV',{fog:.5})+`<div class="bank" style="top:30%"></div><div class="bank" style="top:46%;animation-duration:19s;animation-direction:alternate-reverse"></div><section><h1>Foghorn</h1><p>San Francisco is under fog. Walk it, and every place you reach tells you its story.</p><button class="btn hot" id="i-go">Lift the fog</button><button class="btn" id="i-sim">See how it works</button></section>`;e.hidden=false;const out=()=>{e.hidden=true;st.intro=true;save()};$('i-go').onclick=()=>{wake();out();frameTour()};$('i-sim').onclick=()=>{out();begin(true)}}
if(st.live){if(st.live.dist>30||st.live.heard.length){st.walks.unshift(st.live);toast('Your last walk was cut short, so I saved it.')}delete st.live;save()}
look();setInterval(()=>{const p=pal;look();if(p!==pal){if(M)M.setStyle(mapStyle());draw()}},6e4);
frameTour();dock();draw();liveMap();checkUpdate();document.fonts?.ready.then(draw);if(!st.intro)intro();
try{speechSynthesis.getVoices()}catch{}
