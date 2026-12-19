/**
 * War kit (user, 17 Dec 2026): simple map animations in the reference style, drawn better. No tables, charts or panels.
 * Missiles, attack drones, jets, warships, submarines, tankers, tanks, soldiers, lines, shock waves, war zones.
 * Everything is SVG and goes inside the map <svg>, after <V2Defs/> and <KitDefs/>. Vehicles are seen from above and
 * point to +x; only soldiers and submarines are seen from the side.
 * Only reported events explode; a threat is HitRings or an AttackLine.
 */
import React from 'react';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {getCountry, greatCircle, project, type Cam} from '../lib/geo';
import type {LonLat} from '../lib/types';
import {life, pathFor, type P} from '../v2/Treatments';

const DEG = 180 / Math.PI;
const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
};
const toD = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');

/** Arc-length sampler, so things move at an even speed. */
const measure = (pts: P[]) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const L = cum[cum.length - 1];
  const at = (d: number) => {
    const dd = clamp(d, 0, L);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dd) i++;
    const f = (dd - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    const a = pts[i - 1];
    const b = pts[i];
    return {x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), ang: Math.atan2(b.y - a.y, b.x - a.x)};
  };
  return {L, at};
};
/** Smooth screen route through lon/lat points. */
const route = (cam: Cam, path: LonLat[]): P[] => {
  const p = (path.length === 2 ? greatCircle(path[0], path[1], 40) : path).map((ll) => project(cam, ll)).filter((q) => q.z >= 0);
  if (path.length === 2 || p.length < 3) return p;
  const out: P[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < 14; k++) {
      const s = k / 14;
      const f = (m: number, n: number, o: number, q: number) => 0.5 * (2 * n + (o - m) * s + (2 * m - 5 * n + 4 * o - q) * s * s + (3 * n - m - 3 * o + q) * s * s * s);
      out.push({x: f(a.x, b.x, c.x, d.x), y: f(a.y, b.y, c.y, d.y)});
    }
  }
  out.push(p[p.length - 1]);
  return out;
};

// ================================================================ defs
export const KitDefs: React.FC = () => (
  <defs>
    <linearGradient id="k-steel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f7f9fb" />
      <stop offset=".5" stopColor="#c3cad2" />
      <stop offset="1" stopColor="#69727d" />
    </linearGradient>
    <linearGradient id="k-navy" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#b9c3ce" />
      <stop offset=".5" stopColor="#8391a0" />
      <stop offset="1" stopColor="#4a5765" />
    </linearGradient>
    <linearGradient id="k-olive" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#95a05a" />
      <stop offset=".5" stopColor="#6c7740" />
      <stop offset="1" stopColor="#3b4223" />
    </linearGradient>
    <linearGradient id="k-sub" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7b8996" />
      <stop offset=".45" stopColor="#36424e" />
      <stop offset="1" stopColor="#10171f" />
    </linearGradient>
    <linearGradient id="k-rust" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#c2523c" />
      <stop offset=".5" stopColor="#8f3324" />
      <stop offset="1" stopColor="#541a12" />
    </linearGradient>
    <linearGradient id="k-flame" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stopColor="#fffbe0" />
      <stop offset=".3" stopColor="#ffc14a" />
      <stop offset=".7" stopColor="#ff5a1f" stopOpacity=".8" />
      <stop offset="1" stopColor="#ff3b1f" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="k-fire">
      <stop offset="0" stopColor="#fffbe6" />
      <stop offset=".28" stopColor="#ffd35c" />
      <stop offset=".58" stopColor="#ff7a1f" stopOpacity=".95" />
      <stop offset=".82" stopColor="#c62312" stopOpacity=".6" />
      <stop offset="1" stopColor="#5a0d08" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-smoke">
      <stop offset="0" stopColor="#3b3836" stopOpacity=".85" />
      <stop offset=".6" stopColor="#2a2827" stopOpacity=".45" />
      <stop offset="1" stopColor="#1c1b1b" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-puff">
      <stop offset="0" stopColor="#fff" stopOpacity=".75" />
      <stop offset="1" stopColor="#dfe6ee" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="k-scorch">
      <stop offset="0" stopColor="#120806" stopOpacity=".85" />
      <stop offset=".6" stopColor="#1a0a07" stopOpacity=".4" />
      <stop offset="1" stopColor="#1a0a07" stopOpacity="0" />
    </radialGradient>
    <filter id="k-drop" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation={3.2} />
    </filter>
    <filter id="k-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation={8} />
    </filter>
  </defs>
);

// ================================================================ glyphs
const Missile: React.FC<{t: number}> = ({t}) => {
  const f = 1 + 0.18 * Math.sin(t * 63) + 0.1 * Math.sin(t * 101);
  return (
    <g>
      <path d={`M-29 -5 Q${-48 * f} -5 ${-70 * f} 0 Q${-48 * f} 5 -29 5 Z`} fill="url(#k-flame)" />
      <path d="M-30 -5 L-41 -15 L-33 -15 L-17 -5 Z M-30 5 L-41 15 L-33 15 L-17 5 Z" fill="#7a1420" stroke="#14070a" strokeWidth={1.1} strokeLinejoin="round" />
      <path d="M-2 -5 L-9 -12 L-4 -12 L8 -5 Z M-2 5 L-9 12 L-4 12 L8 5 Z" fill="#8f99a4" stroke="#14181d" strokeWidth={1} strokeLinejoin="round" />
      <path d="M-30 -5.6 L20 -5.6 Q32 -4.6 40 0 Q32 4.6 20 5.6 L-30 5.6 Z" fill="url(#k-steel)" stroke="#14181d" strokeWidth={1.3} />
      <path d="M20 -5.6 Q32 -4.6 40 0 Q32 4.6 20 5.6 Z" fill="#C8142C" stroke="#14181d" strokeWidth={1.1} />
      <path d="M-20 -5.6 V5.6 M11 -5.6 V5.6" stroke="#4b535c" strokeWidth={1.3} />
      <path d="M-26 -3 L24 -3" stroke="#fff" strokeWidth={1.4} opacity={0.8} strokeLinecap="round" />
    </g>
  );
};

