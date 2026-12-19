/**
 * LAB v2: ~32-second tour of action graphics, five map regions, a dozen animation types.
 * Not used by episodes until approved. Everything shown is ILLUSTRATIVE.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoCircle} from 'd3-geo';
import {Earth} from '../components/Globe';
import {FONT, useFonts} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {cameraAt, FOCUS, getCountry, greatCircle, H, project, W, type Cam} from '../lib/geo';
import type {CameraKey, LonLat} from '../lib/types';
import {FlagPlaque, Hostile, Impact, life, measure, Pin, projFor, route, Slab, toD, type P} from './ActionTest';

const END = 32;
export const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
export const arc = (cam: Cam, a: LonLat, b: LonLat, liftK: number, n = 36): P[] => {
  const raw = greatCircle(a, b, n).map((ll) => project(cam, ll));
  const dist = Math.hypot(raw[n].x - raw[0].x, raw[n].y - raw[0].y);
  const lift = Math.min(260, dist * liftK);
  return raw.map((p, k) => ({x: p.x, y: p.y - lift * Math.sin((Math.PI * k) / n)}));
};
const scaledAt = (p: P, s: number) => `translate(${p.x} ${p.y}) scale(${s}) translate(${-p.x} ${-p.y})`;

// ================================================================ camera
const CAMERA: CameraKey[] = [
  {t: 0, lon: 34.5, lat: 49.3, span: 17},
  {t: 7.3, lon: 34.0, lat: 49.0, span: 15.5},
  {t: 8.4, lon: 35.6, lat: 31.9, span: 10.5},
  {t: 14.2, lon: 35.5, lat: 31.9, span: 9.8},
  {t: 15.4, lon: 42.5, lat: 16.8, span: 15},
  {t: 21.8, lon: 42.6, lat: 16.6, span: 14},
  {t: 23.0, lon: 21.5, lat: 54.6, span: 17},
  {t: 30.0, lon: 21.8, lat: 54.4, span: 15.5},
  {t: 32, lon: 28, lat: 43, span: 62},
];

const SEGMENTS: {from: number; to: number; label: string}[] = [
  {from: 0.2, to: 7.4, label: '1 · FRONT + ROI DE DRONE + ALERTĂ'},
  {from: 8.3, to: 14.3, label: '2 · INTERCEPTĂRI + SCUT RADAR'},
  {from: 15.3, to: 22.0, label: '3 · FLOTĂ + RAZĂ + ZONĂ INTERZISĂ + BLOCADĂ'},
  {from: 22.9, to: 30.2, label: '4 · SUBMARIN + ATAC CIBERNETIC + RAZE RACHETE'},
];

// ================================================================ 1 · front, occupied area, drones, alert
const KYIV: LonLat = [30.52, 50.45];
const ARROWS: {path: LonLat[]; at: number; color: 'red' | 'blue'}[] = [
  {path: [[40.0, 49.4], [38.4, 49.5], [37.0, 49.75], [35.9, 50.0]], at: 0.9, color: 'red'},
  {path: [[39.2, 47.6], [37.6, 47.55], [36.3, 47.75], [35.2, 47.85]], at: 1.3, color: 'red'},
  {path: [[32.6, 47.0], [33.6, 47.25], [34.5, 47.35]], at: 2.0, color: 'blue'},
];
const OCCUPIED: LonLat[] = [
  [40.2, 49.7], [38.6, 49.9], [37.7, 49.1], [37.3, 48.3], [36.0, 47.6], [34.6, 47.25], [33.2, 46.75], [33.6, 46.1], [35.4, 46.3], [37.6, 46.8], [39.2, 47.2], [40.3, 47.9],
];
const DRONE_FROM: LonLat = [37.6, 51.7];
const DRONE_N = 14;
const INTERCEPTED = new Set([1, 2, 4, 6, 7, 9, 11, 12]);
const drones = Array.from({length: DRONE_N}, (_, i) => {
  const launch = 2.2 + i * 0.13;
  const dur = 2.3 + (i % 3) * 0.16;
  const from: LonLat = [DRONE_FROM[0] + (rnd(i, 1) - 0.5) * 1.6, DRONE_FROM[1] + (rnd(i, 2) - 0.5) * 1.0];
  const to: LonLat = [KYIV[0] + (rnd(i, 3) - 0.5) * 0.9, KYIV[1] + (rnd(i, 4) - 0.5) * 0.6];
  const f = INTERCEPTED.has(i) ? 0.6 + rnd(i, 5) * 0.28 : 1;
  return {launch, dur, from, to, f, hit: launch + dur * f};
});

const FrontArrow: React.FC<{cam: Cam; t: number; path: LonLat[]; at: number; color: 'red' | 'blue'; until: number}> = ({cam, t, path, at, color, until}) => {
  const a = life(t, at, until, 0.15, 0.4);
  if (a <= 0) return null;
  const m = measure(route(cam, path));
  const p = easeInOut(prog(t, at, at + 1.6));
  const Lp = m.L * p;
  const headLen = 46;
  const body = Math.max(0, Lp - headLen * 0.7);
  const N = 30;
  const left: P[] = [];
  const right: P[] = [];
  for (let k = 0; k <= N; k++) {
    const d = (body * k) / N;
    const q = m.at(d);
    const w = lerp(13, 19, d / Math.max(1, m.L)) * (0.6 + 0.4 * Math.min(1, k / 4));
    left.push({x: q.x - Math.sin(q.ang) * w, y: q.y + Math.cos(q.ang) * w});
    right.push({x: q.x + Math.sin(q.ang) * w, y: q.y - Math.cos(q.ang) * w});
  }
  const tip = m.at(Lp);
  const hx = (dx: number, dy: number) => ({x: tip.x + dx * Math.cos(tip.ang) - dy * Math.sin(tip.ang), y: tip.y + dx * Math.sin(tip.ang) + dy * Math.cos(tip.ang)});
  const poly = [...left, hx(-headLen, 34), tip, hx(-headLen, -34), ...right.reverse()];
  const [fill, light] = color === 'red' ? ['#D21A30', '#FF7A86'] : ['#2563EB', '#93B4FF'];
  return (
    <g opacity={a} style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.55))'}}>
      {p > 0.03 ? (
        <>
          <path d={toD(poly) + 'Z'} fill={fill} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
          <path d={toD(m.between(0, body))} fill="none" stroke={light} strokeWidth={6} strokeDasharray="12 18" strokeDashoffset={-(t - at) * 70} strokeLinecap="round" opacity={0.85} />
        </>
      ) : null}
    </g>
  );
};

const Occupied: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.2, 0.5);
  if (a <= 0) return null;
  const d = toD(OCCUPIED.map((ll) => project(cam, ll))) + 'Z';
  const o = project(cam, [40.2, 48.6]);
  const grow = easeInOut(prog(t, at, at + 2.4)) * 700;
  return (
    <g opacity={a}>
      <defs>
        <clipPath id="occ-grow">
          <circle cx={o.x} cy={o.y} r={grow} />
        </clipPath>
        <pattern id="occ-hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform={`rotate(45) translate(${(t * 10) % 14} 0)`}>
          <rect width={14} height={14} fill="#C8102E" fillOpacity={0.25} />
          <rect width={5} height={14} fill="#FF3B4E" fillOpacity={0.5} />
        </pattern>
      </defs>
      <g clipPath="url(#occ-grow)">
        <path d={d} fill="url(#occ-hatch)" />
        <path d={d} fill="none" stroke="#FF5468" strokeWidth={3} strokeDasharray="10 7" strokeDashoffset={-t * 25} strokeLinejoin="round" />
      </g>
    </g>
  );
};

export const DroneGlyph: React.FC<{t: number; i: number}> = ({t, i}) => (
  <g>
    <path d="M15 0 L-10 -13 L-6 0 L-10 13 Z" fill="#dfe3e8" stroke="#0f1115" strokeWidth={1.4} strokeLinejoin="round" />
    <circle cx={-4} cy={0} r={2.6} fill="#FF3B2E" opacity={Math.sin(t * 18 + i) > 0 ? 1 : 0.15} />
  </g>
);

export const Burst: React.FC<{p: P; q: number; s?: number}> = ({p, q, s = 1}) => {
  if (q < 0 || q > 1.6) return null;
  const flash = 1 - prog(q, 0, 0.14);
  const ring = prog(q, 0, 0.5);
  const puff = Math.min(prog(q, 0.05, 0.25), 1 - prog(q, 0.5, 1.6));
  return (
    <g transform={scaledAt(p, s)}>
      {puff > 0 ? <circle cx={p.x} cy={p.y - q * 14} r={10 + q * 16} fill="#c8ccd2" opacity={puff * 0.5} filter="url(#lab-blur3)" /> : null}
      {ring < 1 ? <circle cx={p.x} cy={p.y} r={6 + 60 * easeOut(ring)} fill="none" stroke="#FFE7A6" strokeWidth={3 * (1 - ring)} opacity={1 - ring} /> : null}
      {q < 0.9
        ? Array.from({length: 8}, (_, k) => {
            const ang = (k / 8) * Math.PI * 2 + q;
            const dd = 34 * easeOut(prog(q, 0, 0.5));
            return <circle key={k} cx={p.x + Math.cos(ang) * dd} cy={p.y + Math.sin(ang) * dd + 70 * q * q} r={2.2} fill="#FFD27A" opacity={1 - q / 0.9} />;
          })
        : null}
      {flash > 0 ? <circle cx={p.x} cy={p.y} r={8 + 26 * easeOut(prog(q, 0, 0.14))} fill="#fff" opacity={flash} /> : null}
    </g>
  );
};

const DroneSwarm: React.FC<{cam: Cam; t: number; until: number}> = ({cam, t, until}) => {
  if (t < 2.0 || t > until) return null;
  const fade = 1 - prog(t, until - 0.4, until);
  const city = project(cam, KYIV);
  return (
    <g opacity={fade}>
      {drones.map((d, i) => {
        const pts = arc(cam, d.from, d.to, 0.08, 30);
        const m = measure(pts);
        const fp = prog(t, d.launch, d.launch + d.dur);
        const alive = fp > 0 && fp < d.f;
        const h = m.at(m.L * fp);
        const wob = Math.sin(t * 7 + i * 1.7) * 4;
        const x = h.x - Math.sin(h.ang) * wob;
        const y = h.y + Math.cos(h.ang) * wob;
        const end = m.at(m.L * d.f);
        const tq = t - d.hit;
        return (
          <g key={i}>
            {alive ? (
              <>
                <path d={toD(m.between(m.L * Math.max(0, fp - 0.12), m.L * fp))} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={1.5} />
                <g transform={`translate(${x + 7} ${y + 12}) rotate(${(h.ang * 180) / Math.PI})`} opacity={0.35} filter="url(#lab-blur3)">
                  <path d="M15 0 L-10 -13 L-6 0 L-10 13 Z" fill="#000" transform="scale(1.6)" />
                </g>
                <g transform={`translate(${x} ${y}) rotate(${(h.ang * 180) / Math.PI})`}>
                  <g transform="scale(1.6)"><DroneGlyph t={t} i={i} /></g>
                </g>
              </>
            ) : null}
            {/* air-defence tracers climbing toward a drone that is about to be hit */}
            {d.f < 1 && tq > -0.55 && tq < 0
              ? [0, 1, 2].map((k) => {
                  const u = clamp((tq + 0.55) / 0.55 - k * 0.18);
                  if (u <= 0) return null;
                  const sx = lerp(city.x, end.x, u);
                  const sy = lerp(city.y, end.y, u);
                  const bx = lerp(city.x, end.x, Math.max(0, u - 0.12));
                  const by = lerp(city.y, end.y, Math.max(0, u - 0.12));
                  return <line key={k} x1={bx} y1={by} x2={sx} y2={sy} stroke="#FFE07A" strokeWidth={2.5} strokeLinecap="round" opacity={0.9} />;
                })
              : null}
            {d.f < 1 ? <Burst p={end} q={tq} s={0.9} /> : <g transform={scaledAt(end, 0.55)}><Impact p={end} q={tq} seed={i} /></g>}
          </g>
        );
      })}
    </g>
  );
};

