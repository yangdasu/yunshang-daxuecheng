"""Place the original upper-hemisphere cloud texture in a 2:1 sky dome for Blender."""
from PIL import Image
from pathlib import Path
im=Image.open('tex/sky.jpg').convert('RGB').resize((5120,1280),Image.Resampling.LANCZOS)
full=Image.new('RGB',(5120,2560),'#cbd2d8')
full.paste(im)
haze=Image.new('RGB',(5120,130),'#d4e1e9')
grad=Image.linear_gradient('L').resize(haze.size)
full.paste(haze,(0,1150),grad)
full.paste(Image.new('RGB',(5120,1280),'#d4e1e9'),(0,1280))
Path('build').mkdir(exist_ok=True)
full.save('build/sky-world.jpg',quality=92,subsampling=0)
