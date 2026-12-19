/**
 * New map animations for the 18 Dec 2026 episode (user picked all of them, 17 Dec 2026).
 * Each one shows only what was reported: threats stay rings / dashed lines, explosions only where a strike happened,
 * claims keep a dashed look. SVG pieces go inside the map <svg>; HTML pieces (panels) sit in the open map band
 * between the caption line (y≈330) and the cards (y=785).
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONT} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {getCountry, project, type Cam} from '../lib/geo';
import type {LonLat} from '../lib/types';
import {arcPts, Hit, life, pathFor, type P} from '../v2/Treatments';

const toD = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
const along = (pts: P[], s: number) => {
  const f = clamp(s) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const k = f - i;
  return {x: lerp(pts[i].x, pts[i + 1].x, k), y: lerp(pts[i].y, pts[i + 1].y, k), ang: Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x)};
};
/** px per km at the camera's scale near a point */
const pxPerKm = (cam: Cam, pos: LonLat) => {
  const a = project(cam, pos);
  const b = project(cam, [pos[0], pos[1] + 1]);
  return Math.hypot(b.x - a.x, b.y - a.y) / 111;
};

// ================================================================ 1 · Iran: shrinking strike zone + radar
/** Red ring around Iran's boats that tightens on "too close"; when it reaches the US ship it pulses. No explosion. */
export const StrikeZone: React.FC<{cam: Cam; t: number; center: LonLat; kmFrom: number; kmTo: number; at: number; shrinkAt: number; pulseAt: number; until: number}> = ({cam, t, center, kmFrom, kmTo, at, shrinkAt, pulseAt, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const p = project(cam, center);
  if (p.z < 0) return null;
  const k = pxPerKm(cam, center);
  const grow = easeOutBack(prog(t, at, at + 0.5));
  const km = lerp(kmFrom, kmTo, easeInOut(prog(t, shrinkAt, shrinkAt + 1.6)));
  const r = km * k * grow;
  const hot = t > pulseAt ? 0.5 + 0.5 * Math.sin((t - pulseAt) * 12) : 0;
  return (
    <g opacity={a}>
      <ellipse cx={p.x} cy={p.y} rx={r} ry={r} fill="#FF2E45" opacity={0.07 + 0.12 * hot} />
      <ellipse cx={p.x} cy={p.y} rx={r} ry={r} fill="none" stroke="#FF2E45" strokeWidth={14} opacity={0.25 + 0.35 * hot} filter="url(#v2-soft)" />
      <ellipse cx={p.x} cy={p.y} rx={r} ry={r} fill="none" stroke="#FF4558" strokeWidth={3.5} strokeDasharray="16 10" strokeDashoffset={-(t - at) * 30} />
      {/* Iranian boats in the centre of the zone */}
      {[[-14, -6], [10, 4], [-2, 14], [16, -12]].map(([dx, dy], i) => (
        <g key={i} transform={`translate(${p.x + dx} ${p.y + dy}) rotate(${-25 + i * 8})`}>
          <path d="M-9 -3 L7 -3 L11 0 L7 3 L-9 3 Z" fill="#FF3B4E" stroke="#fff" strokeWidth={1.2} />
        </g>
      ))}
    </g>
  );
};

/** Rotating radar sweep over a point (surveillance feel while the threat is spoken). */
export const RadarSweep: React.FC<{cam: Cam; t: number; center: LonLat; km: number; at: number; until: number; color?: string}> = ({cam, t, center, km, at, until, color = '#FF4558'}) => {
  const a = life(t, at, until, 0.4, 0.4);
  if (a <= 0) return null;
  const p = project(cam, center);
  if (p.z < 0) return null;
  const R = km * pxPerKm(cam, center);
  const ang = (t - at) * 150;
  const wedge = (deg: number, op: number, i: number) => {
    const a0 = ((ang - deg) * Math.PI) / 180;
    const a1 = (ang * Math.PI) / 180;
    return (
      <path
        key={i}
        d={`M${p.x} ${p.y} L${p.x + R * Math.cos(a0)} ${p.y + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${p.x + R * Math.cos(a1)} ${p.y + R * Math.sin(a1)} Z`}
        fill={color}
        opacity={op}
      />
    );
  };
  const tip = {x: p.x + R * Math.cos((ang * Math.PI) / 180), y: p.y + R * Math.sin((ang * Math.PI) / 180)};
  return (
    <g opacity={a * 0.9}>
      {[1, 0.66, 0.33].map((f, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={R * f} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={1.5} />
      ))}
      {[10, 20, 30, 40].map((d, i) => wedge(d, 0.1, i))}
      <line x1={p.x} y1={p.y} x2={tip.x} y2={tip.y} stroke={color} strokeWidth={2.5} />
      <circle cx={p.x} cy={p.y} r={4} fill={color} />
    </g>
  );
};

// ================================================================ 2 · Kyiv: ballistic arc + shockwave, prisoner swap
/** High ballistic arc: climbs steeply, falls almost vertically on the target, then hit + white shock ring. */
export const Ballistic: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; dur?: number; until: number}> = ({cam, t, from, to, at, dur = 1.5, until}) => {
  if (t < at || t > until) return null;
  const a = project(cam, from);
  const b = project(cam, to);
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  const apex = {x: lerp(a.x, b.x, 0.62), y: Math.min(a.y, b.y) - (L * 0.9 + 140)};
  // quadratic Bézier through a control point above the apex
  const c = {x: 2 * apex.x - (a.x + b.x) / 2, y: 2 * apex.y - (a.y + b.y) / 2};
  const pts: P[] = Array.from({length: 61}, (_, i) => {
    const u = i / 60;
    return {x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y};
  });
  const s = prog(t, at, at + dur);
  const eased = s < 0.5 ? easeOut(s * 2) * 0.5 : 0.5 + Math.pow((s - 0.5) * 2, 1.6) * 0.5;
  const h = along(pts, eased);
  const q = t - (at + dur);
  const out = 1 - prog(t, until - 0.3, until);
  const trail = pts.slice(0, Math.max(2, Math.ceil(eased * 60) + 1));
  const ring = prog(q, 0, 1.1);
  return (
    <g opacity={out}>
      <path d={toD(trail)} fill="none" stroke="#fff" strokeWidth={7} opacity={0.18 * (1 - prog(q, 0, 1.5))} filter="url(#v2-soft)" />
      <path d={toD(trail)} fill="none" stroke="#FFE2C4" strokeWidth={2.2} opacity={0.75 * (1 - prog(q, 0, 1.5))} />
      {q < 0 ? (
        <g transform={`translate(${h.x} ${h.y}) rotate(${(h.ang * 180) / Math.PI})`} style={{filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))'}}>
          <circle cx={-20} cy={0} r={7 + 2 * Math.sin(t * 40)} fill="url(#v2-fire)" />
          <path d="M-16 -3.6 L9 -3.6 L17 0 L9 3.6 L-16 3.6 Z" fill="#eef1f4" stroke="#9aa3ad" strokeWidth={0.8} />
          <path d="M9 -3.6 L17 0 L9 3.6 Z" fill="#D7142B" />
        </g>
      ) : (
        <>
          <Hit p={b} q={q} />
          {ring < 1 ? <ellipse cx={b.x} cy={b.y} rx={20 + 190 * easeOut(ring)} ry={(20 + 190 * easeOut(ring)) * 0.55} fill="none" stroke="#fff" strokeWidth={6 * (1 - ring)} opacity={1 - ring} /> : null}
        </>
      )}
    </g>
  );
};

