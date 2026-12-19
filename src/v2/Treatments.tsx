/**
 * DeSanta v2 map treatments, measured frame by frame from the reference edits (refs-v2/).
 * Decision rules live in the v2 skill (desanta-news-video-v2/references/map-rules.md):
 *   FlagSticker  = the country the story is ABOUT / the one acting (protagonist, speaker, victim that is the subject)
 *   AdversaryFill = the aggressor / rival bloc (Russia, Iran, China…), stays on while it is relevant
 *   BlocFill      = alliance or group members (NATO, EU, "across Europe"), or a neutral country being pressured
 *   OutlineThreat = a small target under threat (red outline only)
 *   FlagPole      = name marker for any country named in the voice (also on top of a red fill)
 * Self-contained on purpose: nothing in the approved episodes uses this file.
 */
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {geoArea, geoBounds, geoCentroid, geoDistance, geoOrthographic, geoPath} from 'd3-geo';
import {FONT} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {FOCUS, getCountry, greatCircle, project, radius, type Cam, type Country} from '../lib/geo';
import type {LonLat} from '../lib/types';

export type P = {x: number; y: number};
const FR = 1 / 30;

/**
 * Flags as data URLs, loaded behind delayRender: an SVG <image href> is not awaited by Remotion, so under
 * render load a flag could come out blank (seen in the first V2Demo render).
 */
const flagCache = new Map<string, string>();
export const useFlag = (file: string) => {
  const [url, setUrl] = useState(() => flagCache.get(file) ?? '');
  const [handle] = useState(() => (flagCache.has(file) ? null : delayRender(`flag ${file}`, {timeoutInMilliseconds: 120000})));
  useEffect(() => {
    if (!handle) return;
    let alive = true;
    fetch(staticFile(file))
      .then((r) => r.text())
      .then((raw) => {
        // The flag files have only a viewBox: without width/height the browser sizes them 300×150 and
        // letterboxes the 4:3 flag inside, which left white bands at the country's edges. Give the root an
        // explicit size + "slice" so the flag always fills the box it is drawn into.
        const vb = /viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/.exec(raw);
        const svg = /<svg[^>]*\swidth=/.test(raw) ? raw : raw.replace('<svg ', `<svg width="${vb?.[1] ?? 640}" height="${vb?.[2] ?? 480}" preserveAspectRatio="xMidYMid slice" `);
        const u = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
        flagCache.set(file, u);
        if (alive) setUrl(u);
      })
      .catch(() => undefined)
      .finally(() => continueRender(handle));
    return () => {
      alive = false;
    };
  }, [file, handle]);
  return url;
};
const flagFile = (iso: string, flag?: string) => flag ?? `flags/${iso.toLowerCase()}.svg`;

export const pathFor = (cam: Cam) =>
  geoPath(geoOrthographic().rotate([-cam.lon, -cam.lat]).scale(radius(cam.span)).translate([FOCUS.x, FOCUS.y]).clipAngle(90).precision(0.2));

/** 0→1 over `fi`, 1→0 over `fo` before `until`. Reference fades are ~8 frames (0.27 s). */
export const life = (t: number, at: number, until = Infinity, fi = 8 * FR, fo = 8 * FR) =>
  t < at || t > until ? 0 : Math.min(easeOut(prog(t, at, at + fi)), 1 - easeOut(prog(t, until - fo, until)));

/** Shared SVG defs: put once inside the map <svg>. */
export const V2Defs: React.FC = () => (
  <defs>
    <filter id="v2-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={5} />
    </filter>
    <filter id="v2-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={7} />
    </filter>
    <filter id="v2-soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={3} />
    </filter>
    <pattern id="v2-scan" width="10" height="7" patternUnits="userSpaceOnUse">
      <rect width="10" height="2.2" fill="#FF2E45" opacity="0.55" />
    </pattern>
    <radialGradient id="v2-fire">
      <stop offset="0%" stopColor="#FFF7CC" />
      <stop offset="30%" stopColor="#FFC23D" />
      <stop offset="65%" stopColor="#F0441E" stopOpacity={0.9} />
      <stop offset="100%" stopColor="#8B0A14" stopOpacity={0} />
    </radialGradient>
  </defs>
);

// ================================================================ country treatments
/**
 * The country's polygons near its main landmass (drops far territories such as French Guiana or Hawaii,
 * keeps Northern Ireland, Shetland, Corsica…), so one flag can be stretched over all of them.
 */