const AlertRings: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const c = project(cam, KYIV);
  return (
    <g opacity={a}>
      {[0, 1, 2].map((k) => {
        const ph = (((t - at) / 1.2 + k / 3) % 1 + 1) % 1;
        return <ellipse key={k} cx={c.x} cy={c.y} rx={20 + 150 * ph} ry={(20 + 150 * ph) * 0.55} fill="none" stroke="#FF2E45" strokeWidth={4 * (1 - ph)} opacity={1 - ph} />;
      })}
    </g>
  );
};

// ================================================================ 2 · interceptions + radar dome
const BATTERIES: LonLat[] = [
  [34.85, 31.45],
  [35.05, 32.55],
];
const INCOMING = [
  {from: [40.6, 32.9] as LonLat, to: [34.78, 32.08] as LonLat},
  {from: [41.0, 31.4] as LonLat, to: [35.21, 31.77] as LonLat},
  {from: [40.2, 33.6] as LonLat, to: [34.99, 32.79] as LonLat},
  {from: [41.2, 30.6] as LonLat, to: [34.8, 31.25] as LonLat},
  {from: [40.8, 32.2] as LonLat, to: [35.05, 31.6] as LonLat, leak: true},
  {from: [40.4, 31.0] as LonLat, to: [34.9, 32.4] as LonLat},
].map((m, i) => {
  const launch = 9.0 + i * 0.32;
  const dur = 2.1;
  const f = 0.66 + rnd(i, 9) * 0.1;
  const ti = launch + dur * Math.pow(f, 1 / 1.3);
  return {...m, launch, dur, f, ti, impact: launch + dur, leak: !!(m as {leak?: boolean}).leak};
});

