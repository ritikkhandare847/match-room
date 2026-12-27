"""Cricket analysis engine. Sirf Python standard library. Data: Cricsheet (ODC-By 1.0)."""
import sqlite3, math, json, os, datetime as D
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(HERE, 'data', 'core.db')
MODEL = json.load(open(os.path.join(HERE, 'data', 'model.json')))
GRP = {'ODI': ['ODI'], 'T20I': ['T20I', 'T20'], 'TEST': ['TEST'], 'T20': ['T20I', 'T20']}
BASE = {'ODI': (80, 5.2), 'T20I': (125, 7.9), 'TEST': (50, 3.1)}
PB = {'ODI': 14, 'T20I': 10, 'TEST': 14}; PW = {'ODI': .6, 'T20I': .5, 'TEST': 1.2}
HL = 400          # recent form: 400 din purane match ka wazan aadha
VALIAS = {'Dr. Y.S. Rajasekhara Reddy ACA-VDCA Cricket Stadium, Visakhapatnam': 'Andhra Cricket Association-Visakhapatnam District Cricket Association Stadium, Visakhapatnam',
          'Subrata Roy Sahara Stadium, Pune': 'Maharashtra Cricket Association Stadium, Pune'}
NALIAS = {'varun chakaravarthy': 'varun chakravarthy', 'mohd siraj': 'mohammed siraj', 'tharindu ratnayake': 'tharindu rathnayake',
          'vaibhav suryavanshi': 'vaibhav sooryavanshi', 'n. tilak varma': 'tilak varma', 'nithish kumar reddy': 'nitish kumar reddy'}
day = lambda d: D.date.fromisoformat(d).toordinal()
qs = lambda a: ','.join('?' * len(a))
def con(): return sqlite3.connect(DB)
def va(v): return VALIAS.get(v, v)

def find(c, name, team=None):
    n = NALIAS.get(name.lower().strip(), name.lower().strip())
    r = c.execute("select id,teams from pl where lower(name)=? or lower(short)=?", (n, n)).fetchall()
    if len(r) > 1 and team: r = [x for x in r if team in (x[1] or '')] or r
    if not r and team:
        p = n.split()
        r = [x for x in c.execute("select distinct pl.id,pl.teams,lower(pl.name) from pl join xi on xi.p=pl.id where xi.team=? and (lower(pl.name) like ? or lower(pl.short) like ?)",
             (team, '%' + p[-1], '%' + p[-1])).fetchall() if x[2][:1] == p[0][:1]]
    return r[0][0] if r else None

