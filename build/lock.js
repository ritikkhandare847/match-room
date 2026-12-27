/* match shuru hone se pehle ka andaza yahan lock hota hai. Shuru hone ke baad kabhi nahi badalta. */
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'data'),P=path.join(__dirname,'../site/snap.json'),Core=require('../site/core.js');
const s=JSON.parse(fs.readFileSync(P)),F=path.join(D,'locks.json'),L=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{},src=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):s,now=+new Date(src.gen);
for(const d of src.fx){const f=d.fx;if(now>=+new Date(f.date))continue;const X=k=>Core.pickXI(d.teams[k],d.fmt,[],[],d.teams[k].fixed),a=X(f.a),b=X(f.b),w=Core.win(d,a,b,0),pk=x=>({bat:Core.topBat(x).slice(0,3).map(p=>p.n),bowl:Core.topBowl(x).filter(p=>Core.canBowl(p,d.fmt)).slice(0,3).map(p=>p.n)});L[f.id]={pa:+w.a.toFixed(3),pb:+w.b.toFixed(3),pk:{[f.a]:pk(a),[f.b]:pk(b)},at:src.gen}}
s.locks=L;fs.writeFileSync(F,JSON.stringify(L));fs.writeFileSync(P,JSON.stringify(s));console.log('lock',Object.keys(L).length);
