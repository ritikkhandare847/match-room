"""Naye match, stadium, squad aur stadium ki photo khud laata hai. Kisi key ki zaroorat nahi.
Match aur time: SportScore. Stadium, squad, kaptaan, keeper: Wikipedia (CC BY-SA 4.0). Photo: Wikimedia Commons. Sirf Python standard library."""
import base64, datetime as D, json, os, re, time, urllib.parse
from zoneinfo import ZoneInfo
import engine as E
UTC = D.timezone.utc; IST = D.timezone(D.timedelta(hours=5.5)); dt = D.datetime.fromisoformat
TEAMS = {'India': 'IND', 'Australia': 'AUS', 'England': 'ENG', 'New Zealand': 'NZ', 'South Africa': 'SA', 'Pakistan': 'PAK', 'Sri Lanka': 'SL', 'Bangladesh': 'BAN', 'West Indies': 'WIN', 'Afghanistan': 'AFG', 'Ireland': 'IRE', 'Zimbabwe': 'ZIM'}
CODE = {**{v: k for k, v in TEAMS.items()}, 'WI': 'West Indies', 'NZL': 'New Zealand', 'RSA': 'South Africa', 'SRI': 'Sri Lanka', 'BD': 'Bangladesh', **{k.upper(): k for k in TEAMS}}
HOURS = {'TEST': 9, 'ODI': 8, 'T20I': 4}; MON = {m: i + 1 for i, m in enumerate('January February March April May June July August September October November December'.split())}
slug = lambda s: re.sub('[^a-z0-9]+', '-', s.lower()).strip('-')
near = lambda a, b: abs((a - b).total_seconds())

def fmt(comp):
    s = comp.lower()
    if re.search(r"women|\bu-?19|under|emerging|sixes|\ba\b|league|lions|legends|practice|warm|hundred|t10", s): return None
    if re.search(r'\btest\b', s): return 'TEST'
    if re.search(r't20|twenty|asia cup', s): return 'T20I'
    if re.search(r'\bodis?\b|one.?day|champions trophy|world cup', s): return 'ODI'

def matches(web, now, days=32):
    """Badi teams ke aane wale aur chalu match"""
    out = []
    for t in TEAMS:
        try: j = json.loads(web('https://sportscore.com/api/widget/team/?' + urllib.parse.urlencode(dict(sport='cricket', slug=slug(t), limit=30, src='match-room'))))
        except Exception as e: print('team nahi mili', t, repr(e)); continue
        for m in j.get('matches') or []:
            a, b, f = m.get('home'), m.get('away'), fmt(m.get('competition') or '')
            if a not in TEAMS or b not in TEAMS or a == b or not f or m.get('status') == 'finished': continue
            w = dt(m['time'])
            if not (now - D.timedelta(days=5 if f == 'TEST' else .4)) < w < now + D.timedelta(days=days): continue
            if any({a, b} == {x['a'], x['b']} and f == x['fmt'] and near(w, x['when']) < 36000 for x in out): continue
            out.append(dict(a=a, b=b, fmt=f, when=w))
    return sorted(out, key=lambda x: x['when'])

