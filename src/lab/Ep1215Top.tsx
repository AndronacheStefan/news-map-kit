/**
 * TEST (top-video structure) · 15 Dec 2026 · 2 s hook straight into story 1 (no teaser) + camera rules from
 * docs/camera-analysis/ANALIZA-CAMERA.md: the camera is still during a beat, one eased ~0.75 s move per
 * location change, target at y≈29 %, slow moves only under the hook and at the close.
 * Not part of the skill until the user confirms. Script and sources: docs/2026-12-15-script.md.
 * Map actions show what was reported; routes and launch points are illustrative, claims stay attributed.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {OutroCard, Vignettes} from '../components/Brand';
import {Captions} from '../components/Captions';
import {StoryCards} from '../components/Cards';
import {CountryLayer} from '../components/FlatMap';
import {Earth} from '../components/Globe';
import {Markers} from '../components/Markers';
import {Overlays} from '../components/Overlays';
import {FONT, useFonts} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {cameraAt, FOCUS, getCountry, H, project, W, type Cam} from '../lib/geo';
import type {CameraKey, Episode, LonLat} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/ep1215top.words.json';
import {FlagPlaque, Hostile, Impact, life, measure, Pin, Slab, Smoke, toD} from './ActionTest';
import {arc, Burst, DroneGlyph, rnd} from './ActionTest2';
import {GeoFrame, geoFeature, SatPatch, Tag, usState, type Patch} from './MapFrames';
import {HeadlineCard} from '../components/Cards';
import {AdversaryFill, CounterPlate, pathFor, EdgePulse, FlagPole, FlagSticker, TravelStreak, V2Defs} from '../v2/Treatments';
import riyadhGeo from '../geo/riyadh.json';

const D = '15 DEC 2026';
const DC: LonLat = [-77.03, 38.9];
const ANNAPOLIS: LonLat = [-76.49, 38.98];
const OAK_RIDGE: LonLat = [-84.27, 35.93];
const NNSS: LonLat = [-116.05, 37.12];
const LONDON: LonLat = [-0.13, 51.5];
const MOSCOW: LonLat = [37.62, 55.75];
const TEHRAN: LonLat = [51.39, 35.69];
const BEIJING: LonLat = [116.4, 39.9];
const PYONGYANG: LonLat = [125.75, 39.03];
const RIYADH: LonLat = [46.68, 24.71];
const OLAYA: LonLat = [46.675, 24.695];
const KINGDOM_TOWER: LonLat = [46.6857, 24.7114];
const SAADA: LonLat = [43.76, 16.94];
const DORAL: LonLat = [-80.36, 25.81];
const NASA_HQ: LonLat = [-77.0164, 38.883];
const RIYADH_CTR: LonLat = [47.03, 24.74];

// state / city outlines and the sharp imagery under them (Sentinel-2 cloudless 2016 · EOX · CC BY 4.0)
const NEVADA = usState('32');
const MARYLAND = usState('24');
const DCF = usState('11');
const RIYADH_F = geoFeature(riyadhGeo);
const PATCHES: Patch[] = [
  {src: 'sat/ep1215/arabia-z6.jpg', bbox: [33, 9, 59, 33], span: 30},
  {src: 'sat/ep1215/uk-z7.jpg', bbox: [-11, 48.5, 4, 60], span: 16},
  {src: 'sat/ep1215/nevada-z7.jpg', bbox: [-121.5, 33.5, -112.5, 43.5], span: 16},
  {src: 'sat/ep1215/maryland-z8.jpg', bbox: [-80.5, 36.8, -73.8, 41.2], span: 6.5},
  {src: 'sat/ep1215/riyadh-z10.jpg', bbox: [45.2, 22.3, 48.1, 27], span: 3, filter: 'brightness(0.8) saturate(0.85)'},
  {src: 'sat/ep1215/dc-z12.jpg', bbox: [-77.4, 38.45, -76.66, 39.35], span: 0.6},
  {src: 'sat/ep1215/riyadh-z12.jpg', bbox: [46.25, 24.1, 47.15, 25.35], span: 0.8, filter: 'brightness(0.8) saturate(0.85)'},
];

// ================================================================ camera (voice clock)
// Each location: an arrival key and a hold key at the same spot → the camera is perfectly still in between.
type Stop = {from: number; to: number; lon: number; lat: number; span: number};
const STOPS: Stop[] = [
  // hook: slow push on the globe
  {from: 0, to: 0, lon: -30, lat: 38, span: 110},
  {from: 4.7, to: 4.7, lon: -45, lat: 38, span: 98},
  // preview · 3 threads, a new place every ~5 s
  {from: 5.6, to: 10.25, lon: -97, lat: 38.5, span: 60},
  {from: 10.9, to: 13.45, lon: 45.5, lat: 21, span: 30},
  {from: 14.1, to: 19.25, lon: 62, lat: 45, span: 125},
  // 1 · the hack
  {from: 20.0, to: 31.7, lon: -97, lat: 38.5, span: 60},
  // "not even the scariest part" · 2 · the bloc
  {from: 32.7, to: 42.35, lon: 45, lat: 45, span: 46},
  {from: 43.0, to: 48.6, lon: 82, lat: 44, span: 100},
  // 3 · Riyadh
  {from: 49.4, to: 56.95, lon: 45.5, lat: 20.5, span: 26},
  {from: 57.55, to: 59.9, lon: RIYADH_CTR[0], lat: RIYADH_CTR[1], span: 2.3},
  // recap on the globe, then the question
  {from: 60.7, to: 63.6, lon: 52, lat: 38, span: 115},
  {from: 67.6, to: 67.6, lon: 40, lat: 36, span: 125},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span}],
);
/** Moves = gaps between one stop's hold end and the next stop's arrival (for whooshes). */
const MOVES = STOPS.slice(1).map((s, i) => ({start: STOPS[i].to, end: s.from}));

