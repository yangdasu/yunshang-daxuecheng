from PIL import Image
import sys
for u in sys.argv[1:]:
 a=Image.open('build/'+u+'.jpg');a.thumbnail((910,570));a.save('build/'+u+'_s.jpg',quality=94)
