/**
 * LAB: 10-second test scene for the next generation of map action graphics.
 * Self-contained on purpose: nothing here is used by the episodes until it is approved.
 * Everything shown is ILLUSTRATIVE (no real event is depicted).
 */
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoOrthographic, geoPath} from 'd3-geo';
import {Earth} from '../components/Globe';
import {FONT, useFonts} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {cameraAt, FOCUS, getCountry, greatCircle, H, project, radius, W, type Cam} from '../lib/geo';
import type {CameraKey, LonLat} from '../lib/types';

export type P = {x: number; y: number};

// ---------------------------------------------------------------- geometry
export const smooth = (pts: P[], n = 12): P[] => {
  if (pts.length < 3) return pts;
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const s = k / n;
      const s2 = s * s;
      const s3 = s2 * s;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * s + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * s2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * s3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * s + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * s2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * s3),
      });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

export const measure = (pts: P[]) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const L = cum[cum.length - 1] || 1;
  const at = (d: number) => {
    const dd = clamp(d, 0, L);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dd) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const f = (dd - cum[i - 1]) / seg;
    const a = pts[i - 1];
    const b = pts[i];
    return {x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, ang: Math.atan2(b.y - a.y, b.x - a.x)};
  };
  const between = (d0: number, d1: number): P[] => {
    const res: P[] = [at(d0)];
    for (let i = 1; i < pts.length; i++) if (cum[i] > d0 && cum[i] < d1) res.push(pts[i]);
    res.push(at(d1));
    return res;
  };
  return {L, at, between};
};

export const toD = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
export const route = (cam: Cam, path: LonLat[]) => smooth(path.map((ll) => project(cam, ll)));
export const projFor = (cam: Cam) => geoPath(geoOrthographic().rotate([-cam.lon, -cam.lat]).scale(radius(cam.span)).translate([FOCUS.x, FOCUS.y]).clipAngle(90).precision(0.2));

/** fade in over `fi`, out over `fo` before `until` */
export const life = (t: number, at: number, until: number, fi = 0.25, fo = 0.35) => Math.min(easeOut(prog(t, at, at + fi)), 1 - easeOut(prog(t, until - fo, until)));

// ---------------------------------------------------------------- scene data (illustrative)
const END = 10;
const CAMERA: CameraKey[] = [
  {t: 0, lon: 42.0, lat: 32.4, span: 25.5},
  {t: 4.9, lon: 42.8, lat: 32.2, span: 23},
  {t: 6.0, lon: 55.0, lat: 26.0, span: 19},
  {t: 10, lon: 55.3, lat: 26.1, span: 17.5},
];
const ORIGIN: LonLat = [34.95, 31.85];
const TARGETS: LonLat[] = [
  [47.06, 34.31],
  [49.69, 34.09],
  [51.39, 35.69],
  [51.92, 33.51],
  [51.67, 32.65],
  [52.53, 29.59],
];
const FAN_AT = 1.9;
const FAN_STAGGER = 0.14;
const fanTimes = TARGETS.map((_, i) => {
  const launch = FAN_AT + i * FAN_STAGGER + ((i * 37) % 5) * 0.015;
  return {launch, impact: launch + 1.05 + ((i * 3) % 4) * 0.09};
});
const HORMUZ: LonLat = [56.45, 26.55];
const JETS: LonLat[] = [
  [50.4, 24.1],
  [52.2, 25.2],
  [53.8, 25.35],
  [54.9, 24.5],
  [55.3, 23.2],
];
const TANKER: LonLat[] = [
  [53.4, 26.55],
  [55.2, 26.62],
  [56.45, 26.62],
  [57.2, 25.95],
  [58.1, 25.1],
];
const FLOWS: {pts: LonLat[]; key?: boolean}[] = [
  {pts: [[56.4, 26.55], [57.6, 25.6], [59.2, 24.0], [62.5, 22.6], [67, 21.2], [73, 19.2]], key: true},
  {pts: [[56.4, 26.55], [57.6, 25.6], [59.4, 23.3], [59.6, 21.2], [57.2, 18.6], [52.5, 15.3], [46, 12.7], [43.4, 12.6]]},
  {pts: [[56.4, 26.55], [54.6, 26.5], [52.4, 26.9], [50.6, 28.1], [49.2, 29.3]]},
  {pts: [[57.6, 25.6], [60.5, 23.3], [64.5, 18.5], [70, 13.5]]},
  {pts: [[54.6, 26.5], [52.2, 25.4], [50.9, 25.2]]},
];

