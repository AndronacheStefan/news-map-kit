import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {popIn} from '../lib/anim';
import {FOCUS, H, project, radius, W, type Cam} from '../lib/geo';
import type {LonLat} from '../lib/types';

/**
 * The Earth: one orthographic globe for the whole film, drawn per pixel on a 2D canvas from the 8K
 * texture with bilinear filtering. Zooming in only moves the camera closer; the map is never reshaped.
 */
type Tex = {data: Uint8ClampedArray; w: number; h: number};
let texPromise: Promise<Tex> | null = null;
const loadTex = () =>
  (texPromise ??= new Promise<Tex>((resolve, reject) => {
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
    img.src = staticFile('earth.jpg');
  }));

const useTex = () => {
  const [tex, setTex] = useState<Tex | null>(null);
  const [handle] = useState(() => delayRender('earth texture', {timeoutInMilliseconds: 120000}));
  useLayoutEffect(() => {
    loadTex()
      .then(setTex)
      .catch(() => continueRender(handle));
  }, [handle]);
  return {tex, handle};
};

const BG: [number, number, number] = [3, 5, 11];

const drawEarth = (ctx: CanvasRenderingContext2D, img: ImageData, tex: Tex, lon0: number, lat0: number, R: number) => {
  const out = img.data;
  const {data, w: TW, h: TH} = tex;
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
  const ku = TW / (2 * Math.PI);
  const kv = TH / Math.PI;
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
      // bilinear sample
      const u = (Math.atan2(vy, vx) + Math.PI) * ku - 0.5;
      const v = (Math.PI / 2 - Math.asin(vz > 1 ? 1 : vz < -1 ? -1 : vz)) * kv - 0.5;
      let u0 = Math.floor(u);
      const fu = u - u0;
      let v0 = Math.floor(v);
      const fv = v - v0;
      if (u0 < 0) u0 += TW;
      if (u0 >= TW) u0 -= TW;
      let u1 = u0 + 1;
      if (u1 >= TW) u1 -= TW;
      if (v0 < 0) v0 = 0;
      const v1 = v0 + 1 < TH ? v0 + 1 : TH - 1;
      if (v0 >= TH) v0 = TH - 1;
      const a = (v0 * TW + u0) * 4;
      const b = (v0 * TW + u1) * 4;
      const c = (v1 * TW + u0) * 4;
      const d = (v1 * TW + u1) * 4;
      const w00 = (1 - fu) * (1 - fv);
      const w10 = fu * (1 - fv);
      const w01 = (1 - fu) * fv;
      const w11 = fu * fv;
      // soft limb darkening only near the edge of the disk; anti-aliased rim
      const shade = zz > 0.35 ? 1 : 0.7 + 0.3 * (zz / 0.35);
      const edge = Math.min(1, (1 - Math.sqrt(rr)) * R * 0.8);
      const o = (y * W + x) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const val = (data[a + ch] * w00 + data[b + ch] * w10 + data[c + ch] * w01 + data[d + ch] * w11) * shade;
        out[o + ch] = BG[ch] + ((val > 255 ? 255 : val) - BG[ch]) * edge;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
};

export const Earth: React.FC<{cam: Cam; t: number; pins?: {pos: LonLat; at: number}[]}> = ({cam, t, pins = []}) => {
  const {tex, handle} = useTex();
  const ref = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<ImageData | null>(null);
  const R = radius(cam.span);

  useLayoutEffect(() => {
    if (!tex) return;
    const c = ref.current;
    if (c) {
      const ctx = c.getContext('2d')!;
      imgRef.current ??= ctx.createImageData(W, H);
      drawEarth(ctx, imgRef.current, tex, cam.lon, cam.lat, R);
    }
    continueRender(handle);
  }, [tex, cam.lon, cam.lat, R, handle]);

  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'saturate(1.15) contrast(1.06) brightness(1.04)'}} />
      {/* atmosphere halo, visible while the whole disk is on screen */}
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
      {pins.map((p, i) => {
        const s = popIn(t, p.at, 0.3);
        const q = s > 0 ? project(cam, p.pos) : null;
        if (!q || q.z < 0.05) return null;
        return (
          <div key={i} style={{position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%,-50%) scale(${s})`}}>
            <div style={{width: 26, height: 26, borderRadius: 13, background: '#FF3B4E', border: '4px solid #fff', boxShadow: '0 0 0 6px rgba(255,59,78,.35), 0 3px 8px rgba(0,0,0,.6)'}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
