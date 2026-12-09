# KPIs from tools/balance/baseline.js output. usage: python3 baseline_an.py <dir>
import json,glob,sys,numpy as np
K=0.045
C=[]
for f in sorted(glob.glob(sys.argv[1]+'/b_*.json')):
    try:
        o=json.loads(open(f).read().strip().splitlines()[-1])
    except Exception: print('bad',f); continue
    if o['err']: print(f,o['err']); continue
    C.append(o['S'])
print('careers',len(C),'seasons',sum(len(c) for c in C))
def m(x): return np.mean(x) if len(x) else float('nan')
ai_gap=[];me_gap=[];wdc_gap=[];spread=[];p12=[];inseason=[];winter_rel=[];champs=[];tk=0;stuck=[];bh_top3=[];bh_n=0;facsd=[];regs=[];fa=[];beta=[];rook=[]
for c in C:
    ch=set();bottom={};
    for k,s in enumerate(c):
        T=s['T'];best=max(t['pav'] for t in T)
        w=[t for t in T if t['wcc']==1][0]; meT=s['me']['team']
        (me_gap if w['i']==meT else ai_gap).append((best-w['pav'])*K)
        dw=[d for d in s['D'] if d['wdc']==1][0]; wdc_gap.append((best-T[dw['team']]['pav'])*K); ch.add(dw['team']) if False else None
        champs.append(None)
        ps=sorted([t['pav'] for t in T],reverse=True); spread.append((ps[0]-ps[-1])*K); p12.append((ps[0]-ps[1])*K)
        rel=np.array([t['p1']-t['p0'] for t in T]); inseason.append((rel-rel.mean()).std()*K)
        if k>0:
            pr=c[k-1]['T']; a=np.array([t['p0'] for t in T]); b=np.array([t['p1'] for t in pr]); d=(a-a.mean())-(b-b.mean()); winter_rel.append(d.std()*K)
        tk+=sum(t['tko'] for t in T)
        facsd.append(np.std([t['fac'] for t in T if t['fac'] is not None]))
        if s['reg']: regs.append((s['s'],s['reg']))
        for t in T:
            if t['wcc']>=len(T)-1: bottom[t['i']]=bottom.get(t['i'],0)+1
            else:
                if t['i'] in bottom: stuck.append(bottom.pop(t['i']))
        # bottom-half -> top3 within 5 seasons
        if k+5<len(c):
            for t in T:
                if t['wcc']>len(T)/2:
                    bh_n+=1; bh_top3.append(any(c[k+j]['T'][t['i']]['wcc']<=3 for j in range(1,6)))
        # car vs driver (AI drivers): standardised pts ~ car pav + driver pace/race
        D=[d for d in s['D'] if not d['me']]
        if len(D)>5:
            y=np.array([d['pts'] for d in D],float); x1=np.array([T[d['team']]['pav'] for d in D]); x2=np.array([d['pr'] for d in D],float)
            z=lambda v:(v-v.mean())/(v.std() or 1); beta.append(np.linalg.lstsq(np.column_stack([z(x1),z(x2),np.ones(len(D))]),z(y),rcond=None)[0][:2])
        if k<3: rook.append(s['me']['wdc'])
    stuck+=list(bottom.values())
    wcc_ch=set(); wdc_ch=set()
    for s in c:
        wcc_ch.add([t['i'] for t in s['T'] if t['wcc']==1][0])
    champs.append(('distinct WCC champions',len(wcc_ch)))
dist=[x[1] for x in champs if isinstance(x,tuple)]
ai_gap=np.array(ai_gap); wdc_gap=np.array(wdc_gap); beta=np.array(beta)
print('WCC champ (AI) gap to fastest car: fastest %.0f%%  >0.15s %.0f%%  >0.3s %.0f%%  max %.2fs'%(100*m(ai_gap<0.005),100*m(ai_gap>0.15),100*m(ai_gap>0.3),ai_gap.max()))
print('WCC won by player team:',len(me_gap),'gaps',[round(x,2) for x in me_gap])
print('WDC champ car gap: >0.15s %.0f%%  >0.3s %.0f%%'%(100*m(wdc_gap>0.15),100*m(wdc_gap>0.3)))
print('car vs driver beta (AI pts): car %.2f driver %.2f -> car share %.0f%%'%(beta[:,0].mean(),beta[:,1].mean(),100*beta[:,0].mean()/(beta[:,0].mean()+beta[:,1].mean())))
print('pace spread P1-P10 %.2fs, P1-P2 %.2fs'%(m(spread),m(p12)))
print('in-season relative swing sd %.2fs; winter relative shuffle sd %.2fs'%(m(inseason),m(winter_rel)))
print('distinct WCC champions per career: mean %.1f (min %d max %d) over %d seasons'%(m(dist),min(dist),max(dist),len(C[0])))
print('takeovers per career %.2f'%(tk/len(C)))
print('longest bottom-two run: mean of career max ~ %d, overall max %d'%(np.percentile(stuck,95) if stuck else 0,max(stuck) if stuck else 0))
print('bottom-half -> top3 within 5 seasons: %.0f%% (n=%d)'%(100*m(bh_top3),bh_n))
print('facility level sd %.2f'%m(facsd))
yrs=[s for s,k in regs if k=='major']; print('regs:',len(regs),'changes,',len(yrs),'major over',len(C),'careers')
print('player (rookie) WDC first 3 seasons: mean %.1f'%m(rook))
