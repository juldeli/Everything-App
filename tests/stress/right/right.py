"""right.py: does each button do the right thing? Every control of a ready-made app is tapped with a finger, as deep as it goes, on a stopped clock, and
what it changed is written down: what was saved, what is shown, what Undo gives back, what a second tap does, and what is there after opening again.

  python3 right.py learn APP ...     writes the list for each app (list/APP.json, and APP.txt to read through)
  python3 right.py check APP ...     does it all again and says what is different from the list
KIT: the folder with the built apps.  ENGINE=webkit for Safari's engine.  SECS, MOST: limits for each app."""
import sums
import os,sys,re,json,time,pathlib,collections,datetime,traceback
from playwright.sync_api import sync_playwright
H=pathlib.Path(__file__).resolve().parent; KIT=pathlib.Path(os.environ.get('KIT','/tmp/brk/new/kit/out')); LIST=pathlib.Path(os.environ.get('LIST',H/'list')); ENGINE=os.environ.get('ENGINE','chromium'); SECS=float(os.environ.get('SECS','900')); MOST=int(os.environ.get('MOST','420')); DEEP=int(os.environ.get('DEEP','6'))
NOW=datetime.datetime(2026,12,16,9,41,tzinfo=datetime.timezone.utc); T0=int(NOW.timestamp()*1000)
INIT="""(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.getAttribute('href').startsWith('#')){e.preventDefault();window.__calls=(window.__calls||0)+1;__did.push('link '+a.getAttribute('href').slice(0,60))}},true);
window.__did=[];navigator.vibrate=()=>true;window.__kept=%s;const c=(n,r)=>async(...x)=>{__did.push(n);return r};
window.host={units:'uk',money:'£',sos:'',get:k=>Promise.resolve(k in __kept?JSON.parse(JSON.stringify(__kept[k])):null),set:(k,v)=>{const t=JSON.stringify(v===undefined?null:v);__kept[k]=JSON.parse(t);return Promise.resolve(true)},web:c('web',{ok:false,why:'network'}),ai:c('ai',{ok:false,why:'network'}),food:c('food',{ok:false,why:'network'}),photo:c('photo',null),importRows:c('import',null),adult:async()=>true};
try{Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{__did.push('copied '+String(t).length)}}})}catch(e){}})()"""
FIND=(H/'find.js').read_text()
SEE="""()=>{const v=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!e.closest('[inert],[hidden]');const on=e=>{const r=e.getBoundingClientRect();return r.width>40&&r.height>40&&r.top<innerHeight-10&&r.bottom>0&&r.left<innerWidth-10&&r.right>10};
const tst=[...document.querySelectorAll('.ui-toast')].filter(v).map(e=>e.innerText.replace(/\\s+/g,' ').trim()).join(' / ');
const sq='.ui-sheet,.ui-menu,.ui-alert,[role=dialog]';const atop=[.5,.72,.9].map(f=>{const t=document.elementFromPoint(innerWidth/2,innerHeight*f);return t&&t.closest(sq)}).find(e=>e&&v(e));const sh=atop||[...document.querySelectorAll(sq)].filter(e=>v(e)&&on(e)).pop();const sc=[...document.querySelectorAll('.ui-screen')].filter(e=>v(e)&&on(e)).pop();const box=sh||sc||document.body;
const h=box.querySelector('h1,h2,.ui-nav-title');const inp=[...box.querySelectorAll('input,textarea,select')].filter(e=>v(e)&&!e.disabled&&!e.readOnly&&!['hidden','checkbox','radio','file','range','color'].includes(e.type)).map(e=>{window.__i=(window.__i||0)+1;e.setAttribute('data-r',__i);return{i:__i,tag:e.tagName,type:e.type,mode:e.inputMode,val:e.value}});
let lk=7;for(const e of document.body.querySelectorAll('*')){if(!v(e)||e.closest('.ui-toast'))continue;const c=(e.getAttribute('class')||'')+(e.getAttribute('aria-pressed')||e.getAttribute('aria-checked')||e.getAttribute('aria-selected')||'')+(e.disabled?'x':'');for(let i=0;i<c.length;i++)lk=(lk*31+c.charCodeAt(i))|0;lk=(lk*33+1)|0}
const page=[...document.body.children].filter(e=>!e.classList.contains('ui-toast')&&v(e)).map(e=>e.innerText||'').join(' ').replace(/\\s+/g,' ').trim();
const top=Math.max(0,...[...box.querySelectorAll('*'),box].filter(e=>e.scrollTop>0&&v(e)).map(e=>Math.round(e.scrollTop)));
return{top,look:lk,page,where:((h&&h.innerText||box.getAttribute('aria-label')||'').replace(/\\s+/g,' ').trim()).slice(0,40),sheet:!!sh,toast:tst,text:(box.innerText||'').replace(/\\s+/g,' ').trim(),did:__did.splice(0),vals:[...box.querySelectorAll('input,textarea')].filter(v).map(e=>e.type=='checkbox'?e.checked:e.value),inp,on:[...box.querySelectorAll('.on,[aria-pressed=true],[aria-checked=true],[aria-selected=true]')].filter(v).map(e=>(e.getAttribute('aria-label')||e.innerText||e.className+'').replace(/\\s+/g,' ').trim().slice(0,30))}}"""
ID=re.compile(r'(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{6,11}')
def say(v):
    """A value as it is written in the list: times as minutes from now, ids as #."""
    if isinstance(v,bool) or v is None: return json.dumps(v)
    if isinstance(v,(int,float)):
        if abs(v-T0)<4e11 and v>1e12: return f'now{round((v-T0)/60000):+d}m'
        return f'{v:.6g}'
    if isinstance(v,str): return json.dumps(ID.sub('#',v[:60]),ensure_ascii=False)
    if isinstance(v,list): return '['+', '.join(say(x) for x in v[:6])+(f', …{len(v)}' if len(v)>6 else '')+']'
    return '{'+', '.join(f'{ID.sub("#",k)}: {say(x)}' for k,x in list(v.items())[:14])+'}'