const AttackDrone: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse cx={-21} cy={0} rx={2.2} ry={9 * Math.abs(Math.sin(t * 60)) + 2} fill="#dfe5ea" opacity={0.6} />
    <path d="M26 0 L8 -5 L-17 -25 L-20 -25 L-15 -4 L-18 0 L-15 4 L-20 25 L-17 25 L8 5 Z" fill="url(#k-steel)" stroke="#14181d" strokeWidth={1.4} strokeLinejoin="round" />
    <path d="M26 0 L10 -4.5 L-16 -3.4 L-16 3.4 L10 4.5 Z" fill="#68727c" stroke="#14181d" strokeWidth={1} />
    <path d="M26 0 L15 -3.2 L15 3.2 Z" fill="#C8142C" />
  </g>
);

const Jet: React.FC<{t: number}> = ({t}) => {
  const f = 1 + 0.2 * Math.sin(t * 70);
  return (
    <g>
      <path d={`M-30 -4.6 L${-48 * f} -2.4 L-30 -0.8 Z M-30 4.6 L${-48 * f} 2.4 L-30 0.8 Z`} fill="url(#k-flame)" />
      <path d="M44 0 Q35 -4.4 22 -5 L9 -8 L-9 -27 L-17 -27 L-13 -9 L-21 -8.5 L-31 -16 L-36 -15 L-31 -5 L-32 0 L-31 5 L-36 15 L-31 16 L-21 8.5 L-13 9 L-17 27 L-9 27 L9 8 L22 5 Q35 4.4 44 0 Z" fill="url(#k-navy)" stroke="#12171d" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M9 -8 L-9 -27 L-13 -27 L0 -7 Z" fill="#dbe2e9" opacity={0.5} />
      <path d="M-18 -4 L-31 -8 L-27 -3 Z M-18 4 L-31 8 L-27 3 Z" fill="#323c47" stroke="#12171d" strokeWidth={0.8} />
      <path d="M31 0 Q25 -3.2 15 -2.6 Q12 0 15 2.6 Q25 3.2 31 0 Z" fill="#20374f" stroke="#0b1119" strokeWidth={0.9} />
      <path d="M28 -0.8 Q23 -2 17 -1.6" stroke="#b7dbff" strokeWidth={1} fill="none" />
      <path d="M11 0 L-26 0" stroke="#3b4651" strokeWidth={1.1} />
    </g>
  );
};

const Warship: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M54 0 Q36 -11 12 -12 L-44 -11 Q-48 0 -44 11 L12 12 Q36 11 54 0 Z" fill="#26303b" stroke="#0d1218" strokeWidth={1.6} />
    <path d="M50 0 Q34 -9 12 -10 L-42 -9 Q-45 0 -42 9 L12 10 Q34 9 50 0 Z" fill="url(#k-navy)" />
    <circle cx={29} cy={0} r={4.6} fill="#56636f" stroke="#12181f" strokeWidth={1} />
    <path d="M31 0 L43 0" stroke="#12181f" strokeWidth={2.6} strokeLinecap="round" />
    <rect x={15} y={-4.5} width={8} height={9} fill="#5c6975" stroke="#12181f" strokeWidth={0.9} />
    <path d="M17.6 -4.5 V4.5 M20.3 -4.5 V4.5 M15 0 H23" stroke="#12181f" strokeWidth={0.7} />
    <path d="M12 -6 L4 -7.5 L-10 -7.5 L-10 7.5 L4 7.5 L12 6 Z" fill="#dde3e9" stroke="#12181f" strokeWidth={1.1} />
    <path d="M10 -4.5 L6 -5.5 L6 5.5 L10 4.5 Z" fill="#243648" />
    <rect x={-3} y={-3} width={6} height={6} fill="#8d99a5" stroke="#12181f" strokeWidth={0.9} />
    <rect x={-19} y={-5} width={7} height={10} fill="#5b6773" stroke="#12181f" strokeWidth={0.9} />
    <rect x={-27} y={-6.5} width={8} height={13} fill="#c7cfd7" stroke="#12181f" strokeWidth={1} />
    <circle cx={-36} cy={0} r={5.6} fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.9} />
    <path d="M-38 -2.4 V2.4 M-34 -2.4 V2.4 M-38 0 H-34" stroke="#fff" strokeWidth={1.1} />
  </g>
);

