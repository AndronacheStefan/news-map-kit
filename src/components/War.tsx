import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOut, easeOut, prog, visible} from '../lib/anim';
import {greatCircle, project, type Cam} from '../lib/geo';
import type {LonLat, Marker} from '../lib/types';
import {FONT} from './fonts';
import {IconDisc} from './Icons';

type P = {x: number; y: number};
type Strike = Extract<Marker, {type: 'strike'}>;
type Advance = Extract<Marker, {type: 'advance'}>;
type Move = Extract<Marker, {type: 'move'}>;
type Region = Extract<Marker, {type: 'region'}>;

// ---------- vehicle glyphs (all point to +x, centred on 0,0) ----------
const MissileGlyph: React.FC<{t: number}> = ({t}) => {
  const fl = 1 + 0.25 * Math.sin(t * 70);
  return (
    <g>
      <path d={`M-27 -4 L${-27 - 26 * fl} 0 L-27 4 Z`} fill="#FFB547" />
      <path d={`M-27 -2.5 L${-27 - 14 * fl} 0 L-27 2.5 Z`} fill="#fff6c8" />
      <path d="M-26 -5 L14 -5 L27 0 L14 5 L-26 5 Z" fill="#f4f4f4" stroke="#1a1a1a" strokeWidth={1.5} />
      <rect x={6} y={-5} width={4} height={10} fill="#C8102E" />
      <path d="M-26 -5 L-35 -13 L-19 -5 Z M-26 5 L-35 13 L-19 5 Z" fill="#C8102E" stroke="#1a1a1a" strokeWidth={1} />
    </g>
  );
};

const DroneGlyph = () => <path d="M22 0 L-14 -20 L-9 0 L-14 20 Z" fill="#e2e2e2" stroke="#1a1a1a" strokeWidth={1.8} strokeLinejoin="round" />;

const PlaneGlyph = () => (
  <path
    d="M27 0 C27 -3 23 -4 19 -4 L5 -4 L-8 -25 L-14 -25 L-6 -4 L-18 -4 L-24 -12 L-28 -12 L-25 0 L-28 12 L-24 12 L-18 4 L-6 4 L-14 25 L-8 25 L5 4 L19 4 C23 4 27 3 27 0 Z"
    fill="#fff"
    stroke="#111"
    strokeWidth={1.8}
    strokeLinejoin="round"
  />
);

const ShipGlyph = () => (
  <g stroke="#111" strokeWidth={1.6} strokeLinejoin="round">
    <path d="M30 0 L17 -10 L-28 -10 L-28 10 L17 10 Z" fill="#d6dbe2" />
    <rect x={-14} y={-6} width={18} height={12} fill="#8d96a3" />
    <rect x={-6} y={-3} width={6} height={6} fill="#4a525e" />
  </g>
);

const TankGlyph = () => (
  <g stroke="#0d0f08" strokeWidth={1.6} strokeLinejoin="round">
    <rect x={12} y={-15} width={28} height={4.5} rx={1.5} fill="#3d4419" />
    <path d="M-13 -18 L8 -18 L13 -7 L-17 -7 Z" fill="#5d6a26" />
    <path d="M-28 -7 L24 -7 L31 3 L-31 3 Z" fill="#6b7a2c" />
    <path d="M-31 3 L31 3 L26 14 L-26 14 Z" fill="#23260f" />
    {[-19, -9, 1, 11, 20].map((x) => (
      <circle key={x} cx={x} cy={8.5} r={3.6} fill="#555b3a" />
    ))}
  </g>
);