const Person: React.FC<{x: number; y: number; color: string; s?: number}> = ({x, y, color, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-15} r={5} fill={color} stroke="#07090d" strokeWidth={1.2} />
    <path d="M-6 -9 Q0 -11 6 -9 L5 6 L-5 6 Z" fill={color} stroke="#07090d" strokeWidth={1.2} />
  </g>
);

/** Two lines of people crossing at a border point in opposite directions (prisoner exchange). */
export const SwapFlow: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number; width?: number; scale?: number}> = ({cam, t, pos, at, until, width = 300, scale = 1}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const n = 7;
  const lane = (dir: 1 | -1, y: number, color: string) =>
    Array.from({length: n}, (_, i) => {
      const u = (((t - at) * 0.28 + i / n) % 1 + 1) % 1;
      const x = p.x + dir * (u - 0.5) * width;
      const fade = Math.min(1, u * 5, (1 - u) * 5);
      return (
        <g key={`${dir}${i}`} opacity={fade}>
          <Person x={x} y={y + Math.sin((t - at) * 10 + i) * 1.2} color={color} s={scale} />
        </g>
      );
    });
  return (
    <g opacity={a}>
      <line x1={p.x} y1={p.y - 48} x2={p.x} y2={p.y + 40} stroke="#fff" strokeWidth={2.5} strokeDasharray="6 5" opacity={0.85} />
      <path d={`M${p.x - width / 2} ${p.y - 26} L${p.x + width / 2} ${p.y - 26}`} stroke="#4C9BFF" strokeWidth={22} opacity={0.12} />
      <path d={`M${p.x - width / 2} ${p.y + 20} L${p.x + width / 2} ${p.y + 20}`} stroke="#FF4558" strokeWidth={22} opacity={0.12} />
      {lane(-1, p.y - 18 * scale, '#5AA8FF')}
      {lane(1, p.y + 28 * scale, '#FF5A6A')}
    </g>
  );
};

