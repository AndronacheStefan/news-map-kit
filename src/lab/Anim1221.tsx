/**
 * New flat map drawings for Ep1221 (rival-inspired devices, our own style): launch button, range circle,
 * icon badge row, ballot sheets, hacked flag, blackout flag, US state fill, flipping calendar.
 * Simple reference style, no panels or charts. Every piece pops in on its spoken word.
 */
import React from 'react';
import {geoCentroid, geoCircle} from 'd3-geo';
import {feature} from 'topojson-client';
import us from 'us-atlas/states-10m.json';
import {FONT} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, prog} from '../lib/anim';
import {getCountry, project, type Cam} from '../lib/geo';
import type {LonLat} from '../lib/types';
import {life, pathFor, useFlag} from '../v2/Treatments';

type Base = {cam: Cam; t: number; pos: LonLat; at: number; until: number; scale?: number; dx?: number; dy?: number};

const Pop: React.FC<Base & {children: React.ReactNode; shadow?: boolean}> = ({cam, t, pos, at, until, scale = 1, dx = 0, dy = 0, shadow = true, children}) => {
  const a = life(t, at, until, 0.15, 0.35);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.4)) * scale;
  return (
    <g opacity={a} transform={`translate(${p.x + dx} ${p.y + dy}) scale(${k})`}>
      {shadow ? <ellipse cx={0} cy={4} rx={52} ry={12} fill="#000" opacity={0.45} filter="url(#k-drop)" /> : null}
      {children}
    </g>
  );
};

// ================================================================ launch button
/** Big red launch button on a black base; it is pressed down on `pressAt` with a red flash. */
export const LaunchButton: React.FC<Base & {pressAt: number}> = ({pressAt, ...b}) => {
  const press = b.t >= pressAt ? 1 - easeOut(prog(b.t, pressAt + 0.12, pressAt + 0.5)) * 0.35 : 0;
  const flash = b.t >= pressAt ? Math.exp(-(b.t - pressAt) * 2.2) : 0;
  return (
    <Pop {...b}>
      <circle cy={-40} r={92} fill="#FF2E45" opacity={0.55 * flash} filter="url(#k-glow)" />
      <g stroke="#0c1118" strokeLinejoin="round">
        <path d="M-58 0 L-50 -26 H50 L58 0 Z" fill="#2a3038" strokeWidth={3} />
        <rect x={-50} y={-34} width={100} height={10} rx={3} fill="#f2c230" strokeWidth={2.4} />
        <path d="M-44 -29 h10 l-6 -5 h-10 Z M-20 -29 h10 l-6 -5 h-10 Z M4 -29 h10 l-6 -5 h-10 Z M28 -29 h10 l-6 -5 h-10 Z" fill="#0c1118" stroke="none" />
        <g transform={`translate(0 ${10 * press})`}>
          <path d="M-34 -36 V-48 H34 V-36 Z" fill="#7d0a14" strokeWidth={2.6} />
          <path d="M-34 -48 A34 26 0 0 1 34 -48 Z" fill="#E0162E" strokeWidth={2.8} />
          <path d="M-20 -60 Q-6 -70 10 -66" stroke="#ff9aa5" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      </g>
    </Pop>
  );
};

// ================================================================ range circle
/** Translucent red circle of a weapon's reach (km) around the launch site; it grows over `dur`. */
export const RangeCircle: React.FC<{cam: Cam; t: number; center: LonLat; km: number; at: number; until: number; dur?: number}> = ({cam, t, center, km, at, until, dur = 1.1}) => {
  const a = life(t, at, until, 0.2, 0.35);
  if (a <= 0) return null;
  const g = easeInOut(prog(t, at, at + dur));
  const deg = Math.max(0.2, (km / 111.2) * g);
  const d = pathFor(cam)(geoCircle().center(center).radius(deg).precision(2)() as any);
  if (!d) return null;
  const ring = (b: number) => pathFor(cam)(geoCircle().center(center).radius(deg * b).precision(2)() as any) ?? '';
  const pulse = (t - at) % 1.4 / 1.4;
  return (
    <g opacity={a}>
      <path d={d} fill="#E0162E" fillOpacity={0.2} />
      <path d={ring(pulse)} fill="none" stroke="#FF4558" strokeWidth={3} opacity={0.6 * (1 - pulse) * g} />
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={14} opacity={0.3} filter="url(#v2-glow)" />
      <path d={d} fill="none" stroke="#FF4558" strokeWidth={3.2} strokeDasharray="16 10" />
    </g>
  );
};

