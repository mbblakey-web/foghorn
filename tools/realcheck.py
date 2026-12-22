import json,time
from playwright.sync_api import sync_playwright as PW
import os;os.makedirs('shots',exist_ok=True)
with PW() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);er=[]
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,geolocation={'latitude':37.7599,'longitude':-122.4215,'accuracy':9},permissions=['geolocation'],timezone_id='America/Los_Angeles',service_workers='block')
    c.set_default_timeout(20000);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None);g.on('requestfailed',lambda r:er.append('FAILED '+r.url[:140]))
    n=[0]
    def shot(name,w=1500):g.wait_for_timeout(w);g.screenshot(path=f'shots/{name}.png')
    def step(name,f):
        t=time.time()
        try:r=f()
        except Exception as e:r='EXC '+str(e)[:300]
        print(name,'%.1fs'%(time.time()-t),json.dumps(r,ensure_ascii=False)[:700] if not isinstance(r,str) else r[:700])
    g.goto('http://localhost:8000/');g.wait_for_timeout(1500);g.click('#i-go');g.wait_for_timeout(300);g.click('#i-n')
    step('map',lambda:(g.wait_for_function('!!M',timeout=30000),g.evaluate('[!!M,zoomNow(),$("credit").textContent]'))[1]);shot('1home',5000)
    step('home',lambda:g.evaluate('[locState,$("hood").innerText,!!POLY,FILMS.length,STOPS.length,sug?.idea?.k.n,sug?.idea?.p.n||sug?.n,sug?.streets]'))
    g.click('#b-city');shot('2city',5000);step('atlas',lambda:g.evaluate('[isAtlas(),zoomNow(),document.querySelectorAll(".lbl:not([hidden])").length]'))
    g.click('nav [data-v=eat]');shot('3stops',4000);g.click('nav [data-v=walk]');g.wait_for_timeout(1500)
    step('ideas',lambda:g.evaluate('forecast().then(H=>{const n=sfNow();return[H.length,ideas(H,n,180,4).map(i=>i.k.n+": "+i.p.n+" / "+(i.e?.n||"")),moments(H,n).slice(0,8).map(m=>m.h.day+" "+m.h.hr+" "+m.k.id)]})'))
    for m in('walk','run','bike','drive'):step('route '+m,lambda:g.evaluate('roads([[37.7599,-122.4215],[37.7955,-122.3937]],"%s").then(r=>[Math.round(r.d),Math.round(r.secs/60),r.steps.length,r.steps.slice(0,4).map(s=>s.t),r.steps.at(-1).t])'%m))
    step('transit',lambda:g.evaluate('ride([37.7599,-122.4215],[37.7955,-122.3937],"Ferry Building").then(r=>[Math.round(r.secs/60),r.path.length,r.steps.map(s=>s.t+(s.sub?" ("+s.sub+")":""))])'))
    step('search',lambda:g.evaluate('findPlaces("rainbow grocery").then(l=>l.slice(0,3))'));step('address',lambda:g.evaluate('findPlaces("3200 24th street").then(l=>l.slice(0,3))'))
    step('street',lambda:g.evaluate('streetAt(pos)'));step('around',lambda:g.evaluate('around().then(a=>[a.where,a.weather,a.cards.length,a.cards[0]])'))
    step('trails',lambda:g.evaluate('Promise.all(TRAILS.slice(0,14).map(async(t,i)=>{await new Promise(r=>setTimeout(r,i*1200));try{const r=await roads([...t.w,...(t.loop?[t.w[0]]:[])],"walk");return t.n+": "+(r.d/1609).toFixed(1)+" mi"}catch(e){return t.n+": "+e}}))'))
    step('plan',lambda:(g.evaluate('Object.assign(ask,{mins:45,loop:true,stop:"coffee",cats:[],start:null,end:null}),makeWalk().then(p=>[p.n,p.mins,p.dist,p.stops.map(s=>s.n),p.steps.length])')));shot('4plan',800)
    step('nav',lambda:(g.click('#p-go'),g.wait_for_timeout(3500),g.inner_text('#turn').replace('\n',' | '))[2]);shot('5nav',2500)
    step('live endpoint',lambda:g.evaluate('(st.set.key="AIzaBADKEYBADKEYBADKEYBADKEYBADKEYBADKEY",checkKey().then(r=>{st.set.key="";return[r,L.why]}))'));step('live socket',lambda:g.evaluate('(st.set.key="AIzaBADKEYBADKEYBADKEYBADKEYBADKEYBADKEY",dial("gemini-live-1",2,"hi").then(()=>"open").catch(e=>String(e)))'))
    print('ERR',json.dumps(sorted(set(er)))[:2500])
