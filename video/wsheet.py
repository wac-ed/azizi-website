import json, sys
from PIL import Image, ImageDraw
s=json.load(open(sys.argv[1]))
ims=[(l,Image.open(p).resize((480,270))) for l,p,c in s]
cols=4; rows=(len(ims)+cols-1)//cols
o=Image.new('RGB',(cols*490,rows*290),'white'); d=ImageDraw.Draw(o)
for i,(l,im) in enumerate(ims):
    x,y=(i%cols)*490,(i//cols)*290; o.paste(im,(x,y)); d.text((x+4,y+272),l,fill='black')
o.save(sys.argv[2],quality=75); print(len(ims))