const TankerShip: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M60 0 Q52 -13 36 -14 L-52 -14 Q-57 0 -52 14 L36 14 Q52 13 60 0 Z" fill="#32100b" stroke="#130604" strokeWidth={1.6} />
    <path d="M56 0 Q49 -11 35 -12 L-50 -12 L-50 12 L35 12 Q49 11 56 0 Z" fill="url(#k-rust)" />
    <path d="M44 0 H-30" stroke="#e0b9a8" strokeWidth={2} />
    {[34, 20, 6, -8, -22].map((x) => (
      <g key={x}>
        <path d={`M${x} -9 V9`} stroke="#e0b9a8" strokeWidth={1} opacity={0.7} />
        <circle cx={x - 5} cy={-6} r={2.2} fill="#521a11" stroke="#e0b9a8" strokeWidth={0.6} />
        <circle cx={x - 5} cy={6} r={2.2} fill="#521a11" stroke="#e0b9a8" strokeWidth={0.6} />
      </g>
    ))}
    <rect x={-47} y={-10} width={13} height={20} fill="#f1f3f5" stroke="#12181f" strokeWidth={1} />
    <rect x={-37} y={-8} width={3} height={16} fill="#22384d" />
    <rect x={-45} y={-3} width={5} height={6} fill="#c8142c" />
  </g>
);

const Tank: React.FC<{t: number}> = ({t}) => {
  const tread = (t * 26) % 6;
  const track = (y: number) => (
    <g>
      <rect x={-31} y={y} width={62} height={9} rx={3.5} fill="#1b1e12" stroke="#0a0b06" strokeWidth={1} />
      {Array.from({length: 10}, (_, i) => (
        <path key={i} d={`M${-29 + ((i * 6 + 60 - tread) % 60)} ${y + 1} v7`} stroke="#545a3c" strokeWidth={1.6} />
      ))}
    </g>
  );
  return (
    <g strokeLinejoin="round">
      {track(-20)}
      {track(11)}
      <path d="M-30 -13 L25 -13 L32 -8 L32 8 L25 13 L-30 13 Z" fill="url(#k-olive)" stroke="#12140a" strokeWidth={1.4} />
      <path d="M-27 -9 H-17 M-27 -4 H-17 M-27 1 H-17 M-27 6 H-17" stroke="#272c15" strokeWidth={1.6} />
      <path d="M14 -2.2 H52 V2.2 H14 Z" fill="#4d552c" stroke="#12140a" strokeWidth={1.1} />
      <rect x={44} y={-3.6} width={9} height={7.2} rx={1.5} fill="#343a1d" stroke="#12140a" strokeWidth={1} />
      <path d="M17 -4 L10 -10 L-9 -11 L-15 -6 L-15 6 L-9 11 L10 10 L17 4 Z" fill="#828d4b" stroke="#12140a" strokeWidth={1.4} />
      <path d="M10 -10 L-9 -11 L-15 -6 L-11 -5 L-6 -8 L9 -7 Z" fill="#b3bd78" opacity={0.65} />
      <circle cx={-3} cy={4} r={4} fill="#56602f" stroke="#12140a" strokeWidth={1} />
    </g>
  );
};

