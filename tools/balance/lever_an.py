import json,glob,numpy as np
R={}
for f in sorted(glob.glob('out_*.json')):
    try: o=json.loads(open(f).read().strip().splitlines()[-1])
    except Exception as e: print(f,'bad');continue
    if o['err']: print(f,o['err']);continue
    R[f]=o
print('jobs',len(R))
levs=['td','tp','staff','fac','pres','money','drv','fb']
print('%-6s %22s %22s %22s'%('lever','dPace yr1/3/5 (hi-lo)','dWCC yr1/3/5 (lo-hi)','dWCC avg5 ±se'))
for lv in levers if False else levs:
    dp=[];dw=[]
    for o in R.values():
        lo=o['res'].get(lv+'_lo');hi=o['res'].get(lv+'_hi')
        if not lo or not hi: continue
        dp.append([h['pace']-l['pace'] for l,h in zip(lo,hi)]); dw.append([l['wcc']-h['wcc'] for l,h in zip(lo,hi)])
    dp=np.array(dp);dw=np.array(dw)
    if not len(dp): continue
    pick=lambda a:'/'.join('%+.2f'%a[:,i].mean() for i in (0,2,4) if i<a.shape[1])
    av=dw.mean(1)
    print('%-6s %22s %22s %10.2f ± %.2f'%(lv,pick(dp),pick(dw),av.mean(),av.std()/np.sqrt(len(av))))
# noise: base pace change sd across seeds for same team