const quad = (a: P, c: P, b: P, s: number): P => ({x: (1 - s) * (1 - s) * a.x + 2 * (1 - s) * s * c.x + s * s * b.x, y: (1 - s) * (1 - s) * a.y + 2 * (1 - s) * s * c.y + s * s * b.y});

const Interceptions: React.FC<{cam: Cam; t: number; until: number}> = ({cam, t, until}) => {
  if (t < 8.6 || t > until) return null;
  const fade = 1 - prog(t, until - 0.4, until);
  return (
    <g opacity={fade}>
      {BATTERIES.map((b, i) => {
        const p = project(cam, b);
        const s = easeOutBack(prog(t, 8.7 + i * 0.15, 9.05 + i * 0.15));
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) scale(${s})`}>
            <rect x={-15} y={-10} width={30} height={20} rx={3} fill="#0b0e14" stroke="#7DE3FF" strokeWidth={2} />
            {[-8, 0, 8].map((x) => (
              <rect key={x} x={x - 2.5} y={-6} width={5} height={12} rx={1} fill="#7DE3FF" />
            ))}
          </g>
        );
      })}
      {INCOMING.map((m, i) => {
        const pts = arc(cam, m.from, m.to, 0.22);
        const path = measure(pts);
        const fp = prog(t, m.launch, m.leak ? m.impact : m.ti);
        const sEnd = m.leak ? 1 : m.f;
        const s = m.leak ? Math.pow(fp, 1.3) : Math.pow(prog(t, m.launch, m.launch + m.dur), 1.3);
        const visible = t >= m.launch && (m.leak ? t < m.impact : t < m.ti);
        const head = path.at(path.L * Math.min(s, sEnd));
        const ip = path.at(path.L * m.f);
        const bat = project(cam, BATTERIES[i % 2]);
        const ctrl = {x: (bat.x + ip.x) / 2 - 30, y: Math.min(bat.y, ip.y) - 140};
        const iu = easeOut(prog(t, m.ti - 0.85, m.ti));
        const trailFade = 1 - prog(t, m.ti, m.ti + 1.2);
        return (
          <g key={i}>
            {t >= m.launch && trailFade > 0 ? (
              <path d={toD(path.between(0, path.L * Math.min(s, sEnd)))} fill="none" stroke="#FFB070" strokeOpacity={0.55 * (m.leak ? 1 - prog(t, m.impact, m.impact + 1) : trailFade)} strokeWidth={2.5} />
            ) : null}
            {visible ? (
              <g transform={`translate(${head.x} ${head.y}) rotate(${(head.ang * 180) / Math.PI})`}>
                <circle r={16} fill="#FF8A3D" opacity={0.55} filter="url(#lab-blur6)" />
                <ellipse rx={10} ry={3.2} fill="#fff" stroke="#1a1a1a" strokeWidth={1} />
              </g>
            ) : null}
            {!m.leak && t > m.ti - 0.85 && trailFade > 0 ? (
              <>
                <path
                  d={toD(Array.from({length: 21}, (_, k) => quad(bat, ctrl, ip, (k / 20) * iu)))}
                  fill="none"
                  stroke="#fff"
                  strokeOpacity={0.7 * trailFade}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
                {t < m.ti ? <circle cx={quad(bat, ctrl, ip, iu).x} cy={quad(bat, ctrl, ip, iu).y} r={5} fill="#E9FBFF" stroke="#7DE3FF" strokeWidth={2} /> : null}
              </>
            ) : null}
            {!m.leak ? <Burst p={ip} q={t - m.ti} s={1.3} /> : <g transform={scaledAt(pts[pts.length - 1], 0.75)}><Impact p={pts[pts.length - 1]} q={t - m.impact} seed={i + 4} /></g>}
          </g>
        );
      })}
    </g>
  );
};

const RadarDome: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const c = project(cam, [35.0, 31.95]);
  const r = 175;
  const rise = easeOutBack(prog(t, at, at + 0.8));
  const hit = INCOMING.reduce((m, x) => Math.max(m, x.leak ? 0 : 1 - prog(t, x.ti, x.ti + 0.35)) * (t >= x.ti ? 1 : 0) || m, 0);
  const sw = (t - at) * 2.6;
  const ry = r * 0.36;
  const wedge = Array.from({length: 14}, (_, k) => {
    const ang = sw - k * 0.06;
    return {x: c.x + r * Math.cos(ang), y: c.y + ry * Math.sin(ang)};
  });
  return (
    <g opacity={a}>
      <defs>
        <radialGradient id="dome-g" cx="50%" cy="100%" r="100%">
          <stop offset="0%" stopColor="#7DE3FF" stopOpacity={0.05} />
          <stop offset="80%" stopColor="#7DE3FF" stopOpacity={0.16 + 0.25 * hit} />
          <stop offset="100%" stopColor="#7DE3FF" stopOpacity={0.35 + 0.3 * hit} />
        </radialGradient>
      </defs>
      <ellipse cx={c.x} cy={c.y} rx={r} ry={ry} fill="#7DE3FF" fillOpacity={0.06} stroke="#7DE3FF" strokeOpacity={0.6} strokeWidth={2} />
      <path d={`M${c.x} ${c.y} ${wedge.map((p) => `L${p.x} ${p.y}`).join(' ')} Z`} fill="#7DE3FF" opacity={0.25} />
      <line x1={c.x} y1={c.y} x2={wedge[0].x} y2={wedge[0].y} stroke="#BFF3FF" strokeWidth={2.5} />
      <g transform={`translate(${c.x} ${c.y}) scale(1 ${rise}) translate(${-c.x} ${-c.y})`}>
        <path d={`M${c.x - r} ${c.y} A${r} ${r * 0.9} 0 0 1 ${c.x + r} ${c.y} Z`} fill="url(#dome-g)" stroke="#9BEBFF" strokeOpacity={0.7 + 0.3 * hit} strokeWidth={2 + 2 * hit} />
        {[0.38, 0.72].map((k) => (
          <path key={k} d={`M${c.x - r * k} ${c.y} A${r * k} ${r * 0.9} 0 0 1 ${c.x + r * k} ${c.y}`} fill="none" stroke="#9BEBFF" strokeOpacity={0.35} strokeWidth={1.5} />
        ))}
        {[0.35, 0.68].map((k) => {
          const yy = c.y - r * 0.9 * k;
          const rx = r * Math.sqrt(1 - k * k);
          return <ellipse key={k} cx={c.x} cy={yy} rx={rx} ry={rx * 0.3} fill="none" stroke="#9BEBFF" strokeOpacity={0.3} strokeWidth={1.5} />;
        })}
      </g>
    </g>
  );
};

// ================================================================ 3 · fleet, range rings, no-fly zone, blockade
const FLEET_PATH: LonLat[] = [
  [38.9, 20.4],
  [39.7, 18.8],
  [40.4, 17.5],
  [40.9, 16.7],
];
const FLEET_AT = 15.6;
const FLEET_DUR = 4.2;

const CarrierGlyph = () => (
  <g stroke="#0f1115" strokeWidth={1.5} strokeLinejoin="round">
    <path d="M62 0 L50 -13 L-50 -15 L-60 -9 L-60 11 L-50 15 L42 15 L60 6 Z" fill="#6c757f" />
    <path d="M-52 4 L44 -9" stroke="#e8ecf0" strokeWidth={1.5} strokeDasharray="6 5" />
    <path d="M-52 9 L50 9" stroke="#e8ecf0" strokeWidth={1.2} strokeDasharray="5 6" />
    <rect x={6} y={9} width={14} height={6} fill="#c9d0d8" />
    {[-30, -16, -2].map((x) => (
      <path key={x} d={`M${x + 6} -6 L${x - 2} -10 L${x} -6 L${x - 2} -2 Z`} fill="#e8ecf0" strokeWidth={0.6} />
    ))}
  </g>
);
const EscortGlyph = () => <path d="M27 0 L15 -6 L-22 -6 L-27 0 L-22 6 L15 6 Z" fill="#8d96a3" stroke="#0f1115" strokeWidth={1.4} strokeLinejoin="round" />;

const Wake: React.FC<{len: number; w: number; x0: number}> = ({len, w, x0}) => (
  <path d={`M${x0} ${-w * 0.2} L${x0 - len} ${-w} M${x0} ${w * 0.2} L${x0 - len} ${w}`} stroke="url(#lab2-wake)" strokeWidth={2.5} fill="none" strokeLinecap="round" />
);

const Fleet: React.FC<{cam: Cam; t: number; until: number}> = ({cam, t, until}) => {
  const a = life(t, FLEET_AT, until, 0.4, 0.4);
  if (a <= 0) return null;
  const m = measure(route(cam, FLEET_PATH));
  const s = easeInOut(prog(t, FLEET_AT, FLEET_AT + FLEET_DUR)) * 0.85 + 0.15 * prog(t, FLEET_AT, FLEET_AT + FLEET_DUR);
  const h = m.at(m.L * s);
  const deg = (h.ang * 180) / Math.PI;
  const moving = prog(t, FLEET_AT, FLEET_AT + FLEET_DUR) < 1;
  const wl = moving ? 80 : 30;
  const escorts: [number, number][] = [
    [-95, -55],
    [-95, 55],
    [90, 0],
    [-170, 0],
  ];
  return (
    <g opacity={a}>
      <path d={toD(m.between(m.L * Math.max(0, s - 0.3), m.L * s))} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={12} filter="url(#lab-blur3)" />
      <g transform={`translate(${h.x} ${h.y}) rotate(${deg})`}>
        {escorts.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y + Math.sin(t * 2 + i) * 1.5})`}>
            <Wake len={wl * 0.7} w={22} x0={-26} />
            <g style={{filter: 'drop-shadow(3px 4px 2px rgba(0,0,0,.55))'}}>
              <EscortGlyph />
            </g>
          </g>
        ))}
        <Wake len={wl} w={34} x0={-58} />
        <g style={{filter: 'drop-shadow(4px 6px 3px rgba(0,0,0,.6))'}}>
          <CarrierGlyph />
        </g>
      </g>
    </g>
  );
};