def key(x,i): return x.get('id') if isinstance(x,dict) and isinstance(x.get('id'),(str,int)) else None
def diff(a,b,at=''):
    if type(a)!=type(b) and not (isinstance(a,(int,float)) and isinstance(b,(int,float))): return [f'{at}: {say(a)} -> {say(b)}']
    if isinstance(a,dict):
        o=[]
        for k in list(a)+[k for k in b if k not in a]:
            n=ID.sub('#',str(k)) if at else str(k)
            if k not in b: o.append(f'{at}.{n} gone, was {say(a[k])}')
            elif k not in a: o.append(f'{at}.{n} new: {say(b[k])}')
            else: o+=diff(a[k],b[k],f'{at}.{n}')
        return o
    if isinstance(a,list):
        if a==b: return []
        ka=[key(x,i) for i,x in enumerate(a)]; kb=[key(x,i) for i,x in enumerate(b)]
        if (a or b) and all(k is not None for k in ka+kb) and len(set(ka))==len(ka) and len(set(kb))==len(kb):
            A=dict(zip(ka,a)); B=dict(zip(kb,b)); o=[f'{at} -{say(A[k])}' for k in ka if k not in B]+[f'{at} +{say(B[k])}' for k in kb if k not in A]
            for k in ka:
                if k in B: o+=diff(A[k],B[k],f'{at}[{str(next((A[k][q] for q in ("t","name","n","title") if isinstance(A[k].get(q),str)),"#"))[:18]}]')
            if [k for k in ka if k in B]!=[k for k in kb if k in A]: o.append(f'{at} order changed')
            return o
        if len(a)==len(b): return [d for i,(x,y) in enumerate(zip(a,b)) for d in diff(x,y,f'{at}[{i}]')]
        sa=[json.dumps(x,sort_keys=True) for x in a]; sb=[json.dumps(x,sort_keys=True) for x in b]; ca,cb=collections.Counter(sa),collections.Counter(sb)
        return [f'{at} -{say(json.loads(x))}'+(f' x{n}' if n>1 else '') for x,n in (ca-cb).items()]+[f'{at} +{say(json.loads(x))}'+(f' x{n}' if n>1 else '') for x,n in (cb-ca).items()] or [f'{at} order changed']
    return [] if a==b or (isinstance(a,(int,float)) and not isinstance(a,bool) and abs(a-b)<1e-9) else [f'{at}: {say(a)} -> {say(b)}']
