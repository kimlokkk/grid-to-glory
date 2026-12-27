/* ===== Driver mini games from the cockpit (3.7.0) =====
   Thirteen little games drawn on one canvas: the start (lights, or clutch and lights), the restart, the hot lap, braking, the fight
   (attack or defend), the hairpin, the apex, the chicane, traction (and wet grip), a slow car, and the pit stop from above (wheels, wheel
   gun, release). The windows, times and marks are the ones the older games have (mg3.js, minigames.js, pit6.js, ui4.js, ui5.js).
   This file only draws and judges. It knows nothing about the race: ckg224.js hands it the real cars, positions, weather and tyres through
   CKP.play(o, cb) and takes the marks back. It never touches the game's dice (Math.random only).
   Everything lives in its own shadow root, so none of the game's styles reach it. The pictures (cockpit, hands, wheel, rear and front of a
   car) are in src/assets/ck; the liveries are painted on them from the team's real colours. */

var CKP = (function () {
'use strict';
const CSS=`*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
:host{color:#151a33;font:600 14px/1.35 'Chakra Petch','Arial Narrow',system-ui,sans-serif}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation}
button:focus-visible{outline:3px solid #3f6fd1;outline-offset:2px}
#app{position:relative;height:100%;background:#ece6da;max-width:480px;margin:0 auto;display:flex;flex-direction:column;overflow:hidden;user-select:none;-webkit-user-select:none}
#view{position:relative;flex:1;min-height:0;overflow:hidden;background:#7fb6ea}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#pad{flex:none;padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:#ece6da}
#brk{width:100%;height:84px;border-radius:14px;background:#e10600;color:#fff;font:italic 700 27px/1 'Chakra Petch',sans-serif;box-shadow:inset 0 -6px 0 #a90400;touch-action:none}
#brk.dn{box-shadow:none;background:#a90400;transform:translateY(3px)}#brk:disabled{background:#d9d1c1;color:#7a7568;box-shadow:none}
.top{position:absolute;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top));display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none}
.pos{display:flex;height:46px;border-radius:11px;overflow:hidden;background:#fff;box-shadow:0 2px 8px #0003}
.pos b{background:#d62839;color:#fff;font:italic 700 25px/46px 'Chakra Petch',sans-serif;padding:0 12px 0 10px}
.pos .im{width:40px;height:40px;margin:3px 0 0 7px}.im svg{width:100%;height:100%;display:block}#hn{font-style:normal}.pos .tx1{padding:6px 12px 0 7px;line-height:1.15}.pos small{display:block;font-size:12px;color:#565d78}
.pos.up{animation:up .5s}.pos.up b{background:#1f8f63}@keyframes up{40%{transform:scale(1.22)}}
.dis{background:#fff;border-radius:11px;height:46px;min-width:84px;text-align:right;padding:6px 12px 0;box-shadow:0 2px 8px #0003;font:italic 700 23px/1 'Chakra Petch',sans-serif;font-variant-numeric:tabular-nums}.dis small{display:block;font:600 11.5px/1 'Chakra Petch',sans-serif;color:#565d78;margin-top:1px}
#vd{position:absolute;left:0;right:0;top:19%;text-align:center;pointer-events:none;opacity:0}
#vd b{display:inline-block;font:italic 700 40px/1 'Chakra Petch',sans-serif;color:#fff;padding:9px 20px 10px;border-radius:12px;background:var(--g)}#vd span{display:table;margin:7px auto 0;background:#fff;border-radius:9px;padding:5px 12px;font-size:14px}
#vd.on{opacity:1;animation:pop .28s cubic-bezier(.2,1.5,.4,1)}@keyframes pop{from{transform:scale(.6);opacity:0}}
.sh{position:absolute;left:0;right:0;bottom:0;background:#ece6da;border-radius:20px 20px 0 0;padding:16px 12px calc(12px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.9,.3,1);visibility:hidden}
.sh.on{transform:none;visibility:visible}
.sh h1{font:italic 700 27px/1.1 'Chakra Petch',sans-serif;padding:0 4px}.sh p{padding:3px 4px 0;font-size:15px;color:#3f4561}
.go{width:100%;height:56px;border-radius:13px;background:#e10600;color:#fff;font:italic 700 20px/1 'Chakra Petch',sans-serif;margin-top:4px}
.rs{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;background:#fff;border-radius:14px;padding:13px 14px;margin-bottom:8px}
.pp{display:flex;align-items:center;gap:11px;font:italic 700 46px/1 'Chakra Petch',sans-serif}.pp i{font-size:30px;color:#8c91a5}.pp .w{color:#12805a}.pp .l{color:#c81e30}
.rv{display:flex;align-items:center;gap:8px;text-align:right;line-height:1.2}.rv .im{width:52px;height:52px;flex:none}.rv small{display:block;color:#565d78;font-size:12.5px}
.ln{background:#fff;border-radius:14px;padding:12px 14px 10px;margin-bottom:8px}.ln h2{font-size:14px;font-weight:700;display:flex;justify-content:space-between}
.bar{position:relative;height:30px;margin:26px 0 21px;background:#ece7dc;border-radius:6px;display:flex}.bar u{height:100%}.bar u:last-of-type{border-radius:0 6px 6px 0}.bar em{position:absolute;top:-7px;bottom:-7px;width:4px;margin-left:-2px;border-radius:2px;background:#151a33}.bar em span{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);font-style:normal;font-size:12.5px;white-space:nowrap}
.bar small{position:absolute;top:100%;font-size:12px;color:#565d78;margin-top:2px;transform:translateX(-50%);white-space:nowrap}
.two{display:grid;grid-template-columns:1fr 1.5fr;gap:8px}.two .alt{height:56px;margin-top:4px;border-radius:13px;background:#fff;font:italic 700 18px/1 'Chakra Petch',sans-serif}
#pv{position:static;width:112px;height:56px;flex:none}.hd{display:flex;justify-content:space-between;gap:8px;align-items:flex-start;min-height:86px}.hd p{font-size:14px;line-height:1.3}
#arw{position:absolute;left:50%;top:calc(72px + env(safe-area-inset-top));transform:translateX(-50%);display:none;gap:8px;pointer-events:none}.m-chicane #arw{display:flex}#arw b,.ars b{width:58px;height:58px;border-radius:14px;background:#ffffffd9;color:#6d7389;display:grid;place-items:center;font:700 26px/1 system-ui,sans-serif;box-shadow:0 2px 8px #0002;transition:transform .12s}#arw .cur{background:#e10600;color:#fff;transform:scale(1.12)}#arw .ok,.ars .ok{background:#1f8f63;color:#fff}#arw .no,.ars .no{background:#f6c9c3;color:#a11524}#arw .ok,#arw .no{transform:scale(.9)}.ars{display:flex;gap:8px;margin-top:9px}.ars b{width:52px;height:46px;box-shadow:none;font-size:22px}.m-chicane #vd{top:calc(150px + env(safe-area-inset-top))}
#tbr,#thm{display:none}#tbr{height:8px;border-radius:4px;background:#d3cab9;overflow:hidden;grid-column:1/-1}#tbr i{display:block;height:100%;background:#151a33;width:100%}.m-chicane #tbr,.m-traction #tbr{display:block}.m-chicane #lf,.m-chicane #rg,.m-traction #thm{display:block}.m-chicane #brk{display:none}.m-chicane #pad{display:grid;grid-template-columns:1fr 1fr;gap:8px}.m-traction #pad{display:grid;gap:7px}.m-traction #brk{background:#1f8f63;box-shadow:inset 0 -6px 0 #156546}.m-traction #brk.dn{background:#156546;box-shadow:none}.m-traction #brk:disabled{background:#d9d1c1;box-shadow:none}.m-traction #vd{top:50%}
#thm{text-align:center;font-size:14px}#thm div{position:relative;height:28px;border-radius:8px;background:linear-gradient(90deg,#fff 40%,#f7d3cd);margin-bottom:3px;overflow:hidden}#thm u{position:absolute;top:0;bottom:0;width:20%;background:#2fae78}#thm i{position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;border-radius:3px;background:#151a33}
.trc{position:relative;height:30px;border-radius:6px;overflow:hidden;margin:9px 0 8px}.trc u{position:absolute;top:0;bottom:0}.lg{display:flex;align-items:center;gap:5px;font-size:12.5px;color:#565d78}.lg i{width:12px;height:12px;border-radius:3px;margin-left:9px}.lg i:first-child{margin-left:0}
#flag{position:absolute;left:50%;top:calc(66px + env(safe-area-inset-top));transform:translateX(-50%);display:none;align-items:center;gap:12px;background:#12162a;color:#fff;border-radius:16px;padding:9px 20px 9px 12px;box-shadow:0 4px 14px #0005;pointer-events:none;white-space:nowrap}.m-restart #flag,.m-release #flag{display:flex}#flag i{width:44px;height:44px;border-radius:50%;background:#ffb81c}#flag b{font:italic 700 25px/1 'Chakra Petch',sans-serif}#flag small{display:block;font:600 13px/1.2 'Chakra Petch',sans-serif;margin-top:3px}#flag.grn{background:#0c7a48}#flag.grn i{background:#4dffa6;box-shadow:0 0 22px #4dffa6}#flag.red{background:#a80f1f}#flag.red i{background:#ff5a4d;box-shadow:0 0 18px #ff5a4d}.m-restart #vd,.m-release #vd{top:calc(148px + env(safe-area-inset-top))}
.m-lane #lf,.m-lane #rg{display:block}.m-lane #brk,.m-wheels #brk{display:none}.m-lane #pad{display:grid;grid-template-columns:1fr 1fr;gap:8px}#pst,#gun{display:none}.m-wheels #pst{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;height:84px}#ptx{font:700 17px/1 'Chakra Petch',sans-serif}#dts{display:flex;gap:9px}#dts i{width:38px;height:12px;border-radius:6px;background:#d3cab9}#dts .cur{background:#ffc21a}#dts .ok{background:#1f8f63}#dts .no{background:#c81e30}.m-gun #gun{display:block;position:relative;height:28px;border-radius:8px;background:#fff;margin-bottom:9px;overflow:hidden}#gz,#gr{position:absolute;top:0;bottom:0}#gz{width:13%;background:#2fae78}#gr{right:0;background:#e5554b}#gn{position:absolute;top:0;bottom:0;left:0;width:6px;margin-left:-3px;border-radius:3px;background:#151a33}.m-restart #brk,.m-release #brk{background:#1f8f63;box-shadow:inset 0 -6px 0 #156546}.m-restart #brk.dn,.m-release #brk.dn{background:#156546;box-shadow:none}.m-restart #brk:disabled,.m-release #brk:disabled{background:#d9d1c1;box-shadow:none}.m-wheels #vd,.m-gun #vd{top:calc(76px + env(safe-area-inset-top))}
.trc.big{overflow:visible;height:24px;margin-top:12px}.trc.big em{position:absolute;top:-5px;bottom:-5px;width:4px;margin-left:-2px;border-radius:2px;background:#151a33;box-shadow:0 0 0 2px #fff}.tr.w4{grid-template-columns:22px 82px 1fr 74px}
#chips{position:absolute;right:10px;top:calc(62px + env(safe-area-inset-top));display:none;gap:4px}#chips b{background:#fff;border-radius:7px;width:32px;height:25px;text-align:center;font:700 13px/25px 'Chakra Petch',sans-serif;box-shadow:0 2px 6px #0002}.m-hot #chips{display:flex}
#lamps{position:absolute;left:50%;top:calc(66px + env(safe-area-inset-top));transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:7px;pointer-events:none}.m-start #lamps{display:flex}#lamps div{display:flex;gap:9px;background:#12162a;border-radius:16px;padding:10px 12px;box-shadow:0 4px 14px #0005}#lamps i{width:42px;height:42px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3a2530,#1d1420)}#lamps i.on{background:radial-gradient(circle at 42% 38%,#ff9a82,#ff2413 45%,#c80d00);box-shadow:0 0 20px 5px #ff2a1899}#lamps{transition:opacity .25s}#lamps.off{opacity:0}#lamps span{background:#fff;border-radius:9px;padding:5px 13px}
.m-start #vd{top:calc(140px + env(safe-area-inset-top))}
#lf,#rg{display:none;height:84px;border-radius:14px;background:#e10600;color:#fff;font:italic 700 25px/1 'Chakra Petch',sans-serif;box-shadow:inset 0 -6px 0 #a90400;touch-action:none}#lf.dn,#rg.dn{box-shadow:none;background:#a90400;transform:translateY(3px)}#lf:disabled,#rg:disabled{background:#d9d1c1;color:#7a7568;box-shadow:none}.m-fight #lf,.m-fight #rg{display:block}.m-fight #brk{display:none}.m-fight #pad{display:grid;grid-template-columns:1fr 1fr;gap:8px}.m-fight #chips{display:flex;right:auto;left:10px}.df #vd{top:47%}
#thr,#rev{display:none}.cl #pad{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cl #thr,.cl #rev{display:block}#thr{height:84px;border-radius:14px;background:#1f8f63;color:#fff;font:italic 700 21px/1.1 'Chakra Petch',sans-serif;box-shadow:inset 0 -6px 0 #156546;touch-action:none}#thr small{display:block;font:600 13px/1.2 'Chakra Petch',sans-serif}#thr.dn{box-shadow:none;background:#156546;transform:translateY(3px)}#thr:disabled{background:#d9d1c1;color:#7a7568;box-shadow:none}.cl #brk{font-size:22px}
#rev{grid-column:1/-1;text-align:center;font-size:13.5px}#rev div{position:relative;height:24px;border-radius:7px;margin-bottom:3px;background:linear-gradient(90deg,#fff 58%,#2fae78 58% 76%,#fff 76% 90%,#e5554b 90%)}#rev i{position:absolute;top:-4px;bottom:-4px;width:5px;margin-left:-2.5px;border-radius:3px;background:#151a33}
.big{font:italic 700 40px/1 'Chakra Petch',sans-serif}.big.w{color:#7a2fc0}.big.l{color:#c81e30}.big small,.tx small{display:block;font:600 12.5px/1.3 'Chakra Petch',sans-serif;color:#565d78;margin-top:4px}.tx{text-align:right}
.tr{display:grid;grid-template-columns:26px 1fr 92px;gap:9px;align-items:center;margin-top:9px}.tr i{position:relative;height:20px;display:block;border-radius:5px;overflow:visible}.tr u{position:absolute;top:0;bottom:0}.tr em{position:absolute;top:-4px;bottom:-4px;width:4px;margin-left:-2px;border-radius:2px;background:#151a33;box-shadow:0 0 0 1.5px #fff}.tr span{line-height:1.15;font-weight:700}.tr small{display:block;font:600 12px/1.2 'Chakra Petch',sans-serif;color:#565d78}
@media(max-height:700px){.m-traction #brk{height:62px}#arw b{width:50px;height:50px}.hd{min-height:76px}#thr,#lf,#rg{height:70px}#brk{height:70px}.pp{font-size:38px}#vd{top:17%}#vd b{font-size:33px}#lamps i{width:36px;height:36px}}
@media(prefers-reduced-motion:reduce){.sh,#vd.on,.pos.up{transition:none;animation:none}}

.one{display:grid;gap:8px}.one .go{margin-top:4px}
.say{background:#fff;border-radius:12px;padding:9px 12px!important;margin:9px 0 7px;font-size:14px!important;color:#151a33!important;border-left:5px solid var(--tc,#d62839)}.say b{display:block;font-size:12px;color:#565d78}.kb{font-size:12.5px!important}
.cal{display:block;width:100%;height:38px;font-size:13.5px;color:#3f4561;text-decoration:underline;text-underline-offset:3px;margin-bottom:-8px}`;
const DOM=`<main id="app">
<div id="view"><canvas id="c"></canvas>
<div class="top"><div class="pos"><b id="hp"></b><span id="hi" class="im"></span><span class="tx1"><i id="hn"></i><small id="hg"></small></span></div><div class="dis"><span id="hd"></span><small id="hu"></small></div></div>
<div id="flag"><i></i><b></b></div><div id="arw"><b></b><b></b><b></b><b></b></div><div id="chips"><b>S1</b><b>S2</b><b>S3</b></div><div id="lamps"><div><i></i><i></i><i></i><i></i><i></i></div><span id="call"></span></div>
<div id="vd" aria-live="polite"><b></b><span></span></div></div>
<div id="pad"><div id="pst"><div id="dts"></div><span id="ptx"></span></div><div id="gun"><u id="gz"></u><u id="gr"></u><i id="gn"></i></div><div id="thm"><div><u id="tzn"></u><i id="tnd"></i></div><span id="ttx">Hold to add throttle</span></div><div id="tbr"><i id="tb"></i></div><div id="rev"><div><i id="nd"></i></div><span id="rv">Revs low. Hold throttle.</span></div><button id="thr" disabled>THROTTLE<small>hold</small></button><button id="brk" disabled>BRAKE</button><button id="lf" disabled>LEFT</button><button id="rg" disabled>RIGHT</button></div>
<section class="sh" id="intro"><div class="hd"><div><h1 id="it"></h1><p id="ip"></p></div><canvas id="pv" width="320" height="160" aria-hidden="true"></canvas></div>
<p class="say" id="say"></p><p class="kb" id="kbh"></p>
<div class="two"><button class="alt" id="prac">Practice</button><button class="go" id="go">Start</button></div><button class="cal" id="cal">Taps feel off? Set the timing</button></section>
<section class="sh" id="res"><div class="rs" id="rs2"></div><div class="rs" id="rs1"><div class="pp"><span id="ra"></span><i>→</i><span id="rb"></span></div><div class="rv"><span><span id="rn"></span><small id="rt"></small></span><span id="ri" class="im"></span></div></div>
<div class="ln" id="ln2"></div><div class="ln" id="ln1"><h2><span id="rh"></span><span id="rm"></span></h2><div class="bar" id="bar"></div></div>
<div class="two" id="rbt"><button class="alt" id="again">Again</button><button class="go" id="okb">Continue</button></div></section>
</main>`;
let root=null,box=null,OPEN=0,armT=0;
const $=i=>root.getElementById(i),Q$=s=>root.querySelector(s),TAU=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=t=>(t=cl(t,0,1),t*t*(3-2*t));
const IMG={};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- tracks ---------- */
let vk='',T=null,guide=true;const G={pos:5,n:20,foe:null,ahead:[],grid:[],comp:'M',next:'H'};
const COL={S:'#ff4055',M:'#ffd23f',H:'#ffffff',I:'#36c26b',W:'#2f8fff'},P$=n=>'P'+n;
/* ---------- front tyres: a real 3D wheel that spins, steers, moves on its suspension and can lock ---------- */
const TY={f:800,hy:-118,x:1.04,y:-.735,z:1.68,r:.38,w:.36,N:44};
/* across the tyre from the inside to the outside: position, radius */
const PRF=[[0,.205],[-.012,.262],[-.008,.318],[.012,.345],[.045,.36],[.295,.36],[.328,.345],[.34,.318]];
let R1=3;const r1=()=>(R1=(R1*16807)%2147483647)/2147483647;
const SCUFF=[];for(let i=0;i<46;i++)SCUFF.push({a:r1()*TAU,x:.05+r1()*.22,w:.008+r1()*.035,l:.05+r1()*.28,d:r1()<.62});
function tyre(c,side,o){ /* c: context in sprite pixels; o: travel up(m), steer(rad), spin(rad), blur(rad), band colour, wet, night, flat */
 const cs=Math.cos(o.steer),sn=Math.sin(o.steer),X0=side*(TY.x-TY.w/2),Y0=TY.y+o.travel,Z0=TY.z,mid=TY.w/2;
 const pt=(x,r,a)=>{const lx=side*(x-mid),ly=r*Math.sin(a),lz=r*Math.cos(a),X=X0+side*mid*1+lx*cs+lz*sn,Z=Z0-lx*sn+lz*cs,Y=Y0+ly;return[627+TY.f*X/Z,TY.hy-TY.f*Y/Z]};
 const quad=(x0,ra,x1,rb,a0,a1,col,cull)=>{const p=pt(x0,ra,a0),q=pt(x1,rb,a0),s=pt(x1,rb,a1),t=pt(x0,ra,a1);if(cull){const ar=(q[0]-p[0])*(t[1]-p[1])-(q[1]-p[1])*(t[0]-p[0]);if(ar*side<=0)return;}c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(s[0],s[1]);c.lineTo(t[0],t[1]);c.closePath();c.fillStyle=col;c.fill();if(cull===2){c.strokeStyle=col;c.lineWidth=1.2;c.stroke()}};
 const nt=o.night?.62:1,mixc=(a,b,t)=>'rgb('+a.map((v,i)=>((v+(b[i]-v)*t)*nt)|0)+')';
 /* rim well and brake duct first: they sit inside the tyre */
 const ring=(r,x,col)=>{c.beginPath();for(let i=0;i<=30;i++){const p=pt(x,r,i/30*TAU);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.closePath();c.fillStyle=col;c.fill()};
 for(let k=0;k<PRF.length-1;k++){const A=PRF[k],B=PRF[k+1];for(let i=0;i<TY.N;i++){const a0=i/TY.N*TAU,a1=(i+1)/TY.N*TAU,am=(a0+a1)/2,up=Math.sin(am),bk=-Math.cos(am);let col;
   if(k===4||k===3||k===5){const u=cl(up,0,1),b=cl(bk,0,1);col=mixc(mixv([25,24,30],[74,68,70],Math.pow(b,.7)*cl(.35+up,0,1)*.8),[98,98,116],Math.pow(u,2.2)*(o.wet?.95:.72)+(k!==4?.1*u:0))}
   else col=mixc([28,27,31],[72,68,74],cl(.18+up*.55,0,1)*(k===2||k===6?1:.72));
   quad(A[0],A[1],B[0],B[1],a0,a1,col,2)}}
 ring(.207,.004,mixc([15,14,18],[0,0,0],0));ring(.16,.0,mixc([30,29,35],[0,0,0],0));ring(.12,-.01,mixc([19,18,23],[0,0,0],0));
 /* moving detail on the tread */
 const bl=o.blur,vis=a=>-Math.cos(a)*.86+Math.sin(a)*.52>.06;
 const arc=(x0,x1,r0,r2,a,l,col,al)=>{const n=Math.max(1,Math.ceil(l/.16));c.globalAlpha=al;for(let i=0;i<n;i++){const a0=a+l*i/n,a1=a+l*(i+1)/n;quad(x0,r0,x1,r2,a0,a1,col,1)}};
 for(const s of SCUFF){const l=s.l+bl,al=(s.d?.34:.15)*Math.pow(s.l/l,.55);arc(s.x,s.x+s.w,.3605,.3605,s.a+o.spin,l,s.d?'#0c0b10':'#b9b2b4',al)}
 if(o.wet){c.globalAlpha=1;for(const x of[.1,.17,.24])arc(x,x+.012,.361,.361,0,TAU,'#0b0a0f',.85);for(let i=0;i<18;i++){const a=i/18*TAU+o.spin;arc(.05,.1,.361,.361,a,.05+bl,'#0b0a0f',.8*Math.pow(.05/(.05+bl),.5));arc(.252,.295,.361,.361,a+.17,.05+bl,'#0b0a0f',.8*Math.pow(.05/(.05+bl),.5))}}
 if(o.flat)arc(.06,.28,.361,.361,o.spin+o.flat,.34+bl,'#a9a2a0',.55*Math.pow(.34/(.34+bl),.6));
 /* the coloured band on the sidewall: two long marks, so you can see it turn */
 for(const[a,l]of[[0,1.15],[Math.PI,1.15]])arc(-.011,-.0095,.283,.301,a+o.spin,l+bl,o.band,.95*Math.pow(l/(l+bl),.7));
 for(const a of[1.55,1.75,1.95,Math.PI+1.55,Math.PI+1.75,Math.PI+1.95])arc(-.011,-.0095,.281,.303,a+o.spin,.11+bl,'#eceaf0',.75*Math.pow(.11/(.11+bl),.7));
 c.globalAlpha=1}
function mixv(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}

/* ---------- liveries: the car is painted when you pick a team ---------- */
let TM={},CAR={},my='';
function lum(im){const w=im.naturalWidth,h=im.naturalHeight;return can(w,h,x=>{x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4)a[i+3]=a[i+3]*(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255;x.putImageData(d,0,0)})}
const LM={};function paint(k,liv){const im=IMG[k],w=im.naturalWidth,h=im.naturalHeight;LM[k]=LM[k]||lum(im);const t=can(w,h,x=>{x.drawImage(im,0,0);x.globalCompositeOperation='multiply';liv(x,w,h);x.globalCompositeOperation='destination-in';x.drawImage(LM[k],0,0)});return can(w,h,x=>{x.drawImage(im,0,0);x.drawImage(t,0,0)})}
function carOf(k){return CAR[k]||(CAR[k]=paint('rear',(x,w,h)=>x.drawImage(IMG['r'+k],0,0,w,h)))}
function mine(){const L=TM[my];return paint('body',x=>{const t=can(1254,594,y=>{y.drawImage(IMG['f'+my],0,-660,1254,1254);y.fillStyle=L.b;y.fillRect(0,0,378,594);y.fillRect(876,0,378,594);y.fillStyle=L.pod==='s'?L.s:L.b;for(const m of[0,1]){y.beginPath();[[-5,330],[200,330],[292,392],[110,600],[-5,600]].forEach((p,i)=>{const X=m?1254-p[0]:p[0];i?y.lineTo(X,p[1]):y.moveTo(X,p[1])});y.fill()}});x.drawImage(t,0,0)})}
/* the real rival of this moment, or nobody: then another car stands in where one is needed */
function foe(){return G.foe?[G.foe.n,G.foe.k]:['',others(1)[0]]}
const face=()=>{$('hi').innerHTML=G.foe?G.foe.h:'';$('ri').innerHTML=G.foe?G.foe.h:''};
/* ---------- which game ---------- */
let MODE='brake',clutch=false;
const say=(t,sub,col,ms)=>{const vd=$('vd');vd.style.setProperty('--g',col);vd.children[0].textContent=t;vd.children[1].textContent=sub||'';vd.children[1].style.display=sub?'':'none';vd.className='';void vd.offsetWidth;vd.className='on';clearTimeout(say.t);if(ms)say.t=setTimeout(()=>vd.className='',ms)};
const touchT=e=>{const n=performance.now();return e&&e.timeStamp&&Math.abs(n-e.timeStamp)<400?e.timeStamp:n};
/* ---------- the start ----------
   Lights and marks are the game's own: tap = reaction; with the clutch, revs outside the green cost 80 or 120 ms. */
const ZL=.58,ZH=.76,GAP=12,GRID=-330;
function sFresh(){const col=T.dir,o={col,lim:-100,b:0,s:GRID,v:0,t:0,st:'idle',d:2.2*col,gap:99,tap:null,g:null,bk:0,smoke:[],fl:0,sh:0,off:false,rev:.2,held:false,lights:0,out:0,inG:0,tot:0,react:null,m:1,axn:0,pos:G.pos,tm:[]};
 o.cars=[4,3,2,1,-1,-2].map(d=>G.pos-d).filter(p=>p>0&&p<=G.n).map(p=>({p,k:G.grid[p-1]||others(1)[0],g0:(G.pos-p)*GAP,g:(G.pos-p)*GAP,d0:((G.pos-p)%2?-2.2:2.2)*col,rc:.2+Math.random()*.08,m:.98+Math.random()*.04,s:0,v:0,sp:0,sq:0}));return o}
function lamps(n){$('lamps').querySelectorAll('i').forEach((e,i)=>e.className=i<n?'on':'');r.lights=n}
function sBegin(){const q=r;q.st='grid';let i=0;const next=()=>q.tm.push(setTimeout(()=>{if(r!==q||q.st!=='grid')return;lamps(++i);beep(520);buzz(10);if(i<5)next();else q.tm.push(setTimeout(()=>{if(r!==q||q.st!=='grid')return;requestAnimationFrame(()=>{if(r!==q||q.st!=='grid')return;lamps(0);q.out=performance.now();q.ot=q.t;$('call').textContent='GO GO GO';if(clutch)q.tm.push(setTimeout(()=>{if(r===q&&q.react==null)go(.6)},1500))})},clutch?700+Math.random()*1600:600+Math.random()*2000))},clutch?(i?850:1400):750));next()}
function sPress(e){const q=r;if(q.st!=='grid'||q.react!=null)return;if(!q.out){jump();return}go(Math.max(0,(touchT(e)-(clutch?LAT*1000:0)-q.out)/1000))}
function jump(){const q=r;q.react=.5;q.jump=1;q.tm.forEach(clearTimeout);q.st='go';q.ts=q.t;q.m=.8;$('call').style.visibility='hidden';q.pos=G.pos;say('JUMP START','5 second penalty','#c81e30');buzz([60,40,60]);C.pv-=2;q.stop=q.t+.45}
function go(x){const q=r;q.react=x;q.tm.forEach(clearTimeout);q.held=false;let add=0;if(clutch){add=q.rev>ZH?.08:q.rev<ZL?.12:0;q.bad=add===.08?'spin':add?'bog':''}
 q.r2=x+add;const c=q.r2;q.cls=c<.2?0:c<.26?1:c<.33?2:3;q.pos=cl(G.pos+[-2,-1,0,1][q.cls],1,G.n);q.m=[1.06,1.02,.98,.92][q.cls];q.st='go';q.ts=q.t;$('call').style.visibility='hidden';$('hn').textContent='Off the line';$('hg').textContent='run to turn 1';buzz(q.cls<2?[25,20,25]:30);C.pv-=3.2;$('brk').classList.add('dn');
 say(Math.round(x*1000)+' ms',q.bad==='spin'?'Too many revs, wheels spin':q.bad==='bog'?'Not enough revs, bogged down':['Incredible reaction','Good start','Average start','Slow off the line'][q.cls],['#7a2fc0','#1f8f63','#b97f00','#c81e30'][q.cls],1500)}
const pull=(v,m)=>12.5*m*(1-.78*Math.pow(cl(v/VMAX,0,1),1.5));
function sStep(dt){const q=r;q.t+=dt;const t=q.t;
 if(q.st==='grid'){if(clutch){q.rev=cl(q.rev+(q.held?.6:-.75)*dt+Math.sin(t*11)*.003,0,1);if(q.lights>0){q.tot+=dt;if(q.rev>=ZL&&q.rev<=ZH)q.inG+=dt}}else q.rev=mix(q.rev,.25+q.lights*.085+Math.sin(t*9)*.02,1-Math.exp(-dt*6));q.axn=0}
 else{const u=t-q.ts;let a=pull(q.v,q.m);if(q.bad==='bog'&&u<.45)a*=.3;if(q.bad==='spin'&&u<.8)a*=.55;if(q.jump&&t>q.stop)a=-16;if(q.end)a=-q.v*1.3;q.v=Math.max(0,q.v+a*dt);q.s+=q.v*dt;q.axn=q.end?-.1:q.jump&&t>q.stop&&q.v>0?-1:q.v>0||u<.2?cl(a/12.5,0,1)*.95:0;q.rev=q.v<9?mix(q.rev,q.bad==='spin'?1:.7,.1):.55+.4*((q.v*KM%40)/40);
  const lim=q.jump?1.7:4.5;if(u>lim&&!q.sd){q.sd=1;result()}}
 /* the others go on their own reactions, then the order settles into what your start earned */
 if(q.out||q.jump){const T0=q.jump?null:q.ot,su=q.jump?0:sm((t-q.ts-.5)/3.4);
  for(const c of q.cars){if(T0!=null&&t>T0+c.rc){if(q.end)c.v=Math.max(0,c.v-c.v*1.3*dt);else c.v+=pull(c.v,c.m)*dt;c.s+=c.v*dt;c.sq=mix(c.sq,-.8,.08)}
   const ph=c.g0+c.s-(q.s-GRID);let to=c.g0;if(q.st==='go'&&!q.jump){const n=q.pos;to=c.p<G.pos?(c.p>=n?-(c.p-n+1)*9:9+(n-1-c.p)*10):(c.p<=n?8:-(c.p-n)*9);if(c.p<G.pos&&n>G.pos)to=17+(G.pos-1-c.p)*9}c.g=q.jump?ph:mix(ph,to,su);c.sp=(c.sp+c.v/.37*.2*dt)%TAU}}
 if(q.st==='go'){if(t-q.ts>.8)$('lamps').className='off';const n=q.jump?G.pos:1+Math.max(0,G.pos-5)+q.cars.filter(c=>c.g>0).length;if(n!==q.pn){const h=$('hp');if(q.pn){h.textContent='P'+n;h.parentNode.classList.remove('up');if(n<q.pn){void h.offsetWidth;h.parentNode.classList.add('up');buzz([15,20,15])}}else h.textContent='P'+n;q.pn=n}}
 q.d=line(q.s);car(dt);if(q.bad==='spin'&&q.st==='go'){const u=t-q.ts;if(u<1.1)C.yaw+=Math.sin(u*15)*.022*(1-u/1.1)}
 q.snd=70+q.rev*175;engine();
 if(clutch&&q.st==='grid'){$('nd').style.left=q.rev*100+'%';const z=q.rev<ZL?'Revs low. Hold throttle.':q.rev>ZH?'Too many revs. Ease off.':'In the green. Hold it there.';if($('rv').textContent!==z){$('rv').textContent=z;$('rv').style.color=q.rev<ZL?'#565d78':q.rev>ZH?'#c81e30':'#12805a'}}}
/* paint on the grid, and the cars */
function sRoad(q){for(const c of[...q.cars,{g0:0,d0:2.2*q.col}]){const s=GRID+c.g0+CON+1.9,d=c.d0;if(s<q.s-3)continue;const w='rgba(255,255,255,.92)';strip(s,s+.42,d-1.45,d+1.45,w);strip(s-3.4,s,d-1.45,d-1.27,w);strip(s-3.4,s,d+1.27,d+1.45,w)}
 for(const c of q.cars)if(c.v>1&&c.v<30){const s=GRID+c.g0+CON-3.5;for(const e of[-.95,.95])strip(s,s+Math.min(c.s,16),c.d0+e-.2,c.d0+e+.2,'rgba(12,10,20,.3)')}}
function sCars(D,q){for(const c of q.cars){const e=sm((c.s-14)/60);rival(D,{s:q.s+c.g+CON-3.4,d:mix(c.d0,Math.sign(c.d0)*3.9,e),k:c.k,sp:c.v/VMAX,spin:c.sp,rb:c.sq,smoke:c.v>.5&&c.v<17?1-c.v/17:0})}
 const gs=GRID+4*GAP+20,z=gs-q.s;if(z>2)for(const e of[0])D.push({z:proj(at(gs,0).x,0,at(gs,0).z).z,f(){const L=at(gs,-9),R=at(gs,9),M=at(gs,0),l=proj(L.x,0,L.z),l2=proj(L.x,8,L.z),R1=proj(R.x,0,R.z),R2=proj(R.x,8,R.z),m=proj(M.x,7.2,M.z),k=l.k;g.fillStyle='#20253f';g.fillRect(l.x-k*.25,l2.y,k*.5,l.y-l2.y);g.fillRect(R1.x-k*.25,R2.y,k*.5,R1.y-R2.y);g.fillRect(l.x-k*.25,l2.y,R1.x-l.x+k*.5,k*1.7);g.fillStyle=T.wall[0];g.fillRect(l.x-k*.25,l2.y,R1.x-l.x+k*.5,k*.28);for(let i=0;i<5;i++){g.fillStyle=i<q.lights?'#ff2a18':'#0a0d1c';g.beginPath();g.arc(m.x+(i-2)*k*1.5,m.y,k*.5,0,TAU);g.fill()}}})}
/* ---------- the hot lap: three corners, tap to turn in, a ghost of the best lap ---------- */
const QM={P:-.11,B:-.04,O:.06,M:.18},QW=[.04,.085,.13],GH=.2,HS=0;
const BEAT=[.6,.53,.46];let vp=[],tp=[];
function prof(){const n=S1-S0|0;vp=[];for(let i=0;i<=n;i++){const x=S0+i;let v=VMAX;for(const c of K)if(x>c.s-13&&x<c.s+c.arc*.72)v=c.v;vp.push(v)}
 for(let i=n-1;i>=0;i--)vp[i]=Math.min(vp[i],Math.sqrt(vp[i+1]**2+2*27*(.55+.45*(vp[i+1]/VMAX)**2)));for(let i=1;i<=n;i++)vp[i]=Math.min(vp[i],Math.sqrt(vp[i-1]**2+2*17*(1-.7*(vp[i-1]/VMAX)**2)));
 tp=[0];for(let i=1;i<=n;i++)tp.push(tp[i-1]+2/(vp[i]+vp[i-1]));}
function hTrack(){const d=T.dir;let s=185;K=[[62,62,d,41],[36,88,-d,27],[46,80,d,34]].map(([rad,a,dir,v],i)=>{const arc=rad*a*Math.PI/180,c={s,rad,arc,dir,v,i};s+=arc+[158,150,0][i];return c});S0=-60;S1=K[2].s+K[2].arc+330;
 prof();
 for(const c of K){c.gate=c.s-5;c.beats=[3,2,1].map(k=>ckSAt(tAt(c.gate)-k*BEAT[c.i]))}}
const vAt=s=>{const f=cl(s-S0,0,vp.length-1.01),i=f|0;return mix(vp[i],vp[i+1],f-i)},tAt=s=>{const f=cl(s-S0,0,tp.length-1.01),i=f|0;return mix(tp[i],tp[i+1],f-i)};
function ckSAt(t){let a=0,b=tp.length-1;while(b-a>1){const m=a+b>>1;tp[m]<=t?a=m:b=m}return S0+a+cl((t-tp[a])/(tp[b]-tp[a]),0,1)}
function hKeys(gr){const k=[];K.forEach((c,i)=>{const g1=gr[i],D=c.dir,A1=!g1?5:{P:5.1,B:4.3,O:2.9,M:g1.e<0?5.6:.2}[g1.g],E1=!g1?-5:{P:-5,B:-5.5,O:-6.5,M:-(HW+2.9)}[g1.g];if(!i)k.push([S0,-4.4*D]);k.push([Math.max(c.s-62,i?K[i-1].s+K[i-1].arc+60:S0+1),-4.5*D],[g1?g1.s:c.gate-CON,-4.5*D],[c.s+c.arc*.52,A1*D],[c.s+c.arc+24,E1*D]);if(g1&&g1.g==='M')k.push([c.s+c.arc+34,E1*D])});k.push([K[2].s+K[2].arc+130,0]);return k}
function lineK(k,s){let i=1;while(i<k.length-1&&s>k[i][0])i++;const a=k[i-1],b=k[i];return mix(a[1],b[1],sm((s-a[0])/Math.max(.1,b[0]-a[0])))}
function hFresh(){hTrack();const o={s:HS,v:vAt(HS),t:0,st:'idle',d:0,gap:99,tap:null,g:null,bk:0,smoke:[],fl:0,sh:0,off:false,lim:-999,b:0,sec:0,gr:[],mu:1,gg:GH,bt:0,keys:null,axn:0,gsp:0};o.keys=hKeys([]);o.ref=hKeys([0,1,2].map(i=>({g:'P',e:0,s:K[i].gate-CON})));return o}
function hPress(e){const q=r,c=K[q.sec];if(q.st!=='lap'||!c)return;const n=performance.now(),x=q.s+CON+q.v*((n-q.pt)/1000)-q.v*((n-touchT(e))/1000+LAT),err=(x-c.gate)/q.v;if(err<-1.1*BEAT[q.sec])return;hMark(err)}
function hMark(err){const q=r,a=Math.abs(err),gr=a<=QW[0]?'P':a<=QW[1]?'B':a<=QW[2]?'O':'M';q.gr[q.sec]={g:gr,e:err,s:q.s};q.keys=hKeys(q.gr);q.sec++;q.bt=0;q.mu=0;q.pk={P:1.04,B:1.01,O:.95,M:.84}[gr];q.mt=q.t;C.lk[K[q.sec-1].dir>0?1:0]=gr==='P'||gr==='B'?0:.25;$('brk').classList.add('dn');setTimeout(()=>$('brk').classList.remove('dn'),160);
 const G={P:['PERFECT','#7a2fc0'],B:['GOOD','#1f8f63'],O:['CLOSE','#b97f00'],M:['MISS','#c81e30']}[gr];say(G[0],gr==='P'?'Right on the apex':Math.round(a*1000)+' ms '+(err<0?'early':'late')+(gr==='M'?', running wide':''),G[1],1050);buzz(gr==='M'?[40,30,70]:gr==='P'?[15,20,15]:25);hHud()}
const hSum=q=>q.gr.reduce((s,x)=>s+QM[x.g],0);
function hStep(dt){const q=r;q.t+=dt;const u=q.mt==null?9:q.t-q.mt,f=1+(q.pk?(q.pk-1)*sm(u/.35)*(1-sm((u-.9)/1.3)):0),v0=q.v;let v=vAt(q.s)*f;if(q.end){q.v=Math.max(12,q.v-q.v*.5*dt)}else q.v=mix(q.v,v,1-Math.exp(-dt*30));q.s=Math.min(S1-60,q.s+q.v*dt);const a=(q.v-v0)/Math.max(dt,.001);q.axn=mix(q.axn,cl(a/21,-1.25,.5),1-Math.exp(-dt*20));q.bk=a<-5?1:Math.max(0,q.bk-dt*8);
 q.d=lineK(q.keys,q.s);q.off=Math.abs(q.d)>HW+1.2;const c=K[q.sec];if(c&&!q.end){const x=q.s+CON;while(q.bt<3&&x>=c.beats[q.bt]){beep(520);buzz(8);if(guide)say(''+(3-q.bt),'',['#3f4561','#3f4561','#1f8f63'][q.bt],BEAT[q.sec]*700);q.bt++}if((x-c.gate)/q.v>.2+LAT)hMark(.2)}
 q.gg=mix(q.gg,GH+hSum(q),1-Math.exp(-dt*2.2));q.gsp=(q.gsp+q.v/.37*.2*dt)%TAU;const L=K[2];if(q.s>L.s+L.arc+62&&!q.sd){q.sd=1;result()}
 car(dt);const kmh=q.v*KM,gr=cl(Math.ceil((kmh-40)/36),2,8);q.snd=mix(100,172,cl((kmh-gr*36)/36+1,0,1));engine()}
function hRoad(q){const c=K[q.sec],L=K[2],fs=L.s+L.arc+58;for(let i=0;i<14;i++)for(let j=0;j<2;j++)strip(fs+j*.9,fs+j*.9+.9,-HW+i*HW/7,-HW+(i+1)*HW/7,(i+j)%2?'#fff':'#16182a');if(!c)return;
 c.beats.forEach((s,i)=>{if(s>q.s-2)strip(s-.3,s+.3,-HW,HW,'rgba(255,255,255,'+(.55+.15*i)+')')});if(!guide)return;const v=vAt(c.gate-CON),d=-4.5*c.dir,x=t=>c.gate+t*v;const a=d-2.1,b=d+2.1;strip(x(-QW[2]),x(-QW[1]),a,b,'rgba(243,198,90,.9)');strip(x(-QW[1]),x(-QW[0]),a,b,'rgba(31,190,110,.92)');strip(x(-QW[0]),x(QW[0]),a,b,'rgba(140,60,225,.98)');strip(x(QW[0]),x(QW[1]),a,b,'rgba(31,190,110,.92)');strip(x(QW[1]),x(QW[2]),a,b,'rgba(243,198,90,.9)')}
function hCars(D,q){const c=K[q.sec];if(c)c.beats.forEach((s,i)=>[-1,1].forEach(sd=>board(D,s,sd,SP.bd[3-i],i===q.bt)));
 const s=ckSAt(tAt(q.s+CON)+q.gg)+.6;if(!q.end||q.gg>0)rival(D,{s,d:lineK(q.ref,s),k:my,sp:q.v/VMAX,spin:q.gsp,rb:q.bk?.8:0,br:q.bk>0,ghost:1})}
function hHud(){const q=r,m=hSum(q)+GH;$('hp').textContent='S'+Math.min(3,q.sec+1);$('hd').textContent=(m<0?'−':'+')+Math.abs(m).toFixed(2);Q$('.dis').style.color=m<0?'#7a2fc0':'';[0,1,2].forEach(i=>{const x=q.gr[i];$('chips').children[i].style.background=x?{P:'#7a2fc0',B:'#1f8f63',O:'#f3c65a',M:'#e5554b'}[x.g]:'#fff';$('chips').children[i].style.color=x&&x.g!=='O'?'#fff':'#151a33'})}
/* ---------- results of the two new games ---------- */
function sResult(){const q=r,w=q.pos<G.pos,L=q.pos>G.pos;$('ra').textContent=P$(G.pos);$('rb').textContent='P'+q.pos;$('rb').className=w?'w':L?'l':'';$('ri').style.display='none';$('rn').textContent=q.jump?'Jump start':Math.round(q.react*1000)+' ms';$('rt').textContent=q.jump?'5 second penalty':w?(G.pos-q.pos>1?'two places':'a place')+' won off the line':L?'lost a place off the line':'held your place';
 $('rh').textContent='Your reaction';const add=Math.round((q.r2-q.react)*1000);$('rm').textContent=q.jump?'Too early':add?'+'+add+' ms, '+(q.bad==='spin'?'wheelspin':'low revs'):['Incredible','Good start','Average','Slow'][q.cls];
 const x=v=>cl(v/450*100,1.5,98.5),y=q.jump?1.5:x(q.r2*1000);$('bar').innerHTML=`<u style="width:${x(200)}%;background:#7a2fc0;border-radius:6px 0 0 6px"></u><u style="width:${x(260)-x(200)}%;background:#2fae78"></u><u style="width:${x(330)-x(260)}%;background:#f3c65a"></u><u style="width:${100-x(330)}%;background:#e5554b"></u><small style="left:${x(200)}%">200</small><small style="left:${x(260)}%">260</small><small style="left:${x(330)}%">330 ms</small><em style="left:${y}%"><span style="${y<8?'left:0;transform:none':''}">You</span></em>`}
function hResult(){const q=r,m=hSum(q),d=m+GH;$('rs2').innerHTML=`<div class="big ${m<0?'w':'l'}">${m<0?'−':'+'}${Math.abs(m).toFixed(2)}<small>seconds vs your normal lap</small></div><div class="tx">${d<0?'You beat the best lap':'Best lap still ahead'}<small>by ${Math.abs(d).toFixed(2)} s</small></div>`;
 $('ln2').innerHTML='<h2><span>Turn-in timing</span></h2>'+q.gr.map((x,i)=>{const p=cl(50+x.e/.2*50,2,98),N={P:'Perfect',B:'Good',O:'Close',M:'Miss'}[x.g],Q=t=>50+t/.2*50;return`<div class="tr"><b>S${i+1}</b><i>${[[0,Q(-.13),'#e5554b'],[Q(-.13),Q(-.085),'#f3c65a'],[Q(-.085),Q(-.04),'#2fae78'],[Q(-.04),Q(.04),'#7a2fc0'],[Q(.04),Q(.085),'#2fae78'],[Q(.085),Q(.13),'#f3c65a'],[Q(.13),100,'#e5554b']].map(z=>`<u style="left:${z[0]}%;width:${z[1]-z[0]}%;background:${z[2]}"></u>`).join('')}<em style="left:${p}%"></em></i><span>${N}<small>${x.g==='P'?'on it':Math.round(Math.abs(x.e)*1000)+' ms '+(x.e<0?'early':'late')}</small></span></div>`}).join('')}

/* ---------- rival fights: the game's own rules ----------
   3 rounds. He waits 0.6 to 1.4 s, can fake the other way from round 2, then commits. Taps before he commits are ignored.
   Attack = the open side, defend = his side. Up to 420 ms PERFECT, 620 ms GOOD, slower CLOSE, wrong side or 1.1 s MISS. */
const FQ={P:1,B:.8,O:.5,M:.15},FW=[.42,.62,1.1];let defend=false;
const FR={};function frontOf(k){return FR[k]||(FR[k]=(()=>{const im=IMG.front,L=TM[k],B=hx(L.b),S=hx(L.s),A=hx(L.a),w=im.naturalWidth,h=im.naturalHeight;return can(w,h,x=>{x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){const m=Math.min(a[i],a[i+1],a[i+2]),r=(a[i]-m)/255,q=(a[i+1]-m)/255,b=(a[i+2]-m)/255;if(r+q+b<.12)continue;for(let c=0;c<3;c++)a[i+c]=m+r*B[c]+q*S[c]+b*A[c]}x.putImageData(d,0,0)})})())}
function fFresh(){S0=-60;S1=1500;K=[{s:1380,rad:RAD,arc:ARC,dir:T.dir,i:0}];const g0=defend?-9.5:4.3;
 return{s:0,v:VMAX*.95,t:0,st:'idle',d:0,gap:99,tap:null,g:null,bk:0,smoke:[],fl:0,sh:0,off:false,lim:-999,b:0,axn:0,sec:0,gr:[],ph:'',gg:g0,gt:g0,g0,keys:[[S0,0],[0,0]],rk:[[-9,0],[0,0]],rd:0,rv:0,sp:0,spd:.95,glow:0}}
const fMe=(q,d,t)=>{const L=q.v*(t||.5);q.keys=[[S0,q.d],[q.s,q.d],[q.s+L,d]]},fHe=(q,d,t)=>{q.rk=[[-9,q.rd],[q.t,q.rd],[q.t+t,d]]};
function fRound(){const q=r;q.side=Math.random()<.5?-1:1;q.ph='wait';q.feint=q.sec>0&&Math.random()<.5;q.at=q.t+.6+Math.random()*.8;q.open=0;$('vd').className='';fHud()}
function fPress(e,sd){const q=r;if(q.st!=='duel'||q.ph!=='live')return;fRes(sd,Math.max(0,(touchT(e)-q.t0)/1000-LAT))}
function fRes(sd,rt){const q=r,want=defend?q.side:-q.side,ok=sd===want,g=!ok?'M':rt<=FW[0]?'P':rt<=FW[1]?'B':'O';q.gr[q.sec]={g,rt:sd?rt:null,ok,sd};q.sec++;q.ph='after';q.at=q.t+.95;q.ok=ok;q.mt=q.t;const last=q.sec===3,sum=q.gr.reduce((a,x)=>a+FQ[x.g],0)/3;
 if(sd)fMe(q,sd*(ok&&!defend?3.1:2.7),.45);
 if(last){q.win=sum>=.6;q.q=sum;q.at=q.t+2.3;
  if(!defend)q.gt=q.win?-11:ok?2:10;else q.gt=q.win?-13:10;
  if(!defend&&q.win&&!ok)fMe(q,want*3.1,.7);if(defend&&!q.win){fHe(q,(ok?-q.side:q.side)*3.5,.45);if(ok)fMe(q,q.side*1.6,.7)}}
 else if(!defend)q.gt=ok?{P:.9,B:1.7,O:2.8}[g]:7.5;else q.gt=ok?{P:-10,B:-9,O:-8}[g]:-5.6;
 q.lift=ok?0:1;const G={P:['PERFECT','#7a2fc0'],B:['GOOD','#1f8f63'],O:['CLOSE','#b97f00'],M:['MISS','#c81e30']}[g];say(G[0],!sd?'Too slow':!ok?'Wrong side':Math.round(rt*1000)+' ms',G[1],850);buzz(g==='M'?[40,30,70]:25);fHud()}
function fStep(dt){const q=r;q.t+=dt;
 if(q.st==='duel'&&q.ph==='wait'&&q.t>=q.at){if(q.feint){q.ph='feint';q.at=q.t+.28+Math.random()*.22;fHe(q,-q.side*1.15,.24);C.rsw=-q.side}else fGo()}
 else if(q.ph==='feint'&&q.t>=q.at)fGo();
 else if(q.ph==='live'&&performance.now()-q.t0>FW[2]*1000)fRes(0,9);
 else if(q.ph==='after'&&q.t>=q.at){if(q.sec<3){q.ph='back';q.at=q.t+.45;q.gt=q.g0;fMe(q,0,.55);fHe(q,0,.5)}else if(!q.sd){q.sd=1;result()}}
 else if(q.ph==='back'&&q.t>=q.at)fRound();
 const tgt=q.end?.62:q.lift&&q.ph==='after'&&q.t-q.mt<.6?.86:!defend&&q.ph==='after'&&q.ok?1.02:.96;const v0=q.v;q.spd=mix(q.spd,tgt,1-Math.exp(-dt*(tgt<q.spd?3.5:2)));q.v=VMAX*q.spd;const a=(q.v-v0)/Math.max(dt,.001);q.axn=mix(q.axn,cl(a/18,-.9,.4),1-Math.exp(-dt*14));q.bk=q.lift&&a<-6?1:Math.max(0,q.bk-dt*8);q.s=Math.min(1330,q.s+q.v*dt);
 q.d=lineK(q.keys,q.s);const od=q.rd;q.rd=lineK(q.rk,q.t);q.rvx=mix(q.rvx||0,(q.rd-od)/Math.max(dt,.001),1-Math.exp(-dt*16));q.gg=mix(q.gg,q.gt,1-Math.exp(-dt*(Math.abs(q.gt-q.gg)>9?1.5:2.6)));q.sp=(q.sp+q.v/.37*.2*dt)%TAU;q.glow=mix(q.glow,q.ph==='live'?1:0,1-Math.exp(-dt*22));
 if(q.st==='duel'){const n=defend?(q.gg>2?G.pos+1:G.pos):(q.gg<-2?G.pos-1:G.pos);if(q.pn&&n!==q.pn){const h=$('hp');h.textContent='P'+n;h.parentNode.classList.remove('up');if(n<q.pn){void h.offsetWidth;h.parentNode.classList.add('up')}buzz([20,40,20])}q.pn=n;$('hg').textContent=Math.abs(q.gg)<2.4?'side by side':(Math.abs(q.gg)/VMAX*2.6).toFixed(1)+' s '+(q.gg<0?'behind':'ahead')}
 car(dt);q.snd=150+q.spd*18;engine()}
function fGo(){const q=r;q.ph='live';q.t0=performance.now();q.open=1;fHe(q,q.side*2.9,.3);beep(880);buzz(12)}
function fHud(){const q=r;$('hd').textContent=Math.min(3,q.sec+1)+'/3';[0,1,2].forEach(i=>{const x=q.gr[i],c=$('chips').children[i];c.style.background=x?{P:'#7a2fc0',B:'#1f8f63',O:'#f3c65a',M:'#e5554b'}[x.g]:'#fff';c.style.color=x&&x.g!=='O'?'#fff':'#151a33'})}
/* the open lane is painted green on the road */
function fRoad(q){if(defend||q.glow<.03||!guide&&!q.open)return;const o=-q.side,a=o>0?.5:-6,b=o>0?6:-.5,s=q.s+7;g.globalAlpha=q.glow;for(let i=0;i<16;i++)strip(s+i*5,s+i*5+5.05,a,b,'rgba(31,200,110,'+(.62-.02*i)+')');for(let i=0;i<5;i++){const x=s+4+i*13-(q.s*1)%13,m=(a+b)/2;if(x<q.s+6)continue;strip(x,x+4,[m-1.5,m-.35],[m-.75,m],'rgba(255,255,255,.85)');strip(x,x+4,[m+.75,m],[m+1.5,m+.35],'rgba(255,255,255,.85)')}g.globalAlpha=1}
function fCars(D,q){if(q.gg>-1.5)rival(D,{s:q.s+CON+q.gg+.2,d:q.rd,k:foe()[1],sp:q.v/VMAX,spin:q.sp,rb:0,roll:cl(-q.rvx*.006,-.07,.07),yaw:q.rvx,br:0,sparks:!T.wet&&Math.sin(q.s*.05)>.86})}
function label(t,x,y,c){g.font='italic 700 '+Math.round(W*.068)+'px \'Chakra Petch\',sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width+W*.05,h=W*.1;g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,9);g.fill();g.fillStyle='#fff';g.fillText(t,x,y+1)}
/* the mirrors: the road behind you, his car, and which way he goes. Left is left, like a real mirror. */
function mirror(q,t){const va=cl((1.5-q.gg)/3,0,1);if(va<=0)return;const w=Math.min(W*.86,360),h=w*.4,x0=(W-w)/2,y0=H>560?112:104,live=q.glow;g.save();g.translate(0,-(1-va)*(h+y0));g.fillStyle='#12162a';g.beginPath();g.roundRect(x0-6,y0-6,w+12,h+12,20);g.fill();g.beginPath();g.roundRect(x0,y0,w,h,15);g.clip();
 const hy=y0+h*.34,cx=x0+w/2-q.d*w*.02,sk=g.createLinearGradient(0,y0,0,hy);sk.addColorStop(0,T.sky[0]);sk.addColorStop(1,T.sky[2]);g.fillStyle=sk;g.fillRect(x0,y0,w,h);g.fillStyle=T.hill[1];g.beginPath();g.moveTo(x0,hy);for(let i=0;i<=20;i++)g.lineTo(x0+w*i/20,hy-h*(.05+.05*Math.sin(i*1.3)+.03*Math.sin(i*2.9)));g.lineTo(x0+w,hy);g.fill();g.fillStyle=T.gr[0];g.fillRect(x0,hy,w,h);
 const f=w*.62,Y=1.15,px=(d,z)=>cx+f*(d-q.d)/z,py=z=>hy+f*Y/z,quad=(d0,d1,z0,z1,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(px(d0,z0),py(z0));g.lineTo(px(d1,z0),py(z0));g.lineTo(px(d1,z1),py(z1));g.lineTo(px(d0,z1),py(z1));g.fill()};
 for(const e of[-1,1]){g.fillStyle=T.wall[1];g.beginPath();g.moveTo(px(e*9.6,240),py(240));g.lineTo(px(e*9.6,2.4),py(2.4));g.lineTo(px(e*9.6,2.4),py(2.4)-f*1.1/2.4);g.lineTo(px(e*9.6,240),py(240)-f*1.1/240);g.fill();for(let i=0;i<16;i++){const a=2.4+((i*18+q.s)%288),b=a+9;g.fillStyle=T.wall[0];g.beginPath();g.moveTo(px(e*9.6,a),py(a));g.lineTo(px(e*9.6,b),py(b));g.lineTo(px(e*9.6,b),py(b)-f*1.1/b);g.lineTo(px(e*9.6,a),py(a)-f*1.1/a);g.fill()}}
 quad(-HW,HW,1,260,T.road);for(let i=0;i<14;i++){const a=1.4+((i*12+q.s)%168);quad(-HW,HW,a,a+6,'rgba(255,255,255,.035)')}quad(-HW,-HW+.3,1,260,'#fff');quad(HW-.3,HW,1,260,'#fff');
 if(live>.03&&q.side){g.globalAlpha=live*.72;quad(q.side>0?.2:-HW,q.side>0?HW:-.2,1,90,'#e8142a');g.globalAlpha=1}
 const z=Math.max(1.6,-q.gg-4.5);if(q.gg<-1.2){const cw=f*2.15/z,ch=cw*.577,X=cx+cl(f*(q.rd-q.d)/z,-w*.34,w*.34),by=Math.min(y0+h*.99,py(z))+Math.sin(t*33)*ch*.006,im=frontOf(foe()[1]);g.fillStyle='rgba(8,6,16,.45)';g.beginPath();g.ellipse(X,by,cw*.52,ch*.1,0,0,TAU);g.fill();g.save();g.translate(X,by);g.rotate(cl(q.rvx*.007,-.08,.08));g.drawImage(im,-cw/2,-ch*.97,cw,ch);g.restore();
  if(T.wet)for(let k=0;k<12;k++){const u=(t*2.2+k/12)%1;g.globalAlpha=(1-u)*.2;g.fillStyle='#e6eef8';g.beginPath();g.arc(X+(k%2?1:-1)*cw*(.35+u*.35),by-ch*u*.7,cw*(.08+u*.2),0,TAU);g.fill()}g.globalAlpha=1}
 if(T.night){g.fillStyle='rgba(12,10,48,.25)';g.fillRect(x0,y0,w,h)}const gl=g.createLinearGradient(x0,y0,x0+w,y0+h);gl.addColorStop(0,'rgba(255,255,255,.16)');gl.addColorStop(.35,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(x0,y0,w,h);g.restore();
 if(live>.03){g.globalAlpha=live;if(q.side){const e=g.createLinearGradient(q.side>0?W:0,0,q.side>0?W*.62:W*.38,0);e.addColorStop(0,'rgba(232,20,42,.6)');e.addColorStop(1,'rgba(232,20,42,0)');g.fillStyle=e;g.fillRect(0,y0+h+12,W,H);label('COVER!',W/2+q.side*w*.27,y0+h+W*.1,'#d8122a')}g.globalAlpha=1}}
function fOver(q,t){if(defend)mirror(q,t);else if(q.glow>.03&&q.side){g.globalAlpha=q.glow;label('GAP!',W/2-q.side*W*.27,HOR+W*.02,'#149457');g.globalAlpha=1}}
function fResult(){const q=r,w=q.win;$('ra').textContent=P$(G.pos);$('rb').textContent=P$(defend?(w?G.pos:G.pos+1):w?G.pos-1:G.pos);$('rb').className=w?'w':defend?'l':'';$('rn').textContent=foe()[0];$('rt').textContent=defend?(w?'stayed behind you':'got past'):w?'passed':'kept the place';
 const X=v=>v/1.1*100;$('ln2').innerHTML='<h2><span>Your reads</span><span>Fight score '+Math.round(q.q*100)+'</span></h2>'+q.gr.map((x,i)=>`<div class="tr"><b>${i+1}</b><i>${[[0,X(FW[0]),'#7a2fc0'],[X(FW[0]),X(FW[1]),'#2fae78'],[X(FW[1]),100,'#f3c65a']].map(z=>`<u style="left:${z[0]}%;width:${z[1]-z[0]}%;background:${x.ok?z[2]:'#e5b3ad'}"></u>`).join('')}${x.rt!=null?`<em style="left:${cl(X(x.rt),2,98)}%"></em>`:''}</i><span>${{P:'Perfect',B:'Good',O:'Close',M:'Miss'}[x.g]}<small>${x.rt==null?'too slow':x.ok?Math.round(x.rt*1000)+' ms':'wrong side'}</small></span></div>`).join('')}

/* ---------- corners: hairpin, apex, chicane, traction. Windows, limits and scores are the game's own ---------- */
const GC={P:['PERFECT','#7a2fc0'],B:['GOOD','#1f8f63'],O:['CLOSE','#b97f00'],M:['MISS','#c81e30']},CC={P:'#7a2fc0',B:'#2fae78',O:'#f3c65a',M:'#e5554b'},CN={P:'Perfect',B:'Good',O:'Close',M:'Miss'};
const base=o=>Object.assign({t:0,st:'idle',d:0,gap:99,tap:null,g:null,bk:0,smoke:[],fl:0,sh:0,off:false,lim:-999,b:0,axn:0,sp:0,yo:0,so:0,bt:9,cars:null},o);
const grd=(a,w)=>a<=w[0]?'P':a<=w[1]?'B':a<=w[2]?'O':'M';
const rush=(q,v,dt)=>{const v0=q.v;q.v=v;const a=(v-v0)/Math.max(dt,.001);q.axn=mix(q.axn,cl(a/21,-1.25,.6),1-Math.exp(-dt*18));q.s=Math.min(S1-60,q.s+q.v*dt);q.sp=(q.sp+q.v/.37*.2*dt)%TAU;q.off=Math.abs(q.d)>HW+1.2;const kmh=q.v*KM,gr=cl(Math.ceil((kmh-40)/36),2,8);q.snd=mix(100,172,cl((kmh-gr*36)/36+1,0,1))};
function counts(q,bs,beat){const x=q.s+CON;while(q.bt<3&&x>=bs[q.bt]){beep(520);buzz(8);if(guide)say(''+(3-q.bt),'',['#3f4561','#3f4561','#1f8f63'][q.bt],beat*700);q.bt++}}
/* a painted target across the lane: yellow, green, purple, green, yellow */
function target(at0,v,w,a,b){const x=t=>at0+t*v,z=(p,q,c)=>{const n=Math.max(1,Math.ceil((x(q)-x(p))/2.5));for(let i=0;i<n;i++)strip(mix(x(p),x(q),i/n),mix(x(p),x(q),(i+1)/n)+.03,a,b,c)};z(-w[2],-w[1],'rgba(243,198,90,.9)');z(-w[1],-w[0],'rgba(31,190,110,.92)');z(-w[0],w[0],'rgba(140,60,225,.98)');z(w[0],w[1],'rgba(31,190,110,.92)');z(w[1],w[2],'rgba(243,198,90,.9)')}
const beatsRoad=(q,bs)=>bs.forEach((s,i)=>{if(s>q.s-2)strip(s-.3,s+.3,-HW,HW,'rgba(255,255,255,'+(.55+.15*i)+')')});
const beatsBoards=(D,q,bs)=>bs.forEach((s,i)=>[-1,1].forEach(sd=>board(D,s,sd,SP.bd[3-i],i===q.bt)));
const mkK=(s,rad,deg,dir,v,i)=>({s,rad,arc:rad*deg*Math.PI/180,dir,v,i});
const row=(n,html,name,sub)=>`<div class="tr"><b>${n}</b><i>${html}</i><span>${name}<small>${sub}</small></span></div>`;
const zones=(w,span)=>{const Q=t=>50+t/span*50;return[[0,Q(-w[2]),'M'],[Q(-w[2]),Q(-w[1]),'O'],[Q(-w[1]),Q(-w[0]),'B'],[Q(-w[0]),Q(w[0]),'P'],[Q(w[0]),Q(w[1]),'B'],[Q(w[1]),Q(w[2]),'O'],[Q(w[2]),100,'M']].map(z=>`<u style="left:${z[0]}%;width:${z[1]-z[0]}%;background:${CC[z[2]]}"></u>`).join('')};
const late=(e,p)=>p?'on it':Math.round(Math.abs(e)*1000)+' ms '+(e<0?'early':'late');
const top2=(big,cls,sub,t,s2)=>{$('rs2').innerHTML=`<div class="big ${cls}">${big}<small>${sub}</small></div><div class="tx">${t}<small>${s2}</small></div>`};
const HWN=[.042,.088,.13],AW=[.088,.176,.264],AOUT=.95;
const X={
/* tap in the middle of the zone to brake for a slow hairpin */
hairpin:{n:'Hairpin',b:'BRAKE',tip:f=>(f?f+' is ahead. ':'')+'Boards count 3, 2, 1. Tap <b>Brake</b> when your front wheels reach the purple.',
 fresh(){const D=T.dir;K=[mkK(300,17,165,D,15,0)];S0=-60;S1=640;const c=K[0],gate=c.s-88,q=base({s:gate-CON-VMAX*(2.6+Math.random()*.5),v:VMAX,gap:5.4,gg:5.4,to:5.4,gate,bs:[3,2,1].map(k=>gate-k*.6*VMAX),bt:0});q.keys=this.keys(null);return q},
 keys(g){const c=K[0],D=c.dir,k=[[S0,1.9*D],[c.s-60,1.9*D],[c.s-6,3.4*D]];if(g==='M+')k.push([c.s+c.arc*.45,-3*D],[c.s+c.arc*.8,-(HW+3)*D],[c.s+c.arc+30,-(HW+2)*D],[c.s+c.arc+80,-2*D]);else k.push([c.s+c.arc*.55,(g==='O'?3.6:4.9)*D],[c.s+c.arc+26,-3.8*D],[c.s+c.arc+110,-1*D]);return k},
 down(e){const q=r;if(q.st!=='cor')return;const x=q.s+CON+q.v*((performance.now()-q.pt)/1000)-q.v*((performance.now()-touchT(e))/1000+LAT);this.mark((x-q.gate)/q.v)},
 mark(err){const q=r,g=grd(Math.abs(err),HWN);q.g=g;q.err=err;q.st='brake';q.ts=q.t;q.gap0=q.gap;q.late=g==='M'&&err>0;q.keys=this.keys(q.late?'M+':g);q.to={P:-8,B:-5,O:5.5,M:15}[g];q.a0=VMAX*VMAX/.9*Math.log(1/(.55+.45*(15/VMAX)**2))/(K[0].s-5-q.gate+CON);const w=K[0].dir>0?1:0;if(q.late){C.lk=[.8,.8];C.fl=[1,1]}else if(g==='P')C.lk[w]=.15;$('brk').classList.add('dn');buzz(g==='M'?[40,30,70]:30);say(GC[g][0],g==='P'?'Dead centre':late(err)+(q.late?', running wide':''),GC[g][1])},
 step(dt){const q=r,c=K[0];q.t+=dt;let v=q.v;if(q.st==='cor'){counts(q,q.bs,.6);q.gap=Math.max(3.6,q.gap-dt*.5);if((q.s+CON-q.gate)/q.v>.2+LAT)this.mark(.2)}
  else{const vm=q.late?21:15;v=q.s<c.s+c.arc*.62?Math.max(vm,v-q.a0*(q.late?.8:1)*(.55+.45*(v/VMAX)**2)*dt):Math.min(52,v+16*dt);const u=sm((q.t-q.ts)/3.6);q.gap=mix(q.gap0,q.to,u);if(q.s>c.s+c.arc+(q.late?28:14)&&!q.sd){q.sd=1;result()}}
  if(q.end)v=Math.max(10,q.v-q.v*.4*dt);q.d=lineK(q.keys,q.s);const v0=q.v;rush(q,v,dt);q.bk=q.st==='brake'&&v<v0-.05?1:Math.max(0,q.bk-dt*6);const pn=G.foe&&q.st==='brake'&&q.gap<-3?G.pos-1:G.pos;if(pn!==q.pn&&q.pn){$('hp').textContent='P'+pn;$('hp').parentNode.classList.add('up');buzz([20,40,20])}q.pn=pn;car(dt);engine()},
 road(q){beatsRoad(q,q.bs);if(guide&&q.st!=='brake')target(q.gate,VMAX,HWN,1.9*K[0].dir-2.1,1.9*K[0].dir+2.1)},
 cars(D,q){beatsBoards(D,q,q.bs);const c=K[0],s=q.s+CON+q.gap+1.2;if(G.foe&&q.gap>-3.6)rival(D,{s,d:-c.dir*mix(1.9,3.2,sm((s-c.s)/20)),k:foe()[1],sp:q.v/VMAX,spin:q.sp,rb:q.bk?1:0,br:q.bk||q.st==='cor'&&q.s+CON>q.gate-10})},
 hud(q){$('hd').textContent=Math.max(0,Math.round(K[0].s-q.s-CON));$('hu').textContent='m to corner';$('hg').textContent=!G.foe?Zn():q.st==='brake'&&q.gap<-3?'behind you':q.gap<1.5?'side by side':((q.gap+5)/VMAX*1.6).toFixed(1)+' s ahead'},
 res(){const q=r,w=q.g==='P'||q.g==='B';if(!G.foe)top2(CN[q.g],q.g==='P'?'w':q.g==='M'?'l':'','braking point',...soloT(FQ[q.g]));$('ra').textContent=P$(G.pos);$('rb').textContent=P$(w?G.pos-1:G.pos);$('rb').className=w?'w':q.g==='M'?'l':'';$('rn').textContent=foe()[0];$('rt').textContent=w?'passed at the hairpin':'kept the place';$('ln2').innerHTML='<h2><span>Your braking point</span></h2>'+row('T1',zones(HWN,.2)+`<em style="left:${cl(50+q.err/.2*50,2,98)}%"></em>`,CN[q.g],late(q.err,q.g==='P'))},one:1},
/* hold through the corner: press at the first line, let go at the second */
apex:{n:'Apex line',b:'HOLD',tip:()=>'<b>Hold</b> when your front wheels reach the first purple line, <b>let go</b> at the second. Both count.',
 fresh(){const D=T.dir;K=[mkK(185,40,68,D,35,0)];S0=-60;S1=560;prof();const c=K[0],gate=c.s-5,q=base({s:0,v:vAt(0),gate,out:gate+AOUT*35,bt:0,held:0});q.bs=[3,2,1].map(k=>ckSAt(tAt(gate)-k*.56));q.keys=[[S0,-4.5*D],[0,-4.5*D]];return q},
 x(e){const q=r,n=performance.now();return q.s+CON+q.v*((n-q.pt)/1000)-q.v*((n-touchT(e))/1000+LAT)},
 down(e){const q=r;if(q.st!=='cor'||q.i)return;const er=(this.x(e)-q.gate)/q.v;if(er<-.9)return;this.in(er)},
 in(er){const q=r,c=K[0],D=c.dir,g=grd(Math.abs(er),AW);q.i={g,e:er};q.held=1;$('brk').classList.add('dn');$('brk').textContent='LET GO';const a={P:5.2,B:4.4,O:3,M:er<0?5.6:.6}[g];q.ad=a*D;q.keys=[[S0,q.d],[q.s,q.d],[c.s+c.arc*.5,q.ad]];say(GC[g][0],'In: '+late(er,g==='P'),GC[g][1],620);buzz(18)},
 up(e){const q=r;if(q.st!=='cor'||!q.i||q.o)return;this.ex((this.x(e)-q.out)/q.v)},
 ex(er){const q=r,c=K[0],D=c.dir,g=grd(Math.abs(er),AW);q.o={g,e:er};this.fin(g,er)},
 fin(g,er){const q=r,c=K[0],D=c.dir;q.st='out';q.q=(FQ[q.i.g]+FQ[q.o.g])/2;q.g=q.q>.9?'P':q.q>.7?'B':q.q>.4?'O':'M';q.mt=q.t;$('brk').classList.remove('dn');const E={P:-5,B:-5.5,O:-6.4,M:er<0||q.i.no?-(HW+2.9):-1}[g];q.keys=[[S0,q.d],[q.s,q.d],[Math.max(q.s+26,c.s+c.arc+18),E*D],[c.s+c.arc+60,E*D],[c.s+c.arc+120,0]];say(GC[q.g][0],q.i.no?'You never turned in':'Out: '+late(er,g==='P'),GC[q.g][1]);buzz(q.g==='M'?[40,30,70]:25)},
 step(dt){const q=r,c=K[0];q.t+=dt;counts(q,q.bs,.56);const x=q.s+CON;if(q.st==='cor'){if(!q.i&&(x-q.gate)/q.v>.36+LAT){q.i={g:'M',e:.36,no:1};q.o={g:'M',e:0,no:1};this.fin('M',0)}else if(q.i&&!q.o&&(x-q.out)/q.v>.36+LAT)this.ex(.36)}
  const f=q.o?{P:1.05,B:1,O:.94,M:.84}[q.g]:1;let v=mix(q.v,vAt(q.s)*(q.o?mix(1,f,sm((q.t-q.mt)/.5)):1),1-Math.exp(-dt*26));if(q.o&&q.t-q.mt>1.9&&!q.sd){q.sd=1;result()}if(q.end)v=Math.max(12,q.v-q.v*.5*dt);const v0=q.v;q.d=lineK(q.keys,q.s);rush(q,v,dt);q.bk=(v-v0)/Math.max(dt,.001)<-5?1:Math.max(0,q.bk-dt*8);car(dt);engine()},
 road(q){beatsRoad(q,q.bs);if(!guide||q.o)return;const D=K[0].dir,v=K[0].v;if(!q.i)target(q.gate,vAt(q.gate-CON),AW,-4.5*D-2.1,-4.5*D+2.1);for(let s=q.gate+AW[2]*v;s<q.out-AW[2]*v;s+=2)strip(s,s+2.03,D*.6-1.2,D*.6+1.2,q.i?'rgba(31,190,110,.34)':'rgba(243,198,90,.3)');target(q.out,v,AW,-HW+.5,HW-.5)},
 cars(D,q){beatsBoards(D,q,q.bs)},hud(q){$('hd').textContent=q.o?Math.round(q.q*100):q.i?'HOLD':'';$('hu').textContent=q.o?'score':'';Q$('.dis').style.visibility=q.i&&!q.i.no||q.o?'':'hidden'},
 res(){const q=r;top2(CN[q.g],q.g==='P'?'w':q.g==='M'?'l':'','through the corner',...soloT(q.q));const R=(n,o)=>row(n,zones(AW,.36)+(o.no?'':`<em style="left:${cl(50+o.e/.36*50,2,98)}%"></em>`),CN[o.g],o.no?'no touch':late(o.e,o.g==='P'));$('ln2').innerHTML='<h2><span>Your timing</span></h2>'+R('In',q.i)+R('Out',q.o)}},
/* four arrows, left or right, 3.4 seconds. The bends of the track are the arrows */
chicane:{n:'Chicane',tip:()=>'Four bends, four arrows. Tap <b>Left</b> or <b>Right</b> for the lit arrow, one after the other. You have 3.4 seconds.',two:1,
 fresh(){const sq=[];for(let k=0;k<4;k++)sq.push(k===0?(Math.random()<.5?-1:1):(Math.random()<.7?-sq[k-1]:sq[k-1]));let s=66;K=sq.map((d,i)=>{const c=mkK(s,26,40,d,26,i);s+=c.arc+15;return c});S0=-60;S1=520;const q=base({s:0,v:44,sq,i:0,ok:[],left:3.4});q.keys=[[S0,0],[0,0]];return q},
 begin(q){q.t0=performance.now()},
 side(sd){const q=r;if(q.st!=='cor'||q.i>=4)return;const c=K[q.i],ok=sd===q.sq[q.i];q.ok[q.i]=ok;q.i++;const d=ok?4.7*c.dir:-(HW+1.4)*c.dir,k=q.keys.filter(x=>x[0]<=q.s);q.keys=[...q.keys.filter(x=>x[0]<c.s-1&&x[0]!==c.s-1),[c.s+c.arc*.5,d]].sort((a,b)=>a[0]-b[0]);if(q.i===4)q.keys.push([c.s+c.arc+26,-3.6*c.dir],[c.s+c.arc+90,0]);if(!ok)q.hits=[...(q.hits||[]),c.s+c.arc*.5];beep(ok?880:240);buzz(ok?14:[40,30,40]);this.tiles(q);if(q.i>=4)this.fin()},
 fin(){const q=r;q.st='out';q.mt=q.t;const n=q.ok.filter(Boolean).length;q.n=n;q.q=cl(n/4*(.75+.25*q.left/3.4),0,1);q.g=q.q>.75?'P':q.q>.35?'O':'M';say(n+' / 4',q.q>.75?'Clean!':q.q>.35?'Messy, but through':'Clipped the cones!',q.q>.75?'#7a2fc0':q.q>.35?'#1f8f63':'#c81e30');q.go=K[3].s+K[3].arc},
 tiles(q){[0,1,2,3].forEach(i=>{const e=$('arw').children[i];e.textContent=q.sq[i]<0?'◀':'▶';e.className=i<q.i?(q.ok[i]?'ok':'no'):i===q.i&&q.st!=='idle'?'cur':''})},
 step(dt){const q=r;q.t+=dt;if(q.st==='cor'){q.left=Math.max(0,3.4-(performance.now()-q.t0)/1000);$('tb').style.width=q.left/3.4*100+'%';if(q.left<=0){while(q.i<4)q.ok[q.i++]=false;q.keys=[[S0,q.d],[q.s,q.d],[q.s+22,-(HW+2.5)*K[3].dir],[K[3].s+K[3].arc+60,0]];this.tiles(q);this.fin()}}
  /* the car goes as fast as you read the bends */
  const w=q.st==='cor'?K[q.i].s-5-q.s:99,go=q.st==='out'||q.i>0||q.s>20?1:1;let v=q.st==='cor'?cl(w*2.6,7,q.i?33:44):Math.min(50,q.v+(q.s>K[3].s?20:12)*dt);v=cl(v,q.v-46*dt,q.v+34*dt);if(q.st==='cor'&&w<.6)v=Math.min(v,1.5);if(q.end)v=Math.max(10,q.v-q.v*.4*dt);
  const v0=q.v,s0=q.s;q.d=lineK(q.keys,q.s);rush(q,Math.max(1,v),dt);q.bk=v<v0-.2?1:Math.max(0,q.bk-dt*8);for(const h of q.hits||[])if(s0<h&&q.s>=h){C.pv+=5;C.rv+=4*(q.d>0?1:-1);C.tv[0]+=.5;C.tv[1]+=.5;q.cone=q.t;buzz([50,20,50])}
  if(q.st==='out'&&(q.t-q.mt>1.3&&q.s>q.go+8||q.t-q.mt>4)&&!q.sd){q.sd=1;result()}car(dt);engine()},
 road(){},cars(D,q){K.forEach((c,i)=>{for(const u of[.15,.55]){const s=c.s+c.arc*u,sd=-c.dir,o=at(s,sd*(HW+3.4)),a=proj(o.x,0,o.z);if(a.z>1.4&&a.z<200)D.push({z:a.z,f(){const w=2.7*a.k,h=1.5*a.k,y=a.y-2*a.k;g.fillStyle='#3a3f55';g.fillRect(a.x-w*.35,y+h,w*.07,a.y-y-h);g.fillRect(a.x+w*.28,y+h,w*.07,a.y-y-h);g.drawImage(SP.ar[c.dir],a.x-w/2,y,w,h)}})}
   const hit=q.ok[i]===false&&q.s>c.s+c.arc*.45;for(let k=0;k<4;k++){const s=c.s+c.arc*(.2+k*.2),o=at(s,-c.dir*(HW+1.1)),t=hit?q.t-(q.cone||q.t):0,a=proj(o.x+(hit?Math.sin(k*3)*t*5:0),hit?Math.max(0,.2+t*(5+k)-t*t*9):0,o.z);if(a.z>1.4&&a.z<120)D.push({z:a.z-.05,f(){const h=.85*a.k;g.save();g.translate(a.x,a.y);if(hit)g.rotate(t*(6+k)*(k%2?1:-1));g.fillStyle='#ff6a1a';g.beginPath();g.moveTo(-h*.3,0);g.lineTo(-h*.06,-h);g.lineTo(h*.06,-h);g.lineTo(h*.3,0);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-h*.2,-h*.38);g.lineTo(-h*.13,-h*.66);g.lineTo(h*.13,-h*.66);g.lineTo(h*.2,-h*.38);g.fill();g.fillStyle='#d9480f';g.fillRect(-h*.38,-h*.07,h*.76,h*.1);g.restore()}})}})},
 hud(q){$('hd').textContent=q.left.toFixed(1);$('hu').textContent='seconds left'},
 res(){const q=r;top2(q.n+' / 4',q.q>.75?'w':q.q>.35?'':'l','bends read right',...soloT(q.q));$('ln2').innerHTML='<h2><span>Your reads</span></h2><div class="ars">'+q.sq.map((d,i)=>`<b class="${q.ok[i]?'ok':'no'}">${d<0?'◀':'▶'}</b>`).join('')+'</div>'}},
/* hold for throttle and keep the needle in the moving green zone: 2.4 s in the dry, 3 s in the wet */
traction:{n:'Traction',b:'THROTTLE',tip:f=>(T.wet?'Wet track. ':'')+'<b>Hold</b> for throttle, let go to lift. Keep the needle in the moving green. Too much and the rear slides. '+(f?f+' is behind you.':''),
 fresh(){const D=T.dir;K=[mkK(60,30,95,D,20,0)];S0=-60;S1=760;const c=K[0],q=base({s:c.s+c.arc*.3,v:19,x:.3,b0:.45,u:0,inB:0,held:0,TT:G.grip?3:2.4,tr:[],gg:-8.6,rd:0,rvx:0,glow:0,side:0});q.keys=[[S0,4.6*D],[c.s+c.arc*.45,4.6*D],[c.s+c.arc+34,-4.4*D],[c.s+c.arc+150,0]];return q},
 begin(q){q.at=q.t+.8;say(T.wet?'WET GRIP':'GET READY','Hold to add throttle','#151a33',800)},
 down(){const q=r;if(q.st==='cor'){q.held=1;$('brk').classList.add('dn')}},up(){const q=r;q.held=0;$('brk').classList.remove('dn')},
 step(dt){const q=r;q.t+=dt;let f=.5;if(q.st==='cor'&&q.t>=q.at){q.u+=dt;const u=q.u;q.b0=.45+.18*Math.sin(u*1.7)+.06*Math.sin(u*4.3);q.x=cl(q.x+(q.held?.85:-.75)*dt+Math.sin(u*9)*.004*dt*60,0,1);const e=q.x<q.b0-.1?-1:q.x>q.b0+.1?1:0;if(!e)q.inB+=dt;q.e=e;q.ex=e?Math.abs(q.x-q.b0)-.1:0;f=e<0?.3:e>0?.28:1;q.tr.push([u,e]);
   if(u>=q.TT){q.st='out';q.mt=q.t;q.held=0;q.q=G.grip?cl(q.inB/q.TT,0,1):cl(q.inB/q.TT*1.15,0,1);q.g=q.q>.75?'P':q.q>.35?'O':'M';q.lost=G.grip?q.q<.3:q.q<=.35;q.slow=q.lost&&q.tr.filter(z=>z[1]<0).length>q.tr.filter(z=>z[1]>0).length;q.spun=q.lost&&!q.slow;$('brk').classList.remove('dn');say(q.slow?'TOO SLOW':q.lost?'LOST THE REAR':q.q>.75?'SMOOTH AS SILK':'SAFE',Math.round(q.inB/q.TT*100)+'% in the green',q.lost?'#c81e30':q.q>.75?'#7a2fc0':'#1f8f63');buzz(q.lost?[60,30,90]:25)}}
  const o=q.st==='out',slide=q.st==='cor'&&q.e>0?cl(.035+q.ex*.5,0,.17):0,D=T.dir;const tgt=o&&q.spun?D*1.15*sm((q.t-q.mt)/1.1):slide*(D+Math.sin(q.t*9)*.8);q.yo=mix(q.yo,tgt,1-Math.exp(-dt*(o?7:9)));q.so=mix(q.so,o&&q.spun?-D*.6:-q.yo*3.4,1-Math.exp(-dt*12));
  let v=q.v;if(o&&q.spun)v=Math.max(3,v-19*dt);else v=Math.min(58,v+(o?(q.slow?.15:.8):q.t<q.at?.15:f)*(T.wet?13:17)*(1-.5*(v/VMAX)**2)*dt);if(q.end)v=Math.max(3,q.v-q.v*.5*dt);q.d=lineK(q.keys,q.s);rush(q,v,dt);q.bk=0;
  const share=q.u>.2?q.inB/q.u:.6,to=o?(q.lost?11:q.q>.75?-17:-8.5):mix(-5.8,-12.5,share);q.gg=mix(q.gg,to,1-Math.exp(-dt*(o?(q.lost?1.7:1.2):1.6)));q.rd=mix(q.rd,o&&q.lost?-D*3.4:q.d*.8,1-Math.exp(-dt*3));q.glow=0;const pn=G.foe&&q.gg>2?G.pos+1:G.pos;if(q.pn&&pn!==q.pn)$('hp').textContent='P'+pn;q.pn=pn;
  if(o&&q.t-q.mt>2.3&&!q.sd){q.sd=1;result()}$('tzn').style.left=(q.b0-.1)*100+'%';$('tnd').style.left=q.x*100+'%';$('ttx').textContent=q.st!=='cor'||q.t<q.at?'Hold to add throttle':q.e<0?'More throttle':q.e>0?'Too much, lift':'In the green';$('ttx').style.color=q.e>0?'#c81e30':q.e===0?'#12805a':'#565d78';$('tb').style.width=(1-cl(q.u/q.TT,0,1))*100+'%';car(dt);if(slide)q.snd=172+q.ex*120;engine()},
 road(q){for(let i=1;i<(q.sk||(q.sk=[])).length;i++){const a=q.sk[i];strip(a[0],a[0]+1.2,a[1]-.2,a[1]+.2,'rgba(12,10,20,.25)')}},
 cars(D,q){if(G.foe&&q.gg>-1.5)rival(D,{s:q.s+CON+q.gg+.2,d:q.rd,k:foe()[1],sp:.6,spin:q.sp*1.3,rb:-.3})},over(q,t){if(G.foe)mirror(q,t)},
 hud(q){$('hd').textContent=Math.round((q.u>0?q.inB/q.u:0)*100)+'%';$('hu').textContent='in the green';$('hg').textContent=!G.foe?Zn():q.gg>-1.5?'got past':(Math.abs(q.gg)/VMAX*2.6).toFixed(1)+' s behind'},
 res(){const q=r;top2(q.slow?'Slow':q.lost?'Slide':q.q>.75?'Silk':'Safe',q.lost?'l':q.q>.75?'w':'',q.slow?'not enough throttle':q.lost?'you lost the rear':q.q>.75?'perfect traction':'some time lost',...(G.foe?[q.lost?P$(G.pos)+' → '+P$(G.pos+1):'Still '+P$(G.pos),q.lost?foe()[0]+' got past':foe()[0]+' stayed behind']:[q.spun||q.slow?'−2.5 s':q.q>.75?'+0.3 s':'No time lost',q.lost?'lost':q.q>.75?'gained':'clean enough']));let h='',N=48;for(let i=0;i<N;i++){const a=i/N*q.TT,x=q.tr.find(z=>z[0]>=a),e=x?x[1]:0;h+=`<u style="left:${i/N*100}%;width:${100/N+.2}%;background:${e<0?'#f3c65a':e>0?'#e5554b':'#2fae78'}"></u>`}$('ln2').innerHTML='<h2><span>Your throttle</span><span>'+Math.round(q.inB/q.TT*100)+'% in the green</span></h2><div class="trc">'+h+'</div><div class="lg"><i style="background:#f3c65a"></i>too little<i style="background:#2fae78"></i>right<i style="background:#e5554b"></i>too much</div>'}}
};

/* ---------- restart, slow car (cockpit) and the pit stop (camera above the box). Times and scores are the game's own ---------- */
const flag=(t,s,c)=>{const e=$('flag');e.className=c;e.children[1].innerHTML=t+(s?'<small>'+s+'</small>':'')};
const others=n=>{const ks=Object.keys(TM).filter(k=>k!==my&&!(G.foe&&k===G.foe.k)),i=Math.random()*ks.length|0;return[...Array(n)].map((_,j)=>ks[(i+j*3)%ks.length])};
const led=(D,s,sd,c,tx)=>{const o=at(s,sd*8.7),a=proj(o.x,0,o.z);if(a.z>1.3&&a.z<260)D.push({z:a.z,f(){const w=1.9*a.k,h=1.35*a.k,y=a.y-2.7*a.k;g.fillStyle='#3a3f55';g.fillRect(a.x-w*.05,a.y-1.5*a.k,w*.1,1.5*a.k);g.fillStyle='#151a33';g.fillRect(a.x-w/2,y,w,h);g.fillStyle=c;g.fillRect(a.x-w*.42,y+h*.12,w*.84,h*.76);if(w>16&&tx){g.fillStyle='#151a33';g.font='italic 700 '+h*.62+'px \'Chakra Petch\',sans-serif';g.textAlign='center';g.fillText(tx,a.x,y+h*.72)}}})};
X.restart={n:'Restart',b:'GO',tip:()=>'Safety car is in this lap. Tap <b>Go</b> the moment it turns <b>green</b>. Do not jump it.',two:1,
 fresh(){K=[mkK(430,60,80,T.dir,30,0)];S0=-60;S1=1100;const q=base({s:0,v:22,rt:null,to:9.5,wait:900+Math.random()*1500,out:0});q.keys=[[S0,0],[0,0]];q.cars=G.ahead.slice(0,4).map((k,i)=>({k,g:9.5+i*13,g0:9.5+i*13,ph:i*2.1,sp:i,rc:.2+i*.09}));flag('WAIT','safety car','amb');return q},
 begin(q){q.t0=performance.now();q.tm=[setTimeout(()=>{if(r!==q||q.st!=='cor')return;requestAnimationFrame(()=>{if(r!==q||q.st!=='cor')return;q.out=performance.now();q.ot=q.t;flag('GREEN','go go go','grn');beep(990);q.tm.push(setTimeout(()=>{if(r===q&&q.rt==null)this.go(2)},2000))})},q.wait)]},
 down(e){const q=r;if(q.st!=='cor'||q.rt!=null)return;if(!q.out){q.early=1;this.go(1)}else this.go(Math.max(0,(touchT(e)-q.out)/1000))},
 go(x){const q=r;q.rt=x;q.tm.forEach(clearTimeout);q.q=q.early?.1:cl((.5-x)/.3,0,1);q.st='out';q.mt=q.t;q.to=q.early?24:q.q>.7?1.6:q.q>.2?8:17;$('brk').classList.add('dn');C.pv-=2.6;buzz(q.early?[50,40,50]:25);if(q.early)flag('WAIT','too early','red');say(q.early?'TOO EARLY':Math.round(x*1000)+' ms',q.early?'Hold it':q.q>.7?'Off like a rocket':q.q>.2?'Standard restart':'Slow away',q.early?'#c81e30':q.q>.7?'#7a2fc0':q.q>.2?'#1f8f63':'#b97f00',1600)},
 step(dt){const q=r;q.t+=dt;const u=q.st==='out'?q.t-q.mt:0;let v=q.v;if(q.st==='out'){if(q.early&&u>.45&&u<1.3)v=Math.max(20,v-24*dt);else v=Math.min(80,v+15*(1-.6*(v/VMAX)**2)*dt)}if(q.end)v=Math.max(20,q.v-q.v*.4*dt);
  const w=q.st==='cor'?1:Math.max(0,1-u*1.6);q.d=mix(q.d,1.1*w*Math.sin(q.t*1.9),1-Math.exp(-dt*6));if(q.to<3&&u>0)q.d=mix(q.d,-2.6*T.dir,1-Math.exp(-dt*2.4*sm(u)));rush(q,v,dt);q.bk=0;const k=sm((u-.15)/2.6);
  q.cars.forEach((c,i)=>{const lag=q.out&&q.st==='cor'&&q.t>q.ot+c.rc?(c.x=(c.x||0)+(q.t-q.ot-c.rc)*13*dt):(c.x||0);c.g=mix(c.g0+Math.sin(q.t*.8+i)*.5+lag,q.to+(q.to<3?1.5:0)+i*(q.early?14:15),k);c.d=(q.st==='cor'&&!q.out?1:w)*1.5*Math.sin(q.t*2.1+c.ph)+(i===0&&q.to<3?1.8*T.dir*k:0);c.sp=(c.sp+q.v/.37*.2*dt)%TAU});
  if(u>3&&!q.sd){q.sd=1;result()}car(dt);engine()},
 road(){},cars(D,q){for(let s=20;s<400;s+=38)for(const sd of[-1,1])led(D,s,sd,q.out&&!q.early?'#2fd07c':Math.sin(q.t*9)>-.2?'#ffc21a':'#6b5410',q.out&&!q.early?'':'SC');q.cars.forEach(c=>rival(D,{s:q.s+CON+c.g+1.2,d:c.d,k:c.k,sp:q.v/VMAX,spin:c.sp,rb:q.st==='out'?-.4:0}))},
 hud(q){$('hd').textContent=q.st==='out'?q.cars[0]?((q.cars[0].g+5)/Math.max(30,q.v)).toFixed(1):'':'';$('hu').textContent=G.pos>1?'s to '+P$(G.pos-1):'';Q$('.dis').style.visibility=q.st==='out'?'':'hidden'},
 res(){const q=r;top2(q.early?'Early':Math.round(q.rt*1000)+' ms',q.early?'l':q.q>.7?'w':'',q.early?'you went before green':'to hit the throttle',q.early?'Nearly a penalty':q.q>.7?'Strong':q.q>.2?'Steady':'Slow',!G.foe?(q.q>.7?'you break away':'they are right behind you'):q.early?foe()[0]+' pulled away':q.q>.7?'right behind '+foe()[0]:q.q>.2?foe()[0]+' stays ahead':foe()[0]+' pulled away');const x=v=>cl((v-.1)/.6*100,1,99);$('ln2').innerHTML='<h2><span>Your reaction</span></h2><div class="trc big"><u style="left:0;width:'+x(.29)+'%;background:#7a2fc0"></u><u style="left:'+x(.29)+'%;width:'+(x(.44)-x(.29))+'%;background:#2fae78"></u><u style="left:'+x(.44)+'%;width:'+(100-x(.44))+'%;background:#f3c65a"></u>'+(q.early?'':'<em style="left:'+x(q.rt)+'%"></em>')+'</div><div class="lg"><i style="background:#7a2fc0"></i>under 290 ms<i style="background:#2fae78"></i>under 440 ms</div>'}};
X.lane={n:'Slow car',tip:()=>'A slow car is in your way. Tap the <b>clear side</b>, fast. He can switch lanes.',two:1,lr:1,
 fresh(){K=[mkK(560,60,70,T.dir,35,0)];S0=-60;S1=1100;const q=base({s:0,v:62,car:Math.random()<.5?-1:1,g0:25,gap:25,sw:Math.random()<.55?520+Math.random()*300:0,k:foe()[1]});q.keys=[[S0,0],[0,0]];q.cd=q.car*2.7;return q},
 begin(q){q.t0=performance.now()},
 side(sd,e){const q=r;if(q.st!=='cor')return;const t=touchT(e)-q.t0;this.fin(sd===q.car?0:cl(1-t/1900,.4,1),sd,t)},
 fin(v,sd,t){const q=r;q.q=v;q.st='out';q.mt=q.t;q.hit=v===0;q.to=sd?sd*2.8:q.d;q.ms=t;q.gh=q.gap;buzz(q.hit?[60,40,90]:20);say(q.hit?(sd?'WRONG SIDE':'TOO SLOW'):v>.75?'THROUGH!':'CLOSE',q.hit?'':Math.round(t)+' ms',q.hit?'#c81e30':v>.75?'#7a2fc0':'#1f8f63',1500)},
 step(dt){const q=r;q.t+=dt;const now=performance.now()-q.t0;if(q.st==='cor'){if(q.sw&&now>q.sw){q.sw=0;q.car=-q.car;q.moved=1;beep(660)}q.gap=q.g0-now/2200*20.5;if(now>2200)this.fin(0,0,2200)}
  const u=q.st==='out'?q.t-q.mt:0;q.cd=mix(q.cd,q.car*2.7,1-Math.exp(-dt*11));let v=q.v;if(q.st==='out'){q.d=mix(q.d,q.to,1-Math.exp(-dt*(q.hit?5:7)));if(q.hit){if(!q.bang){q.gap-=(20+q.gh)*dt;if(q.gap<1.4){q.bang=1;q.gap=1.4;C.pv+=7;C.rv+=5*(q.d>0?1:-1);C.tv[0]+=.6;C.tv[1]+=.6;buzz([80,40,60])}}else{q.gap+=11*dt;v=Math.max(24,v-26*dt)}}else{q.gap-=(u<.16?13:32)*dt;v=Math.min(66,v+4*dt)}}
  if(q.end)v=Math.max(20,q.v-q.v*.3*dt);rush(q,v,dt);q.bk=q.hit&&v<62?1:0;q.csp=((q.csp||0)+45/.37*.2*dt)%TAU;if(u>(q.hit?2:1.9)&&!q.sd){q.sd=1;result()}car(dt);engine()},
 road(q){if(q.st!=='cor')return;const a=q.s+CON+1,b=q.s+CON+q.gap+28;for(const sd of[-1,1])for(let s=Math.floor(a/6)*6;s<b;s+=6)strip(Math.max(a,s),s+6.03,sd>0?.15:-HW+.3,sd>0?HW-.3:-.15,sd===q.car?'rgba(226,38,46,.42)':'rgba(31,190,110,.42)')},
 cars(D,q){if(q.gap>-3.4)rival(D,{s:q.s+CON+q.gap+1.2,d:q.cd,k:q.k,sp:.55,spin:q.csp,rb:0,br:Math.sin(q.t*24)>0,smoke:q.bang?.6:0})},
 over(q){if(q.st==='cor'){const o=at(q.s+CON+q.gap+1.2,-q.car*2.7),a=proj(o.x,0,o.z);label('CLEAR',W/2-q.car*W*.25,HOR+W*.27,'#149457');label('SLOW',W/2+q.car*W*.25,HOR+W*.27,'#d8122a')}},
 hud(q){$('hd').textContent=q.st==='cor'?Math.max(0,2.2-(performance.now()-q.t0)/1000).toFixed(1):q.hit?'Hit':'Past';$('hu').textContent=q.st==='cor'?'seconds left':'slow car';Q$('.dis').style.visibility=q.st==='idle'?'hidden':''},
 res(){const q=r;top2(q.hit?'Hit!':q.q>.75?'Through!':'Close',q.hit?'l':q.q>.75?'w':'',q.hit?(q.ms>=2200?'you never moved':'you picked his side'):'you picked the clear side',q.hit?'−0.8 s':q.q>.75?'+0.3 s':'No time lost',q.moved?'he switched lanes':'he stayed in his lane');$('ln2').innerHTML='<h2><span>Your reaction</span><span>'+(q.ms/1000).toFixed(2)+' s</span></h2><div class="trc big"><u style="left:0;width:21.6%;background:#7a2fc0"></u><u style="left:21.6%;width:78.4%;background:#2fae78"></u><em style="left:'+cl(q.ms/22,1,99)+'%"></em></div><div class="lg"><i style="background:#7a2fc0"></i>through<i style="background:#2fae78"></i>close</div>'}};

/* ---------- pit stop ---------- */
const TOPS={},WP=[[-.82,1.53],[.82,1.53],[-.82,-1.88],[.82,-1.88]],WN=['Front left','Front right','Rear left','Rear right'];
function topOf(k){if(TOPS[k])return TOPS[k];const im=IMG['t'+k];if(!im||!im.complete||!im.naturalWidth)return null;return TOPS[k]=can(700,274,x=>{x.drawImage(im,0,0,700,274);for(const X of[67,494])for(const Y of[0,209])x.clearRect(X,Y,97,65);
 x.globalCompositeOperation='source-atop';const l=x.createLinearGradient(0,30,0,244);l.addColorStop(0,'rgba(255,255,255,.2)');l.addColorStop(.34,'rgba(255,255,255,.05)');l.addColorStop(.5,'rgba(255,255,255,.2)');l.addColorStop(.62,'rgba(10,8,30,.06)');l.addColorStop(1,'rgba(10,8,30,.36)');x.fillStyle=l;x.fillRect(0,0,700,274)})}
const RR=(x,y,w,h,q)=>{g.beginPath();g.roundRect(x,y,w,h,q)};
function tyreTop(x,y,c,old,rot,z){g.save();g.translate(x,y);if(rot)g.rotate(rot);if(z)g.scale(1+z*.08,1+z*.08);g.fillStyle='rgba(8,8,18,.35)';RR(-.24+.05+(z||0)*.08,-.36-.06-(z||0)*.08,.48,.73,.09);g.fill();const l=g.createLinearGradient(-.245,0,.245,0);l.addColorStop(0,'#0e0f14');l.addColorStop(.18,'#24262e');l.addColorStop(.45,old?'#3b3c42':'#33363f');l.addColorStop(.85,'#1d1f26');l.addColorStop(1,'#0c0d11');g.fillStyle=l;RR(-.245,-.365,.49,.73,.085);g.fill();g.fillStyle=c;for(const s of[-1,1]){RR(s*.216-.012,-.27,.024,.54,.012);g.fill()}
 const v=g.createLinearGradient(0,-.365,0,.365);v.addColorStop(0,'rgba(0,0,0,.5)');v.addColorStop(.3,'rgba(255,255,255,.05)');v.addColorStop(.55,'rgba(255,255,255,.09)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;RR(-.245,-.365,.49,.73,.085);g.fill();if(old){g.fillStyle='rgba(120,112,108,.3)';for(let i=0;i<9;i++)g.fillRect(-.16+(i*37%30)/100,-.3+(i*53%58)/100,.05,.018)}g.restore()}
function carTop(k,x,y,o){const im=topOf(k),up=o.up||0;if(!im)return;g.save();g.translate(x,y);if(o.a)g.rotate(-o.a);g.save();g.translate(.1+up*.1,-.1-up*.1);g.fillStyle='rgba(8,8,20,.38)';RR(-.62,-2.75,1.24,5.2,.5);g.fill();RR(-.95,2.1,1.9,.6,.15);g.fill();RR(-.72,-2.8,1.44,.55,.1);g.fill();g.restore();
 WP.forEach((w,i)=>{const s=o.w&&o.w[i];g.fillStyle='#565b66';g.beginPath();g.arc(w[0]*.86,w[1],.13,0,TAU);g.fill();g.fillStyle='#b9bec9';g.beginPath();g.arc(w[0]*.93,w[1],.055,0,TAU);g.fill();if(!s||s.on!==0)tyreTop(w[0],w[1],s?s.c:o.c||'#ffffff',s&&s.old)});
 g.save();g.scale(1+up*.012,1+up*.012);g.rotate(Math.PI/2);g.scale(1,-1);g.imageSmoothingQuality='high';g.drawImage(im,-2.8,-1.096,5.6,2.192);g.restore();g.restore()}
/* one mechanic from above: hands at tx,ty */
function man(x,y,tx,ty,o){o=o||{};const L=TM[o.k||my],a=Math.atan2(ty-y,tx-x),ca=Math.cos(a),sa=Math.sin(a),X=(f,l)=>x+f*ca-l*sa,Y=(f,l)=>y+f*sa+l*ca,ink='#14172a';
 const suit=lumi(L.b)<.13?mixc(L.b,'#ffffff',.14):L.b,hel=lumi(L.s)>lumi(L.b)+.1||lumi(L.s)<lumi(L.b)-.1?L.s:L.a;
 g.fillStyle='rgba(8,8,20,.3)';g.beginPath();g.ellipse(x+.09,y-.09,.36,.33,a,0,TAU);g.fill();g.lineCap='round';
 for(const s of[-1,1]){g.strokeStyle=ink;g.lineWidth=.2;g.beginPath();g.moveTo(X(-.05,s*.12),Y(-.05,s*.12));g.lineTo(X(-.34,s*.17),Y(-.34,s*.17));g.stroke()}
 for(const s of[-1,1]){const hx=tx-sa*s*(o.sp||.1),hy=ty+ca*s*(o.sp||.1),ex=(X(.16,s*.32)+hx)/2-sa*s*.05,ey=(Y(.16,s*.32)+hy)/2+ca*s*.05;for(const[c,w]of[[ink,.19],[suit,.135]]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();g.moveTo(X(.02,s*.24),Y(.02,s*.24));g.lineTo(ex,ey);g.lineTo(hx,hy);g.stroke()}g.fillStyle=ink;g.beginPath();g.arc(hx,hy,.075,0,TAU);g.fill()}
 g.fillStyle=ink;g.beginPath();g.ellipse(x,y,.24,.37,a,0,TAU);g.fill();g.fillStyle=suit;g.beginPath();g.ellipse(x,y,.2,.33,a,0,TAU);g.fill();g.strokeStyle=L.a;g.lineWidth=.05;g.beginPath();g.moveTo(X(-.1,-.24),Y(-.1,-.24));g.lineTo(X(-.1,.24),Y(-.1,.24));g.stroke();
 const hx=X(.09,0),hy=Y(.09,0);g.fillStyle=ink;g.beginPath();g.arc(hx,hy,.185,0,TAU);g.fill();g.fillStyle=hel;g.beginPath();g.arc(hx,hy,.155,0,TAU);g.fill();g.strokeStyle='#1c2036';g.lineWidth=.07;g.beginPath();g.arc(hx,hy,.12,a-.9,a+.9);g.stroke();g.strokeStyle=suit;g.lineWidth=.05;g.beginPath();g.moveTo(hx-ca*.15,hy-sa*.15);g.lineTo(hx+ca*.05,hy+sa*.05);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(hx-.05,hy+.06,.035,0,TAU);g.fill()}
const lumi=c=>{const v=hx(c);return(v[0]*.3+v[1]*.59+v[2]*.11)/255},mixc=(a,b,t)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const easeO=x=>1-(1-cl(x,0,1))**3;
function pitBase(o){K=[mkK(300,40,60,1,30,0)];S0=-60;S1=400;return base(Object.assign({pit:1,keys:[[S0,0],[0,0]],v:0,s:0,cx:0,cy:-11,ca:0,up:0,w:[0,1,2,3].map(()=>({p:0,on:1,old:1,c:COL[G.comp],n:COL[G.next],run:0})),vw:6.1,vx:0,vy:-.1,zw:6.1,zx:0,zy:-.1,sk:[],tm:[],crew:0},o))}
/* the stop clock is the game's own formula, so it always ends on the time you get */
function pitStep(dt){const q=r;q.t+=dt;if(q.st==='cor'&&!q.at){q.cy=-11+11*easeO(q.t/1.15);q.v=q.t<1.1?18*(1-q.t/1.15):0;if(q.t>=1.15){q.at=q.t;q.cy=0;beep(300);buzz(18)}}
 q.up=mix(q.up,q.at&&!q.go?1:0,1-Math.exp(-dt*14));q.crew=mix(q.crew,q.at&&!q.go?1:0,1-Math.exp(-dt*(q.go?9:10)));
 q.w.forEach((w,i)=>{if(w.run){w.p=Math.min(1,w.p+dt/w.run);if(w.p>=.2&&w.old){w.on=0}if(w.p>=.68&&w.old){w.old=0;w.on=1;w.c=w.n}if((w.p<.2||w.p>.7&&w.p<1)&&Math.random()<.7)spark(q,i);if(w.p>=1)w.run=0}});
 if(q.go){const u=q.t-q.go;if(q.bad){const s=Math.min(u,.42);q.cy=9*s*s*1.6;q.cx=1.05*sm(u/.45);q.ca=.2*sm(u/.3)*(1-sm((u-.35)/.4)*.4)}else{q.cy=5.6*u*u;q.cx=3.45*sm((u-.18)/1.1);q.ca=.38*Math.sin(Math.PI*cl((u-.12)/1.15,0,1))}if(!q.bad&&u<.9&&Math.random()<.8)for(const s of[-1,1])q.sk.push({x:q.cx+s*.82,y:q.cy-2.2,vx:s*.4,vy:-1.4,l:.7,m:.7,c:0})}
 for(const s of q.sk){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt}q.sk=q.sk.filter(s=>s.l>0);const k=1-Math.exp(-dt*13);q.zw=mix(q.zw,q.vw,k);q.zx=mix(q.zx,q.vx,k);q.zy=mix(q.zy,q.vy,k);
 q.snd=q.go?150+cl(q.t-q.go,0,1)*30:q.at?74:110;engine()}
const spark=(q,i)=>{const w=WP[i],s=Math.sign(w[0]),a=Math.random()*TAU;q.sk.push({x:w[0]+s*.26,y:w[1],vx:Math.cos(a)*2.2+s*1.2,vy:Math.sin(a)*2.6,l:.2,m:.2,c:1})};
function pitDraw(){const q=r,U=W/q.zw,L=TM[my],t=q.t;g.setTransform(DPR,0,0,DPR,0,0);const x0=q.zx-q.zw/2,H2=H/U,cy=q.zy,yT=cy+H2/2,yB=cy-H2/2;g.fillStyle=T.wet?'#565c69':T.night?'#4d4a63':'#74747d';g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2+(H>700?6:10));g.scale(U,-U);g.translate(-q.zx,-cy);
 const B=yB-1,Tt=yT+1;/* apron, box, fast lane */
 g.fillStyle=T.wet?'#7b8390':T.night?'#6a6785':'#a9a7a4';g.fillRect(-9,B,6.95,Tt-B);g.fillStyle='rgba(20,18,40,.05)';for(let i=0;i<60;i++){const X=-2+(i*47%97)/97*8,Y=B+(i*29%83)/83*(Tt-B);g.fillRect(X,Y,.3+(i%5)*.14,.03+(i%3)*.05)}
 for(const y of[-10.5,0,10.5]){const me0=y===0,k=me0?my:y<0?q.nb[0]:q.nb[1],M=TM[k];g.fillStyle=M.b;g.globalAlpha=T.night?.5:.62;g.fillRect(-2.02,y-4.3,.16,8.6);g.fillRect(1.86,y-4.3,.16,8.6);g.globalAlpha=1;g.fillStyle='#f4f2ec';for(const e of[-4.3,4.22])g.fillRect(-1.86,y+e,3.72,.08);g.save();g.translate(0,y+3.72);g.scale(1,-1);g.font='italic 700 .82px \'Chakra Petch\',sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.72)';g.fillText(k,0,.1);g.restore();g.fillStyle='#ffd23f';for(const w of WP)g.fillRect(w[0]*1-.3,y+w[1]+.42,.6,.05);/* garage */
  g.fillStyle='#e9e6de';g.fillRect(-9,y-4.6,6.25,9.2);g.fillStyle=M.b;g.fillRect(-2.95,y-4.6,.2,9.2);g.fillStyle='rgba(10,8,30,.16)';g.fillRect(-2.75,y-4.6,.16,9.2)}
 g.fillStyle='#fff';g.fillRect(2.32,B,.09,Tt-B);g.fillStyle='rgba(255,255,255,.85)';for(let y=Math.floor(B/1.6)*1.6;y<Tt;y+=1.6)g.fillRect(5.25,y,.08,.8);g.fillStyle='rgba(15,14,25,.12)';for(const d of[-.82,.82])g.fillRect(3.5+d-.2,B,.4,Tt-B);g.fillStyle='rgba(15,14,25,.2)';for(const d of[-.82,.82])g.fillRect(d-.17,-5.2,.34,3.2);
 if(T.wet){g.fillStyle='rgba(190,214,240,.13)';for(let i=0;i<9;i++){g.beginPath();g.ellipse(-2+(i*41%70)/10,B+(i*31%89)/89*(Tt-B),.9,.35,0,0,TAU);g.fill()}}
 /* traffic in the fast lane */
 /* always G.alt: the only other car whose picture from above is loaded */
 if(q.tr){g.save();carTop(q.tr.k,q.tr.x,q.tr.y,{c:'#ffd23f',a:q.tr.a||0});g.restore()}
 const cr=q.crew,out=1-cr,inx=q.go&&!q.bad?1:0;
 /* wheels that are off the car, then the crew */
 const wheelMen=i=>{const w=WP[i],s=Math.sign(w[0]),S=q.w[i],p=S.p,b=out*.34+(p>=1||S.done?.1:0),wx=w[0],wy=w[1];const oldP=p<=.2?0:sm((p-.2)/.32),newP=sm((p-.34)/.32),X=wx+s*1.02,offY=wy-.78,onY=wy+.78;
  return{s,b,wx,wy,X,offY,onY,oldP,newP,p,S}};
 const under=q.go?0:1;for(let i=0;i<4;i++){const m=wheelMen(i),{s,b,wx,wy,oldP,newP,S,p}=m;if(p>.2||!S.old){const ox=mix(wx,wx+s*.98,oldP),oy=mix(wy,wy-.7,oldP);tyreTop(ox+s*b,oy,q.ow,1,0,Math.sin(Math.PI*oldP));}if(S.old){const nx=mix(wx+s*.98,wx,newP),ny=mix(wy+.7,wy,newP);tyreTop(nx+s*b,ny,S.n,0,0,Math.sin(Math.PI*newP))}}
 const jf=q.go?sm((q.t-q.go)*5):0;
 carTop(my,q.cx,q.cy,{w:q.w,up:q.up,a:q.ca});
 for(let i=0;i<4;i++){const{s,b,wx,wy,oldP,newP,S,p}=wheelMen(i),gx=wx+s*(.3+(q.at?0:.35)+b+(p>.2&&p<.68?.22:0)),act=S.hot;man(wx+s*(1.12+b),wy,gx+s*.16,wy,{sp:.07});/* gun */g.save();g.translate(gx,wy+(act?Math.sin(t*90)*.012:0));g.fillStyle='#14172a';RR(-.17,-.075,.34,.15,.04);g.fill();g.fillStyle='#ffd23f';RR(-.1,-.05,.2,.1,.03);g.fill();g.restore();g.strokeStyle='#e0a81a';g.lineWidth=.035;g.beginPath();g.moveTo(gx+s*.16,wy);g.quadraticCurveTo(wx+s*.9,wy-.5,wx+s*2.6,wy-.2);g.stroke();
  const ox=mix(wx,wx+s*.98,oldP)+s*b,oy=mix(wy,wy-.7,oldP);man(wx+s*(1.0+oldP*.45+b),wy-.86-oldP*.35,p>.02?ox:wx+s*(.55+b),p>.02?oy:wy-.45,{sp:.2});const nx=S.old?mix(wx+s*.98,wx,newP)+s*b:wx+s*(.5+b),ny=S.old?mix(wy+.7,wy,newP):wy+.5;man(wx+s*(1.0+(1-newP)*.42+b),wy+.88+(1-newP)*.32,nx,ny,{sp:.2})}
 /* jacks and the two who hold the car steady */
 const fy=3.62+out*.35,fx=-1.75*jf;g.strokeStyle='#14172a';g.lineWidth=.11;g.beginPath();g.moveTo(fx,fy-.3);g.lineTo(fx,2.72+out*.5);g.stroke();g.strokeStyle=L.a;g.lineWidth=.06;g.stroke();g.fillStyle='#14172a';RR(fx-.32,2.66+out*.5,.64,.13,.04);g.fill();man(fx,fy+.12,fx,fy-.32,{sp:.13});
 if(q.at||q.go){g.strokeStyle='#14172a';g.lineWidth=.11;g.beginPath();g.moveTo(0,-3.6-out*.5);g.lineTo(0,-2.9-out*.5);g.stroke();g.fillStyle='#14172a';RR(-.3,-2.98-out*.5,.6,.13,.04);g.fill();man(0,-3.9-out*.5,0,-3.5-out*.5,{sp:.13});}else man(-1.35,-3.9,-1,-3.5,{sp:.13});
 for(const s of[-1,1])man(s*(1.28+out*.5),-.25,s*(.72+out*.5),-.2,{sp:.16});
 for(const s of q.sk){const a=s.l/s.m;if(s.c){g.strokeStyle=Math.random()<.5?'#fff3b0':'#ffb020';g.globalAlpha=a;g.lineWidth=.03;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x-s.vx*.05,s.y-s.vy*.05);g.stroke()}else{g.globalAlpha=a*.32;g.fillStyle='#eceef3';g.beginPath();g.arc(s.x,s.y,.16+(1-a)*.4,0,TAU);g.fill()}g.globalAlpha=1}
 g.restore();
 if(T.night){g.fillStyle='rgba(16,12,64,.2)';g.fillRect(0,0,W,H);const l=g.createRadialGradient(W/2,H*.5,W*.1,W/2,H*.5,H*.62);l.addColorStop(0,'rgba(255,244,214,.16)');l.addColorStop(1,'rgba(8,6,40,.34)');g.fillStyle=l;g.fillRect(0,0,W,H)}
 if(T.wet){g.fillStyle='rgba(50,64,90,.12)';g.fillRect(0,0,W,H);g.fillStyle='rgba(225,236,250,.5)';for(let i=0;i<26;i++){const u=(t*1.8+i*.37)%1,x=(i*67%97)/97*W,y=((i*43+Math.floor(t*1.8+i*.37)*31)%89)/89*H;g.globalAlpha=(1-u)*.5;g.strokeStyle='#e6eef8';g.lineWidth=1;g.beginPath();g.arc(x,y,2+u*7,0,TAU);g.stroke()}g.globalAlpha=1}
 if(X[MODE].top){g.save();g.translate(W/2,H/2+(H>700?6:10));g.scale(U,-U);g.translate(-q.zx,-cy);X[MODE].top(q,t);g.restore()}
 if(q.edge){const c=q.edge==='g'?'47,208,124':'226,38,46',e=g.createLinearGradient(0,0,W,0);e.addColorStop(0,`rgba(${c},.55)`);e.addColorStop(.12,`rgba(${c},0)`);e.addColorStop(.88,`rgba(${c},0)`);e.addColorStop(1,`rgba(${c},.55)`);g.fillStyle=e;g.fillRect(0,0,W,H)}}
const tint=(s)=>s<2.4?'#7a2fc0':s<3.2?'#1f8f63':'#b97f00',word=(s,a)=>s<2.4?a:s<3.2?'Good stop':'A slow one';
const pitGo=(q,s)=>{q.stop=s;q.q=cl(1-(s-1.9)/2.2,0,1);q.st='out';q.go=q.t+.16;q.w.forEach(w=>{w.hot=0;if(w.old&&!w.run)w.run=.2});say(s.toFixed(1)+' s',word(s,'World-class stop'),tint(s));buzz(30)};
const dots=(i,a)=>$('dts').innerHTML=[0,1,2,3].map(k=>`<i class="${a[k]===1?'ok':a[k]===0?'no':k===i?'cur':''}"></i>`).join('');
const pitWait=(q,f)=>{if(q.at&&!q.beg&&q.st==='cor'){q.beg=1;f()}};
X.wheels={n:'Pit stop',pit:1,two:1,tip:()=>'The car stops, then a wheel lights up. Tap <b>that wheel on the car</b>, all four, as fast as you can. A wrong tap costs 0.4 s.',
 fresh(){const o=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return pitBase({nb:others(2),ow:COL[G.comp],o,i:-1,err:0,ts:[]})},
 begin(){dots(-1,[])},
 clock(q){if(q.i<0)return 0;const t=((q.tE||performance.now())-q.t0)/1000;return(t<1.6?t*1.9/1.6:1.9+(t-1.6)*.9)+q.err*.4},
 tap(k,e){const q=r;if(q.st!=='cor'||q.i<0||q.i>3)return;const n=touchT(e);if(k===q.o[q.i]){q.w[k].run=.42;q.ts.push((n-(q.lt||q.t0))/1000);q.lt=n;q.i++;beep(700+q.i*90);buzz(14);if(q.i>3){q.tE=n;const t=(n-q.t0)/1000;q.st='wait';q.fs=cl(1.9+Math.max(0,t-1.6)*.9+q.err*.4,1.9,7);q.ft=q.t+.36}}else{q.err++;q.bad1=q.t;beep(220);buzz([40,30,40])}dots(q.i,q.ts.map(()=>1))},
 step(dt){const q=r;pitWait(q,()=>q.nx=q.t+.4+Math.random()*.5);if(q.nx&&q.t>=q.nx){q.nx=0;q.i=0;q.t0=performance.now();beep(880);dots(0,[])}if(q.st==='wait'&&q.t>=q.ft)pitGo(q,q.fs);pitStep(dt);if(q.go&&q.t-q.go>1.7&&!q.sd){q.sd=1;result()}},
 top(q,t){if(q.st==='cor'&&q.i>=0&&q.i<4){const w=WP[q.o[q.i]],p=.5+.5*Math.sin(t*11);g.fillStyle='rgba(255,210,63,.5)';RR(w[0]-.36,w[1]-.48,.72,.96,.16);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=.1;RR(w[0]-.42-p*.06,w[1]-.54-p*.06,.84+p*.12,1.08+p*.12,.2);g.stroke();const s=Math.sign(w[0]);g.save();g.translate(w[0],w[1]+.86);g.scale(1,-1);g.fillStyle='#ffd23f';RR(-.46,-.24,.92,.46,.12);g.fill();g.fillStyle='#151a33';g.font='italic 700 .36px \'Chakra Petch\',sans-serif';g.textAlign='center';g.fillText('TAP',0,.12);g.restore()}
  if(q.bad1&&t-q.bad1<.6){g.save();g.translate(0,.3+(t-q.bad1)*.8);g.scale(1,-1);g.globalAlpha=1-(t-q.bad1)/.6;g.fillStyle='#c81e30';RR(-.72,-.3,1.44,.58,.14);g.fill();g.fillStyle='#fff';g.font='italic 700 .42px \'Chakra Petch\',sans-serif';g.textAlign='center';g.fillText('+0.4 s',0,.15);g.restore();g.globalAlpha=1}},
 hud(q){$('hd').textContent=(q.stop||Math.min(9.9,this.clock(q))).toFixed(1);$('hu').textContent='seconds';$('hg').textContent=q.go?'released':q.at?'in the box':'coming in';$('ptx').textContent=q.i<0||q.st==='idle'?'Wait for the light':q.i>3?'Go!':'Tap the lit wheel'},
 res(){const q=r;top2(q.stop.toFixed(1)+' s',q.stop<2.4?'w':q.stop<3.2?'':'l',word(q.stop,'world-class stop').toLowerCase(),'Stop score '+Math.round(q.q*100),q.err?q.err+' wrong tap'+(q.err>1?'s':''):'no wrong taps');const m=Math.max(...q.ts);$('ln2').innerHTML='<h2><span>Your taps</span></h2>'+q.ts.map((t,i)=>`<div class="tr w4"><b>${i+1}</b><span class="nm">${WN[q.o[i]]}</span><i><u style="left:0;width:${t/Math.max(m,.6)*100}%;background:${t<.4?'#7a2fc0':t<.6?'#2fae78':'#f3c65a'}"></u></i><span>${t.toFixed(2)} s</span></div>`).join('')}};
X.gun={n:'Pit stop',b:'WHEEL GUN',pit:1,two:1,tip:()=>'<b>Hold</b> the wheel gun, <b>let go</b> in the green. All four wheels. Too little is loose, too much strips the nut.',
 fresh(){const q=pitBase({nb:others(2),ow:COL[G.comp],i:-1,nv:0,held:0,pen:0,hs:[]});this.zone(q);return q},
 zone(q){q.z0=.6+Math.random()*.18;q.z1=q.z0+.13;q.nv=0;$('gz').style.left=q.z0*100+'%';$('gr').style.left=q.z1*100+'%'},begin(){dots(-1,[])},
 clock(q){if(q.i<0)return 0;const t=((q.tE||performance.now())-q.t0)/1000;return(t<3.2?t*1.9/3.2:1.9+(t-3.2)*.3)+q.pen},
 cam(q){if(q.i>3||q.i<0){q.vw=6.1;q.vx=0;q.vy=-.1;return}const w=WP[q.i];q.vw=3.5;q.vx=w[0]*1.15;q.vy=w[1]-.05},
 down(e){const q=r;if(q.st!=='cor'||q.i<0||q.i>3)return;q.held=1;q.w[q.i].hot=1;$('brk').classList.add('dn')},
 up(){const q=r;$('brk').classList.remove('dn');if(!q.held||q.st!=='cor')return;q.held=0;const x=q.nv-1.1*LAT,ok=x>=q.z0&&x<=q.z1;let g0,m;if(ok){g0='P';m='Spot on'}else if(x>q.z1){g0=x<=q.z1+.03?'O':'M';m='Too tight';q.pen+=g0==='O'?.25:.7}else{g0=x>=q.z0-.03?'O':'M';m='Loose';q.pen+=g0==='O'?.2:.45}
  q.hs.push({x,z0:q.z0,z1:q.z1,g:g0,m});q.w[q.i].hot=0;say(ok?'SPOT ON':m.toUpperCase(),ok?'':'+'+({OToo:.25,MToo:.7,OLoo:.2,MLoo:.45}[g0+m.slice(0,3)])+' s',ok?'#1f8f63':g0==='O'?'#b97f00':'#c81e30',520);beep(ok?940:230);buzz(ok?16:[40,30,40]);q.i++;dots(q.i,q.hs.map(h=>h.g==='P'?1:0));
  if(q.i>3){q.tE=performance.now();const t=(q.tE-q.t0)/1000;q.fs=cl(1.9+Math.max(0,t-3.2)*.3+q.pen,1.9,7);q.st='wait';q.ft=q.t+.4}else{this.zone(q);q.w[q.i].run=.36}this.cam(q)},
 step(dt){const q=r;pitWait(q,()=>{q.i=0;q.t0=performance.now();q.w[0].run=.36;this.cam(q);dots(0,[])});if(q.held){q.nv=Math.min(1.05,q.nv+dt*1.1);if(Math.random()<.8)spark(q,q.i);if(q.nv>=1.05)this.up()}$('gn').style.left=Math.min(100,q.nv*100)+'%';if(q.st==='wait'&&q.t>=q.ft)pitGo(q,q.fs);pitStep(dt);if(q.held)q.snd=190+q.nv*90;if(q.go&&q.t-q.go>1.7&&!q.sd){q.sd=1;result()}},
 top(q,t){if(q.i<0||q.i>3||q.st!=='cor')return;const w=WP[q.i],s=Math.sign(w[0]),A=v=>Math.PI*(1.25-1.5*v),R=.66;g.save();g.translate(w[0],w[1]);g.lineCap='butt';const arc=(a,b,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(0,0,R,A(a),A(b),true);g.stroke()};arc(-.012,1.012,'rgba(20,23,42,.88)',.2);arc(0,q.z0,'#fff',.12);arc(q.z0,q.z1,'#2fae78',.12);arc(q.z1,1,'#e5554b',.12);const a=A(Math.min(1,q.nv));g.strokeStyle='#14172a';g.lineWidth=.12;g.beginPath();g.moveTo(Math.cos(a)*(R-.15),Math.sin(a)*(R-.15));g.lineTo(Math.cos(a)*(R+.15),Math.sin(a)*(R+.15));g.stroke();g.strokeStyle='#ffd23f';g.lineWidth=.06;g.stroke();g.restore()},
 hud(q){$('hd').textContent=(q.stop||Math.min(9.9,this.clock(q))).toFixed(1);$('hu').textContent='seconds';$('hg').textContent=q.go?'released':q.i>=0&&q.i<4?WN[q.i]:q.at?'in the box':'coming in'},
 res(){const q=r;top2(q.stop.toFixed(1)+' s',q.stop<2.4?'w':q.stop<3.2?'':'l',word(q.stop,'world-class stop').toLowerCase(),'Stop score '+Math.round(q.q*100),q.pen?'+'+q.pen.toFixed(2)+' s in mistakes':'no mistakes');$('ln2').innerHTML='<h2><span>Your wheel nuts</span></h2>'+q.hs.map((h,i)=>`<div class="tr w4"><b>${i+1}</b><span class="nm">${WN[i]}</span><i><u style="left:0;width:${h.z0*100}%;background:#ece7dc"></u><u style="left:${h.z0*100}%;width:${(h.z1-h.z0)*100}%;background:#2fae78"></u><u style="left:${h.z1*100}%;right:0;background:#e5554b"></u><em style="left:${cl(h.x*100,1,98)}%"></em></i><span>${h.m}</span></div>`).join('')}};
X.release={n:'Pit stop',b:'RELEASE',pit:1,two:1,tip:()=>'The crew works. Tap <b>Release</b> when the light turns <b>green</b>. Red means a car is coming, so hold.',
 fresh(){const q=pitBase({nb:others(2),ow:COL[G.comp],ph:'work',pen:0,th:Math.random()<.55,tw:1100+Math.random()*900,td:700+Math.random()*500,vw:7.7,zw:7.7,vx:1.02,zx:1.02});flag('WORKING','wait','amb');return q},
 begin(){},
 start(q){q.t0=performance.now();[1,0,3,2].forEach((k,i)=>q.w[k].dl=q.t+.1+i*.07);const D=q.tw/1000;q.w.forEach(w=>w.dur=Math.max(.7,D-.45));q.tm.push(setTimeout(()=>{if(r!==q||q.st!=='cor')return;if(q.th){q.ph='red';flag('CAR COMING','hold','red');beep(300);q.edge='r';q.tr={k:G.alt,x:3.55,y:-9.5,v:17/(q.td/1000)};q.tm.push(setTimeout(()=>this.green(q),q.td))}else this.green(q)},q.tw))},
 green(q){if(r!==q||q.st!=='cor')return;requestAnimationFrame(()=>{if(r!==q||q.st!=='cor')return;q.ph='green';q.gt=performance.now();q.edge='g';flag('GREEN','release','grn');beep(990);q.tm.push(setTimeout(()=>{if(r===q&&q.st==='cor')this.go(1.6)},1600))})},
 down(e){const q=r;if(q.st!=='cor'||!q.t0)return;if(q.ph==='work'){q.pen+=.6;q.ny=(q.ny||0)+1;say('NOT YET','+0.6 s','#c81e30',600);buzz([40,30,40]);beep(220);return}if(q.ph==='red'){q.uns=1;q.pen+=3;this.go(0);return}this.go(Math.max(0,(touchT(e)-q.gt)/1000))},
 go(x){const q=r;q.tm.forEach(clearTimeout);q.re=x;q.edge=q.uns?'r':0;q.bad=q.uns;$('brk').classList.add('dn');const s=cl(2.1+Math.max(0,x-.18)*1.6+q.pen,1.9,9);pitGo(q,s);q.go=q.t+.02;q.q=q.uns?0:cl(1-(s-2.1)/1.8,0,1);if(q.uns){flag('STOP','unsafe release','red');say('UNSAFE RELEASE','Nearly hit a car','#c81e30')}else{flag('GO','','grn');say(s.toFixed(1)+' s',s<2.6?'Released right on time':'Okay, safe',s<2.6?'#7a2fc0':'#1f8f63')}},
 step(dt){const q=r;pitWait(q,()=>this.start(q));q.w.forEach(w=>{if(w.dl&&q.t>=w.dl){w.dl=0;w.run=w.dur}});if(q.tr){q.tr.y+=q.tr.v*dt;if(q.uns){const u=q.t-q.go;q.tr.x=mix(q.tr.x,4.25,1-Math.exp(-dt*7));q.tr.a=.12*Math.sin(cl(u*4,0,Math.PI))}if(q.tr.y>16)q.tr=null}pitStep(dt);if(q.go&&q.t-q.go>(q.uns?2:1.7)&&!q.sd){q.sd=1;result()}},
 hud(q){$('hg').textContent=q.go?'released':q.at?'in the box':'coming in';$('hd').textContent=q.stop?q.stop.toFixed(1):'';$('hu').textContent='seconds';Q$('.dis').style.visibility=q.stop?'':'hidden'},
 res(){const q=r;top2(q.stop.toFixed(1)+' s',q.uns?'l':q.stop<2.6?'w':'',q.uns?'unsafe release':q.stop<2.6?'released right on time':'okay, safe','Stop score '+Math.round(q.q*100),q.uns?'the stewards saw it':q.ny?q.ny+' early tap'+(q.ny>1?'s':'')+', +'+(q.ny*.6).toFixed(1)+' s':'no early taps');const x=v=>cl(v/.8*100,1,99);$('ln2').innerHTML='<h2><span>Your reaction</span><span>'+(q.uns?'you went on red':q.re>=1.6?'the crew let you go':Math.round(q.re*1000)+' ms after green')+'</span></h2><div class="trc big"><u style="left:0;width:'+x(.49)+'%;background:#7a2fc0"></u><u style="left:'+x(.49)+'%;width:'+(100-x(.49))+'%;background:#2fae78"></u>'+(q.uns?'':'<em style="left:'+x(q.re)+'%"></em>')+'</div><div class="lg"><i style="background:#7a2fc0"></i>right on time<i style="background:#2fae78"></i>okay</div>'}};

/* ---------- the road: a straight, a 90 degree corner, a straight ---------- */
const ST=3,RAD=36,ARC=RAD*Math.PI/2;let S0=-480,S1=560,K=[],P=[];
const cn=s=>{let c=K[0];for(let i=1;i<K.length;i++)if(s>(K[i-1].s+K[i-1].arc+K[i].s)/2)c=K[i];return c};
function build(){if(MODE==='brake'||MODE==='start'){S0=-480;S1=560;K=[{s:0,rad:RAD,arc:ARC,dir:T.dir,i:0}]}P=[];let x=0,z=S0,h=0;for(let s=S0;s<=S1;s+=ST){P.push({s,x,z,h});const c=cn(s),k=s>=c.s&&s<c.s+c.arc?c.dir/c.rad:0;h+=k*ST/2;x+=Math.sin(h)*ST;z+=Math.cos(h)*ST;h+=k*ST/2}}
function at(s,d,o){const f=cl((s-S0)/ST,0,P.length-1.001),i=f|0,t=f-i,a=P[i],b=P[i+1],h=mix(a.h,b.h,t);o=o||{};o.x=mix(a.x,b.x,t)+Math.cos(h)*d;o.z=mix(a.z,b.z,t)-Math.sin(h)*d;o.h=h;return o}
const HW=6.6;
/* how far the wall is from the middle of the road, on each side (-1 left, 1 right) */
function wall(s,side){if(MODE==='chicane')return 13.5;const c=cn(s),ARC=c.arc,out=side===-c.dir;s-=c.s;if(out){const u=sm((s+75)/60)*(1-sm((s-ARC-35)/60));return 9.6+u*17}const v=sm((s+30)/25)*(1-sm((s-ARC-5)/25));return 9.6+v*3}
/* ---------- camera and polygons ---------- */
let cv=null,g=null;let W=390,H=700,DPR=1,F=330,HOR=280;
const cam={x:0,z:0,h:0,y:2.5,c:1,s:0};
function size(){const r=$('view').getBoundingClientRect();DPR=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*DPR|0;cv.height=H*DPR|0;sky=null}
const NEAR=.7;let bx=[],bz=[],by=[];
function poly(p,col){ /* p: x,y,z triples in the world */
 let n=p.length/3,q=[],pa=null,first=null;
 for(let i=0;i<=n;i++){const j=(i%n)*3,dx=p[j]-cam.x,dz=p[j+2]-cam.z,c={x:dx*cam.c-dz*cam.s,y:p[j+1],z:dx*cam.s+dz*cam.c};
  if(pa){const a=pa.z>NEAR,b=c.z>NEAR;if(a!==b){const t=(NEAR-pa.z)/(c.z-pa.z);q.push(mix(pa.x,c.x,t),mix(pa.y,c.y,t),NEAR)}if(b)q.push(c.x,c.y,c.z)}else if(0)q.push(0);pa=c}
 if(q.length<9)return;g.beginPath();for(let i=0;i<q.length;i+=3){const X=W/2+F*q[i]/q[i+2],Y=HOR+F*(cam.y-q[i+1])/q[i+2];i?g.lineTo(X,Y):g.moveTo(X,Y)}g.fillStyle=col;g.fill()}
const A={},B={};
function strip(s0,s1,d0,d1,col,y){at(s0,0,A);at(s1,0,B);const ca=Math.cos(A.h),sa=Math.sin(A.h),cb=Math.cos(B.h),sb=Math.sin(B.h),e0=Array.isArray(d0)?d0:[d0,d0],e1=Array.isArray(d1)?d1:[d1,d1];y=y||0;
 poly([A.x+ca*e0[0],y,A.z-sa*e0[0],A.x+ca*e1[0],y,A.z-sa*e1[0],B.x+cb*e1[1],y,B.z-sb*e1[1],B.x+cb*e0[1],y,B.z-sb*e0[1]],col)}
function up(s0,s1,d0,d1,y0,y1,col){const a=at(s0,d0),b=at(s1,d1);poly([a.x,y0,a.z,b.x,y0,b.z,b.x,y1,b.z,a.x,y1,a.z],col)}
function proj(x,y,z){const dx=x-cam.x,dz=z-cam.z,Z=dx*cam.s+dz*cam.c;return{x:W/2+F*(dx*cam.c-dz*cam.s)/Z,y:HOR+F*(cam.y-y)/Z,z:Z,k:F/Z}}
/* fog and light: colours fade with distance */
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mc={};
function far(c,z){const t=cl(z/330,0,1),q=(t*12|0),k=c+q+vk;return mc[k]||(mc[k]=(()=>{const a=hx(c),b=hx(T.night?'#2a2550':T.sky[2]),u=q/12*(T.wet?.85:.55);return'rgb('+a.map((v,i)=>mix(v,b[i],u)|0)+')'})())}
/* ---------- painted sprites, drawn once ---------- */
const SP={};function can(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
let R0=7;const rr=()=>(R0=(R0*16807)%2147483647)/2147483647;
const LY={};function layers(){for(const k of['body','arms','steer']){const im=k==='body'?mine():IMG[k];LY[k]=T.night||T.wet?can(im.naturalWidth||im.width,im.naturalHeight||im.height,x=>{x.drawImage(im,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=T.night?'rgba(14,12,56,.3)':'rgba(60,74,96,.16)';x.fillRect(0,0,2000,900)}):im}}
function trees(){layers();R0=11;const dk=T.night?.45:T.wet?.8:1,sh=c=>'rgb('+hx(c).map(v=>v*dk|0)+')';
 const blob=(x,X,Y,r,c)=>{x.fillStyle=sh(c);x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
 const round=cs=>can(200,260,x=>{x.fillStyle=sh('#6b4a33');x.fillRect(92,170,16,88);cs.forEach((c,i)=>{for(let k=0;k<26-i*4;k++){const a=rr()*TAU,r=Math.sqrt(rr())*(66-i*13);blob(x,100+Math.cos(a)*r-i*9,104+Math.sin(a)*r*.95-i*13,18-i*3+rr()*10,c)}})});
 SP.tree=T.tree==='pink'?[round(['#d9789f','#f0a3bf','#ffd0df']),round(['#3f7f45','#5aa352','#86c56a'])]:T.tree==='fir'?[can(150,280,x=>{x.fillStyle=sh('#5a4031');x.fillRect(68,240,14,40);for(let i=0;i<7;i++){const y=30+i*32,w=16+i*9;x.fillStyle=sh(i%2?'#2f6a4c':'#285c43');x.beginPath();x.moveTo(75,y-36);x.lineTo(75+w,y+26);x.lineTo(75-w,y+26);x.fill();x.fillStyle=sh('#4a8a62');x.beginPath();x.moveTo(75,y-36);x.lineTo(75-w,y+26);x.lineTo(75-w*.35,y+22);x.fill()}}),round(['#2f6b43','#478a52','#66a862'])]:
 [can(240,320,x=>{x.strokeStyle=sh('#8a6a48');x.lineWidth=13;x.beginPath();x.moveTo(116,320);x.quadraticCurveTo(104,190,124,86);x.stroke();for(let i=0;i<13;i++){const a=-Math.PI*1.12+i/12*Math.PI*1.24,L=88+rr()*22,ex=124+Math.cos(a)*L,ey=88+Math.sin(a)*L*.55+38;x.strokeStyle=sh(i%3?'#2f8f45':'#5dbb4e');x.lineWidth=15;x.lineCap='round';x.beginPath();x.moveTo(124,86);x.quadraticCurveTo(124+Math.cos(a)*L*.6,66+Math.sin(a)*L*.62,ex,ey);x.stroke()}}),round(['#2c7a3a','#439a48','#79c25a'])];
 SP.bd={};[150,100,50,3,2,1].forEach(n=>SP.bd[n]=can(200,132,x=>{x.fillStyle='#fff';x.fillRect(0,0,200,132);x.strokeStyle='#e10600';x.lineWidth=12;x.strokeRect(6,6,188,120);x.fillStyle='#151a33';x.font='italic 700 92px \'Chakra Petch\',sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,96,71)}));
 SP.ar={};for(const d of[-1,1])SP.ar[d]=can(180,100,x=>{x.fillStyle='#ffd23f';x.fillRect(0,0,180,100);x.fillStyle='#151a33';for(let i=0;i<3;i++){const X=d>0?22+i*50:158-i*50;x.beginPath();x.moveTo(X,14);x.lineTo(X+d*20,14);x.lineTo(X+d*42,50);x.lineTo(X+d*20,86);x.lineTo(X,86);x.lineTo(X+d*22,50);x.fill()}});
 SP.crowd=can(256,64,x=>{const cs=T.night?['#6b4a8c','#a35a9c','#44508c','#b98a6a','#d9c9e8']:['#ffd23f','#ff7a5a','#fff','#8a4fd0','#3a74d8','#f2b48a','#d62839','#2f9a6a'];x.fillStyle=T.night?'#1b1a3a':'#4a3d66';x.fillRect(0,0,256,64);for(let i=0;i<560;i++){x.fillStyle=cs[rr()*cs.length|0];const X=rr()*256,Y=(i%8)*8+2;x.beginPath();x.arc(X,Y+2,2.7,0,TAU);x.fill()}});
}
/* sky and far hills: one wide picture that slides when the car turns */
let sky=null;const SKW=3;
function mkSky(){const w=W*SKW|0,h=(H*.62)|0,k=Math.min(DPR,1.5);sky=can(w*k,h*k,x=>{x.scale(k,k);R0=5;const hy=h-2,gr=x.createLinearGradient(0,0,0,h);T.sky.forEach((c,i)=>gr.addColorStop(i/2,c));x.fillStyle=gr;x.fillRect(0,0,w,h);
 if(T.sun){const q=x.createRadialGradient(w*.62,h*.2,4,w*.62,h*.2,h*.5);q.addColorStop(0,'#fffbe0');q.addColorStop(.1,'#fff6c4aa');q.addColorStop(1,'#fff6c400');x.fillStyle=q;x.fillRect(0,0,w,h)}
 if(T.night)for(let i=0;i<150;i++){x.fillStyle='rgba(255,255,255,'+(.2+rr()*.6)+')';x.fillRect(rr()*w,rr()*h*.62,1.4,1.4)}
 for(let i=0;i<(T.wet?30:22);i++){const X=rr()*w,Y=h*(T.wet?.02+rr()*.5:.16+rr()*.5),s=(T.wet?46:30)*(1-Y/h*.75)*(.7+rr()*.7);const pf=(dx,dy,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X+dx*s,Y+dy*s,r*s,0,TAU);x.fill()};x.globalAlpha=T.wet?.33:T.night?.5:1;const lo=T.wet?'#66758a':T.night?'#232250':'#c9dcf2';[[-1.5,.1,.6],[-.7,0,.85],[.2,-.05,1],[1.1,.08,.8],[1.8,.2,.5]].forEach(q=>pf(q[0],q[1]+.17,q[2],lo));[[-1.5,0,.55],[-.7,-.15,.8],[.2,-.25,.95],[1.1,-.08,.75],[1.8,.08,.45]].forEach(q=>pf(q[0],q[1],q[2],T.cloud));x.globalAlpha=1}
 if(T.fuji){const X=w*.56,Y=hy,b=h*.62,t=h*.33;x.fillStyle='#8aa3cf';x.beginPath();x.moveTo(X-b,Y);x.quadraticCurveTo(X-b*.25,Y-t*.55,X-b*.1,Y-t);x.lineTo(X+b*.1,Y-t);x.quadraticCurveTo(X+b*.25,Y-t*.55,X+b,Y);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(X-b*.225,Y-t*.72);x.quadraticCurveTo(X-b*.13,Y-t*.92,X-b*.1,Y-t);x.lineTo(X+b*.1,Y-t);x.quadraticCurveTo(X+b*.13,Y-t*.92,X+b*.225,Y-t*.72);[.14,.07,.0,-.07,-.14].forEach((q,i)=>x.lineTo(X+b*q,Y-t*(i%2?.78:.63)));x.fill()}
 T.hill.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h);const A1=h*(.15-.04*i),ph=i*2.1;for(let X=0;X<=w;X+=6){const y=hy-A1*(.45+.3*Math.sin(X/w*TAU*(3+i*2)+ph)+.2*Math.sin(X/w*TAU*(7+i*3)+ph*2)+(i===2?.07*Math.sin(X*.35):0));x.lineTo(X,y)}x.lineTo(w,h);x.fill()});
 if(T.night){for(let X=0;X<w;){const bw=16+rr()*30,bh=h*(.12+rr()*rr()*.42);x.fillStyle=rr()<.5?'#141a44':'#1c1f52';x.fillRect(X,hy-bh,bw,bh+3);for(let yy=hy-bh+5;yy<hy-4;yy+=7)for(let xx=X+4;xx<X+bw-4;xx+=6)if(rr()<.42){x.fillStyle=rr()<.75?'#ffd98a':'#8fd3ff';x.fillRect(xx,yy,2.6,3.4)}X+=bw+rr()*5}}
 })}
/* ---------- the run ---------- */
let LAT=.06;const VMAX=62,VMIN=21,KM=318/62;       /* the road runs at 62 m/s so the eye can read it; the display shows 318 km/h */
const WIN={P:.105,B:.13,O:.06};          /* seconds: the same windows as the game has now */
const CON=3.9;                          /* the front wheels touch the road this far in front of the camera */
const GR={P:['PERFECT','#7a2fc0'],B:['GOOD','#1f8f63'],O:['EARLY','#b97f00'],E:['TOO EARLY','#c81e30'],L:['TOO LATE','#c81e30']};
let r=null,pts0=5;
function fresh(){const b=Math.random()<.5?100:50,lim=-b;return{b,lim,s:lim-VMAX*(3.5+Math.random()*.7),v:VMAX,t:0,st:'idle',d:1.7*T.dir,foeV:0,gap:5.6+Math.random()*1.4,tap:null,g:null,sh:0,dust:0,bk:0,lastB:0,smoke:[],fl:0}}
function grade(err){ /* err: seconds from the limit, minus is early */return err>0?'L':err>-WIN.P?'P':err>-WIN.P-WIN.B?'B':err>-WIN.P-WIN.B-WIN.O?'O':'E'}
function press(e){if(MODE==='start')return sPress(e);if(MODE==='hot')return hPress(e);if(MODE==='fight')return;if(X[MODE])return X[MODE].down&&X[MODE].down(e);if(!r||r.st!=='run'||r.tap!=null)return;const now=performance.now(),ts=e&&e.timeStamp&&Math.abs(now-e.timeStamp)<400?e.timeStamp:now,s=r.s+CON-r.v*((now-r.pt)/1000*-1)-r.v*((now-ts)/1000+LAT),err=(s-r.lim)/VMAX;
 r.tap=s;r.err=err;r.g=grade(err);r.st='brake';r.ts=r.t;r.s0=r.s;r.gap0=r.gap;
 r.dec=VMAX*VMAX/.9*Math.log(1/(.55+.45*(VMIN/VMAX)**2))/Math.max(-r.lim-6,20);{const inn=T.dir>0?1:0;if(r.g==='L'){C.lk=[T.wet?1.25:.95,T.wet?1.25:.95];C.fl=[1,1]}else if(r.g==='P'){C.lk[inn]=.17;C.fl[inn]=0}};$('brk').classList.add('dn');buzz(r.g==='L'?[40,30,60,30,90]:35);
 const q=GR[r.g],vd=$('vd');vd.style.setProperty('--g',q[1]);vd.children[0].textContent=q[0];vd.children[1].textContent=r.g==='P'?'Last possible moment':r.g==='L'?'Locked up, running wide':Math.round(-err*1000-WIN.P*1000)+' ms before the best point';vd.className='';void vd.offsetWidth;vd.className='on'}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function step(dt){if(MODE==='start')return sStep(dt);if(MODE==='hot')return hStep(dt);if(MODE==='fight')return fStep(dt);if(X[MODE])return X[MODE].step(dt);r.t+=dt;const won=r.g==='P'||r.g==='B';
 if(r.st==='run'){r.s+=VMAX*dt;[150,100,50].forEach(b=>{if(r.lastB!==b&&r.s+CON>=-b&&r.s+CON< -b+20&&!(r.lastB<b&&r.lastB)){r.lastB=b;buzz(12);beep(b===r.b?880:560)}});
  if(r.s+CON>r.lim-VMAX*.36)r.fl=1;if(r.fl)r.gap=Math.max(2.4,r.gap-dt*(r.t-(r.tf=r.tf||r.t))*13);
  if(r.s+CON>r.lim+VMAX*.33){press();}}
 else if(r.st==='brake'){const late=r.g==='L',a=r.dec*(late?.72:1)*(.55+.45*(r.v/VMAX)**2),vm=late?27:VMIN;const k=r.t-r.ts;
  if(r.s<ARC*.55||late&&r.s<ARC*.8)r.v=Math.max(vm,r.v-a*dt);else r.v=Math.min(VMAX*.8,r.v+17*dt);r.bk=r.v>vm+.5&&r.s<ARC*.55?1:Math.max(0,r.bk-dt*5);r.s+=r.v*dt;
  const u=sm(k/(VMAX/r.dec*.95)),to={P:-9,B:-5,O:7,E:19,L:-6}[r.g];r.gap=mix(r.gap0,to,u);if(late)r.gap+=sm((r.s-2)/40)*26;
  r.d=line(r.s,late);r.off=Math.abs(r.d)>HW+.5;r.sh=r.off?1:r.bk&&(late?.6:.22);
  if(r.s>(late?ARC+24:ARC*.95)&&!r.sd){r.sd=1;setTimeout(result,250)}if(r.s>470){r.s=470;r.v=0}}
 const fd=r.st==='brake'?-T.dir*mix(1.6,2.6,sm((r.s-ARC*.4)/40)):-1.6*T.dir;r.fd=fd+Math.sin(r.s*.05)*.12;car(dt);engine()}
/* ---------- the car on its springs ---------- */
/* the line: from the inside, to the apex, out again; too late and you slide wide */
function line(s,late){if(MODE!=='brake'&&MODE!=='start')return lineK(r.keys,s);if(MODE==='start')return mix(2.2*T.dir,.1*T.dir,sm((s-GRID-26)/80));const c=sm((s+22)/24),e=sm((s-ARC*.55)/50);let d=T.dir*(mix(mix(1.7,4.6,c),-3.6,e));if(late)d-=T.dir*14*sm((s+4)/30)*(1-sm((s-62)/60)*.75);return d}
const a1={},b1={};
function head(s,late){at(s-2,line(s-2,late),a1);const x=a1.x,z=a1.z;at(s+2,line(s+2,late),a1);return Math.atan2(a1.x-x,a1.z-z)}
let C;function newCar(){C={pit:0,pv:0,rol:0,rv:0,hv:0,he:0,tr:[0,0],tv:[0,0],st:0,sp:[Math.random()*6,Math.random()*6],om:[1,1],lk:[0,0],fl:[0,0],gear:8,jolt:0,ax:0,ay:0,yaw:0,rb:0,rbv:0,rr:0,rsp:0}}
const bump=(s,k)=>Math.sin(s*.83+k*2)+.7*Math.sin(s*1.9+k*4.1)+.5*Math.sin(s*4.7+k);
function car(dt){const q=r,late=q.g==='L',sp=q.v/VMAX,run=q.st!=='idle'&&q.st!=='grid',k=run?(head(q.s+4,late)-head(q.s-4,late))/8:0;
 const ax=q.axn!=null?q.axn:q.bk?-(.55+.45*sp*sp)*(late?.8:1)*1.25:q.st==='brake'&&q.v>VMIN+1&&q.s<470?.5:0;C.ax=mix(C.ax,ax,1-Math.exp(-dt*22));C.ay=cl(q.v*q.v*k/12.5,-1.4,1.4);
 const g1=cl(Math.ceil((q.v*KM-(MODE==='start'?-16:40))/(MODE==='start'?41:36)),MODE==='start'?1:2,8);if(g1!==C.gear){C.pv+=(g1<C.gear?1.5:-2.4);C.gear=g1;if(run)pop()}if(q.st==='grid'){C.he+=Math.sin(q.t*85)*.05*(.4+q.rev);C.pv+=Math.sin(q.t*61)*.02*q.rev}
 const kerb=Math.abs(Math.abs(q.d)-HW-.2)<1.5&&!q.off?1:0,rough=(run?1:.0)*(q.off?3.4:.55+.45*sp)*(calm?.3:1);
 const n=Math.max(1,Math.ceil(dt*180)),h=dt/n;for(let i=0;i<n;i++){
  C.pv+=(-(C.pit+C.ax)*190-C.pv*9.5)*h;C.pit+=C.pv*h;C.rv+=(-(C.rol-C.ay)*150-C.rv*12)*h;C.rol+=C.rv*h;
  C.hv+=(-(C.he-bump(q.s,0)*.16*rough)*420-C.hv*16)*h;C.he+=C.hv*h;
  for(let w=0;w<2;w++){const sd=w?1:-1,t=C.pit*.020-sd*C.rol*.021+bump(q.s*1.35+w*7,w+2)*.0042*rough+(kerb?(Math.sin(q.s*2.1)>0?.012:-.006):0);C.tv[w]+=(-(C.tr[w]-t)*900-C.tv[w]*26)*h;C.tr[w]+=C.tv[w]*h}
  C.rbv+=(-(C.rb-(q.fl&&(q.st==='run'||q.bk)?1:q.st==='brake'&&q.v>VMIN+1?-.4:0))*170-C.rbv*9)*h;C.rb+=C.rbv*h}
 const wob=run?(Math.sin(q.s*.11)*.5+Math.sin(q.s*.047+1)*.5)*(q.bk?.075:.028)*(sp+.3):0;
 let st=cl(k*31*.58,-.6,.6)+wob;if(late&&q.s>-20&&q.s<ARC+30)st+=T.dir*.24*sm((q.s+20)/20)*(1-sm((q.s-ARC)/30));C.st=mix(C.st,st,1-Math.exp(-dt*13));
 for(let w=0;w<2;w++){const lock=C.lk[w]>0;if(lock)C.lk[w]-=dt;C.om[w]=mix(C.om[w],lock?0:1,1-Math.exp(-dt*(lock?26:11)));const om=q.v/.37*.2*C.om[w]*(run?1:0);C.bl=C.bl||[0,0];C.bl[w]=om*.0165*.9;C.sp[w]=(C.sp[w]-om*dt)%TAU}
 C.rsp=(C.rsp+q.v/.37*.2*dt)%TAU;
 const yt=run?head(q.s+3.5,late)+(late&&q.s>0?T.dir*.10*sm(q.s/20)*(1-sm((q.s-70)/40)):0):0;C.yaw=mix(C.yaw,yt,1-Math.exp(-dt*14))}
/* ---------- drawing ---------- */
function draw(){if(X[MODE]&&X[MODE].pit)return pitDraw();const q=r,t=performance.now()/1000;const sp=q.v/VMAX;
 F=W*(.9-.1*sp);HOR=H*(.372-.024*C.pit)+C.he*3.2;cam.y=2.55-.16*C.pit;
 at(q.s,q.d,A);const L=at(q.s+9,0),M=at(q.s,0);cam.x=A.x;cam.z=A.z;const th=C.yaw+(q.yo||0);cam.h=th;cam.c=Math.cos(th);cam.s=Math.sin(th);
 const j=calm||q.st==='idle'?0:.12*sp*sp+(q.bk?.13*sp:0)+(q.off?.5:0),jx=(Math.random()-.5)*j*4,jy=(Math.random()-.5)*j*7,ra=C.rol*.024;
 g.setTransform(DPR,0,0,DPR,0,0);g.save();g.translate(W/2+jx,HOR+jy);g.rotate(ra);g.translate(-W/2,-HOR);
 if(!sky)mkSky();const skh=H*.62|0,off=-(W*(SKW-1))/2-th/(Math.PI/2)*W*.95;g.fillStyle=T.sky[0];g.fillRect(-60,-60,W+120,H*.4);const sw=W*SKW|0;for(let n=Math.floor((-60-off)/sw);off+n*sw<W+60;n++){if(n&1){g.save();g.translate(off+(n+1)*sw,0);g.scale(-1,1);g.drawImage(sky,0,HOR-skh+2,sw+1,skh);g.restore()}else g.drawImage(sky,off+n*sw,HOR-skh+2,sw+1,skh)}
 const gg=g.createLinearGradient(0,HOR,0,H);gg.addColorStop(0,far(T.gr[0],330));gg.addColorStop(.12,far(T.gr[0],150));gg.addColorStop(1,T.gr[1]);g.fillStyle=gg;g.fillRect(-60,HOR,W+120,H-HOR+60);
 const hot=MODE==='hot',fight=MODE==='fight',xm=X[MODE];const i0=Math.max(0,((q.s-S0)/ST|0)-1),i1=Math.min(P.length-2,i0+116);
 /* ground, far to near */
 for(let i=i1;i>=i0;i--){const s=P[i].s,z=s-q.s,e=s+ST,m=((s/ST|0)%4+4)%4<2,wl=wall(s,-1),wr=wall(s,1),wl1=wall(e,-1),wr1=wall(e,1);
  strip(s,e+.05,[-wl,-wl1],[-HW,-HW],far(m?T.gr[0]:T.gr[1],z));strip(s,e+.05,[HW,HW],[wr,wr1],far(m?T.gr[0]:T.gr[1],z));
  const cr=cn(s),ls=s-cr.s,ARC=cr.arc,od=-cr.dir,ow=wall(s,od),ow1=wall(e,od);if(ow>12){const c=T.night?'#77705f':'#dcc48e';strip(s,e+.05,[od*(HW+2.6),od*(HW+2.6)],[od*(ow-.4),od*(ow1-.4)],far(m?c:T.night?'#6d6657':'#d2b880',z))}
  strip(s,e+.05,-HW,HW,far(m?T.road:shade(T.road,.955),z));
  if(z<150){strip(s,e+.05,q.lineA||-3.4,3.4,'rgba(20,18,30,.09)')}
  strip(s,e+.05,-HW,-HW+.28,far('#ffffff',z));strip(s,e+.05,HW-.28,HW,far('#ffffff',z));
  const od2=cr.dir;if(ls>-60&&ls<ARC+60){const c=((s/ST|0)%2)?'#e23b3b':'#ffffff';if(ls<0||ls>ARC*.7)strip(s,e+.05,-od2*HW,-od2*(HW+1.5),far(c,z),.03);if(ls>-9&&ls<ARC+6)strip(s,e+.05,od2*HW,od2*(HW+1.7),far(c,z),.03)}
 }
 /* rubber, patches and the lines at the boards: they make the speed readable */
 R0=77;for(let k=0;k<(S1-S0)/9;k++){const s=S0+40+k*8+rr()*6,d=-5.4+rr()*9,w=.5+rr()*2,l=1.2+rr()*4,dk=rr();if(s>q.s-3&&s<q.s+80&&(hot||fight||xm?(s-cn(s).s<-4||s-cn(s).s>cn(s).arc+6):s<-4))strip(s,s+l,d,d+w,dk<.6?'rgba(18,16,28,.13)':'rgba(255,255,255,.06)')}
 if(hot||xm&&!xm.two)for(const c of K)if(q.s<c.s+20&&c.s-q.s<200)for(let k=0;k<5;k++){const d=-c.dir*(3+k*.75);strip(c.s-58+k*5,c.s-14+k*3,d,d+.3,'rgba(14,12,22,.22)')}
 if(MODE==='start')sRoad(q);if(hot)hRoad(q);if(fight)fRoad(q);if(xm)xm.road(q);
 if(MODE==='brake')for(let k=0;k<8;k++){const d=-4.6+k*1.2;if(q.s<q.lim+90)strip(q.lim+4+k*5,q.lim+48+k*4,d,d+.32,'rgba(14,12,22,.24)')}
 if(!hot&&!fight&&!xm)[150,100,50].forEach(b=>{if(-b>q.s-4)strip(-b-.5,-b+.5,-HW,HW,'rgba(255,255,255,.9)')});
 const ga=q.tap==null?1:cl(1-(q.t-q.ts)/.45,0,1);if(MODE==='brake'&&guide&&ga>0&&q.lim+12>q.s){g.globalAlpha=ga;const x0=T.dir*1.7-2.1,x1=x0+4.2,zP=VMAX*WIN.P,zB=VMAX*WIN.B;
  strip(q.lim-zP-zB,q.lim-zP,x0,x1,'rgba(31,190,110,.9)');strip(q.lim-zP,q.lim,x0,x1,'rgba(140,60,225,.95)');strip(q.lim,q.lim+11,x0,x1,'rgba(225,6,0,.62)');
  for(let k=0;k<3;k++){const s=q.lim-zP-zB-13-k*13;strip(s,s+3,[x0+.7,x0+1.86],[x0+.98,x0+2.1],'rgba(255,255,255,.72)');strip(s,s+3,[x1-.98,x1-2.1],[x1-.7,x1-1.86],'rgba(255,255,255,.72)')}g.globalAlpha=1}
 if(T.wet){g.save();const w=g.createLinearGradient(0,HOR,0,H);w.addColorStop(0,'rgba(215,228,242,.5)');w.addColorStop(.35,'rgba(190,206,226,.12)');w.addColorStop(1,'rgba(190,206,226,.02)');g.fillStyle=w;g.fillRect(-60,HOR,W+120,H-HOR+60);g.restore()}
 /* walls, stands, trees, boards and the rival, sorted by distance */
 const D=[];
 for(let i=i1;i>=i0;i--){const p=P[i],s=p.s,z=s-q.s,e=s+ST;for(const sd of[-1,1]){const w0=sd*wall(s,sd),w1=sd*wall(e,sd),o=at(s+ST/2,w0),zz=proj(o.x,0,o.z).z;if(zz<-4)continue;
  D.push({z:zz+.2,f(){const n=((s/ST|0)%6+6)%6;up(s,e+.05,w0,w1,0,1.15,far(n<3?T.wall[0]:T.wall[1],z));up(s,e+.05,w0,w1,1.03,1.15,far('#ffffff',z));
   if(z<170){up(s,e+.05,w0,w1,1.15,3.6,T.night?'rgba(180,190,230,.09)':'rgba(70,84,110,.13)');up(s,s+.13,w0,w0,1.1,3.7,far('#8b93a8',z));up(s,e+.05,w0,w1,3.52,3.62,far('#8b93a8',z))}}});
  /* grandstands on the straight, and one that faces you behind the gravel */
  const cr=cn(s),ls=s-cr.s,stand=xm?sd===-cr.dir&&(cr.i===0&&ls<-34&&ls>-150||cr.i===K.length-1&&ls>cr.arc+30&&ls<cr.arc+160):hot?(sd===-cr.dir&&ls>6&&ls<cr.arc+10)||(sd===(cr.i%2?-1:1)*cr.dir&&ls>-132&&ls<-62)||(cr.i===2&&sd===cr.dir&&ls>cr.arc+30&&ls<cr.arc+120):(ls<-24&&((sd===-T.dir&&ls%240<=-30&&ls%240>-150)||(sd===T.dir&&ls%300<=-150&&ls%300>-240)))||(sd===-T.dir&&s>6&&s<ARC+10);
  if(stand){const b0=w0+sd*3.2,b1=w1+sd*3.2;D.push({z:zz+3.5,f(){const lit=T.night;up(s,e+.05,b0,b1,0,2,far(lit?'#2a2a55':'#e8e2d6',z));for(let row=0;row<5;row++){const y=2+row*1.25,dd=sd*row*1.5;up(s,e+.05,b0+dd,b1+dd,y,y+1.3,far(lit?(row%2?'#3a3468':'#332e60'):(row%2?'#6a5a8a':'#5d4f7d'),z));if(z<190)crowd(s,b0+dd,y,row,z)}
    up(s,e+.05,b0+sd*7.4,b1+sd*7.4,8.2,11,far(lit?'#26264f':'#8d7fa3',z));const a=at(s,b0-sd*.6),b=at(e+.05,b1-sd*.6),c=at(e+.05,b1+sd*8),d=at(s,b0+sd*8);poly([a.x,10.4,a.z,b.x,10.4,b.z,c.x,11.3,c.z,d.x,11.3,d.z],far(lit?'#3b3270':((s/ST|0)%4===0?'#b7a9bd':'#c9bccb'),z));up(s,e+.05,b0-sd*.6,b1-sd*.6,10.4,11.1,far(T.wall[0],z));
    if(lit){const m=at(s+1.5,b0),pp=proj(m.x,10.2,m.z);if(pp.z>2){g.fillStyle='#fff3c8';g.fillRect(pp.x-pp.k*.5,pp.y,pp.k,Math.max(1,pp.k*.13))}}}})}
  else if(((s/ST|0)*7+(sd>0?3:0))%4===0){const tight=xm&&sd===cr.dir&&cr.rad<24&&ls>-60;const h=tight?-.35:(i*37+(sd>0?11:0))%10/10,o2=at(s,w0+sd*(3+h*8)),pz=proj(o2.x,0,o2.z);if(pz.z>2&&!(tight&&i%3))D.push({z:pz.z,f(){const im=SP.tree[(i+(sd>0?1:0))%3===0?1:0],hh=(6.4+h*3.4)*pz.k,ww=hh*im.width/im.height;g.drawImage(im,pz.x-ww/2,pz.y-hh,ww,hh)}})}
  if(T.night&&s%30===0){const o3=at(s,w0+sd*1.4),a=proj(o3.x,0,o3.z),b=proj(o3.x,10,o3.z);if(a.z>2)D.push({z:a.z-.1,f(){g.strokeStyle='#5a5f8c';g.lineWidth=Math.max(1,a.k*.16);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();const R=a.k*2.6,q2=g.createRadialGradient(b.x,b.y,0,b.x,b.y,R);q2.addColorStop(0,'#fffbe6');q2.addColorStop(.18,'#fff3c4cc');q2.addColorStop(1,'#fff3c400');g.fillStyle=q2;g.fillRect(b.x-R,b.y-R,R*2,R*2)}})}
 }}
 if(!hot&&!fight&&!xm)[150,100,50].forEach(b=>[-1,1].forEach(sd=>board(D,-b,sd,SP.bd[b],b===q.b)));
 if(MODE==='start')sCars(D,q);else if(hot)hCars(D,q);else if(fight)fCars(D,q);else if(xm)xm.cars(D,q);else if(G.foe)rival(D,{s:q.s+CON+q.gap+1.2,d:q.fd||-1.6*T.dir,k:foe()[1],sp,spin:C.rsp,rb:C.rb,br:q.fl&&(q.st==='run'||q.bk),roll:q.st==='brake'&&q.s>-20&&q.s<ARC+10?-T.dir*.045:0,sparks:!T.wet&&q.st==='run'&&Math.sin(q.s*.09)>.72});
 D.sort((a,b)=>b.z-a.z);for(const x of D)x.f();
 g.restore();cockpit(q,t,sp,jx,jy);g.setTransform(DPR,0,0,DPR,0,0);if(fight)fOver(q,t);if(xm&&xm.over)xm.over(q,t);
 if(T.wet){g.strokeStyle='rgba(230,240,252,.42)';g.lineWidth=1.1;g.beginPath();for(let k=0;k<70;k++){const a=k*2.39996,u=(t*(1.3+k%5*.16)+k*.137)%1,R=(.12+u*1.05)*H*.75,l=10+u*34,X=W/2+Math.cos(a)*R*.72,Y=HOR+Math.sin(a)*R;g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*l*.6*(.3+sp),Y+Math.sin(a)*l*(.3+sp)+5)}g.stroke()}
}
function board(D,s,sd,im,on){const o=at(s,sd*8.3),a=proj(o.x,0,o.z);if(a.z>1.2&&a.z<330)D.push({z:a.z,f(){const w=2.7*a.k,h=1.78*a.k,y=a.y-3.1*a.k;g.fillStyle='#3a3f55';g.fillRect(a.x-w*.36,a.y-1.5*a.k,w*.07,1.5*a.k);g.fillRect(a.x+w*.29,a.y-1.5*a.k,w*.07,1.5*a.k);if(on){g.fillStyle='#ffd23f';g.fillRect(a.x-w*.58,y-w*.08,w*1.16,h+w*.16)}g.drawImage(im,a.x-w/2,y,w,h)}})}
/* any car seen from behind. s, d: where it is; k: team; spin: wheels; rb: dive (+) or squat (-) */
let gcv=null;function rival(D,o){const p=at(o.s,o.d),a=proj(p.x,0,p.z),t=performance.now()/1000,sp=o.sp;if(a.z<=2.1||a.z>260)return;D.push({z:a.z,f(){const im=carOf(o.k),w=2.55*a.k,h=w/2;let G=g,ox=a.x,oy=a.y;
  if(o.ghost){const cw=Math.min(700,Math.ceil(w*1.1)),ch=Math.ceil(cw*.6);if(!gcv)gcv=document.createElement('canvas');gcv.width=cw;gcv.height=ch;G=gcv.getContext('2d');ox=cw/2;oy=ch-2;if(w>640)return}
  else{g.fillStyle='rgba(10,8,20,.42)';g.beginPath();g.ellipse(a.x,a.y,w*.5,h*.1,0,0,TAU);g.fill();g.globalAlpha=cl((a.z-2.1)/1.4,0,1)}
  const u=w/640,by=-(o.rb||0)*h*.045+Math.sin(t*31+o.s)*h*.006*sp;G.drawImage(IMG.rt,ox-w/2,oy-h*.99,w,h);
  if(w>34)for(const L of[[10,137],[503,630]])for(let k=0;k<7;k++){const an=((o.spin+k*TAU/7)%TAU)-Math.PI/2;if(an>1.35||an<-1.35)continue;const y=oy-h*.99+(222-Math.sin(an)*88)*u,hh=Math.max(.6,(5+13*sp)*Math.cos(an)*u),x=L[0]+(k*47%80);G.fillStyle=k%2?'rgba(190,182,186,'+.26*(1-sp*.45)+')':'rgba(6,5,10,'+.5*(1-sp*.4)+')';G.fillRect(ox-w/2+x*u,y-hh/2,(18+k*37%26)*u,hh)}
  G.save();G.translate(ox,oy-h*.3+by);G.rotate((o.roll||0)+Math.sin(t*3.1)*.004*Math.min(1,sp*3));G.drawImage(im,-w/2,-h*.69,w,h);G.restore();
  if(o.ghost){G.globalCompositeOperation='source-atop';G.fillStyle='rgba(120,190,255,.55)';G.fillRect(0,0,gcv.width,gcv.height);G.globalCompositeOperation='source-over';const near=cl((a.z-3.5)/9,.3,1);g.globalAlpha=.66*near*cl((a.z-2.6)/2.5,0,1);g.drawImage(gcv,a.x-ox,a.y-oy);if(w>26&&a.z>7){g.font='700 '+cl(w*.12,11,15)+'px \'Chakra Petch\',sans-serif';g.textAlign='center';g.globalAlpha=.95*cl((a.z-2.6)/2.5,0,1);g.fillStyle='rgba(20,28,60,.75)';const tw=g.measureText('BEST LAP').width+12,fh=cl(w*.12,11,15);g.fillRect(a.x-tw/2,a.y-h-fh*1.7,tw,fh*1.45);g.fillStyle='#fff';g.fillText('BEST LAP',a.x,a.y-h-fh*.65)}g.globalAlpha=1;return}
  if(o.sparks)for(let k=0;k<9;k++){const px=a.x+(Math.random()-.5)*w*.25,py=a.y-h*.03;g.strokeStyle=k%2?'#ffd98a':'#ff9a3a';g.lineWidth=Math.max(1,w*.012);g.beginPath();g.moveTo(px,py);g.lineTo(px+(Math.random()-.5)*w*.55,py+Math.random()*h*.3-h*.1);g.stroke()}
  if(o.br){const R=w*.3,q2=g.createRadialGradient(a.x,a.y-h*.33,0,a.x,a.y-h*.33,R);q2.addColorStop(0,'#ff3b20ee');q2.addColorStop(.3,'#ff2a1088');q2.addColorStop(1,'#ff2a1000');g.fillStyle=q2;g.fillRect(a.x-R,a.y-h*.33-R,R*2,R*2)}
  const wet=T.wet&&sp>.3,sm0=o.smoke&&!T.wet?o.smoke:0;if(wet||sm0)for(let k=0;k<16;k++){const u=(t*(wet?2.6:1.7)+k/16)%1;g.globalAlpha=wet?(1-u)*.2*sp:(1-u)*.26*sm0;g.fillStyle=wet?'#e6eef8':T.night?'#b4b6d2':'#eceef3';g.beginPath();g.arc(a.x+(k%2?1:-1)*w*(.36+u*.3)+Math.sin(k*9)*w*.1,a.y-h*(.08+u*(wet?1.05:.6)),w*(.08+u*.24),0,TAU);g.fill()}g.globalAlpha=1}})}
const sc={};function shade(c,k){const q=c+k;return sc[q]||(sc[q]='#'+hx(c).map(v=>(v*k|0).toString(16).padStart(2,'0')).join(''))}
function crowd(s,d,y,row,z){const a=at(s,d),b=at(s+ST,d),p=proj(a.x,y+.62,a.z),q=proj(b.x,y+.62,b.z);if(p.z<1.5||q.z<1.5)return;const n=z<60?6:z<120?4:3,cs=T.night?['#a35a9c','#6a78c8','#d9a58a','#efe2ff']:['#ffd23f','#ff7a5a','#ffffff','#3a74d8','#f2b48a','#d62839','#43b98a'];for(let k=0;k<n;k++){const u=(k+.5)/n,X=mix(p.x,q.x,u),Y=mix(p.y,q.y,u),R=mix(p.k,q.k,u)*.3,c=((s|0)*3+k*5+row*11)%cs.length;g.fillStyle=far(cs[(c+cs.length)%cs.length],z);if(R<1.3)g.fillRect(X-R,Y-R,R*2,R*2);else{g.beginPath();g.arc(X,Y,R,0,TAU);g.fill()}}}
/* smoke from a locked tyre, dust and stones from the gravel, spray in the rain */
function puffs(q,sp,wx,wy){const add=(w,k)=>q.smoke.push({x:wx[w]+(Math.random()-.5)*W*.1,y:wy+W*.1*Math.random(),vx:(w?1:-1)*(.4+Math.random()*1.9),vy:-(.2+Math.random()*1.5),r:W*(.02+Math.random()*.02),a:k==='s'?.24:k==='d'?.26:.12,g:W*(k==='w'?.004:.0058),k,st:k==='d'&&Math.random()<.45});
 if(q.st!=='idle'&&!q.end||q.off)for(let w=0;w<2;w++){if(C.om[w]<.45&&q.v>8&&!q.off)add(w,T.wet?'w':'s');if(q.off&&q.v>8&&Math.random()<.7)add(w,'d');if(T.wet&&q.v>20&&Math.random()<.75)add(w,'w')}
 q.smoke=q.smoke.filter(p=>(p.a-=p.st?.012:.0062)>0).slice(-90);for(const p of q.smoke){p.x+=p.vx;p.y+=p.vy;if(p.st){p.vy+=.35;g.globalAlpha=1;g.fillStyle='#a98d58';g.fillRect(p.x,p.y-W*.05,3,3);continue}p.r+=p.g;g.globalAlpha=p.a;g.fillStyle=p.k==='d'?'#cdb27a':T.night?'#aeb0cc':'#eceef3';g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill()}g.globalAlpha=1}
function slope(im,sx,dx,k){for(let x=0;x<1254;x+=12){const lf=x<627,u=cl(lf?1-(x-235)/245:(x+12-774)/245,0,1);if(x>510&&x<740)continue;g.drawImage(im,x,0,12.6,130,x,100-C.tr[lf?0:1]*TY.f/TY.z*u*1.6,12.6,130)}}
function cockpit(q,t,sp,jx,jy){const w=W*1.12,k=w/1254,h=594*k,dy=H-h+C.he*1.1+Math.abs(C.pit)*1.2;g.save();g.translate(W/2-w/2+jx*.25,dy+jy*.3);g.scale(k,k);
 const b=COL[G.comp]||COL.M,mk=i=>({travel:C.tr[i]*1.6,steer:(C.st+(q.so||0))*.44+(i?-.02:.02),spin:C.sp[i],blur:C.bl?C.bl[i]:0,band:b,wet:T.wet,night:T.night,flat:C.fl[i]});
 /* the shadow under the front of the car */
 g.fillStyle='rgba(8,6,16,.32)';g.beginPath();g.ellipse(627,330,560,150,0,0,TAU);g.fill();
 tyre(g,-1,mk(0));tyre(g,1,mk(1));g.restore();puffs(q,sp,[W*.07,W*.93],H-h*.62);g.save();g.translate(W/2-w/2+jx*.25,dy+jy*.3);g.scale(k,k);
 slope(LY.arms);
 /* inside: dark tub, sleeves, then the wheel and the hands turning together */
 g.fillStyle='#17151d';g.fillRect(300,325,654,300);const a=C.st+(q.so||0),ca=Math.cos(a),sa=Math.sin(a),cx=627,cy=462;
 for(const sd of[-1,1]){const lx=sd*234,ly=104,x=cx+lx*ca-ly*sa,y=cy+lx*sa+ly*ca,ex=cx+sd*300,ey=790;const gr=g.createLinearGradient(x-50,0,x+50,0);const nb=T.night?.7:1,sb=TM[my].b;gr.addColorStop(0,shade(sb,.64*nb));gr.addColorStop(.5,shade(sb,.96*nb));gr.addColorStop(1,shade(sb,.55*nb));g.strokeStyle=gr;g.lineWidth=92;g.lineCap='round';g.beginPath();g.moveTo(x+sd*3,y+22);g.quadraticCurveTo(x+sd*14,y+130,ex,ey);g.stroke()}
 g.save();g.translate(cx,cy);g.rotate(a);g.translate(-cx,-cy);g.drawImage(LY.steer,340,350);
 const X=550,Y=388,ww=154,hh=97;g.fillStyle='#0b0f20';g.fillRect(X,Y,ww,hh);const kmh=Math.round(q.v*KM);for(let i=0;i<9;i++){g.fillStyle=i/9<(MODE==='start'?cl((q.rev-.25)/.62,0,1):q.bk?.4+.6*((kmh%36)/36):sp)?(i<3?'#36d17c':i<6?'#ff4a3a':'#a45cff'):'#2a3050';g.fillRect(X+ww*(.05+i*.102),Y+hh*.07,ww*.08,hh*.12)}
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';g.font='italic 700 60px \'Chakra Petch\',sans-serif';g.fillText(C.gear,627-ww*.24,Y+hh*.83);g.font='700 33px \'Chakra Petch\',sans-serif';g.fillStyle='#ffd23f';g.fillText(kmh,627+ww*.22,Y+hh*.62);g.font='600 17px \'Chakra Petch\',sans-serif';g.fillStyle='#aab2d6';g.fillText('km/h',627+ww*.22,Y+hh*.84);g.restore();
 g.drawImage(LY.body,0,0);g.restore()}
/* ---------- sndOn() ---------- */
let ac,o1,o2,gn,fl;function audio(){if(ac||!sndOn())return;try{ac=new(window.AudioContext||webkitAudioContext);gn=ac.createGain();gn.gain.value=0;fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=900;o1=ac.createOscillator();o2=ac.createOscillator();o1.type='sawtooth';o2.type='square';const g2=ac.createGain();g2.gain.value=.35;o1.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(gn);gn.connect(ac.destination);o1.start();o2.start()}catch(e){ac=null}}
function engine(){if(!ac)return;const kmh=r.v*KM,gr=cl(Math.ceil((kmh-40)/36),2,8),u=cl((kmh-(gr*36))/36+1,0,1),f=r.snd||(r.st==='run'?168:mix(96,160,u)),t=ac.currentTime;o1.frequency.setTargetAtTime(f,t,.03);o2.frequency.setTargetAtTime(f*1.5,t,.03);fl.frequency.setTargetAtTime(r.bk?620:1250,t,.05);gn.gain.setTargetAtTime(sndOn()&&r.st!=='idle'&&!r.end?(r.bk?.035:.06):0,t,.07)}
function pop(){if(!ac||!sndOn()||!r.bk)return;const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(90,t+.07);o.connect(q);q.connect(ac.destination);q.gain.setValueAtTime(.05,t);q.gain.exponentialRampToValueAtTime(.001,t+.08);o.start(t);o.stop(t+.09)}
function beep(f){if(!ac||!sndOn())return;const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime;o.frequency.value=f;o.connect(q);q.connect(ac.destination);q.gain.setValueAtTime(.13,t);q.gain.exponentialRampToValueAtTime(.001,t+.12);o.start(t);o.stop(t+.13)}
/* ---------- screens ---------- */
function hud(){if(X[MODE]&&r)return X[MODE].hud(r);if(MODE!=='brake')return;const d=Math.max(0,-(r.s+CON));$('hd').textContent=Math.round(d);Q$('.dis').style.visibility=r.s>4?'hidden':'';if(G.foe&&!r.up&&r.gap<-3.5&&r.g!=='L'&&r.st==='brake'){r.up=1;$('hp').textContent=P$(G.pos-1);$('hp').parentNode.classList.add('up');buzz([20,40,20])}const gs=(r.gap+5)/VMAX*1.6;$('hg').textContent=!G.foe?Zn():r.st==='brake'&&r.gap<-1.5?'behind you':r.gap<1.5?'side by side':gs.toFixed(1)+' s ahead'}
function result(){if(!OPEN||!r||r.end)return;r.end=1;const hot=MODE==='hot',ft=MODE==='fight',xm=X[MODE],sh=(k,v)=>$(k).style.display=v?'':'none',b2=hot||xm&&!xm.one||!G.foe&&(MODE==='brake'||MODE==='hairpin');sh('rs1',!b2);sh('ln1',!hot&&!ft&&!xm);sh('rs2',b2);sh('ln2',hot||ft||xm);$('ri').style.display='';$('rh').textContent='Your braking point';$('pad').querySelectorAll('button').forEach(b=>b.disabled=true);if(MODE!=='brake'){hot?hResult():ft?fResult():xm?xm.res():sResult();$('vd').className='';done();return}const w=r.g==='P'||r.g==='B',big=r.g==='L'||r.g==='E';r.end=1;$('ra').textContent=P$(G.pos);$('rb').textContent=P$(w?G.pos-1:G.pos);$('rb').className=w?'w':big?'l':'';$('rn').textContent=foe()[0];$('rt').textContent=w?'passed into the corner':r.g==='L'?'got the place back':r.g==='O'?'just held you off':'pulled away';$('hp').textContent=P$(w?G.pos-1:G.pos);
 const e=Math.round(r.err*1000),lo=-480,hi=180,x=v=>cl((v-lo)/(hi-lo)*100,1.5,98.5);$('rm').textContent=r.g==='P'?'On the limit':e>0?e+' ms too late':-e-Math.round(WIN.P*1000)+' ms early';
 const wp=-WIN.P*1000,wb=wp-WIN.B*1000,P0=x(wp),B0=x(wb),O0=x(wb-WIN.O*1000),L0=x(0);$('bar').innerHTML=`<u style="width:${O0}%;background:#ece7dc;border-radius:6px 0 0 6px"></u><u style="width:${B0-O0}%;background:#f3c65a"></u><u style="width:${P0-B0}%;background:#2fae78"></u><u style="width:${L0-P0}%;background:#7a2fc0"></u><u style="width:${100-L0}%;background:#e5554b"></u><small style="left:${(P0+L0)/2}%">Best</small><small style="left:${O0/2}%">Early</small><small style="left:${(100+L0)/2}%">Late</small><em style="left:${x(e)}%"><span>You</span></em>`;if(!G.foe)top2(r.g==='P'?'Perfect':r.g==='B'?'Good':r.g==='O'?'Early':r.g==='L'?'Too late':'Too early',r.g==='P'?'w':r.g==='L'||r.g==='E'?'l':'','braking point',...soloT(BQ[r.g]));$('vd').className='';done()}
const BQ={P:1,B:.8,O:.5,E:.2,L:.05};
/* what a lap-time challenge is worth: the race adds exactly this */
function soloT(q){const w=MODE==='brake'&&r.g==='L'||q<.15,d=w?-.5:(q-.5)*.8;return[(d<0?'−':'+')+Math.abs(d).toFixed(1)+' s',d<0?'lost':'gained']}
const GM={brake:['Brake late','BRAKE'],start:['Race start','LAUNCH'],hot:['Hot lap','TURN IN'],fight:['Take the gap',''],hairpin:['Hairpin','BRAKE'],apex:['Apex line','HOLD'],chicane:['Chicane',''],traction:['Traction','THROTTLE'],restart:['Restart','GO'],lane:['Slow car',''],wheels:['Wheel change',''],gun:['Wheel gun','HOLD'],release:['Pit release','RELEASE']};
const vsx=m=>m==='hairpin'||m==='traction';
function setup(){const xm=X[MODE];if(r&&r.tm)r.tm.forEach(clearTimeout);r=null;if(MODE==='start'){r=sFresh();build()}else if(MODE==='hot'){r=hFresh();build()}else if(MODE==='fight'){r=fFresh();build()}else if(X[MODE]){r=X[MODE].fresh();build()}else{build();r=fresh()}newCar();if(MODE==='start')C.gear=1;r.d=line(r.s);C.yaw=0;const st=MODE==='start',hot=MODE==='hot',ft=MODE==='fight',f=foe();
 $('app').className='m-'+MODE+(st&&clutch?' cl':'')+(ft&&defend?' df':'');$('hp').textContent=hot?'S1':P$(G.pos);$('hp').parentNode.classList.remove('up');$('hn').textContent=xm&&(!vsx(MODE)||!G.foe)?(G.grip?'Wet grip':xm.n):hot?'Hot lap':st?'On the grid':f[0]||'Brake late';const vs=G.foe&&(MODE==='brake'||ft||MODE==='hairpin'||MODE==='traction'||MODE==='lane');face();$('hi').style.display=vs?'':'none';$('hg').textContent=hot?'3 corners':st?(G.pos>1?f[0]+' is '+P$(G.pos-1):'Pole position'):'';$('hu').textContent=hot?'vs best lap':ft?'round':'m to corner';[0,1,2].forEach(i=>$('chips').children[i].textContent=(ft?'':'S')+(i+1));Q$('.dis').style.visibility=st?'hidden':'';Q$('.dis').style.color='';
 $('it').textContent=ft&&defend?'Defend the line':GM[MODE][0];$('hg').textContent=xm?(MODE==='chicane'?'4 bends':MODE==='apex'?'1 corner':MODE==='restart'?(G.foe?'Behind '+f[0]:'You lead'):MODE==='lane'?(G.foe?f[0]:'Straight ahead'):''):$('hg').textContent;if(MODE==='traction'&&G.grip)$('it').textContent='Wet grip';$('ip').innerHTML=xm?xm.tip(f[0]):ft?(defend?f[0]+' is right behind you. Watch the mirror and tap the <b>same side</b> he goes for. He can fake it first.':f[0]+' is ahead. Wait for the move, then tap the <b>open side</b>. He can fake it first. 3 rounds.'):st?(clutch?'Hold <b>Throttle</b> to keep the revs in the green. Tap <b>Launch</b> when all five lights go out.':'Tap <b>Launch</b> the moment all five lights go out. Too early is a 5 second penalty.'):hot?'Three corners. Boards count 3, 2, 1. Tap <b>Turn in</b> when your front wheels reach the purple.':(G.foe?'Pass '+f[0]+' into '+G.zone+'. ':'')+'Brake at the <b>'+r.b+' board</b>, as late as you dare. After it, you run wide.';
 $('vd').className='';$('brk').classList.remove('dn');$('brk').textContent=GM[MODE][1];$('call').textContent='Wait for the lights';$('call').style.visibility='';$('nd').style.left='20%';$('lamps').className='';lampsOff();if(hot)hHud();if(ft)fHud();if(MODE==='chicane')xm.tiles(r);$('tb').style.width='100%';if(xm&&xm.pit)$('dts').innerHTML='<i></i><i></i><i></i><i></i>';if(MODE==='traction'){$('tzn').style.left='35%';$('tnd').style.left='30%';$('ttx').textContent='Hold to add throttle'}hud()}
const lampsOff=()=>$('lamps').querySelectorAll('i').forEach(e=>e.className='');
/* ---------- the place: colours by the kind of track, then rain and night on top ---------- */
const Zn=()=>G.zone.charAt(0).toUpperCase()+G.zone.slice(1);
const TH={
 trop:{sky:['#1f7fe0','#6fb8f5','#d9f0ff'],hill:['#7fb3cf','#4f9a72','#2f7f4b'],gr:['#4fae45','#47a13e'],road:'#5a5a63',tree:'palm',wall:['#7a2fc0','#ffffff'],cloud:'#ffffff',sun:1},
 sea:{sky:['#1b86d8','#74c4ef','#e6f7ff'],hill:['#5fa9cf','#6fae9a','#4d8f63'],gr:['#7db257','#73a74e'],road:'#5e6069',tree:'palm',wall:['#1f6fe0','#ffffff'],cloud:'#ffffff',sun:1},
 sun:{sky:['#2f86dd','#8cc6f2','#fff0cf'],hill:['#a9b38a','#8a9d58','#6b8a44'],gr:['#86a94c','#7b9d44'],road:'#605e64',tree:'round',wall:['#d62839','#ffffff'],cloud:'#fffaf0',sun:1},
 forest:{sky:['#3f86d6','#94c1ea','#e4f1fa'],hill:['#7f9fb0','#4f7f5c','#356545'],gr:['#559449','#4c8941'],road:'#575a62',tree:'fir',wall:['#14724a','#ffffff'],cloud:'#ffffff'},
 des:{sky:['#3b8fd9','#a8cfe8','#ffe9c4'],hill:['#d9b98a','#c79f69','#b2874f'],gr:['#dcbb80','#d3b075'],road:'#66605f',tree:'palm',wall:['#e07b1a','#ffffff'],cloud:'#fff7ea',sun:1},
 street:{sky:['#3f8fe0','#9fcbf2','#eaf4fb'],hill:['#9aa7bd','#8492a8','#6f7f96'],gr:['#9aa3ae','#919aa6'],road:'#5b5d67',tree:'round',wall:['#e10600','#ffffff'],cloud:'#ffffff',city:1},
 pink:{sky:['#4a8fe0','#a9cdf3','#ffe6e2'],hill:['#9db6d9','#7fa58f','#5d9268'],gr:['#6cb552','#62a94a'],road:'#5d5c66',tree:'pink',wall:['#d62839','#ffffff'],cloud:'#fff4f4',fuji:1},
 night:{sky:['#070b26','#1a1c50','#5a2f73'],hill:['#151a40','#101433','#0c1029'],gr:['#23513f','#1f4939'],road:'#4b4c5a',tree:'palm',wall:['#ff5aa5','#f4f2ff'],cloud:'#2b2a5c',night:1}};
function place(o){const b=TH[o.place]||TH.sun,t=Object.assign({},b,{dir:o.dir||1});if(o.wet){t.wet=1;t.sun=0;t.fuji=0;if(!t.night){const d=(c,k)=>mixc(c,'#46505f',k);t.sky=['#5d6f86','#8b9cb0','#c3ccd6'];t.hill=b.hill.map(c=>d(c,.5));t.gr=b.gr.map(c=>d(c,.3));t.road='#474c57';t.cloud='#79879a'}}const k=(o.place||'sun')+(o.wet?'w':'');T=t;if(k!==vk){vk=k;sky=null}}
/* the driver's skill opens or closes the windows, by the same formulas as the older games; 76 is what the numbers in this file stand for */
function skill(k){k=k==null?76:k;const h=cl(cl(.07+(k-60)/450,.06,.15)/.12,.8,1.25);[.042,.088,.13].forEach((v,i)=>HWN[i]=v*h);const a=cl(.022+(k-60)/1200,.018,.035)/.035;[.088,.176,.264].forEach((v,i)=>AW[i]=v*a);const b=cl(.14+(k-60)/350,.12,.24)/.186;WIN.P=.105*b;WIN.B=.13*b;const s=cl((k-60)/400,0,.08);FW[0]=.38+s;FW[1]=.58+s}
/* ---------- opening and closing ---------- */
const HX=c=>{const x=HX.x||(HX.x=document.createElement('canvas').getContext('2d'));x.fillStyle='#888888';x.fillStyle=c;return/^#/.test(x.fillStyle)?x.fillStyle:'#888888'};
const sndOn=()=>typeof SND==='undefined'||SND.on,img=(k,u)=>{const i=new Image;i.src=u;i._u=u;IMG[k]=i;return i},svgU=s=>'data:image/svg+xml,'+encodeURIComponent(s);
let O=null,CB=null,doneT=0,raf=0;
const can2d=()=>{try{return!!document.createElement('canvas').getContext('2d')&&typeof CanvasRenderingContext2D!=='undefined'&&!!CanvasRenderingContext2D.prototype.roundRect&&!!Element.prototype.attachShadow}catch(e){return false}};
const usable=()=>typeof CKART!=='undefined'&&(usable.v==null?usable.v=can2d():usable.v);
function mount(){if(root)return;box=document.createElement('div');box.id='ckp';box.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:100000;display:none;background:#0d1122';root=box.attachShadow({mode:'open'});root.innerHTML='<style>'+CSS+'</style>'+DOM;document.body.appendChild(box);cv=$('c');g=cv.getContext('2d',{alpha:false});events();for(const k in CKART)img(k,CKART[k])}
/* the pictures this game needs: painted liveries stay until a team changes its colours */
function pictures(o){const need=[],has=(k,u)=>{if(!IMG[k]||IMG[k]._u!==u){img(k,u);const t=k.slice(1);if(k[0]==='r')delete CAR[t];if(k[0]==='t')delete TOPS[t];if(k[0]==='f')delete FR[t]}need.push(IMG[k])};
 TM={};for(const k in o.teams){const t=o.teams[k];TM[k]={n:t.n,b:HX(t.b),s:HX(t.s),a:HX(t.a),pod:t.pod}}
 for(const k in o.teams){const s=TM[k].b+TM[k].s+TM[k].a;if(pictures[k]!==s){pictures[k]=s;delete FR[k]}}
 has('f'+o.me,svgU(o.teams[o.me].f()));for(const k of new Set([o.me,o.alt,o.foe&&o.foe.k,...(o.ahead||[]).slice(0,4),...(o.near||[])]))if(k&&o.teams[k])has('r'+k,svgU(o.teams[k].r()));
 if(X[o.mode]&&X[o.mode].pit)for(const k of[o.me,o.alt])has('t'+k,svgU(o.teams[k].t()));
 for(const k in CKART)need.push(IMG[k]);return Promise.all(need.map(i=>i.decode?i.decode().catch(()=>0):0))}
function play(o,cb){mount();O=o;CB=cb;OPEN=1;r=null;LAT=o.lat!=null?o.lat:.06;MODE=o.mode;clutch=!!o.clutch;defend=!!o.defend;my=o.me;Object.assign(G,{pos:o.pos||1,n:o.n||20,foe:o.foe||null,ahead:o.ahead||[],grid:o.grid||[],comp:o.comp||'M',next:o.next||'H',alt:o.alt,zone:o.zone||'the corner',grip:!!o.grip,practice:0});
 const tk=O;box.style.setProperty('--tc',o.teams[o.me].b);if(o.defs&&!$('defs')){const d=document.createElement('div');d.id='defs';d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';d.innerHTML=o.defs;root.appendChild(d)}$('res').classList.remove('on');$('intro').classList.remove('on');box.style.display='block';
 pictures(o).then(()=>{if(!OPEN||O!==tk)return;skill(o.skill);place(o);size();trees();const x=$('pv').getContext('2d');x.clearRect(0,0,320,160);x.drawImage(IMG.rt,0,0,320,160);x.drawImage(carOf(my),0,0,320,160);setup();
  $('say').innerHTML=o.say||'';$('say').style.display=o.say?'':'none';$('kbh').textContent=matchMedia('(hover:hover) and (pointer:fine)').matches?KBH[MODE==='start'&&clutch?'clutch':MODE]||KBH.brake:'';$('intro').classList.add('on');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(ckLoop);OPEN=2})}
const KBH={brake:'Keyboard: Space.',clutch:'Keyboard: hold Space for the throttle, right arrow to launch.',fight:'Keyboard: left and right arrows.',chicane:'Keyboard: left and right arrows.',lane:'Keyboard: left and right arrows.',wheels:'Keyboard: Q W for the front wheels, A S for the rear.',apex:'Keyboard: hold Space.',traction:'Keyboard: hold Space.',gun:'Keyboard: hold Space.'};
function shut(){OPEN=0;cancelAnimationFrame(raf);if(r&&r.tm)r.tm.forEach(clearTimeout);r=null;box.style.display='none';if(ac&&gn)gn.gain.setTargetAtTime(0,ac.currentTime,.03)}
function done(){doneT=performance.now();$('again').style.display=G.practice?'':'none';$('okb').textContent=G.practice?'Now for real':'Continue';$('rbt').className=G.practice?'two':'one';$('res').classList.add('on')}
/* what the race gets back */
function out(){const q=r,o={mode:MODE};if(MODE==='start'){const rt=q.jump?.5:clutch?q.r2:q.react,x=q.react;o.react=rt;o.jump=!!q.jump;o.dpos=q.jump?0:G.pos-q.pos;o.q=q.jump?0:clutch?cl((.32-x)/.14,0,1)*(q.bad?.55:1)*(.8+.2*(q.tot>0?q.inG/q.tot:0)):cl((.3-x)/.14,0,1)}
 else if(MODE==='hot'){o.mod=hSum(q)/.6;o.q=q.gr.reduce((a,x)=>a+FQ[x.g],0)/3}
 else if(MODE==='brake'){o.q=BQ[q.g];o.win=q.g==='P'||q.g==='B';o.wide=q.g==='L'}
 else if(MODE==='hairpin'){o.q=FQ[q.g];o.win=o.q>=.8;o.wide=!!q.late}
 else if(MODE==='fight'){o.q=q.q;o.win=q.win}else if(MODE==='traction'){o.q=q.q;o.win=!q.lost}
 else{o.q=q.q;if(q.stop!=null)o.stop=q.stop;if(q.early)o.early=true}if(MODE==='restart')o.rt=q.rt;return o}
function finish(){if(OPEN!==2||!r||!r.end||performance.now()-doneT<350)return;if(G.practice){G.practice=0;setup();start();return}const o=out(),f=CB;CB=null;shut();f(o)}
function start(pr){if(OPEN!==2)return;if(pr!=null)G.practice=pr;audio();if(ac&&ac.state==='suspended')ac.resume();$('intro').classList.remove('on');$('res').classList.remove('on');$('pad').querySelectorAll('button').forEach(b=>b.disabled=false);r.pt=performance.now();armT=r.pt+(MODE==='traction'||MODE==='gun'?0:280);if(MODE==='start')sBegin();else if(MODE==='fight'){r.st='duel';fRound()}else if(X[MODE]){r.st='cor';if(X[MODE].begin)X[MODE].begin(r);if(X[MODE].tiles)X[MODE].tiles(r)}else r.st=MODE==='hot'?'lap':'run'}
/* the engineer names the board when you go straight into another try */
function call(){const vd=$('vd');vd.style.setProperty('--g','#151a33');vd.children[0].textContent=r.b+' board';vd.children[1].textContent='Brake there';vd.children[1].style.display='';vd.className='on';const q=r;setTimeout(()=>{if(r===q&&r.st==='run')vd.className=''},1100)}
const armed=()=>OPEN&&performance.now()>=armT,live=()=>armed()&&r&&(r.st==='run'||r.st==='grid'||r.st==='cor'||r.st==='lap'&&!r.end);
function events(){
 $('go').onclick=()=>start(0);$('prac').onclick=()=>start(1);$('again').onclick=()=>{if(!r||!r.end)return;setup();start(1);if(MODE==='brake')call()};$('okb').onclick=finish;
 $('cal').onclick=()=>{if(OPEN!==2||!O.calib)return;const o=O,f=CB;shut();o.calib(lat=>{o.lat=lat;play(o,f)})};
 const down=e=>{if(live()){e.preventDefault();press(e)}},half=e=>{const q=$('view').getBoundingClientRect();return[e.clientX>=q.left+q.width/2,e.clientY>=q.top+q.height*.5]},lr=()=>MODE==='chicane'||MODE==='lane';
 $('brk').addEventListener('pointerdown',down);
 for(const[k,d]of[['lf',-1],['rg',1]])$(k).addEventListener('pointerdown',e=>{if(armed()&&r&&(r.st==='duel'||lr()&&r.st==='cor')){e.preventDefault();lr()?X[MODE].side(d,e):fPress(e,d);const b=$(k);b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),160)}});
 addEventListener('pointerup',()=>{const m=X[MODE];if(OPEN&&r&&m&&m.up)m.up({timeStamp:performance.now()})});addEventListener('pointercancel',()=>{const m=X[MODE];if(OPEN&&r&&m&&m.up)m.up()});
 $('view').addEventListener('pointerdown',e=>{if(!armed()||!r)return;const[R,D]=half(e);if(lr()||MODE==='wheels'){if(r.st==='cor'){e.preventDefault();MODE==='wheels'?X.wheels.tap((D?2:0)+(R?1:0),e):X[MODE].side(R?1:-1,e)}return}if(MODE==='fight'){if(r.st==='duel'&&!r.end){e.preventDefault();fPress(e,R?1:-1)}return}if(!(MODE==='start'&&clutch))down(e)});
 {const b=$('thr'),h=v=>e=>{e.preventDefault();if(r)r.held=v&&r.st==='grid';b.classList.toggle('dn',v)};b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(_){}h(true)(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,h(false))}
 /* the keys: ours alone while a mini game is open */
 addEventListener('keydown',e=>{if(!OPEN||e.ctrlKey||e.metaKey||e.altKey)return;const sp=e.code==='Space'||e.key===' ',en=e.key==='Enter',L=e.code==='ArrowLeft'||e.key==='ArrowLeft',R=e.code==='ArrowRight'||e.key==='ArrowRight';if(e.key==='Tab')return;e.stopImmediatePropagation();if(sp||en||L||R)e.preventDefault();if(e.repeat||!r)return;
  if($('intro').classList.contains('on')){if(sp||en)(root.activeElement===$('prac')||root.activeElement===$('cal')?root.activeElement:$('go')).click();return}
  if(r.end){if(sp||en){if(performance.now()-doneT>700)(root.activeElement===$('again')?$('again'):$('okb')).click()}return}if(!armed())return;
  if(MODE==='wheels'){const k=['q','w','a','s'].indexOf((e.key||'').toLowerCase());if(k>=0)X.wheels.tap(k,e);return}if(lr()){if(r.st==='cor'&&(L||R))X[MODE].side(L?-1:1,e);return}if(MODE==='fight'){if(r.st==='duel'&&(L||R))fPress(e,L?-1:1);return}if(!live())return;
  if(MODE==='start'&&clutch){if(sp)r.held=true;if(R)press(e)}else if(sp)press(e)},true);
 addEventListener('keyup',e=>{if(!OPEN||!r)return;if(e.code==='Space'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();r.held=MODE==='start'?false:r.held;const m=X[MODE];if(m&&m.up)m.up({timeStamp:e.timeStamp})}},true);
 box.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('resize',()=>{if(OPEN)size()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&ac)ac.suspend();else if(ac&&OPEN)ac.resume()})}
let last=0;
function ckLoop(now){if(!OPEN)return;let dt=Math.min(.05,Math.max(0,(now-last)/1000)||0);last=now;if(r){if(r.st!=='idle'){step(dt*(r.st==='brake'&&MODE==='brake'?1.7:1));if(!r)return;r.pt=now;hud()}draw()}raf=requestAnimationFrame(ckLoop)}
return{play,shut,usable,get open(){return!!OPEN},get up(){return OPEN===2},get r(){return r},get mode(){return MODE},get root(){return root},get G(){return G},finish,start};
})();
