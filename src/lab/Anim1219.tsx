/** Small map drawings for Ep1219 (simple reference style, no panels or charts) + the hook trio. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp, easeInOut, easeOut, easeOutBack, prog} from '../lib/anim';
import {project, type Cam} from '../lib/geo';
import type {LonLat} from '../lib/types';
import {life} from '../v2/Treatments';

type Base = {cam: Cam; t: number; pos: LonLat; at: number; until: number; scale?: number; dx?: number; dy?: number};

const Pop: React.FC<Base & {children: React.ReactNode}> = ({cam, t, pos, at, until, scale = 1, dx = 0, dy = 0, children}) => {
  const a = life(t, at, until, 0.15, 0.35);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.4)) * scale;
  return (
    <g opacity={a} transform={`translate(${p.x + dx} ${p.y + dy}) scale(${k})`}>
      <ellipse cx={0} cy={4} rx={52} ry={12} fill="#000" opacity={0.45} filter="url(#k-drop)" />
      {children}
    </g>
  );
};

/** Padlock over the hacked place: closes in white, turns red and springs open on `openAt`. */
export const Lock: React.FC<Base & {openAt: number}> = ({openAt, ...b}) => {
  const o = easeOutBack(prog(b.t, openAt, openAt + 0.4));
  const red = prog(b.t, openAt - 0.1, openAt + 0.2);
  const shake = b.t < openAt && b.t > openAt - 0.6 ? Math.sin(b.t * 70) * 3 : 0;
  return (
    <Pop {...b}>
      <circle cy={-46} r={78} fill="#FF2E45" opacity={0.3 * red} filter="url(#k-glow)" />
      <g transform={`translate(${shake} 0)`} strokeLinejoin="round">
        <g transform={`rotate(${-34 * o} -22 -54) translate(0 ${-7 * o})`}>
          <path d="M-22 -50 V-72 A22 22 0 0 1 22 -72 V-50" fill="none" stroke="#0c1118" strokeWidth={17} strokeLinecap="butt" />
          <path d="M-22 -50 V-72 A22 22 0 0 1 22 -72 V-50" fill="none" stroke="#dfe5eb" strokeWidth={11} />
        </g>
        <rect x={-38} y={-54} width={76} height={58} rx={10} fill={red > 0.5 ? '#D7142B' : '#f2f5f8'} stroke="#0c1118" strokeWidth={3} />
        <rect x={-33} y={-50} width={66} height={9} rx={4} fill="#fff" opacity={0.35} />
        <circle cy={-30} r={7.5} fill="#0c1118" />
        <path d="M-3.6 -28 L-5.6 -11 H5.6 L3.6 -28 Z" fill="#0c1118" />
      </g>
    </Pop>
  );
};

/** Fan of banknotes. */
export const Cash: React.FC<Base> = (b) => (
  <Pop {...b}>
    {[-15, 0, 15].map((r, i) => (
      <g key={r} transform={`rotate(${r * easeOut(prog(b.t, b.at + 0.15, b.at + 0.6))} 0 20)`}>
        <rect x={-50} y={-62} width={100} height={52} rx={5} fill={['#8f6a3f', '#a77d4b', '#c39a63'][i]} stroke="#1a130a" strokeWidth={2.4} />
        <rect x={-44} y={-56} width={88} height={40} rx={3} fill="none" stroke="#f6e7cb" strokeWidth={1.6} opacity={0.8} />
        <circle cy={-36} r={13} fill="#f6e7cb" opacity={0.9} />
        <path d="M3.5 -43 Q-6 -46 -5 -39.5 Q-4 -36 1 -36 Q6 -35 5 -30.5 Q3 -26 -5 -29 M0 -47 V-25" stroke="#5d3f1c" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </g>
    ))}
  </Pop>
);

/** Emergency box: water and cans. */
export const Crate: React.FC<Base> = (b) => (
  <Pop {...b}>
    <g stroke="#0c1118" strokeWidth={2.4} strokeLinejoin="round">
      <path d="M-34 -42 V-72 Q-34 -80 -28 -83 V-92 H-16 V-83 Q-10 -80 -10 -72 V-42 Z" fill="#7cc4f2" />
      <path d="M-34 -66 H-10 V-54 H-34 Z" fill="#fff" />
      <rect x={-5} y={-72} width={21} height={32} rx={3} fill="#d9dee3" />
      <rect x={-5} y={-65} width={21} height={17} fill="#C8142C" />
      <rect x={19} y={-64} width={19} height={24} rx={3} fill="#d9dee3" />
      <rect x={19} y={-59} width={19} height={12} fill="#2f8f4e" />
      <path d="M-48 -44 H48 L43 2 H-43 Z" fill="#b98a52" />
      <path d="M-46 -29 H46 M-45 -14 H45" stroke="#6d4c25" strokeWidth={2.6} />
      <path d="M-7 -30 H7 V-24 H13 V-10 H7 V-4 H-7 V-10 H-13 V-24 H-7 Z" fill="#fff" strokeWidth={1.6} transform="translate(0 -4)" />
    </g>
  </Pop>
);