class App:
    def __init__(s,b,name):
        s.name=name; s.errs=[]; s.b=b; s.ctx=s.p=None; s.base={}; s.loads=0
        for w in ('-demo',''):
            t=(KIT/f'{name}{w}.html').read_text(); n=t.count('var save = function')
            (KIT/f'__r_{name}{w}.html').write_text(t.replace('var save = function','window.__save = function () { save(); }; var save = function',1))
        s.load({},'-demo'); s.p.evaluate('window.__save&&__save()'); s.wait(300); s.base=s.kept()
    def wait(s,ms=650):
        s.p.clock.run_for(ms); s.still(); s.p.wait_for_timeout(15)
    def still(s):
        # moves drawn by the browser itself don't run on the stopped clock: on a busy machine a sheet was still sliding and the finger landed on the next button
        for _ in range(40):
            if not s.p.evaluate("()=>{let n=0;for(const a of document.getAnimations()){try{const t=a.effect.getComputedTiming();if(t.endTime===Infinity||a.playState!=='running')continue;a.finish();n++}catch(e){}}return n}"): return
            s.p.wait_for_timeout(10)
    def load(s,store,w='',more=0):
        s.loads+=1
        if s.ctx: s.ctx.close()
        s.ctx=s.b.new_context(viewport={'width':402,'height':760},has_touch=True,locale='en-GB',timezone_id='Europe/London',reduced_motion='reduce',is_mobile=True); p=s.p=s.ctx.new_page(); p.set_default_timeout(4000)
        p.on('pageerror',lambda e: s.errs.append(str(e)[:200])); p.on('dialog',lambda d:d.dismiss())
        p.clock.install(time=NOW-datetime.timedelta(seconds=5)); p.clock.pause_at(NOW); p.add_init_script(INIT%(12345 if w else 777+more,json.dumps(store))); p.goto((KIT/f'__r_{s.name}{w}.html').as_uri()); s.wait(900); s.see0=None
    def kept(s): return json.loads(s.p.evaluate('JSON.stringify(window.__kept)'))
    def see(s): return s.p.evaluate(SEE)
    def find(s): return s.p.evaluate(FIND)
    def tap(s,x):
        e=s.p.query_selector(x['path'])
        if not e or not e.is_visible(): return False
        e.evaluate("e=>{const r=e.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90||r.left<0||r.right>innerWidth)e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})}"); r=e.bounding_box()
        if not r: return False
        x0,y0=min(400,max(1,r['x']+r['width']/2)),min(758,max(1,r['y']+r['height']/2))
        # the finger must be over the button itself
        for _ in range(20):
            if e.evaluate("(e,p)=>{const t=document.elementFromPoint(p[0],p[1]);return !!t&&(t===e||e.contains(t))}",[x0,y0]): break
            s.p.wait_for_timeout(20); r=e.bounding_box() or r; x0,y0=min(400,max(1,r['x']+r['width']/2)),min(758,max(1,r['y']+r['height']/2))
        e.evaluate("e=>{window.__hit=null;window.__want=e;if(!window.__ear){window.__ear=1;window.addEventListener('click',v=>{window.__hit=v.composedPath().includes(window.__want)},true)}}")
        s.p.touchscreen.tap(x0,y0); s.p.wait_for_timeout(8); s.hit=s.p.evaluate("window.__hit"); s.wait(); return True
    def fill(s):
        out=[]
        for i in s.see()['inp']:
            e=s.p.query_selector(f"[data-r='{i['i']}']")
            if not e or i['tag']=='SELECT': continue
            day='2026-12-20' if s.name in('countdown','pregnancy','planner','todo','revision','meals') else '2026-12-10'; v={'date':day,'time':'09:15','month':'2026-11','datetime-local':day+'T09:15'}.get(i['type']) or ('12.5' if i['mode']=='decimal' else '12' if i['type'] in('number','tel') or i['mode']=='numeric' else 'Test one')
            try: e.fill(v); out.append(v); s.wait(120)
            except Exception: pass
        s.wait(300); return out
