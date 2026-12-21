"""Convert WebP textures to the core image types of glTF 2.0. Preserve alpha."""
from PIL import Image
from pathlib import Path
import json,sys,shutil
manifest=json.loads(Path(sys.argv[1]).read_text())
folder=Path('build/textures')
folder.mkdir(exist_ok=True,parents=True)
mapping={}
for key in {m['texture'] for row in manifest for m in row.values() if m['texture']}:
 source,=[p for p in Path('tex').glob(key+'.*') if p.suffix in ['.jpg','.png','.webp']]
 if source.suffix=='.webp':
  im=Image.open(source)
  if 'A' in im.getbands():
   target=folder/(key+'.png')
   im.save(target,optimize=True)
  else:
   target=folder/(key+'.jpg')
   im.save(target,quality=96,subsampling=0,optimize=True)
 else:target=source
 mapping[key]=str(target)
(folder/'index.json').write_text(json.dumps(mapping,ensure_ascii=False,sort_keys=True))