const nearCache = new Map<string, any>();
/** extra reach (deg) for countries whose big islands sit far from the main one (Hokkaido is ~8° from Honshu) */
const REACH_EXTRA: Record<string, number> = {JP: 5};
const nearGeometry = (iso: string, c: Country) => {
  if (nearCache.has(iso)) return nearCache.get(iso);
  const geom = c.feature.geometry ?? c.feature;
  let out = c.feature;
  if (geom.type === 'MultiPolygon') {
    const [[w, s], [e, n]] = geoBounds(c.main);
    const reach = Math.max(e - w, n - s) * 0.5 + 1.5 + (REACH_EXTRA[iso] ?? 0); // contiguous US keeps its own canton: Alaska/Hawaii fall outside
    const mc = geoCentroid(c.main);
    const mainArea = geoArea(c.main);
    // keep real parts (Northern Ireland, Corsica, Sicily) — drop specks (Shetland, Isle of Wight) that stretch the flag box
    const keep = geom.coordinates.filter((poly: any) => {
      const p = {type: 'Polygon', coordinates: poly} as any;
      return geoDistance(geoCentroid(p), mc) * (180 / Math.PI) < reach && geoArea(p) >= mainArea * 0.015;
    });
    out = {type: 'Feature', properties: {}, geometry: {type: 'MultiPolygon', coordinates: keep}};
  }
  nearCache.set(iso, out);
  return out;
};

/**
 * Flag clipped to the country, thin white outline, dark drop shadow: a "lifted sticker".
 * In the references it fades in over ~8 frames while the camera lands, and rises a few px.
 */