def label(x): return re.sub(r'\s+',' ',x['label'])[:40]
def nkey(see,ctr): return (see['where'] if see['sheet'] else re.sub(r'\d+','#',see['where']))+'|'+'|'.join(sorted({re.sub(r'\d+','#',label(x))[:22] for x in ctr}))
SAVEISH=re.compile(r'^(save|done|create|add|start|ok|next|log|keep|set)\b',re.I); UNDO=re.compile(r'^(undo|put back|put it back)$',re.I)
def walk(a):
    """Every control from every screen. rows: {way: what it did}. A way is a list of controls, FILL (type in every box) and SHUT (the app closed and opened again)."""
    rows=collections.OrderedDict(); t0=time.time(); N=0
    def go(path):
        a.load(a.base); shut=0
        for x in path:
            if x=='FILL': a.fill()
            elif x=='SHUT': shut+=1; a.load(a.kept(),more=shut)   # other random numbers, or a new thing gets the last one's id
            elif not a.tap(x): return False
        a.errs.clear(); return True
    def name(path): return ' > '.join({'FILL':'(boxes filled)','SHUT':'(opened again)'}.get(x) or label(x) if isinstance(x,str) else label(x) for x in path)
    def same(x,c):
        """the same control as it stands now: by its place, and the same words but for figures (or the same kind of thing when its words have changed)"""
        return next((y for y in c if y['path']==x['path']),None)
    def later(row):
        # what moves by itself: read twice more, some seconds on
        o=[]
        for ms in (4000,5000): a.p.clock.run_for(ms); o.append(a.see()['text'])
        if o[0]!=row['text'] or o[1]!=o[0]: row['later']=o
    go(()); s=a.see(); c=a.find(); q=collections.deque([((),c)]); seen={nkey(s,c)}; done=set(); rows['(opened)']={'text':s['text'],'changed':diff(a.base,a.kept())}; later(rows['(opened)']); left=0
    def one(path,x):
        nonlocal N
        if not go(path): return None
        b4=a.kept(); s4=a.see()
        if x.get('on') and not s4['sheet']: a.p.evaluate("()=>{for(const e of document.querySelectorAll('.ui-scroll'))if(e.checkVisibility()&&e.scrollHeight>e.clientHeight+40)e.scrollTop=300}"); s4=a.see()
        if not a.tap(x): return None
        N+=1; s=a.see(); k=a.kept(); row={'changed':diff(b4,k),'where':s['where'],'toast':s['toast'],'did':s['did'],'text':s['text'],'on':s['on'],'vals':s['vals'],'look':s['look'],'page':s['page']}
        if x.get('sw'): row['switch']=True
        if x.get('on') and s['top']!=s4['top']: row['scrolled']=[s4['top'],s['top']]
        if s['text']==s4['text'] and s['page']==s4['page'] and s['vals']==s4['vals'] and s['on']==s4['on'] and s['look']==s4['look'] and not row['changed'] and s['toast']==s4['toast'] and not s['did']: row['same' if x.get('on') else 'dead']=True
        if a.hit is False and row.get('dead'): row['stopped']='the finger landed on another button'
        if a.errs: row['crash']=a.errs[:2]; a.errs.clear()
        c=a.find(); pp=path+(x,); nk=nkey(s,c); fresh=nk not in seen
        if fresh:
            seen.add(nk)
            if len(pp)<DEEP: q.append((pp,c))
        u=next((y for y in c if UNDO.match(label(y))),None)
        if u and s['toast']!=s4['toast'] and a.tap(u):
            k2=a.kept(); row['undo']=diff(b4,k2); s2=a.see()
            if s2['where']==s4['where'] and not s4['toast']: row['undo_text']=s2['text']==s4['text'] or [s4['text'],s2['text']]
            if row['changed']:
                a.load(k2); r=[z for z in diff(k2,a.kept()) if not z.startswith('.bell')]
                if r: row['undo opened again']=r
        else:
            y=same(x,c)
            # the same thing a second time, where it still stands: on and then off
            if y and s['where']==s4['where'] and s['sheet']==s4['sheet'] and not s['did'] and a.tap(y):
                s2=a.see(); row['twice']={'changed':diff(b4,a.kept()),'on':s2['on'],'back':s2['text']==s4['text'] and s2['on']==s4['on'] and s2['vals']==s4['vals'],'text':s2['text'],'toast':s2['toast']}
        if a.errs: row['crash']=(row.get('crash') or [])+a.errs[:2]; a.errs.clear()
        if fresh and not x.get('on'):
            if go(pp): later(row)
            a.errs.clear()
        if row['changed']:
            a.load(k); k3=a.kept(); r=[z for z in diff(k,k3) if not z.startswith('.bell')]
            if r: row['opened again']=r
            s3=a.see(); row['home']=s3['text']
            try: w=sums.check(a.name,k,row['home'])
            except Exception as e: w=['the sum could not be worked out: '+repr(e)[:80]]
            if w: row['sum wrong']=w
            # the same road once more, now that something is saved: what is there that wasn't (a way to take it back, the thing just made)
            if len(pp)+1<DEEP+3 and 'SHUT' not in pp:
                road=pp+('SHUT',)
                for z in (None,)+tuple(p for p in path if not isinstance(p,str)):
                    if z is not None:
                        z=same(z,a.find())
                        if not z or not a.tap(z): break
                        road+=(z,)
                    sz=a.see(); cz=a.find(); nz=nkey(sz,cz)
                    if nz not in seen: seen.add(nz); q.append((road,cz))
                    if a.errs: row['crash again']=a.errs[:2]; a.errs.clear()
            if a.errs: row['crash again']=a.errs[:2]; a.errs.clear()
        rows[name(pp)]=row; return s if fresh else None
    def typed(path):
        """words typed and nothing pressed: are they still there after the app was closed?"""
        if not go(path): return
        b4=a.kept(); f=a.fill(); a.wait(1200); k=a.kept(); a.load(k); ok=True
        for x in path:
            if isinstance(x,str): ok=False; break
            y=same(x,a.find())
            if not y or not a.tap(y): ok=False; break
        s=a.see(); rows[name(path+('FILL','SHUT'))]={'typed':f,'changed':diff(b4,k),'vals':s['vals'] if ok else None,'text':s['text']}
        a.errs.clear()
    while q and time.time()-t0<SECS and N<MOST:
        path,c=q.popleft(); cnt=collections.Counter()
        for x in c:
            g=re.sub(r'\d+','#',label(x))+('|on' if x.get('on') else ''); shp=re.sub(r'\(\d+\)','()',x['path'])+('|on' if x.get('on') else ''); cnt[shp]+=1
            if (shp,g) in done or cnt[shp]>6 or UNDO.match(label(x)): continue
            done.add((shp,g))
            if time.time()-t0>SECS or N>=MOST: left+=1; continue
            try:
                s=one(path,x)
                if s and s['inp']:
                    pp=path+(x,'FILL'); typed(path+(x,))
                    if go(pp):
                        y=next((y for y in reversed(a.find()) if SAVEISH.match(label(y))),None)
                        if y: one(pp,y)
            except Exception as e: rows[name(path+(x,))]={'stopped':str(e).split('\n')[0][:160]}
    return rows,N,len(q)+(left>0),time.time()-t0
