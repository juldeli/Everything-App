"""judge.py: reads the lists that right.py wrote and points at what a person should look at: Undo that doesn't give it all back, a delete that takes more or less than one thing,
on and off that doesn't go back, a button that does nothing, a sum that is wrong, a crash, something lost after opening again."""
import json,sys,re,pathlib
L=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'list'); only=sys.argv[2:]
for f in sorted(L.glob('*.json')):
    if only and f.stem not in only: continue
    for w,r in json.loads(f.read_text()).items():
        last=w.split(' > ')[-1]; c=[x for x in r.get('changed',[]) if 'draft' not in x and '.ui:' not in x]; say=[]
        if 'stopped' in r: say.append('STOPPED '+r['stopped'])
        for k in('crash','crash again','sum wrong','opened again'):
            if k=='opened again' and all('draft' in x for x in r.get(k) or []): continue
            if r.get(k): say.append(f'{k.upper()} {str(r[k])[:200]}')
        u=[x for x in r.get('undo') or [] if 'draft' not in x and '.icon new' not in x and 'order changed' not in x]
        if u and c: say.append('UNDO LEAVES '+' ; '.join(u)[:220])
        if isinstance(r.get('undo_text'),list) and not u:
            a,b=r['undo_text']; say.append('UNDO SHOWS '+b[:110]+' || BEFORE '+a[:110])
        if re.match(r'(delete|remove|take (it )?(off|out|away))',last,re.I) and not re.search('everything|all',last,re.I):
            m=[x for x in c if re.search(r' -[{"\d\[]| gone, was',x)]
            if r.get('toast') and len(m)!=1: say.append(f'DELETE took {len(m)} things: '+' ; '.join(c)[:200])
        if r.get('dead'): say.append('NOTHING HAPPENS')
        for s in say: print(f'{f.stem} | {w[:120]} | {s}')