// ================================================================ 3 · Epstein: House/Senate vote bars, midnight ring
export const VoteBars: React.FC<{t: number; x: number; y: number; houseAt: number; senateAt: number; until: number}> = ({t, x, y, houseAt, senateAt, until}) => {
  const a = life(t, houseAt - 0.25, until, 0.25, 0.35);
  if (a <= 0) return null;
  const k = easeOutBack(prog(t, houseAt - 0.25, houseAt + 0.1));
  const yes = easeOut(prog(t, houseAt, houseAt + 0.9));
  const no = easeOut(prog(t, houseAt + 0.75, houseAt + 1.1));
  const sen = easeOut(prog(t, senateAt, senateAt + 0.8));
  const senA = prog(t, senateAt - 0.2, senateAt);
  const BW = 420;
  const row = (label: string, value: string, fill: number, color: string, op = 1) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: op}}>
      <div style={{width: 120, fontFamily: FONT.mono, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: '#fff'}}>{label}</div>
      <div style={{width: BW, height: 26, background: 'rgba(255,255,255,.12)', borderRadius: 4, overflow: 'hidden'}}>
        <div style={{width: BW * fill, height: '100%', background: color, boxShadow: `0 0 14px ${color}`}} />
      </div>
      <div style={{width: 90, fontFamily: FONT.sans, fontWeight: 800, fontSize: 28, color: '#fff', textAlign: 'right'}}>{value}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `translate(-50%, 0) scale(${k})`, background: 'rgba(7,9,13,.82)', padding: '14px 18px', borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 8px 26px rgba(0,0,0,.6)'}}>
      {row('HOUSE YES', String(Math.round(419 * yes)), yes * (419 / 423), '#2FD07A')}
      {row('HOUSE NO', String(Math.round(4 * no)), no * (4 / 423) + (no > 0 ? 0.004 : 0), '#FF3B4E')}
      {row('SENATE', sen >= 1 ? 'ALL' : '', sen, '#2FD07A', senA)}
    </div>
  );
};

