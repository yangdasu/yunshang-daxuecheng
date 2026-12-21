"""Build the equirectangular sky texture with the standard C++17 compiler."""
from pathlib import Path
from PIL import Image,ImageFilter
import os,subprocess
root=Path('build')
root.mkdir(exist_ok=True)
exe=root/'render-sky'
subprocess.run([os.environ.get('CXX','c++'),'-std=c++17','-O3','-ffast-math','tools/cumulus.cpp','-o',str(exe)],check=True)
dest=root/'day.ppm'
subprocess.run([str(exe),'7168','971','188','.027',str(dest)],check=True)
im=Image.open(dest)
im=im.filter(ImageFilter.GaussianBlur(.63))
im.save('tex/sky.jpg',quality=92,subsampling=0)
dest.unlink()
