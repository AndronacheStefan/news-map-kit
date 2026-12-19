"""Cut people out of their photo background (for the hook-title faces and portrait markers).
Usage: py -3 tools/cutout.py public/media/photos   -> writes <name>.png next to every <name>.jpg"""
import os
import sys

from PIL import Image
from rembg import new_session, remove

d = sys.argv[1]
session = new_session('u2net_human_seg')
for f in sorted(os.listdir(d)):
    if not f.endswith('.jpg'):
        continue
    cut = remove(Image.open(os.path.join(d, f)).convert('RGB'), session=session)
    if cut.getbbox():
        cut = cut.crop(cut.getbbox())
    cut.save(os.path.join(d, f[:-4] + '.png'))
    print(f, cut.size)
