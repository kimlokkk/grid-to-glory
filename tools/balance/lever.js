// Paired lever experiment: same seed, same start, one lever changed for one team, sustained for Y seasons.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const [,, seed, tsel, yrs, levers]=process.argv;
const code=fs.readFileSync(process.env.GTG_SAVE,'utf8').trim();
const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file:///home/user/grid-to-glory/index.html');await pg.waitForTimeout(400);
const r=await pg.evaluate(async({seed,tsel,yrs,levers,code})=>{const out={err:null,res:{}};try{
 const j=await expUnzip(code);S=migrate(JSON.parse(j));seedRnd(777);
 const me=S.drivers[S.pi].team;
 const race=()=>{const ci=S.cal[S.round],R=runRace2(S,ci,qualiGrid2(S,ci),{});let fl=null;R.cars.forEach(f=>{if(!f.dnf&&f.best<900&&(!fl||f.best<fl.best))fl=f;});R.fl={di:fl.di,t:fl.best};finishRace(S,{ci:R.ci,c:R.c,fl:R.fl,cls:R.cls.map(f=>({car:{d:f.d,di:f.di,isP:f.isP,grid:f.grid,dnf:f.dnf},pos:f.pos,dnf:!!f.dnf}))},4);};
 while(S.round<seasonRounds(S))race(); endSeason(S);startNewSeason(S,me,1,null,{});
 const snap=JSON.stringify(S);
 // target team: the AI team at pace rank tsel (skipping the player's team)
 const ord=S.teams.filter(t=>t.id!==me).sort((a,b)=>teamPace(b)-teamPace(a)); const tid=ord[+tsel-1].id; out.team=S.teams[tid].name;
 const seat=t=>S.drivers.filter(d=>d.team===t.id&&!d.noSeat&&!d.reserve);
 const setD=(t,k,v)=>seat(t).forEach(d=>{d[k]=v;});
 const fac=(t,v)=>{t.fac.lvl=v;if(t.fac.p)['wt','sim','fab'].forEach(k=>t.fac.p[k]=v);};
 const drvSet=(t,dv)=>seat(t).forEach(d=>{if(d._b==null)d._b={};['pace','race','cons','tyre','wet'].forEach(k=>{if(d._b[k]==null)d._b[k]=d[k];d[k]=Math.max(40,Math.min(99,d._b[k]+dv));});});
 // every lever is applied at each season start (sustained), lo and hi ends of a realistic range
 const L={base:t=>{}};
 [['td',0.85,1.15],['tp',0.85,1.15],['staff',0.85,1.15]].forEach(([k,lo,hi])=>{const f=(t,v)=>{if(k==='td')t.dev.td=v;else if(k==='tp')t.dev.tp.skill=v;else t.dev.staff=v;};L[k+'_lo']=t=>f(t,lo);L[k+'_hi']=t=>f(t,hi);});
 L.fac_lo=t=>fac(t,2);L.fac_hi=t=>fac(t,4);
 L.pres_lo=t=>{t.prestige=3;};L.pres_hi=t=>{t.prestige=8;};
 // money = revenue +-15M a season: it flows through the cost cap and the winter (finSeason), first season straight into the fund
 let MON=0; const fs0=finSeason; finSeason=function(S2){try{const tt=S2.teams[tid];if(MON&&tt&&tt.fin)tt.fin.bonus=(tt.fin.bonus||0)-MON;}catch(e){}return fs0.apply(this,arguments);};
 const mon=(t,v)=>{MON=v;if(t.fin&&!t._m){t._m=1;const f=t.fin,nf=Math.max(0,finEff(Math.max(0,(f.bd&&f.bd.raw!=null?f.bd.raw:f.fund)+v)));const d=nf-f.fund;f.fund+=d;f.cash+=d;}};
 L.money_lo=t=>mon(t,-15);L.money_hi=t=>mon(t,15);
 L.drv_lo=t=>drvSet(t,-4);L.drv_hi=t=>drvSet(t,4);
 L.fb_lo=t=>setD(t,'fb',70);L.fb_hi=t=>setD(t,'fb',90);
 for(const lv of levers.split(',')){
  S=migrate(JSON.parse(snap));seedRnd(+seed);MON=0;const t=S.teams[tid];const rows=[];
  for(let y=0;y<+yrs;y++){L[lv](t);let acc=0,n=0;while(S.round<seasonRounds(S)){acc+=teamPace(t);n++;race();}
   const st=teamStandings(S);const ranks=S.teams.slice().sort((a,b)=>teamPace(b)-teamPace(a));
   rows.push({s:S.season,pace:+(acc/n).toFixed(2),wcc:st.indexOf(t)+1,pts:t.pts,td:+t.dev.td.toFixed(3),fund:t.fin?+t.fin.fund.toFixed(1):null});
   if(y<+yrs-1){endSeason(S);startNewSeason(S,me,1,null,{});}}
  out.res[lv]=rows;}
}catch(e){out.err=String(e.stack).split('\n').slice(0,4).join('|')}return out},{seed,tsel,yrs,levers,code});
console.log(JSON.stringify(r));await b.close()})();