/** Concrete bomb shelter with a steel door. */
export const Shelter: React.FC<Base> = (b) => (
  <Pop {...b}>
    <g stroke="#0c1118" strokeLinejoin="round">
      <path d="M-58 4 Q-56 -46 0 -50 Q56 -46 58 4 Z" fill="#6f7d55" strokeWidth={2.6} />
      <path d="M-52 -8 Q-44 -38 -4 -43" stroke="#a8b68a" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M-30 4 V-20 Q-30 -35 0 -35 Q30 -35 30 -20 V4 Z" fill="#c9ced3" strokeWidth={2.6} />
      <path d="M-19 4 V-18 Q-19 -26 0 -26 Q19 -26 19 -18 V4 Z" fill="#38424d" strokeWidth={2} />
      <path d="M0 -25 V4" strokeWidth={1.8} />
      <circle cx={-5} cy={-9} r={2} fill="#ffd35c" strokeWidth={0.8} />
      <circle cx={5} cy={-9} r={2} fill="#ffd35c" strokeWidth={0.8} />
    </g>
  </Pop>
);

/** Zig-zag trench line dug along the ground (schematic: the report does not give exact positions). */
export const Trench: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; until: number; dur?: number}> = ({cam, t, from, to, at, until, dur = 1.2}) => {
  const a = life(t, at, until, 0.15, 0.35);
  if (a <= 0) return null;
  const p = project(cam, from);
  const q = project(cam, to);
  if (p.z < 0 || q.z < 0) return null;
  const n = 14;
  const L = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const nx = -(q.y - p.y) / L;
  const ny = (q.x - p.x) / L;
  const pts = Array.from({length: n + 1}, (_, i) => {
    const o = (i % 4 < 2 ? 1 : -1) * 7;
    return {x: p.x + ((q.x - p.x) * i) / n + nx * o, y: p.y + ((q.y - p.y) * i) / n + ny * o};
  });
  const d = pts.map((c, i) => `${i ? 'L' : 'M'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join('');
  const s = easeInOut(prog(t, at, at + dur));
  const dash = {pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - s, fill: 'none', strokeLinejoin: 'round' as const};
  return (
    <g opacity={a}>
      <path d={d} {...dash} stroke="#e8c894" strokeWidth={19} opacity={0.95} />
      <path d={d} {...dash} stroke="#7a5429" strokeWidth={12} />
      <path d={d} {...dash} stroke="#24160a" strokeWidth={6.5} />
    </g>
  );
};

/** Round UN emblem above the base that was hit. */
export const UnBadge: React.FC<Base> = (b) => (
  <Pop {...b}>
    <path d="M0 0 L-12 -20 H12 Z" fill="#fff" />
    <circle cy={-52} r={38} fill="#fff" />
    <defs>
      <clipPath id="un-clip">
        <circle cy={-52} r={34} />
      </clipPath>
    </defs>
    <image href={staticFile('flags/un.svg')} x={-60} y={-97} width={120} height={90} clipPath="url(#un-clip)" preserveAspectRatio="xMidYMid slice" />
  </Pop>
);

// the source photos end at the shoulders: fade those side edges
const SIDES = 'linear-gradient(90deg, rgba(0,0,0,0) 0%, #000 15%, #000 85%, rgba(0,0,0,0) 100%)';
/** Real photo cut-outs: Trump in the middle, Putin and Xi behind him on the sides. */
export const HookTrio: React.FC<{t: number; from: number; until: number}> = ({t, from, until}) => {
  if (t < from || t > until) return null;
  const out = easeInOut(prog(t, until - 0.4, until));
  const man = (n: string, w: number, ratio: number, left: number, bottom: number, at: number, dx: number, dim: number) => {
    const r = easeOut(prog(t, from + at, from + at + 0.45));
    const h = w * ratio;
    return (
      <div style={{position: 'absolute', left, top: bottom - h, width: w, height: h, opacity: r, transform: `translate(${dx * (1 - r)}px, ${70 * (1 - r)}px)`, WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)', maskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)'}}>
        <Img src={staticFile(`media/photos/hook1219/${n}.png`)} style={{width: w, height: h, WebkitMaskImage: SIDES, maskImage: SIDES, filter: `drop-shadow(0 16px 34px rgba(0,0,0,.75)) contrast(1.06) brightness(${dim})`}} />
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out, filter: `blur(${12 * out}px)`, transform: `scale(${1 + 0.025 * clamp(t - from, 0, 4)})`, transformOrigin: '50% 80%', pointerEvents: 'none'}}>
      {man('putin', 520, 542 / 386, -92, 1740, 0.12, -80, 0.92)}
      {man('xi', 610, (878 * 0.86) / 729, 590, 1700, 0.18, 80, 0.92)}
      {man('trump', 740, 1150 / 960, 170, 1790, 0.02, 0, 1.02)}
    </div>
  );
};
