"""Naye match Cricsheet se laata hai (free, ODC-By). Chalao: python3 update.py"""
import io, json, os, ssl, zipfile, urllib.request, datetime as D
from collections import defaultdict
import engine
URL = 'https://cricsheet.org/downloads/'
NOT_BOWLER = {'run out', 'retired hurt', 'retired out', 'retired not out', 'obstructing the field', 'timed out', 'handled the ball', 'hit the ball twice'}
CTX = ssl.create_default_context()
if os.path.exists('/etc/ssl/cert.pem'): CTX.load_verify_locations('/etc/ssl/cert.pem')   # macOS Python ke liye
UA = {'User-Agent': 'CricketMatchRoom/1.0 (personal desktop use)'}
def web(url, timeout=30): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout, context=CTX).read()
def fetch(name): return web(URL + name, 180)
def fmt_of(i):
    t = i.get('match_type'); intl = i.get('team_type') == 'international'
    return 'TEST' if t == 'Test' else 'ODI' if t == 'ODI' else ('T20I' if intl else 'T20') if t in ('T20', 'IT20') else None
def phase(f, o): a, b = {'TEST': (30, 80), 'ODI': (10, 40)}.get(f, (6, 15)); return 0 if o < a else 1 if o < b else 2
def add(c, mid, j):
    i = j['info']; f = fmt_of(i)
    if i.get('gender') != 'male' or not f: return False
    date = str(i['dates'][0]); t1, t2 = i['teams'][:2]; o = i.get('outcome', {}); reg = i.get('registry', {}).get('people', {})
    for (old,) in c.execute("select mid from m where mid like 'P-%' and fmt=? and t1 in(?,?) and t2 in(?,?) and abs(julianday(date)-julianday(?))<=1", (f, t1, t2, t1, t2, date)).fetchall():
        for t in ('m', 'inn', 'xi', 'ag'): c.execute(f'delete from {t} where mid=?', (old,))
    for t in ('m', 'inn', 'xi', 'ag'): c.execute(f'delete from {t} where mid=?', (mid,))
    ids = {}
    def pid(n):
        if n not in ids:
            k = reg.get(n, 'n:' + n); r = c.execute('select id from pl where pid=?', (k,)).fetchone()
            ids[n] = r[0] if r else c.execute('insert into pl(pid,name,short) values(?,?,?)', (k, n, n)).lastrowid
        return ids[n]
    v = i.get('venue', ''); city = i.get('city') or ''
    # ek hi stadium ke alag naam: pehle se maujood naam se milao
    r = c.execute("select venue,count(*) n from m where venue like ? and (city=? or ?='') group by 1 order by n desc limit 1", (v.split(',')[0] + '%', city, city)).fetchone()
    v = r[0] if r else (f'{v}, {city}' if city and city not in v else v)
    c.execute('insert into m values(?,?,?,?,?,?,?,?,?,?,?,?,?)', (mid, date, f, i.get('event', {}).get('name') if isinstance(i.get('event'), dict) else None, v, city, t1, t2, i.get('toss', {}).get('winner'), i.get('toss', {}).get('decision'), o.get('winner'), 'win' if o.get('winner') else o.get('result'), o.get('method')))
    for t, ps in i.get('players', {}).items(): c.executemany('insert into xi values(?,?,?)', [(mid, t, pid(p)) for p in ps])
    n = 0
    for inn in j.get('innings', []):
        if inn.get('super_over'): continue
        n += 1; A = defaultdict(lambda: [0] * 7); R = [0, 0, 0]
        for ov in inn.get('overs', []):
            for b in ov['deliveries']:
                ex = b.get('extras', {}); wd = ex.get('wides', 0); nb = ex.get('noballs', 0); r = b['runs']['batter']
                a = A[pid(b['batter']), pid(b['bowler']), phase(f, ov['over'])]
                a[0] += not wd; a[1] += r; a[3] += r + wd + nb; a[4] += (not wd and r == 0); a[5] += r == 4; a[6] += r == 6
                R[0] += b['runs']['total']; R[2] += not (wd or nb)
                for w in b.get('wickets', []):
                    if w['kind'] not in ('retired hurt', 'retired not out'): R[1] += 1
                    if w['kind'] not in NOT_BOWLER and w['player_out'] == b['batter']: a[2] += 1
        c.execute('insert into inn values(?,?,?,?,?,?)', (mid, n, inn['team'], *R))
        c.executemany('insert into ag values(?,?,?,?,?,?,?,?,?,?,?,?)', [(mid, n, *k, *v) for k, v in A.items()])
    return True
def load_zip(c, raw, since=None):
    z = zipfile.ZipFile(io.BytesIO(raw)); k = 0; have = {r[0] for r in c.execute('select mid from m')}
    for nm in z.namelist():
        mid = nm.rsplit('/', 1)[-1][:-5]
        if nm.endswith('.json') and mid not in have:
            try: k += add(c, mid, json.loads(z.read(nm)))
            except (KeyError, IndexError, ValueError) as e: print('chhoda', nm, e)
    c.commit(); return k
def run():
    c = engine.con(); last = c.execute("select max(date) from m where mid not like 'P-%'").fetchone()[0]; gap = (D.date.today() - D.date.fromisoformat(last)).days
    files = ['recently_played_30_json.zip'] if gap <= 25 else ['odis_male_json.zip', 't20s_male_json.zip', 'tests_male_json.zip', 'recently_played_30_json.zip']
    n = sum(load_zip(c, fetch(f)) for f in files); engine._cache.clear()
    return dict(new=n, latest=c.execute('select max(date) from m').fetchone()[0])
if __name__ == '__main__': print(run())