// ---------------------------------------------------------------- map treatments
export const Slab: React.FC<{cam: Cam; t: number; iso: string; at: number; depth?: number; until?: number}> = ({cam, t, iso, at, depth = 11, until}) => {
  const c = getCountry(iso);
  if (!c || t < at) return null;
  const path = projFor(cam);
  const d = path(c.feature);
  if (!d) return null;
  const rise = easeOutBack(prog(t, at, at + 0.6));
  const lift = depth * rise;
  const out = until ? 1 - easeOut(prog(t, until - 0.4, until)) : 1;
  if (out <= 0) return null;
  const a = easeOut(prog(t, at, at + 0.2)) * out;
  const [[bx0, by0], [bx1, by1]] = path.bounds(c.main);
  const bw = bx1 - bx0;
  const bh = by1 - by0;
  const [fw, fh] = bw / bh > 4 / 3 ? [bw, (bw * 3) / 4] : [(bh * 4) / 3, bh];
  const mx = (bx0 + bx1) / 2;
  const my = (by0 + by1) / 2;
  const wipe = easeInOut(prog(t, at + 0.08, at + 0.55));
  const sheenX = lerp(bx0 - 160, bx1 + 160, easeInOut(prog(t, at + 0.65, at + 1.45)));
  const steps = Math.max(1, Math.ceil(Math.max(0, lift)));
  const id = `slab-${iso}`;
  return (
    <g opacity={a}>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={d} />
        </clipPath>
        <clipPath id={`${id}-w`}>
          <rect x={bx0 - fw} y={by0 - fh} width={(bx1 - bx0 + 2 * fw) * wipe} height={fh * 3 + bh} />
        </clipPath>
        <linearGradient id={`${id}-s`} gradientUnits="userSpaceOnUse" x1={sheenX - 70} y1={by0} x2={sheenX + 70} y2={by1}>
          <stop offset="0%" stopColor="#fff" stopOpacity={0} />
          <stop offset="50%" stopColor="#fff" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.18} />
          <stop offset="55%" stopColor="#fff" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.22} />
        </linearGradient>
      </defs>
      {/* soft cast shadow, grows as the slab lifts */}
      <path d={d} transform={`translate(${lift * 0.8} ${lift * 1.9})`} fill="#000" opacity={0.6 * rise} filter="url(#lab-blur10)" />
      {/* extruded edge */}
      {Array.from({length: steps}, (_, k) => (
        <path key={k} d={d} transform={`translate(0 ${-k})`} fill={k === 0 ? '#000' : '#14171d'} />
      ))}
      <g transform={`translate(0 ${-lift})`}>
        <path d={d} fill="#E9EDF3" />
        <g clipPath={`url(#${id}-c)`}>
          <g clipPath={`url(#${id}-w)`}>
            <image href={staticFile(`flags/${iso.toLowerCase()}.svg`)} x={mx - fw / 2} y={my - fh / 2} width={fw} height={fh} preserveAspectRatio="none" />
          </g>
          <rect x={bx0 - 10} y={by0 - 10} width={bw + 20} height={bh + 20} fill={`url(#${id}-l)`} />
          <rect x={bx0 - 200} y={by0 - 10} width={bw + 400} height={bh + 20} fill={`url(#${id}-s)`} />
        </g>
        <path d={d} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" />
      </g>
    </g>
  );
};

export const Hostile: React.FC<{cam: Cam; t: number; iso: string; at: number}> = ({cam, t, iso, at}) => {
  const c = getCountry(iso);
  if (!c || t < at) return null;
  const d = projFor(cam)(c.feature);
  if (!d) return null;
  const a = easeOut(prog(t, at, at + 0.7));
  const beat = Math.exp(-Math.max(0, t - at - 0.15) * 2.2); // one strong pulse on the name
  const breathe = 0.85 + 0.15 * Math.sin((t - at) * 3.2);
  return (
    <g opacity={a}>
      <path d={d} fill="#A50F25" fillOpacity={0.42 + 0.16 * beat} />
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={10 + 14 * beat} opacity={0.45 * breathe} filter="url(#lab-blur6)" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#FF5468" strokeWidth={2.6} strokeLinejoin="round" />
    </g>
  );
};