def state(c, fmt, until='9999'):
    """Date order mein har match dekh kar Elo, player rating, venue aur head-to-head banata hai."""
    f = 'T20I' if fmt == 'T20' else fmt; g = GRP[f]; K = MODEL[f]['k']; base = BASE[f]
    xi = defaultdict(lambda: defaultdict(list))
    for m, t, p in c.execute(f"select xi.mid,team,p from xi join m using(mid) where fmt in({qs(g)})", g): xi[m][t].append(p)
    ag = defaultdict(list)
    for r in c.execute(f"select mid,bat,sum(ag.runs),sum(balls) from ag join m using(mid) where bat>0 and fmt in({qs(g)}) group by mid,bat", g): ag[r[0]].append(('b',) + r[1:])
    for r in c.execute(f"select mid,bowl,sum(outs),sum(balls),sum(conc) from ag join m using(mid) where bowl>0 and fmt in({qs(g)}) group by mid,bowl", g): ag[r[0]].append(('w',) + r[1:])
    elo = defaultdict(lambda: 1500.); B = {}; W = {}; VR = defaultdict(lambda: [0, 0]); HH = defaultdict(lambda: [0, 0]); H = home_map(c)
    def dec(st, p, d):
        x = st.get(p)
        if not x: return None
        k = .5 ** ((d - x[-1]) / HL); return [v * k for v in x[:-1]]
    for mid, dt, ff, v, a, b, win, res in c.execute(f"select mid,date,fmt,venue,t1,t2,winner,result from m where fmt in({qs(g)}) and date<? order by date,mid", g + [until]).fetchall():
        d = day(dt); v = va(v)
        if ff == fmt or (fmt == 'T20' and ff in g):
            hm = (H.get(v) == a) - (H.get(v) == b)
            if res in ('win', 'draw', 'tie'):
                e = 1 / (1 + 10 ** ((elo[b] - elo[a] - 60 * hm) / 400)); o = 1 if win == a else 0 if win == b else .5
                for q, z in ((a, o), (b, 1 - o)): VR[v, q][0] += z; VR[v, q][1] += 1
                HH[a, b][0] += o; HH[a, b][1] += 1; HH[b, a][0] += 1 - o; HH[b, a][1] += 1
                elo[a] += K * (o - e); elo[b] -= K * (o - e)
        wt = 1 if ff == f else .5
        for r in ag[mid]:
            st = B if r[0] == 'b' else W; x = dec(st, r[1], d) or [0] * (3 if r[0] == 'b' else 4)
            st[r[1]] = [x[0] + wt, x[1] + wt * r[2], x[2] + wt * r[3], d] if r[0] == 'b' else [x[0] + wt, x[1] + wt * r[2], x[2] + wt * r[3], x[3] + wt * r[4], d]
        for t in (a, b):
            for p in xi[mid][t]:
                if p in W and W[p][-1] != d: x = dec(W, p, d); W[p] = [x[0] + .5, *x[1:], d]
    def bs(p, d):
        x = dec(B, p, d) or [0, 0, 0]; e = (x[1] + PB[f] * 5) / (x[0] + 5); sr = 100 * (x[1] + base[0] * .6) / (x[2] + 60)
        return e * (sr / base[0]) ** {'T20I': 1., 'ODI': .5, 'TEST': 0}[f]
    def ws(p, d):
        x = dec(W, p, d) or [0, 0, 0, 0]; w = (x[1] + PW[f] * 4) / (x[0] + 4); ec = 6 * (x[3] + base[1] * 10) / (x[2] + 60)
        return w * (base[1] / ec) ** {'T20I': 1., 'ODI': .7, 'TEST': .3}[f]
    def raw(p, d):
        x = dec(B, p, d) or [0, 0, 0]; return (x[1] + PB[f] * 5) / (x[0] + 5)
    return dict(raw=raw, elo=elo, bs=bs, ws=ws, VR=VR, HH=HH, home=H)

def home_map(c):
    r = {}
    for v, t, n in c.execute("select venue,t,count(*) from (select venue,t1 t from m where fmt!='T20' union all select venue,t2 from m where fmt!='T20') group by 1,2 order by 3"): r[va(v)] = t
    return r

def league(c, f):
    g = GRP[f]; o = {}
    for ph, b, r, w in c.execute(f"select ph,sum(balls),sum(ag.runs),sum(outs) from ag join m using(mid) where fmt in({qs(g)}) and ph<9 and date>'2018' group by ph", g): o[ph] = [round(w / b, 5), round(100 * r / b, 1)]
    return [o.get(i, [.03, 80]) for i in range(3)]