// ================================================================ icon badges (screen space, just above the cards)
export type IconName = 'nuke' | 'nato' | 'fuel' | 'lock' | 'shield' | 'drone' | 'chip' | 'pylon' | 'gov' | 'sub' | 'bolt' | 'ballot' | 'fire' | 'plane';
const W2 = '#fff';
const Icon: React.FC<{name: IconName; bg: string}> = ({name, bg}) => {
  switch (name) {
    case 'nuke':
      return (
        <g fill="#111">
          <circle r={27} fill="#f6c21c" />
          {[0, 120, 240].map((r) => (
            <path key={r} transform={`rotate(${r})`} d="M0 -6 L-12 -24 A26 26 0 0 1 12 -24 Z" />
          ))}
          <circle r={5.5} />
        </g>
      );
    case 'nato':
      return (
        <g>
          <circle r={18} fill="none" stroke={W2} strokeWidth={3} />
          <path d="M0 -28 L5 -5 L28 0 L5 5 L0 28 L-5 5 L-28 0 L-5 -5 Z" fill={W2} />
          <path d="M0 -28 L5 -5 L0 0 Z M28 0 L5 5 L0 0 Z M0 28 L-5 5 L0 0 Z M-28 0 L-5 -5 L0 0 Z" fill={bg} opacity={0.55} />
        </g>
      );
    case 'fuel':
      return (
        <g fill={W2}>
          <rect x={-18} y={-22} width={22} height={42} rx={3} />
          <rect x={-14} y={-18} width={14} height={11} rx={1.5} fill={bg} />
          <rect x={-22} y={18} width={30} height={5} rx={2} />
          <path d="M4 -12 H10 L16 -6 V12 Q16 18 21 18 Q26 18 26 12 V-8 L20 -16" fill="none" stroke={W2} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'lock':
      return (
        <g>
          <path d="M-11 -4 V-13 A11 11 0 0 1 11 -13 V-4" fill="none" stroke={W2} strokeWidth={6} />
          <rect x={-18} y={-5} width={36} height={27} rx={5} fill={W2} />
          <circle cy={6} r={4} fill={bg} />
          <rect x={-1.8} y={7} width={3.6} height={8} fill={bg} />
        </g>
      );
    case 'shield':
      return (
        <g>
          <path d="M0 -26 L22 -18 V0 Q22 18 0 27 Q-22 18 -22 0 V-18 Z" fill={W2} />
          <path d="M0 -18 L14 -13 V0 Q14 12 0 19 Z" fill={bg} opacity={0.5} />
        </g>
      );
    case 'drone':
      return (
        <g stroke={W2} strokeWidth={4.5} strokeLinecap="round" fill="none">
          <path d="M-14 -14 L14 14 M14 -14 L-14 14" />
          {[[-16, -16], [16, -16], [-16, 16], [16, 16]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={10} ry={3.6} strokeWidth={3} />
          ))}
          <rect x={-6} y={-6} width={12} height={12} rx={3} fill={W2} stroke="none" />
        </g>
      );
    case 'chip':
      return (
        <g>
          {[-12, -4, 4, 12].map((v) => (
            <g key={v} stroke={W2} strokeWidth={3}>
              <path d={`M${v} -26 V-18 M${v} 18 V26 M-26 ${v} H-18 M18 ${v} H26`} />
            </g>
          ))}
          <rect x={-19} y={-19} width={38} height={38} rx={5} fill={W2} />
          <text y={7.5} textAnchor="middle" fontFamily={FONT.sans} fontWeight={900} fontSize={21} fill={bg}>
            AI
          </text>
        </g>
      );
    case 'pylon':
      return (
        <g stroke={W2} strokeWidth={3.4} fill="none" strokeLinejoin="round">
          <path d="M-14 26 L-4 -24 H4 L14 26 M-9 6 H9 M-11 16 H11 M-7 -4 H7 M-9 6 L11 16 M9 6 L-11 16 M-7 -4 L9 6 M7 -4 L-9 6" />
          <path d="M-24 -14 H24 M-18 -24 H18" />
          <path d="M-24 -14 V-9 M24 -14 V-9 M-18 -24 V-19 M18 -24 V-19" />
        </g>
      );
    case 'gov':
      return (
        <g fill={W2}>
          <path d="M0 -26 L27 -12 H-27 Z" />
          <rect x={-24} y={18} width={48} height={6} rx={1.5} />
          {[-18, -6, 6, 18].map((x) => (
            <rect key={x} x={x - 3.5} y={-8} width={7} height={24} rx={1.5} />
          ))}
        </g>
      );
    case 'sub':
      return (
        <g fill={W2}>
          <path d="M-28 6 Q-28 -4 -14 -4 H18 Q30 -4 30 6 Q30 14 18 14 H-14 Q-28 14 -28 6 Z" />
          <path d="M-4 -4 V-16 H8 L10 -4 Z" />
          <path d="M2 -16 V-24 H8" fill="none" stroke={W2} strokeWidth={3} />
        </g>
      );
    case 'bolt':
      return <path d="M6 -28 L-16 4 H-2 L-8 28 L16 -6 H2 Z" fill="#f6c21c" />;
    case 'ballot':
      return (
        <g>
          <rect x={-17} y={-24} width={34} height={44} rx={3} fill={W2} />
          <text y={11} textAnchor="middle" fontFamily={FONT.sans} fontWeight={900} fontSize={34} fill="#D7142B">
            ?
          </text>
        </g>
      );
    case 'fire':
      return <path d="M0 -28 Q16 -10 14 6 Q12 26 0 26 Q-14 26 -15 8 Q-16 -6 -6 -14 Q-4 -2 2 0 Q6 -12 0 -28 Z" fill="#ffb23d" />;
    case 'plane':
      return <path d="M0 -28 Q4 -28 4 -18 V-6 L26 6 V12 L4 4 V18 L11 24 V28 L0 25 L-11 28 V24 L-4 18 V4 L-26 12 V6 L-4 -6 V-18 Q-4 -28 0 -28 Z" fill={W2} />;
  }
};

