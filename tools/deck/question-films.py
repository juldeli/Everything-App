# Films of the build questions, the new travelling preview (-3) beside today's (-1): WHICH=calories-3,subs-3,custom-3 python3 tools/deck/question-films.py (needs a build in dist)
import sys,json,os,re
import pathlib; R=str(pathlib.Path(__file__).resolve().parents[2]); sys.path[:0]=[R+'/tests',R+'/tools/deck']
import askpics as A, feel as F, sheets as S
from slow_film import Slow
from playwright.sync_api import sync_playwright
OUT='/tmp/films'; os.makedirs(OUT,exist_ok=True); S.serve()
which=os.environ['WHICH'].split(','); 
with sync_playwright() as pw:
  for w in which:
    who,v=w.split('-')
    f=Slow(pw,w,OUT)
    app=json.dumps({'t':'app','name':{'calories':'Calories','subs':'Subscriptions'}.get(who,''),'alt':{'calories':['Plate','My Food'],'subs':['My Bills','Paid For']}.get(who,[]),'kind':'tracker','like':'','sort':'tracker','model':who})
    q=f'?i=t-secret&qs={v}'
    A.Glass=lambda b:f   # its phone is this one
    p=A.xmas(None,qs=F.QS+A.FOUR,query=q) if who=='custom' else A.ours(None,app=app,qs=[],query=q)
    p.page.set_default_timeout(60000)
    p.page.add_style_tag(content=':root{--st:62px!important;--sb:34px!important}')
    A.begin(p,{'custom':'something for Christmas','calories':'something to eat better','subs':'what I pay for every month'}[who])
    p.page.locator('.aq-tile').nth(3).wait_for(); p.page.wait_for_timeout(2500)
    f.on(p.page); f.wait(.7)
    T='.aq-new .aq-tile'
    if who=='calories': f.tap(T,1,2.6); f.tap(T,4,2.2); f.tap(T,1,2.3); f.tap(T,1,1.0)
    elif who=='subs': f.tap(T,3,2.6); f.tap(T,0,1.3); f.tap(T,2,1.2); f.tap('.aq-go.is-acc',0,1.6); f.tap(T,4,2.2); f.tap(T,1,2.0)
    else: f.tap(T,3,2.2); f.tap(T,0,1.2); f.tap(T,2,1.2); f.tap('.aq-go.is-acc',0,1.6); f.tap(T,1,1.2); f.tap(T,2,1.2); f.tap('.aq-go.is-acc',0,1.6); f.tap(T,1,2.2); f.tap(T,2,2.0)
    f.save()
    os.system(f'python3 {R}/tools/deck/iphone-film.py {OUT}/{w}-2x.mp4 {OUT}/{w}-iphone.mp4')
os._exit(0)
