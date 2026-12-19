/**
 * TEST EPISODE · 14 Dec 2026 · new structure (2 s hook, teaser, stories) + lab action graphics + Epidemic Sound SFX.
 * Not part of the skill until the user confirms. Script and sources: docs/2026-12-14-test-script.md.
 * Map actions show what was reported; launch points and routes are illustrative, labelled claims stay attributed.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {OutroCard, Vignettes} from '../components/Brand';
import {Captions} from '../components/Captions';
import {StoryCards} from '../components/Cards';
import {CountryLayer} from '../components/FlatMap';
import {Earth} from '../components/Globe';
import {Markers} from '../components/Markers';
import {Overlays} from '../components/Overlays';
import {useFonts} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {cameraAt, FOCUS, greatCircle, H, project, W, type Cam} from '../lib/geo';
import type {CameraKey, Episode, LonLat} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/2026-12-14.words.json';
import {FlagPlaque, Hostile, Impact, life, measure, Pin, Slab, Smoke, toD, route, type P} from './ActionTest';
import {arc, Burst, DroneGlyph, GlitchTag, rnd} from './ActionTest2';

const D = '14 DEC 2026';
const ALI: LonLat = [47.52, 29.35];
const KUWAIT_CITY: LonLat = [47.98, 29.37];
const HENGAM: LonLat = [55.88, 26.65];
const HORMUZ: LonLat = [56.45, 26.55];

// ================================================================ camera (voice clock)
const CAMERA: CameraKey[] = [
  {t: 0, lon: 40, lat: 28, span: 100},
  {t: 2.2, lon: 43, lat: 29, span: 90},
  // teaser
  {t: 3.25, lon: 49.6, lat: 29.9, span: 13},
  {t: 5.0, lon: 49.4, lat: 29.8, span: 12},
  {t: 5.7, lon: 56.7, lat: 26.2, span: 7.5},
  {t: 7.15, lon: 56.7, lat: 26.2, span: 6.8},
  {t: 7.85, lon: 37.5, lat: 50.5, span: 26},
  {t: 9.0, lon: 37.5, lat: 50.5, span: 24},
  {t: 9.85, lon: -88, lat: 38, span: 62},
  {t: 10.5, lon: -89, lat: 38, span: 58},
  // 1 · Kuwait
  {t: 11.6, lon: 47.9, lat: 29.5, span: 7.5},
  {t: 12.5, lon: 48.1, lat: 29.6, span: 7.2},
  {t: 13.6, lon: 49.4, lat: 30.3, span: 12.5},
  {t: 17.9, lon: 49.2, lat: 30.1, span: 11.6},
  {t: 19.5, lon: 52.2, lat: 28.1, span: 18},
  {t: 22.4, lon: 52.5, lat: 28.0, span: 17},
  {t: 23.3, lon: 55.75, lat: 26.6, span: 7},
  {t: 27.2, lon: 55.8, lat: 26.62, span: 6.4},
  {t: 28.2, lon: 48.0, lat: 29.45, span: 8},
  {t: 33.0, lon: 48.0, lat: 29.45, span: 7.2},
  // 2 · Hormuz
  {t: 34.3, lon: 56.6, lat: 26.3, span: 7.5},
  {t: 43.4, lon: 56.7, lat: 26.2, span: 6.8},
  {t: 44.6, lon: 56.1, lat: 25.9, span: 9.5},
  {t: 48.6, lon: 56.1, lat: 25.9, span: 9},
  {t: 49.6, lon: 57.5, lat: 25.4, span: 8},
  {t: 55.4, lon: 57.5, lat: 25.4, span: 7.4},
  // 3 · Russia
  {t: 56.8, lon: 36.5, lat: 50.0, span: 24},
  {t: 72.6, lon: 36.8, lat: 49.4, span: 21},
  {t: 73.7, lon: 36.6, lat: 48.2, span: 15},
  {t: 77.9, lon: 37.2, lat: 47.9, span: 13.5},
  // 4 · Trump (whole US)
  {t: 79.0, lon: -97, lat: 37.5, span: 56},
  {t: 83.9, lon: -96, lat: 37.5, span: 52},
  {t: 84.9, lon: 53.5, lat: 32.5, span: 26},
  {t: 86.4, lon: 53.5, lat: 32.5, span: 23},
  // close
  {t: 88.0, lon: 30, lat: 32, span: 95},
  {t: 94.5, lon: 20, lat: 32, span: 90},
];

// ================================================================ timed action data
type Shot = {from: LonLat; to: LonLat; launch: number; dur: number};
const TEASER_MISSILES: Shot[] = [
  {from: [50.4, 31.4], to: [47.6, 29.4], launch: 3.45, dur: 1.25},
  {from: [50.9, 30.7], to: [47.45, 29.3], launch: 3.58, dur: 1.2},
  {from: [49.9, 32.1], to: [47.55, 29.25], launch: 3.7, dur: 1.15},
];
const S1_MISSILES: Shot[] = [
  {from: [50.4, 31.5], to: [47.58, 29.4], launch: 14.75, dur: 1.65},
  {from: [50.9, 30.6], to: [47.44, 29.32], launch: 14.9, dur: 1.6},
  {from: [49.9, 32.2], to: [47.55, 29.28], launch: 15.05, dur: 1.65},
  {from: [51.3, 31.8], to: [47.5, 29.38], launch: 15.2, dur: 1.7},
];
const DRONES = Array.from({length: 7}, (_, i) => {
  const launch = 15.45 + i * 0.14;
  const dur = 2.35 + (i % 3) * 0.15;
  const from: LonLat = [50.6 + (rnd(i, 1) - 0.5) * 1.4, 30.9 + (rnd(i, 2) - 0.5) * 1.2];
  const to: LonLat = [ALI[0] + (rnd(i, 3) - 0.5) * 0.25, ALI[1] + (rnd(i, 4) - 0.5) * 0.18];
  const f = i === 1 || i === 4 ? 0.7 + rnd(i, 5) * 0.15 : 1;
  return {launch, dur, from, to, f, hit: launch + dur * f};
});
const TANKERS: {pos: LonLat; at: number; rot: number}[] = [
  {pos: [56.95, 26.05], at: 5.85, rot: -28},
  {pos: [57.25, 25.8], at: 6.1, rot: -40},
  {pos: [56.75, 25.72], at: 6.35, rot: -15},
];

// ================================================================ components
const Salvo: React.FC<{cam: Cam; t: number; shots: Shot[]; until: number}> = ({cam, t, shots, until}) => {
  if (t < shots[0].launch - 0.3 || t > until) return null;
  const fade = 1 - prog(t, until - 0.4, until);
  return (
    <g opacity={fade}>
      {shots.map((s, i) => {
        const pts = arc(cam, s.from, s.to, 0.32 + (i % 3) * 0.04, 40);
        const path = measure(pts);
        const impact = s.launch + s.dur;
        const fp = prog(t, s.launch, impact);
        const sp = Math.pow(fp, 1.5);
        const head = path.at(path.L * sp);
        const trail = 1 - prog(t, impact, impact + 1.4);
        const from = pts[0];
        const puff = t - s.launch;
        return (
          <g key={i}>
            {puff > 0 && puff < 0.9 ? <circle cx={from.x} cy={from.y} r={6 + 26 * easeOut(prog(puff, 0, 0.9))} fill="#c9cdd3" opacity={0.45 * (1 - puff / 0.9)} /> : null}
            {fp > 0 && trail > 0 ? <Smoke path={path} s={sp} fade={trail} /> : null}
            {fp > 0 && fp < 1 ? (
              <g transform={`translate(${head.x} ${head.y}) rotate(${(head.ang * 180) / Math.PI})`}>
                <circle r={20} fill="#FFB547" opacity={0.55} filter="url(#lab-blur6)" />
                <ellipse cx={-14} rx={12 + 4 * Math.sin(t * 80 + i)} ry={3.2} fill="#FFD27A" />
                <ellipse rx={11} ry={3.4} fill="#fff" stroke="#1a1a1a" strokeWidth={1} />
              </g>
            ) : null}
            <Impact p={pts[pts.length - 1]} q={t - impact} seed={i + 3} />
          </g>
        );
      })}
    </g>
  );
};

const Drones: React.FC<{cam: Cam; t: number; until: number}> = ({cam, t, until}) => {
  if (t < DRONES[0].launch || t > until) return null;
  const fade = 1 - prog(t, until - 0.4, until);
  const base = project(cam, ALI);
  return (
    <g opacity={fade}>
      {DRONES.map((d, i) => {
        const m = measure(arc(cam, d.from, d.to, 0.07, 30));
        const fp = prog(t, d.launch, d.launch + d.dur);
        const alive = fp > 0 && fp < d.f;
        const h = m.at(m.L * fp);
        const wob = Math.sin(t * 7 + i * 1.7) * 3;
        const x = h.x - Math.sin(h.ang) * wob;
        const y = h.y + Math.cos(h.ang) * wob;
        const end = m.at(m.L * d.f);
        const tq = t - d.hit;
        const deg = (h.ang * 180) / Math.PI;
        return (
          <g key={i}>
            {alive ? (
              <>
                <path d={toD(m.between(m.L * Math.max(0, fp - 0.14), m.L * fp))} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.5} />
                <g transform={`translate(${x + 6} ${y + 11}) rotate(${deg}) scale(1.5)`} opacity={0.35} filter="url(#lab-blur3)">
                  <path d="M15 0 L-10 -13 L-6 0 L-10 13 Z" fill="#000" />
                </g>
                <g transform={`translate(${x} ${y}) rotate(${deg}) scale(1.5)`}>
                  <DroneGlyph t={t} i={i} />
                </g>
              </>
            ) : null}
            {d.f < 1 && tq > -0.5 && tq < 0
              ? [0, 1, 2].map((k) => {
                  const u = clamp((tq + 0.5) / 0.5 - k * 0.18);
                  if (u <= 0) return null;
                  return <line key={k} x1={lerp(base.x, end.x, Math.max(0, u - 0.12))} y1={lerp(base.y, end.y, Math.max(0, u - 0.12))} x2={lerp(base.x, end.x, u)} y2={lerp(base.y, end.y, u)} stroke="#FFE07A" strokeWidth={2.5} strokeLinecap="round" />;
                })
              : null}
            {d.f < 1 ? <Burst p={end} q={tq} s={0.8} /> : <g transform={`translate(${end.x} ${end.y}) scale(0.6) translate(${-end.x} ${-end.y})`}><Impact p={end} q={tq} seed={i + 9} /></g>}
          </g>
        );
      })}
    </g>
  );
};

/** Tanker hull, then fire + smoke column rising from it. */
const BurningTanker: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; rot: number; until: number; show: number}> = ({cam, t, pos, at, rot, until, show}) => {
  const a = life(t, show, until, 0.3, 0.4);
  if (a <= 0) return null;
  const p = project(cam, pos);
  const q = t - at;
  const fire = q > 0 ? easeOut(prog(q, 0, 0.3)) : 0;
  return (
    <g opacity={a}>
      <g transform={`translate(${p.x} ${p.y}) rotate(${rot + Math.sin(t * 2 + at) * 1.2}) scale(1.25)`} style={{filter: 'drop-shadow(3px 5px 3px rgba(0,0,0,.55))'}}>
        <path d="M36 0 C36 -5 30 -8.5 22 -8.5 L-28 -8.5 L-32 -6 L-32 6 L-28 8.5 L22 8.5 C30 8.5 36 5 36 0 Z" fill="#3a3f46" stroke="#fff" strokeWidth={1.4} />
        <path d="M33 0 C33 -4 28 -6.5 21 -6.5 L-21 -6.5 L-21 6.5 L21 6.5 C28 6.5 33 4 33 0 Z" fill="#5c6a76" />
        <rect x={-29} y={-6.5} width={8} height={13} rx={1} fill="#f2f4f7" />
      </g>
      {q > 0 ? (
        <>
          {[0, 1, 2, 3, 4].map((k) => {
            const ph = (((q * 0.45 + k / 5) % 1) + 1) % 1;
            return <circle key={k} cx={p.x + 8 + ph * 40 + Math.sin(k * 2 + q) * 5} cy={p.y - 10 - ph * 120} r={12 + ph * 30} fill="#2b2b2e" opacity={0.55 * (1 - ph) * fire} filter="url(#lab-blur6)" />;
          })}
          <circle cx={p.x} cy={p.y - 4} r={(22 + 5 * Math.sin(t * 17 + at * 9)) * fire} fill="url(#lab-fire)" opacity={0.95} />
          <circle cx={p.x + 3} cy={p.y - 10} r={(11 + 3 * Math.sin(t * 23 + at)) * fire} fill="#FFE9A8" opacity={0.85} />
          <Impact p={p} q={q} seed={Math.round(at * 10)} />
        </>
      ) : null}
    </g>
  );
};