const geoRing = (cam: Cam, center: LonLat, km: number) => projFor(cam)(geoCircle().center(center).radius(km / 111.2)() as any) ?? '';

export const RangeRings: React.FC<{cam: Cam; t: number; center: LonLat; kms: number[]; at: number; until: number; color: string; labelPrefix?: string}> = ({cam, t, center, kms, at, until, color}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const c = project(cam, center);
  const sweepPh = (((t - at) / 1.6) % 1 + 1) % 1;
  return (
    <g opacity={a}>
      {kms.map((km, i) => {
        const draw = easeOut(prog(t, at + i * 0.45, at + i * 0.45 + 0.9));
        if (draw <= 0) return null;
        const d = geoRing(cam, center, Math.max(1, km * draw));
        const top = project(cam, [center[0], center[1] + km / 111.2]);
        const lab = easeOutBack(prog(t, at + i * 0.45 + 0.6, at + i * 0.45 + 0.95));
        return (
          <g key={km}>
            <path d={d} fill={color} fillOpacity={0.07 * draw} />
            <path d={d} fill="none" stroke={color} strokeWidth={2.6} strokeDasharray="10 8" strokeDashoffset={-(t - at) * 20} />
            {lab > 0 ? (
              <g transform={`translate(${top.x} ${top.y}) scale(${lab})`}>
                <rect x={-38} y={-14} width={76} height={26} rx={3} fill="#0b0e14" stroke={color} strokeWidth={1.5} />
                <text x={0} y={5} textAnchor="middle" fontFamily={FONT.mono} fontWeight={700} fontSize={15} letterSpacing={1.5} fill="#fff">
                  {km} KM
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      <circle cx={c.x} cy={c.y} r={10 + 260 * sweepPh} fill="none" stroke={color} strokeWidth={3 * (1 - sweepPh)} opacity={0.7 * (1 - sweepPh)} />
    </g>
  );
};

const NoFly: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.4, 0.4);
  if (a <= 0) return null;
  const c = getCountry('YE');
  const d = c ? projFor(cam)(c.feature) : null;
  if (!d) return null;
  const pulse = 0.7 + 0.3 * Math.sin((t - at) * 5);
  return (
    <g opacity={a}>
      <defs>
        <pattern id="nofly" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform={`rotate(-45) translate(${((t - at) * 18) % 22} 0)`}>
          <rect width={22} height={22} fill="#B3122A" fillOpacity={0.18} />
          <rect width={8} height={22} fill="#FF3B4E" fillOpacity={0.42} />
        </pattern>
      </defs>
      <path d={d} fill="url(#nofly)" />
      <path d={d} fill="none" stroke="#FF3B4E" strokeWidth={8} opacity={0.45 * pulse} filter="url(#lab-blur6)" />
      <path d={d} fill="none" stroke="#FF6070" strokeWidth={3} strokeDasharray="14 8" strokeDashoffset={-t * 30} />
    </g>
  );
};

const BLOCKADE_A: LonLat = [40.55, 15.15];
const BLOCKADE_B: LonLat = [42.65, 14.85];
const Blockade: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const A = project(cam, BLOCKADE_A);
  const B = project(cam, BLOCKADE_B);
  const draw = easeInOut(prog(t, at, at + 0.9));
  const ang = (Math.atan2(B.y - A.y, B.x - A.x) * 180) / Math.PI;
  const X = {x: lerp(A.x, B.x, 0.5), y: lerp(A.y, B.y, 0.5) - 58};
  const xs = easeOutBack(prog(t, at + 1.3, at + 1.6));
  return (
    <g opacity={a}>
      <line x1={A.x} y1={A.y} x2={lerp(A.x, B.x, draw)} y2={lerp(A.y, B.y, draw)} stroke="#FF3B4E" strokeWidth={4} strokeDasharray="4 7" strokeLinecap="round" />
      {[0.08, 0.3, 0.5, 0.7, 0.92].map((u, i) => {
        const s = easeOutBack(prog(t, at + 0.25 + i * 0.16, at + 0.55 + i * 0.16));
        if (s <= 0) return null;
        return (
          <g key={i} transform={`translate(${lerp(A.x, B.x, u)} ${lerp(A.y, B.y, u) + Math.sin(t * 2 + i) * 1.2}) rotate(${ang + 90}) scale(${s * 0.85})`} style={{filter: 'drop-shadow(2px 4px 2px rgba(0,0,0,.6))'}}>
            <path d="M27 0 L15 -6 L-22 -6 L-27 0 L-22 6 L15 6 Z" fill="#3b4048" stroke="#FF6070" strokeWidth={1.6} />
          </g>
        );
      })}
      {false && xs > 0 ? (
        <g transform={`translate(${X.x} ${X.y}) scale(${xs})`}>
          <circle r={22} fill="#0b0e14" stroke="#FF3B4E" strokeWidth={3} />
          <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#FF3B4E" strokeWidth={4.5} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

// ================================================================ 4 · submarine, cyber attack, missile range
const SUB_PATH: LonLat[] = [
  [16.1, 55.42],
  [17.3, 55.65],
  [18.6, 56.05],
];
const SUB_AT = 23.1;
const SUB_DIVE = 24.7;
const Submarine: React.FC<{cam: Cam; t: number; until: number}> = ({cam, t, until}) => {
  const a = life(t, SUB_AT, until, 0.3, 0.4);
  if (a <= 0) return null;
  const m = measure(route(cam, SUB_PATH));
  const s = lerp(prog(t, SUB_AT, SUB_AT + 4.5), easeInOut(prog(t, SUB_AT, SUB_AT + 4.5)), 0.3);
  const h = m.at(m.L * s);
  const dive = easeInOut(prog(t, SUB_DIVE, SUB_DIVE + 0.9));
  const ping = (((t - SUB_AT) / 1.1) % 1 + 1) % 1;
  const rip = t - SUB_DIVE;
  return (
    <g opacity={a}>
      <circle cx={h.x} cy={h.y} r={12 + 150 * ping} fill="none" stroke="#7DE3FF" strokeWidth={2.5 * (1 - ping)} opacity={0.8 * (1 - ping)} />
      {rip > 0 && rip < 1.6
        ? [0, 1, 2].map((k) => {
            const q = clamp((rip - k * 0.2) / 1.2);
            return q > 0 && q < 1 ? <ellipse key={k} cx={h.x} cy={h.y} rx={20 + 70 * q} ry={(20 + 70 * q) * 0.5} fill="none" stroke="#fff" strokeWidth={3 * (1 - q)} opacity={1 - q} /> : null;
          })
        : null}
      <g transform={`translate(${h.x} ${h.y}) rotate(${(h.ang * 180) / Math.PI}) scale(${1.9 - 0.3 * dive})`} opacity={1 - 0.7 * dive} filter={dive > 0.3 ? 'url(#lab-blur3)' : undefined}>
        {dive < 0.5 ? <path d={`M-36 -5 L-110 -24 M-36 5 L-110 24`} stroke="url(#lab2-wake)" strokeWidth={2.5} fill="none" opacity={1 - dive * 2} /> : null}
        <path d="M36 0 C36 -5 28 -7.5 18 -7.5 L-26 -6.5 L-38 0 L-26 6.5 L18 7.5 C28 7.5 36 5 36 0 Z" fill="#262b31" stroke="#9aa4ae" strokeWidth={1.4} />
        <rect x={2} y={-3.5} width={12} height={7} rx={3} fill="#3d444c" stroke="#9aa4ae" strokeWidth={1} />
        <path d="M-34 0 L-42 -8 M-34 0 L-42 8" stroke="#9aa4ae" strokeWidth={1.6} />
      </g>
    </g>
  );
};

const WARSAW: LonLat = [21.01, 52.23];
const CYBER_FROM: LonLat[] = [
  [30.3, 59.9],
  [37.6, 55.75],
  [27.56, 53.9],
  [24.1, 56.95],
];
const CYBER_AT = 24.7;
const CYBER_HIT = 26.0;
const Cyber: React.FC<{cam: Cam; t: number; until: number}> = ({cam, t, until}) => {
  const a = life(t, CYBER_AT, until, 0.2, 0.4);
  if (a <= 0) return null;
  const tgt = project(cam, WARSAW);
  const pl = getCountry('PL');
  const hitQ = t - CYBER_HIT;
  return (
    <g opacity={a}>
      {CYBER_FROM.map((o, i) => {
        const pts = arc(cam, o, WARSAW, 0.12, 30);
        const m = measure(pts);
        const draw = easeInOut(prog(t, CYBER_AT + i * 0.15, CYBER_AT + i * 0.15 + 1.0));
        const n = 7;
        const op = project(cam, o);
        return (
          <g key={i}>
            <path d={toD(m.between(0, m.L * draw))} fill="none" stroke="#FF2E45" strokeWidth={7} opacity={0.35} filter="url(#lab-blur6)" />
            <path d={toD(m.between(0, m.L * draw))} fill="none" stroke="#FF6B7A" strokeWidth={2} />
            {op.x > -50 && op.x < W + 50 ? <circle cx={op.x} cy={op.y} r={7} fill="#FF2E45" stroke="#fff" strokeWidth={2} /> : null}
            {draw >= 1
              ? Array.from({length: n}, (_, k) => {
                  const u = (((t - CYBER_AT) * 0.55 + k / n + i * 0.13) % 1 + 1) % 1;
                  const p = m.at(m.L * u);
                  return <rect key={k} x={p.x - 4} y={p.y - 4} width={8} height={8} fill="#fff" stroke="#FF2E45" strokeWidth={1.5} transform={`rotate(45 ${p.x} ${p.y})`} />;
                })
              : null}
          </g>
        );
      })}
      {/* nodes inside the target country light up after the hit */}
      {pl && hitQ > 0
        ? Array.from({length: 26}, (_, k) => {
            const ll: LonLat = [pl.box[0] + rnd(k, 21) * (pl.box[2] - pl.box[0]), pl.box[1] + rnd(k, 22) * (pl.box[3] - pl.box[1])];
            const p = project(cam, ll);
            const dd = Math.hypot(p.x - tgt.x, p.y - tgt.y);
            const on = prog(hitQ, dd / 500, dd / 500 + 0.15);
            const blink = Math.sin(t * 20 + k * 3) > -0.2 ? 1 : 0.3;
            return on > 0 ? <rect key={k} x={p.x - 5} y={p.y - 5} width={10} height={10} fill="#FF2E45" stroke="#fff" strokeWidth={1.2} opacity={on * blink} clipPath="url(#slab-PL-c)" /> : null;
          })
        : null}
      {hitQ > 0 && hitQ < 1.2
        ? [0, 1].map((k) => {
            const q = clamp((hitQ - k * 0.25) / 0.9);
            return q > 0 && q < 1 ? <rect key={k} x={tgt.x - 20 - 90 * q} y={tgt.y - 20 - 90 * q} width={40 + 180 * q} height={40 + 180 * q} fill="none" stroke="#FF2E45" strokeWidth={4 * (1 - q)} opacity={1 - q} /> : null;
          })
        : null}
    </g>
  );
};

export const GlitchTag: React.FC<{cam: Cam; t: number; pos: LonLat; text: string; at: number; until: number}> = ({cam, t, pos, text, at, until}) => {
  const a = life(t, at, until, 0.1, 0.3);
  if (a <= 0) return null;
  const p = project(cam, pos);
  const f = Math.floor(t * 30);
  const g = rnd(f, 3) > 0.7 ? (rnd(f, 4) - 0.5) * 14 : 0;
  const on = t - at < 0.5 ? (rnd(f, 5) > 0.35 ? 1 : 0) : 1;
  const style: React.CSSProperties = {fontFamily: FONT.mono, fontWeight: 700, fontSize: 30, letterSpacing: 4, whiteSpace: 'nowrap', position: 'absolute', left: 0, top: 0};
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a * on, transform: `translate(-50%, -50%) translateX(${g}px)`}}>
      <div style={{position: 'relative', background: '#0b0e14', border: '2px solid #FF2E45', padding: '8px 16px', boxShadow: '0 0 24px rgba(255,46,69,.6)'}}>
        <div style={{...style, position: 'relative', color: '#fff'}}>{text}</div>
        <div style={{...style, left: 16 + 3, top: 8, color: '#FF2E45', mixBlendMode: 'screen', opacity: 0.8, clipPath: `inset(${rnd(f, 6) * 60}% 0 ${rnd(f, 7) * 30}% 0)`}}>{text}</div>
        <div style={{...style, left: 16 - 3, top: 8, color: '#26E0FF', mixBlendMode: 'screen', opacity: 0.7, clipPath: `inset(${rnd(f, 8) * 40}% 0 ${rnd(f, 9) * 50}% 0)`}}>{text}</div>
      </div>
    </div>
  );
};

const KALININGRAD: LonLat = [20.51, 54.71];
const Hazard: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.15, 0.4);
  if (a <= 0) return null;
  const p = project(cam, KALININGRAD);
  const s = easeOutBack(prog(t, at, at + 0.4));
  const glow = 0.5 + 0.5 * Math.sin((t - at) * 6);
  return (
    <g opacity={a} transform={`translate(${p.x} ${p.y - 58}) scale(${s})`}>
      <circle r={36} fill="#FFD21F" opacity={0.35 * glow} filter="url(#lab-blur6)" />
      <circle r={28} fill="#FFD21F" stroke="#0b0e14" strokeWidth={3} />
      <circle r={4.5} fill="#0b0e14" />
      {[0, 120, 240].map((r) => (
        <path key={r} d="M0 -8 L-9 -22 A24 24 0 0 1 9 -22 Z" transform={`rotate(${r})`} fill="#0b0e14" />
      ))}
      <path d="M0 30 L0 52" stroke="#fff" strokeWidth={3} />
    </g>
  );
};

// ================================================================ scene
const shakeAt = (t: number) => {
  const kicks = [...drones.filter((d) => d.f >= 1).map((d) => ({at: d.hit, amp: 4})), ...INCOMING.map((m) => ({at: m.leak ? m.impact : m.ti, amp: m.leak ? 9 : 3})), {at: CYBER_HIT, amp: 5}];
  let x = 0;
  let y = 0;
  for (const k of kicks) {
    const q = t - k.at;
    if (q < 0 || q > 0.5) continue;
    const amp = k.amp * Math.exp(-q * 9);
    x += amp * Math.sin(q * 60 + k.at);
    y += amp * Math.cos(q * 51 + k.at);
  }
  return {x, y};
};

export const ActionTest2: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t, CAMERA);
  const sh = shakeAt(t);
  const tilt =
    8 * easeInOut(prog(t, 2.5, 3.5)) * (1 - easeInOut(prog(t, 7.0, 8.0))) +
    9 * easeInOut(prog(t, 9.6, 10.6)) * (1 - easeInOut(prog(t, 13.6, 14.6))) +
    6 * easeInOut(prog(t, 16.0, 17.0)) * (1 - easeInOut(prog(t, 21.4, 22.4))) +
    7 * easeInOut(prog(t, 25.5, 26.5)) * (1 - easeInOut(prog(t, 29.6, 30.6)));
  const alertWash = (prog(t, 2.6, 3.0) - prog(t, 6.6, 7.2)) * (0.55 + 0.45 * Math.sin(t * 6.5));
  const seg = SEGMENTS.find((s) => t >= s.from && t < s.to);
  const segA = seg ? life(t, seg.from, seg.to, 0.25, 0.3) : 0;
  const fadeEnd = 1 - easeOut(prog(t, 30.6, 31.4));

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) perspective(1700px) rotateX(${tilt}deg) scale(${1 + tilt * 0.012})`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: 'saturate(0.72) brightness(0.74) contrast(1.08)'}}>
          <Earth cam={cam} t={t} />
        </AbsoluteFill>
        <AbsoluteFill style={{opacity: fadeEnd}}>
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
              <linearGradient id="lab2-wake" gradientUnits="objectBoundingBox" x1="1" y1="0" x2="0" y2="0">
                <stop offset="0%" stopColor="#fff" stopOpacity={0.85} />
                <stop offset="100%" stopColor="#fff" stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* 1 · Ukraine */}
            {t < 8.2 ? (
              <>
                <Hostile cam={cam} t={t} iso="RU" at={0.5} />
                <Slab cam={cam} t={t} iso="UA" at={0.2} depth={10} until={7.7} />
                <Occupied cam={cam} t={t} at={0.6} until={7.6} />
                {ARROWS.map((a, i) => (
                  <FrontArrow key={i} cam={cam} t={t} path={a.path} at={a.at} color={a.color} until={7.6} />
                ))}
                <AlertRings cam={cam} t={t} at={2.6} until={7.4} />
                <DroneSwarm cam={cam} t={t} until={7.6} />
              </>
            ) : null}

            {/* 2 · Israel */}
            {t > 7.8 && t < 15 ? (
              <>
                <Slab cam={cam} t={t} iso="IL" at={8.4} depth={10} until={14.5} />
                <RadarDome cam={cam} t={t} at={8.8} until={14.4} />
                <Interceptions cam={cam} t={t} until={14.4} />
              </>
            ) : null}

            {/* 3 · Red Sea */}
            {t > 14.8 && t < 22.6 ? (
              <>
                <NoFly cam={cam} t={t} at={16.2} until={22.2} />
                <Fleet cam={cam} t={t} until={22.2} />
                <RangeRings cam={cam} t={t} center={FLEET_PATH[FLEET_PATH.length - 1]} kms={[300, 600]} at={19.4} until={22.2} color="#7DE3FF" />
                <Blockade cam={cam} t={t} at={17.6} until={22.2} />
              </>
            ) : null}

            {/* 4 · Baltic */}
            {t > 22.4 ? (
              <>
                <Hostile cam={cam} t={t} iso="RU" at={22.9} />
                <Slab cam={cam} t={t} iso="PL" at={23.6} depth={10} until={30.7} />
                <Submarine cam={cam} t={t} until={27.6} />
                <Cyber cam={cam} t={t} until={30.4} />
                <RangeRings cam={cam} t={t} center={KALININGRAD} kms={[500, 1000, 1500]} at={27.6} until={30.6} color="#FF5468" />
                <Hazard cam={cam} t={t} at={27.4} until={30.6} />
              </>
            ) : null}
          </svg>
          {t < 8 ? (
            <>
              <FlagPlaque cam={cam} t={t} iso="UA" name="UKRAINE" pos={[28.2, 50.9]} at={0.6} until={7.5} />
              <FlagPlaque cam={cam} t={t} iso="RU" name="RUSSIA" pos={[40.6, 52.6]} at={0.9} until={7.5} />
              <Pin cam={cam} t={t} pos={KYIV} title="AIR-RAID ALERT" sub="KYIV" at={2.6} until={7.4} />
            </>
          ) : null}
          {t > 7.8 && t < 15 ? <FlagPlaque cam={cam} t={t} iso="IL" name="ISRAEL" pos={[33.9, 33.0]} at={8.7} until={14.4} /> : null}
          {t > 14.8 && t < 22.6 ? (
            <>
              <GlitchTag cam={cam} t={t} pos={[47.5, 15.6]} text="NO-FLY ZONE" at={16.8} until={22.2} />
              <Pin cam={cam} t={t} pos={[40.2, 14.55]} title="BLOCKADE LINE" sub="ILLUSTRATIVE" at={18.6} until={22.2} />
            </>
          ) : null}
          {t > 22.4 ? (
            <>
              <FlagPlaque cam={cam} t={t} iso="PL" name="POLAND" pos={[16.4, 53.2]} at={23.9} until={30.6} />
              <GlitchTag cam={cam} t={t} pos={[21.0, 51.2]} text="CYBERATTACK" at={26.0} until={27.6} />
            </>
          ) : null}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* red edge wash during the alert */}
      <AbsoluteFill style={{opacity: Math.max(0, alertWash) * 0.6, boxShadow: 'inset 0 0 260px 60px rgba(220,20,45,.85)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.92) 0px, rgba(0,0,0,.55) 230px, rgba(0,0,0,0) 470px, rgba(0,0,0,0) 1150px, rgba(0,0,0,.65) 1920px)'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(0,0,0,.55)'}} />
      <div style={{position: 'absolute', top: 140, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
        <div style={{display: 'flex', alignItems: 'stretch'}}>
          <div style={{width: 7, background: '#FF3B4E'}} />
          <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 22, letterSpacing: 3, background: 'rgba(11,14,20,.85)', color: '#fff', padding: '8px 14px 7px'}}>TEST ANIMAȚII v2 · ILUSTRATIV</div>
        </div>
        {seg ? (
          <div style={{opacity: segA, fontFamily: FONT.mono, fontWeight: 700, fontSize: 19, letterSpacing: 2, background: '#fff', color: '#0b0e14', padding: '5px 12px 4px'}}>{seg.label}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const ACTION_TEST2_SECONDS = END;