export const FlagSticker: React.FC<{cam: Cam; t: number; iso: string; at: number; until?: number; flag?: string}> = ({cam, t, iso, at, until, flag}) => {
  const src = useFlag(flagFile(iso, flag));
  const a = life(t, at, until);
  if (a <= 0) return null;
  const c = getCountry(iso);
  if (!c) return null;
  const path = pathFor(cam);
  const g = nearGeometry(iso, c);
  const d = path(g);
  if (!d) return null;
  // flag covers EVERY drawn part of the country (Northern Ireland, islands), not only the main landmass
  const [[x0, y0], [x1, y1]] = path.bounds(g);
  const lift = 6 * easeOutBack(prog(t, at, at + 0.4));
  const id = `v2f-${iso}`;
  const pad = 6;
  return (
    <g opacity={a}>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} transform={`translate(${lift * 0.5} ${lift * 1.4})`} fill="#000" opacity={0.7} filter="url(#v2-shadow)" />
      <path d={d} transform={`translate(${lift * 0.25} ${lift * 0.7})`} fill="#06080c" opacity={0.85} />
      <g transform={`translate(0 ${-lift * 0.35})`}>
        <g clipPath={`url(#${id})`}>
          <image
            href={src}
            x={x0 - pad}
            y={y0 - pad}
            width={x1 - x0 + 2 * pad}
            height={y1 - y0 + 2 * pad}
            preserveAspectRatio="none" /* stretched over the whole country like the references: the whole flag stays readable (a tall UK still shows the full Union Jack) */
          />
        </g>
        <path d={d} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** Aggressor / rival: red translucent fill, bright red border, soft red glow. `hit` adds the red scanline + one pulse (a country being struck/hacked). */
export const AdversaryFill: React.FC<{cam: Cam; t: number; iso: string; at: number; until?: number; hit?: boolean}> = ({cam, t, iso, at, until, hit}) => {
  const a = life(t, at, until, 10 * FR);
  if (a <= 0) return null;
  const c = getCountry(iso);
  const d = c ? pathFor(cam)(c.feature) : null;
  if (!d) return null;
  const beat = Math.exp(-Math.max(0, t - at) * 2.4);
  return (
    <g opacity={a}>
      <path d={d} fill="#B3101F" fillOpacity={0.36 + 0.14 * beat} />
      {hit ? <path d={d} fill="url(#v2-scan)" opacity={0.6} /> : null}
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={9 + 12 * beat} opacity={0.32} filter="url(#v2-glow)" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#FF4558" strokeWidth={2.4} strokeLinejoin="round" />
    </g>
  );
};

/** Alliance / bloc members: light blue-white translucent fill + white outline, staggered west→east. */
export const BlocFill: React.FC<{cam: Cam; t: number; isos: string[]; at: number; until?: number; stagger?: number}> = ({cam, t, isos, at, until, stagger = 0.035}) => {
  const path = pathFor(cam);
  return (
    <g>
      {isos.map((iso, i) => {
        const a = life(t, at + i * stagger, until);
        if (a <= 0) return null;
        const c = getCountry(iso);
        const d = c ? path(c.feature) : null;
        if (!d) return null;
        return (
          <g key={iso} opacity={a}>
            <path d={d} fill="#CFE3FF" fillOpacity={0.3} />
            <path d={d} fill="none" stroke="#fff" strokeWidth={1.8} strokeOpacity={0.95} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

/** Small target under threat: red outline (dashed while the threat is a warning), no fill. */
export const OutlineThreat: React.FC<{cam: Cam; t: number; iso: string; at: number; until?: number; dashed?: boolean}> = ({cam, t, iso, at, until, dashed}) => {
  const a = life(t, at, until);
  if (a <= 0) return null;
  const c = getCountry(iso);
  const d = c ? pathFor(cam)(c.feature) : null;
  if (!d) return null;
  return (
    <g opacity={a}>
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={8} opacity={0.35} filter="url(#v2-glow)" />
      <path d={d} fill="none" stroke="#FF4558" strokeWidth={2.6} strokeDasharray={dashed ? '7 6' : undefined} strokeDashoffset={-(t - at) * 30} />
    </g>
  );
};

// ================================================================ markers (HTML layer)
/**
 * Flag on a pole, the reference marker: 3:2 flag (68×45 at 1080 w) with a thin white border and shadow,
 * a thin white pole down its outer edge to the anchor point, and a black caps plate under the flag.
 * `side: 'right'` puts the pole on the right edge (use it when the anchor is in the right third of the frame).
 */
export const FlagPole: React.FC<{cam: Cam; t: number; iso: string; name: string; pos: LonLat; at: number; until?: number; side?: 'left' | 'right'; flag?: string}> = ({
  cam,
  t,
  iso,
  name,
  pos,
  at,
  until,
  side,
  flag,
}) => {
  const src = useFlag(flagFile(iso, flag));
  const a = life(t, at, until, 6 * FR, 6 * FR);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const s = side ?? (p.x > 760 ? 'right' : 'left');
  const grow = easeOutBack(prog(t, at, at + 0.3));
  const plate = easeOut(prog(t, at + 0.1, at + 0.32));
  const POLE = 96;
  const FW = 68;
  const FH = 45;
  const right = s === 'right';
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a}}>
      <div style={{position: 'absolute', left: right ? -3 : 0, top: -POLE * grow, width: 3, height: POLE * grow, background: '#fff', boxShadow: '0 2px 5px rgba(0,0,0,.6)'}} />
      <div style={{position: 'absolute', top: -POLE * grow, [right ? 'right' : 'left']: 0, transformOrigin: right ? '100% 100%' : '0 100%', transform: `scale(${grow})`}}>
        <img
          src={src}
          style={{width: FW, height: FH, objectFit: 'cover', display: 'block', border: '2px solid #fff', boxShadow: '0 4px 10px rgba(0,0,0,.55)', boxSizing: 'border-box'}}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          top: -POLE * grow + FH + 5,
          [right ? 'right' : 'left']: 5,
          opacity: plate,
          transformOrigin: right ? '100% 50%' : '0 50%',
          transform: `scaleX(${plate})`,
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 15,
          letterSpacing: 2,
          color: '#fff',
          background: '#07090d',
          padding: '4px 8px 3px',
          whiteSpace: 'nowrap',
          boxShadow: '0 3px 8px rgba(0,0,0,.5)',
        }}
      >
        {name}
      </div>
    </div>
  );
};

/** Round flag badge with a white rim and a name plate: for the great-power trio on a globe shot. */
export const RoundFlag: React.FC<{cam: Cam; t: number; iso: string; name: string; pos: LonLat; at: number; until?: number; size?: number}> = ({cam, t, iso, name, pos, at, until, size = 84}) => {
  const src = useFlag(flagFile(iso));
  const a = life(t, at, until);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.35));
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a, transform: `translate(-50%, -50%) scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{width: size, height: size, borderRadius: '50%', border: '4px solid #fff', overflow: 'hidden', boxShadow: '0 6px 16px rgba(0,0,0,.6)'}}>
        <img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{marginTop: 6, fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 2, color: '#fff', background: '#07090d', padding: '3px 8px 2px'}}>{name}</div>
    </div>
  );
};

/** Two-tier pin: red teardrop, black caps title plate, white sub-plate. */
export const Pin: React.FC<{cam: Cam; t: number; pos: LonLat; title: string; sub?: string; at: number; until?: number; left?: boolean}> = ({cam, t, pos, title, sub, at, until, left}) => {
  const a = life(t, at, until, 5 * FR);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const drop = easeOutBack(prog(t, at, at + 0.35));
  const tag = easeOut(prog(t, at + 0.12, at + 0.4));
  const ring = (((t - at) % 1.4) + 1.4) % 1.4 / 1.4;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a}}>
      <div style={{position: 'absolute', left: -26 * (0.4 + ring), top: -13 * (0.4 + ring), width: 52 * (0.4 + ring), height: 26 * (0.4 + ring), borderRadius: '50%', border: '3px solid #FF3B4E', opacity: 1 - ring}} />
      <svg width={30} height={40} viewBox="0 0 34 46" style={{position: 'absolute', left: -15, top: -40 - 20 * (1 - drop), filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))'}}>
        <path d="M17 45 C17 45 2 27 2 16 A15 15 0 0 1 32 16 C32 27 17 45 17 45 Z" fill="#E8203A" stroke="#fff" strokeWidth={2.5} />
        <circle cx={17} cy={16} r={5.5} fill="#fff" />
      </svg>
      <div style={{position: 'absolute', top: -46, [left ? 'right' : 'left']: 20, transformOrigin: left ? '100% 50%' : '0 50%', transform: `scaleX(${tag})`, display: 'flex', flexDirection: 'column', alignItems: left ? 'flex-end' : 'flex-start'}}>
        <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: '#07090d', color: '#fff', padding: '5px 9px 4px', whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(0,0,0,.5)'}}>{title}</div>
        {sub ? <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 13, letterSpacing: 1.6, background: '#fff', color: '#07090d', padding: '3px 7px 2px', whiteSpace: 'nowrap'}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Red alert plate ("JAPAN'S AIRSPACE VIOLATED"): screen-anchored or map-anchored. */
export const AlertPlate: React.FC<{t: number; at: number; until?: number; text: string; sub?: string; x: number; y: number}> = ({t, at, until, text, sub, x, y}) => {
  const a = life(t, at, until, 5 * FR);
  if (a <= 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.3));
  const blink = t - at < 0.6 ? (Math.floor((t - at) * 10) % 2 ? 0.75 : 1) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a * blink, transform: `translate(-50%, -50%) scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, background: '#D7142B', padding: '8px 16px 7px', boxShadow: '0 6px 18px rgba(0,0,0,.55), 0 0 24px rgba(255,40,60,.45)', border: '2px solid #fff'}}>
        <svg width={24} height={22} viewBox="0 0 24 22">
          <path d="M12 1 L23 21 L1 21 Z" fill="#fff" />
          <rect x={11} y={7} width={2.4} height={7.5} fill="#D7142B" />
          <rect x={11} y={16.3} width={2.4} height={2.4} fill="#D7142B" />
        </svg>
        <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 25, letterSpacing: 1.2, color: '#fff', whiteSpace: 'nowrap'}}>{text}</span>
      </div>
      {sub ? <div style={{marginTop: 4, fontFamily: FONT.mono, fontWeight: 700, fontSize: 14, letterSpacing: 1.8, background: '#07090d', color: '#fff', padding: '3px 8px 2px', whiteSpace: 'nowrap'}}>{sub}</div> : null}
    </div>
  );
};