/** Dashed control links from the base to drones over Hormuz; at `cut` they turn red and break. */
const DataLink: React.FC<{cam: Cam; t: number; at: number; cut: number; until: number}> = ({cam, t, at, cut, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const targets: LonLat[] = [
    [55.6, 26.9],
    [56.6, 26.2],
    [54.4, 26.4],
  ];
  const dead = t > cut;
  const flick = dead && t - cut < 0.5 ? (Math.sin((t - cut) * 90) > 0 ? 1 : 0.2) : 1;
  return (
    <g opacity={a}>
      {targets.map((tg, i) => {
        const m = measure(arc(cam, ALI, tg, 0.1, 30));
        const draw = easeInOut(prog(t, at + i * 0.15, at + i * 0.15 + 1.0));
        const Ld = m.L * draw;
        const brk = dead ? 1 - easeOut(prog(t, cut, cut + 0.7)) : 1;
        const h = m.at(Ld);
        const dx = Math.sin(t * 1.3 + i) * 10;
        return (
          <g key={i}>
            <path d={toD(m.between(0, Ld * brk))} fill="none" stroke={dead ? '#FF3B4E' : '#7DE3FF'} strokeWidth={2.6} strokeDasharray="7 9" strokeDashoffset={-(t - at) * 60} opacity={0.9 * flick} />
            {Array.from({length: 4}, (_, k) => {
              const u = (((t - at) * 0.6 + k / 4 + i * 0.1) % 1 + 1) % 1;
              if (dead || u * m.L > Ld) return null;
              const pp = m.at(u * m.L);
              return <circle key={k} cx={pp.x} cy={pp.y} r={3.5} fill="#E6FBFF" />;
            })}
            {draw > 0.95 ? (
              <g transform={`translate(${h.x + dx} ${h.y}) rotate(${-90 + i * 30})`} opacity={dead ? 1 - prog(t, cut + 0.2, cut + 0.9) : 1}>
                <path d="M0 -15 L3 -3 L18 0 L3 3 L0 14 L-3 3 L-14 1 L-14 -1 L-3 -3 Z" fill="#dfe6ee" stroke="#0f1115" strokeWidth={1.2} transform="scale(1.4)" />
              </g>
            ) : null}
          </g>
        );
      })}
      {(() => {
        const b = project(cam, ALI);
        const ph = (((t - at) / 1.1) % 1 + 1) % 1;
        return <circle cx={b.x} cy={b.y} r={10 + 70 * ph} fill="none" stroke={dead ? '#FF3B4E' : '#7DE3FF'} strokeWidth={3 * (1 - ph)} opacity={1 - ph} />;
      })()}
    </g>
  );
};

/** A strike that does not arrive: dashed arc stops short, red X (per IRGC: "failed"). */
const FailedStrike: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const m = measure(arc(cam, [54.2, 25.4], HENGAM, 0.28, 36));
  const stop = 0.72;
  const p = Math.min(stop, easeOut(prog(t, at, at + 1.0)) * stop);
  const h = m.at(m.L * p);
  const xq = t - (at + 1.0);
  const xs = easeOutBack(prog(xq, 0, 0.3));
  return (
    <g opacity={a}>
      <path d={toD(m.between(0, m.L * p))} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="9 9" strokeDashoffset={-t * 40} opacity={0.85} />
      <path d={toD(m.between(m.L * stop, m.L))} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="3 9" opacity={0.3 * prog(xq, 0, 0.3)} />
      <Burst p={h} q={xq} s={1.1} />
      {xs > 0 ? (
        <g transform={`translate(${h.x} ${h.y}) scale(${xs})`}>
          <circle r={22} fill="#0b0e14" stroke="#FF3B4E" strokeWidth={3} />
          <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#FF3B4E" strokeWidth={4.5} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

const Rings: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number}> = ({cam, t, pos, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const c = project(cam, pos);
  return (
    <g opacity={a}>
      {[0, 1, 2].map((k) => {
        const ph = (((t - at) / 1.2 + k / 3) % 1 + 1) % 1;
        return <ellipse key={k} cx={c.x} cy={c.y} rx={20 + 170 * ph} ry={(20 + 170 * ph) * 0.55} fill="none" stroke="#FF2E45" strokeWidth={4 * (1 - ph)} opacity={1 - ph} />;
      })}
    </g>
  );
};

// ================================================================ stories 2–4
const S2_TANKERS: {pos: LonLat; at: number; rot: number}[] = [
  {pos: [56.95, 25.88], at: 37.6, rot: -30},
  {pos: [57.2, 25.66], at: 37.85, rot: -42},
  {pos: [56.78, 25.58], at: 38.1, rot: -18},
];
const RESTRICTED: LonLat[] = [
  [56.55, 26.1],
  [57.45, 26.05],
  [57.55, 25.45],
  [56.6, 25.35],
];
const MINES: LonLat[] = [
  [56.7, 25.95],
  [57.05, 26.0],
  [57.38, 25.85],
  [56.95, 25.48],
  [57.35, 25.55],
  [56.68, 25.72],
];
const LANES: LonLat[][] = [
  [[54.6, 25.85], [55.6, 26.25], [56.3, 26.5], [56.75, 26.35], [57.2, 25.85], [57.9, 25.2]],
  [[54.6, 26.05], [55.6, 26.45], [56.3, 26.68], [56.9, 26.45], [57.4, 25.95], [58.1, 25.3]],
];
const OMAN_SHIP: LonLat[] = [
  [56.75, 26.25],
  [57.2, 25.75],
  [57.75, 25.25],
  [58.15, 24.95],
];
const OMAN_HIT = 52.95;
const TAGANROG: LonLat = [38.9, 47.23];
const T_DRONES = Array.from({length: 5}, (_, i) => {
  const launch = 75.0 + i * 0.16;
  const dur = 1.35 + (i % 2) * 0.12;
  const from: LonLat = [35.6 + (rnd(i, 11) - 0.5) * 0.8, 47.55 + (rnd(i, 12) - 0.5) * 0.4];
  const to: LonLat = [TAGANROG[0] + (rnd(i, 13) - 0.5) * 0.12, TAGANROG[1] + (rnd(i, 14) - 0.5) * 0.08];
  return {launch, dur, from, to, hit: launch + dur};
});

const Mines: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const poly = toD(RESTRICTED.map((ll) => project(cam, ll))) + 'Z';
  const area = easeOut(prog(t, at + 0.3, at + 0.9));
  return (
    <g opacity={a}>
      <defs>
        <pattern id="restricted" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform={`rotate(45) translate(${((t - at) * 12) % 18} 0)`}>
          <rect width={18} height={18} fill="#B3122A" fillOpacity={0.12} />
          <rect width={6} height={18} fill="#FF3B4E" fillOpacity={0.3} />
        </pattern>
      </defs>
      <g opacity={area}>
        <path d={poly} fill="url(#restricted)" />
        <path d={poly} fill="none" stroke="#FF5468" strokeWidth={2.6} strokeDasharray="10 7" strokeDashoffset={-t * 25} />
      </g>
      {MINES.map((m, i) => {
        const p = project(cam, m);
        const s = easeOutBack(prog(t, at + i * 0.09, at + i * 0.09 + 0.35));
        if (s <= 0) return null;
        const bob = Math.sin(t * 3 + i) * 2;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y + bob}) scale(${s})`}>
            <circle r={16} fill="#FF2E45" opacity={0.25 + 0.15 * Math.sin(t * 5 + i)} filter="url(#lab-blur6)" />
            {Array.from({length: 8}, (_, k) => (
              <line key={k} x1={0} y1={0} x2={Math.cos((k * Math.PI) / 4) * 13} y2={Math.sin((k * Math.PI) / 4) * 13} stroke="#1b1e24" strokeWidth={3} strokeLinecap="round" />
            ))}
            <circle r={8} fill="#2a2f37" stroke="#FF6070" strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

const Lanes: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {LANES.map((lane, i) => {
        const m = measure(route(cam, lane));
        const draw = easeInOut(prog(t, at + i * 0.2, at + i * 0.2 + 1.1));
        const Ld = m.L * draw;
        return (
          <g key={i}>
            <path d={toD(m.between(0, Ld))} fill="none" stroke="#3DDC97" strokeWidth={9} opacity={0.25} filter="url(#lab-blur6)" />
            <path d={toD(m.between(0, Ld))} fill="none" stroke="#7CF0BC" strokeWidth={3} strokeDasharray="12 10" strokeDashoffset={-(t - at) * 50} />
            {Array.from({length: 5}, (_, k) => {
              const u = (((t - at) * 0.22 + k / 5 + i * 0.1) % 1 + 1) % 1;
              if (u * m.L > Ld) return null;
              const pp = m.at(u * m.L);
              return <circle key={k} cx={pp.x} cy={pp.y} r={4.5} fill="#E8FFF4" />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Tanker sailing out of Hormuz; an unidentified projectile drops in from above and hits it. */
const OmanHit: React.FC<{cam: Cam; t: number; at: number; until: number}> = ({cam, t, at, until}) => {
  const a = life(t, at, until, 0.3, 0.4);
  if (a <= 0) return null;
  const m = measure(route(cam, OMAN_SHIP));
  const s = 0.15 + 0.85 * Math.min(1, prog(t, at, OMAN_HIT) * 1.0);
  const h = m.at(m.L * Math.min(s, 0.92));
  const deg = (h.ang * 180) / Math.PI;
  const q = t - OMAN_HIT;
  const drop = prog(t, OMAN_HIT - 0.7, OMAN_HIT);
  const sx = h.x + 160 * (1 - drop);
  const sy = h.y - 420 * (1 - drop);
  return (
    <g opacity={a}>
      <path d={toD(m.between(m.L * Math.max(0, Math.min(s, 0.92) - 0.25), m.L * Math.min(s, 0.92)))} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={8} strokeLinecap="round" filter="url(#lab-blur3)" />
      <g transform={`translate(${h.x} ${h.y}) rotate(${deg}) scale(1.35)`} style={{filter: 'drop-shadow(3px 5px 3px rgba(0,0,0,.55))'}}>
        <path d="M36 0 C36 -5 30 -8.5 22 -8.5 L-28 -8.5 L-32 -6 L-32 6 L-28 8.5 L22 8.5 C30 8.5 36 5 36 0 Z" fill="#3a3f46" stroke="#fff" strokeWidth={1.4} />
        <path d="M33 0 C33 -4 28 -6.5 21 -6.5 L-21 -6.5 L-21 6.5 L21 6.5 C28 6.5 33 4 33 0 Z" fill="#5c6a76" />
        <rect x={-29} y={-6.5} width={8} height={13} rx={1} fill="#f2f4f7" />
      </g>
      {drop > 0 && drop < 1 ? (
        <>
          <line x1={sx + 60} y1={sy - 150} x2={sx} y2={sy} stroke="#fff" strokeOpacity={0.45} strokeWidth={3} />
          <circle cx={sx} cy={sy} r={14} fill="#FFB547" opacity={0.7} filter="url(#lab-blur6)" />
          <circle cx={sx} cy={sy} r={5} fill="#fff" />
        </>
      ) : null}
      {q > 0 ? (
        <>
          {[0, 1, 2, 3].map((k) => {
            const ph = (((q * 0.45 + k / 4) % 1) + 1) % 1;
            return <circle key={k} cx={h.x + 8 + ph * 40} cy={h.y - 10 - ph * 110} r={12 + ph * 28} fill="#2b2b2e" opacity={0.55 * (1 - ph)} filter="url(#lab-blur6)" />;
          })}
          <circle cx={h.x} cy={h.y - 4} r={20 + 5 * Math.sin(t * 17)} fill="url(#lab-fire)" />
          <Impact p={h} q={q} seed={21} />
        </>
      ) : null}
    </g>
  );
};

const TaganrogRaid: React.FC<{cam: Cam; t: number; until: number}> = ({cam, t, until}) => {
  if (t < T_DRONES[0].launch || t > until) return null;
  const fade = 1 - prog(t, until - 0.4, until);
  return (
    <g opacity={fade}>
      {T_DRONES.map((d, i) => {
        const m = measure(arc(cam, d.from, d.to, 0.08, 30));
        const fp = prog(t, d.launch, d.hit);
        const h = m.at(m.L * fp);
        const deg = (h.ang * 180) / Math.PI;
        return (
          <g key={i}>
            {fp > 0 && fp < 1 ? (
              <>
                <path d={toD(m.between(m.L * Math.max(0, fp - 0.18), m.L * fp))} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.5} />
                <g transform={`translate(${h.x} ${h.y}) rotate(${deg}) scale(1.5)`}>
                  <DroneGlyph t={t} i={i} />
                </g>
              </>
            ) : null}
            <g transform={`translate(${d.to[0] ? project(cam, d.to).x : 0} ${project(cam, d.to).y}) scale(0.75) translate(${-project(cam, d.to).x} ${-project(cam, d.to).y})`}>
              <Impact p={project(cam, d.to)} q={t - d.hit} seed={i + 30} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

const flagImg = (iso: string) => staticFile(`flags/${iso.toLowerCase()}.svg`);
const Chip: React.FC<{text: string; s: number; red?: boolean; strike?: boolean}> = ({text, s, red, strike}) => (
  <div
    style={{
      transform: `scale(${s})`,
      opacity: Math.min(1, s * 1.5),
      fontFamily: 'JetBrains Mono, monospace',
      fontWeight: 700,
      fontSize: 25,
      letterSpacing: 1.5,
      padding: '8px 12px 7px',
      background: red ? '#2a0b10' : '#0b0e14',
      color: '#fff',
      border: `2px solid ${red ? '#FF3B4E' : '#fff'}`,
      textDecoration: strike ? 'line-through' : 'none',
      textDecorationColor: '#FF3B4E',
      textDecorationThickness: 3,
      whiteSpace: 'nowrap',
      boxShadow: '0 6px 16px rgba(0,0,0,.55)',
    }}
  >
    {text}
  </div>
);

/** Two rows of truce windows: Russia's (Defence Ministry) vs what Trump announced. */
const TruceBoard: React.FC<{t: number; at: number; trumpAt: number; until: number}> = ({t, at, trumpAt, until}) => {
  const a = life(t, at, until, 0.25, 0.4);
  if (a <= 0) return null;
  const row = (iso: string, label: string, chips: string[], start: number, red: boolean) => {
    const rs = easeOut(prog(t, start, start + 0.3));
    if (rs <= 0) return null;
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 10, opacity: rs, transform: `translateX(${(1 - rs) * -30}px)`}}>
        <img src={flagImg(iso)} style={{width: 48, height: 32, objectFit: 'cover', border: '2px solid #fff'}} />
        <div style={{fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 19, letterSpacing: 2, color: '#fff', background: '#0b0e14', padding: '5px 8px', width: 120}}>{label}</div>
        {chips.map((c, i) => (
          <Chip key={i} text={c} s={easeOutBack(prog(t, start + 0.15 + i * 0.22, start + 0.45 + i * 0.22))} red={red} />
        ))}
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: a}}>
      {row('RU', 'RUSSIA', ['TRUCE 1', 'TRUCE 2', 'TRUCE 3'], at, false)}
      {row('US', 'TRUMP', ['HIS DATES', '≠'], trumpAt, true)}
      {t > trumpAt + 0.6 ? (
        <div style={{transform: `scale(${easeOutBack(prog(t, trumpAt + 0.6, trumpAt + 0.95))})`, fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 24, letterSpacing: 3, color: '#fff', background: '#C8102E', padding: '6px 14px'}}>DATES DON’T MATCH</div>
      ) : null}
    </div>
  );
};

// ================================================================ SFX (Epidemic Sound, downloaded for this episode)
type Sfx = {at: number; f: string; db?: number; ss?: number; dur?: number};
const W2 = 2.25; // whoosh peak offset in the file
const whoosh = (arrive: number, db = -5): Sfx => ({at: arrive - W2, f: 'whoosh', db, dur: 3.2});
const SFX: Sfx[] = [
  {at: 0, f: 'braam', db: -3},
  whoosh(3.2, -4),
  {at: 3.4, f: 'missile', db: -9, ss: 1.0, dur: 2.2},
  ...TEASER_MISSILES.map((m, i): Sfx => ({at: m.launch + m.dur, f: 'explosion-1', db: i ? -10 : -4, dur: 2.0})),
  {at: 4.8, f: 'pop', db: 7},
  whoosh(5.65),
  ...TANKERS.map((tk): Sfx => ({at: tk.at, f: 'explosion-3', db: -7, dur: 1.8})),
  {at: 6.3, f: 'glitch', db: 4, ss: 1.5, dur: 0.6},
  whoosh(7.8),
  {at: 7.95, f: 'glitch', db: 7, ss: 1.5, dur: 1.0},
  {at: 7.95, f: 'pulse', db: 8},
  whoosh(9.8),
  {at: 9.9, f: 'heavy-hit', db: -2, dur: 2.2},
  whoosh(11.5, -3),
  {at: 11.8, f: 'pop', db: 8},
  {at: 12.6, f: 'pop', db: 6},
  {at: 14.55, f: 'missile', db: -4, ss: 0.4, dur: 3.0},
  {at: 15.4, f: 'drone', db: 2, ss: 33, dur: 3.4},
  ...S1_MISSILES.map((m, i): Sfx => ({at: m.launch + m.dur, f: 'explosion-1', db: i ? -11 : -4, dur: 2.2})),
  ...DRONES.map((d, i): Sfx => (d.f < 1 ? {at: d.hit, f: 'air-burst', db: -11, dur: 1.4} : {at: d.hit, f: 'explosion-3', db: i % 2 ? -13 : -9, dur: 1.6})),
  {at: 16.2, f: 'pop', db: 8},
  {at: 18.6, f: 'glitch', db: 6, ss: 1.5, dur: 1.1},
  {at: 19.4, f: 'pulse', db: 6},
  {at: 21.6, f: 'glitch', db: 9, ss: 3.0, dur: 1.0},
  {at: 21.6, f: 'pulse', db: 9},
  whoosh(23.2),
  {at: 24.1, f: 'missile', db: -10, ss: 1.2, dur: 1.5},
  {at: 25.1, f: 'air-burst', db: -6, dur: 1.6},
  {at: 26.4, f: 'pop', db: 8},
  whoosh(28.1),
  {at: 28.9, f: 'heavy-hit', db: -6, dur: 2.0},
  {at: 29.85, f: 'alarm', db: 3, dur: 2.4},
  {at: 32.1, f: 'glitch', db: 4, ss: 0, dur: 0.8},
  whoosh(34.2, -4),
  // 2 · Hormuz
  ...S2_TANKERS.map((tk, i): Sfx => ({at: tk.at, f: 'explosion-3', db: i ? -9 : -5, dur: 1.8})),
  whoosh(44.6, -6),
  whoosh(49.6, -6),
  {at: OMAN_HIT - 0.7, f: 'missile', db: -10, ss: 1.2, dur: 1.0},
  {at: OMAN_HIT, f: 'explosion-1', db: -4, dur: 2.2},
  // 3 · Russia
  whoosh(56.8, -3),
  {at: 62.5, f: 'heavy-hit', db: -8, dur: 1.6},
  whoosh(73.7, -5),
  {at: 75.0, f: 'drone', db: 0, ss: 33, dur: 2.0},
  ...T_DRONES.map((d, i): Sfx => ({at: d.hit, f: 'explosion-3', db: i ? -11 : -5, dur: 1.6})),
  // 4 · Trump
  whoosh(79.0, -3),
  {at: 85.42, f: 'heavy-hit', db: -3, dur: 2.2},
  whoosh(88.0, -6),
  {at: 88.5, f: 'braam', db: -8, dur: 2.8},
];

// No sounds on text: labels, tags and pins appear silently (user, 14 Dec: "suna groaznic").
const TEXT_SFX = new Set(['pop', 'glitch', 'pulse']);
const SFX_ACTIVE = SFX.filter((s) => !TEXT_SFX.has(s.f));

const SfxTrack: React.FC<{delay: number}> = ({delay}) => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX_ACTIVE.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round((s.at + delay) * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1214/${s.f}.mp3`)}
            trimBefore={s.ss ? Math.round(s.ss * fps) : undefined}
            volume={(f) => {
              // SFX bed sits ~10 dB under the voice (user: effects in the background, never as loud as Jay)
              const g = Math.pow(10, (s.db ?? 0) / 20) * 0.17;
              if (!s.dur) return g;
              const left = s.dur * fps - f;
              return g * clamp(left / (0.35 * fps));
            }}
          />
        </Sequence>
      ))}
    </>
  );
};

