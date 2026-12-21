"""Recheck imagery coverage and sample existing campus routes at 0.5 m.
Pass the folder containing the 14 reference JPEGs listed in IMAGERY.md.
The photos and satellite images are not needed for building the site.
"""
from functools import lru_cache
from pathlib import Path
import sys
import numpy as np
from PIL import Image
import shapely as sh
from ref import P, load, toMerc

regions = [
 ('gwest',-394,-298,780),('gaxis',156,20,875),('gsouth',-256,167,934),
 ('bwest',603,-528,790),('bclass',1345,-428,868),('blake',1308,-4,878),
 ('bsouth',1297,343,810),('dorm',837,-80,897),('hill',400,367,825),
 ('link',944,-520,785),('northgate',370,-863,800),('corner',-667,34,810),
 ('bridge',-8,-364,790),('region',567,-109,5300)]
centres = {key:(np.array(toMerc(x,z)),width/2560) for key,x,z,width in regions}


def tile(x,z):
    xy = np.array(toMerc(x,z))
    def distance(name):
        origin,scale = centres[name]
        return np.max(np.abs(xy-origin))/scale
    key = min(list(centres)[:-1],key=distance)
    return key if distance(key)<1120 else 'region'


@lru_cache(None)
def photo(folder,key):
    with Image.open(folder/(key+'.jpg')) as image:
        assert image.size == (2560,2560)
        return np.asarray(image.convert('RGB'))


def route(folder,d):
    line = sh.LineString(d['p'])
    t = np.arange(0,line.length,.5)
    def pos(u):
        return sh.get_coordinates(sh.line_interpolate_point(line,np.clip(u,0,line.length)))
    points = pos(t)
    direction = pos(t+.8)-pos(t-.8)
    direction /= np.linalg.norm(direction,axis=1)[:,None]
    normal = np.stack([-direction[:,1],direction[:,0]],axis=-1)
    across = np.arange(-2.5,2.51,.5)
    across = across[np.abs(across)<=d['w']*.3]
    xy = points[None,:,:]+normal[None,:,:]*across[:,None,None]
    projected = np.stack(toMerc(xy[:,:,0],xy[:,:,1]),axis=-1)
    pixels = []
    used = set()
    for j in range(0,len(t),80):
        name = tile(*points[min(j+40,len(t)-1)])
        used.add(name)
        centre,scale = centres[name]
        uv = (projected[:,j:j+80]-centre)/[scale,-scale]+1280
        assert (uv>=0).all() and (uv<2560).all(),(d['id'],name)
        u,v = uv.astype(int).transpose(2,0,1)
        pixels.append(photo(folder,name)[v,u])
    r,g,b = np.concatenate(pixels,axis=1).astype(float).transpose(2,0,1)
    green = (g>1.035*r)&(g>1.15*b)
    return '/'.join(sorted(used)),len(t),round(100*round(green.mean(),3),1)


if __name__ == '__main__':
    import csv
    folder = Path(sys.argv[1])
    data = load(P/'spatial/campus.json')
    def rows(name):
        with (P/'reports'/(name+'校核.csv')).open(encoding='utf-8-sig') as f:
            return list(csv.DictReader(f))
    buildings = {r['模型编号']:r for r in rows('建筑')}
    roads = {r['模型编号']:r for r in rows('道路')}
    samples = 0
    for d in data['build']:
        names = {tile(x,z) for x,z,*_ in d['b']}
        assert '/'.join(sorted(names)) == buildings[d['id']]['v0.1.5 分区图']
    for d in data['lines']:
        name,count,green = route(folder,d)
        r = roads[d['id']]
        assert name == r['v0.1.5 分区图']
        assert count == int(r['中心线采样数（约每0.5米）'])
        assert green == float(r['影像中绿色像素占比（%）'])
        samples += count
    print(len(buildings),'building records,',len(roads),'routes,',samples,'stations')
