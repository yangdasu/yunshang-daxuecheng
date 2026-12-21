from getrefs import *
def gallery(i):
 t,u=i
 if not 'media.gzstv.cn' in u:return
 p=take('press'+str(g.index(i)),u,'jpg')
 if p:
  a=Image.open(p)
  print(p.name,a.size)
  a.thumbnail((1024,740));a.convert('RGB').save(L/p.name,quality=90)
g=load(P/'inputs'/'gallery.json')[0]
with ThreadPoolExecutor(3) as e:
 for z in e.map(gallery,g):pass
