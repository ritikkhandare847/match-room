import json,urllib.request as u
def raw(x):
    try:
        r=u.urlopen(u.Request(x,headers={'User-Agent':'MatchRoom/1.0','Origin':'https://ritikkhandare847.github.io'}),timeout=30);return r.status,r.headers,r.read()
    except Exception as e: return getattr(e,'code',repr(e)),getattr(e,'headers',{}) or {},b''
def g(x): return json.loads(raw(x)[2])
B='https://site.api.espn.com/apis/site/v2/sports/cricket/'
H=g('https://site.api.espn.com/apis/personalized/v2/scoreboard/header?sport=cricket&region=in&lang=en')
E=[(l['id'],e['id'],e['name'],e['date'],e['fullStatus']['type']['description'],e['fullStatus']['type']['state']) for l in H['sports'][0]['leagues'] for e in l['events']]
for e in E: print('EV',e)
for l,e in(('24270','1528713'),('24286','1529240')):
    m=g(B+f'{l}/summary?event={e}');c=m['header']['competitions'][0];print('STATUS',json.dumps(c['status'])[:600])
    for t in c['competitors']: print('COMP',t['team']['displayName'],t.get('score'),t.get('winner'),json.dumps(t.get('linescores'))[:1100])
    for k in('matchcards',): print(k,json.dumps(m[k])[:700])
    print('NOTE',[n['text'] for n in m['notes'] if n['type'] in('toss','result','status')])
    for p in(f'{l}/playbyplay?event={e}',f'{l}/playbyplay?event={e}&page=1',f'{l}/scoreboard?event={e}',f'{l}/scoreboard'):
        s,h,b=raw(B+p);print('GET',p,s,len(b),h.get('access-control-allow-origin'),h.get('cache-control'))
        if s==200:
            j=json.loads(b);print('  keys',list(j));
            q=j.get('commentary') or {};
            if q: print('  ',{k:v for k,v in q.items() if k!='items'});I=q.get('items') or [];print('  n',len(I),json.dumps(I[0])[:1500] if I else '')