// ================================================================ new action graphics
/** A hit site: brackets lock on, pulse, and red data packets stream out of it. */
const Breach: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number; s?: number}> = ({cam, t, pos, at, until, s = 1}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const p = project(cam, pos);
  const q = t - at;
  const k = easeOutBack(prog(q, 0, 0.35));
  const d = (70 - 36 * k) * s;
  const L = 16 * s;
  const ph = ((q / 1.3) % 1 + 1) % 1;
  return (
    <g opacity={a}>
      <circle cx={p.x} cy={p.y} r={(14 + 80 * ph) * s} fill="none" stroke="#FF2E45" strokeWidth={3 * (1 - ph)} opacity={1 - ph} />
      <circle cx={p.x} cy={p.y} r={20 * s} fill="#FF2E45" opacity={0.25 + 0.1 * Math.sin(t * 9)} filter="url(#lab-blur6)" />
      {[
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([sx, sy], i) => (
        <path key={i} d={`M${p.x + sx * d} ${p.y + sy * (d - L)} L${p.x + sx * d} ${p.y + sy * d} L${p.x + sx * (d - L)} ${p.y + sy * d}`} fill="none" stroke="#FF3B4E" strokeWidth={3.5} strokeLinecap="square" />
      ))}
      {q > 0.35
        ? Array.from({length: 7}, (_, i) => {
            const u = (((q - 0.35) * 0.7 + i / 7) % 1 + 1) % 1;
            const x = p.x + (u * 90 + Math.sin(i * 3.1) * 18) * s;
            const y = p.y - u * 230 * s;
            return <rect key={i} x={x - 4} y={y - 4} width={8} height={8} fill={i % 3 ? '#FF5468' : '#fff'} opacity={(1 - u) * 0.95} />;
          })
        : null}
    </g>
  );
};

/** Dashed red line that grows from one named site to the next ("the list"). */
const Chain: React.FC<{cam: Cam; t: number; pts: LonLat[]; ats: number[]; until: number}> = ({cam, t, pts, ats, until}) => {
  const a = life(t, ats[1] ?? ats[0], until, 0.2, 0.4);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {pts.slice(1).map((b, i) => {
        const m = measure(arc(cam, pts[i], b, 0.12, 30));
        const dr = easeInOut(prog(t, ats[i + 1], ats[i + 1] + 0.6));
        if (dr <= 0) return null;
        return <path key={i} d={toD(m.between(0, m.L * dr))} fill="none" stroke="#FF5468" strokeWidth={2.4} strokeDasharray="8 8" strokeDashoffset={-t * 30} opacity={0.85} />;
      })}
    </g>
  );
};

/** Animated flow along an arc: packets, or drone glyphs. Arrowhead when fully drawn. */
export const Flow: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; until: number; color: string; lift?: number; drones?: boolean}> = ({cam, t, from, to, at, until, color, lift = 0.22, drones}) => {
  const a = life(t, at, until, 0.15, 0.4);
  if (a <= 0) return null;
  const m = measure(arc(cam, from, to, lift, 40));
  const dr = easeInOut(prog(t, at, at + 0.8));
  const Ld = m.L * dr;
  const end = m.at(m.L);
  const head = m.at(Ld);
  return (
    <g opacity={a}>
      <path d={toD(m.between(0, Ld))} fill="none" stroke={color} strokeWidth={10} opacity={0.22} filter="url(#lab-blur6)" />
      <path d={toD(m.between(0, Ld))} fill="none" stroke={color} strokeWidth={3.4} strokeDasharray="12 9" strokeDashoffset={-(t - at) * 55} />
      {dr >= 1
        ? Array.from({length: drones ? 3 : 5}, (_, k) => {
            const u = (((t - at - 0.8) * (drones ? 0.32 : 0.45) + k / (drones ? 3 : 5)) % 1 + 1) % 1;
            const pp = m.at(m.L * u);
            if (drones)
              return (
                <g key={k} transform={`translate(${pp.x} ${pp.y}) rotate(${(pp.ang * 180) / Math.PI}) scale(1.3)`}>
                  <DroneGlyph t={t} i={k} />
                </g>
              );
            return <circle key={k} cx={pp.x} cy={pp.y} r={5} fill="#fff" stroke={color} strokeWidth={2} />;
          })
        : null}
      {dr > 0.02 && dr < 1 ? <circle cx={head.x} cy={head.y} r={7} fill="#fff" /> : null}
      {dr >= 1 ? (
        <g transform={`translate(${end.x} ${end.y}) rotate(${(end.ang * 180) / Math.PI})`}>
          <path d="M4 0 L-14 -9 L-9 0 L-14 9 Z" fill={color} stroke="#fff" strokeWidth={1.5} />
        </g>
      ) : null}
    </g>
  );
};

