/**
 * 17 Dec 2026 look test (user, 16 Dec): brighter map (0.95), thin semi-transparent white country borders
 * like Google Maps satellite, sharper texture + a 100 px/deg regional detail texture (NASA Blue Marble 500 m,
 * public domain) for Europe / Middle East close-ups, and the hook marionette (EU-flag puppet on Trump's strings,
 * drawn as an obvious graphic over a real photo cut-out).
 */
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';
import {geoOrthographic, geoPath} from 'd3-geo';
import {mesh} from 'topojson-client';
import topo from 'world-atlas/countries-50m.json';
import {clamp, easeInOut, easeOut, prog} from '../lib/anim';
import {FOCUS, H, radius, W, type Cam} from '../lib/geo';

export const MAP_FILTER = 'saturate(0.9) brightness(0.95) contrast(1.08)';

// ================================================================ textures
type Tex = {data: Uint8ClampedArray; w: number; h: number};
const cache = new Map<string, Promise<Tex>>();
const loadTex = (file: string) => {
  if (!cache.has(file)) {
    cache.set(
      file,
      new Promise<Tex>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext('2d', {willReadFrequently: true})!;
          ctx.drawImage(img, 0, 0);
          resolve({data: ctx.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height});
        };
        img.onerror = reject;
        img.src = staticFile(file);
      }),
    );
  }
  return cache.get(file)!;
};

// regional detail: lon 10..65 E, lat 22..62 N, 100 px per degree
const DET = {w0: 10, e0: 65, s0: 22, n0: 62, ppd: 100, feather: 1.5};
const BG: [number, number, number] = [3, 5, 11];

