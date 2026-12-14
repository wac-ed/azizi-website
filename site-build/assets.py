# make sure every asset referenced by the source exists in dist (svg copied, png -> webp q82, about 2x slot)
import re, os, glob, shutil
from PIL import Image
S='/home/claude/azizi'; D='/home/claude/dist'
refs=set()
for f in glob.glob(S+'/*.html')+glob.glob(S+'/*.css')+glob.glob(S+'/*.js'):
    refs|=set(re.findall(r"assets/([\w\-.]+\.(?:png|svg|jpg))", open(f).read()))
force=set(os.environ.get('FORCE','').split())
for r in sorted(refs):
    src=S+'/assets/'+r
    if not os.path.exists(src): print('MISSING SRC', r); continue
    if r.endswith('.png'):
        dst=D+'/assets/'+r[:-4]+'.webp'
        if os.path.exists(dst) and r not in force: continue
        im=Image.open(src).convert('RGB')
        mx=int(os.environ.get('MAXW','2560'))
        if im.width>mx: im=im.resize((mx,round(im.height*mx/im.width)),Image.LANCZOS)
        im.save(dst,'WEBP',quality=82); print('webp',r,im.size)
    else:
        dst=D+'/assets/'+r
        if os.path.exists(dst) and r not in force and open(src,'rb').read()==open(dst,'rb').read(): continue
        shutil.copy(src,dst); print('copy',r)
