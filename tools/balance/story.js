// Story diagnostics: research write-offs and whether they paid off; director moves and where they go.
// usage: node tools/balance/story.js <seed> <seasons> ['{"RSH":{...}}']
const { chromium } = require('playwright'); const path=require('path');
(async()=>{const [,, seed, yrs, cfg]=process.argv;
const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file://'+path.resolve(__dirname,'../../index.html'));await pg.waitForTimeout(400);
const r=await pg.evaluate(({seed,yrs,cfg})=>{const o={err:null,wo:[],moves:[],seasons:[]};try{
 if(cfg){const c=JSON.parse(cfg);for(const g in c)Object.assign(window[g],c[g]);}
 seedRnd(+seed);S=newProCareer('Story','pace',7,'f1');
 const race=()=>{const ci=S.cal[S.round],R=runRace2(S,ci,qualiGrid2(S,ci),{});let fl=null;R.cars.forEach(f=>{if(!f.dnf&&f.best<900&&(!fl||f.best<fl.best))fl=f;});R.fl={di:fl.di,t:fl.best};finishRace(S,{ci:R.ci,c:R.c,fl:R.fl,cls:R.cls.map(f=>({car:{d:f.d,di:f.di,isP:f.isP,grid:f.grid,dnf:f.dnf},pos:f.pos,dnf:!!f.dnf}))},4);};
 const prk=()=>{const l=S.teams.slice().sort((a,b)=>teamPace(b)-teamPace(a));return S.teams.map(t=>l.indexOf(t)+1);};
 let prevFinal=null;
 for(let y=0;y<+yrs;y++){
  while(S.round<seasonRounds(S))race();
  const st=teamStandings(S),fin=S.teams.map(t=>st.indexOf(t)+1),pace=prk();
  o.seasons.push({s:S.season,fin,pace,tp:S.teams.map(t=>leadTPRating(t)),td:S.teams.map(t=>leadRating('td',t.dev.td)),rs:S.teams.map(t=>t.dev.rs&&t.dev.rs.s===S.season?+t.dev.rs.pts.toFixed(2):0)});
  (S.rsh&&S.rsh.wo||[]).filter(w=>w.s===S.season).forEach(w=>o.wo.push({s:w.s,t:w.t,r:w.r,posAt:w.pos,fin:fin[w.t],paceRk:pace[w.t],target:S.teams[w.t].dev.target}));
  endSeason(S);
  (S.mkt&&S.mkt.staff||[]).filter(x=>x.k==='td'||x.k==='tdpoach').forEach(x=>o.moves.push({s:S.season+1,k:x.k,t:x.t,from:x.f,fin:fin[x.t],tp:leadTPRating(S.teams[x.t]),r:leadRating('td',S.teams[x.t].dev.td)}));
  startNewSeason(S,S.drivers[S.pi].team,1,null,{});
 }
}catch(e){o.err=String(e.stack).split('\n').slice(0,4).join('|')}return o},{seed,yrs,cfg});
console.log(JSON.stringify(r));await b.close()})();
