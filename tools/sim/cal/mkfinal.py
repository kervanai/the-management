import json,random
pools=json.load(open('/tmp/cal/pools2.json'))
rnd=random.Random(20261128);jobs=[];k=0
for cx in 'sc':
  for mode in ('real','bal'):
    for d in range(3):
      if mode=='bal':
        for i in range(100): jobs.append(dict(cx=cx,mode=mode,diff=d,country=None))
      else:
        for c,n in enumerate((34,33,33)):
          for i in range(n): jobs.append(dict(cx=cx,mode=mode,diff=d,country=rnd.choice(pools[cx+str(d)][c]),cls=c))
for j in jobs: k+=1; j['seed']=7000000+k
order=list(range(len(jobs))); rnd.shuffle(order)
sh=[jobs[i] for i in order]
json.dump(jobs,open('/tmp/cal/final-all.json','w'))
json.dump(sh[0::2],open('/tmp/cal/final-1.json','w')); json.dump(sh[1::2],open('/tmp/cal/final-2.json','w'))
print(len(jobs))