def line(w,r):
    if 'stopped' in r: return f'{w}\n    STOPPED {r["stopped"]}'
    o=[w]
    if r.get('dead'): o.append('    NOTHING HAPPENS')
    for k in ('crash','crash again'):
        if r.get(k): o.append(f'    CRASH {r[k]}')
    if r.get('changed'): o+=['    '+x[:260] for x in r['changed'][:7]]+([f'    … {len(r["changed"])} changes'] if len(r['changed'])>7 else [])
    if r.get('toast'): o.append('    says: '+r['toast'][:120])
    if r.get('undo'): o+=['    UNDO LEAVES '+x[:200] for x in r['undo'][:4]]
    elif 'undo' in r: o.append('    undo: back as it was')
    if isinstance(r.get('undo_text'),list): o.append('    UNDO SHOWS SOMETHING ELSE')
    if r.get('again'): o.append('    second tap: '+' ; '.join(r['again'])[:200])
    elif 'again' in r: o.append('    second tap: back as it was')
    if r.get('sum wrong'): o.append(f'    SUM WRONG {r["sum wrong"]}')
    if r.get('opened again'): o.append('    OPENED AGAIN '+' ; '.join(r['opened again'])[:200])
    return '\n'.join(o)
def main():
    what,apps=sys.argv[1],sys.argv[2:]; LIST.mkdir(exist_ok=True,parents=True); bad=0
    with sync_playwright() as pw:
        b=pw.webkit.launch() if ENGINE=='webkit' else pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/brk/chrome/chrome-linux64/chrome'),args=['--no-sandbox'])
        for app in apps:
            a=App(b,app); rows,n,left,t=walk(a)
            if what=='learn':
                (LIST/f'{app}.json').write_text(json.dumps(rows,ensure_ascii=False,indent=0)); (LIST/f'{app}.txt').write_text('\n'.join(line(w,r) for w,r in rows.items()))
                print(f'{app}: {n} controls, {len(rows)} rows, {left} screens left, {t:.0f}s, {a.loads} openings',flush=True)
            else:
                if os.environ.get('SAVE'): pathlib.Path(os.environ['SAVE'],f'{app}-{ENGINE}.json').write_text(json.dumps(rows,ensure_ascii=False,indent=0))
                old=json.loads((LIST/f'{app}.json').read_text()); wrong=[]
                for w,r in old.items():
                    if w not in rows: wrong.append((w,'cannot be reached any more')); continue
                    z=rows[w]
                    for k in sorted(set(r)|set(z)):
                        if r.get(k)!=z.get(k): wrong.append((w,f'{k}: should be {json.dumps(r.get(k),ensure_ascii=False)[:160]}, is {json.dumps(z.get(k),ensure_ascii=False)[:160]}' if k not in('text','home','page') else f'{k}: '+words(r.get(k) or '',z.get(k) or '')))
                for w in rows:
                    if w not in old: wrong.append((w,'was not there before'))
                bad+=len(wrong)>0
                for w,x in wrong[:12]: print(f'FAULT {app} | {w} | {x}',flush=True)
                print(f'{app}: {n} controls, {len(wrong)} differences, {t:.0f}s',flush=True)
    sys.exit(1 if bad else 0)
def words(a,b):
    import difflib
    x,y=a.split(),b.split()
    return ' ; '.join(f'"{" ".join(x[i:j])}" is now "{" ".join(y[k:l])}"' for t,i,j,k,l in difflib.SequenceMatcher(None,x,y,False).get_opcodes() if t!='equal')[:240]
if __name__=='__main__': main()
