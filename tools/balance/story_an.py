import json,glob,sys,numpy as np
W=[];M=[];S=[]
for f in sorted(glob.glob(sys.argv[1]+'/st_*.json')):
    o=json.loads(open(f).read().strip().splitlines()[-1])
    if o['err']: print(f,o['err']); continue
    seas={s['s']:s for s in o['seasons']}
    for w in o['wo']:
        n=seas.get(w['s']+1)
        w['next']=n['fin'][w['t']] if n else None; w['nextPace']=n['pace'][w['t']] if n else None; W.append(w)
    for m in o['moves']:
        m['next']=seas[m['s']]['fin'][m['t']] if m['s'] in seas else None; M.append(m)
    S.append(len(o['seasons']))
print('careers',len(S),'seasons',sum(S))
print('write-offs:',len(W),'= %.2f per season'%(len(W)/max(1,sum(S))))
if W:
    r=[w['r'] for w in W]; print('  decided at round: median %d (min %d max %d)'%(np.median(r),min(r),max(r)))
    d=[w['fin']-w['next'] for w in W if w['next']]; dp=[w['paceRk']-w['nextPace'] for w in W if w['nextPace']]
    print('  constructors place next year vs this year: avg %+.1f  (improved %d%%, same %d%%, worse %d%%)'%(np.mean(d),100*np.mean(np.array(d)>0),100*np.mean(np.array(d)==0),100*np.mean(np.array(d)<0)))
    print('  pace rank next year vs this year: avg %+.1f'%np.mean(dp))
    print('  sample:',[(w['s'],w['t'],'R%d'%w['r'],'P%d->P%s'%(w['fin'],w['next'])) for w in W[:10]])
print('director moves:',len(M))
if M:
    tp=[m['tp'] for m in M]; print('  hiring team principal rating avg %.0f; hired director rating avg %.0f'%(np.mean(tp),np.mean([m['r'] for m in M])))
    top=[m for m in M if m['r']>=70]; print('  top directors (70+): %d; went to teams finishing (prev season) P%s'%(len(top),sorted(m['fin'] for m in top)))