/** Pulsing red ring at a capital (used for the "all at the same time" beat). */
export const Alarm: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number}> = ({cam, t, pos, at, until}) => {
  const a = life(t, at, until, 0.15, 0.4);
  if (a <= 0) return null;
  const c = project(cam, pos);
  return (
    <g opacity={a}>
      {[0, 1].map((k) => {
        const ph = (((t - at) / 0.9 + k / 2) % 1 + 1) % 1;
        return <circle key={k} cx={c.x} cy={c.y} r={10 + 60 * ph} fill="none" stroke="#FF2E45" strokeWidth={4 * (1 - ph)} opacity={1 - ph} />;
      })}
      <circle cx={c.x} cy={c.y} r={7} fill="#FF2E45" stroke="#fff" strokeWidth={2} />
    </g>
  );
};

/** Missile on an arc that gets hit by an interceptor at fraction `f` of its path. */
const Intercept: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; launch: number; dur: number; f: number; until: number; lift?: number}> = ({cam, t, from, to, launch, dur, f, until, lift = 0.3}) => {
  const a = life(t, launch - 0.2, until, 0.2, 0.4);
  if (a <= 0) return null;
  const m = measure(arc(cam, from, to, lift, 40));
  const hit = launch + dur * f;
  const fp = Math.min(f, prog(t, launch, launch + dur));
  const head = m.at(m.L * fp);
  const meet = m.at(m.L * f);
  const base = project(cam, to);
  const iu = easeOut(prog(t, hit - 0.55, hit));
  const ix = lerp(base.x, meet.x, iu);
  const iy = lerp(base.y, meet.y, iu) - Math.sin(iu * Math.PI) * 40;
  const trail = 1 - prog(t, hit, hit + 1.4);
  return (
    <g opacity={a}>
      {fp > 0 && trail > 0 ? <Smoke path={m} s={fp} fade={trail} /> : null}
      {t > launch && t < hit ? (
        <g transform={`translate(${head.x} ${head.y}) rotate(${(head.ang * 180) / Math.PI})`}>
          <circle r={18} fill="#FFB547" opacity={0.55} filter="url(#lab-blur6)" />
          <ellipse cx={-14} rx={12 + 4 * Math.sin(t * 80)} ry={3.2} fill="#FFD27A" />
          <ellipse rx={11} ry={3.4} fill="#fff" stroke="#1a1a1a" strokeWidth={1} />
        </g>
      ) : null}
      {t > hit - 0.55 && t < hit ? (
        <>
          <line x1={base.x} y1={base.y} x2={ix} y2={iy} stroke="#BFF3FF" strokeOpacity={0.5} strokeWidth={2.5} />
          <circle cx={ix} cy={iy} r={6} fill="#E6FBFF" />
        </>
      ) : null}
      <Burst p={meet} q={t - hit} s={1.4} />
    </g>
  );
};

/** Drone wave aimed at a city, shot down short of it. */
const DroneWave: React.FC<{cam: Cam; t: number; to: LonLat; at: number; until: number}> = ({cam, t, to, at, until}) => {
  const a = life(t, at - 0.1, until, 0.2, 0.4);
  if (a <= 0) return null;
  const base = project(cam, to);
  return (
    <g opacity={a}>
      {Array.from({length: 4}, (_, i) => {
        const from: LonLat = [46.05 + (rnd(i, 41) - 0.5) * 0.5, 24.12 + (rnd(i, 42) - 0.5) * 0.3];
        const m = measure(arc(cam, from, to, 0.06, 30));
        const launch = at + i * 0.18;
        const dur = 1.6 + (i % 2) * 0.15;
        const f = 0.55 + rnd(i, 43) * 0.15;
        const hit = launch + dur * f;
        const fp = Math.min(f, prog(t, launch, launch + dur));
        const h = m.at(m.L * fp);
        const end = m.at(m.L * f);
        const tq = t - hit;
        return (
          <g key={i}>
            {t > launch && t < hit ? (
              <>
                <path d={toD(m.between(m.L * Math.max(0, fp - 0.14), m.L * fp))} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.5} />
                <g transform={`translate(${h.x} ${h.y}) rotate(${(h.ang * 180) / Math.PI}) scale(1.5)`}>
                  <DroneGlyph t={t} i={i} />
                </g>
              </>
            ) : null}
            {tq > -0.45 && tq < 0
              ? [0, 1, 2].map((k) => {
                  const u = clamp((tq + 0.45) / 0.45 - k * 0.18);
                  if (u <= 0) return null;
                  return <line key={k} x1={lerp(base.x, end.x, Math.max(0, u - 0.12))} y1={lerp(base.y, end.y, Math.max(0, u - 0.12))} x2={lerp(base.x, end.x, u)} y2={lerp(base.y, end.y, u)} stroke="#FFE07A" strokeWidth={2.5} strokeLinecap="round" />;
                })
              : null}
            <Burst p={end} q={tq} s={0.85} />
          </g>
        );
      })}
    </g>
  );
};