/** Side view, walks to +x. `phase` drives the legs. */
const SoldierGlyph: React.FC<{phase: number; color?: string}> = ({phase, color = '#59633a'}) => {
  const s = Math.sin(phase);
  const leg = (k: number, shade: string) => {
    const a = k * 0.55;
    const kx = Math.sin(a) * 9;
    const ky = Math.cos(a) * 9;
    const b = a - (k < 0 ? 0.75 : 0.15);
    const fx = kx + Math.sin(b) * 9;
    const fy = ky + Math.cos(b) * 9;
    return (
      <g>
        <path d={`M0 0 L${kx} ${ky} L${fx} ${fy}`} stroke="#0b0d07" strokeWidth={7.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M0 0 L${kx} ${ky} L${fx} ${fy}`} stroke={shade} strokeWidth={5.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${fx - 1.5} ${fy} L${fx + 4.5} ${fy + 0.6}`} stroke="#15170e" strokeWidth={4.4} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(0 ${-Math.abs(Math.cos(phase)) * 1.8})`}>
      {leg(-s, '#3c4427')}
      {leg(s, color)}
      <rect x={-11} y={-19} width={8} height={14} rx={3} fill="#3a4024" stroke="#0b0d07" strokeWidth={1.1} />
      <path d="M-5 -19 Q0 -22 6 -19 L6 1 Q0 3 -5 1 Z" fill={color} stroke="#0b0d07" strokeWidth={1.2} />
      <path d="M-3 -16 H6 V-7 H-3 Z" fill="#424a2a" />
      <path d="M-4 -6 L20 -14" stroke="#0b0d07" strokeWidth={4.4} strokeLinecap="round" />
      <path d="M-3 -6.4 L19 -13.7" stroke="#3b3f44" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M2 -16 L6 -8 L11 -11" stroke="#0b0d07" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 -16 L6 -8 L11 -11" stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={1.5} cy={-25} r={4.8} fill="#c99b77" stroke="#0b0d07" strokeWidth={1.1} />
      <path d="M-5 -25 Q-5 -33 2 -33 Q8 -32.5 8 -27 L9.5 -26.2 L-5 -25 Z" fill={color} stroke="#0b0d07" strokeWidth={1.2} strokeLinejoin="round" />
    </g>
  );
};

const SubGlyph: React.FC<{t: number}> = ({t}) => (
  <g strokeLinejoin="round">
    <path d="M-58 -3 L-72 -15 L-63 -15 L-48 -4 Z M-58 3 L-72 15 L-63 15 L-48 4 Z" fill="#222c36" stroke="#080c11" strokeWidth={1.2} />
    <ellipse cx={-71} cy={0} rx={2.6} ry={4 + 9 * Math.abs(Math.sin(t * 22))} fill="#b98a3d" stroke="#3b2a0d" strokeWidth={0.9} />
    <path d="M-68 0 Q-54 -12 -20 -13 L36 -13 Q62 -12 66 0 Q62 12 36 13 L-20 13 Q-54 12 -68 0 Z" fill="url(#k-sub)" stroke="#080c11" strokeWidth={1.6} />
    <path d="M6 -12.5 L10 -28 L30 -28 L33 -12.5 Z" fill="#3c4955" stroke="#080c11" strokeWidth={1.5} />
    <path d="M17 -28 V-38 H23 M26 -28 V-35" stroke="#93a1ae" strokeWidth={2.2} fill="none" />
    <path d="M2 -22 H11 M30 -22 H39" stroke="#222c36" strokeWidth={3.4} strokeLinecap="round" />
    <path d="M-46 -6 Q0 -11 52 -6" stroke="#b5c3d0" strokeWidth={1.8} fill="none" opacity={0.7} strokeLinecap="round" />
    {[-30, -20, -10].map((x) => (
      <circle key={x} cx={x} cy={-8.4} r={1.9} fill="#0f151b" stroke="#7c8a97" strokeWidth={0.6} />
    ))}
  </g>
);

// ================================================================ explosion + shock wave
/** Flash, rolling fireball, two ground shock rings, sparks, rising smoke, then a small burning scorch mark. `size` 1 ≈ a city strike. */
export const Blast: React.FC<{p: P; q: number; size?: number; seed?: number; air?: boolean}> = ({p, q, size = 1, seed = 1, air}) => {
  if (q < 0) return null;
  const ring = (d: number, dur: number, r: number, w: number, c: string) => {
    const s = prog(q, d, d + dur);
    if (s <= 0 || s >= 1) return null;
    const e = easeOut(s);
    return (
      <g>
        <ellipse rx={12 + r * e} ry={(12 + r * e) * 0.6} fill="none" stroke={c} strokeWidth={w * 3 * (1 - s)} opacity={0.22 * (1 - s)} />
        <ellipse rx={12 + r * e} ry={(12 + r * e) * 0.6} fill="none" stroke={c} strokeWidth={w * (1 - s) + 0.5} opacity={0.95 * (1 - s)} />
      </g>
    );
  };
  const flash = 1 - prog(q, 0, 0.16);
  const ember = air ? 0 : prog(q, 0.5, 0.9);
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${size})`}>
      {air ? null : <ellipse rx={46} ry={28} fill="url(#k-scorch)" opacity={prog(q, 0.05, 0.4)} />}
      {ring(0, 0.95, 190, 7, '#fff')}
      {ring(0.14, 1.05, 130, 5, '#FFC98A')}
      {Array.from({length: 7}, (_, i) => {
        const b = 0.22 + i * 0.09;
        const s = prog(q, b, b + 2.1);
        if (s <= 0 || s >= 1) return null;
        return <circle key={`s${i}`} cx={(rnd(i, seed) - 0.5) * 34 + 26 * s} cy={-14 - 92 * easeOut(s) * (0.6 + 0.4 * rnd(i, 5))} r={14 + 32 * s} fill="url(#k-smoke)" opacity={Math.min(1, s * 6) * (1 - s)} />;
      })}
      {Array.from({length: 8}, (_, i) => {
        const b = rnd(i, seed + 2) * 0.1;
        const s = prog(q, b, b + 0.75);
        if (s <= 0 || s >= 1) return null;
        const a = rnd(i, seed + 7) * Math.PI * 2;
        const d = 34 * easeOut(s) * (0.4 + rnd(i, 9));
        return <circle key={`f${i}`} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.65 - 24 * s} r={(17 + 20 * rnd(i, 3)) * (0.5 + easeOut(s) * 0.7)} fill="url(#k-fire)" opacity={1 - s * s} />;
      })}
      {Array.from({length: 13}, (_, i) => {
        const s = prog(q, 0, 0.5 + 0.3 * rnd(i, 4));
        if (s <= 0 || s >= 1) return null;
        const a = -Math.PI * (0.05 + 0.9 * rnd(i, seed + 11));
        const r1 = (60 + 95 * rnd(i, 6)) * easeOut(s);
        const g = 70 * s * s;
        return <line key={`k${i}`} x1={Math.cos(a) * r1 * 0.84} y1={Math.sin(a) * r1 * 0.84 + g * 0.8} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1 + g} stroke="#FFD98A" strokeWidth={2.6 * (1 - s) + 0.6} strokeLinecap="round" opacity={1 - s} />;
      })}
      {flash > 0 ? <circle r={24 + 62 * (1 - flash)} fill="#fff" opacity={flash} /> : null}
      {ember > 0 ? <ellipse rx={11 + 1.6 * Math.sin(q * 17)} ry={8.5 + 1.4 * Math.sin(q * 23)} cy={-2} fill="url(#k-fire)" opacity={ember} /> : null}
    </g>
  );
};

