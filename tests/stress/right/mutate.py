"""mutate.py SEED: plants one fault in each ready-made app of a copy, at a place drawn by lot, of a kind dealt out in turn. Nobody picks the place, so nobody can pick what the test is good at.
Kinds: sum (a wrong sum), save (a change that isn't saved), undo (an Undo that gives nothing back), stuck (on can't be turned off), more (a delete that takes one too many), none (a delete that deletes nothing), flip (a yes where no belongs).
  python3 mutate.py SEED COPY/kit/models OUT.json"""
import re,sys,json,random,pathlib
seed,K,out=int(sys.argv[1]),pathlib.Path(sys.argv[2]),sys.argv[3]; R=random.Random(seed)
KIND={'sum':[(r'(?<=return )([a-z]) \+ (?=[(a-zA-Z])',r'\1 - '),(r'(?<![+=\'"]) \* (?=[a-z][\w.]*\b)',' + ')],
 'save':[(r'(?<=; )save\(\);','')],
 'undo':[(r'undo: function \(\) \{ [^{}\n]{8,}? \}','undo: function () { }')],
 'stuck':[(r'([A-Za-z_$][\w.$]*) = !\1;',r'\1 = true;')],
 'more':[(r'\.splice\((\w+), 1\)',r'.splice(\1, 2)')],
 'none':[(r'\.splice\((\w+), 1\)',r'.splice(\1, 0)')],
 'flip':[(r'(?<=if \()([a-z]\w*(?:\.\w+)*)(?=\) )',r'!\1')]}
apps=[p.stem for p in sorted(K.glob('*.html')) if '-v1' not in p.stem]; kinds=list(KIND); R.shuffle(kinds); res=[]
for n,app in enumerate(apps):
    p=K/f'{app}.html'; s=p.read_text(); a=s.rfind('<script>')+8
    for t in range(len(kinds)):
        k=kinds[(n+t)%len(kinds)]; c=[(m,rep) for pat,rep in KIND[k] for m in re.finditer(pat,s[a:])]
        # not in the made-up example data, and not in words
        c=[(m,r) for m,r in c if not re.search(r'demo|sample|example|DEMO|^\s*//',s[s.rfind('\n',0,a+m.start())+1:a+m.start()])]
        if c: break
    m,rep=R.choice(c); new=m.expand(rep) if '\\' in rep else rep; i,j=a+m.start(),a+m.end(); ln=s.count('\n',0,i)+1
    res.append({'app':app,'kind':k,'line':ln,'old':s[max(0,i-170):j+110],'was':s[i:j],'now':new}); p.write_text(s[:i]+new+s[j:])
pathlib.Path(out).write_text(json.dumps(res,indent=1,ensure_ascii=False))
for r in res: print(f"{r['app']:12} {r['kind']:6} line {r['line']}: {r['was'][:90]!r} -> {r['now'][:60]!r}")
