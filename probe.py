import json,urllib.request as u
g=lambda x:json.loads(u.urlopen(u.Request(x,headers={'User-Agent':'MatchRoom/1.0'}),timeout=30).read())
B='https://site.api.espn.com/apis/site/v2/sports/cricket/'
s=g(B+'24286/scoreboard?event=1529240');e=s['events'][0];print('SB n',len(s['events']),list(e));c=e['competitions'][0];print('SB',{k:(v if len(json.dumps(v))<300 else list(v) if isinstance(v,dict) else len(v)) for k,v in c.items()});print('SBC',json.dumps(c['competitors'][1])[:1500])
for l,e in(('24270','1528713'),('24286','1529240')):
    f=g(B+f'{l}/playbyplay?event={e}')['commentary'];p=f['pageCount'];q=g(B+f'{l}/playbyplay?event={e}&page={p}')['commentary']['items'];print('LAST',e,p,len(q))
    for z in q[-2:]:
        z={k:v for k,v in z.items() if k not in('preText','postText','text')};print('IT',json.dumps(z)[:3300])
    for z in q[-14:]: print('B',z.get('period'),json.dumps(z.get('over'))[:330],z.get('scoreValue'),z['playType']['description'],z.get('shortText'),z.get('homeScore'),z.get('awayScore'),z.get('sequence'))
m=g(B+'24270/summary?event=1528713')
for r in m['rosters']:
    for x in r['roster'][:11]:
        print('RS',r['team']['displayName'],x['athlete']['displayName'],[(l['period'],{s['name']:s['displayValue'] for c in l['statistics']['categories'] for s in c['stats'] if s['name'] in('batted','runs','ballsFaced','outs','dismissal','overs','conceded','wickets','inningsBowled')}) for l in x['linescores']])
