import json,urllib.request as u
g=lambda x:json.loads(u.urlopen(u.Request(x,headers={'User-Agent':'MatchRoom/1.0'}),timeout=30).read())
H=g('https://site.api.espn.com/apis/personalized/v2/scoreboard/header?sport=cricket&region=in&lang=en')
E=[(l['id'],e['id'],e['name'],e.get('summary'),e['fullStatus']['type']['description'],e['fullStatus']['type']['state']) for l in H['sports'][0]['leagues'] for e in l['events']]
for e in E: print('EV',e)
n=0
for e in sorted(E,key=lambda e:(e[5]!='in',e[4]=='Stumps')):
    if n>5 or e[5]!='in': continue
    n+=1
    m=g(f'https://site.api.espn.com/apis/site/v2/sports/cricket/{e[0]}/summary?event={e[1]}');print('==',e[2],e[4],list(m))
    c=m['header']['competitions'][0];print(' ST',json.dumps(c['status'])[:500])
    for r in m['rosters']:
        for x in r.get('roster',[]):
            b=[q.get('statistics',{}).get('batting',{}) for l in x.get('linescores',[]) for q in l.get('linescores',[])];w=[q.get('statistics',{}).get('bowling',{}) for l in x.get('linescores',[]) for q in l.get('linescores',[])]
            a=[(z.get('active'),z.get('activeName')) for z in b+w if z.get('activeName')]
            if x.get('active') or a: print('  ',r['team']['displayName'],x['athlete']['displayName'],x.get('active'),x.get('activeName'),a)
