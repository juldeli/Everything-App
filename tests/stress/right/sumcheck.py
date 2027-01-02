"""sumcheck.py LIST: of the rows marked SUM WRONG, those that do show the front screen (so the sum should stand there), with what it shows instead."""
import json,sys,re,pathlib
def words(t): return set(re.findall(r'[A-Za-z]{3,}',t))
for f in sorted(pathlib.Path(sys.argv[1]).glob('*.json')):
    if f.stem=='planted': continue
    d=json.loads(f.read_text()); rows=[(w,r) for w,r in d.items() if r.get('sum wrong')]
    if not rows: continue
    front=next((r.get('home') or r.get('text') for w,r in d.items() if r.get('home') and not r.get('sum wrong')),''); base=words(d.get('(opened)',{}).get('text') or front)
    keep=[]
    for w,r in rows:
        h=r.get('home') or ''; like=len(words(h)&base)/max(1,len(base))
        shape=[x for s in r['sum wrong'] for x in re.findall(re.sub(r'\d[\d,.]*',r'\\d[\\d,.]*',re.escape(s).replace('\\,',',').replace('\\.','.')),h)] if not r['sum wrong'][0].startswith('about') else []
        if like>.6 or (shape and re.search('[a-z]{3}',shape[0])): keep.append((round(like,2),w[:110],r['sum wrong'],shape[:4]))
    print(f'{f.stem}: {len(rows)} marked, {len(keep)} on the front screen')
    for k in keep[:6]: print('    ',k)