const drawEarth = (ctx: CanvasRenderingContext2D, img: ImageData, base: Tex, det: Tex | null, lon0: number, lat0: number, R: number) => {
  const out = img.data;
  const cx = FOCUS.x;
  const cy = FOCUS.y;
  const L = (lon0 * Math.PI) / 180;
  const B = (lat0 * Math.PI) / 180;
  const cl = Math.cos(L);
  const sl = Math.sin(L);
  const cp = Math.cos(B);
  const sp = Math.sin(B);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = BG[0];
    out[i + 1] = BG[1];
    out[i + 2] = BG[2];
    out[i + 3] = 255;
  }
  const x0 = Math.max(0, Math.floor(cx - R));
  const x1 = Math.min(W - 1, Math.ceil(cx + R));
  const y0 = Math.max(0, Math.floor(cy - R));
  const y1 = Math.min(H - 1, Math.ceil(cy + R));
  const invR = 1 / R;
  const TW = base.w;
  const TH = base.h;
  const ku = TW / (2 * Math.PI);
  const kv = TH / Math.PI;
  // the detail texture only pays off when zoomed in (> ~30 screen px per degree)
  const useDet = det && R > 1500;
  const RAD = 180 / Math.PI;
  const px = [0, 0, 0];
  const sample = (t: Tex, u: number, v: number, wrap: boolean) => {
    let u0 = Math.floor(u);
    const fu = u - u0;
    let v0 = Math.floor(v);
    const fv = v - v0;
    if (wrap) {
      if (u0 < 0) u0 += t.w;
      if (u0 >= t.w) u0 -= t.w;
    } else {
      if (u0 < 0) u0 = 0;
      if (u0 >= t.w - 1) u0 = t.w - 2;
    }
    let u1 = u0 + 1;
    if (u1 >= t.w) u1 -= t.w;
    if (v0 < 0) v0 = 0;
    if (v0 >= t.h - 1) v0 = t.h - 2;
    const v1 = v0 + 1;
    const a = (v0 * t.w + u0) * 4;
    const b = (v0 * t.w + u1) * 4;
    const c = (v1 * t.w + u0) * 4;
    const d = (v1 * t.w + u1) * 4;
    const w00 = (1 - fu) * (1 - fv);
    const w10 = fu * (1 - fv);
    const w01 = (1 - fu) * fv;
    const w11 = fu * fv;
    const D = t.data;
    px[0] = D[a] * w00 + D[b] * w10 + D[c] * w01 + D[d] * w11;
    px[1] = D[a + 1] * w00 + D[b + 1] * w10 + D[c + 1] * w01 + D[d + 1] * w11;
    px[2] = D[a + 2] * w00 + D[b + 2] * w10 + D[c + 2] * w01 + D[d + 2] * w11;
  };
  for (let y = y0; y <= y1; y++) {
    const yy = (cy - y) * invR;
    for (let x = x0; x <= x1; x++) {
      const xx = (x - cx) * invR;
      const rr = xx * xx + yy * yy;
      if (rr > 1) continue;
      const zz = Math.sqrt(1 - rr);
      const vx = -sl * xx - sp * cl * yy + cp * cl * zz;
      const vy = cl * xx - sp * sl * yy + cp * sl * zz;
      const vz = cp * yy + sp * zz;
      const lonR = Math.atan2(vy, vx);
      const latR = Math.asin(vz > 1 ? 1 : vz < -1 ? -1 : vz);
      sample(base, (lonR + Math.PI) * ku - 0.5, (Math.PI / 2 - latR) * kv - 0.5, true);
      let r = px[0];
      let g = px[1];
      let bl = px[2];
      if (useDet) {
        const lon = lonR * RAD;
        const lat = latR * RAD;
        if (lon > DET.w0 && lon < DET.e0 && lat > DET.s0 && lat < DET.n0) {
          const f = DET.feather;
          const wgt = Math.min(1, (lon - DET.w0) / f, (DET.e0 - lon) / f, (lat - DET.s0) / f, (DET.n0 - lat) / f);
          sample(det!, (lon - DET.w0) * DET.ppd - 0.5, (DET.n0 - lat) * DET.ppd - 0.5, false);
          r += (px[0] - r) * wgt;
          g += (px[1] - g) * wgt;
          bl += (px[2] - bl) * wgt;
        }
      }
      const shade = zz > 0.35 ? 1 : 0.7 + 0.3 * (zz / 0.35);
      const edge = Math.min(1, (1 - Math.sqrt(rr)) * R * 0.8);
      const o = (y * W + x) * 4;
      const vals = [r * shade, g * shade, bl * shade];
      for (let ch = 0; ch < 3; ch++) {
        const val = vals[ch];
        out[o + ch] = BG[ch] + ((val > 255 ? 255 : val) - BG[ch]) * edge;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
};

export const Earth1217: React.FC<{cam: Cam}> = ({cam}) => {
  const [tex, setTex] = useState<{base: Tex; det: Tex} | null>(null);
  const [handle] = useState(() => delayRender('earth 1217 textures', {timeoutInMilliseconds: 180000}));
  useLayoutEffect(() => {
    Promise.all([loadTex('earth-1217.jpg'), loadTex('earth-detail-1217.jpg')])
      .then(([base, det]) => setTex({base, det}))
      .catch(() => continueRender(handle));
  }, [handle]);
  const ref = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<ImageData | null>(null);
  const R = radius(cam.span);
  useLayoutEffect(() => {
    if (!tex) return;
    const c = ref.current;
    if (c) {
      const ctx = c.getContext('2d')!;
      imgRef.current ??= ctx.createImageData(W, H);
      drawEarth(ctx, imgRef.current, tex.base, tex.det, cam.lon, cam.lat, R);
    }
    continueRender(handle);
  }, [tex, cam.lon, cam.lat, R, handle]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'saturate(1.15) contrast(1.06) brightness(1.04)'}} />
      {R < 2600 ? (
        <div
          style={{
            position: 'absolute',
            left: FOCUS.x - R * 1.1,
            top: FOCUS.y - R * 1.1,
            width: R * 2.2,
            height: R * 2.2,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(110,170,255,0) 88%, rgba(110,170,255,0.35) 90.6%, rgba(110,170,255,0) 100%)',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// ================================================================ borders (Google-Maps-like, land borders only)
const BORDERS = mesh(topo as any, (topo as any).objects.countries, (a: any, b: any) => a !== b);
export const Borders: React.FC<{cam: Cam}> = ({cam}) => {
  const d = useMemo(() => {
    const p = geoPath(geoOrthographic().rotate([-cam.lon, -cam.lat]).scale(radius(cam.span)).translate([FOCUS.x, FOCUS.y]).clipAngle(90).precision(0.3));
    return p(BORDERS as any) ?? '';
  }, [cam.lon, cam.lat, cam.span]);
  // a touch thicker when zoomed out so the line survives platform compression; never thick
  const w = clamp(1.6 + (cam.span - 30) / 120, 1.5, 2.2);
  return (
    <g>
      <path d={d} fill="none" stroke="#000" strokeOpacity={0.28} strokeWidth={w + 1.6} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );
};

// ================================================================ hook: Trump holds Europe on strings
// Photo: Gage Skidmore, CC BY-SA 2.0 (Wikimedia Commons, "Donald Trump (27150997534).jpg"), cut out with rembg.
// The puppet is a flat drawing (EU flag face) so it reads as a cartoon symbol, not a photo.
const IMG_W = 2810;
const IMG_H = 1908;
const EUStars: React.FC<{r: number}> = ({r}) => (
  <>
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r * 0.62;
      const y = Math.sin(a) * r * 0.62;
      const s = r * 0.12;
      const pts = Array.from({length: 10}, (_, k) => {
        const aa = (k / 10) * Math.PI * 2 - Math.PI / 2;
        const rr = k % 2 ? s * 0.42 : s;
        return `${x + Math.cos(aa) * rr},${y + Math.sin(aa) * rr}`;
      }).join(' ');
      return <polygon key={i} points={pts} fill="#FFCC00" />;
    })}
  </>
);

export const Marionette: React.FC<{t: number; from: number; until: number; hit: number}> = ({t: tt, from, until, hit}) => {
  if (tt < from || tt > until) return null;
  const t = tt - from;
  const dur = until - from;
  const r = easeOut(prog(t, 0.05, 0.5));
  const out = easeInOut(prog(t, dur - 0.45, dur));
  const punch = tt > hit ? Math.exp(-(tt - hit) * 7) : 0;
  const w = 1180;
  const h = w * (IMG_H / IMG_W);
  const left = 40;
  const top = 1700 - h;
  const k = w / IMG_W;
  // control bar in the pointing hand (fingers at ~[60..330, 600..800] in the photo)
  const hx = left + 175 * k;
  const hy = top + 700 * k;
  const sway = Math.sin(t * 2.6) * 7 + Math.sin(t * 5.3) * 2 + punch * 10;
  const bob = Math.sin(t * 5.2) * 6;
  const L = 300; // string length to the head
  const s = (1 + 0.05 * punch) * (1 + 0.15 * out);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: r * (1 - out), transform: `translateY(${80 * (1 - r)}px) scale(${s})`, transformOrigin: '50% 75%', filter: `blur(${12 * out}px)`}}>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: w,
          height: h,
          WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)',
          maskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)',
          filter: `brightness(${1 + 0.3 * punch})`,
        }}
      >
        <Img src={staticFile('media/photos/hook1217/trump-angry.png')} style={{width: w, height: h, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.7)) contrast(1.06)'}} />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g transform={`translate(${hx} ${hy}) rotate(${sway})`} filter="drop-shadow(0 8px 10px rgba(0,0,0,.6))">
          {/* wooden control cross */}
          <rect x={-78} y={-8} width={156} height={16} rx={5} fill="#8A5A2B" stroke="#4A2E12" strokeWidth={2} />
          <rect x={-8} y={-34} width={16} height={70} rx={5} fill="#9C6A36" stroke="#4A2E12" strokeWidth={2} />
          {/* strings */}
          <g stroke="#F4F1E8" strokeWidth={2} opacity={0.9}>
            <line x1={0} y1={30} x2={0} y2={L + bob - 68} />
            <line x1={-74} y1={0} x2={-91} y2={L + 185 + bob} />
            <line x1={74} y1={0} x2={91} y2={L + 185 + bob} />
            <line x1={-30} y1={6} x2={-44} y2={L + 390 + bob} />
            <line x1={30} y1={6} x2={44} y2={L + 390 + bob} />
          </g>
          {/* the puppet: EU-flag face, dangling */}
          <g transform={`translate(0 ${L + bob}) rotate(${-sway * 0.6}) scale(1.3)`}>
            <path d="M-46 64 L46 64 L58 210 L-58 210 Z" fill="#1E2B4A" stroke="#0D1426" strokeWidth={3} />
            <path d="M-12 64 L12 64 L6 150 L-6 150 Z" fill="#FFCC00" opacity={0.85} />
            <line x1={-48} y1={80} x2={-70} y2={140} stroke="#1E2B4A" strokeWidth={18} strokeLinecap="round" />
            <line x1={48} y1={80} x2={70} y2={140} stroke="#1E2B4A" strokeWidth={18} strokeLinecap="round" />
            <circle cx={-70} cy={142} r={11} fill="#E8C9A8" />
            <circle cx={70} cy={142} r={11} fill="#E8C9A8" />
            <line x1={-30} y1={208} x2={-34} y2={300} stroke="#1E2B4A" strokeWidth={20} strokeLinecap="round" />
            <line x1={30} y1={208} x2={34} y2={300} stroke="#1E2B4A" strokeWidth={20} strokeLinecap="round" />
            <circle cx={0} cy={0} r={58} fill="#003399" stroke="#fff" strokeWidth={4} />
            <EUStars r={58} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
