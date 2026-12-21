"""Regenerate gallery images after running node tools/capture-scenes.cjs."""
from PIL import Image
from pathlib import Path
folder=Path('build/postcards')
for site in range(6):
 for season in range(4):
  source,=folder.glob(f'{site}-{season}-*.jpg')
  width=1728 if site==0 else 1056
  photo=Image.open(source).convert('RGB').resize((width,width*9//16),Image.Resampling.LANCZOS)
  photo.save(f'tex/card{site}_{season}.webp',quality=89 if not site else 83,method=5)
