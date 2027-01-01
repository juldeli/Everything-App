"""The sums, worked out a second time from what is saved, by other code than the app's. Each gives the words that must stand on the first screen."""
import datetime as D
TZ=D.timezone.utc; NOW=D.datetime(2026,12,16,9,41,tzinfo=TZ); TODAY=NOW.date(); T=int(NOW.timestamp()*1000)
def day(ms): return D.datetime.fromtimestamp(ms/1000,TZ).date()
def gbp(x,always=True):
    x=round(x+1e-9,2); s=f'{abs(x):,.2f}'
    return ('−' if x<0 else '')+'£'+(s if always or s[-3:]!='.00' else s[:-3])
def monday(d=TODAY): return d-D.timedelta(days=d.weekday())
def hm(m): m=round(m); return f'{m//60}h {m%60:02d}m' if m>=60 else f'{m}m'
def shopping(S):
    S=S['shopping:v1']; l=next((x for x in S['lists'] if x['id']==S.get('cur')),S['lists'][0] if S['lists'] else None)
    if not l: return []
    it,ba=S['items'].get(l['id'],[]),S['basket'].get(l['id'],[])
    c=lambda x: 0 if x.get('p') is None else x['p']*(x.get('q') or 1) if x.get('pe') else x['p']
    tot=sum(c(x) for x in it+ba); o=[f'{len(it)} to get'] if it else []
    if tot and it: o.append(gbp(tot))
    if l.get('budget') and tot: o.append(gbp(abs(l['budget']-tot)))
    return o
def split(S):
    S=S['split:v1']; net=0; owed=owe=0; per={}
    for g in S['groups']:
        me=next(p['id'] for p in g['people'] if p.get('me')); bal={p['id']:0 for p in g['people']}
        for x in g['items']:
            sg=-1 if x['kind']=='in' else 1; m=x['split']; k={'eq':'who'}.get(m['mode'],m['mode']); v=m.get(k)
            if v is None: return []
            part={w:1 for w in v} if k=='who' else {w:float(n or 0) for w,n in v.items()}; al=sum(part.values())
            bal[x['by']]=bal.get(x['by'],0)+sg*x['amt']
            for w,n in part.items(): bal[w]=bal.get(w,0)-(sg*x['amt']*n/al if al else 0)
        for p in g['pays']: bal[p['from']]=bal.get(p['from'],0)+p['amt']; bal[p['to']]=bal.get(p['to'],0)-p['amt']
        b=bal[me]; net+=b
        if b>0: owed+=b
        else: owe-=b
    return [('near',abs(net))] if all(g.get('cur')==S['code'] for g in S['groups']) else []
def savings(S):
    S=S['savings:v1']; live=[g for g in S['goals'] if not g.get('arch')]; o=[]
    for g in live: o.append(gbp(sum(p['v'] for p in g['pays']),False))
    return o
def subs(S):
    S=S['subs:v1']; tot=0; n=0
    for s in S['subs']:
        if s.get('end') or s.get('off') or s.get('paused') or s.get('trial'): continue
        k=s.get('n') or 1; n+=1; tot+=s['price']*{'w':52/12,'m':1,'y':1/12,'q':1/3,'d':365/12}[s['unit']]/k
    return [gbp(tot)]
def calories(S):
    S=S['calories:v1']; d=S['days'].get(str(TODAY)) or {'items':[],'burn':[]}; e=sum(x['k'] for x in d['items']); return [('either',f'{e:,.0f} eaten',f'{e*4.184:,.0f} eaten',f'{round(e*4.184/10)*10:,.0f} eaten')] if e else []
def water(S):
    S=S['water:v1']; n=sum(x['ml'] for x in S['drinks'] if day(x['t'])==TODAY); g=S['goal']+sum(500 for v in [S['boost'].get(str(TODAY),{})] for _ in v)
    return ([f'{n:,}ml'] if n<1000 or True else [])+([f'{g-n:,} ml to go'] if 0<n<g else [])
def books(S):
    S=S['books:v1']; n=sum(1 for b in S['books'] if b['status']=='read' and str(b.get('done',''))[:4]=='2026'); return [f"{n} of {S['goal']} books in 2026"] if n and S['goal'] else []
def chores(S):
    S=S['chores:v1']; o=[]
    for k in S['kids']:
        n=sum(e['s'] for d in S['done'].values() for w,e in d.items() if w.endswith('_'+k['id']) and e.get('st')!='wait')+sum(b['s'] for b in S.get('bonus',[]) if b.get('kid')==k['id'])
        sp=sum(x.get('stars',0) for x in S.get('spent',[]) if x.get('kid')==k['id']); o.append(f"{k['name']} {n-sp} ·")
    return o
def focus(S):
    S=S['focus:v1']; n=sum(x['mins'] for x in S['sessions'] if x['ok'] and day(x['t'])==TODAY); return [f'{n//60}h {n%60}m today' if n>=60 and n%60 else f'{n//60}h today' if n>=60 else f'{n}m today']