/** A test missile falling into the sea: water column and ripples, no fire. */
export const Splash: React.FC<{p: P; q: number; size?: number}> = ({p, q, size = 1}) => {
  if (q < 0) return null;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${size})`}>
      {[0, 0.25, 0.5].map((d) => {
        const s = prog(q, d, d + 1.5);
        return s > 0 && s < 1 ? <ellipse key={d} rx={14 + 120 * easeOut(s)} ry={(14 + 120 * easeOut(s)) * 0.5} fill="none" stroke="#dff1ff" strokeWidth={5 * (1 - s) + 0.5} opacity={1 - s} /> : null;
      })}
      {Array.from({length: 16}, (_, i) => {
        const s = prog(q, 0, 0.7 + 0.4 * rnd(i, 2));
        if (s <= 0 || s >= 1) return null;
        const up = (50 + 75 * rnd(i, 3)) * Math.sin(Math.PI * s);
        return <circle key={i} cx={(rnd(i) - 0.5) * 70 * s} cy={-up} r={(12 + 8 * rnd(i, 4)) * (1 - 0.5 * s)} fill="url(#k-puff)" opacity={1 - s * s} />;
      })}
    </g>
  );
};

// ================================================================ missiles and drones
/** One strike per target: launch flash, thick fading smoke trail, ground shadow, then `Blast`. */
export const Strikes: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat[]; at: number; until: number; kind?: 'missile' | 'drone'; dur?: number; stagger?: number; size?: number; scale?: number; arc?: number; splash?: boolean; air?: boolean}> = ({cam, t, from, to, at, until, kind = 'missile', dur = 1.2, stagger = 0.28, size = 1, scale = 1, arc = 0.42, splash, air}) => {
  if (t < at || t > until) return null;
  const out = 1 - prog(t, until - 0.35, until);
  const a = project(cam, from);
  if (a.z < 0) return null;
  const drone = kind === 'drone';
  const lf = t - at;
  return (
    <g opacity={out}>
      {lf < 0.9 ? <circle cx={a.x} cy={a.y} r={10 + 26 * easeOut(prog(lf, 0, 0.9))} fill="url(#k-puff)" opacity={1 - prog(lf, 0.2, 0.9)} /> : null}
      {to.map((target, i) => {
        const t0 = at + i * stagger;
        const ground = greatCircle(from, target, 44).map((ll) => project(cam, ll));
        if (ground.some((g) => g.z < 0)) return null;
        const end = ground[ground.length - 1];
        const L = Math.hypot(end.x - a.x, end.y - a.y);
        const lift = drone ? 16 : Math.min(210, L * arc);
        const path = measure(ground.map((g, k) => ({x: g.x, y: g.y - lift * Math.sin((Math.PI * k) / 44)})));
        const raw = prog(t, t0, t0 + dur);
        const s = drone ? raw : 0.55 * raw + 0.45 * raw * raw;
        const h = path.at(path.L * s);
        const g = ground[Math.round(s * 44)];
        const q = t - t0 - dur;
        const trailLife = 1 - prog(q, 0, 1.1);
        const n = drone ? 0 : 26;
        return (
          <g key={i}>
            {raw > 0 && trailLife > 0
              ? Array.from({length: n}, (_, k) => {
                  const back = s - (k + 1) * 0.026;
                  if (back < 0) return null;
                  const c = path.at(path.L * back);
                  const age = k / n;
                  return <circle key={k} cx={c.x + (rnd(k, i) - 0.5) * 6 * age} cy={c.y + (rnd(k, i + 3) - 0.5) * 6 * age} r={(4.5 + 11 * age) * scale} fill="url(#k-puff)" opacity={0.85 * (1 - age) * trailLife} />;
                })
              : null}
            {drone && raw > 0 && raw < 1 ? <line x1={path.at(path.L * Math.max(0, s - 0.25)).x} y1={path.at(path.L * Math.max(0, s - 0.25)).y} x2={h.x} y2={h.y} stroke="#fff" strokeWidth={2.4} strokeDasharray="3 8" strokeLinecap="round" opacity={0.7} /> : null}
            {raw > 0 && raw < 1 ? (
              <>
                <ellipse cx={g.x} cy={g.y} rx={20 * scale} ry={6 * scale} fill="#000" opacity={0.35} filter="url(#k-drop)" />
                <g transform={`translate(${h.x} ${h.y}) rotate(${h.ang * DEG}) scale(${scale})`}>{drone ? <AttackDrone t={t + i} /> : <Missile t={t + i} />}</g>
              </>
            ) : null}
            {splash ? <Splash p={end} q={q} size={size} /> : <Blast p={end} q={q} size={size * (0.88 + 0.2 * rnd(i, 8))} seed={i + 1} air={air} />}
          </g>
        );
      })}
    </g>
  );
};

// ================================================================ war zone (real territory, user reference 17 Dec)
/** Approximate line of contact in Ukraine, north to south-west (simplified, not a military map: refresh it before each episode). */
export const UA_FRONT: LonLat[] = [
  [38.05, 50.0], [37.8, 49.75], [37.75, 49.45], [37.85, 49.2], [37.95, 48.95], [37.85, 48.75], [37.7, 48.55], [37.5, 48.45], [37.1, 48.42], [36.95, 48.26], [36.8, 48.1], [36.5, 47.92], [36.12, 47.76],
  [35.9, 47.62], [35.45, 47.45], [35.0, 47.48], [34.55, 47.52], [34.1, 47.4], [33.75, 47.12], [33.35, 46.8], [32.95, 46.7], [32.6, 46.6], [32.2, 46.52], [31.5, 46.5],
];
/** Everything on the Russian side of the line (clipped to the country, so the real border and coast stay exact). */
const UA_FAR_SIDE: LonLat[] = [[31.6, 44.0], [41.5, 44.0], [41.5, 50.6]];

/** Occupied / attacked territory: the flag stays visible under a red tint, red line along the front and the real border. */
export const FrontZone: React.FC<{cam: Cam; t: number; at: number; until: number; iso?: string; front?: LonLat[]; far?: LonLat[]; id?: string}> = ({cam, t, at, until, iso = 'UA', front = UA_FRONT, far = UA_FAR_SIDE, id = 'ua'}) => {
  const a = life(t, at, until, 0.15, 0.35);
  if (a <= 0) return null;
  const c = getCountry(iso);
  const land = c ? pathFor(cam)(c.feature) : null;
  if (!land) return null;
  const line = front.map((ll) => project(cam, ll));
  const rest = far.map((ll) => project(cam, ll));
  if ([...line, ...rest].some((p) => p.z < 0)) return null;
  const zone = `${toD([...line, ...rest])}Z`;
  const xs = [...line, ...rest].map((p) => p.x);
  const x1 = Math.max(...xs);
  const x0 = Math.min(...xs);
  const s = easeInOut(prog(t, at, at + 0.9)); // the red spreads from the attacker's side to the front line
  const edge = lerp(x1, x0 - 20, s);
  const beat = 0.5 + 0.5 * Math.sin((t - at) * 4);
  return (
    <g opacity={a}>
      <defs>
        <clipPath id={`fz-land-${id}`}>
          <path d={land} />
        </clipPath>
        <clipPath id={`fz-zone-${id}`}>
          <path d={zone} />
        </clipPath>
        <clipPath id={`fz-wipe-${id}`}>
          <rect x={edge} y={-4000} width={9000} height={9000} />
        </clipPath>
      </defs>
      <g clipPath={`url(#fz-wipe-${id})`}>
        <g clipPath={`url(#fz-land-${id})`}>
          <path d={zone} fill="#C4121F" opacity={0.6 + 0.07 * beat} />
          <path d={toD(line)} fill="none" stroke="#FF1F38" strokeWidth={18} opacity={0.35 + 0.25 * beat} filter="url(#k-glow)" strokeLinejoin="round" />
          <path d={toD(line)} fill="none" stroke="#FF2E45" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <g clipPath={`url(#fz-zone-${id})`}>
          <path d={land} fill="none" stroke="#FF2E45" strokeWidth={3.4} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
};