/** A row of round icon badges centred just above the headline card; each pops in on its word. */
export const IconBadges: React.FC<{t: number; items: {icon: IconName; at: number; red?: boolean}[]; until: number; y?: number}> = ({t, items, until, y = 728}) => {
  const n = items.length;
  const gap = 96;
  return (
    <g>
      {items.map((it, i) => {
        const a = life(t, it.at, until, 0.12, 0.3);
        if (a <= 0) return null;
        const k = easeOutBack(prog(t, it.at, it.at + 0.35));
        const bg = it.red ? '#D7142B' : '#11161d';
        const x = 540 + (i - (n - 1) / 2) * gap;
        return (
          <g key={i} opacity={a} transform={`translate(${x} ${y}) scale(${k})`}>
            <circle r={44} fill="#000" opacity={0.45} filter="url(#v2-shadow)" transform="translate(0 6)" />
            <circle r={40} fill={bg} stroke="#fff" strokeWidth={4} />
            <Icon name={it.icon} bg={bg} />
          </g>
        );
      })}
    </g>
  );
};

// ================================================================ scattered small icons on the map
/** Small icons (ballots, fuel pumps, ships…) popping one after another over an area. */
export const Scatter: React.FC<{cam: Cam; t: number; icon: IconName; at: number; until: number; points: LonLat[]; stagger?: number; scale?: number; red?: boolean}> = ({cam, t, icon, at, until, points, stagger = 0.08, scale = 0.62, red}) => (
  <g>
    {points.map((pt, i) => {
      const s = at + i * stagger;
      const a = life(t, s, until, 0.1, 0.3);
      if (a <= 0) return null;
      const p = project(cam, pt);
      if (p.z < 0) return null;
      const k = easeOutBack(prog(t, s, s + 0.3)) * scale;
      const bg = red ? '#D7142B' : '#11161d';
      return (
        <g key={i} opacity={a} transform={`translate(${p.x} ${p.y}) scale(${k})`}>
          <circle r={40} fill="#000" opacity={0.4} filter="url(#v2-shadow)" transform="translate(0 5)" />
          <circle r={38} fill={bg} stroke="#fff" strokeWidth={4} />
          <Icon name={icon} bg={bg} />
        </g>
      );
    })}
  </g>
);