/** Flashing red/blue emergency lights moving through a district. */
const Ambulances: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number}> = ({cam, t, pos, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const c = project(cam, pos);
  return (
    <g opacity={a}>
      {[0, 1, 2].map((i) => {
        const u = (((t - at) * 0.18 + i / 3) % 1 + 1) % 1;
        const x = c.x - 120 + u * 240 + (i - 1) * 10;
        const y = c.y + 40 - u * 70 + (i - 1) * 34;
        const on = Math.sin(t * 22 + i * 2) > 0;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={16} fill={on ? '#FF2E45' : '#3D8BFF'} opacity={0.55} filter="url(#lab-blur6)" />
            <circle cx={x} cy={y} r={5} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
};

/** Hit with a rising smoke column (Kingdom Tower, last week). */
const SmokingHit: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number}> = ({cam, t, pos, at, until}) => {
  const a = life(t, at, until, 0.2, 0.4);
  if (a <= 0) return null;
  const p = project(cam, pos);
  const q = t - at;
  return (
    <g opacity={a}>
      {[0, 1, 2, 3, 4].map((k) => {
        const ph = (((q * 0.4 + k / 5) % 1) + 1) % 1;
        return <circle key={k} cx={p.x + 10 + ph * 50} cy={p.y - 14 - ph * 150} r={14 + ph * 34} fill="#2b2b2e" opacity={0.6 * (1 - ph) * clamp(q / 0.4)} filter="url(#lab-blur6)" />;
      })}
      <circle cx={p.x} cy={p.y - 4} r={22 + 5 * Math.sin(t * 17)} fill="url(#lab-fire)" opacity={clamp(q / 0.2)} />
      <Impact p={p} q={q} seed={51} />
    </g>
  );
};

/** "≈80 US AGENCIES" chip counting up on the map. */
const AgencyCount: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number}> = ({cam, t, pos, at, until}) => {
  const a = life(t, at, until, 0.2, 0.3);
  if (a <= 0) return null;
  const p = project(cam, pos);
  const n = Math.round(80 * easeOut(prog(t, at, at + 0.9)));
  const s = easeOutBack(prog(t, at, at + 0.35));
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${s})`, opacity: a, textAlign: 'center'}}>
      <div style={{display: 'inline-block', fontFamily: 'JetBrains Mono, monospace', fontWeight: 800, fontSize: 58, lineHeight: 1, color: '#fff', background: '#0b0e14', padding: '8px 18px 6px', boxShadow: '0 6px 16px rgba(0,0,0,.45)'}}>≈{n}</div>
      <div style={{fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 17, letterSpacing: 1.6, color: '#0b0e14', background: '#fff', padding: '4px 10px 3px'}}>US AGENCIES ON HACKERS’ LIST</div>
    </div>
  );
};

// ================================================================ word icons: radiation sign on "nuclear", NASA insignia on "NASA"
const ICON = 66; // px: readable on a phone, smaller than a pin label
const Badge: React.FC<{cam: Cam; t: number; kind: 'nuclear' | 'nasa'; at: number; until: number; pos?: LonLat; screen?: {x: number; y: number}; dx?: number; dy?: number}> = ({cam, t, kind, at, until, pos, screen, dx = 0, dy = 0}) => {
  const a = life(t, at, until, 0.12, 0.3);
  if (a <= 0) return null;
  const p = screen ?? project(cam, pos!);
  const s = easeOutBack(prog(t, at, at + 0.32));
  return (
    <div style={{position: 'absolute', left: p.x + dx, top: p.y + dy, opacity: a, transform: `translate(-50%, -50%) scale(${s})`, filter: 'drop-shadow(0 5px 8px rgba(0,0,0,.6))'}}>
      {kind === 'nuclear' ? (
        <svg width={ICON} height={ICON} viewBox="-34 -34 68 68">
          <circle r={32} fill="#FFD21F" stroke="#0b0e14" strokeWidth={3} />
          <circle r={4.6} fill="#0b0e14" />
          {[0, 120, 240].map((r) => (
            <path key={r} d="M0 -8 L-12 -26.5 A28 28 0 0 1 12 -26.5 Z" transform={`rotate(${r + 180})`} fill="#0b0e14" />
          ))}
        </svg>
      ) : (
        <Img src={staticFile('media/logos/nasa.svg')} style={{width: ICON * 1.22, height: 'auto', display: 'block'}} />
      )}
    </div>
  );
};

// ================================================================ hook: three big leader cut-outs (reference style)
type Lead = {src: string; h: number; top: number; cx: number; crop?: number; z: number};
// heights/tops tuned so the eye lines match whatever each photo's crop; `crop` hides the lower part (Xi's microphones)
const LEADERS: Lead[] = [
  {src: 'media/photos/putin.png', h: 800, top: 800, cx: 190, z: 1},
  {src: 'media/photos/trump.png', h: 730, top: 728, cx: 895, z: 1},
  {src: 'media/photos/xi.png', h: 1090, top: 806, cx: 540, crop: 0.7, z: 2},
];
const HookTrio: React.FC<{t: number; until: number; from?: number}> = ({t: tt, until, from = 0}) => {
  const t = tt - from + 0;
  if (tt < from || tt > until) return null;
  until = until - from;
  const push = easeInOut(prog(t, until - 0.65, until));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {LEADERS.map((l, i) => {
        const r = easeOut(prog(t, 0.15 + i * 0.1, 0.65 + i * 0.1));
        const mid = l.z === 2;
        const s = 1 + push * (mid ? 0.7 : 0.25);
        const w = (l.h * (l.src.includes('putin') ? 386 / 542 : l.src.includes('trump') ? 960 / 1150 : 729 / 878));
        const vis = l.crop ? l.h * l.crop : l.h;
        const side = l.cx < 540 ? -1 : l.cx > 540 ? 1 : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: l.cx - w / 2,
              top: l.top,
              width: w,
              height: vis,
              overflow: 'hidden',
              zIndex: l.z,
              opacity: r * (1 - push * (mid ? 0.55 : 1)),
              transform: `translate(${side * 140 * (1 - r) + side * 120 * push}px, ${80 * (1 - r)}px) scale(${s})`,
              transformOrigin: '50% 35%',
              filter: `blur(${push * (mid ? 6 : 18)}px)`,
              WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 30%)',
              maskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 30%)',
            }}
          >
            <Img src={staticFile(l.src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: l.h, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.7)) contrast(1.06)'}} />
          </div>
        );
      })}
      {/* base fades into black like the references */}
      <AbsoluteFill style={{background: 'linear-gradient(0deg, #000 0%, rgba(0,0,0,.95) 22%, rgba(0,0,0,0) 40%)', opacity: 1 - push}} />
    </AbsoluteFill>
  );
};

// ================================================================ SFX (Epidemic Sound, downloaded for this episode)
type Sfx = {at: number; f: string; db?: number; ss?: number; dur?: number};
const WPEAK = 0.98; // whoosh peak offset in the file
const SFX: Sfx[] = [
  {at: 0, f: 'braam', db: -3, dur: 3.8},
  {at: 4.22, f: 'hit', db: -6, dur: 2.0},
  ...MOVES.filter((m) => m.end - m.start > 0.3 && m.end < 64).map((m): Sfx => ({at: (m.start + m.end) / 2 - WPEAK, f: 'whoosh', db: m.end - m.start > 0.8 ? -3 : -7, dur: 2.4})),
  {at: 7.96, f: 'hit', db: -7, dur: 2.0},
  {at: 11.84 - 0.6, f: 'missile', db: -9, dur: 1.9},
  {at: 12.95 - 0.3, f: 'boom', db: -9, ss: 4.9, dur: 2.4},
  {at: 18.1, f: 'hit', db: -4, dur: 2.0},
  {at: 24.0, f: 'hit', db: -9, dur: 1.6},
  {at: 32.68, f: 'hit', db: -2, dur: 2.0},
  {at: 51.08 - 0.3, f: 'boom', db: -1, ss: 4.9, dur: 3.2},
  {at: 55.3 - 0.6, f: 'missile', db: -6, dur: 2.0},
  {at: 56.45 - 0.3, f: 'boom', db: -6, ss: 4.9, dur: 2.4},
  {at: 57.64, f: 'siren', db: 2, ss: 4.6, dur: 2.3},
  {at: 63.85, f: 'braam', db: -6, dur: 3.6},
];

const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1215top/${s.f}.mp3`)}
            trimBefore={s.ss ? Math.round(s.ss * fps) : undefined}
            volume={(f) => {
              // SFX bed sits well under the voice (user: effects in the background, never as loud as Jay)
              const g = Math.pow(10, (s.db ?? 0) / 20) * 0.17;
              if (!s.dur) return g;
              return g * clamp((s.dur * fps - f) / (0.35 * fps));
            }}
          />
        </Sequence>
      ))}
    </>
  );
};

