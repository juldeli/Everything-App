"""compare.py CLEAN OTHER [apps]: what each button did in one run against another: lists/APP.json in both folders. Prints the differences that a person should look at."""
import json,sys,pathlib,difflib
A,B=pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]); only=sys.argv[3:]; SKIP={'look','where'}
def words(a,b):
    x,y=a.split(),b.split(); return ' ; '.join(f'"{" ".join(x[i:j])}" is now "{" ".join(y[k:l])}"' for t,i,j,k,l in difflib.SequenceMatcher(None,x,y,False).get_opcodes() if t!='equal')[:200]
for f in sorted(A.glob('*.json')):
    app=f.stem
    if (only and app not in only) or not (B/f.name).exists() or app=='planted': continue
    a,b=json.loads(f.read_text()),json.loads((B/f.name).read_text()); out=[]
    for z in list(a.values())+list(b.values()):
        if 'scrolled' in z: z['scrolled']=z['scrolled'][1]<z['scrolled'][0]-9 # a smooth move is caught at another moment each time
    for w in a:
        if w not in b: out.append((w,'cannot be reached any more')); continue
        r,z=a[w],b[w]; d=[]
        for k in sorted((set(r)|set(z))-SKIP):
            if r.get(k)!=z.get(k): d.append(f'{k}: '+(words(r.get(k) or '',z.get(k) or '') if k in('text','home','page') else f'{json.dumps(r.get(k),ensure_ascii=False)[:150]} -> {json.dumps(z.get(k),ensure_ascii=False)[:150]}'))
        if not d and r.get('look')!=z.get('look'): d.append('looks different')
        if d: out.append((w,' || '.join(d)))
    out+=[(w,'was not there before') for w in b if w not in a]
    real=[x for x in out if x[1]!='looks different']
    print(f'## {app}: {len(a)} ways, {len(real)} different, {len(out)-len(real)} only look different')
    for w,x in real[:int(__import__("os").environ.get("N","6"))]: print(f'   {w[:110]} | {x[:330]}')
