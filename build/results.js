/* App ka apna code yahan ek baar chalta hai aur khatam match ka hisaab nikaal kar online rakhta hai. Har phone wahi dikhata hai. */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),SITE=path.join(__dirname,'../site'),RF=path.join(__dirname,'data/results.json'),SP=path.join(SITE,'snap.json');
const old=fs.existsSync(RF)?JSON.parse(fs.readFileSync(RF)):{RES:{},WON:{}};
const MT={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};
async function run(){const {chromium}=require(process.env.PW||'playwright-core');
 const srv=http.createServer((q,s)=>{const f=path.join(SITE,path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[\/])+/,''));const p=f.endsWith('/')||f===SITE?path.join(SITE,'index.html'):f;fs.readFile(p,(e,b)=>{s.writeHead(e?404:200,{'content-type':MT[path.extname(p)]||'application/octet-stream'});s.end(e?'':b)})}).listen(0);await new Promise(r=>srv.once('listening',r));
 const b=await chromium.launch(process.env.PWEXE?{executablePath:process.env.PWEXE}:{channel:'chrome'});
 try{const g=await(await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',timezoneId:'Asia/Kolkata'})).newPage();g.on('pageerror',e=>console.log('page error',e.message));
  if(process.env.MOCK)await require(process.env.MOCK)(g);
  await g.goto(`http://127.0.0.1:${srv.address().port}/index.html?job=1`);await g.waitForFunction(()=>window.MR&&!MR.left(),null,{timeout:15000}).catch(()=>{});await g.waitForTimeout(6000);
  for(let i=0;i<60&&await g.evaluate(()=>MR.left());i++)await g.waitForTimeout(1500);await g.waitForTimeout(2500);
  return await g.evaluate(()=>MR.get())}finally{await b.close();srv.close()}}
(async()=>{let n=null;try{n=await run()}catch(e){console.log('result ka kaam ruka:',e.message)}
 if(n){for(const[k,v]of Object.entries(n.RES))if(!old.RES[k]||old.RES[k].part&&!v.part){old.RES[k]=v;delete old.WON[k];console.log('RESULT',k,v.won||'draw',v.by,v.part?'(sirf winner)':'(poora)')}
  for(const[k,v]of Object.entries(n.WON))if(!old.RES[k]&&!old.WON[k]){old.WON[k]=v;console.log('WINNER',k,v.won||v.t,v.by)}
  /* khatam match ka scoreboard hamesha ke liye, chalte match ka sirf page ke data mein */
  old.SB||={};for(const[k,v]of Object.entries(n.SB||{}))if(/finish/.test(v.s)&&v.E&&!old.SB[k]){old.SB[k]=v;console.log('SCOREBOARD',k)}
  for(const k of Object.keys(old.SB).slice(0,-10))delete old.SB[k];
  fs.writeFileSync(RF,JSON.stringify(old))}
 const s=JSON.parse(fs.readFileSync(SP));s.results=old.RES;s.won=old.WON;s.sb={...(old.SB||{}),...(n?.SB||{})};fs.writeFileSync(SP,JSON.stringify(s));fs.writeFileSync(path.join(SITE,'ver.json'),JSON.stringify({gen:s.gen}));
 const I=path.join(SITE,'index.html'),H=fs.readFileSync(I,'utf8').replace(/const BUILD='[0-9a-f]+'/,"const BUILD='0'"),v=crypto.createHash('sha1').update(H).update(fs.readFileSync(path.join(SITE,'core.js'))).digest('hex').slice(0,10);
 fs.writeFileSync(I,H.replace("const BUILD='0'",`const BUILD='${v}'`));console.log('app version',v,'result',Object.keys(old.RES).length);process.exit(0)})();
