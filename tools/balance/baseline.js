// Baseline KPIs: fresh F1 Pro careers simulated for Y seasons. Raw per-season data; tools/balance/baseline_an.py turns it into KPIs.
// usage: node tools/balance/baseline.js <seed> <seasons> [team] ['{"CHN":{"off":true}}']
const { chromium } = require('playwright'); const path=require('path');
(async()=>{const [,, seed, yrs, team, cfg]=process.argv;
const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file://'+path.resolve(__dirname,'../../index.html'));await pg.waitForTimeout(400);
const r=await pg.evaluate(({seed,yrs,team,cfg})=>{const o={err:null,S:[]};try{
 if(cfg){const c=JSON.parse(cfg);for(const g in c)Object.assign(window[g],c[g]);}seedRnd(+seed);S=newProCareer('Base','pace',+(team||7),'f1');const me=S.drivers[S.pi].team;
 const race=()=>{const ci=S.cal[S.round],R=runRace2(S,ci,qualiGrid2(S,ci),{});let fl=null;R.cars.forEach(f=>{if(!f.dnf&&f.best<900&&(!fl||f.best<fl.best))fl=f;});R.fl={di:fl.di,t:fl.best};finishRace(S,{ci:R.ci,c:R.c,fl:R.fl,cls:R.cls.map(f=>({car:{d:f.d,di:f.di,isP:f.isP,grid:f.grid,dnf:f.dnf},pos:f.pos,dnf:!!f.dnf}))},4);};
 for(let y=0;y<+yrs;y++){
  const p0=S.teams.map(t=>teamPace(t));const acc=S.teams.map(()=>0);let n=0;const pf=[];
  while(S.round<seasonRounds(S)){S.teams.forEach((t,i)=>acc[i]+=teamPace(t));n++;const ci=S.cal[S.round];race();}
  const st=teamStandings(S),ds=driverStandings(S),P=S.drivers[S.pi];
  o.S.push({s:S.season,reg:S.regLast&&S.regLast.season===S.season?S.regLast.kind:null,
   T:S.teams.map((t,i)=>({i,name:t.name,p0:+p0[i].toFixed(2),p1:+teamPace(t).toFixed(2),pav:+(acc[i]/n).toFixed(2),wcc:st.indexOf(t)+1,pts:t.pts,pres:+(t.prestige||0).toFixed(2),fac:t.fac?+t.fac.lvl.toFixed(2):null,td:+t.dev.td.toFixed(3),tp:+t.dev.tp.skill.toFixed(3),staff:+t.dev.staff.toFixed(3),fund:t.fin?+(t.fin.fund||0).toFixed(1):null,tko:!!(t.tko&&t.tko.s===S.season)})),
   D:ds.filter(d=>d.team!=null).map((d,k)=>({wdc:k+1,team:d.team,me:d===P,pts:d.pts,ovr:+rating(d).toFixed(1),pr:(d.pace+d.race)/2,age:d.age})),
   me:{team:P.team,wdc:ds.indexOf(P)+1,ovr:+rating(P).toFixed(1)},
   fa:(S.faSigned||[]).length});
  endSeason(S);startNewSeason(S,S.drivers[S.pi].team,1,null,{});}
}catch(e){o.err=String(e.stack).split('\n').slice(0,4).join('|')}return o},{seed,yrs,team,cfg});
console.log(JSON.stringify(r));await b.close()})();
