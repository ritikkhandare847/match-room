"""Har 30 minute: khabar. Din mein ek baar: naye match ka record. Phir poora analysis dobara. Sirf Python standard library."""
import json, os, re, sys, time, lzma, datetime as D, urllib.request, urllib.parse, xml.etree.ElementTree as X
from email.utils import parsedate_to_datetime
H = os.path.dirname(os.path.abspath(__file__)); DT = os.path.join(H, 'data'); OUT = os.path.join(H, '..', 'site', 'snap.json')
sys.path.insert(0, H)
if not os.path.exists(f'{DT}/core.db'): open(f'{DT}/core.db', 'wb').write(lzma.open(f'{DT}/core.db.xz').read())
import engine as E, update, auto
J = lambda f, d=None: json.load(open(f'{DT}/{f}')) if os.path.exists(f'{DT}/{f}') else d
now = D.datetime.now(D.timezone.utc); dt = D.datetime.fromisoformat
def web(u, t=30): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'MatchRoom/1.0 (personal cricket notes; https://github.com/ritikkhandare847/match-room)'}), timeout=t).read()

def cards(F, st):
    """Score service match khatam hone ke thodi der baad scorecard hata deti hai, isliye chalte match ka scorecard yahan rakhte hain."""
    C = {**J('cards.json', {}), **st.get('cards', {})}; g = lambda t: re.sub('[^a-z]+', '-', t.lower())
    for f in F:
        h = (now - dt(f['date'])).total_seconds() / 3600
        if not 0 < h < (125 if f['fmt'] == 'TEST' else 12): continue
        try:
            m = json.loads(web('https://sportscore.com/api/widget/match/?' + urllib.parse.urlencode(dict(sport='cricket', slug=g(f['a']) + '-vs-' + g(f['b']), src='match-room')))).get('match') or {}
            i = (m.get('scorecard') or {}).get('innings')
            ok = {m.get('home'), m.get('away')} == {f['a'], f['b']} and 'women' not in m.get('competition', '').lower() and abs((dt(m['time']) - dt(f['date'])).total_seconds()) < 43200
            print('scorecard', f['id'], ok, len(i or []))
            if ok and i: C.pop(f['id'], None); C[f['id']] = i
        except Exception as e: print('scorecard nahi mila', f['id'], repr(e))
    C = dict(list(C.items())[-8:]); st['cards'] = C; return C

