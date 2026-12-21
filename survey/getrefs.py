from ref import *
from concurrent.futures import ThreadPoolExecutor
import subprocess,hashlib
from bs4 import BeautifulSoup
from urllib.parse import urljoin
def take(name,url,ext):
 p=P/'inputs'/f'{name}.{ext}'
 if not p.is_file():
  res=subprocess.run(['curl','-fsSL','--max-time','170','--retry','1',url,'-o',str(p)],capture_output=True)
  if res.returncode:print(name,str(res.stderr)[-150:],flush=True);return
 print(name,p.stat().st_size,flush=True)
 (p.with_suffix('.url')).write_text(url+'\n'+hashlib.sha256(p.read_bytes()).hexdigest())
 return p
def get(ref):
 n,c,x,y,side=ref
 a,b=toMerc(*world(c,x,y))
 step=side/3072;d=side/2;left=a-d;top=b+d
 url='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox='+','.join('%.4f'%v for v in [left,b-d,a+d,top])+'&bboxSR=3857&imageSR=3857&size=3072,3072&dpi=96&format=jpg&f=image'
 p=take(n,url,'jpg')
 if p:
  im=Image.open(p);print(n,im.size,flush=True)
  save(p.with_suffix('.json'),dict(left=left,top=top,step=step,url=url))
def getpage(pair):
 n,u=pair
 p=take(n,u,'html')
 if p is None:return
 page=BeautifulSoup(p.read_bytes(),'html.parser')
 imgs=[(a.get('title',''),urljoin(u,a.get('src')))for a in page.select('img[src]')]
 links=[(a.get('title',a.get_text(' ',strip=True)),urljoin(u,a.get('href'))) for a in page.select('a[href]') if a.get('title') or a.get_text(strip=True)]
 save(p.with_suffix('.json'),[imgs,links])
 p.with_suffix('.txt').write_text(' '.join(page.stripped_strings))
if __name__=='__main__':
 with ThreadPoolExecutor(4)as pool:
  tasks=[pool.submit(get,t) for t in [('bridge','G',665,350,660),('library','G',953,560,535),('quad','B',1170,312,830),('sports','G',457,663,470),('north','W',330,187,855)]]
  pages={'map':'https://jwc.gzmu.edu.cn/tzgg/content_32124','lib':'https://lib.gzmu.edu.cn/','news':'https://news.gzmu.edu.cn/tsgm','news2':'https://news.gzmu.edu.cn/tsgm_2','uni':'https://www.gzmu.edu.cn/','arch':'https://dag.gzmu.edu.cn/','jwc':'https://jwc.gzmu.edu.cn/','recruit':'https://zsxxw.gzmu.edu.cn/','video':'https://news.gzmu.edu.cn/spgm','hall':'https://bwg.gzmu.edu.cn/'}
  tasks.extend(pool.submit(getpage,t)for t in pages.items() if t[0]!='map')
  for t in tasks:
   try:t.result()
   except Exception as e: print(e,flush=True)