def player(c, p, f, d0, venue, st, until, club=False):
    g = GRP[f]; name, short, hand, bg = c.execute("select name,short,hand,bg from pl where id=?", (p,)).fetchone()
    o = dict(id=p, n=name, hand=hand, bg=bg, bs=round(st['bs'](p, d0), 2), ws=round(st['ws'](p, d0), 3))
    own = g if club else [f]                    # dikhane wale numbers: usi international format ke
    q = lambda s, a: c.execute(s, a).fetchall()
    bat = q(f"select mid,date,venue,sum(ag.runs),sum(balls),sum(outs),sum(f4),sum(f6) from ag join m using(mid) where bat=? and fmt in({qs(own)}) and date<? group by mid,inn order by date desc,inn desc", [p] + own + [until])
    if bat:
        R = sum(x[3] for x in bat); B = sum(x[4] for x in bat); O = sum(x[5] for x in bat); l = bat[:10]
        rr = lambda z: sum(x[3] for x in z) / max(1, len(z))
        vb = [x for x in bat if va(x[2]) == venue]
        by = defaultdict(list); [by[va(x[2])].append(x) for x in bat]
        best = max(((rr(z), k, len(z)) for k, z in by.items() if len(z) >= 3), default=None)
        o['bat'] = dict(i=len(bat), r=R, b=B, o=O, f4=sum(x[6] for x in bat), f6=sum(x[7] for x in bat), c50=sum(50 <= x[3] < 100 for x in bat), c100=sum(x[3] >= 100 for x in bat), hs=max(x[3] for x in bat),
                        last=[x[3] for x in l], rf=round(rr(l), 1), tr=round(rr(l[:5]) / max(8, rr(bat)), 2) if len(bat) > 5 else 1, v=[len(vb), sum(x[3] for x in vb), sum(x[4] for x in vb), sum(x[5] for x in vb)],
                        best=[best[1], best[2], round(best[0], 1)] if best else None)
    bw = q(f"select mid,date,venue,sum(outs),sum(balls),sum(conc) from ag join m using(mid) where bowl=? and fmt in({qs(own)}) and date<? group by mid,inn order by date desc,inn desc", [p] + own + [until])
    if bw:
        w = sum(x[3] for x in bw); b = sum(x[4] for x in bw); r = sum(x[5] for x in bw); l = bw[:10]; vb = [x for x in bw if va(x[2]) == venue]
        rr = lambda z: sum(x[3] for x in z) / max(1, len(z))
        o['bowl'] = dict(i=len(bw), w=w, b=b, r=r, last=[x[3] for x in l], rf=round(rr(l), 2), tr=round((rr(l[:5]) + .3) / (rr(bw) + .3), 2) if len(bw) > 5 else 1, v=[len(vb), sum(x[3] for x in vb), sum(x[4] for x in vb), sum(x[5] for x in vb)], w4=sum(x[3] >= 4 for x in bw))
    # is match mein kya kar sakta hai: haal ki innings zyada wazan, kam data ho to aam player ki taraf khincha hua
    T1, T2 = {'TEST': (50, 100)}.get(f, (30, 50)); W1, W2 = {'TEST': (2, 4)}.get(f, (1, 2)); e = max(2., (st['raw'](p, d0))); wt = lambda x: .5 ** ((d0 - day(x[1])) / 700); K = 8
    sb = sum(map(wt, bat)); pr = lambda n: math.exp(-n / e)
    o['ch'] = [round((sum(wt(x) for x in bat if x[3] >= n) + K * pr(n)) / (sb + K), 3) for n in (T1, T2)]
    if bw or bg:
        lam = max(.05, o['ws']) * .95; po = lambda n: 1 - sum(math.exp(-lam) * lam ** i / math.factorial(i) for i in range(n)); sw = sum(map(wt, bw))
        o['cw'] = [round((sum(wt(x) for x in bw if x[3] >= n) + K * po(n)) / (sw + K), 3) for n in (W1, W2)]
    o['bp'] = [[0, 0, 0] for _ in range(3)]; o['wp'] = [[0, 0, 0] for _ in range(3)]
    for ph, b, r, w in q(f"select ph,sum(balls),sum(ag.runs),sum(outs) from ag join m using(mid) where bat=? and ph<9 and fmt in({qs(g)}) and date<? group by ph", [p] + g + [until]): o['bp'][ph] = [b, r, w]
    for ph, b, r, w in q(f"select ph,sum(balls),sum(conc),sum(outs) from ag join m using(mid) where bowl=? and ph<9 and fmt in({qs(g)}) and date<? group by ph", [p] + g + [until]): o['wp'][ph] = [b, r, w]
    o['vt'] = {t: [b, r, w] for t, b, r, w in q(f"select pl.bg,sum(balls),sum(ag.runs),sum(outs) from ag join m using(mid) join pl on pl.id=ag.bowl where bat=? and bowl>0 and pl.bg is not null and fmt in({qs(g)}) and date<? group by 1", [p] + g + [until])}
    o['vh'] = {t: [b, r, w] for t, b, r, w in q(f"select pl.hand,sum(balls),sum(conc),sum(outs) from ag join m using(mid) join pl on pl.id=ag.bat where bowl=? and bat>0 and pl.hand is not null and fmt in({qs(g)}) and date<? group by 1", [p] + g + [until])}
    return o