/** Thin ring around a point that closes like a clock hand sweeping to midnight. */
export const MidnightRing: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; dur: number; until: number; r?: number}> = ({cam, t, pos, at, dur, until, r = 70}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const s = easeInOut(prog(t, at, at + dur));
  const ang = -Math.PI / 2 + s * Math.PI * 2;
  const large = s > 0.5 ? 1 : 0;
  const ex = p.x + r * Math.cos(ang);
  const ey = p.y + r * Math.sin(ang);
  const done = s >= 0.999;
  const flash = done ? Math.exp(-(t - at - dur) * 5) : 0;
  return (
    <g opacity={a}>
      <circle cx={p.x} cy={p.y} r={r} fill="rgba(7,9,13,.35)" stroke="#fff" strokeOpacity={0.25} strokeWidth={2} />
      {done ? (
        <circle cx={p.x} cy={p.y} r={r} fill="none" stroke="#FFD24A" strokeWidth={5 + 6 * flash} />
      ) : (
        <path d={`M${p.x} ${p.y - r} A${r} ${r} 0 ${large} 1 ${ex} ${ey}`} fill="none" stroke="#FFD24A" strokeWidth={5} strokeLinecap="round" />
      )}
      {Array.from({length: 12}, (_, i) => {
        const aa = (i / 12) * Math.PI * 2;
        return <line key={i} x1={p.x + (r - 10) * Math.cos(aa)} y1={p.y + (r - 10) * Math.sin(aa)} x2={p.x + (r - 3) * Math.cos(aa)} y2={p.y + (r - 3) * Math.sin(aa)} stroke="#fff" strokeWidth={i % 3 ? 1.5 : 3} />;
      })}
      <line x1={p.x} y1={p.y} x2={p.x + (r - 16) * Math.cos(ang)} y2={p.y + (r - 16) * Math.sin(ang)} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <circle cx={p.x} cy={p.y} r={5} fill="#FFD24A" />
      {done ? <circle cx={p.x} cy={p.y} r={r + 30 * (1 - flash)} fill="none" stroke="#FFD24A" strokeWidth={3} opacity={flash} /> : null}
    </g>
  );
};

// ================================================================ 4 · Supreme Court: gavel strike
export const Gavel: React.FC<{t: number; x: number; y: number; at: number; hitAt: number; until: number}> = ({t, x, y, at, hitAt, until}) => {
  const a = life(t, at, until, 0.25, 0.35);
  if (a <= 0) return null;
  const lift = t < hitAt ? -40 * easeOut(prog(t, at, hitAt - 0.15)) + 40 * easeOut(prog(t, hitAt - 0.15, hitAt)) : 0;
  const ang = -35 + (t < hitAt ? lift * 0.9 : 0);
  const q = t - hitAt;
  const wave = prog(q, 0, 0.6);
  return (
    <svg width={260} height={220} style={{position: 'absolute', left: x - 130, top: y - 150, overflow: 'visible', opacity: a, transform: 'scale(1.7)', transformOrigin: '50% 80%'}}>
      {q > 0 && wave < 1 ? <ellipse cx={130} cy={170} rx={30 + 110 * easeOut(wave)} ry={(30 + 110 * easeOut(wave)) * 0.3} fill="none" stroke="#FFD24A" strokeWidth={5 * (1 - wave)} opacity={1 - wave} /> : null}
      <rect x={70} y={166} width={120} height={18} rx={5} fill="#6B4320" stroke="#2E1C0C" strokeWidth={2} />
      <g transform={`translate(150 150) rotate(${ang})`} style={{filter: 'drop-shadow(0 8px 8px rgba(0,0,0,.6))'}}>
        <rect x={-4} y={-110} width={10} height={100} rx={4} fill="#8A5A2B" stroke="#2E1C0C" strokeWidth={2} />
        <rect x={-44} y={-28} width={90} height={34} rx={8} fill="#9C6A36" stroke="#2E1C0C" strokeWidth={2.5} />
        <rect x={-34} y={-28} width={8} height={34} fill="#D9A55A" />
        <rect x={26} y={-28} width={8} height={34} fill="#D9A55A" />
      </g>
    </svg>
  );
};

