from school import *
from shapely import affinity
def sketch(q,c,x,y,w,h,k=1,grid=0,attribution=False,clean=False):
 t=sample(c,x,y,w,h,k,grid)
 pen=ImageDraw.Draw(t,'RGBA')
 def pos(g):
  p=gis(c,g,True)
  return affine_transform(p,[k,0,0,k,-x*k,-y*k])
 def draw(g,col,width=1,f=None):
  for p in rows(pos(g)):
   for z in [p.exterior,*p.interiors]:
    if f:pen.polygon(list(z.coords),f)
    pen.line(list(z.coords),fill=col,width=width,joint='curve')
 for i,g in q.groups.items():
  draw(g,(84,246,241,230),max(round(k*1.15),1),(43,212,195,42))
  if not clean:
   cx,cy=pos(g).centroid.coords[0]
   pen.text((cx,cy),i,anchor='mm',fill='#fff',stroke_width=1,stroke_fill='#155058')
 for d in q.lines:
  g=pos(LineString(d['p']));col=(254,198,82,185) if d['k']not in ['walk','bridge']else(250,151,187,208)
  pen.line(list(g.coords),fill=(*col[:3],50),width=round(k*d['w']),joint='curve')
  pen.line(list(g.coords),fill=col,width=max(1,round(k*.75)),joint='curve')
 for d in q.tracks:
  xx,yy,an=d['f'];a=rotate(LineString([[xx,yy-d['l']/2],[xx,yy+d['l']/2]]),an)
  for r in [d['r'],d['r']+d['s']*d['n']]:draw(a.buffer(r),(233,235,157,235),2)
 for kind,g in q.paint:
  if kind=='water':draw(g,(98,191,255,255),2,(99,178,255,72))
 if attribution:
  ft=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',round(13*k))
  pen.rectangle((0,t.height-22*k,t.width,t.height),fill='#182e34')
  pen.text((8*k,t.height-18*k),'Esri World Imagery  /  Vantor  ·  Source footprint 2025-11-25   |   © OpenStreetMap contributors   ·   GZMU / Architectural study',fill='#fff',font=ft)
 return t
def check(q):
 bu=sh.union_all(list(q.groups.values()))
 for d in q.lines:
  if d['t']!=0:continue
  g=LineString(d['p']); t=g.intersection(bu)
  if not t.is_empty and t.length>1:
   print(d['id'],d['k'],round(t.length),[i for i,v in q.groups.items() if g.intersects(v)])
if __name__=='__main__':
 q=plan()
 check(q)
 for c,roi in [('B',(535,-60,934,854)),('W',(-90,-223,745,643)),('G',(26,90,1415,903))]:
  sketch(q,c,*roi,1.16).save(L/('audit'+c+'.jpg'),quality=94)
