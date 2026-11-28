import json, glob, math, sys
import numpy as np
from collections import defaultdict
from scipy.special import ndtr  # normal CDF

def load(pattern):
    rs = []
    for p in pattern.split(','):
        for g in sorted(glob.glob(p)):
            for l in open(g):
                l = l.strip()
                if l:
                    r = json.loads(l)
                    if r.get('supM') is not None: rs.append(r)
    return rs

def ckey(r): return (r['cx'], r['mode'], r['diff'], r['lab'] if r['mode'] == 'real' else -1)

class Data:
    def __init__(self, rs, base_u=None):
        self.rs = rs
        self.groups = defaultdict(list)
        for r in rs: self.groups[ckey(r)].append(r)
        self.K = {}
        for cx, mo in [(a, b) for a in 'sc' for b in ('real', 'bal')]:
            k = np.zeros(97)
            for m in range(1, 97):
                xs, ys = [], []
                for key, g in self.groups.items():
                    if key[0] != cx or key[1] != mo: continue
                    v = [(r.get('u', 0), r['supM'][m - 1]) for r in g if len(r['supM']) >= m]
                    if len(v) < 4: continue
                    a = np.array(v); xs.append(a[:, 0] - a[:, 0].mean()); ys.append(a[:, 1] - a[:, 1].mean())
                x = np.concatenate(xs); y = np.concatenate(ys)
                k[m] = (x * y).sum() / max(1e-9, (x * x).sum())
            # yumuşat
            ks = k.copy()
            for m in range(1, 97): ks[m] = k[max(1, m - 3):min(97, m + 4)].mean()
            self.K[(cx, mo)] = ks
        self.G = {}
        for key, g in self.groups.items():
            n = len(g)
            S = np.full((n, 97), np.nan)
            dead = np.full(n, 999)
            for i, r in enumerate(g):
                sm = r['supM']; S[i, 1:len(sm) + 1] = sm
                if r['end'] != 'alive': dead[i] = r['months']
            u = np.array([r.get('u', 0) for r in g], float)
            self.G[key] = (S, u, dead)

def curves(data, key, D, P, bw=6.0):
    """D: aday kaydırmalar dizisi (nd). Dönüş: (nd, 97) ağırlıklı ortalama hayatta kalma."""
    S, u, dead = data.G[key]
    cx, mode, diff, cls = key
    K = data.K[(cx, mode)]
    D = np.atleast_1d(np.asarray(D, float))
    du = D[:, None] - u[None, :]                     # (nd, n)
    fat = P.get('fat', [0, 0, 0])[diff] * np.arange(97) / 12.0
    X = S[None, :, :] + (du[:, :, None] - fat[None, None, :]) * K[None, None, :]  # (nd, n, 97)
    sig = P['sigma']; ct = P['conf'][diff]; rt = P['riot_t']; rp = P['riot'][diff]
    haz = np.ones_like(X)
    if rp > 0:
        h = np.clip(1 - rp * (rt - X) / 10, 0, 1); h = np.where(X < rt, h, 1.0); h[:, :, :2] = 1.0
        haz = haz * h
    vote = np.ones_like(X)
    if ct > 0:
        for m in P.get('confm', (72,)): vote[:, :, m] = ndtr((X[:, :, m] - ct) / sig)
    for m in (48, 96): vote[:, :, m] = ndtr((X[:, :, m] - 50) / sig)
    f = np.nan_to_num(haz * vote, nan=1.0)
    f[:, :, 0] = 1.0
    surv = np.cumprod(f, axis=2)
    months = np.arange(97)
    alive_mask = months[None, :] < dead[:, None]     # (n, 97)
    surv = surv * alive_mask[None, :, :]
    w = np.exp(-((u[None, :] - D[:, None]) ** 2) / (2 * bw * bw)) if bw else np.ones_like(du)
    return (surv * w[:, :, None]).sum(1) / w.sum(1)[:, None]

DGRID = np.arange(-24, 14.01, 0.5)
def solve(data, key, t96, P):
    c = curves(data, key, DGRID, P)[:, 96]
    # c azalan değil, artan (D büyüdükçe kolaylaşır): hedefe en yakın
    i = int(np.argmin(np.abs(c - t96)))
    return DGRID[i], c[i]

Y8 = {('s', 'real', 0): [90, 70, 55], ('s', 'real', 1): [72, 48, 32], ('s', 'real', 2): [37, 27, 15],
      ('c', 'real', 0): [85, 65, 50], ('c', 'real', 1): [66, 42, 27], ('c', 'real', 2): [32, 22, 12],
      ('s', 'bal', 0): [78], ('s', 'bal', 1): [53], ('s', 'bal', 2): [29],
      ('c', 'bal', 0): [72], ('c', 'bal', 1): [43], ('c', 'bal', 2): [24]}
T1 = {('s', 'real', 0): [100, 100, 85, 82, 72], ('s', 'real', 1): [100, 97, 62, 57, 50], ('s', 'real', 2): [95, 90, 45, 37, 27],
      ('s', 'bal', 0): [100, 100, 87, 83, 78], ('s', 'bal', 1): [100, 93, 63, 58, 53], ('s', 'bal', 2): [95, 86, 47, 38, 29],
      ('c', 'real', 0): [100, 100, 85, 82, 67], ('c', 'real', 1): [100, 92, 57, 52, 42], ('c', 'real', 2): [95, 85, 45, 37, 22],
      ('c', 'bal', 0): [100, 100, 87, 83, 72], ('c', 'bal', 1): [100, 93, 58, 53, 43], ('c', 'bal', 2): [95, 86, 47, 38, 24]}
WT = np.array([3, 2, 1, 1, 0.5])
MO = [12, 36, 48, 72, 96]

def evaluate(data, P, verbose=False):
    err = 0; sol = {}; prof = {}
    for (cx, mode, diff), tg in Y8.items():
        cs = []
        for ci, t8 in enumerate(tg):
            key = (cx, mode, diff, ci if mode == 'real' else -1)
            if key not in data.G or len(data.G[key][1]) < 5: continue
            D, _ = solve(data, key, t8 / 100, P)
            c = curves(data, key, [D], P)[0]
            sol[key] = D; cs.append(([34, 33, 33][ci] if mode == 'real' else 1, c))
        if not cs: continue
        W = sum(w for w, _ in cs)
        avg = np.array([sum(w * c[m] for w, c in cs) / W * 100 for m in MO])
        e = float((((avg - np.array(T1[(cx, mode, diff)])) ** 2) * WT).sum())
        err += e; prof[(cx, mode, diff)] = avg
        if verbose:
            print(f"{cx} {mode:4} {diff}", 'D=', [float(sol[k]) for k in sorted(sol) if k[:3] == (cx, mode, diff)], 'sim', [int(round(a)) for a in avg], 'hedef', T1[(cx, mode, diff)])
    return err, sol, prof

def P_(sigma=4, conf=(40, 45, 47), riot_t=40, riot=(0, .04, .08), fat=(0, 0, 0)):
    return dict(sigma=sigma, conf=list(conf), riot_t=riot_t, riot=list(riot), fat=list(fat))

if __name__ == '__main__':
    data = Data(load(sys.argv[1]))
    print('oyun', len(data.rs), {k: len(v[1]) for k, v in sorted(data.G.items())})
    for cx in 'sc': print(cx, 'K', np.round(data.K[cx][[6, 12, 24, 36, 47, 48, 60, 72, 95]], 2))
    e, s, p = evaluate(data, P_(), True); print('err', round(e))
