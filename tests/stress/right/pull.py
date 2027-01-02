import sys,os; os.environ['KIT']='/tmp/brk/new/kit/out'; sys.argv=['x','x']
import right as R
from playwright.sync_api import sync_playwright
T="()=>[...document.querySelectorAll('#tonight .row > div')].map(e=>e.innerText.replace(/\\n/g,' '))"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/brk/chrome/chrome-linux64/chrome',args=['--no-sandbox'])
    a=R.App(b,'sleep'); a.load(a.base); p=a.p; c=p.context.new_cdp_session(p); W=lambda: a.kept()
    def pull(dx,dy=0,n=10,end='touchEnd'):
        h=p.locator('[data-wakeup]'); h.scroll_into_view_if_needed(); bb=h.bounding_box(); x,y=bb['x']+22,bb['y']+22
        c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        for i in range(1,n+1): c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':max(1,min(400,x+dx*i/n)),'y':y+dy*i/n}]}); a.wait(16)
        c.send('Input.dispatchTouchEvent',{'type':end,'touchPoints':[]}); a.wait(300)
    st=lambda: (a.p.evaluate(T),W()['sleep:v1']['set']['wake'] if isinstance(W().get('sleep:v1'),dict) else '?')
    def undo():
        u=[x for x in a.find() if R.label(x)=='Undo']; print('   undos on screen',len(u), a.see()['toast']); a.tap(u[-1]) if u else None; a.wait(600); print('   after undo',st())
    import time
    for n,rest in ((5,0),(6,0),(7,0),(8,0),(8,2),(8,'twice'),(12,0),(0,0)):
        a=R.App(b,'sleep'); a.load(a.base); p=a.p; c=p.context.new_cdp_session(p)
        p.evaluate("()=>{window.LOG=[];for(const t of ['touchstart','touchend','touchcancel','pointercancel','click'])addEventListener(t,e=>LOG.push(t+(e.defaultPrevented?'!':'')),false)}")
        for i in range(n): pull(-60 if i%2 else 60)
        if n==0: [ (p.touchscreen.tap(20,20),a.wait(300)) for _ in range(8)]; pull(60)
        if rest==2: time.sleep(2)
        a.wait(400); p.evaluate("()=>{LOG.length=0}"); was=st()[1]; h=p.locator('.ui-toast button').bounding_box(); 
        for _ in range(2 if rest=='twice' else 1): p.touchscreen.tap(h['x']+h['width']/2,h['y']+h['height']/2); a.wait(900)
        print(n,rest,was,'->',st()[1],p.evaluate('()=>LOG'),a.errs)
