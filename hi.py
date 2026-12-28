import json,urllib.request,urllib.parse,re,unicodedata
N=json.load(open('names.json'));q='SELECT ?en ?hi WHERE { ?p wdt:P2697 []; rdfs:label ?hi, ?en. FILTER(LANG(?hi)="hi") FILTER(LANG(?en)="en") }'
r=urllib.request.Request('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(q),headers={'User-Agent':'MatchRoom/1.0 (personal cricket notes; https://github.com/ritikkhandare847/match-room)'})
B=json.load(urllib.request.urlopen(r,timeout=120))['results']['bindings'];P=[(b['en']['value'],b['hi']['value']) for b in B]
print('TOTAL',len(P));M={}
for e,h in P:
    if re.search('[a-zA-Z]',h):continue
    M[e.lower()]=h
T={}
for e,h in P:
    a,b=e.split(),h.split()
    if len(a)==len(b) and not re.search('[a-zA-Z]',h):
        for x,y in zip(a,b):T.setdefault(x.lower(),{}).setdefault(y,0);T[x.lower()][y]+=1
full={n:M[n.lower()] for n in N if n.lower() in M}
tok={}
for n in N:
    if n in full:continue
    for w in n.split():
        k=w.lower()
        if k in T:tok[w]=max(T[k],key=T[k].get)
        else:tok[w]=''
print('FULL',len(full));L=list(full.items())
for i in range(0,len(L),25):print('F|'+'|'.join(a+'='+b for a,b in L[i:i+25]))
L=sorted(tok.items());print('TOK',len(L),'missing',sum(not v for _,v in L))
for i in range(0,len(L),40):print('T|'+'|'.join(a+'='+b for a,b in L[i:i+40]))
