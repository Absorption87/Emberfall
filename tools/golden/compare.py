"""Compare two golden-master recordings (see record.py). usage: python3 compare.py BEFORE AFTER [max_diffs]
Shows the first differences in game state, then the screenshots that changed. Needs Pillow."""
import json, sys, os, glob
from PIL import Image, ImageChops

A, B = sys.argv[1], sys.argv[2]
MAXD = int(sys.argv[3]) if len(sys.argv) > 3 else 12
da, db = json.load(open(A + '/digest.json')), json.load(open(B + '/digest.json'))

def paths(a, b, p='', out=None):
    out = [] if out is None else out
    if len(out) > 6: return out
    if type(a) != type(b): out.append((p, str(a)[:160], str(b)[:160])); return out
    if isinstance(a, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a or k not in b: out.append((p + '.' + k, 'MISSING' if k not in a else str(a[k])[:120], 'MISSING' if k not in b else str(b[k])[:120]))
            elif a[k] != b[k]: paths(a[k], b[k], p + '.' + k, out)
    elif isinstance(a, list):
        if len(a) != len(b): out.append((p + '#len', len(a), len(b)))
        for i, (x, y) in enumerate(zip(a, b)):
            if x != y: paths(x, y, f'{p}[{i}]', out)
            if len(out) > 6: break
    elif a != b: out.append((p, str(a)[:160], str(b)[:160]))
    return out

def load(v):
    if isinstance(v, str):
        try: return json.loads(v)
        except Exception: return v
    return v

keys = [k for k in da if k in db]
missing = [k for k in da if k not in db] + [k for k in db if k not in da]
bad = 0
first = None
for k in keys:
    if da[k] == db[k]: continue
    bad += 1
    if first is None: first = k
    if bad <= MAXD:
        a, b = load(da[k]), load(db[k])
        if k == 'data':
            diffs = [n for n in a if a.get(n) != b.get(n)]
            print(f'DATA tables differ: {diffs[:30]}')
            for n in diffs[:4]:
                for d in paths(a.get(n), b.get(n), n)[:3]: print('   ', d)
            continue
        print(f'DIFF {k}')
        for d in paths(a, b)[:5]: print('   ', d)
print(f'\n{len(keys)} checkpoints compared, {bad} differ, {len(missing)} missing {missing[:5]}')
if first: print('first difference:', first)

shots = sorted(os.path.basename(f) for f in glob.glob(A + '/*.png'))
worst = []
for s in shots:
    fb = os.path.join(B, s)
    if not os.path.exists(fb): worst.append((1.0, s + ' (missing)')); continue
    ia, ib = Image.open(os.path.join(A, s)).convert('RGB'), Image.open(fb).convert('RGB')
    if ia.size != ib.size: worst.append((1.0, s + ' (size)')); continue
    d = ImageChops.difference(ia, ib).convert('L').point(lambda v: 255 if v > 24 else 0)
    frac = sum(d.histogram()[255:]) / (ia.size[0] * ia.size[1])
    if frac > 0: worst.append((frac, s))
worst.sort(reverse=True)
print(f'screenshots: {len(shots)} compared, {len(worst)} differ')
for f, s in worst[:10]: print(f'   {f*100:6.2f}%  {s}')