// ---------- geometry helpers ----------
const smooth = (pts: P[], n = 10): P[] => {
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

/** Polyline with cumulative lengths, sampled by distance. */
const measure = (pts: P[]) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const L = cum[cum.length - 1];
  const at = (d: number) => {
    const dd = Math.max(0, Math.min(L, d));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dd) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const f = (dd - cum[i - 1]) / seg;
    const a = pts[i - 1];
    const b = pts[i];
    return {x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, ang: Math.atan2(b.y - a.y, b.x - a.x)};
  };
  const upTo = (d: number): P[] => {
    const res: P[] = [pts[0]];
    for (let i = 1; i < pts.length && cum[i] < d; i++) res.push(pts[i]);
    const e = at(d);
    res.push({x: e.x, y: e.y});
    return res;
  };
  const between = (d0: number, d1: number): P[] => {
    const res: P[] = [at(d0)];
    for (let i = 1; i < pts.length; i++) if (cum[i] > d0 && cum[i] < d1) res.push(pts[i]);
    res.push(at(d1));
    return res;
  };
  return {L, at, upTo, between};
};

const toD = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');

/** Screen path for a lon/lat route: great circle for 2 points, smoothed polyline otherwise. */
const routePoints = (cam: Cam, path: LonLat[]) => (path.length === 2 ? greatCircle(path[0], path[1], 48).map((ll) => project(cam, ll)).filter((p) => p.z >= 0) : smooth(path.map((ll) => project(cam, ll))));

// ---------- strike ----------
const strikeTimes = (m: Strike) => m.to.map((_, i) => ({launch: m.at + i * (m.stagger ?? 0.22), impact: m.at + i * (m.stagger ?? 0.22) + (m.dur ?? 1.1)}));

const Explosion: React.FC<{p: P; q: number; id: string}> = ({p, q, id}) => {
  if (q < 0) return null;
  const core = 1 - prog(q, 0, 0.3);
  const fire = 1 - prog(q, 0.35, 1.2);
  const ring = prog(q, 0, 0.9);
  const smoke = Math.min(prog(q, 0.3, 0.8), 1 - prog(q, 1.4, 2.6));
  return (
    <g>
      <defs>
        <radialGradient id={`fb-${id}`}>
          <stop offset="0%" stopColor="#FFF7CC" />
          <stop offset="35%" stopColor="#FFB02E" />
          <stop offset="70%" stopColor="#E0301E" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#8B0A14" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`sm-${id}`}>
          <stop offset="0%" stopColor="#2a2a2a" stopOpacity={0.75} />
          <stop offset="100%" stopColor="#2a2a2a" stopOpacity={0} />
        </radialGradient>
      </defs>
      {smoke > 0 ? <circle cx={p.x + 10 * q} cy={p.y - 18 * q} r={40 + 50 * q} fill={`url(#sm-${id})`} opacity={smoke} /> : null}
      {fire > 0 ? <circle cx={p.x} cy={p.y} r={28 + 72 * easeOut(prog(q, 0, 0.5))} fill={`url(#fb-${id})`} opacity={fire} /> : null}
      {ring < 1 ? <circle cx={p.x} cy={p.y} r={10 + 210 * easeOut(ring)} fill="none" stroke="#fff" strokeWidth={5 * (1 - ring)} opacity={1 - ring} /> : null}
      {core > 0 ? <circle cx={p.x} cy={p.y} r={14 + 50 * easeOut(prog(q, 0, 0.25))} fill="#fff" opacity={core} /> : null}
      {/* burning point left behind */}
      <circle cx={p.x} cy={p.y} r={8 + 2 * Math.sin(q * 12)} fill="#FF3B2E" stroke="#fff" strokeWidth={2} opacity={prog(q, 0.4, 0.8)} />
    </g>
  );
};