/**
 * Number on the MAP (the media card always keeps real footage — user rule 15 Dec 2026):
 * big red number counting up so it lands on the spoken number, black caps label plate under it.
 */
export const CounterPlate: React.FC<{t: number; at: number; until?: number; x: number; y: number; value: number; prefix?: string; suffix?: string; label: string; sub?: string; count?: number}> = ({
  t,
  at,
  until,
  x,
  y,
  value,
  prefix = '',
  suffix = '',
  label,
  sub,
  count = 0.8,
}) => {
  const a = life(t, at, until, 5 * FR);
  if (a <= 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.3));
  const n = Math.round(value * easeOut(prog(t, at, at + count)));
  const bump = t > at + count ? 1 + 0.1 * Math.exp(-(t - at - count) * 8) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `translate(-50%, -50%) scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontStyle: 'italic', fontSize: 96, lineHeight: 1, color: '#FF3B4E', letterSpacing: -2, transform: `scale(${bump})`, textShadow: '0 4px 18px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.7)'}}>
        {prefix}
        {n.toLocaleString('en-US')}
        {suffix}
      </div>
      <div style={{marginTop: 6, fontFamily: FONT.mono, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: '#fff', background: '#07090d', padding: '5px 10px 4px', whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(0,0,0,.5)'}}>{label}</div>
      {sub ? <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 14, letterSpacing: 1.6, color: '#07090d', background: '#fff', padding: '3px 8px 2px', whiteSpace: 'nowrap'}}>{sub}</div> : null}
    </div>
  );
};

// ================================================================ motion graphics (SVG layer)
/** Red travel line that streaks from the old location to the new one while the camera flies (~1 s). */
export const TravelStreak: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; dur?: number}> = ({cam, t, from, to, at, dur = 1.0}) => {
  if (t < at || t > at + dur + 0.35) return null;
  const s = easeInOut(prog(t, at, at + dur));
  const tail = easeInOut(prog(t, at + 0.25, at + dur + 0.3));
  const pts = greatCircle(from, to, 48)
    .map((ll) => project(cam, ll))
    .filter((p) => p.z >= 0);
  if (pts.length < 2) return null;
  const i0 = Math.floor(tail * (pts.length - 1));
  const i1 = Math.max(i0 + 1, Math.ceil(s * (pts.length - 1)));
  const seg = pts.slice(i0, i1 + 1);
  const d = seg.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
  const head = seg[seg.length - 1];
  const fade = 1 - prog(t, at + dur, at + dur + 0.35);
  return (
    <g opacity={fade}>
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={12} opacity={0.35} filter="url(#v2-glow)" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#FF4558" strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={head.x} cy={head.y} r={7} fill="#fff" />
      <circle cx={head.x} cy={head.y} r={16} fill="#FF2E45" opacity={0.5} filter="url(#v2-soft)" />
    </g>
  );
};

/** Screen-space arc between two map points (bulges perpendicular to the chord). */
export const arcPts = (cam: Cam, a: LonLat, b: LonLat, bend = 0.22, n = 40): P[] => {
  const pa = project(cam, a);
  const pb = project(cam, b);
  const dx = pb.x - pa.x;
  const dy = pb.y - pa.y;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const sgn = ny > 0 ? -1 : 1; // always bulge upwards
  return Array.from({length: n + 1}, (_, i) => {
    const u = i / n;
    const h = Math.sin(Math.PI * u) * L * bend * sgn;
    return {x: pa.x + dx * u + nx * h, y: pa.y + dy * u + ny * h};
  });
};
const along = (pts: P[], s: number) => {
  const f = clamp(s) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const k = f - i;
  const a = pts[i];
  const b = pts[i + 1];
  return {x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), ang: Math.atan2(b.y - a.y, b.x - a.x)};
};
const toD = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');

/** Missile sprite with a smoke trail along an arc, then a hit (flash, ring, ember). */
export const Missile: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; dur?: number; until?: number; bend?: number}> = ({cam, t, from, to, at, dur = 1.1, until = Infinity, bend = 0.25}) => {
  if (t < at || t > until) return null;
  const pts = arcPts(cam, from, to, bend);
  const s = easeInOut(prog(t, at, at + dur));
  const h = along(pts, s);
  const q = t - (at + dur);
  const out = 1 - prog(t, until - 0.3, until);
  const trail = pts.slice(0, Math.max(2, Math.ceil(s * (pts.length - 1)) + 1));
  return (
    <g opacity={out}>
      <path d={toD(trail)} fill="none" stroke="#fff" strokeOpacity={0.2 * (1 - prog(q, 0, 1.2))} strokeWidth={2} />
      {Array.from({length: 16}, (_, k) => {
        const sk = s - (k + 1) * 0.03;
        if (sk <= 0) return null;
        const p = along(pts, sk);
        const age = k / 16;
        return <circle key={k} cx={p.x} cy={p.y - age * 6} r={2.5 + age * 9} fill="#dfe3e8" opacity={(1 - age) * 0.32 * (1 - prog(q, 0, 0.9))} />;
      })}
      {q < 0 ? (
        <g transform={`translate(${h.x} ${h.y}) rotate(${(h.ang * 180) / Math.PI})`} style={{filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))'}}>
          <circle cx={-17} cy={0} r={6 + 2 * Math.sin(t * 40)} fill="url(#v2-fire)" />
          <path d="M-14 -3.2 L8 -3.2 L15 0 L8 3.2 L-14 3.2 Z" fill="#eef1f4" stroke="#9aa3ad" strokeWidth={0.8} />
          <path d="M8 -3.2 L15 0 L8 3.2 Z" fill="#D7142B" />
          <path d="M-14 -3.2 L-18 -7 L-10 -3.2 M-14 3.2 L-18 7 L-10 3.2" fill="#cfd5db" />
        </g>
      ) : (
        <Hit p={pts[pts.length - 1]} q={q} />
      )}
    </g>
  );
};

export const Hit: React.FC<{p: P; q: number}> = ({p, q}) => {
  const flash = 1 - prog(q, 0, 0.15);
  const fire = Math.min(prog(q, 0, 0.05), 1 - prog(q, 0.25, 0.9));
  const wave = prog(q, 0, 0.7);
  const ring = (((q - 0.5) % 1.3) + 1.3) % 1.3 / 1.3;
  return (
    <g>
      {wave < 1 ? <circle cx={p.x} cy={p.y} r={8 + 70 * easeOut(wave)} fill="none" stroke="#FFD9A0" strokeWidth={4 * (1 - wave)} opacity={1 - wave} /> : null}
      {fire > 0 ? <circle cx={p.x} cy={p.y} r={12 + 28 * easeOut(prog(q, 0, 0.35))} fill="url(#v2-fire)" opacity={fire} /> : null}
      {flash > 0 ? <circle cx={p.x} cy={p.y} r={10 + 40 * easeOut(prog(q, 0, 0.15))} fill="#fff" opacity={flash} /> : null}
      {q > 0.35 ? (
        <g opacity={easeOut(prog(q, 0.35, 0.6))}>
          <circle cx={p.x} cy={p.y} r={8 + 20 * ring} fill="none" stroke="#FF3B2E" strokeWidth={2.5} opacity={1 - ring} />
          <circle cx={p.x} cy={p.y} r={10} fill="#FF5A1F" opacity={0.45} filter="url(#v2-soft)" />
          <circle cx={p.x} cy={p.y} r={5.5} fill="#FF3B2E" stroke="#fff" strokeWidth={1.6} />
        </g>
      ) : null}
    </g>
  );
};

/** Red dashed fan arcs (attack directions), drawn one after another. */
export const FanArcs: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat[]; at: number; until?: number; step?: number}> = ({cam, t, from, to, at, until = Infinity, step = 0.09}) => {
  const a = life(t, at, until, 0.15, 0.3);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {to.map((b, i) => {
        const pts = arcPts(cam, from, b, 0.18);
        const s = easeOut(prog(t, at + i * step, at + i * step + 0.55));
        if (s <= 0) return null;
        const seg = pts.slice(0, Math.max(2, Math.ceil(s * (pts.length - 1)) + 1));
        const end = seg[seg.length - 1];
        return (
          <g key={i}>
            <path d={toD(seg)} fill="none" stroke="#FF2E45" strokeWidth={8} opacity={0.25} filter="url(#v2-soft)" />
            <path d={toD(seg)} fill="none" stroke="#FF4558" strokeWidth={3} strokeDasharray="10 8" strokeDashoffset={-(t - at) * 60} strokeLinecap="round" />
            {s >= 1 ? <circle cx={end.x} cy={end.y} r={6} fill="#FF2E45" stroke="#fff" strokeWidth={1.6} /> : null}
          </g>
        );
      })}
    </g>
  );
};

// ================================================================ full-screen
/** Red edge vignette pulse on attack / threat words (~1–2 s in the references). */
export const EdgePulse: React.FC<{t: number; at: number; dur?: number; strength?: number}> = ({t, at, dur = 1.4, strength = 1}) => {
  if (t < at || t > at + dur) return null;
  const env = Math.min(easeOut(prog(t, at, at + 0.12)), 1 - easeInOut(prog(t, at + dur * 0.45, at + dur)));
  const beat = 0.75 + 0.25 * Math.sin((t - at) * 14);
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: env * beat * strength, boxShadow: 'inset 0 0 240px 70px rgba(215,18,40,.9)'}} />;
};

// ================================================================ cards
/** Card in/out exactly like the references: ~8–10 frames, blur + slight rise; out = blur + fade. */
export const cardStyle = (t: number, at: number, until: number): React.CSSProperties => {
  const i = easeOut(prog(t, at, at + 0.32));
  const o = easeOut(prog(t, until - 0.3, until));
  return {opacity: i * (1 - o), transform: `translateY(${26 * (1 - i)}px) scale(${lerp(0.985, 1, i) - 0.03 * o})`, filter: `blur(${12 * (1 - i) + 16 * o}px)`};
};

/** Stat card that replaces the media card: header strip + big red italic number that counts up, underline, caps label. */
export const StatCard: React.FC<{t: number; at: number; label: string; tag: string; value: number; prefix?: string; suffix?: string; caption: string; count?: number; style?: React.CSSProperties; /** fixed text instead of a counter (years, "3 ×") */ display?: string}> = ({
  t,
  at,
  label,
  tag,
  value,
  prefix = '',
  suffix = '',
  caption,
  count = 0.9,
  style,
  display,
}) => {
  const k = easeOut(prog(t, at, at + count));
  const n = Math.round(value * k);
  const bump = 1 + 0.08 * Math.exp(-Math.max(0, t - at - count) * 8) * (t > at + count ? 1 : 0);
  const line = easeInOut(prog(t, at + 0.1, at + count + 0.2));
  return (
    <div style={{width: 640, borderRadius: 14, overflow: 'hidden', boxShadow: '0 14px 40px rgba(0,0,0,.55)', background: '#0d1016', ...style}}>
      <div style={{height: 56, background: '#07090d', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{width: 11, height: 11, borderRadius: 6, background: '#FF3B4E'}} />
          <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 21, color: '#fff', letterSpacing: 1, textTransform: 'uppercase'}}>{label}</span>
        </div>
        <div style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: 16, letterSpacing: 2.2, color: '#9aa3b2'}}>{tag}</div>
      </div>
      <div style={{padding: '26px 30px 30px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontStyle: 'italic', fontSize: 150, lineHeight: 1, color: '#FF3B4E', letterSpacing: -3, transform: `scale(${bump})`, textShadow: '0 6px 24px rgba(255,40,60,.35)'}}>
          {display ?? `${prefix}${n.toLocaleString('en-US')}${suffix}`}
        </div>
        <div style={{height: 6, width: 420 * line, background: '#FF3B4E', marginTop: 10, borderRadius: 3}} />
        <div style={{marginTop: 18, fontFamily: FONT.mono, fontWeight: 700, fontSize: 22, letterSpacing: 2.4, color: '#fff', textAlign: 'center', lineHeight: 1.35, textTransform: 'uppercase'}}>{caption}</div>
      </div>
    </div>
  );
};

// ================================================================ v2 extras (new animations, added 15 Dec 2026)
/** Dashed curve between two points with end dots and a travelling dot: a call, a meeting, a deal, a delivery. */
export const DashedLink: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; until?: number; dur?: number; color?: string; bend?: number}> = ({cam, t, from, to, at, until, dur = 0.8, color = '#fff', bend = 0.25}) => {
  const a = life(t, at, until, 0.2, 0.3);
  if (a <= 0) return null;
  const pts = arcPts(cam, from, to, bend);
  const s = easeInOut(prog(t, at, at + dur));
  const seg = pts.slice(0, Math.max(2, Math.ceil(s * (pts.length - 1)) + 1));
  const h = along(pts, s);
  const loop = (((t - at) * 0.9) % 1 + 1) % 1;
  const m = along(pts, loop);
  return (
    <g opacity={a}>
      <path d={toD(seg)} fill="none" stroke={color} strokeWidth={9} opacity={0.18} filter="url(#v2-soft)" />
      <path d={toD(seg)} fill="none" stroke={color} strokeWidth={3} strokeDasharray="9 8" strokeDashoffset={-(t - at) * 40} strokeLinecap="round" />
      <circle cx={pts[0].x} cy={pts[0].y} r={7} fill={color} stroke="#07090d" strokeWidth={2} />
      {s >= 1 ? <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={7} fill={color} stroke="#07090d" strokeWidth={2} /> : <circle cx={h.x} cy={h.y} r={6} fill={color} />}
      {s >= 1 ? <circle cx={m.x} cy={m.y} r={4.5} fill="#fff" /> : null}
    </g>
  );
};

/** Big expanding shock rings + white flash for a very large blast (nuclear test, depot, port explosion). */
export const Shockwave: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; size?: number}> = ({cam, t, pos, at, size = 1}) => {
  const q = t - at;
  if (q < 0 || q > 2.4) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const rings = [0, 0.18, 0.36].map((d, i) => {
    const w = prog(q, d, d + 1.6);
    return w > 0 && w < 1 ? <ellipse key={i} cx={p.x} cy={p.y} rx={(20 + 300 * easeOut(w)) * size} ry={(20 + 300 * easeOut(w)) * 0.5 * size} fill="none" stroke={i ? '#FFD9A0' : '#fff'} strokeWidth={7 * (1 - w)} opacity={0.9 * (1 - w)} /> : null;
  });
  const flash = 1 - prog(q, 0, 0.22);
  return (
    <g>
      {flash > 0 ? <circle cx={p.x} cy={p.y} r={(30 + 150 * easeOut(prog(q, 0, 0.22))) * size} fill="#fff" opacity={flash} /> : null}
      <circle cx={p.x} cy={p.y - 10 * q} r={(24 + 60 * easeOut(prog(q, 0, 0.5))) * size} fill="url(#v2-fire)" opacity={Math.min(prog(q, 0, 0.06), 1 - prog(q, 0.5, 1.8))} />
      {rings}
    </g>
  );
};

/** Rotated stamp on the map: "SANCTIONED", "CEASEFIRE", "BLOCKED", "FIRED", "OFF". Slams in with a bounce. */
export const StampPlate: React.FC<{t: number; at: number; until?: number; x: number; y: number; text: string; color?: string; rot?: number}> = ({t, at, until, x, y, text, color = '#FF3B4E', rot = -8}) => {
  const a = life(t, at, until, 3 * FR, 6 * FR);
  if (a <= 0) return null;
  const q = prog(t, at, at + 0.22);
  const k = q < 1 ? 2.2 - 1.2 * easeOut(q) : 1 + 0.06 * Math.exp(-(t - at - 0.22) * 14);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${k})`, border: `6px solid ${color}`, borderRadius: 8, padding: '4px 18px 2px', fontFamily: FONT.sans, fontWeight: 800, fontSize: 58, letterSpacing: 4, color, background: 'rgba(7,9,13,.55)', textShadow: '0 3px 12px rgba(0,0,0,.7)', boxShadow: `0 0 24px ${color}66`}}>
      {text}
    </div>
  );
};