/** Thin rings opening slowly from a city or ship, with a small pin: the place that is hit or under pressure. */
export const HitRings: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number; r?: number; pin?: boolean}> = ({cam, t, pos, at, until, r = 125, pin = true}) => {
  const a = life(t, at, until, 0.2, 0.35);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.35));
  return (
    <g opacity={a}>
      {[0, 1, 2].map((i) => {
        const u = (t - at) / 2.1 - i / 3;
        if (u < 0) return null;
        const f = u % 1;
        return (
          <g key={i} opacity={Math.min(1, f * 8) * (1 - f)}>
            <circle cx={p.x} cy={p.y} r={10 + r * f} fill="none" stroke="#FF2E45" strokeWidth={12} opacity={0.25} filter="url(#k-drop)" />
            <circle cx={p.x} cy={p.y} r={10 + r * f} fill="#FF2E45" fillOpacity={0.05} stroke="#FF6A78" strokeWidth={3.6} />
          </g>
        );
      })}
      {pin ? (
        <g transform={`translate(${p.x} ${p.y}) scale(${k})`}>
          <ellipse cx={2} cy={1} rx={9} ry={3.5} fill="#000" opacity={0.5} />
          <path d="M0 0 C-5 -11 -14 -17 -14 -28 A14 14 0 1 1 14 -28 C14 -17 5 -11 0 0 Z" fill="#fff" stroke="#0b0e14" strokeWidth={1.6} />
          <circle cx={0} cy={-28} r={6.2} fill="#D7142B" />
        </g>
      ) : null}
    </g>
  );
};

/** Red wash over a country that keeps its flag (hacked, hit): swells on the word and fades back. */
export const TintPulse: React.FC<{cam: Cam; t: number; iso: string; at: number; until: number}> = ({cam, t, iso, at, until}) => {
  const a = life(t, at, until, 0.3, 0.7);
  if (a <= 0) return null;
  const c = getCountry(iso);
  const d = c ? pathFor(cam)(c.feature) : null;
  if (!d) return null;
  const b = 0.5 + 0.5 * Math.cos((t - at) * 5);
  return (
    <g opacity={a}>
      <path d={d} fill="#E0122C" opacity={0.3 + 0.2 * b} />
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={10} opacity={0.35} filter="url(#k-glow)" />
      <path d={d} fill="none" stroke="#FF4558" strokeWidth={2.6} />
    </g>
  );
};

