"""Draw nameplates as transparent letter masks. Textures in the bundle
allow the scene to be built without local fonts."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import os
fontpath=os.environ.get('SIGN_FONT','/System/Library/Fonts/Supplemental/Songti.ttc')
face=ImageFont.truetype(fontpath,184)
def sign(key,name,vert=False):
 w,h=(237,len(name)*251) if vert else (len(name)*236,256)
 a=Image.new('RGBA',(w,h));d=ImageDraw.Draw(a)
 for j,text in enumerate(name):
  x,y=(w/2,121+251*j) if vert else (118+j*236,119)
  for u,v,col in [(4,7,'#3f2d29'),(1,3,'#583a2a'),(0,0,'#9e6642')]:
   d.text((x+u,y+v),text,font=face,fill=col,anchor='mm',stroke_width=4)
 a.save(Path('tex')/(key+'.png'))
for key,label in [('hall','群学讲堂'),('chong','崇实楼'),('school','贵州民族大学')]:sign(key+'Type',label,key=='school')
for key,name in [('B04','弘道楼'),('B05','弘语楼'),('B07','弘德楼'),('B08','尚知楼'),('B09','尚新楼')]:
 sign(key+'Type',name,True)
# Draw single-colour entrance lettering independently of the old photographs.
def campus_marks():
 from math import sin,cos,radians
 im=Image.new('RGBA',(640,640))
 d=ImageDraw.Draw(im)
 def ring(z,w,alpha='white'):d.ellipse((320-z,320-z,320+z,320+z),outline=alpha,width=w)
 def arctext(text,a,z,r,ft,top):
  for j,ch in enumerate(text):
   theta=a+j*(z-a)/(len(text)-1)
   mask=Image.new('RGBA',(160,160));p=ImageDraw.Draw(mask)
   p.text((80,77),ch,font=ft,fill='white',anchor='mm',stroke_width=1)
   x=320+r*sin(radians(theta));y=320-r*cos(radians(theta))
   im.alpha_composite(mask.rotate(-theta+(0 if top else 180),resample=Image.Resampling.BICUBIC),(round(x-80),round(y-80)))
 serif=os.environ.get('SIGN_LATIN','/System/Library/Fonts/Supplemental/Times New Roman.ttf')
 ring(313,12);ring(206,10)
 arctext('贵州民族大学',-62,62,254,ImageFont.truetype(fontpath,72),True)
 arctext('Guizhou Minzu University',274,86,258,ImageFont.truetype(serif,55),False)
 for k in [147,125,103]:d.arc((320-k,320-k,320+k,320+k),187,533,fill='white',width=11)
 d.pieslice((183,183,457,457),220,504,fill='white')
 d.ellipse((249,249,391,391),fill=(0,0,0,0))
 d.rectangle((320,299,487,342),fill=(0,0,0,0))
 d.rectangle((396,338,454,416),fill='white')
 for i in range(3):
  d.line([(353,311+9*i),(388,307+9*i),(425,315+9*i),(457,311+9*i)],fill='white',width=4)
 d.rectangle((249,477,391,530),fill=(0,0,0,0))
 d.text((320,510),'1951',font=ImageFont.truetype(serif,50),fill='white',anchor='mm',stroke_width=1)
 im.save('tex/medallionType.png')
 im=Image.new('RGBA',(1936,140));p=ImageDraw.Draw(im)
 p.text((968,61),'GUIZHOU MINZU UNIVERSITY',font=ImageFont.truetype(serif,122),anchor='mm',stroke_width=1,fill='white')
 im.rotate(-90,expand=True).save('tex/englishType.png')
 for key,txt in [('north','北 门'),('east','东 门'),('college','贵州民族大学')]:
  im=Image.new('RGBA',(240*len(txt),240));p=ImageDraw.Draw(im)
  p.text((im.width/2,111),txt,font=face,anchor='mm',stroke_width=4,fill='white')
  im.save('tex/'+key+'Type.png')
campus_marks()
