"""Fetch city boundary polygons (OpenStreetMap / Nominatim) and build a sharp satellite mosaic
(Sentinel-2 cloudless 2016 by EOX, CC BY 4.0) for city-level zooms.

  py -3 tools/geo_fetch.py boundary "<query>" out.json
  py -3 tools/geo_fetch.py mosaic <west> <south> <east> <north> <zoom> out.jpg

The mosaic is resampled to plate carrée (linear in lon and lat) so it can be placed by its corners.
"""
import io, json, math, sys, time, urllib.parse, urllib.request
from PIL import Image

UA = {'User-Agent': 'desanta-remotion-map/1.0'}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def boundary(q, out):
    url = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': q, 'format': 'json', 'limit': 1, 'polygon_geojson': 1, 'polygon_threshold': 0.0003})
    res = json.loads(get(url))
    if not res:
        sys.exit('no result for ' + q)
    r = res[0]
    feat = {'type': 'Feature', 'properties': {'name': r['display_name'], 'osm': f"{r['osm_type']}/{r['osm_id']}"}, 'geometry': r['geojson']}
    json.dump(feat, open(out, 'w', encoding='utf-8'))
    print(out, r['display_name'], r['geojson']['type'], r['boundingbox'])


def merc_y(lat, n):
    s = math.radians(lat)
    return (1 - math.log(math.tan(s) + 1 / math.cos(s)) / math.pi) / 2 * n * 256


def mosaic(w, s, e, n_, z, out):
    N = 2 ** z
    x0, x1 = int((w + 180) / 360 * N), int((e + 180) / 360 * N)
    y0, y1 = int(merc_y(n_, N) // 256), int(merc_y(s, N) // 256)
    big = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256))
    for ty in range(y0, y1 + 1):
        for tx in range(x0, x1 + 1):
            url = f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{ty}/{tx}.jpg'
            big.paste(Image.open(io.BytesIO(get(url))).convert('RGB'), ((tx - x0) * 256, (ty - y0) * 256))
            time.sleep(0.05)
    # crop + resample to plate carrée: output width keeps the mercator pixel density at the centre
    px_deg = N * 256 / 360
    W = int((e - w) * px_deg)
    Hh = int((n_ - s) * px_deg)
    out_im = Image.new('RGB', (W, Hh))
    src = big.load()
    dst = out_im.load()
    bx0 = x0 * 256
    by0 = y0 * 256
    for j in range(Hh):
        lat = n_ - (j + 0.5) / Hh * (n_ - s)
        sy = merc_y(lat, N) - by0
        row = min(big.height - 1, max(0, int(sy)))
        for i in range(W):
            lon = w + (i + 0.5) / W * (e - w)
            sx = (lon + 180) / 360 * N * 256 - bx0
            dst[i, j] = src[min(big.width - 1, max(0, int(sx))), row]
    out_im.save(out, quality=90)
    print(out, W, Hh, (x1 - x0 + 1) * (y1 - y0 + 1), 'tiles')


if __name__ == '__main__':
    if sys.argv[1] == 'boundary':
        boundary(sys.argv[2], sys.argv[3])
    else:
        w, s, e, n_, z = map(float, sys.argv[2:7])
        mosaic(w, s, e, n_, int(z), sys.argv[7])