// ---------------------------------------------------------------- missiles
export const Smoke: React.FC<{path: ReturnType<typeof measure>; s: number; fade: number}> = ({path, s, fade}) => (
  <g opacity={fade}>
    <path d={toD(path.between(0, path.L * s))} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={2} />
    {Array.from({length: 22}, (_, k) => {
      const sk = s - (k + 1) * 0.022;
      if (sk <= 0) return null;
      const p = path.at(path.L * sk);
      const age = k / 22;
      return <circle key={k} cx={p.x + Math.sin(k * 1.7) * age * 6} cy={p.y - age * 8} r={3 + age * 11} fill="#d9dde3" opacity={(1 - age) * 0.38} />;
    })}
  </g>
);

export const Impact: React.FC<{p: P; q: number; seed: number}> = ({p, q, seed}) => {
  if (q < 0) return null;
  const flash = 1 - prog(q, 0, 0.16);
  const fire = Math.min(prog(q, 0, 0.05), 1 - prog(q, 0.3, 1.05));
  const wave = prog(q, 0, 0.85);
  const ember = prog(q, 0.35, 0.7);
  const ringPh = ((q - 0.4) % 1.3) / 1.3;
  return (
    <g>
      {/* rising smoke plume */}
      {[0, 1, 2].map((k) => {
        const qq = q - 0.25 - k * 0.18;
        if (qq < 0) return null;
        const o = Math.min(prog(qq, 0, 0.4), 1 - prog(qq, 0.9, 2.2)) * 0.55;
        return <circle key={k} cx={p.x + (k - 1) * 9 + qq * 10} cy={p.y - 14 - qq * 34 - k * 10} r={16 + qq * 22} fill="#8a9098" opacity={o * 0.6} filter="url(#lab-blur6)" />;
      })}
      {/* ground shock ring (flattened = perspective) and air ring */}
      {wave < 1 ? (
        <>
          <ellipse cx={p.x} cy={p.y} rx={12 + 190 * easeOut(wave)} ry={(12 + 190 * easeOut(wave)) * 0.42} fill="none" stroke="#FFD9A0" strokeWidth={6 * (1 - wave)} opacity={0.9 * (1 - wave)} />
          <circle cx={p.x} cy={p.y} r={8 + 120 * easeOut(wave)} fill="none" stroke="#fff" strokeWidth={3 * (1 - wave)} opacity={0.6 * (1 - wave)} />
        </>
      ) : null}
      {/* fireball */}
      {fire > 0 ? <circle cx={p.x} cy={p.y - 6 * q} r={18 + 52 * easeOut(prog(q, 0, 0.4))} fill="url(#lab-fire)" opacity={fire} /> : null}
      {/* sparks */}
      {q < 0.8
        ? Array.from({length: 10}, (_, k) => {
            const ang = ((k * 36 + seed * 53) % 360) * (Math.PI / 180);
            const sp = 55 + ((k * 13 + seed * 7) % 40);
            const dd = sp * easeOut(prog(q, 0, 0.55));
            const x = p.x + Math.cos(ang) * dd;
            const y = p.y + Math.sin(ang) * dd * 0.7 - 30 * q + 90 * q * q;
            return <circle key={k} cx={x} cy={y} r={2.6 * (1 - q)} fill="#FFE28A" opacity={1 - prog(q, 0.3, 0.8)} />;
          })
        : null}
      {/* white flash */}
      {flash > 0 ? <circle cx={p.x} cy={p.y} r={20 + 70 * easeOut(prog(q, 0, 0.16))} fill="#fff" opacity={flash} /> : null}
      {/* lingering burning point */}
      {ember > 0 ? (
        <g opacity={ember}>
          {q > 0.4 ? <circle cx={p.x} cy={p.y} r={9 + 26 * ringPh} fill="none" stroke="#FF3B2E" strokeWidth={3} opacity={1 - ringPh} /> : null}
          <circle cx={p.x} cy={p.y} r={14} fill="#FF5A1F" opacity={0.35 + 0.15 * Math.sin(q * 9)} filter="url(#lab-blur6)" />
          <circle cx={p.x} cy={p.y} r={7} fill="#FF3B2E" stroke="#fff" strokeWidth={2} />
        </g>
      ) : null}
    </g>
  );
};

