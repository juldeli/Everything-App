"""Our own checks (the laws of layout and the fussy list), as one line of script to run on whatever screen is showing."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def js_of(path, name):
    return re.search(r'export const ' + name + r' = String\.raw`(.*?)`;\s*$', open(f'{ROOT}/{path}').read(), re.S | re.M).group(1)
LAWS = "() => { " + js_of('src/lib/laws.ts', 'LAWS_JS') + '\n' + js_of('src/lib/fussy.ts', 'FUSSY_JS') + """; const o = []; try { lawsCheck(null).forEach((f) => o.push(f.law + ': ' + f.at)); } catch (e) { o.push('error ' + e); } try { fussyCheck(null).forEach((f) => o.push('fussy ' + f.id + ': ' + f.say.slice(0, 110))); } catch (e) { o.push('error ' + e); } return o; }"""
