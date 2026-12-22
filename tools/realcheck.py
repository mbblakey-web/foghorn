import json,time,urllib.request,urllib.parse,os
from playwright.sync_api import sync_playwright as PW
os.makedirs('shots',exist_ok=True)
for q in ['164 South Park Street','Pier 38','600 3rd Street','1449 Montgomery Street','1010 Cole Street','3180 18th Street','99 Grove Street','Moscone West','540 Washington Street','2140 Taylor Street','945 Bryant Street','513 Parnassus Avenue','891 Post Street','29 Russell Street','1450 Noriega Street']:
    try:
        u='https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+urllib.parse.quote(q+', San Francisco, CA')
        r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'foghorn-sf check'}),timeout=20));print('GEO',q,r and [r[0]['lat'][:9],r[0]['lon'][:11],r[0]['display_name'][:70]])
    except Exception as e:print('GEO',q,'ERR',e)
    time.sleep(1.2)
with PW() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,geolocation={'latitude':37.7599,'longitude':-122.4215,'accuracy':9},permissions=['geolocation'],timezone_id='America/Los_Angeles',service_workers='block')
    c.set_default_timeout(20000);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:300]));cd=c.new_cdp_session(g)
    g.add_init_script("localStorage.setItem('foghorn2',localStorage.getItem('foghorn2')||'')")
    st=lambda:g.evaluate('[+M.getZoom().toFixed(2),+M.getCenter().lat.toFixed(5),+M.getCenter().lng.toFixed(5),follow]')
    def touch(t,pts):cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    def drag(a,z,n=14):
        touch('touchStart',[a])
        for i in range(1,n+1):touch('touchMove',[(a[0]+(z[0]-a[0])*i/n,a[1]+(z[1]-a[1])*i/n)]);g.wait_for_timeout(16)
        touch('touchEnd',[]);g.wait_for_timeout(1500)
    def pinch(cx,cy,r0,r1,n=16):
        f=lambda r:[(cx-r,cy),(cx+r,cy)]
        touch('touchStart',f(r0))
        for i in range(1,n+1):touch('touchMove',f(r0+(r1-r0)*i/n));g.wait_for_timeout(16)
        touch('touchEnd',[]);g.wait_for_timeout(1500)
    def tri(name,x,y):
        g.wait_for_timeout(1500);o=[st()];drag((x,y),(x-110,y+90));o.append(st());pinch(x,y,30,110);o.append(st());pinch(x,y,110,30);o.append(st());print(name,'start/drag/open/close',json.dumps(o));g.screenshot(path=f'shots/{name}.png')
    g.goto('http://localhost:8000/');g.wait_for_timeout(1500)
    g.evaluate("$('intro').hidden=true;st.intro=2;st.guide=1;save();startFollow()")
    g.wait_for_function('!!M',timeout=40000);g.wait_for_timeout(4000)
    print('TOP',g.evaluate("[[195,200],[195,300],[120,380],[300,420]].map(p=>{const e=document.elementFromPoint(...p);return (e.id||e.className||e.tagName)+''})"))
    tri('home',195,270);g.click('#b-city');tri('city',195,330)
    g.evaluate("$('b-city').getAttribute('aria-pressed')");g.click('nav [data-v=eat]');tri('stops',195,300)
    g.click('nav [data-v=walk]');g.wait_for_timeout(1500);g.click('#b-me');g.wait_for_timeout(2500);print('recentre',st())
    print('ERR',json.dumps(sorted(set(er)))[:1500])