// ================================================================ hacked flag / blackout flag
const useCountryFlag = (cam: Cam, iso: string) => {
  const src = useFlag(`flags/${iso.toLowerCase()}.svg`);
  const c = getCountry(iso);
  if (!c) return null;
  const path = pathFor(cam);
  const d = path(c.main);
  if (!d) return null;
  const [[x0, y0], [x1, y1]] = path.bounds(c.main);
  return {src, d, x0, y0, x1, y1};
};

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Country flag that breaks into horizontal glitch stripes from `hackAt` (cyberattack), with red scanlines. */
export const HackedFlag: React.FC<{cam: Cam; t: number; iso: string; at: number; until: number; hackAt: number}> = ({cam, t, iso, at, until, hackAt}) => {
  const a = life(t, at, until);
  const f = useCountryFlag(cam, iso);
  if (a <= 0 || !f) return null;
  const {src, d, x0, y0, x1, y1} = f;
  const id = `hk-${iso}`;
  const bands = 10;
  const bh = (y1 - y0 + 12) / bands;
  const tick = Math.floor(t * 12);
  const since = t - hackAt;
  // strong bursts right after the hack, then a quieter jitter
  const amp = since < 0 ? 0 : (since < 0.9 ? 1 : 0.35 + 0.65 * (hash(tick * 3.1) > 0.82 ? 1 : 0)) * Math.max(16, (x1 - x0) * 0.09);
  const red = since < 0 ? 0 : clamp(since / 0.3);
  return (
    <g opacity={a}>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
        {Array.from({length: bands}, (_, i) => (
          <clipPath key={i} id={`${id}-b${i}`}>
            <rect x={x0 - 80} y={y0 - 6 + i * bh} width={x1 - x0 + 160} height={bh + 0.5} />
          </clipPath>
        ))}
      </defs>
      <path d={d} transform="translate(3 8)" fill="#000" opacity={0.7} filter="url(#v2-shadow)" />
      <g clipPath={`url(#${id})`}>
        {Array.from({length: bands}, (_, i) => {
          const off = amp * (hash(tick * 17 + i * 7.3) - 0.5) * 2;
          return (
            <g key={i} clipPath={`url(#${id}-b${i})`}>
              <image href={src} x={x0 - 6 + off} y={y0 - 6} width={x1 - x0 + 12} height={y1 - y0 + 12} preserveAspectRatio="none" />
              {amp > 0 && hash(tick * 5 + i) > 0.7 ? <rect x={x0 - 10} y={y0 - 6 + i * bh} width={x1 - x0 + 20} height={bh} fill={hash(i + tick) > 0.5 ? '#FF2E45' : '#22e6ff'} opacity={0.35} /> : null}
            </g>
          );
        })}
        <path d={d} fill="url(#v2-scan)" opacity={0.55 * red} />
      </g>
      <path d={d} fill="none" stroke={red > 0.5 ? '#FF4558' : '#fff'} strokeWidth={2.4} strokeLinejoin="round" />
    </g>
  );
};

