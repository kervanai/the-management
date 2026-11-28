import json,random,sys
# kullanım: mkjobs.py <çıktı-öneki> <tohum> <dengeli/hücre> <gerçekçi/sınıf> <umin> <umax> [imm]
pre,seed,nb,nr,umin,umax=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6])
imm=len(sys.argv)>7 and sys.argv[7]=='imm'
pools=json.load(open('/tmp/cal/pools2.json'))
rnd=random.Random(seed);jobs=[];k=0
for cx in 'sc':
  for d in range(3):
    for i in range(nb):
      jobs.append(dict(cx=cx,mode='bal',diff=d,country=None))
    for c in range(3):
      for i in range(nr):
        jobs.append(dict(cx=cx,mode='real',diff=d,country=rnd.choice(pools[cx+str(d)][c]),cls=c))
for j in jobs:
  k+=1;j['seed']=seed*1000+k
  if imm: j['imm']=1
  if umax>umin: j['u']=round(rnd.uniform(umin,umax)*2)/2
rnd.shuffle(jobs)
json.dump(jobs[0::2],open(pre+'-1.json','w'));json.dump(jobs[1::2],open(pre+'-2.json','w'))
print(len(jobs))
