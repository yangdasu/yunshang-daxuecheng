"""Create transparent gate identifiers for the virtual campus. Not surveyed signage."""
from PIL import Image, ImageDraw, ImageFont
import os
font=ImageFont.truetype(os.environ.get('SIGN_FONT','/System/Library/Fonts/Supplemental/Songti.ttc'),193)
for key,txt in [('second','二号门'),('third','三号门'),('gateName','贵州民族大学')]:
    im=Image.new('RGBA',(len(txt)*232,232))
    p=ImageDraw.Draw(im)
    for j,c in enumerate(txt):
        p.text((116+232*j,104),c,font=font,fill='white',stroke_width=3,anchor='mm')
    im.save('tex/'+key+'Type.png')