// ================================================================ episode data
const KEYS = ['iii', 'noticed.', '48', 'hackers', 'breached', 'nuclear', 'missile', 'fired', 'four', 'same', 'time.', 'ai.', '80', 'nasa,', 'nevada', 'bombs.', 'scariest', 'russia', 'iran', 'intelligence', 'blueprints.', 'china', 'korea', '16,000', 'troops.', 'riyadh.', 'boom', 'houthi', 'destroyed', 'ambulances', 'hackers,', 'missiles,', 'countries', 'starts?', 'comments.'];
const D15 = '15 DEC 2026';

const CARD_HACK = {outlet: 'Fox Business', date: '14 DEC 2026', variant: 'dark' as const, text: 'NASA, federal agencies hit in AI-powered cyberattack campaign: report'};
const CARD_AXIS = {outlet: 'The National', date: D15, variant: 'dark' as const, text: 'Iran war shows growing military alliance between Nato’s rivals'};
const CARD_RIYADH = {outlet: 'The Jerusalem Post · Reuters', date: D15, variant: 'dark' as const, text: 'Boom heard in Riyadh as Saudi coalition says it intercepted Houthi ballistic missile'};

export const EP1215TOP_SECONDS = 67.6;

export const ep1215top: Episode = {
  title: 'DeSanta News · 15 Dec 2026 · TOP-STRUCTURE TEST',
  date: D,
  duration: EP1215TOP_SECONDS,
  audio: 'voice/ep1215top/jay.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.5,
  openerPins: [],
  outroStart: 999,
  words: wordsFromTranscript(transcript, KEYS),
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: 4.75, line1: 'WORLD WAR', block: 'III', sub: 'MAY BE CLOSER THAN YOU THINK', note: 'DESANTA NEWS · 15 DEC 2026'},
    {type: 'hookTitle', at: 63.85, until: 69, line1: 'WORLD WAR', block: 'III?', sub: 'TELL ME IN THE COMMENTS'},
  ],
  markers: [
    {type: 'flash', at: 4.22},
    {type: 'flash', at: 32.68},
    {type: 'flash', at: 51.08},
  ],
  stories: [
    {
      id: 'hack',
      start: 19.4,
      end: 31.7,
      headline: {...CARD_HACK, highlight: {start: 19.6, end: 25.3}},
      media: [
        {kind: 'video', src: 'media/clips/e5servers.mp4', label: 'Nearly 80 US agencies targeted', tag: 'CNBC-TV18 · REPORT', from: 19.4, to: 25.3, muted: true},
        {kind: 'video', src: 'media/clips/e5nasa.mp4', label: 'What the hackers’ records suggest', tag: 'CNBC-TV18 · REPORT', from: 25.3, to: 28.3, muted: true},
        {kind: 'video', src: 'media/clips/e5nnss.mp4', label: 'Nevada National Security Site', tag: 'FILE · NNSS', from: 28.3, to: 31.7, muted: true},
      ],
    },
    {
      id: 'axis',
      start: 33.2,
      end: 48.6,
      headline: {...CARD_AXIS, highlight: {start: 35.6, end: 44.0}},
      media: [
        {kind: 'video', src: 'media/clips/e5knighton.mp4', label: 'UK armed forces chief at RUSI', tag: 'SKY NEWS · REPORT', from: 33.2, to: 39.9, muted: true},
        {kind: 'video', src: 'media/clips/e5drones.mp4', label: 'Russian production of Iran-designed drones', tag: 'DEFENSE NEWS · FILE', from: 39.9, to: 48.6, muted: true},
      ],
    },
    {
      id: 'riyadh',
      start: 49.6,
      end: 59.9,
      headline: {...CARD_RIYADH, highlight: {start: 50.5, end: 56.8}},
      media: [
        {kind: 'video', src: 'media/clips/e5intercept.mp4', label: 'Interception over Riyadh', tag: 'THE GLOBAL REPORT · FILE', from: 49.6, to: 57.1, muted: true},
        {kind: 'video', src: 'media/clips/e5riyadhnight.mp4', label: 'Riyadh at night', tag: 'REPORT', from: 57.1, to: 59.9, muted: true},
      ],
    },
  ],
};

