"""kicks.py TIMES APP "button" ...: the same way through an app many times, and says when the page goes away. ENGINE, KIT as in right.py"""
import sys,os
n,app,ways=int(sys.argv[1]),sys.argv[2],sys.argv[3:]; sys.argv=['x','x']
import right as R
from playwright.sync_api import sync_playwright
bad=0
with sync_playwright() as pw:
    b=pw.webkit.launch() if R.ENGINE=='webkit' else pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/brk/chrome/chrome-linux64/chrome'),args=['--no-sandbox'])
    a=R.App(b,app)
    for i in range(n):
        try:
            a.load(a.base); why=[]; a.p.on('crash',lambda *_:why.append('crash')); a.p.on('close',lambda *_:why.append('close'))
            for w in ways: a.tap([x for x in a.find() if R.label(x).startswith(w)][0]); a.see()
            a.wait(5000); a.see()
            if why: raise Exception('page '+str(why))
        except Exception as e: bad+=1; print(i,str(e)[:160],why,a.errs[:2],flush=True)
print(f'{app} {ways}: {n} times, {bad} went wrong')