const MissileFan: React.FC<{cam: Cam; t: number}> = ({cam, t}) => {
  if (t < FAN_AT - 0.3) return null;
  const from = project(cam, ORIGIN);
  return (
    <g>
      {TARGETS.map((target, i) => {
        const {launch, impact} = fanTimes[i];
        const raw = greatCircle(ORIGIN, target, 40).map((ll) => project(cam, ll));
        const dist = Math.hypot(raw[40].x - raw[0].x, raw[40].y - raw[0].y);
        const lift = Math.min(250, dist * (0.3 + ((i * 7) % 5) * 0.035));
        const pts = raw.map((p, k) => ({x: p.x, y: p.y - lift * Math.sin((Math.PI * k) / 40)}));
        const path = measure(pts);
        const fp = prog(t, launch, impact);
        const s = Math.pow(fp, 1.55); // accelerating
        const head = path.at(path.L * s);
        const trailFade = 1 - prog(t, impact, impact + 1.6);
        const puffQ = t - launch;
        return (
          <g key={i}>
            {puffQ > 0 && puffQ < 0.9
              ? [0, 1, 2].map((k) => <circle key={k} cx={from.x + (k - 1) * 8} cy={from.y - k * 4} r={6 + 30 * easeOut(prog(puffQ, 0, 0.9))} fill="#c9cdd3" opacity={0.45 * (1 - puffQ / 0.9)} />)
              : null}
            {fp > 0 && trailFade > 0 ? <Smoke path={path} s={s} fade={trailFade} /> : null}
            {fp > 0 && fp < 1 ? (
              <g transform={`translate(${head.x} ${head.y}) rotate(${(head.ang * 180) / Math.PI})`}>
                <circle r={20} fill="#FFB547" opacity={0.55} filter="url(#lab-blur6)" />
                <ellipse cx={-14} rx={12 + 4 * Math.sin(t * 80 + i)} ry={3.2} fill="#FFD27A" />
                <ellipse rx={11} ry={3.4} fill="#fff" stroke="#1a1a1a" strokeWidth={1} />
              </g>
            ) : null}
            <Impact p={pts[pts.length - 1]} q={t - impact} seed={i + 1} />
          </g>
        );
      })}
      {/* launch point */}
      <circle cx={from.x} cy={from.y} r={8} fill="#FF3B4E" stroke="#fff" strokeWidth={3} opacity={easeOut(prog(t, FAN_AT - 0.3, FAN_AT))} />
    </g>
  );
};

const shake = (t: number) => {
  let x = 0;
  let y = 0;
  for (const {impact} of fanTimes) {
    const q = t - impact;
    if (q < 0 || q > 0.5) continue;
    const amp = 7 * Math.exp(-q * 9);
    x += amp * Math.sin(q * 60);
    y += amp * Math.cos(q * 51);
  }
  return {x, y};
};

// ---------------------------------------------------------------- aircraft & ships
export const JetGlyph: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse cx={-35} rx={6 + 2 * Math.sin(t * 90)} ry={2.4} fill="#FFB547" opacity={0.95} />
    <path
      d="M33 0 L20 -3.2 L6 -4 L-5 -23 L-11 -23 L-8 -4 L-21 -4 L-27 -13 L-31 -13 L-29 -3 L-33 -2.4 L-33 2.4 L-29 3 L-31 13 L-27 13 L-21 4 L-8 4 L-11 23 L-5 23 L6 4 L20 3.2 Z"
      fill="#eef1f5"
      stroke="#0f1115"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
    <path d="M-8 -4 L-5 -23 L-2 -23 L2 -4 Z M-8 4 L-5 23 L-2 23 L2 4 Z" fill="#c7cdd6" />
    <ellipse cx={15} rx={6} ry={2.2} fill="#33475e" />
  </g>
);