/** Country flag that flickers and goes dark on `offAt` (nationwide blackout). */
export const BlackoutFlag: React.FC<{cam: Cam; t: number; iso: string; at: number; until: number; offAt: number}> = ({cam, t, iso, at, until, offAt}) => {
  const a = life(t, at, until);
  const f = useCountryFlag(cam, iso);
  if (a <= 0 || !f) return null;
  const {src, d, x0, y0, x1, y1} = f;
  const since = t - offAt;
  // on-off-on-off… then out
  const flick = [0.12, 0.2, 0.34, 0.42, 0.62];
  let dark = 0;
  if (since >= 0) {
    const idx = flick.findIndex((v) => since < v);
    dark = idx === -1 ? 1 : idx % 2 === 0 ? 0.9 : 0.15;
  }
  const id = `bo-${iso}`;
  return (
    <g opacity={a}>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} transform="translate(3 8)" fill="#000" opacity={0.7} filter="url(#v2-shadow)" />
      <g clipPath={`url(#${id})`}>
        <image href={src} x={x0 - 6} y={y0 - 6} width={x1 - x0 + 12} height={y1 - y0 + 12} preserveAspectRatio="none" style={{filter: `grayscale(${dark}) brightness(${1 - 0.55 * dark})`}} />
        <path d={d} fill="#02040a" opacity={0.7 * dark} />
      </g>
      <path d={d} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" opacity={1 - 0.6 * dark} />
    </g>
  );
};

// ================================================================ US states
const STATES = (feature(us as any, (us as any).objects.states) as any).features as any[];
/** One US state filled red with its name on it (admin-1 geometry from us-atlas). */
export const StateFill: React.FC<{cam: Cam; t: number; name: string; at: number; until: number; label?: boolean; labelDy?: number}> = ({cam, t, name, at, until, label = true, labelDy = 0}) => {
  const a = life(t, at, until, 0.25, 0.3);
  if (a <= 0) return null;
  const s = STATES.find((f) => f.properties?.name === name);
  if (!s) return null;
  const d = pathFor(cam)(s);
  if (!d) return null;
  const beat = Math.exp(-Math.max(0, t - at) * 2.4);
  const c = project(cam, geoCentroid(s) as LonLat);
  const k = easeOutBack(prog(t, at + 0.1, at + 0.45));
  return (
    <g opacity={a}>
      <path d={d} fill="#B3101F" fillOpacity={0.45 + 0.2 * beat} />
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={8 + 10 * beat} opacity={0.35} filter="url(#v2-glow)" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#FF6070" strokeWidth={2.4} strokeLinejoin="round" />
      {label ? (
        <g transform={`translate(${c.x} ${c.y + labelDy}) scale(${k})`}>
          <rect x={-name.length * 9.6 - 12} y={-19} width={name.length * 19.2 + 24} height={36} rx={4} fill="#0c1118" />
          <text y={9} textAnchor="middle" fontFamily={FONT.sans} fontWeight={900} fontSize={25} letterSpacing={1} fill="#fff">
            {name.toUpperCase()}
          </text>
        </g>
      ) : null}
    </g>
  );
};

// ================================================================ calendar
/** Desk calendar page that flips from one year to another on `flipAt` ("the last time… in 2022"). */
export const Calendar: React.FC<Base & {fromYear: string; toYear: string; flipAt: number}> = ({fromYear, toYear, flipAt, ...b}) => {
  const f = prog(b.t, flipAt, flipAt + 0.45);
  const year = f < 0.5 ? fromYear : toYear;
  const sy = Math.abs(Math.cos(f * Math.PI));
  return (
    <Pop {...b}>
      <g stroke="#0c1118" strokeLinejoin="round">
        <rect x={-62} y={-122} width={124} height={118} rx={10} fill="#f4f6f8" strokeWidth={3} />
        <path d="M-62 -98 V-112 Q-62 -122 -52 -122 H52 Q62 -122 62 -112 V-98 Z" fill="#D7142B" strokeWidth={3} />
        <rect x={-38} y={-132} width={9} height={22} rx={4} fill="#5b6570" strokeWidth={2} />
        <rect x={29} y={-132} width={9} height={22} rx={4} fill="#5b6570" strokeWidth={2} />
        <g transform={`translate(0 -52) scale(1 ${Math.max(0.05, sy)})`}>
          <text y={18} textAnchor="middle" fontFamily={FONT.sans} fontWeight={900} fontSize={50} fill={year === toYear ? '#D7142B' : '#0c1118'} stroke="none">
            {year}
          </text>
        </g>
      </g>
    </Pop>
  );
};