// ================================================================ episode data (cards, captions, hook)
const KEYS = ['12', 'hours', 'iran', 'base', 'tankers', 'fire', 'ceasefire', "trump's", 'warning', 'kuwait', 'missiles', 'drones', 'hormuz', 'revenge', 'failed', 'criminal', 'escalation', 'not', 'commented', 'mines', 'projectile', 'russia', 'christmas', 'adequate', 'match', '10,000', 'taganrog', 'veto', 'offensive', 'finish', 'bigger', 'comments'];

export const ep1214: Episode = {
  title: 'DeSanta News · 14 Dec 2026 · TEST',
  date: D,
  duration: 94.5,
  audio: 'voice/2026-12-14/take-a.mp3',
  hideOpenerTitle: true,
  openerEnd: 2.0,
  openerPins: [],
  outroStart: 91.6,
  words: wordsFromTranscript(transcript, KEYS),
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: 2.45, line1: 'THE LAST', block: '12 HOURS', sub: 'KUWAIT · HORMUZ · RUSSIA · USA', note: 'DESANTA NEWS · 14 DEC 2026', countdown: 12, faceOff: true, faces: [{name: 'Trump', iso: 'US', src: 'media/photos/trump.png'}, {name: 'Putin', iso: 'RU', src: 'media/photos/putin.png'}]},
  ],
  markers: [
    {type: 'flash', at: 4.75},
    {type: 'flash', at: 9.9},
    {type: 'portrait', pos: [-86, 45], person: {name: 'Donald Trump', role: 'US President', src: 'media/photos/trump.jpg'}, at: 9.4, until: 10.9},
    {type: 'flash', at: 85.42},
    // faces on the names (user: a photo every time an important name is spoken)
    {type: 'portrait', pos: [37.6, 55.7], person: {name: 'Vladimir Putin', role: 'Russian President', src: 'media/photos/putin.jpg'}, at: 7.44, until: 9.6},
    {type: 'portrait', pos: [47.5, 53.0], person: {name: 'Donald Trump', role: 'US President', src: 'media/photos/trump.jpg'}, at: 67.06, until: 68.1},
    {type: 'portrait', pos: [-80.2, 25.8], person: {name: 'Donald Trump', role: 'US President · Doral', src: 'media/photos/trump.jpg'}, at: 78.56, until: 84.8},
  ],
  stories: [
    {
      id: 'kuwait',
      start: 11.0,
      end: 33.7,
      headline: {outlet: 'Al Jazeera', date: D, variant: 'dark', text: 'Why has Iran struck Kuwait’s airbase again?', highlight: {start: 11.8, end: 17.4}},
      media: [{kind: 'video', src: 'media/clips/e4kuwait.mp4', label: 'Night-sky strikes shown with Iran’s claim', tag: 'NBC · TODAY', from: 14.2, to: 33.7, muted: true}],
    },
    {
      id: 'hormuz',
      start: 34.0,
      end: 55.9,
      headline: {outlet: 'Al Jazeera', date: D, variant: 'dark', text: 'Iran war live: IRGC says more tankers on fire in Strait of Hormuz', highlight: {start: 35.4, end: 38.4}},
      media: [
        {kind: 'video', src: 'media/clips/e4ships.mp4', label: 'Ships waiting in the Strait of Hormuz', tag: 'ABC NEWS · REPORT', from: 38.6, to: 44.6, muted: true},
        {kind: 'video', src: 'media/clips/e2hormuz.mp4', label: 'Earlier tanker fire in Hormuz', tag: 'FILE · CENTCOM, NOV', from: 44.6, to: 55.9, muted: true},
      ],
    },
    {
      id: 'russia',
      start: 56.4,
      end: 77.9,
      headline: {outlet: 'The Kyiv Independent', date: D, variant: 'dark', text: 'Ukraine war latest: Russia confirms ceasefire for Christmas, New Year holidays', highlight: {start: 56.9, end: 59.5}},
      media: [{kind: 'video', src: 'media/clips/e4taganrog.mp4', label: 'Satellite & ground images of the Taganrog site', tag: 'ASTRA · REPORT', from: 73.6, to: 77.9, muted: true}],
    },
    {
      id: 'trump',
      start: 78.3,
      end: 86.5,
      headline: {outlet: 'IBTimes', date: D, variant: 'dark', text: '‘Just Finish It All Off’: Trump Threatens Veto Over Iran Restrictions in Defence Bill', highlight: {start: 80.0, end: 86.1}},
      media: [{kind: 'video', src: 'media/clips/e4trump.mp4', label: 'Trump at the G20 summit in Florida', tag: 'FOX 2 · REPORT', from: 78.6, to: 86.5, muted: true}],
    },
  ],
};

