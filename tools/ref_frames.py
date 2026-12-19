"""Every-frame strip: py -3 ref_frames.py video.mp4 start end step out.jpg [crop_top crop_bottom]"""
import sys, cv2
from PIL import Image, ImageDraw
v, a, b, step, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
ct = int(sys.argv[6]) if len(sys.argv) > 6 else 0
cb = int(sys.argv[7]) if len(sys.argv) > 7 else 1024
cap = cv2.VideoCapture(v); fps = cap.get(cv2.CAP_PROP_FPS)
cap.set(cv2.CAP_PROP_POS_FRAMES, int(a * fps))
fr = []
f = int(a * fps)
while f <= int(b * fps):
    ok, im = cap.read()
    if not ok: break
    if (f - int(a * fps)) % step == 0:
        im = cv2.cvtColor(im[ct:cb], cv2.COLOR_BGR2RGB)
        fr.append((f, Image.fromarray(im).resize((192, int(192 * (cb - ct) / 576)))))
    f += 1
cols = 8
h = fr[0][1].height
W = Image.new('RGB', (cols * 192, ((len(fr) + cols - 1) // cols) * h))
d = ImageDraw.Draw(W)
for i, (f, im) in enumerate(fr):
    x, y = (i % cols) * 192, (i // cols) * h
    W.paste(im, (x, y)); d.rectangle([x, y, x + 70, y + 14], fill='black'); d.text((x + 2, y + 1), f'f{f} {f / fps:.2f}', fill='yellow')
W.save(out, quality=85)
