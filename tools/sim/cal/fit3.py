import sys, json, copy
sys.path.insert(0,'/tmp/cal')
from npfit import *
rs = load('/tmp/cal/s2-*.jsonl')
BREC = {'bal': {'s': [18, -13, -16.5], 'c': [-5.5, -26, -25.5]}}
DAP = [4, -2, -5]
# Dengeli: kayıttaki etkin kaydırma = 0.2*(b+u-d) (kurulumdaki apOff %80'ini siliyordu). Etkin birime çevir.
for r in rs:
    if r['mode'] == 'bal':
        r['u'] = 0.2 * (BREC['bal'][r['cx']][r['diff']] + r.get('u', 0) - DAP[r['diff']])
data = Data(rs)
for cx in 'sc': data.K[(cx, 'bal')] = data.K[(cx, 'real')]
mode = sys.argv[1] if len(sys.argv) > 1 else 'show'
def mk(c): return P_(5, (c['c0'], c['c1'], c['c2']), c['rt'], (0, c['p1'], c['p2']), (c['f0'], c['f1'], c['f2']))
cur = dict(c0=44, c1=45, c2=47, rt=43, p1=.02, p2=.1, f0=0, f1=0, f2=0)
if mode == 'opt':
    space = dict(c0=[40, 42, 44, 46], c1=[42, 44, 45, 46, 48], c2=[44, 45, 46, 47, 48, 50], rt=[40, 43], p1=[0, .02, .05, .1], p2=[.05, .1, .2, .3, .5],
                 f0=[-1, -.5, 0, .5, 1], f1=[-.5, 0, .5, 1], f2=[-1, -.5, 0, .5, 1])
    ok = lambda c: c['c0'] <= c['c1'] <= c['c2'] and c['p1'] <= c['p2']
    ce = evaluate(data, mk(cur))[0]
    for it in range(3):
        for k, vals in space.items():
            for v in vals:
                c = dict(cur); c[k] = v
                if not ok(c): continue
                e = evaluate(data, mk(c))[0]
                if e < ce - 1e-6: ce, cur = e, c
        print(it, round(ce), cur)
    json.dump(cur, open('/tmp/cal/best3.json', 'w'))
else:
    cur = json.load(open('/tmp/cal/best3.json'))
e, sol, prof = evaluate(data, mk(cur), True)
print('err', round(e), cur)
# yeni BAL değerleri
BR = {'s': [[4.5, 4.5, 13], [-7, 2.5, 7.5], [-15.5, 3.5, 9]], 'c': [[-4.5, -1, 5], [-14.5, -3.5, 0.5], [-22.5, -5, 9]]}
out = {'real': {'s': [[0]*3 for _ in range(3)], 'c': [[0]*3 for _ in range(3)]}, 'bal': {'s': [0]*3, 'c': [0]*3}}
for (cx, mo, d, ci), D in sol.items():
    if mo == 'real': out['real'][cx][d][ci] = round(BR[cx][d][ci] + float(D), 1)
    else: out['bal'][cx][d] = round(DAP[d] + float(D), 1)
FREC = [1.5, 0.5, 1]
out['fat'] = [round(FREC[i] + cur['f%d' % i], 2) for i in range(3)]
out['conf'] = [cur['c0'], cur['c1'], cur['c2']]; out['riot'] = {'t': cur['rt'], 'p': [0, cur['p1'], cur['p2']]}
print(json.dumps(out))
json.dump(out, open('/tmp/cal/bal3.json', 'w'))