def matchups(c, A, B, f, until):
    """[batter,bowler] -> isi tarah ke format ka [ball,run,out] + sab format ka [ball,run,out]"""
    g = GRP[f] if f == 'TEST' else ['ODI', 'T20I', 'T20']; o = {}
    if not A or not B: return o
    for a, b, fm, bl, r, w in c.execute(f"select bat,bowl,fmt,sum(balls),sum(ag.runs),sum(outs) from ag join m using(mid) where bat in({qs(A)}) and bowl in({qs(B)}) and date<? group by 1,2,3", A + B + [until]):
        x = o.setdefault(f'{a}-{b}', [0] * 6)
        for i, v in enumerate((bl, r, w)):
            x[3 + i] += v
            if fm in g: x[i] += v
    return o

def recent_players(c, team, f, until, n=8):
    ms = [r[0] for r in c.execute("select mid from m where fmt=? and (t1=? or t2=?) and date<? order by date desc limit ?", (f, team, team, until, n))]
    w = defaultdict(float)
    for i, m in enumerate(ms):
        for (p,) in c.execute("select p from xi where mid=? and team=?", (m, team)): w[p] += .82 ** i
    return w

def venue_info(c, venue, f, A, B, until):
    names = [venue] + [k for k, v in VALIAS.items() if v == venue]; g = GRP[f]
    def rec(fs, t=None):
        s = f"select date,t1,t2,winner,result,mid,fmt from m where venue in({qs(names)}) and fmt in({qs(fs)}) and date<?" + (" and (t1=? or t2=?)" if t else "") + " order by date desc"
        return c.execute(s, names + fs + [until] + ([t, t] if t else [])).fetchall()
    o = dict(name=venue, fmt=f, teams={})
    for t in (A, B):
        o['teams'][t] = {}
        for lab, fs in (('same', [f]), ('all', ['ODI', 'T20I', 'TEST'])):
            r = rec(fs, t); o['teams'][t][lab] = dict(m=len(r), w=sum(x[3] == t for x in r), l=sum(x[4] == 'win' and x[3] != t for x in r), x=sum(x[4] != 'win' for x in r))
        o['teams'][t]['list'] = [[x[0], x[6], x[2] if x[1] == t else x[1], 'W' if x[3] == t else 'L' if x[4] == 'win' else '-'] for x in rec(['ODI', 'T20I', 'TEST'], t)[:8]]
    ts = defaultdict(lambda: [0, 0])
    for x in rec([f]):
        for t in x[1:3]: ts[t][0] += 1; ts[t][1] += x[3] == t
    o['top'] = sorted(([t, *v] for t, v in ts.items()), key=lambda z: (-z[2], z[1]))[:5]
    al = rec(g); f1 = []; bf = [0, 0]; mids = [x[5] for x in al if x[0] >= '2015']
    for x in al:
        i = c.execute("select team,ag.runs from inn ag where mid=? and inn=1", (x[5],)).fetchone()
        if i and x[4] == 'win':
            if x[0] >= '2015': f1.append(i[1])
            bf[0 if x[3] == i[0] else 1] += 1
    o['avg1'] = round(sum(f1) / len(f1)) if f1 else None; o['n1'] = len(f1); o['bf'] = bf; o['n'] = len(al)
    pt = {}
    for k in range(0, len(mids), 400):
        z = mids[k:k + 400]
        for bg, b, r, w in c.execute(f"select pl.bg,sum(balls),sum(conc),sum(outs) from ag join pl on pl.id=ag.bowl where mid in({qs(z)}) and pl.bg is not null group by 1", z):
            t = 'pace' if bg.startswith('pace') else 'spin'; q = pt.setdefault(t, [0, 0, 0]); q[0] += b; q[1] += r; q[2] += w
    o['type'] = pt; return o

