import re,os,sys,subprocess,concurrent.futures
from pathlib import Path
from urllib.parse import urljoin
from PIL import Image,ImageDraw,ImageFont,ImageOps
refs=Path('refs')
def get(url,t):
 if t.exists() and t.stat().st_size>700:return True
 r=subprocess.run(['curl','-L','-f','-sS','--retry','1','--max-time','35',url,'-o',str(t)])
 return r.returncode==0
def collect(i):
 url='https://news.gzmu.edu.cn/tsgm/content_'+i
 path=refs/(i+'.html')
 if get(url,path):
  s=path.read_text(errors='ignore')
  photos=re.findall(r'<img[^>]+?src="([^"]+?)"',s)
  for j,img in enumerate([s for s in photos if any(x in s.lower() for x in ['upload/news','upload/main','attachment','editor']) and not any(x in s for x in ['icon','logo','326_216'])][:4]):
   uri=urljoin(url,img)
   f=refs/(i+'_'+str(j)+'.jpg')
   if get(uri,f):
    try:
     im=Image.open(f)
     print(i,im.size,img,flush=True)
    except:continue
def sheet():
 items=[]
 for f in sorted(refs.glob('*.jpg')):
  try:
   im=Image.open(f); im.draft('RGB',(600,400));im.thumbnail((391,234)); items.append((im,f.stem))
  except:pass
 if not items:return
 ss=Image.new('RGB',(1200,260*((len(items)+2)//3)),'#eee')
 for n,(im,tt) in enumerate(items):
  x=n%3*400;y=n//3*260
  ss.paste(im,(x,y))
  ImageDraw.Draw(ss).text((x,y+236),tt,font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',16),fill='black')
 ss.save('refs/sheet.png')
if __name__=='__main__':
 ns=re.findall('class="tit" href="/tsgm/content_(\\d+)" title="(.*?)"',(refs/'news.gzmu.edu.cn.html').read_text())
 print(dict(ns),flush=True)
 jobs=list(dict(ns)) if len(sys.argv)<2 else sys.argv[1:]
 with concurrent.futures.ThreadPoolExecutor(6) as pool:
  pool.submit(get,'https://zsxxw.gzmu.edu.cn/bkzn/zlxz/content_86082',refs/'school.html')
  list(pool.map(collect,jobs))
 sheet()
