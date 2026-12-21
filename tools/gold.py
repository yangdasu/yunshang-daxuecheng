from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
import random,math
r=random.Random(375)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Songti.ttc',177)
im=Image.new('RGBA',(1030,228));d=ImageDraw.Draw(im)
for j,c in enumerate('校史馆'):
 x=206+318*j
 for y,col in [(117,'#785634'),(112,'#c79245'),(108,'#ffedd2')]:
  d.text((x,y),c,col,font,anchor='mm',stroke_width=4)
im.save('tex/museumLetters.png')
N=768;im=Image.new('RGB',(N,N),'#985833');d=ImageDraw.Draw(im)
for x in range(0,N,128):
 for y in range(0,N,96):
  base=r.uniform(.86,1.08);col=tuple(int(t*base)for t in (222,166,91))
  d.rectangle((x+2,y+2,x+127,y+95),fill=col)
  d.line((x+2,y+2,x+127,y+2),fill='#f1cc87',width=2)
  for i in range(220):
   u=x+r.randrange(3,126);v=y+r.randrange(4,90)
   st=min(y+94,v+r.randrange(4,37))
   col0=tuple(int(t*r.uniform(.895,1.124)) for t in col)
   d.line((u,v,u+r.choice([-2,0,1]),st),fill=col0,width=1)
im.filter(ImageFilter.GaussianBlur(.56)).save('tex/goldenTile.webp',quality=86)
im=Image.new('RGB',(N,N));d=ImageDraw.Draw(im)
for i in range(N):
 a=i/N
 blend=math.exp(-((a-.65)/.235)**2)
 col=(25+int(blend*81),89+int(76*blend),145+int(57*blend))
 d.line((0,i,N,i),fill=col)
for j in range(4):
 y=N*.83+j*27
 for i in range(N):
  k=.64*math.sin(i/64+2*j)+.24*math.cos(i/35-.51*j)+r.random()*.1
  d.line((i,y+k*50,i,N),fill=(37-5*j,93-10*j,113-13*j))
im.filter(ImageFilter.GaussianBlur(4)).save('tex/lakeGlass.webp',quality=88)
