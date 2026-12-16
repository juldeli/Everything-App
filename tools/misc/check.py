import sys, json
from playwright.sync_api import sync_playwright
PLANS = json.load(open('/tmp/tour/plans.json'))
RUN = open('/home/claude/everything-app/src/lib/tour-run.js').read()
apps = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] != 'all' else list(PLANS)
states = sys.argv[2].split(',') if len(sys.argv) > 2 else ['empty', 'demo']
shots = len(sys.argv) > 3 and sys.argv[3] == 'shots'
VIS = """(tips) => tips.map(t => { let all; try { all = document.querySelectorAll(t.sel) } catch (e) { return t.sel + ': BAD' }
  for (const el of all) { const r = el.getBoundingClientRect(); if (r.width < 6 || r.height < 6) continue; if (r.left < -2 || r.right > innerWidth + 2) continue;
    const top = Math.max(r.top, 0), bot = Math.min(r.bottom, innerHeight); if (bot - top < Math.min(r.height, 110) * .9) continue;
    const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, (top + bot) / 2));
    const h = document.elementFromPoint(x, y); if (h && (h === el || el.contains(h))) return t.sel + ': on'; }
  return t.sel + (all.length ? ': hidden(' + all.length + ')' : ': NONE') })"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for app in apps:
        plan = PLANS[app]
        for st in states:
            c = b.new_context(viewport={'width': 390, 'height': 784}, device_scale_factor=2 if shots else 1, has_touch=True)
            pg = c.new_page()
            pg.add_init_script("window.__plan=" + json.dumps(plan) + ";window.__seen=[];addEventListener('message',function(e){var d=e.data;if(d&&d.__host===1&&d.op==='tour'){if(d.v==='ask')postMessage({__host:1,id:d.id,v:window.__plan},'*');else if(d.v==='seen')window.__seen.push(d.k);else if(d.v==='off')window.__off=1;}});")
            pg.add_init_script(RUN)
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
            pg.goto(f'file:///home/claude/everything-app/kit/out/{app}{"" if st == "empty" else "-demo"}.html')
            pg.wait_for_timeout(1400)
            vis = pg.evaluate(VIS, plan['tips'])
            waitsel = plan.get('wait')
            waiting = waitsel and pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0}", waitsel)
            shown = False
            try:
                pg.wait_for_selector('everything-tips', timeout=6000, state='attached'); shown = True
            except Exception:
                pass
            seq = []
            if shown:
                pg.wait_for_timeout(700)
                n = 0
                while n < 4:
                    say = pg.evaluate("()=>{const h=document.querySelector('everything-tips');return h&&h.shadowRoot?h.shadowRoot.querySelector('.say').textContent:''}")
                    if not say: break
                    seq.append(say)
                    if shots: pg.screenshot(path=f'/tmp/tour/shots/{app}-{st}-{n}.png')
                    btn = pg.evaluate("()=>{const h=document.querySelector('everything-tips');return h?h.shadowRoot.querySelector('.next').textContent:''}")
                    pg.evaluate("()=>{const h=document.querySelector('everything-tips');h&&h.shadowRoot.querySelector('.next').click()}")
                    pg.wait_for_timeout(650)
                    n += 1
                    if btn == 'Got it': break
                gone = pg.evaluate("()=>!document.querySelector('everything-tips')")
            print(f"{app:11} {st:5} {'WAIT(setup) ' if waiting else ''}{'shown' if shown else 'none '} | {' ; '.join(vis)}")
            if seq: print('     ->', ' / '.join(seq), '' if gone else '  NOT GONE')
            if errs: print('     ERR', errs[:2])
            c.close()
    b.close()