_cache = {}
def analyze(c, fx, until='9999-12-31'):
    f = 'T20I' if fx['fmt'] == 'T20' else fx['fmt']; A, B = fx['a'], fx['b']; venue = va(fx['venue'])
    key = (fx['fmt'], until); st = _cache.get(key) or _cache.setdefault(key, state(c, fx['fmt'], until)); d0 = day(fx['date'][:10])
    out = dict(fx=fx, fmt=f, model={k: MODEL[f][k] for k in ('coef', 'acc', 'n', 'cal')}, latest=c.execute("select max(date) from m where date<?", (until,)).fetchone()[0], teams={}, lg=league(c, f))
    ids = {}
    for t in (A, B):
        rp = recent_players(c, t, 'T20' if fx['fmt'] == 'T20' else f, until); sq = fx.get('squad', {}).get(t); pls = []
        if sq:
            for s in sq:
                s = dict(n=s) if isinstance(s, str) else s; p = find(c, s['n'], t)
                if p: x = player(c, p, f, d0, venue, st, until, fx['fmt'] == 'T20')
                else: x = dict(id=-len(pls) - 1 - (100 if t == B else 0), n=s['n'], bs=PB[f] * .8, ws=.2, bp=[[0, 0, 0]] * 3, wp=[[0, 0, 0]] * 3, vt={}, vh={}, nodata=1)
                x['n'] = s['n']; x.update({k: s[k] for k in ('wk', 'c', 'q', 'role') if k in s}); x['xw'] = round(rp.get(p, 0) + s.get('xi', 0), 2); pls.append(x)
        else:
            for p in sorted(rp, key=lambda z: -rp[z])[:18]: x = player(c, p, f, d0, venue, st, until, fx['fmt'] == 'T20'); x['xw'] = round(rp[p], 2); pls.append(x)
        ids[t] = [x['id'] for x in pls if x['id'] > 0]
        l5 = c.execute("select date,t1,t2,winner,result from m where fmt=? and (t1=? or t2=?) and date<? order by date desc limit 5", (fx['fmt'], t, t, until)).fetchall()
        out['teams'][t] = dict(elo=round(st['elo'][t]), pl=pls, squad=bool(sq), last=[[x[0], x[2] if x[1] == t else x[1], 'W' if x[3] == t else 'L' if x[4] == 'win' else '-'] for x in l5])
    H = st['home'].get(venue) or fx.get('home'); va_, vb = st['VR'][venue, A], st['VR'][venue, B]; h = st['HH'][A, B]
    out['x'] = dict(elo=(st['elo'][A] - st['elo'][B]) / 400, home=(H == A) - (H == B), venue=(va_[0] + 2) / (va_[1] + 4) - (vb[0] + 2) / (vb[1] + 4), h2h=(h[0] + 3) / (h[1] + 6) - .5)
    hh = c.execute("select date,venue,winner,result from m where fmt=? and ((t1=? and t2=?) or (t1=? and t2=?)) and date<? order by date desc", (fx['fmt'], A, B, B, A, until)).fetchall()
    out['h2h'] = dict(n=len(hh), a=sum(x[2] == A for x in hh), b=sum(x[2] == B for x in hh), last=[[x[0], x[1], x[2] or '-'] for x in hh[:5]])
    if f == 'TEST':
        r = c.execute("select result from m where fmt='TEST' and date>'2015' and (t1=? or t2=?) and date<? and venue in (select venue from m where fmt='TEST')", (A, A, until)).fetchall()
        r = [x for x, v in c.execute("select result,venue from m where fmt='TEST' and date>'2015' and date<?", (until,)) if st['home'].get(va(v)) == H]
        out['draw'] = round((sum(x == 'draw' for x in r) + 3) / (len(r) + 20), 3)
    out['mu'] = {**matchups(c, ids[A], ids[B], f, until), **matchups(c, ids[B], ids[A], f, until)}
    out['venue'] = venue_info(c, venue, f, A, B, until)
    out['lt'] = dict(mean=MODEL[f]['mean'], sd=MODEL[f]['sd']) if 'mean' in MODEL[f] else None; out['tl'] = MODEL[f].get('tl')
    return out