const StrikeLayer: React.FC<{m: Strike; cam: Cam; t: number; idx: number}> = ({m, cam, t, idx}) => {
  const a = visible(t, m.at, m.until ?? Infinity, 0.05, 0.4);
  if (a <= 0) return null;
  const times = strikeTimes(m);
  const from = project(cam, m.from);
  return (
    <g opacity={a}>
      <circle cx={from.x} cy={from.y} r={9} fill="#FF3B4E" stroke="#fff" strokeWidth={3} />
      {m.to.map((target, i) => {
        const {launch, impact} = times[i];
        const raw = routePoints(cam, [m.from, target]);
        const dist = Math.hypot(raw[raw.length - 1].x - raw[0].x, raw[raw.length - 1].y - raw[0].y);
        const lift = m.weapon === 'drone' ? 0 : Math.min(240, dist * 0.32);
        const pts = raw.map((p, k) => ({x: p.x, y: p.y - lift * Math.sin((Math.PI * k) / (raw.length - 1))}));
        const path = measure(pts);
        const fp = prog(t, launch, impact);
        const flyP = m.weapon === 'drone' ? fp : easeInOut(fp);
        const end = pts[pts.length - 1];
        const gid = `tr-${idx}-${i}`;
        const head = path.at(path.L * flyP);
        const tail = path.at(path.L * Math.max(0, flyP - 0.35));
        return (
          <g key={i}>
            {fp > 0 && fp < 1 ? (
              <>
                <defs>
                  <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={tail.x} y1={tail.y} x2={head.x} y2={head.y}>
                    <stop offset="0%" stopColor="#ffffff" stopOpacity={0} />
                    <stop offset="100%" stopColor={m.weapon === 'drone' ? '#ffffff' : '#FFD27A'} stopOpacity={0.95} />
                  </linearGradient>
                </defs>
                <path d={toD(path.between(path.L * Math.max(0, flyP - 0.35), path.L * flyP))} fill="none" stroke={`url(#${gid})`} strokeWidth={m.weapon === 'drone' ? 3 : 6} strokeLinecap="round" strokeDasharray={m.weapon === 'drone' ? '6 6' : undefined} />
                <g transform={`translate(${head.x} ${head.y}) rotate(${(head.ang * 180) / Math.PI}) scale(${m.weapon === 'drone' ? 0.95 : 1.15})`} style={{filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.6))'}}>
                  {m.weapon === 'drone' ? <DroneGlyph /> : <MissileGlyph t={t} />}
                </g>
              </>
            ) : null}
            <g transform={`translate(${end.x} ${end.y}) scale(${m.boom ?? 1}) translate(${-end.x} ${-end.y})`}><Explosion p={end} q={t - impact} id={`${idx}-${i}`} /></g>
          </g>
        );
      })}
    </g>
  );
};

/** Map shake (px) from every impact: strong kick, fast decay. */
export const shakeAt = (t: number, markers: Marker[]) => {
  let x = 0;
  let y = 0;
  for (const m of markers) {
    if (m.type !== 'strike') continue;
    for (const {impact} of strikeTimes(m)) {
      const q = t - impact;
      if (q < 0 || q > 0.6) continue;
      const amp = 16 * Math.exp(-q * 7);
      x += amp * Math.sin(q * 55);
      y += amp * Math.cos(q * 47);
    }
  }
  return {x, y};
};