// ================================================================ lines
/** Glowing line that shoots from A to B with a bright head, then keeps flowing. Red = attack, white = order or move. */
export const AttackLine: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; until: number; dur?: number; color?: string; bend?: number; arrow?: boolean}> = ({cam, t, from, to, at, until, dur = 0.7, color = '#FF2E45', bend = 0.18, arrow = true}) => {
  const a = life(t, at, until, 0.12, 0.35);
  if (a <= 0) return null;
  const pa = project(cam, from);
  const pb = project(cam, to);
  if (pa.z < 0 || pb.z < 0) return null;
  const dx = pb.x - pa.x;
  const dy = pb.y - pa.y;
  const side = dx >= 0 ? 1 : -1; // bulge upwards
  const pts = Array.from({length: 49}, (_, i) => {
    const u = i / 48;
    const h = Math.sin(Math.PI * u) * bend * side;
    return {x: pa.x + dx * u + dy * h, y: pa.y + dy * u - dx * h};
  });
  const s = easeInOut(prog(t, at, at + dur));
  const m = measure(pts);
  const h = m.at(m.L * s);
  const seg = toD(pts.slice(0, Math.max(1, Math.floor(s * 48)) + 1).concat([h]));
  const flow = ((t - at - dur) * 0.75) % 1;
  const f = m.at(m.L * flow);
  return (
    <g opacity={a}>
      <path d={seg} fill="none" stroke={color} strokeWidth={14} opacity={0.35} filter="url(#k-glow)" strokeLinecap="round" />
      <path d={seg} fill="none" stroke="#05070b" strokeWidth={6.5} opacity={0.45} strokeLinecap="round" />
      <path d={seg} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
      <path d={seg} fill="none" stroke="#fff" strokeWidth={1.4} opacity={0.75} strokeDasharray="14 18" strokeDashoffset={-(t - at) * 90} strokeLinecap="round" />
      <circle cx={pa.x} cy={pa.y} r={7} fill={color} stroke="#fff" strokeWidth={2.4} />
      {arrow ? <path d="M15 0 L-9 -11 L-4 0 L-9 11 Z" transform={`translate(${h.x} ${h.y}) rotate(${h.ang * DEG})`} fill={color} stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" /> : null}
      {t > at + dur ? <circle cx={f.x} cy={f.y} r={5} fill="#fff" opacity={Math.min(1, flow * 6, (1 - flow) * 6)} /> : null}
    </g>
  );
};

// ================================================================ vehicles
export type UnitKind = 'jet' | 'warship' | 'tanker' | 'tank' | 'drone';
/** Vehicle moving along a route: contrail, wake or dust behind it, soft shadow under it. */
export const Unit: React.FC<{cam: Cam; t: number; kind: UnitKind; path: LonLat[]; at: number; until: number; dur: number; scale?: number; burnAt?: number}> = ({cam, t, kind, path, at, until, dur, scale = 1, burnAt}) => {
  const a = life(t, at, until, 0.25, 0.35);
  if (a <= 0) return null;
  const pts = route(cam, path);
  if (pts.length < 2) return null;
  const m = measure(pts);
  const p = prog(t, at, at + dur);
  const s = kind === 'jet' || kind === 'drone' ? p : 1 - Math.pow(1 - p, 1.8);
  const h = m.at(m.L * s);
  const sea = kind === 'warship' || kind === 'tanker';
  const stern = (kind === 'tanker' ? 52 : 44) * scale;
  const lift = kind === 'jet' ? 26 : kind === 'drone' ? 16 : 5;
  const moving = 1 - prog(p, 0.85, 1);
  const bob = sea ? Math.sin(t * 2.2 + path[0][0]) * 1.2 : 0;
  return (
    <g opacity={a}>
      {kind === 'jet' ? (
        [-5, 5].map((o) => {
          const n = 22;
          const nx = -Math.sin(h.ang) * o * scale;
          const ny = Math.cos(h.ang) * o * scale;
          const tail = Array.from({length: n + 1}, (_, k) => m.at(m.L * s - 30 * scale - k * 11));
          return tail.slice(0, -1).map((c, k) => <line key={`${o}${k}`} x1={c.x + nx} y1={c.y + ny} x2={tail[k + 1].x + nx} y2={tail[k + 1].y + ny} stroke="#fff" strokeWidth={2.6 + k * 0.12} opacity={0.75 * (1 - k / n) * prog(s, 0, 0.12)} strokeLinecap="round" />);
        })
      ) : null}
      {sea
        ? Array.from({length: 14}, (_, k) => {
            const d = m.L * s - stern - k * 9 * scale;
            if (d < 0) return null;
            const c = m.at(d);
            const w = (6 + k * 2.3) * scale;
            const n2 = m.at(Math.max(0, d - 9 * scale));
            const w2 = w + 2.3 * scale;
            const nx = -Math.sin(c.ang) * w;
            const ny = Math.cos(c.ang) * w;
            const o = (0.35 + 0.35 * moving) * (1 - k / 14);
            return (
              <g key={k} opacity={o}>
                <circle cx={c.x} cy={c.y} r={(5 + k * 0.6) * scale} fill="url(#k-puff)" />
                <line x1={c.x + nx} y1={c.y + ny} x2={n2.x - Math.sin(n2.ang) * w2} y2={n2.y + Math.cos(n2.ang) * w2} stroke="#eaf4ff" strokeWidth={3 * scale} strokeLinecap="round" />
                <line x1={c.x - nx} y1={c.y - ny} x2={n2.x + Math.sin(n2.ang) * w2} y2={n2.y - Math.cos(n2.ang) * w2} stroke="#eaf4ff" strokeWidth={3 * scale} strokeLinecap="round" />
              </g>
            );
          })
        : null}
      {kind === 'tank'
        ? Array.from({length: 8}, (_, k) => {
            const u = (t * 1.6 + k / 8) % 1;
            const c = m.at(Math.max(0, m.L * s - (30 + 46 * u) * scale));
            return <circle key={k} cx={c.x + (rnd(k) - 0.5) * 26 * scale} cy={c.y - 8 * u + (rnd(k, 2) - 0.5) * 20 * scale} r={(6 + 12 * u) * scale} fill="#b9a27a" opacity={0.32 * (1 - u) * moving} />;
          })
        : null}
      <g transform={`translate(${h.x} ${h.y + lift * scale}) rotate(${h.ang * DEG}) scale(${scale})`} opacity={0.5} filter="url(#k-drop)">
        {kind === 'jet' ? <path d="M44 0 L9 -8 L-13 -26 L-32 -14 L-32 14 L-13 26 L9 8 Z" fill="#000" /> : kind === 'drone' ? <path d="M26 0 L-18 -24 L-15 0 L-18 24 Z" fill="#000" /> : <rect x={sea ? -52 : -32} y={sea ? -12 : -19} width={sea ? 104 : 66} height={sea ? 24 : 38} rx={9} fill="#000" />}
      </g>
      <g transform={`translate(${h.x} ${h.y + bob}) rotate(${h.ang * DEG}) scale(${scale})`}>
        {kind === 'jet' ? <Jet t={t} /> : kind === 'warship' ? <Warship /> : kind === 'tanker' ? <TankerShip /> : kind === 'drone' ? <AttackDrone t={t} /> : <Tank t={p < 1 ? t : at + dur} />}
      </g>
      {burnAt !== undefined ? <Blast p={h} q={t - burnAt} size={0.62} seed={4} /> : null}
    </g>
  );
};

/** Squad of soldiers walking in two loose files along a route. Stops and stands when it arrives. */
export const Squad: React.FC<{cam: Cam; t: number; path: LonLat[]; at: number; until: number; dur: number; count?: number; scale?: number; color?: string}> = ({cam, t, path, at, until, dur, count = 6, scale = 1, color}) => {
  const a = life(t, at, until, 0.3, 0.35);
  if (a <= 0) return null;
  const pts = route(cam, path);
  if (pts.length < 2) return null;
  const m = measure(pts);
  const p = prog(t, at, at + dur);
  const flip = pts[pts.length - 1].x < pts[0].x;
  const men = Array.from({length: count}, (_, i) => {
    const row = i % 2;
    const c = m.at(m.L * (0.3 + 0.7 * p) - Math.floor(i / 2) * 36 * scale - row * 16 * scale);
    return {i, x: c.x, y: c.y + (row ? 15 : -11) * scale, grow: easeOutBack(prog(t, at + i * 0.05, at + i * 0.05 + 0.3))};
  }).sort((u, w) => u.y - w.y);
  return (
    <g opacity={a}>
      {men.map(({i, x, y, grow}) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale * grow} ${scale * grow})`}>
          <ellipse cx={0} cy={18} rx={13} ry={4} fill="#000" opacity={0.45} />
          <SoldierGlyph phase={p < 1 ? (t - at) * 9 + i * 1.4 : 0.45} color={color} />
        </g>
      ))}
    </g>
  );
};

/** Submarine under the surface: tinted by the water, sonar rings, bubbles. */
export const Submarine: React.FC<{cam: Cam; t: number; path: LonLat[]; at: number; until: number; dur: number; scale?: number}> = ({cam, t, path, at, until, dur, scale = 1}) => {
  const a = life(t, at, until, 0.4, 0.35);
  if (a <= 0) return null;
  const pts = route(cam, path);
  if (pts.length < 2) return null;
  const m = measure(pts);
  const h = m.at(m.L * easeInOut(prog(t, at, at + dur)));
  const flip = pts[pts.length - 1].x < pts[0].x;
  const tilt = (flip ? Math.atan2(-Math.sin(h.ang), -Math.cos(h.ang)) : h.ang) * DEG * 0.35;
  const dir = flip ? -1 : 1;
  return (
    <g opacity={a}>
      {[0, 0.5].map((o) => {
        const u = ((t - at) * 0.55 + o) % 1;
        return <ellipse key={o} cx={h.x} cy={h.y} rx={(40 + 130 * u) * scale} ry={(20 + 70 * u) * scale} fill="none" stroke="#8fd0ff" strokeWidth={2.6 * (1 - u) + 0.4} opacity={0.75 * (1 - u)} />;
      })}
      <ellipse cx={h.x} cy={h.y + 24 * scale} rx={70 * scale} ry={12 * scale} fill="#000" opacity={0.45} filter="url(#k-drop)" />
      <g transform={`translate(${h.x} ${h.y + Math.sin(t * 1.8) * 2}) rotate(${tilt}) scale(${dir * scale} ${scale})`}>
        <SubGlyph t={t} />
        <path d="M-68 0 Q-54 -12 -20 -13 L36 -13 Q62 -12 66 0 Q62 12 36 13 L-20 13 Q-54 12 -68 0 Z" fill="#1d6fc4" opacity={0.2} />
      </g>
      {Array.from({length: 9}, (_, i) => {
        const u = (t * 0.7 + rnd(i)) % 1;
        return <circle key={i} cx={h.x - dir * (76 + 46 * u + 10 * rnd(i, 2)) * scale} cy={h.y + (rnd(i, 3) - 0.5) * 18 * scale - 16 * u} r={(1.6 + 2.6 * rnd(i, 4)) * scale} fill="none" stroke="#cfeaff" strokeWidth={1.3} opacity={0.8 * (1 - u)} />;
      })}
    </g>
  );
};
