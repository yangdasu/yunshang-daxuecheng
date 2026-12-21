set -e
node tools/build.cjs test
W=1600 H=960 node tests/view.cjs card0,0,1.86,46.75,0,4.08,22,0,56 card1,-13,2,-36,0,8.5,-99,0,51 card2,-65,3.54,107,-109,2,85,0,57 card3,121,2,-84,130,7,-123,0,54 card4,218,2.25,-25,240,3,-66,1,52 card5,253,2,-90,253,13,-156,0,57
python3 - <<'PY'
from PIL import Image
for i in range(6):
 im=Image.open('build/card%d.jpg'%i);im.thumbnail((980,620));im.save('tex/card%d.jpg'%i,quality=87)
PY
