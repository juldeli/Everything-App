# Films of the build questions, one iPhone over a tray, frame by frame: WHICH=calories,subs,custom python3 tools/deck/question-films.py (needs a build in dist)
import sys,json,os,re
import pathlib; R=str(pathlib.Path(__file__).resolve().parents[2]); sys.path[:0]=[R+'/tests',R+'/tools/deck']
import askpics as A, feel as F, sheets as S
from slow_film import Slow
from playwright.sync_api import sync_playwright
OUT='/tmp/films'; os.makedirs(OUT,exist_ok=True); S.serve()
which=os.environ['WHICH'].split(','); 
with sync_playwright() as pw:
  for w in which:
    who=w
    f=Slow(pw,w,OUT)
    app=json.dumps({'t':'app','name':{'calories':'Calories','subs':'Subscriptions'}.get(who,''),'alt':{'calories':['Plate','My Food'],'subs':['My Bills','Paid For']}.get(who,[]),'kind':'tracker','like':'','sort':'tracker','model':who})
    q='?i=t-secret'
    A.Glass=lambda b:f   # its phone is this one
    p=A.xmas(None,qs=F.QS+A.FOUR,query=q) if who=='custom' else A.ours(None,app=app,qs=[],query=q)
    p.page.set_default_timeout(60000)
    p.page.add_style_tag(content=':root{--st:62px!important;--sb:34px!important}')
    A.begin(p,{'custom':'something for Christmas','calories':'something to eat better','subs':'what I pay for every month'}[who])
    p.page.locator('.aq-new .aq-pick').nth(3).wait_for(); p.page.wait_for_timeout(2500)
    f.on(p.page); f.wait(.6)
    T='.aq-new .aq-pick'; G='.aq-go.is-acc'
    if who=='calories': f.tap(T,1,1.2); f.tap(T,2,1.2); f.tap(G,0,1.4); f.tap(T,3,1.2); f.tap(G,0,1.4); f.tap(T,1,1.6)
    elif who=='subs': f.tap(T,3,1.2); f.tap(G,0,1.4); f.tap(T,0,1.1); f.tap(G,0,1.4); f.tap(T,4,1.2); f.tap(G,0,1.4)
    else:
      f.tap(T,3,1.6); f.tap(T,0,.5); f.tap(T,2,.5); f.tap(G,0,1.2); f.tap(T,1,.5); f.tap(G,0,1.2)
      p.page.evaluate("(t)=>{const f=__feeds.filter(f=>f.kind==='design').pop(); if(f){f.push(t);f.end()}}",F.design_of('xmas')); f.wait(2.6)
    f.save()
    os.system(f'python3 {R}/tools/deck/iphone-film.py {OUT}/{w}-2x.mp4 {OUT}/{w}-iphone.mp4')
os._exit(0)
