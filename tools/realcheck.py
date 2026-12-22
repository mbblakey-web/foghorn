import json,time,urllib.request,urllib.parse,os
from playwright.sync_api import sync_playwright as PW
os.makedirs('shots',exist_ok=True)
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
    g.click('nav [data-v=walk]');g.wait_for_timeout(1500);g.evaluate("follow=false;M.jumpTo({center:[-122.4060,37.7965],zoom:15.4})");g.wait_for_timeout(2500)
    P="(()=>{for(const e of document.querySelectorAll('.pin:not(.dot)')){if(e.hidden)continue;const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;if(x>85&&x<350&&y>140&&y<470&&document.elementFromPoint(x,y)?.closest('.pin')===e)return[x,y,e.getAttribute('aria-label')]}})()"
    q=g.evaluate(P);print('PIN',q);o=st();drag((q[0],q[1]),(q[0]-70,q[1]+80));print('pin drag',o,st(),'story opened by drag:',g.evaluate("!$('story').hidden"))
    q=g.evaluate(P);g.touchscreen.tap(q[0],q[1]);g.wait_for_timeout(900);print('pin tap opens',q[2],'->',g.evaluate("$('story').hidden?'NOTHING':$('story').querySelector('h2').textContent"));g.screenshot(path='shots/pin.png');g.evaluate("$('story').hidden=true;shown=null")
    print('double tap',st(),g.evaluate("document.elementFromPoint(60,330)?.closest('[id]')?.id"));[g.touchscreen.tap(60,330) for _ in range(2)];g.wait_for_timeout(1500);print(st())
    g.evaluate("guide()");g.wait_for_timeout(5000);g.screenshot(path='shots/guide.png');g.evaluate("$('guide').done()");g.wait_for_timeout(600)
    print('TOPBAR',g.evaluate("[...'b-me b-set b-city'.split(' ')].map(i=>{const r=$(i).getBoundingClientRect(),e=document.elementFromPoint(r.x+20,r.y+20);return[i,Math.round(r.x),Math.round(r.y),e?.tagName,e?.closest('[id]')?.id]})"),g.evaluate("['story','panel','pick','talk','intro'].filter(i=>!$(i).hidden)"));g.screenshot(path='shots/after.png')
    try:g.click('#b-me',timeout=8000)
    except Exception as e:print('CLICK',str(e)[:1200].replace(chr(10),' / '))
    g.evaluate("$('b-me').click()");g.wait_for_timeout(2500);print('recentre',st())
    print('ERR',json.dumps(sorted(set(er)))[:1500])
