"""seq.py KITFOLDER APP "button" ... : taps a way through and shows what was saved and what is on after each; RELOAD opens the app again with what is saved"""
import sys,os; os.environ['KIT']=sys.argv[1]; app=sys.argv[2]; ways=sys.argv[3:]; sys.argv=['x','x']
import right as R
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/brk/chrome/chrome-linux64/chrome',args=['--no-sandbox']); a=R.App(b,app); a.load(a.base); k=a.kept()
    for w in ways:
        if w=='RELOAD': a.load(a.kept()); print('opened again',a.see()['on']); continue
        if w=='FILL': a.fill(); print('filled',R.diff(k,a.kept())[:3]); k=a.kept(); continue
        m=[x for x in a.find() if w.lower() in R.label(x).lower()]
        if not m: print(w,'NOT THERE',[R.label(x) for x in a.find()][:60]); continue
        a.tap(m[0]); n=a.kept(); s=a.see(); print(R.label(m[0]),'|',[x[:120] for x in R.diff(k,n)][:4],'| on',s['on'][:8],'|',s['toast'],'|',a.errs[:1]); k=n