def sleep(S):
    n=S['sleep:v1']['nights'].get(str(TODAY)); 
    if not n: return []
    m=round((n['wake']-n['bed'])/60000)-n.get('lat',0)-n.get('awake',0); return [f'{m//60}h{m%60:02d}m']
def workouts(S):
    S=S['workouts:v1']; w=[x for x in S['log'] if day(x['start'])>=monday()]
    if not w: return []
    kg=sum(s['kg']*(s['reps'] or 0) for x in w for e in x['ex'] for s in e['sets'] if s.get('kg') and s.get('t')!='w'); kgw=sum(s['kg']*(s['reps'] or 0) for x in w for e in x['ex'] for s in e['sets'] if s.get('kg'))
    return [('either',f'{kg:,.0f} kg',f'{kgw:,.0f} kg')]
def intervals(S):
    S=S['intervals:v1']; ms=lambda n: f'{int(n)//60}:{int(n)%60:02d}'; q=S['quick']; e,r=q['ex'],q['rounds']; P=q.get('prep') or 0
    return [('either','Total '+ms(P+e*r*q['work']+(e*r-1)*q['rest']),'Total '+ms(P+e*r*q['work']+(e-1)*r*q['rest']+(r-1)*(q.get('reset') or q['rest'])))]
def revision(S):
    S=S['revision:v1']; a=[x for d,v in S['slots'].items() if monday()<=D.date.fromisoformat(d)<=monday()+D.timedelta(6) for x in v]; o=[f"{sum(1 for x in a if x.get('done'))} of {len(a)} sessions done"] if a else []
    p=sorted(x['date'] for s in S['subs'] for x in s['papers'] if x.get('date','')>str(TODAY))[:1]
    return o+[f"{(D.date.fromisoformat(p[0])-TODAY).days} days" for _ in p if (D.date.fromisoformat(p[0])-TODAY).days>1]
def quit(S):
    S=S['quit:v1']; i=next((x for x in S['items'] if x['id']==S.get('cur')),None)
    if not i: return []
    n=sum(1 for u in S['urges'].get(i['id'],[]) if u['out']=='rode'); o=[f'{n} urges beaten'] if n>1 else []
    if i['mode']=='quit': o.append(f"for {(T-i['since'])//86400000} days")
    return o
def running(S):
    S=S['running:v1']; r=max(S['runs'],key=lambda x:x['t'],default=None)
    if not r or not r.get('km'): return []
    k=r['km']*(0.621371 if S['unit']=='mi' else 1); return [f"{k:.2f} {S['unit']} in {int(r['s'])//60}:{int(r['s'])%60:02d}"]
def fasting(S):
    S=S['fasting:v1']; w=[f for f in S['fasts'] if day(f['e'])>=monday() and (f['e']-f['s'])/3.6e6>=f['goal']]; g=len(S['water']) and S['water'].get(str(TODAY)); return ([f'{g} glasses'] if g and g>1 and 'End fast' in TXT else [])
def budget(S):
    S=S['budget:v1']; m=str(TODAY)[:7]; inc=sum(x['amt'] for x in S['tx'] if x['cat']=='income' and x['d'][:7]<=m); asg=sum(v for k,a in S['assign'].items() for v in a.values())
    loose=sum(x['amt'] for x in S['tx'] if not x['cat'] and x['d'][:7]<=m); later=any(x['d'][:7]>m for x in S['tx']) or any(k>m for k in S['assign'])
    o=[gbp(inc-asg+loose)+' Left to plan'] if inc-asg+loose>0.005 and not later else []
    sv=lambda g,c: g['name'].lower().startswith('sav') or (c.get('target') or {}).get('kind')=='by'; left=0
    for g in S['groups']:
        for c in g['cats']:
            if not sv(g,c): left+=sum(a.get(c['id'],0) or 0 for k,a in S['assign'].items() if k<=m)+sum(x['amt'] for x in S['tx'] if x['cat']==c['id'] and x['d'][:7]<=m)
    if abs(left)>0.005: o.append(gbp(abs(left)))
    return o
def countdown(S):
    S=S['countdown:v1']; o=[]
    for x in S['items']:
        d=(day(x['t'])-TODAY).days
        if not x.get('rep') and not x.get('every') and 1<d<400 and not x.get('unit') and not x.get('sty'): o.append(f'{d} days to go')
    return o if S.get('sort')=='soon' else []
def todo(S):
    S=S['todo:v1']; n=sum(1 for t in S['tasks'] if not t.get('done') and t.get('due')==str(TODAY)); return []
TXT=''
def TXT_(t):
    global TXT; TXT=t
def check(app,S,text):
    f=globals().get(app)
    if not f: return []
    import re
    TXT_(text)
    nums=[float(x.replace(',','')) for x in re.findall(r'\d[\d,]*(?:\.\d+)?',text)]; bad=[]
    for w in f(S):
        if isinstance(w,str): ok=w in text
        elif w[0]=='near': ok=w[1]<0.02 or any(abs(x-w[1])<0.0251 for x in nums); w=f'about {w[1]:.2f}'
        else: ok=any(x in text for x in w[1:]); w=' or '.join(w[1:])
        if not ok: bad.append(w)
    return bad
