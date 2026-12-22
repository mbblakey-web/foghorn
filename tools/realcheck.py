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
    V=[[[37.7297,-122.4937],[37.7095,-122.4855]],[[37.7302,-122.4925],[37.7232,-122.5003],[37.7110,-122.4905],[37.7175,-122.4845]],[[37.7290,-122.4950],[37.7165,-122.4990],[37.7098,-122.4865],[37.7215,-122.4835]],[[37.7296,-122.4895],[37.7262,-122.5010],[37.7128,-122.4950],[37.7120,-122.4848],[37.7240,-122.4830]]]
    for v in V:step('merced',lambda:g.evaluate('v=>roads([...v,v[0]],"walk").then(r=>[(r.d/1609).toFixed(2),r.path.filter((_,i)=>i%25==0).map(c=>c.map(x=>+x.toFixed(4)))])',v))
    g.evaluate("st.set.look='light';look();M.setStyle(mapStyle());for(const d of[[0,0],[1,0],[0,1],[1,1],[2,0],[2,1],[-1,1]]){const [q,r]=hexOf(pos).split(',').map(Number);st.blocks[(q+d[0])+','+(r+d[1])]=1};hood(true);draw()");shot('6day',4000);g.click('#b-city');shot('7daycity',4000);g.click('nav [data-v=eat]');shot('8daystops',4000);g.click('nav [data-v=walk]');g.wait_for_timeout(1200);g.click('#d-idea');shot('9ideas',2500);g.click('#panel .x');g.evaluate('openStory(by.pfa)');shot('91story',800)
    print('ERR',json.dumps(sorted(set(er)))[:2500])