// ================================================================ new pieces for this structure
/** "LAST 48 HOURS" clock plate under the captions during the 3-thread preview. */
const ClockPlate: React.FC<{t: number; at: number; until: number}> = ({t, at, until}) => {
  const a = life(t, at, until, 0.2, 0.3);
  if (a <= 0) return null;
  const left = Math.max(0, 48 * 3600 * (1 - prog(t, at, until) * 0.999));
  const hh = String(Math.floor(left / 3600)).padStart(2, '0');
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const ss = String(Math.floor(left % 60)).padStart(2, '0');
  const k = easeOutBack(prog(t, at, at + 0.35));
  return (
    <div style={{position: 'absolute', left: 540, top: 1250, transform: `translateX(-50%) scale(${k})`, opacity: a, textAlign: 'center'}}>
      <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 64, lineHeight: 1, color: '#FF3B4E', background: 'rgba(7,9,13,.86)', padding: '10px 22px 6px', border: '3px solid #FF3B4E', boxShadow: '0 0 30px rgba(255,59,78,.45)'}}>
        {hh}:{mm}:{ss}
      </div>
      <div style={{display: 'inline-block', fontFamily: FONT.mono, fontWeight: 700, fontSize: 19, letterSpacing: 3, color: '#07090d', background: '#fff', padding: '4px 12px 2px'}}>IN THE LAST 48 HOURS</div>
    </div>
  );
};