# ---------- Wikipedia
def wiki(web, **p):
    time.sleep(1); return json.loads(web('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(dict(format='json', formatversion=2, redirects=1, **p))))
def clean(s):
    s = re.sub(r'<!--.*?-->|<ref[^>/]*/>|<ref.*?</ref>|<s>.*?</s>|<del>.*?</del>', '', s, flags=re.S)
    return re.sub(r'\{\{(?:efn|refn|sfn|dagger|double-dagger)[^{}]*\}\}', '', s, flags=re.I)
def text(s): return re.sub(r"''+|<[^>]+>", '', re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s)).strip()
def teams_in(s): return [CODE[x.strip().upper()] for x in re.findall(r'\{\{\s*(?:cr|cr-rt|flagicon|flag|crw?)\s*\|\s*([^|}]+)', s, re.I) if x.strip().upper() in CODE]

def day(s, near_to):
    """'26–30 December 2026' ya '30 December 2026 – 3 January 2027' ka pehla din"""
    m = re.search(r'(\d{1,2})(?:\s*[–-]\s*\d{1,2})?\s+(' + '|'.join(MON) + r')', s)
    if not m: return None
    L = [D.date(y, MON[m[2]], int(m[1])) for y in (near_to.year - 1, near_to.year, near_to.year + 1)]
    return min(L, key=lambda d: abs((d - near_to).days))

def parse_matches(w, ref):
    out = []
    for h, b in re.findall(r'\n===\s*([^=\n]+?)\s*===\s*\n(.*?)(?=\n==|\Z)', w, flags=re.S):
        T = re.match(r'(?:Only |One-off |\d+\w\w )?(Test|ODI|T20I)\b', text(h))
        g = lambda k: (re.search(r'\n\|\s*' + k + r'\s*=[ \t]*([^\n]*)', b) or [0, ''])[1]
        d = day(text(g('date')), ref)
        if not T or not d: continue
        v = [x.strip() for x in text(g('venue')).split(',') if x.strip()]; pg = re.search(r'\[\[([^\]|]+)', g('venue'))
        out.append(dict(title=text(h), fmt=T[1].upper(), day=d, venue=v, page=pg[1] if pg else None))
    return out

def parse_squads(w):
    """{(team, fmt ya None): [khiladi]}"""
    m = re.search(r'\n==\s*Squads?\s*==\s*\n(.*?)(?=\n==[^=]|\Z)', w, flags=re.S)
    if not m: return {}
    out = {}
    for tb in re.findall(r'\{\|(.*?)\n\|\}', m[1], flags=re.S):
        i = re.search(r'\n\|(?![-}])[^\n]*\n?\s*(?:\{\{[^\n]*\n)?\*', tb)
        if not i: continue
        head, body = tb[:i.start()], tb[i.start():]; T = []; F = []
        for c in re.split(r'\n!|!!', head)[1:]:
            t = teams_in(c); n = re.search(r'colspan\s*=\s*"?(\d+)', c); f = re.search(r'\b(Test|ODI|T20I)', text(re.sub(r'\{\{[^}]*\}\}', '', c)))
            if t: T += [t[0]] * (int(n[1]) if n else 1)
            elif f: F += [f[1].upper()] * (int(n[1]) if n else 1)
        cells = [c for c in re.split(r'\n\|(?![-}])', body)[1:]]
        if len(T) != len(cells): continue
        F = F if len(F) == len(cells) else [None] * len(cells)
        for t, f, c in zip(T, F, cells):
            L = []
            for x in re.findall(r'\*+[ \t]*([^\n*]+)', c):
                k = re.match(r"\s*'*\[\[(?:[^\]|]*\|)?([^\]]+)\]\]'*", x)
                n = k[1] if k else re.sub(r'\(.*', '', text(x))
                n = re.sub(r'\s*\(.*?\)', '', n).strip(" '")
                if not n or len(n) > 40: continue
                z = text(x).lower(); p = dict(n=n)
                if re.search(r'\((?:[^)]*\W)?c(?:\W[^)]*)?\)', z): p['c'] = 1
                if re.search(r'\((?:[^)]*\W)?wk(?:\W[^)]*)?\)', z): p['wk'] = 1
                if n not in [q['n'] for q in L]: L.append(p)
            if L: out[t, f] = L
    return out

def coords(w, city):
    for i, l in re.findall(r"\|\s*label(\d+)\s*=\s*([^\n|]*(?:\|[^\n\]]*\]\])?[^\n|]*)", w):
        if city and city.lower() in text(l).lower():
            m = re.search(r'mark-coord' + i + r'\s*=\s*\{\{Coord\|([^}]*)\}\}', w, re.I)
            z = m and [x for x in m[1].split('|') if x and '=' not in x and ':' not in x]
            try:
                if z and len(z) == 2: return float(z[0]), float(z[1])
            except ValueError: pass

def venue_db(c, name, city, team):
    """Wikipedia ke naam ko apne record ke stadium naam se milana"""
    n = lambda s: re.sub(r"[^a-z ]", '', s.lower()); q = "select venue,coalesce(city,''),count(*),max(date) from m where fmt!='T20' %s group by venue order by max(date) desc"
    w = [x for x in n(name).split() if x not in ('the', 'cricket', 'ground', 'stadium', 'park', 'oval', 'international', 'sports', 'club', 'national', 'association')]
    R = c.execute(q % '').fetchall(); f = [r for r in R if n(r[0].split(',')[0]) == n(name)]; f = [r for r in f if not city or n(city) in n(r[0] + ' ' + r[1])] or [r for r in f if not r[1]]
    if not f and w: f = [r for r in R if all(x in n(r[0]) for x in w) and (not city or n(city) in n(r[0] + ' ' + r[1]))]
    if not f and city:
        f = [r for r in c.execute(q % "and date>'2018' and (t1=? or t2=?)", (team, team)).fetchall() if n(city) in n(r[0] + ' ' + r[1])]
        if len(f) > 1: f = [max(f, key=lambda r: r[2])] if max(r[2] for r in f) > 3 * sorted(r[2] for r in f)[-2] else []
    return f[0][0] if f else None

def series(web, a, b, when):
    """Us series ka Wikipedia page"""
    y = when.year; ok = (f'in {y}', f'in {y - 1}–{y % 100:02d}', f'in {y}–{(y + 1) % 100:02d}')
    dm = lambda t: {'India': 'Indian', 'Australia': 'Australian', 'England': 'English', 'South Africa': 'South African', 'Pakistan': 'Pakistani', 'Sri Lanka': 'Sri Lankan', 'Bangladesh': 'Bangladeshi', 'West Indies': 'West Indian', 'Afghanistan': 'Afghan', 'Ireland': 'Irish', 'Zimbabwe': 'Zimbabwean'}.get(t, t)
    q = [f"{dm(x)} cricket team in {'the ' if z == 'West Indies' else ''}{z} {o}" for x, z in ((b, a), (a, b)) for o in ok]
    T = [p['title'] for p in wiki(web, action='query', titles='|'.join(q))['query']['pages'] if not p.get('missing')]
    if not T: T = [x['title'] for x in wiki(web, action='query', list='search', srsearch=f'intitle:"cricket team in" "{a}" "{b}" {when.year} -intitle:women', srlimit=20, srprop='')['query']['search']]
    print('series', a, b, T[:4])
    for t in T:
        if "women" in t.lower() or ' A cricket' in t or not t.endswith(ok): continue
        w = clean(wiki(web, action='parse', prop='wikitext', page=t)['parse']['wikitext'])
        n = [text(x) for x in re.findall(r'\|\s*team[12]_name\s*=\s*([^\n]*)', w)]
        if {a, b} <= set(n): yield t, w

def place(web, city, country):
    r = json.loads(web('https://geocoding-api.open-meteo.com/v1/search?count=5&name=' + urllib.parse.quote(city))).get('results') or []
    return next((g for g in r if g.get('country') == country), r[0] if r else None)

def good(c, t, L):
    """Squad tabhi maano jab ginti sahi ho aur zyada tar naam hamare record mein milein"""
    return L and 11 <= len(L) <= 24 and sum(E.find(c, p['n'], t) is not None for p in L) >= .75 * len(L)

def fixtures(F, web, now, c):
    G = {f['venue']: f for f in F if f.get('lat')}; M = matches(web, now); P = {}
    print('score service par match:', len(M))
    if not M: return F
    # match ki taareekh ya time badla ho to wahi pakdo
    for m in M:
        w = m['when']; o = next((f for f in F if {f['a'], f['b']} == {m['a'], m['b']} and f['fmt'] == m['fmt'] and near(dt(f['date']), w) < 86400), None)
        key = frozenset((m['a'], m['b'])); pg = None
        if key not in P:
            P[key] = []
            try: P[key] = list(series(web, m['a'], m['b'], w))
            except Exception as e: print('wiki nahi mila', m['a'], m['b'], repr(e))
        mt = None
        for t, x in P[key]:
            L = [z for z in parse_matches(x, w.date()) if z['fmt'] == m['fmt'] and abs((z['day'] - w.date()).days) <= 1]
            if L:
                k = min(L, key=lambda z: near(D.datetime.combine(z['day'], D.time(8), UTC), w)); pg = x; ttl = t; mt = k; break
        if o and o.get('auto') and mt and mt['venue'] and o['venue'].startswith('Stadium abhi'): F.remove(o); o = None
        if not o:
            home = m['a']; v = mt['venue'] if mt else []; city = v[-1] if len(v) > 1 else ''
            if mt and not re.search(r' in (?:the )?' + re.escape(home) + ' in ', ttl): home = m['b'] if re.search(r' in (?:the )?' + re.escape(m['b']) + ' in ', ttl) else ''
            vn = (v and venue_db(c, v[0], city, home or m['a'])) or ', '.join(v) or f"Stadium abhi pata nahi, {m['a']}"
            o = dict(id=slug(f"{m['a']}-{m['b']}-{m['fmt']}-{w.date()}"), date=w.astimezone(IST).isoformat(), hours=HOURS[m['fmt']], fmt=m['fmt'], a=m['a'], b=m['b'], venue=vn, title=mt['title'] if mt else {'TEST': 'Test'}.get(m['fmt'], m['fmt']), auto=1)
            if home: o['home'] = home
            if v:
                xy = coords(pg, city) or ((G[vn]['lat'], G[vn]['lon']) if vn in G else None)
                try:
                    g = place(web, city or v[0], home) if city else None
                    if g: xy = xy or (g['latitude'], g['longitude']); o['tz'] = ZoneInfo(g['timezone']).utcoffset(w.replace(tzinfo=None)).total_seconds() / 3600
                except Exception as e: print('jagah nahi mili', city, repr(e))
                if xy: o['lat'], o['lon'] = xy; o.setdefault('tz', round(xy[1] / 15 * 2) / 2)
                if mt.get('page'): o['wp'] = mt['page']
            F.append(o); print('naya match:', o['id'], '|', o['title'], '|', vn, '| tz', o.get('tz'))
        elif now < w and near(dt(o['date']), w) >= 7200: print('time badla', o['id'], w); o['date'] = w.astimezone(IST).isoformat()
        if mt and mt.get('page') and not o.get('wp'): o['wp'] = mt['page']
        if mt and len(mt['venue']) > 1: o.setdefault('city', mt['venue'][-1])
        if o.get('auto') and 'tz' not in o and mt and len(mt['venue']) > 1:   # pichhli baar jagah nahi mili thi
            try:
                g = place(web, mt['venue'][-1], o.get('home', ''))
                if g: o.setdefault('lat', g['latitude']); o.setdefault('lon', g['longitude']); o['tz'] = ZoneInfo(g['timezone']).utcoffset(w.replace(tzinfo=None)).total_seconds() / 3600; print('jagah mil gayi', o['id'], o['tz'])
            except Exception as e: print('jagah nahi mili', o['id'], repr(e))
        # squad: match shuru hone se pehle tak taaza
        if pg and now < w or pg and not o.get('squad'):
            S = parse_squads(pg)
            for t in (o['a'], o['b']):
                L = S.get((t, o['fmt'])) or S.get((t, None)); old = (o.get('squad') or {}).get(t)
                if old and any(p.get('xi') for p in old if isinstance(p, dict)): continue
                if good(c, t, L):
                    if [p['n'] for p in L] != [p['n'] if isinstance(p, dict) else p for p in old or []]: print('squad', o['id'], t, len(L), 'kaptaan', [p['n'] for p in L if p.get('c')], 'keeper', [p['n'] for p in L if p.get('wk')])
                    o.setdefault('squad', {})[t] = L
                elif L and not old: print('squad chhoda', o['id'], t, len(L), [p['n'] for p in L if E.find(c, p['n'], t) is None])
    # jo match hat gaya ho (radd ya taareekh badli) use hatao, par sirf khud joda hua aur abhi shuru na hua
    got = lambda f: any({f['a'], f['b']} == {m['a'], m['b']} and f['fmt'] == m['fmt'] and near(dt(f['date']), m['when']) < 86400 for m in M)
    F = [f for f in F if not (f.get('auto') and now < dt(f['date']) and not got(f) and len(M) > 5)]
    return sorted(F, key=lambda f: dt(f['date']))

# ---------- stadium ki photo
# haath se chuni hui asli cricket photo (Wikipedia par wahan football ki photo lagi hai)
PICK = {'Melbourne Cricket Ground': 'Boxing_Day_Test_2024_panorama_full.jpg'}
pk = lambda v: 'v3-' + slug(v)[:40]
def trim(b):
    """Beech ka hissa (phone ke hisaab se), 1200 pixel uncha, halki file. Pillow na ho to jaisi hai waisi."""
    try:
        import io; from PIL import Image
        m = Image.open(io.BytesIO(b)).convert('RGB'); w, h = m.size; W = min(w, int(h * 1.25)); m = m.crop(((w - W) // 2, 0, (w + W) // 2, h)); m.thumbnail((1500, 1200)); o = io.BytesIO(); m.save(o, 'JPEG', quality=82, optimize=True, progressive=True); return o.getvalue()
    except Exception as e: print('photo kaati nahi', repr(e)); return b
def photos(F, st, web, site, have):
    """Sirf CC / public domain photo, banane wale ke naam ke saath. Ek baar laakar state mein rakhi jaati hai."""
    S = st.setdefault('photos', {}); cr = {}; n = 0
    for f in F:
        v = f['venue']; k = pk(v)
        if not f.get('wp') or any(x in v for x in have): continue
        if k not in S and n < 10:
            n += 1
            try:
                p = PICK.get(v) or wiki(web, action='query', prop='pageimages', piprop='name', titles=f['wp'])['query']['pages'][0].get('pageimage'); S[k] = {}
                if p and re.search(r'\.jpe?g$', p, re.I):
                    i = json.loads(web('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(action='query', format='json', formatversion=2, prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=3840 if p in PICK.values() else 1920, titles='File:' + p))))['query']['pages'][0]['imageinfo'][0]
                    x = i['extmetadata']; lic = x.get('LicenseShortName', {}).get('value', ''); by = re.sub(r'\s+', ' ', re.sub('<[^>]+>', '', x.get('Artist', {}).get('value', ''))).strip()[:60]
                    if re.match(r'CC|Public|PD', lic) and 'NC' not in lic and 'ND' not in lic and i['width'] >= 900 and 1.15 < i['width'] / i['height'] < 3:
                        time.sleep(3); b = trim(web(i['thumburl']))
                        if len(b) < 1500000: S[k] = dict(b=base64.b64encode(b).decode(), f=p, c=f'{by or "Wikimedia"}, {lic}')
                print('photo', v, S[k].get('f'), S[k].get('c'))
            except Exception as e: S.pop(k, None); print('photo nahi mili', v, repr(e))
        if S.get(k, {}).get('b'):
            open(os.path.join(site, 'img', k + '.jpg'), 'wb').write(base64.b64decode(S[k]['b'])); f['ph'] = [k, S[k]['f']]; cr[k] = S[k]['c']
    for k in [k for k in S if k not in {pk(f['venue']) for f in F}]: del S[k]
    return cr
