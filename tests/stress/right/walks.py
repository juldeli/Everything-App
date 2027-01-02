"""walks.py APP: one whole walk of right.py through an app, noting when a page crashes or is shut behind the test's back, with what the machine had left.
walks.py --kill: ends the engine's page process on purpose, to learn what words a page that died gives (WebKit on Linux)."""
import os,sys,subprocess,time
app=sys.argv[1]; sys.argv=['x','x']
import right as R
from playwright.sync_api import sync_playwright
def machine():
    f=subprocess.run("free -m | sed -n 2,3p; ps -eo rss,comm --sort=-rss | head -4; sudo dmesg 2>/dev/null | grep -iE 'out of memory|killed process|segfault|WebKit' | tail -4",shell=True,capture_output=True,text=True).stdout
    return ' ; '.join(f.split('\n'))
old=R.App.load
def load(s,*k,**w):
    s.mine=True; old(s,*k,**w); s.mine=False; p=s.p
    p.on('crash',lambda *_:print('EVENT page crashed',machine(),flush=True)); p.on('close',lambda *_:None if s.mine else print('EVENT page shut, not by the test',machine(),flush=True))
R.App.load=load
with sync_playwright() as pw:
    b=pw.webkit.launch() if R.ENGINE=='webkit' else pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/brk/chrome/chrome-linux64/chrome'),args=['--no-sandbox'])
    b.on('disconnected',lambda *_:print('EVENT the browser went away',machine(),flush=True))
    if app=='--kill':
        a=R.App(b,'pregnancy'); print('killing the page process'); subprocess.run(['pkill','-9','-f','WebKitWebProcess|WPEWebProcess'] if R.ENGINE=='webkit' else ['pkill','-9','-f','type=renderer'])
        for i in range(2):
            try: a.p.wait_for_timeout(500); a.p.evaluate('1'); print('still answers')
            except Exception as e: print('its words:',str(e).split('\n')[0])
        try: a.load(a.base); print('a new page opens')
        except Exception as e: print('no new page:',str(e).split('\n')[0])
    else:
        t=time.time(); rows,n,left,sec=R.walk(R.App(b,app)); bad={w:r['stopped'] for w,r in rows.items() if 'stopped' in r}
        print(f'WALK {app}: {n} controls, {len(rows)} rows, {left} left, {sec:.0f}s, stopped: {bad}',machine())