// ================================================================ 5 · chips flowing along a dashed link (China's account)
export const ChipFlow: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; until: number; bend?: number}> = ({cam, t, from, to, at, until, bend = 0.25}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const pts = arcPts(cam, from, to, bend);
  const s = easeInOut(prog(t, at, at + 0.8));
  const seg = pts.slice(0, Math.max(2, Math.ceil(s * (pts.length - 1)) + 1));
  return (
    <g opacity={a}>
      <path d={toD(seg)} fill="none" stroke="#FFD24A" strokeWidth={10} opacity={0.15} filter="url(#v2-soft)" />
      <path d={toD(seg)} fill="none" stroke="#FFD24A" strokeWidth={3} strokeDasharray="10 9" strokeDashoffset={-(t - at) * 40} strokeLinecap="round" />
      {s >= 1
        ? Array.from({length: 5}, (_, i) => {
            const u = (((t - at - 0.8) * 0.35 + i / 5) % 1 + 1) % 1;
            const m = along(pts, u);
            const f = Math.min(1, u * 6, (1 - u) * 6);
            return (
              <g key={i} transform={`translate(${m.x} ${m.y})`} opacity={f}>
                <rect x={-11} y={-11} width={22} height={22} rx={3} fill="#0E1A12" stroke="#FFD24A" strokeWidth={2} />
                <rect x={-5} y={-5} width={10} height={10} fill="#FFD24A" />
                {[-6, 0, 6].map((d) => (
                  <g key={d} stroke="#FFD24A" strokeWidth={1.6}>
                    <line x1={d} y1={-11} x2={d} y2={-15} />
                    <line x1={d} y1={11} x2={d} y2={15} />
                    <line x1={-11} y1={d} x2={-15} y2={d} />
                    <line x1={11} y1={d} x2={15} y2={d} />
                  </g>
                ))}
              </g>
            );
          })
        : null}
      <circle cx={pts[0].x} cy={pts[0].y} r={7} fill="#FFD24A" stroke="#07090d" strokeWidth={2} />
      {s >= 1 ? <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={7} fill="#FFD24A" stroke="#07090d" strokeWidth={2} /> : null}
    </g>
  );
};

// ================================================================ 6 · Dow: five falling steps
export const StockDrop: React.FC<{t: number; x: number; y: number; at: number; numberAt: number; until: number}> = ({t, x, y, at, numberAt, until}) => {
  const a = life(t, at, until, 0.25, 0.35);
  if (a <= 0) return null;
  const Wd = 460;
  const Hd = 190;
  const vals = [0, 0.15, 0.3, 0.48, 0.66, 1];
  const s = prog(t, at + 0.15, numberAt + 0.4);
  const pts = vals.map((v, i) => ({x: (i / 5) * Wd, y: 20 + v * (Hd - 40) + (i % 2 ? -8 : 0)}));
  const n = s * 5;
  const seg = pts.slice(0, Math.floor(n) + 1);
  const i0 = Math.min(4, Math.floor(n));
  const k = n - i0;
  const head = n >= 5 ? pts[5] : {x: lerp(pts[i0].x, pts[i0 + 1].x, k), y: lerp(pts[i0].y, pts[i0 + 1].y, k)};
  const line = [...seg, head];
  const num = Math.round(786 * easeOut(prog(t, numberAt, numberAt + 0.7)));
  const bump = t > numberAt + 0.7 ? 1 + 0.1 * Math.exp(-(t - numberAt - 0.7) * 8) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `translate(-50%, 0) scale(${easeOutBack(prog(t, at, at + 0.35))})`}}>
      <div style={{background: 'rgba(7,9,13,.82)', borderRadius: 10, padding: '12px 16px 10px', boxShadow: '0 8px 26px rgba(0,0,0,.6)'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: Wd}}>
          <span style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: '#fff'}}>DOW JONES</span>
          <span style={{fontFamily: FONT.sans, fontWeight: 800, fontStyle: 'italic', fontSize: 54, color: '#FF3B4E', transform: `scale(${bump})`, display: 'inline-block', opacity: prog(t, numberAt - 0.1, numberAt)}}>−{num}</span>
        </div>
        <svg width={Wd} height={Hd} style={{overflow: 'visible', display: 'block'}}>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1={0} x2={Wd} y1={Hd * g} y2={Hd * g} stroke="#fff" strokeOpacity={0.1} />
          ))}
          {pts.slice(1).map((p, i) => (
            <text key={i} x={p.x - 8} y={Hd + 2} fill="#9aa3b2" fontFamily={FONT.mono} fontSize={14} opacity={n >= i + 1 ? 1 : 0.25}>
              D{i + 1}
            </text>
          ))}
          <path d={`${toD(line)} L${head.x} ${Hd - 18} L0 ${Hd - 18} Z`} fill="#FF2E45" opacity={0.15} />
          <path d={toD(line)} fill="none" stroke="#FF3B4E" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={head.x} cy={head.y} r={7} fill="#fff" stroke="#FF3B4E" strokeWidth={3} />
        </svg>
      </div>
    </div>
  );
};