/** Recap: the three thread cards drop in on the words that name them (top-video close). */
const RecapStack: React.FC<{t: number; ats: number[]; until: number}> = ({t, ats, until}) => {
  const a = life(t, ats[0] - 0.1, until, 0.2, 0.35);
  if (a <= 0) return null;
  const cards = [CARD_HACK, CARD_RIYADH, CARD_AXIS];
  const rot = [-2.2, 1.6, -0.8];
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: 'rgba(0,0,0,.4)'}} />
      {cards.map((c, i) => {
        const p = easeOut(prog(t, ats[i], ats[i] + 0.35));
        if (p <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 191, top: 700 + i * 250, opacity: p, transform: `translateY(${80 * (1 - p)}px) rotate(${rot[i] * p}deg) scale(0.9)`, filter: `blur(${10 * (1 - p)}px)`}}>
            <HeadlineCard d={{...c, at: ats[i], highlight: {start: ats[i], end: ats[i] + 0.5}}} t={t} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};


/** Friendly country under attack (user: "good" countries blue, never red): strong blue fill + bright blue border. */
const AllyFill: React.FC<{cam: Cam; t: number; iso: string; at: number; until?: number}> = ({cam, t, iso, at, until}) => {
  const a = life(t, at, until ?? 999, 0.25, 0.3);
  if (a <= 0) return null;
  const c = getCountry(iso);
  const d = c ? pathFor(cam)(c.feature) : null;
  if (!d) return null;
  const pulse = 0.5 + 0.5 * Math.sin((t - at) * 5);
  return (
    <g opacity={a}>
      <path d={d} fill="#1F6BFF" fillOpacity={0.5 + 0.06 * pulse} />
      <path d={d} fill="none" stroke="#5FA8FF" strokeWidth={9} strokeOpacity={0.35} filter="url(#lab-blur6)" />
      <path d={d} fill="none" stroke="#8CC4FF" strokeWidth={2.6} strokeLinejoin="round" />
    </g>
  );
};

// ================================================================ composition
const kicks = [
  {at: 4.22, amp: 5},
  {at: 12.95, amp: 4},
  {at: 32.68, amp: 5},
  {at: 51.08, amp: 8},
  {at: 56.45, amp: 5},
];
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
const at = (t: number, a: number, b: number) => t > a && t < b;
const BLOC: [string, LonLat][] = [
  ['RU', MOSCOW],
  ['IR', TEHRAN],
  ['CN', BEIJING],
  ['KP', PYONGYANG],
];

export const Ep1215Top: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1215top;
  const t = frame / fps;
  const cam = cameraAt(t, e.camera);
  const sh = shake(t);
  const sky = project(cam, RIYADH);

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: 'saturate(0.78) brightness(0.78) contrast(1.08)'}}>
          <Earth cam={cam} t={t} />
          <SatPatch cam={cam} patches={PATCHES} />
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
          <V2Defs />

          {/* PREVIEW · thread 1: US hacked */}
          {at(t, 5.2, 10.6) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={7.04} until={10.35} />
              <Breach cam={cam} t={t} pos={NNSS} at={7.96} until={10.35} />
            </>
          ) : null}
          {/* PREVIEW · thread 2: missile at Riyadh (country first, then the missile) */}
          {at(t, 10.4, 13.8) ? (
            <>
              <FlagSticker cam={cam} t={t} iso="SA" at={10.75} until={13.5} />
              <Intercept cam={cam} t={t} from={SAADA} to={RIYADH} launch={11.84} dur={1.3} f={0.85} until={13.5} />
            </>
          ) : null}
          {/* PREVIEW · thread 3: Britain warns, four countries at the same time */}
          {at(t, 13.7, 19.6) ? (
            <>
              <FlagSticker cam={cam} t={t} iso="GB" at={13.84} until={19.3} />
              {BLOC.map(([iso], i) => (
                <AdversaryFill key={iso} cam={cam} t={t} iso={iso} at={16.02 + i * 0.14} until={19.3} />
              ))}
              {BLOC.map(([iso, p], i) => (
                <Alarm key={iso} cam={cam} t={t} pos={p} at={18.1 + i * 0.06} until={19.3} />
              ))}
            </>
          ) : null}

          {/* 1 · the hack, told as a chain: the logs → the list → the nuclear site */}
          {at(t, 19.4, 32.2) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={19.7} until={31.75} />
              <Chain cam={cam} t={t} pts={[DC, OAK_RIDGE, NNSS]} ats={[25.34, 26.68, 28.4]} until={31.75} />
              <Breach cam={cam} t={t} pos={DC} at={25.34} until={31.75} s={0.8} />
              <Breach cam={cam} t={t} pos={OAK_RIDGE} at={26.68} until={31.75} s={0.8} />
              <Breach cam={cam} t={t} pos={NNSS} at={28.4} until={31.75} />
            </>
          ) : null}
          <TravelStreak cam={cam} t={t} from={NNSS} to={MOSCOW} at={31.8} dur={0.9} />

          {/* 2 · the bloc, one link per sentence */}
          {at(t, 32.6, 49.2) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={35.92} until={48.65} />
              <AdversaryFill cam={cam} t={t} iso="IR" at={36.84} until={48.65} />
              <Flow cam={cam} t={t} from={MOSCOW} to={TEHRAN} at={37.28} until={42.4} color="#7DE3FF" lift={0.2} />
              <Flow cam={cam} t={t} from={TEHRAN} to={MOSCOW} at={40.6} until={42.4} color="#FF5468" lift={0.32} drones />
              <AdversaryFill cam={cam} t={t} iso="CN" at={42.88} until={48.65} />
              <Flow cam={cam} t={t} from={BEIJING} to={MOSCOW} at={43.1} until={48.65} color="#FFB547" lift={0.14} />
              <AdversaryFill cam={cam} t={t} iso="KP" at={44.7} until={48.65} />
              <Flow cam={cam} t={t} from={PYONGYANG} to={MOSCOW} at={45.64} until={48.65} color="#FF5468" lift={0.24} />
            </>
          ) : null}

          {/* 3 · Riyadh: the country first, the boom, then the missile and the interception */}
          {at(t, 49.2, 60.2) ? (
            <>
              <FlagSticker cam={cam} t={t} iso="SA" at={49.86} until={57.0} />
              {t > 51.08 && t < 53.3 ? <Burst p={{x: sky.x + 30, y: sky.y - 110}} q={t - 51.08} s={1.8} /> : null}
              <AdversaryFill cam={cam} t={t} iso="YE" at={54.92} until={57.0} />
              <Intercept cam={cam} t={t} from={SAADA} to={RIYADH} launch={55.3} dur={1.4} f={0.82} until={57.0} />
              <GeoFrame cam={cam} t={t} f={RIYADH_F} at={57.6} until={59.9} city />
              <Ambulances cam={cam} t={t} pos={OLAYA} at={57.64} until={59.9} />
            </>
          ) : null}

          {/* recap on the globe: the threads come back on their words */}
          {at(t, 60.0, 64.2) ? (
            <>
              <FlagSticker cam={cam} t={t} iso="SA" at={60.94} until={63.8} />
              {BLOC.map(([iso], i) => (
                <AdversaryFill key={iso} cam={cam} t={t} iso={iso} at={61.6 + i * 0.1} until={63.8} />
              ))}
            </>
          ) : null}
        </svg>

        {/* labels on the words that name them */}
        {at(t, 5.2, 10.6) ? (
          <>
            <Badge cam={cam} t={t} kind="nuclear" pos={NNSS} dx={-78} dy={-10} at={9.08} until={10.35} />
            <Pin cam={cam} t={t} pos={NNSS} title="NUCLEAR WEAPONS SITE" sub="NEVADA · REPORTED BREACH" at={9.08} until={10.35} />
          </>
        ) : null}
        {at(t, 10.4, 13.8) ? (
          <>
            <Tag cam={cam} t={t} pos={[RIYADH[0], RIYADH[1] + 1.6]} text="RIYADH" sub="SAUDI CAPITAL" at={12.54} until={13.5} />
          </>
        ) : null}
        {at(t, 13.7, 19.6) ? (
          <>
            <FlagPole cam={cam} t={t} iso="GB" name="UK MILITARY CHIEF" pos={[-1.5, 53]} at={14.32} until={19.3} />
            <Tag cam={cam} t={t} pos={[78, 30]} text="ALL AT THE SAME TIME?" at={18.1} until={19.3} />
          </>
        ) : null}

        {at(t, 19.4, 32.2) ? (
          <>
            <Tag cam={cam} t={t} pos={[-104, 47.5]} text="2 HACKERS" sub="USING AI TOOLS" at={20.26} until={23.9} />
            <CounterPlate t={t} at={24.0} count={0.6} until={31.75} x={800} y={385} value={80} prefix="~" label="US AGENCIES" sub="IN THE HACKERS’ OWN LOGS" />
            <Badge cam={cam} t={t} kind="nasa" pos={DC} dx={-10} dy={58} at={25.34} until={31.75} />
            <Pin cam={cam} t={t} pos={DC} title="NASA" sub="WASHINGTON" at={25.34} until={31.75} />
            <Pin cam={cam} t={t} pos={OAK_RIDGE} title="NUCLEAR LAB" sub="OAK RIDGE, TN" at={26.68} until={31.75} />
            <Pin cam={cam} t={t} pos={NNSS} title="NEVADA NATIONAL SECURITY SITE" sub="NO DAMAGE CONFIRMED" at={28.4} until={31.75} />
            <Badge cam={cam} t={t} kind="nuclear" pos={NNSS} dx={-78} dy={-10} at={30.36} until={31.75} />
          </>
        ) : null}

        {at(t, 32.6, 49.2) ? (
          <>
            <FlagPole cam={cam} t={t} iso="RU" name="RUSSIA" pos={[44.5, 55.5]} at={35.92} until={48.6} />
            <FlagPole cam={cam} t={t} iso="IR" name="IRAN" pos={[55.5, 33.5]} at={36.84} until={48.6} side="right" />
            <Tag cam={cam} t={t} pos={[40.5, 43.6]} text="INTELLIGENCE" sub="FOR IRAN’S MISSILES" at={37.28} until={42.35} />
            <Tag cam={cam} t={t} pos={[52.5, 47.6]} text="DRONE BLUEPRINTS" sub="TO MOSCOW" at={41.46} until={42.35} />
            <FlagPole cam={cam} t={t} iso="CN" name="CHINA" pos={[105, 36]} at={42.88} until={48.6} />
            <Tag cam={cam} t={t} pos={[88, 47.5]} text="DRONE PARTS" at={43.78} until={48.6} />
            <FlagPole cam={cam} t={t} iso="KP" name="NORTH KOREA" pos={[127, 40]} at={44.7} until={48.6} side="right" />
            <CounterPlate t={t} at={46.5} count={0.6} until={48.6} x={310} y={640} value={16000} prefix="~" label="NORTH KOREAN TROOPS" sub="ESTIMATED · FOR RUSSIA" />
          </>
        ) : null}

        {at(t, 49.2, 60.2) ? (
          <>
            <FlagPole cam={cam} t={t} iso="SA" name="SAUDI ARABIA" pos={[42.5, 25.5]} at={49.86} until={57.0} />
            <Tag cam={cam} t={t} pos={[RIYADH[0] + 3.2, RIYADH[1] - 1.9]} text="LOUD BOOM" sub="OVER RIYADH" at={51.08} until={54.8} />
            <FlagPole cam={cam} t={t} iso="YE" name="HOUTHIS" pos={[47.5, 16.5]} at={54.92} until={57.0} side="right" />
            <Tag cam={cam} t={t} pos={[39.5, 23.3]} text="COALITION" sub="MISSILE DESTROYED" at={56.45} until={57.0} />
            <Tag cam={cam} t={t} pos={[RIYADH_CTR[0], 25.17]} text="RIYADH" at={57.6} until={59.9} />
            <Pin cam={cam} t={t} pos={OLAYA} title="AMBULANCES SEEN" sub="CITY CENTER · OLAYA" at={57.64} until={59.9} />
          </>
        ) : null}
        <Markers cam={cam} t={t} markers={e.markers} fps={fps} />
      </AbsoluteFill>
      <EdgePulse t={t} at={18.1} strength={0.8} />
      <EdgePulse t={t} at={32.68} strength={1.1} />
      <EdgePulse t={t} at={51.08} strength={1} />
      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      <RecapStack t={t} ats={[60.3, 60.94, 61.6]} until={63.75} />
      <Overlays t={t} overlays={e.overlays ?? []} />
      <HookTrio t={t} until={4.75} />
      <HookTrio t={t} from={63.85} until={69} />
      <Captions t={t} words={e.words} />
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
      <SfxTrack />
    </AbsoluteFill>
  );
};