const JetPair: React.FC<{cam: Cam; t: number; at: number; dur: number; until: number}> = ({cam, t, at, dur, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const path = measure(route(cam, JETS));
  return (
    <g opacity={a}>
      {[0, 1].map((j) => {
        const p = prog(t, at + j * 0.2, at + j * 0.2 + dur);
        if (p <= 0) return null;
        const s = lerp(p, easeInOut(p), 0.35);
        const h = path.at(path.L * s);
        const ahead = path.at(path.L * Math.min(1, s + 0.025));
        let dAng = ahead.ang - h.ang;
        if (dAng > Math.PI) dAng -= 2 * Math.PI;
        if (dAng < -Math.PI) dAng += 2 * Math.PI;
        const bank = clamp(dAng * 7, -1, 1);
        const off = j * 36;
        const ox = -Math.sin(h.ang) * off;
        const oy = Math.cos(h.ang) * off;
        const x = h.x + ox;
        const y = h.y + oy;
        const deg = (h.ang * 180) / Math.PI;
        // contrail: fading tail behind the jet
        const tail = path.between(path.L * Math.max(0, s - 0.2), path.L * s).map((q) => ({x: q.x + ox, y: q.y + oy}));
        const segs = 10;
        return (
          <g key={j}>
            {Array.from({length: segs}, (_, k) => {
              const i0 = Math.floor((k / segs) * (tail.length - 1));
              const i1 = Math.floor(((k + 1) / segs) * (tail.length - 1));
              const seg = tail.slice(i0, i1 + 1);
              return seg.length > 1 ? <path key={k} d={toD(seg)} fill="none" stroke="#fff" strokeWidth={1.5 + 2 * (k / segs)} strokeOpacity={0.55 * (k / segs)} strokeLinecap="round" /> : null;
            })}
            {/* shadow on the ground: offset = altitude */}
            <g transform={`translate(${x + 16} ${y + 30}) rotate(${deg}) scale(0.9 ${0.9 * (1 - 0.35 * Math.abs(bank))})`} opacity={0.4} filter="url(#lab-blur3)">
              <path d="M33 0 L6 -4 L-5 -23 L-11 -23 L-8 -4 L-21 -4 L-27 -13 L-31 -13 L-29 0 L-31 13 L-27 13 L-21 4 L-8 4 L-11 23 L-5 23 L6 4 Z" fill="#000" />
            </g>
            <g transform={`translate(${x} ${y}) rotate(${deg}) scale(1.15 ${1.15 * (1 - 0.38 * Math.abs(bank))})`} style={{filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.5))'}}>
              <JetGlyph t={t} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

const Tanker: React.FC<{cam: Cam; t: number; at: number; dur: number; until: number}> = ({cam, t, at, dur, until}) => {
  const a = life(t, at, until, 0.4, 0.4);
  if (a <= 0) return null;
  const path = measure(route(cam, TANKER));
  const s = lerp(prog(t, at, at + dur), easeInOut(prog(t, at, at + dur)), 0.3);
  const h = path.at(path.L * s);
  const deg = (h.ang * 180) / Math.PI + Math.sin(t * 2.2) * 1.2;
  const foam = path.between(path.L * Math.max(0, s - 0.32), path.L * s);
  const wl = 95 + 10 * Math.sin(t * 3);
  return (
    <g opacity={a}>
      <path d={toD(foam)} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={9} strokeLinecap="round" filter="url(#lab-blur3)" />
      <g transform={`translate(${h.x} ${h.y}) rotate(${deg})`}>
        <defs>
          <linearGradient id="lab-wake" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={`M-30 -7 L${-30 - wl} -34 M-30 7 L${-30 - wl} 34`} stroke="url(#lab-wake)" strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d={`M-30 -4 L${-30 - wl * 0.6} -14 M-30 4 L${-30 - wl * 0.6} 14`} stroke="url(#lab-wake)" strokeWidth={2} fill="none" opacity={0.7} />
        <g transform="scale(1.6)" style={{filter: 'drop-shadow(3px 5px 3px rgba(0,0,0,.55))'}}>
          <path d="M36 0 C36 -5 30 -8.5 22 -8.5 L-28 -8.5 L-32 -6 L-32 6 L-28 8.5 L22 8.5 C30 8.5 36 5 36 0 Z" fill="#b3262e" stroke="#fff" strokeWidth={1.4} />
          <path d="M33 0 C33 -4 28 -6.5 21 -6.5 L-21 -6.5 L-21 6.5 L21 6.5 C28 6.5 33 4 33 0 Z" fill="#5c6a76" />
          <path d="M-14 0 L26 0" stroke="#c9d2db" strokeWidth={1.4} />
          {[-10, -1, 8, 17].map((x) => (
            <circle key={x} cx={x} cy={0} r={2.6} fill="#c9d2db" />
          ))}
          <rect x={-29} y={-6.5} width={8} height={13} rx={1} fill="#f2f4f7" />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- flow network
const FlowNet: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {FLOWS.map((f, i) => {
        const path = measure(route(cam, f.pts));
        const draw = easeInOut(prog(t, at + i * 0.12, at + i * 0.12 + 0.9));
        const Ld = path.L * draw;
        const line = toD(path.between(0, Ld));
        const gap = f.key ? 64 : 90;
        const n = Math.ceil(path.L / gap);
        const speed = f.key ? 150 : 95;
        return (
          <g key={i}>
            {f.key ? <path d={line} fill="none" stroke="#FF8A3D" strokeWidth={10} opacity={0.35} filter="url(#lab-blur6)" /> : null}
            <path d={line} fill="none" stroke={f.key ? '#FF9A4D' : '#fff'} strokeOpacity={f.key ? 0.95 : 0.32} strokeWidth={f.key ? 3.5 : 1.8} strokeLinecap="round" />
            {Array.from({length: n}, (_, k) => {
              const d = (((t - at) * speed + k * gap + i * 23) % (n * gap)) as number;
              if (d > Ld) return null;
              const p = path.at(d);
              return f.key ? (
                <g key={k}>
                  <circle cx={p.x} cy={p.y} r={9} fill="#FF8A3D" opacity={0.5} filter="url(#lab-blur3)" />
                  <circle cx={p.x} cy={p.y} r={4.5} fill="#FFE2C2" />
                </g>
              ) : (
                <circle key={k} cx={p.x} cy={p.y} r={3.2} fill="#fff" opacity={0.85} />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- labels (HTML)
export const FlagPlaque: React.FC<{cam: Cam; t: number; iso: string; name: string; pos: LonLat; at: number; until?: number}> = ({cam, t, iso, name, pos, at, until = END + 1}) => {
  const s = easeOutBack(prog(t, at, at + 0.35));
  const a = life(t, at, until, 0.15, 0.3);
  if (a <= 0) return null;
  const p = project(cam, pos);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a, transform: `translate(-2px, -100%) scale(${s})`, transformOrigin: '0 100%'}}>
      <div style={{display: 'flex', alignItems: 'flex-start'}}>
        <div style={{width: 3, height: 74, background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,.6)'}} />
        <div>
          <img src={staticFile(`flags/${iso.toLowerCase()}.svg`)} style={{width: 58, height: 39, objectFit: 'cover', display: 'block', border: '2px solid #fff', boxShadow: '0 4px 10px rgba(0,0,0,.55)'}} />
          <div style={{marginTop: 4, fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 1.8, background: '#0b0e14', color: '#fff', padding: '3px 6px 2px', display: 'inline-block'}}>{name}</div>
        </div>
      </div>
    </div>
  );
};

export const Pin: React.FC<{cam: Cam; t: number; pos: LonLat; title: string; sub: string; at: number; until: number}> = ({cam, t, pos, title, sub, at, until}) => {
  const a = life(t, at, until, 0.15, 0.3);
  if (a <= 0) return null;
  const drop = easeOutBack(prog(t, at, at + 0.4));
  const tag = easeOut(prog(t, at + 0.2, at + 0.5));
  const sub2 = easeOut(prog(t, at + 0.35, at + 0.65));
  const p = project(cam, pos);
  const ring = ((t - at) % 1.4) / 1.4;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a}}>
      <div style={{position: 'absolute', left: -30 * (0.4 + ring), top: -30 * (0.4 + ring) * 0.5, width: 60 * (0.4 + ring), height: 30 * (0.4 + ring), borderRadius: '50%', border: '3px solid #FF3B4E', opacity: 1 - ring}} />
      <svg width={34} height={46} viewBox="0 0 34 46" style={{position: 'absolute', left: -17, top: -46 - 24 * (1 - drop), filter: 'drop-shadow(0 4px 4px rgba(0,0,0,.6))'}}>
        <path d="M17 45 C17 45 2 27 2 16 A15 15 0 0 1 32 16 C32 27 17 45 17 45 Z" fill="#E8203A" stroke="#fff" strokeWidth={2.5} />
        <circle cx={17} cy={16} r={5.5} fill="#fff" />
      </svg>
      <div style={{position: 'absolute', left: 24, top: -50, transformOrigin: '0 50%', transform: `scaleX(${tag})`}}>
        <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 19, letterSpacing: 2.2, background: '#0b0e14', color: '#fff', padding: '6px 10px 5px', whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,0,0,.5)'}}>{title}</div>
        <div style={{opacity: sub2, transform: `translateY(${(1 - sub2) * -6}px)`, fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 1.8, background: '#fff', color: '#0b0e14', padding: '3px 8px 2px', display: 'inline-block', whiteSpace: 'nowrap'}}>{sub}</div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- scene
export const ActionTest: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t, CAMERA);
  const sh = shake(t);
  // 2.5D: the map tilts back during the big action beats
  const tilt = 9 * easeInOut(prog(t, 2.4, 3.4)) * (1 - easeInOut(prog(t, 4.8, 5.8))) + 7 * easeInOut(prog(t, 6.1, 7.1)) * (1 - easeInOut(prog(t, 9.2, 10)));
  const flash = fanTimes.reduce((m, {impact}) => Math.max(m, 0.1 * (1 - prog(t, impact, impact + 0.12)) * (t >= impact ? 1 : 0)), 0);
  const iran = getCountry('IR')!;
  const glowP = project(cam, iran.centroid);
  const fadeAll = 1 - easeOut(prog(t, 9.6, 10));

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${sh.x}px, ${sh.y}px) perspective(1700px) rotateX(${tilt}deg) scale(${1 + tilt * 0.012})`,
          transformOrigin: `50% ${FOCUS.y}px`,
        }}
      >
        {/* calmer, darker base map so the graphics own the frame */}
        <AbsoluteFill style={{filter: 'saturate(0.72) brightness(0.74) contrast(1.08)'}}>
          <Earth cam={cam} t={t} />
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: 0.5 * easeOut(prog(t, 1.0, 1.7)),
            background: `radial-gradient(circle at ${glowP.x}px ${glowP.y}px, rgba(200,16,40,0.8) 0px, rgba(200,16,40,0.3) 380px, rgba(200,16,40,0) 820px)`,
            mixBlendMode: 'screen',
          }}
        />
        <AbsoluteFill style={{opacity: fadeAll}}>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <defs>
              <filter id="lab-blur3" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={3} />
              </filter>
              <filter id="lab-blur6" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={6} />
              </filter>
              <filter id="lab-blur10" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={10} />
              </filter>
              <radialGradient id="lab-fire">
                <stop offset="0%" stopColor="#FFF7CC" />
                <stop offset="30%" stopColor="#FFC23D" />
                <stop offset="65%" stopColor="#F0441E" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#8B0A14" stopOpacity={0} />
              </radialGradient>
            </defs>
            <Hostile cam={cam} t={t} iso="IR" at={1.0} />
            <Slab cam={cam} t={t} iso="IL" at={0.35} />
            <FlowNet cam={cam} t={t} at={6.4} until={END} />
            <Tanker cam={cam} t={t} at={5.9} dur={4.1} until={END} />
            <MissileFan cam={cam} t={t} />
            <JetPair cam={cam} t={t} at={5.7} dur={2.9} until={END} />
          </svg>
          <FlagPlaque cam={cam} t={t} iso="IL" name="ISRAEL" pos={[33.6, 33.6]} at={0.75} until={5.6} />
          <FlagPlaque cam={cam} t={t} iso="IR" name="IRAN" pos={[49.8, 36.4]} at={1.25} />
          <Pin cam={cam} t={t} pos={HORMUZ} title="STRAIT OF HORMUZ" sub="OIL SHIPPING LANE" at={6.25} until={END} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* white kick on impacts */}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {/* top/bottom vignettes */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.92) 0px, rgba(0,0,0,.55) 230px, rgba(0,0,0,0) 470px, rgba(0,0,0,0) 1150px, rgba(0,0,0,.65) 1920px)'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(0,0,0,.55)'}} />
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'stretch'}}>
          <div style={{width: 7, background: '#FF3B4E'}} />
          <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 22, letterSpacing: 3, background: 'rgba(11,14,20,.85)', color: '#fff', padding: '8px 14px 7px'}}>TEST ANIMAȚII · ILUSTRATIV</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ACTION_TEST_SECONDS = END;
