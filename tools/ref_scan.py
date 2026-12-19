"""Frame-by-frame scan of reference videos.

For every frame: mean abs difference to the previous frame (motion), brightness,
share of saturated red pixels and share of flag-like colour variety in the map
zone. Writes <name>.csv and detects hard cuts / flashes, then builds contact
sheets at 2 fps (40 frames = 20 s per sheet) with timestamps.

usage: py -3 ref_scan.py <dir with rNN.mp4>
"""
import sys, os, csv
import cv2, numpy as np
from PIL import Image, ImageDraw

d = sys.argv[1]
for name in sorted(f for f in os.listdir(d) if f.endswith('.mp4')):
    base = name[:-4]
    cap = cv2.VideoCapture(os.path.join(d, name))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    prev = None
    rows = []
    sheet_frames = []
    i = 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        small = cv2.resize(fr, (144, 256), interpolation=cv2.INTER_AREA)
        g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).astype(np.float32)
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
        red = ((h < 8) | (h > 170)) & (s > 140) & (v > 120)
        blue = (h > 100) & (h < 125) & (s > 140) & (v > 120)
        diff = float(np.abs(g - prev).mean()) if prev is not None else 0.0
        rows.append([i, round(i / fps, 3), round(diff, 2), round(float(g.mean()), 1),
                     round(float(red.mean()) * 100, 2), round(float(blue.mean()) * 100, 2)])
        prev = g
        if i % int(round(fps / 2)) == 0:
            sheet_frames.append((i / fps, cv2.cvtColor(cv2.resize(fr, (216, 384)), cv2.COLOR_BGR2RGB)))
        i += 1
    cap.release()
    with open(os.path.join(d, base + '.csv'), 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['frame', 't', 'diff', 'luma', 'red%', 'blue%'])
        w.writerows(rows)
    diffs = np.array([r[2] for r in rows])
    med = np.median(diffs[1:]) + 1e-3
    cuts = [rows[k][1] for k in range(1, len(rows)) if diffs[k] > max(18, med * 6)]
    lum = np.array([r[3] for r in rows])
    flashes = [rows[k][1] for k in range(1, len(rows) - 1) if lum[k] - lum[k - 1] > 35]
    with open(os.path.join(d, base + '-events.txt'), 'w') as f:
        f.write(f'frames={len(rows)} fps={fps} median_diff={med:.2f}\n')
        f.write('cuts=' + ','.join(f'{c:.2f}' for c in cuts) + '\n')
        f.write('flashes=' + ','.join(f'{c:.2f}' for c in flashes) + '\n')
        # motion profile per second
        sec = {}
        for r in rows:
            sec.setdefault(int(r[1]), []).append(r[2])
        f.write('motion_per_s=' + ' '.join(f'{k}:{np.mean(v):.1f}' for k, v in sorted(sec.items())) + '\n')
    # contact sheets: 8 cols x 5 rows = 40 frames = 20 s
    per = 40
    for si in range(0, len(sheet_frames), per):
        chunk = sheet_frames[si:si + per]
        W = Image.new('RGB', (8 * 216, 5 * 384), 'black')
        dr = ImageDraw.Draw(W)
        for k, (t, im) in enumerate(chunk):
            x, y = (k % 8) * 216, (k // 8) * 384
            W.paste(Image.fromarray(im), (x, y))
            dr.rectangle([x, y, x + 58, y + 20], fill='black')
            dr.text((x + 3, y + 3), f'{t:5.1f}', fill='yellow')
        W.save(os.path.join(d, f'{base}-sheet{si // per:02d}.jpg'), quality=80)
    print(base, len(rows), 'cuts', len(cuts), 'flashes', len(flashes))