// ---------- advance arrow ----------
const AdvanceLayer: React.FC<{m: Advance; cam: Cam; t: number}> = ({m, cam, t}) => {
  const a = visible(t, m.at, m.until ?? Infinity, 0.15, 0.4);
  if (a <= 0) return null;
  const pts = smooth(m.path.map((ll) => project(cam, ll)), 14);
  const path = measure(pts);
  const p = easeInOut(prog(t, m.at, m.at + (m.dur ?? 2.2)));
  const Lp = path.L * p;
  const W0 = 30;
  const headLen = 52;
  const tip = path.at(Lp);
  const bodyEnd = Math.max(0, Lp - headLen * 0.6);
  const red = m.color !== 'blue';
  const fill = red ? '#D6162C' : '#2F6BFF';
  const ang = tip.ang;
  const hx = (dx: number, dy: number) => `${(tip.x + dx * Math.cos(ang) - dy * Math.sin(ang)).toFixed(1)} ${(tip.y + dx * Math.sin(ang) + dy * Math.cos(ang)).toFixed(1)}`;
  const head = `M${hx(0, 0)} L${hx(-headLen, -W0 * 1.15)} L${hx(-headLen * 0.82, 0)} L${hx(-headLen, W0 * 1.15)} Z`;
  const body = toD(path.upTo(bodyEnd));
  const tanks = m.units === 'none' ? [] : [0, 1, 2].map((k) => Lp - headLen - 26 - k * 74).filter((d) => d > 10);
  return (
    <g opacity={a} style={{filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.45))'}}>
      {bodyEnd > 2 ? (
        <>
          <path d={body} fill="none" stroke="#fff" strokeWidth={W0 + 10} strokeLinecap="round" strokeLinejoin="round" />
          <path d={body} fill="none" stroke={fill} strokeWidth={W0} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
      {p > 0.02 ? <path d={head} fill={fill} stroke="#fff" strokeWidth={5} strokeLinejoin="round" /> : null}
      {tanks.map((d, k) => {
        const q = path.at(d);
        const flip = Math.cos(q.ang) < 0;
        const tilt = (flip ? q.ang - Math.PI : q.ang) * 0.25 * (180 / Math.PI);
        const bob = Math.sin(t * 22 + k * 2) * 1.4;
        if (m.units === 'troops') {
          return (
            <foreignObject key={k} x={q.x - 22} y={q.y - 22 + bob} width={44} height={44}>
              <IconDisc name="people" size={44} />
            </foreignObject>
          );
        }
        return (
          <g key={k} transform={`translate(${q.x} ${q.y - 4 + bob}) rotate(${tilt}) scale(${flip ? -1.05 : 1.05} 1.05)`}>
            <TankGlyph />
          </g>
        );
      })}
    </g>
  );
};

// ---------- moving vehicle ----------
const MoveLayer: React.FC<{m: Move; cam: Cam; t: number}> = ({m, cam, t}) => {
  const a = visible(t, m.at, m.until ?? Infinity, 0.2, 0.4);
  if (a <= 0) return null;
  const pts = routePoints(cam, m.path);
  const path = measure(pts);
  const p = easeInOut(prog(t, m.at, m.at + (m.dur ?? 2)));
  const head = path.at(path.L * p);
  const trail = m.trail ?? 'dashed';
  const flip = m.vehicle === 'tank' && Math.cos(head.ang) < 0;
  const rot = m.vehicle === 'tank' ? 0 : (head.ang * 180) / Math.PI;
  return (
    <g opacity={a}>
      {trail !== 'none' && p > 0 ? (
        <path d={toD(path.upTo(path.L * p))} fill="none" stroke={m.vehicle === 'ship' ? 'rgba(255,255,255,.75)' : '#fff'} strokeWidth={m.vehicle === 'ship' ? 6 : 3.5} strokeDasharray={trail === 'dashed' ? '12 10' : undefined} strokeLinecap="round" />
      ) : null}
      <g transform={`translate(${head.x} ${head.y}) rotate(${rot}) scale(${flip ? -1.2 : 1.2} 1.2)`} style={{filter: 'drop-shadow(0 4px 5px rgba(0,0,0,.6))'}}>
        {m.vehicle === 'plane' ? <PlaneGlyph /> : m.vehicle === 'ship' ? <ShipGlyph /> : m.vehicle === 'drone' ? <DroneGlyph /> : <TankGlyph />}
      </g>
    </g>
  );
};

// ---------- region ----------
const RegionLayer: React.FC<{m: Region; cam: Cam; t: number; idx: number}> = ({m, cam, t, idx}) => {
  const a = visible(t, m.at, m.until ?? Infinity, 0.1, 0.4);
  if (a <= 0) return null;
  const col = m.color === 'blue' ? ['#2F6BFF', '#9DB8FF'] : m.color === 'white' ? ['#ffffff', '#ffffff'] : ['#D6162C', '#FF3B4E'];
  const d = m.rings.map((r) => toD(r.map((ll) => project(cam, ll))) + 'Z').join('');
  const draw = easeInOut(prog(t, m.at, m.at + 0.9));
  const fill = easeOut(prog(t, m.at + 0.6, m.at + 1.1));
  const pid = `hatch-${idx}`;
  return (
    <g opacity={a}>
      <defs>
        <pattern id={pid} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={16} fill={col[0]} fillOpacity={0.28} />
          <rect width={5} height={16} fill={col[0]} fillOpacity={0.55} />
        </pattern>
      </defs>
      <path d={d} fill={`url(#${pid})`} opacity={fill} />
      <path d={d} fill="none" stroke="rgba(0,0,0,.5)" strokeWidth={8} pathLength={1} strokeDasharray={`${draw} 1`} />
      <path d={d} fill="none" stroke={col[1]} strokeWidth={4} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinejoin="round" />
    </g>
  );
};

const RegionLabel: React.FC<{m: Region; cam: Cam; t: number}> = ({m, cam, t}) => {
  if (!m.label) return null;
  const a = visible(t, m.at + 0.7, m.until ?? Infinity, 0.25, 0.4);
  if (a <= 0) return null;
  const ring = m.rings[0];
  const c = m.labelPos ?? ([ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length] as LonLat);
  const p = project(cam, c);
  const s = easeOut(prog(t, m.at + 0.7, m.at + 1.0));
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * s})`}}>
      <div style={{display: 'flex', alignItems: 'stretch', boxShadow: '0 4px 12px rgba(0,0,0,.55)'}}>
        <div style={{width: 7, background: '#FF3B4E'}} />
        <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 20, letterSpacing: 2.4, textTransform: 'uppercase', background: '#0b0e14', color: '#fff', padding: '8px 12px 7px', whiteSpace: 'nowrap'}}>{m.label}</div>
      </div>
    </div>
  );
};

const LaunchLabel: React.FC<{m: Strike; cam: Cam; t: number}> = ({m, cam, t}) => {
  if (!m.label) return null;
  const a = visible(t, m.at, m.until ?? Infinity, 0.2, 0.4);
  if (a <= 0) return null;
  const p = project(cam, m.from);
  const right = p.x > 640; // keep the tag on screen: put it on the left of points near the right edge
  return (
    <div style={{position: 'absolute', ...(right ? {right: 1080 - p.x + 16} : {left: p.x + 16}), top: p.y + 12, opacity: a, fontFamily: FONT.mono, fontWeight: 700, fontSize: 17, letterSpacing: 2.2, textTransform: 'uppercase', background: '#C8102E', color: '#fff', padding: '6px 9px 5px', whiteSpace: 'nowrap'}}>
      {m.label}
    </div>
  );
};

/** Animated war graphics in screen space (they ride with the camera). */
export const War: React.FC<{cam: Cam; t: number; markers: Marker[]}> = ({cam, t, markers}) => (
  <AbsoluteFill>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {markers.map((m, i) => (m.type === 'region' ? <RegionLayer key={i} m={m} cam={cam} t={t} idx={i} /> : null))}
      {markers.map((m, i) => (m.type === 'advance' ? <AdvanceLayer key={i} m={m} cam={cam} t={t} /> : null))}
      {markers.map((m, i) => (m.type === 'move' ? <MoveLayer key={i} m={m} cam={cam} t={t} /> : null))}
      {markers.map((m, i) => (m.type === 'strike' ? <StrikeLayer key={i} m={m} cam={cam} t={t} idx={i} /> : null))}
    </svg>
    {markers.map((m, i) => (m.type === 'region' ? <RegionLabel key={`rl${i}`} m={m} cam={cam} t={t} /> : null))}
    {markers.map((m, i) => (m.type === 'strike' ? <LaunchLabel key={`ll${i}`} m={m} cam={cam} t={t} /> : null))}
  </AbsoluteFill>
);