// ================================================================ 7 · Hormuz: mine field + tanker
export const MineField: React.FC<{cam: Cam; t: number; mines: LonLat[]; tankerPath: LonLat[]; at: number; tankerAt: number; hitAt: number; hitIndex: number; until: number}> = ({cam, t, mines, tankerPath, at, tankerAt, hitAt, hitIndex, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const tp = tankerPath.map((ll) => project(cam, ll));
  const s = easeOut(prog(t, tankerAt, hitAt));
  const h = along(tp, s);
  const q = t - hitAt;
  const mp = project(cam, mines[hitIndex]);
  return (
    <g opacity={a}>
      {mines.map((m, i) => {
        const p = project(cam, m);
        const pop = easeOutBack(prog(t, at + i * 0.07, at + i * 0.07 + 0.3));
        const pulse = 0.55 + 0.45 * Math.sin(t * 5 + i * 1.3);
        if (i === hitIndex && q > 0) return null;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) scale(${pop})`}>
            <circle r={14} fill="#FF2E45" opacity={0.25 * pulse} filter="url(#v2-soft)" />
            <circle r={6} fill="#1a1d22" stroke="#FF4558" strokeWidth={2} />
            {[0, 60, 120].map((d) => (
              <line key={d} x1={-9} y1={0} x2={9} y2={0} stroke="#FF4558" strokeWidth={1.6} transform={`rotate(${d})`} />
            ))}
          </g>
        );
      })}
      {t > tankerAt ? (
        <g transform={`translate(${h.x} ${h.y}) rotate(${(h.ang * 180) / Math.PI})`} style={{filter: 'drop-shadow(0 4px 4px rgba(0,0,0,.6))'}}>
          <path d="M-28 -7 L20 -7 L30 0 L20 7 L-28 7 Z" fill="#2B3440" stroke="#fff" strokeWidth={1.6} />
          <rect x={-26} y={-4} width={8} height={8} fill="#E8ECF1" />
          {[-12, -2, 8].map((d) => (
            <circle key={d} cx={d} cy={0} r={3} fill="#8C96A3" />
          ))}
        </g>
      ) : null}
      {q > 0 ? (
        <g>
          <circle cx={mp.x} cy={mp.y} r={10 + 26 * easeOut(prog(q, 0, 0.3))} fill="url(#v2-fire)" opacity={Math.max(0.55, 1 - prog(q, 0.3, 1))} />
          {Array.from({length: 7}, (_, i) => {
            const age = (((q * 0.8 + i / 7) % 1) + 1) % 1;
            return <circle key={i} cx={mp.x + Math.sin(i * 2.1) * 6 + age * 18} cy={mp.y - 12 - age * 70} r={8 + age * 16} fill="#5b5f66" opacity={(1 - age) * 0.55} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ================================================================ 8 · Venezuela: rows of people light up
export const PardonGrid: React.FC<{t: number; x: number; y: number; at: number; until: number; countAt: number}> = ({t, x, y, at, until, countAt}) => {
  const a = life(t, at, until, 0.25, 0.35);
  if (a <= 0) return null;
  const cols = 12;
  const rows = 5;
  const lit = prog(t, at + 0.2, countAt + 0.6) * cols * rows;
  const n = Math.round(1000 * easeOut(prog(t, countAt - 0.1, countAt + 0.6)));
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `translate(-50%, 0) scale(${easeOutBack(prog(t, at, at + 0.35))})`, background: 'rgba(7,9,13,.82)', borderRadius: 10, padding: '12px 16px', boxShadow: '0 8px 26px rgba(0,0,0,.6)'}}>
      <svg width={cols * 30} height={rows * 34} style={{display: 'block'}}>
        {Array.from({length: cols * rows}, (_, i) => {
          const on = i < lit;
          return <Person key={i} x={(i % cols) * 30 + 15} y={Math.floor(i / cols) * 34 + 26} color={on ? '#FFD24A' : '#3a414c'} s={on ? 1.05 : 1} />;
        })}
      </svg>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 12, marginTop: 4}}>
        <span style={{fontFamily: FONT.sans, fontWeight: 800, fontStyle: 'italic', fontSize: 52, color: '#FFD24A'}}>{n.toLocaleString('en-US')}+</span>
        <span style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: '#fff'}}>PARDONED</span>
      </div>
    </div>
  );
};

// ================================================================ 9 · Americas: bloc triangle + tariff wall
export const BlocTriangle: React.FC<{cam: Cam; t: number; pts: LonLat[]; at: number; step?: number; until: number}> = ({cam, t, pts, at, step = 0.7, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const ps = pts.map((ll) => project(cam, ll));
  const all = prog(t, at + step * (pts.length - 1), at + step * (pts.length - 1) + 0.6);
  return (
    <g opacity={a}>
      {all > 0 ? <path d={`${toD(ps)} Z`} fill="#3D8BFF" opacity={0.16 * all} /> : null}
      {ps.map((p, i) => {
        const q = ps[(i + 1) % ps.length];
        const s = easeInOut(prog(t, at + step * i + 0.1, at + step * i + 0.7));
        if (i === ps.length - 1 && all <= 0) return null;
        const ss = i === ps.length - 1 ? easeInOut(all) : s;
        if (ss <= 0) return null;
        const e = {x: lerp(p.x, q.x, ss), y: lerp(p.y, q.y, ss)};
        return (
          <g key={i}>
            <line x1={p.x} y1={p.y} x2={e.x} y2={e.y} stroke="#6FB4FF" strokeWidth={10} opacity={0.25} filter="url(#v2-soft)" />
            <line x1={p.x} y1={p.y} x2={e.x} y2={e.y} stroke="#8CC4FF" strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      {ps.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={9 * easeOutBack(prog(t, at + step * i, at + step * i + 0.3))} fill="#fff" stroke="#3D8BFF" strokeWidth={3} />
      ))}
    </g>
  );
};

/** Red "wall" rising along a country's border (stacked outlines lifted upwards). */
export const TariffWall: React.FC<{cam: Cam; t: number; iso: string; at: number; until: number}> = ({cam, t, iso, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const c = getCountry(iso);
  if (!c) return null;
  const d = pathFor(cam)(c.main as any) ?? '';
  const rise = easeOutBack(prog(t, at, at + 0.6));
  const layers = 6;
  return (
    <g opacity={a}>
      {Array.from({length: layers}, (_, i) => (
        <path key={i} d={d} fill="none" stroke={i === layers - 1 ? '#FF5A6A' : '#B0101F'} strokeWidth={i === layers - 1 ? 3 : 4} transform={`translate(0 ${-i * 2.2 * rise})`} opacity={0.5 + (0.5 * i) / layers} strokeLinejoin="round" />
      ))}
      <path d={d} fill="none" stroke="#FF2E45" strokeWidth={16} opacity={0.25 * rise} filter="url(#v2-soft)" />
    </g>
  );
};

// ================================================================ hook cut-out (real photo, cut out)
/** Trump cut-out rising from the bottom while the hook is spoken. Photo: Gage Skidmore, CC BY-SA 2.0. */
export const HookCutout: React.FC<{t: number; from: number; until: number}> = ({t, from, until}) => {
  if (t < from || t > until) return null;
  const r = easeOut(prog(t, from + 0.05, from + 0.5));
  const out = easeInOut(prog(t, until - 0.4, until));
  const w = 1180;
  const h = w * (1908 / 2810);
  return (
    <div style={{position: 'absolute', left: -60, top: 1760 - h, width: w, height: h, opacity: r * (1 - out), transform: `translateY(${80 * (1 - r)}px) scale(${1 + 0.04 * (t - from)})`, transformOrigin: '50% 100%', filter: `blur(${12 * out}px)`, WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)', maskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)'}}>
      <Img src={staticFile('media/photos/hook1217/trump-angry.png')} style={{width: w, height: h, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.7)) contrast(1.06)'}} />
    </div>
  );
};
