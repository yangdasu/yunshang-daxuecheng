from getrefs import *
def page(t):
 n,url=t;getpage(t)
 if not (P/'inputs'/f'{n}.json').exists():return
 imgs,ls=load(P/'inputs'/f'{n}.json')
 for i,(s,u)in enumerate(imgs):
  if 'upload/' in u or '__local' in u or 'W020' in u:
   p=take(n+str(i),u,'jpg')
   if p:
    a=Image.open(p);print(n,i,a.size);a.thumbnail((900,900));a.convert('RGB').save(L/f'{n}{i}.jpg',quality=92)
with ThreadPoolExecutor(4)as pool:
 jobs=[pool.submit(page,pair)for pair in [('floors','https://lib.gzmu.edu.cn/fw/jyfw/lcsyt/content_88837'),('plan','https://jwc.gzmu.edu.cn/tzgg/content_32124'),('aerial','https://college.k618.cn/gxzt/gzmzdx/xyfg/202012/t20201203_18109260.html'),('gallery','https://www.gzstv.com/a/50ee1f79de7d4bf0bac9cc79d39d8a4b')]]
 for j in jobs:
  try:j.result()
  except Exception as e: print(e)