// ================================================================ composition
const kicks = [...TEASER_MISSILES, ...S1_MISSILES].map((m) => ({at: m.launch + m.dur, amp: 6})).concat(DRONES.filter((d) => d.f >= 1).map((d) => ({at: d.hit, amp: 3})), TANKERS.map((tk) => ({at: tk.at, amp: 4})), S2_TANKERS.map((tk) => ({at: tk.at, amp: 4})), T_DRONES.map((d) => ({at: d.hit, amp: 3})), [{at: 9.9, amp: 7}, {at: OMAN_HIT, amp: 6}, {at: 85.42, amp: 8}]);
const shake = (t: number) => {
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

export const Ep1214: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1214;
  const t = frame / fps;
  const cam = cameraAt(t, e.camera);
  const sh = shake(t);
  const tilt = 7 * easeInOut(prog(t, 14.2, 15.2)) * (1 - easeInOut(prog(t, 18.6, 19.6)));
  const alert = (prog(t, 29.8, 30.2) - prog(t, 31.6, 32.1)) * (0.55 + 0.45 * Math.sin(t * 6.5));

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) perspective(1700px) rotateX(${tilt}deg) scale(${1 + tilt * 0.012})`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: 'saturate(0.78) brightness(0.78) contrast(1.08)'}}>
          <Earth cam={cam} t={t} />
        </AbsoluteFill>
        <CountryLayer cam={cam} t={t} markers={e.markers} />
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

          {/* teaser */}
          {t > 3.0 && t < 5.8 ? (
            <>
              <Hostile cam={cam} t={t} iso="IR" at={3.3} />
              <Slab cam={cam} t={t} iso="KW" at={3.5} depth={8} until={5.7} />
              <Salvo cam={cam} t={t} shots={TEASER_MISSILES} until={5.7} />
            </>
          ) : null}
          {t > 5.3 && t < 7.7 ? TANKERS.map((tk, i) => <BurningTanker key={i} cam={cam} t={t} pos={tk.pos} at={tk.at} rot={tk.rot} show={5.5 + i * 0.05} until={7.6} />) : null}
          {t > 7.4 && t < 9.6 ? <Hostile cam={cam} t={t} iso="RU" at={7.45} /> : null}
          {t > 9.1 && t < 11.0 ? <Slab cam={cam} t={t} iso="US" at={9.35} depth={7} until={10.9} /> : null}

          {/* 1 · Kuwait */}
          {t > 11.0 && t < 34.0 ? (
            <>
              {t > 12.3 ? <Hostile cam={cam} t={t} iso="IR" at={12.6} /> : null}
              <Slab cam={cam} t={t} iso="KW" at={11.8} depth={11} until={33.8} />
              <Salvo cam={cam} t={t} shots={S1_MISSILES} until={22.6} />
              <Drones cam={cam} t={t} until={22.6} />
              <DataLink cam={cam} t={t} at={19.3} cut={21.6} until={22.8} />
              <FailedStrike cam={cam} t={t} at={24.1} until={27.7} />
              <Rings cam={cam} t={t} pos={KUWAIT_CITY} at={28.9} until={32.2} />
            </>
          ) : null}

          {/* 2 · Hormuz */}
          {t > 34.0 && t < 56.2 ? (
            <>
              {t > 35.2 && t < 44.8 ? <Hostile cam={cam} t={t} iso="IR" at={35.4} /> : null}
              {t > 37.3 && t < 44.6 ? S2_TANKERS.map((tk, i) => <BurningTanker key={i} cam={cam} t={t} pos={tk.pos} at={tk.at} rot={tk.rot} show={37.2 + i * 0.08} until={44.5} />) : null}
              <Mines cam={cam} t={t} at={38.9} until={44.5} />
              <Lanes cam={cam} t={t} at={46.8} until={48.9} />
              <OmanHit cam={cam} t={t} at={50.6} until={56.0} />
            </>
          ) : null}

          {/* 3 · Russia → Taganrog */}
          {t > 56.4 && t < 78.2 ? (
            <>
              <Hostile cam={cam} t={t} iso="RU" at={56.9} />
              {t > 68.2 ? <Slab cam={cam} t={t} iso="UA" at={68.3} depth={7} until={78.0} /> : null}
              <TaganrogRaid cam={cam} t={t} until={78.0} />
            </>
          ) : null}

          {/* 4 · Trump */}
          {t > 78.6 && t < 84.9 ? <Slab cam={cam} t={t} iso="US" at={78.6} depth={8} until={84.8} /> : null}
          {t > 84.6 && t < 91.6 ? <Hostile cam={cam} t={t} iso="IR" at={84.9} /> : null}
        </svg>

        {/* labels */}
        {t > 3.0 && t < 5.8 ? <Pin cam={cam} t={t} pos={ALI} title="ALI AL SALEM AIR BASE" sub="KUWAIT · USED BY US FORCES" at={4.8} until={5.7} /> : null}
        {t > 5.3 && t < 7.7 ? <GlitchTag cam={cam} t={t} pos={[57.0, 26.75]} text="IRAN: 3 TANKERS ON FIRE" at={6.3} until={7.6} /> : null}
        {t > 7.4 && t < 9.6 ? (
          <>
            <FlagPlaque cam={cam} t={t} iso="RU" name="RUSSIA" pos={[42.5, 54.5]} at={7.5} until={9.5} />
            <GlitchTag cam={cam} t={t} pos={[36.5, 49.2]} text="“CEASEFIRE”" at={7.95} until={9.5} />
          </>
        ) : null}
        {t > 11.0 && t < 34.0 ? (
          <>
            <FlagPlaque cam={cam} t={t} iso="KW" name="KUWAIT" pos={[46.9, 29.75]} at={11.9} until={33.6} />
            <FlagPlaque cam={cam} t={t} iso="IR" name="IRAN" pos={[51.4, 32.6]} at={12.7} until={22.5} />
            <Pin cam={cam} t={t} pos={ALI} title="ALI AL SALEM AIR BASE" sub="USED BY US FORCES" at={16.2} until={22.5} />
            <GlitchTag cam={cam} t={t} pos={[49.3, 28.0]} text="IRGC: “DRONE HUB DESTROYED”" at={18.6} until={22.4} />
            <Pin cam={cam} t={t} pos={HENGAM} title="HENGAM ISLAND" sub="IRGC: FAILED US-ISRAELI STRIKE" at={26.4} until={27.6} />
            <GlitchTag cam={cam} t={t} pos={[48.0, 30.75]} text="KUWAIT: “CRIMINAL”" at={28.9} until={33.4} />
            <GlitchTag cam={cam} t={t} pos={[48.3, 28.45]} text="DANGEROUS ESCALATION" at={29.9} until={33.4} />
            <GlitchTag cam={cam} t={t} pos={[48.3, 27.9]} text="WASHINGTON: NO COMMENT" at={32.1} until={33.6} />
          </>
        ) : null}
        {t > 34.0 && t < 56.2 ? (
          <>
            <FlagPlaque cam={cam} t={t} iso="IR" name="IRAN" pos={[56.3, 27.35]} at={35.4} until={44.6} />
            <GlitchTag cam={cam} t={t} pos={[56.95, 26.55]} text="IRAN NAVY: 3 TANKERS ON FIRE" at={37.6} until={44.4} />
            <GlitchTag cam={cam} t={t} pos={[57.0, 25.15]} text="“COORDINATE WITH TEHRAN”" at={40.7} until={44.4} />
            <FlagPlaque cam={cam} t={t} iso="US" name="US MILITARY" pos={[55.2, 27.0]} at={45.06} until={48.9} />
            <GlitchTag cam={cam} t={t} pos={[56.0, 25.2]} text="US: “ROUTES CLEAR OF MINES”" at={47.6} until={48.9} />
            <FlagPlaque cam={cam} t={t} iso="GB" name="UKMTO" pos={[56.6, 26.7]} at={49.2} until={55.8} />
            <Pin cam={cam} t={t} pos={[58.15, 24.95]} title="OFF OMAN" sub="UKMTO: UNKNOWN PROJECTILE" at={54.6} until={55.8} />
          </>
        ) : null}
        {t > 56.4 && t < 78.2 ? (
          <>
            <FlagPlaque cam={cam} t={t} iso="RU" name="RUSSIA" pos={[41.5, 54.0]} at={56.95} until={73.6} />
            <FlagPlaque cam={cam} t={t} iso="RU" name="RUSSIA" pos={[40.2, 50.2]} at={73.8} until={77.9} />
            <GlitchTag cam={cam} t={t} pos={[37.0, 46.2]} text="“ADEQUATE RESPONSE”" at={62.5} until={65.4} />
            <FlagPlaque cam={cam} t={t} iso="UA" name="UKRAINE" pos={[31.0, 49.0]} at={68.3} until={73.6} />
            <FlagPlaque cam={cam} t={t} iso="UA" name="UKRAINE" pos={[33.0, 49.6]} at={73.8} until={77.9} />
            <GlitchTag cam={cam} t={t} pos={[34.0, 52.6]} text="KYIV: 10,000+ EASTER VIOLATIONS" at={71.3} until={73.6} />
            <Pin cam={cam} t={t} pos={TAGANROG} title="TAGANROG" sub="UKRAINE: DRONE FACTORY HIT" at={76.6} until={77.9} />
          </>
        ) : null}
        {t > 78.4 && t < 91.6 ? (
          <>
            <GlitchTag cam={cam} t={t} pos={[-104, 30.5]} text="VETO LIMITS ON IRAN WAR?" at={80.04} until={84.8} />
            <GlitchTag cam={cam} t={t} pos={[53.5, 27.6]} text="“FINISH IT ALL OFF”" at={85.42} until={87.9} />
            <GlitchTag cam={cam} t={t} pos={[40, 31]} text="FINISH IT — OR SOMETHING BIGGER?" at={88.5} until={91.5} />
          </>
        ) : null}
        {t > 56.6 && t < 68.2 ? <TruceBoard t={t} at={59.5} trumpAt={66.5} until={68.1} /> : null}
        <Markers cam={cam} t={t} markers={e.markers} fps={fps} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: Math.max(0, alert) * 0.55, boxShadow: 'inset 0 0 260px 60px rgba(220,20,45,.85)', pointerEvents: 'none'}} />
      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      <Overlays t={t} overlays={e.overlays ?? []} />
      <OutroCard t={t} start={e.outroStart} />
      <Captions t={t} words={e.words} />
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
      <SfxTrack delay={0} />
    </AbsoluteFill>
  );
};

/** Preview: hook + teaser + story 1 (frames 0 … 34.4 s). */
export const EP1214_PREVIEW_SECONDS = 34.4;
export const EP1214_SECONDS = ep1214.duration;
