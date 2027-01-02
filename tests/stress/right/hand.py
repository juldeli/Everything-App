import sys,os; os.environ['KIT']='/tmp/brk/new/kit/out'; sys.argv=['x','x']
import right as R
from playwright.sync_api import sync_playwright
def t(a,w): 
    m=[x for x in a.find() if w in R.label(x)]; 
    if not m: print('not there:',w,[R.label(x) for x in a.find()][:40]); return
    a.tap(m[0])
V="()=>[...document.querySelectorAll('input')].filter(e=>e.offsetParent).map(e=>e.value)"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/brk/chrome/chrome-linux64/chrome',args=['--no-sandbox'])
    a=R.App(b,'chores'); a.load(a.base); t(a,'Settings'); t(a,'Every Saturday'); print('chores before',a.p.evaluate(V)); t(a,'£10.00'); print('after £10.00',a.p.evaluate(V)); t(a,'£1.00'); print('after £1.00',a.p.evaluate(V))
    a=R.App(b,'todo'); a.load(a.base); t(a,'Inbox'); t(a,'Read the book'); print('todo',[R.label(x) for x in a.find()]); a.p.screenshot(path='/tmp/brk/todo.png')
