"""real.py CLEAN OTHER [CLEAN2]: differences that a second clean run doesn't show, without the ones from a moving list (which ways were tried)"""
import json,sys,pathlib
A,B=map(pathlib.Path,sys.argv[1:3]); C=pathlib.Path(sys.argv[3]) if len(sys.argv)>3 else None; only=sys.argv[4:]
SK={'look','where','scrolled','same','later'}
def words(a,b):
    import difflib
    x,y=str(a).split(),str(b).split(); return ' ; '.join(f'"{" ".join(x[i:j])}"->"{" ".join(y[k:l])}"' for t,i,j,k,l in difflib.SequenceMatcher(None,x,y,False).get_opcodes() if t!='equal')[:170]
tot=0
for f in sorted(B.glob('*.json')):
    n=f.stem
    if n=='planted' or (only and n not in only) or not (A/f.name).exists(): continue
    a,b=json.loads((A/f.name).read_text()),json.loads(f.read_text()); c=json.loads((C/f.name).read_text()) if C and (C/f.name).exists() else {}
    out=[]; lost=[w for w in a if w not in b and (not c or w in c)]
    for w in a:
        if w in b:
            d=[k for k in sorted((set(a[w])|set(b[w]))-SK) if a[w].get(k)!=b[w].get(k) and not (w in c and a[w].get(k)!=c[w].get(k))]
            if d: out.append((w,d))
    print(f'## {n}: {len(out)} do something else, {len(lost)} gone, {len([w for w in b if w not in a and w not in c])} new')
    for w,d in out[:4]: print('   ',w[-110:],'|',' || '.join(k+': '+words(a[w].get(k),b[w].get(k)) for k in d if k not in('page','home') or len(d)==1)[:330])