/** Pulsing red dots spreading over a map point: protests, riots, outbreaks, power cuts, fires. */
export const Spread: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until?: number; radius?: number; count?: number; color?: string}> = ({cam, t, pos, at, until, radius = 90, count = 16, color = '#FF4A2E'}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  return (
    <g opacity={a}>
      {Array.from({length: count}, (_, i) => {
        const ang = i * 2.399;
        const r = radius * Math.sqrt((i + 0.5) / count) * easeOut(prog(t, at + i * 0.04, at + i * 0.04 + 0.5));
        const x = p.x + Math.cos(ang) * r;
        const y = p.y + Math.sin(ang) * r * 0.7;
        const pulse = 0.6 + 0.4 * Math.sin(t * 6 + i);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={11} fill={color} opacity={0.3 * pulse} filter="url(#v2-soft)" />
            <circle cx={x} cy={y} r={4.5} fill={color} stroke="#fff" strokeWidth={1.4} />
          </g>
        );
      })}
    </g>
  );
};
/** Person on the map: rounded photo tile with white border on a pole, black name plate + small title line. Photos must be licensed (people-photos.md). */
export const MapPortrait: React.FC<{cam: Cam; t: number; pos: LonLat; src: string; name: string; role?: string; at: number; until?: number; side?: 'left' | 'right'; grey?: number; size?: number}> = ({cam, t, pos, src, name, role, at, until, side = 'left', grey = 0, size = 1}) => {
  const a = life(t, at, until, 6 * FR, 8 * FR);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.35));
  const POLE = 70;
  const right = side === 'right';
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a}}>
      <div style={{position: 'absolute', left: -3, top: -POLE * k, width: 3, height: POLE * k, background: '#fff', boxShadow: '0 2px 5px rgba(0,0,0,.6)'}} />
      <div style={{position: 'absolute', bottom: POLE * k - 2, [right ? 'right' : 'left']: -3, width: 190, transformOrigin: right ? '100% 100%' : '0 100%', transform: `scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: right ? 'flex-end' : 'flex-start'}}>
        <div style={{width: 118, height: 128, borderRadius: 14, border: '5px solid #fff', overflow: 'hidden', boxShadow: '0 8px 22px rgba(0,0,0,.6)', background: '#222', boxSizing: 'border-box'}}>
          <img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', filter: `grayscale(${grey})`}} />
        </div>
        <div style={{marginTop: 6, fontFamily: FONT.sans, fontWeight: 800, fontSize: 19, letterSpacing: 1, color: '#fff', background: '#07090d', padding: '4px 9px 3px', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{name}</div>
        {role ? <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 12, letterSpacing: 1.6, color: '#07090d', background: '#fff', padding: '2px 7px 1px', whiteSpace: 'nowrap'}}>{role}</div> : null}
      </div>
    </div>
  );
};