def fixtures(F, key):
    """Key ho to India ke agle 30 din ke naye match khud jodta hai (din mein ek baar, kharcha kam)."""
    st = J('fixcheck.json', {}); 
    if not key or time.time() - st.get('t', 0) < 72000: return F
    api = lambda p, **a: json.loads(web('https://api.cricapi.com/v1/' + p + '?' + urllib.parse.urlencode(dict(apikey=key, **a))))
    new = []
    for o in range(0, 100, 25):
        r = api('matches', offset=o); l = r.get('data') or []; new += l
        if r.get('status') != 'success' or len(l) < 25: break
    json.dump(dict(t=time.time()), open(f'{DT}/fixcheck.json', 'w')); C = {'odi': ('ODI', 8), 't20': ('T20I', 4), 't20i': ('T20I', 4), 'test': ('TEST', 7)}
    G = {f['venue']: f for f in F}; c = E.con()
    for m in new:
        t = [x.strip() for x in m.get('teams') or []]; f = C.get(str(m.get('matchType')).lower())
        if len(t) != 2 or 'India' not in t or not f or m.get('matchEnded') or not m.get('dateTimeGMT'): continue
        b = [x for x in t if x != 'India'][0]; when = dt(m['dateTimeGMT'].rstrip('Z')).replace(tzinfo=D.timezone.utc)
        if not c.execute("select 1 from m where fmt=? and (t1=? or t2=?) limit 1", (f[0], b, b)).fetchone() or not 0 < (when - now).days + 1 <= 30: continue
        if any({x['a'], x['b']} == {'India', b} and abs((dt(x['date']) - when).total_seconds()) < 86400 for x in F): continue
        v = m.get('venue') or ''; k = v.split(',')[0].strip(); r = c.execute('select venue from m where venue like ? order by date desc limit 1', (k + '%',)).fetchone(); v = r[0] if r else v
        q = dict(id=re.sub(r'\W+', '-', f"{b}-{f[0]}-{when.date()}".lower()), date=when.astimezone(D.timezone(D.timedelta(hours=5.5))).isoformat(), hours=f[1], fmt=f[0], a='India', b=b, venue=v, title=(re.findall(r'(\d+\w\w (?:Test|ODI|T20I?))', m.get('name') or '') or [f[0]])[0])
        try:
            place = v.split(',')[-1].strip(); g = json.loads(web('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + urllib.parse.quote(place)))['results'][0]; q.update(lat=g['latitude'], lon=g['longitude'])
        except Exception as e: print('jagah nahi mili', v, e)
        if v in G and G[v].get('lat'): q.update(lat=G[v]['lat'], lon=G[v]['lon'])
        F.append(q); print('naya match', q['id'])
    F.sort(key=lambda f: dt(f['date'])); json.dump(F, open(f'{DT}/fixtures.json', 'w'), indent=1, ensure_ascii=False); return F

OUTW = r"(?:ruled out|to miss|misses|will miss|set to miss|out of (?:the )?(?:series|match|test|odi|t20i|squad|tour)|withdrawn|sidelined|unavailable)"
DOUBT = r"(?:injur|doubt|spasm|niggle|strain|fitness|unlikely|hamstring|concussion|scan|illness|rested|sore)"
OKW = r"\b(?:fit again|cleared|recover(?:s|ed)|returns?|back in|declared fit|passes fitness|available again)\b"
def heads(q):
    r = X.fromstring(web('https://news.google.com/rss/search?hl=en-IN&gl=IN&ceid=IN:en&q=' + urllib.parse.quote(q))); o = []
    for i in r.iter('item'):
        try: o.append(dict(t=re.sub(r' - [^-]*$', '', i.findtext('title')), s=i.findtext('source') or '', u=i.findtext('link'), d=parsedate_to_datetime(i.findtext('pubDate')).astimezone(D.timezone.utc)))
        except Exception: pass
    return o
def scan(R, news):
    """Khabar ki headline mein player ka poora naam + uske turant baad chot/bahar wale shabd."""
    fl = {}; ns = []; seen = set()
    for r in R:
        fx = r['fx']; got = {}
        if not -432000 < (dt(fx['date']) - now).total_seconds() < 20 * 86400: continue
        pool = [n for n in news if n['q'] in (fx['a'], fx['b'])]
        for n in pool:
            if re.search(r'\bwomen|\bU-?19|under-19|india a\b', n['t'], re.I): continue
            for t in (fx['a'], fx['b']):
                for p in r['teams'][t]['pl']:
                    m = re.search(re.escape(p['n']) + r"(?:'s)?([^;:|]{0,45})", n['t'], re.I)
                    if not m: continue
                    z = m[1]; k = 'ok' if re.search(OKW, z, re.I) else 'out' if re.search(OUTW, z, re.I) else 'doubt' if re.search(DOUBT, z, re.I) else None
                    if k: got.setdefault(p['id'], []).append((n['d'], k, n))
        o = {}
        for i, l in got.items():
            l.sort(key=lambda x: x[0], reverse=True)
            if l[0][1] == 'ok': continue
            last = next((d for d, k, _ in l if k == 'ok'), D.datetime.min.replace(tzinfo=D.timezone.utc)); q = [x for x in l if x[0] > last]
            o[i] = dict(t=q[0][2]['t'][:120], u=q[0][2]['u'], out=len({x[2]['s'] for x in q if x[1] == 'out'}) >= 2)
            for _, _, n in q[:2]:
                if (fx['id'], n['t']) not in seen: seen.add((fx['id'], n['t'])); ns.append(dict(t=f"{n['t']} ({n['s']})", u=n['u'], d=n['d'].isoformat(), fx=[fx['id']]))
        if o: fl[fx['id']] = o
    return fl, ns

def nrm(s):
    s = re.sub(r'\(.*?\)|[*†.]', '', s.lower()).replace('oo', 'u').replace('th', 't').replace('chakara', 'chakra')
    return re.sub(r'\s+', ' ', re.sub(r'(.)\1', r'\1', s)).strip()
def same(a, b):
    a, b = nrm(a), nrm(b)
    if a == b: return True
    x, y = a.split(), b.split()
    if not x or not y or x[-1] != y[-1]: return False
    if len(x) < 2 or len(y) < 2: return True
    f, g = x[0], y[0]
    return (len(f) > 2 and f in y) or (len(g) > 2 and g in x) or (f[0] == g[0] and (len(f) < 3 or len(g) < 3 or f[:3] == g[:3]))

def xis(F, st):
    """Asli playing 11 (ESPN ka khula data, bina key). Toss ho chuka ho aur dono team ke poore 11 mile tabhi maante hain."""
    X = st.setdefault('xi', {}); V = st.setdefault('ev', {}); H = None
    for f in F:
        h = (now - dt(f['date'])).total_seconds() / 3600; i = f['id']
        if i in X or not -.8 < h < (120 if f['fmt'] == 'TEST' else 30): continue
        try:
            if i not in V:
                H = H or json.loads(web('https://site.api.espn.com/apis/personalized/v2/scoreboard/header?sport=cricket&region=in&lang=en'))
                for l in H['sports'][0]['leagues']:
                    for e in l.get('events') or []:
                        n = {c.get('displayName') for c in e.get('competitors') or []}
                        if str((e.get('class') or {}).get('internationalClassId')) in '123' and {f['a'], f['b']} <= n and abs((dt(e['date'].replace('Z', '+00:00')) - dt(f['date'])).total_seconds()) < 43200: V[i] = [l['id'], e['id']]
                if i not in V: print('ESPN par match nahi mila', i); continue
            m = json.loads(web(f'https://site.api.espn.com/apis/site/v2/sports/cricket/{V[i][0]}/summary?event={V[i][1]}'))
            if not any(n.get('type') == 'toss' for n in m.get('notes') or []): print('toss abhi nahi', i); continue
            o = {}
            for r in m.get('rosters') or []:
                L = [dict(n=x['athlete']['displayName'], c=int(bool(x.get('captain'))), wk=int((x.get('position') or {}).get('id') == 'WK'), r=((x['athlete'].get('position') or {}).get('name') or '')) for x in r.get('roster') or [] if x.get('starter')]
                if len(L) == 11: o[r['team']['displayName']] = L
            if not {f['a'], f['b']} <= set(o): print('poori 11 nahi', i, {k: len(v) for k, v in o.items()}); continue
            X[i] = {t: o[t] for t in (f['a'], f['b'])}; print('ASLI 11', i, {t: [p['n'] for p in L] for t, L in X[i].items()})
        except Exception as e: print('playing 11 nahi mili', i, repr(e))
    ids = {f['id'] for f in F}
    for d in (X, V):
        for k in [k for k in d if k not in ids]: del d[k]
    # jo 11 mein hai par squad mein nahi tha use jodo, taaki uska bhi analysis bane
    for f in F:
        for t, L in X.get(f['id'], {}).items():
            sq = [dict(n=p) if isinstance(p, str) else p for p in (f.get('squad') or {}).get(t) or []]; hit = set()
            for p in L:
                k = next((q for q in sq if nrm(q['n']) == nrm(p['n']) and id(q) not in hit), None) or next((q for q in sq if same(q['n'], p['n']) and id(q) not in hit), None)
                if not k: k = dict(n=p['n']); sq.append(k); print('squad mein joda', f['id'], t, p['n'])
                hit.add(id(k)); k['xi'] = 9; p['n'] = k['n']
                for z in ('c', 'wk'):
                    if p[z]: k[z] = 1
            for q in sq:
                if id(q) not in hit: q['xi'] = 0; q.pop('c', None)
            f.setdefault('squad', {})[t] = sq
    return X

def rain(F, st):
    """Match ke ghanton ka mausam, sab phone ke liye ek hi. Barish ka asar match shuru hote hi jam jaata hai."""
    W = st.setdefault('wet', {}); R = {}
    for f in F:
        s = dt(f['date']); T = f['fmt'] == 'TEST'
        if f.get('lat') is None or s - now > D.timedelta(days=9.5) or now > s + D.timedelta(days=5 if T else .5): continue
        try: ts = json.loads(web(f"https://api.met.no/weatherapi/locationforecast/2.0/compact?lat={f['lat']:.3f}&lon={f['lon']:.3f}"))['properties']['timeseries']
        except Exception as e: print('mausam nahi mila', f['id'], repr(e)); continue
        r = []
        for x in ts:
            t = dt(x['time'].replace('Z', '+00:00')); h = (t - s).total_seconds() / 3600; d = x['data']; q = d['instant']['details']; a, b = d.get('next_1_hours'), d.get('next_6_hours')
            if not (-1 <= h < 120 and h % 24 <= f['hours'] and t > now - D.timedelta(hours=1) if T else -1 <= h <= f['hours']): continue
            r.append([t.isoformat(), q['air_temperature'], q['relative_humidity'], q['cloud_area_fraction'], q['wind_speed'], (a['details'].get('precipitation_amount', 0) if a else (b or {}).get('details', {}).get('precipitation_amount', 0) / 6)])
        if r: R[f['id']] = r[:24]
        if now < s or f['id'] not in W: W[f['id']] = round(min(.25, sum(x[5] for x in r[:24]) / 40), 4)
    for k in [k for k in W if k not in {f['id'] for f in F}]: del W[k]
    return W, R

def main():
    s = J('static.json'); st = J('state.json', {}); F = J('fixtures.json')
    if time.time() - st.get('data', 0) > 72000:
        try: print('record', update.run()); st['data'] = time.time()
        except Exception as e: print('record update nahi hua:', repr(e))
    c = E.con(); n0 = len(F)
    if time.time() - st.get('auto4', 0) > 10000:
        try:
            G = auto.fixtures(json.loads(json.dumps(F)), web, now, c)
            if len(G) >= n0 - 2: F = G; st['auto4'] = time.time(); json.dump(F, open(f'{DT}/fixtures.json', 'w'), indent=1, ensure_ascii=False)
        except Exception as e: print('naye match nahi mile:', repr(e))
    live = [f for f in F if (dt(f['date']) - now).total_seconds() > (-9 * 86400 if f['fmt'] == 'TEST' else -5 * 86400)][:24]   # khatam match kuch din rehta hai taaki app der se khule tab bhi result mile
    R = []; news = []
    try: cr = auto.photos(live, st, web, os.path.join(H, '..', 'site'), ['Maharashtra', 'Eden Gardens', 'Rajiv Gandhi International Stadium', 'Wankhede', 'Vidarbha', 'Chidambaram', 'Barsapara', 'JSCA', 'Narendra', 'SuperSport'])
    except Exception as e: cr = {}; print('photo:', repr(e))
    # stadium ki sahi jagah: Wikipedia ke stadium page se, taaki mausam usi maidan ka ho
    geo = st.setdefault('geo', {})
    for f in live:
        w = f.get('wp')
        if not w: continue
        if w not in geo:
            try:
                g = (auto.wiki(web, action='query', prop='coordinates', titles=w)['query']['pages'][0].get('coordinates') or [None])[0]
                geo[w] = [g['lat'], g['lon']] if g else None; print('stadium ki jagah', w, geo[w])
            except Exception as e: print('jagah nahi mili', w, repr(e))
        g = geo.get(w)
        if g and (f.get('lat') is None or abs(g[0] - f['lat']) + abs(g[1] - f['lon']) < 1.5): f['lat'], f['lon'] = g
    XI = xis(live, st)
    for f in live:
        try:
            r = E.analyze(c, f)
            for t, L in XI.get(f['id'], {}).items():
                k = [p['id'] for p in r['teams'][t]['pl'] if p['n'] in {q['n'] for q in L}]
                if len(k) == 11: r['teams'][t]['fixed'] = k
            if all(len(r['teams'][t]['pl']) >= 11 for t in (f['a'], f['b'])): R.append(r)
            else: print('khiladi kam, chhoda', f['id'])
        except Exception as e: print('analysis nahi bana', f['id'], repr(e))
    soon = {t for f in live if (dt(f['date']) - now).days < 20 for t in (f['a'], f['b'])}
    for t in sorted(soon):
        try: news += [dict(h, q=t) for h in heads(f'{t} cricket (injury OR "ruled out" OR squad) when:6d') if (now - h['d']).days < 7]
        except Exception as e: print('khabar nahi mili', t, repr(e))
    if news: st['news'] = [{**n, 'd': n['d'].isoformat()} for n in news]
    else: news = [{**n, 'd': dt(n['d'])} for n in st.get('news', [])]
    fl, ns = scan(R, news); ns.sort(key=lambda n: n['d'], reverse=True)
    old = [n for n in s['news'] if (now.date() - D.date.fromisoformat(n['d'])).days < 10]
    res = []
    for f in F:
        d = f['date'][:10]; r = c.execute("select winner,result from m where fmt=? and ((t1=? and t2=?) or (t1=? and t2=?)) and abs(julianday(date)-julianday(?))<=1", (f['fmt'], f['a'], f['b'], f['b'], f['a'], d)).fetchone()
        if r: res.append([f['id'], r[0] or r[1]])
    LM = J('live.json')
    for d in R + [s['demo']['a']]:
        m = LM.get(d['fmt'])
        if m: v = m['v'].get(d['fx']['venue']) or m['v'].get(d['venue']['name']) or [0, 0]; d['lv'] = dict(c1=m['c1'], c2=m['c2'], base=m['base'], par=round((v[0] * v[1] + m['yr'] * 6) / (v[0] + 6), 1))
    WET, ROWS = rain([d['fx'] for d in R], st)
    json.dump(dict(wet=WET, rows=ROWS, results=J('results.json', {}).get('RES', {}), won=J('results.json', {}).get('WON', {}), xi=XI, ev=st.get('ev', {}), cards=cards(F, st), done=J('done.json', []), gen=now.isoformat(), ballTo=c.execute('select max(date) from m').fetchone()[0], fx=R, news=ns[:40] + old, flags=fl, res=res, demo=s['demo'], credit={**s['credit'], **cr}), open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(st, open(f'{DT}/state.json', 'w')); print('ban gaya', len(R), 'match,', len(news), 'khabar,', sum(map(len, fl.values())), 'player par shak')
if __name__ == '__main__': main()
