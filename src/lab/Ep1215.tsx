/**
 * TEST EPISODE · 15 Dec 2026 · 2 s hook straight into story 1 (no teaser) + camera rules from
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
import {useFonts} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, lerp, prog} from '../lib/anim';
import {cameraAt, FOCUS, H, project, W, type Cam} from '../lib/geo';
import type {CameraKey, Episode, LonLat} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/2026-12-15.words.json';
import {FlagPlaque, Hostile, Impact, life, measure, Pin, Slab, Smoke, toD} from './ActionTest';
import {arc, Burst, DroneGlyph, rnd} from './ActionTest2';
import {GeoFrame, geoFeature, SatPatch, Tag, usState, type Patch} from './MapFrames';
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
  // hook: the only slow push besides the close
  {from: 0, to: 0, lon: -92, lat: 34, span: 100},
  {from: 3.5, to: 3.55, lon: -93, lat: 35.5, span: 86},
  // 1 · US hack
  {from: 4.3, to: 18.85, lon: -97, lat: 38.5, span: 60},
  // state zoom: Nevada framed whole
  {from: 19.6, to: 22.2, lon: -116.8, lat: 38.7, span: 14},
  // city zoom: Washington, D.C. framed whole
  {from: 23.1, to: 26.3, lon: -77.02, lat: 38.9, span: 0.42},
  // state zoom: Maryland framed whole
  {from: 27.05, to: 37.95, lon: -77.27, lat: 38.95, span: 5.5},
  // 2 · London → Russia / Iran / China / North Korea
  {from: 38.85, to: 41.25, lon: LONDON[0] - 1.5, lat: 53.2, span: 14},
  {from: 42.0, to: 50.4, lon: 45, lat: 45, span: 46},
  {from: 51.15, to: 61.95, lon: 82, lat: 44, span: 100},
  // 3 · Riyadh
  {from: 62.8, to: 71.15, lon: 45.5, lat: 20.5, span: 26},
  // city zoom: Riyadh framed whole
  {from: 71.9, to: 80.5, lon: RIYADH_CTR[0], lat: RIYADH_CTR[1], span: 2.3},
  {from: 81.25, to: 83.65, lon: KINGDOM_TOWER[0], lat: KINGDOM_TOWER[1], span: 0.6},
  // 4 · Trump at the G20, then Iran / Russia-Ukraine
  {from: 84.5, to: 88.3, lon: -92, lat: 36, span: 60},
  {from: 89.15, to: 98.3, lon: 44, lat: 42, span: 42},
  // close: slow pull-back to the globe
  {from: 100.6, to: 101.4, lon: 30, lat: 32, span: 100},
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
const Flow: React.FC<{cam: Cam; t: number; from: LonLat; to: LonLat; at: number; until: number; color: string; lift?: number; drones?: boolean}> = ({cam, t, from, to, at, until, color, lift = 0.22, drones}) => {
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
const Alarm: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number}> = ({cam, t, pos, at, until}) => {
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
const HookTrio: React.FC<{t: number; until: number}> = ({t, until}) => {
  if (t > until) return null;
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
const WPEAK = 1.03; // whoosh peak offset in the file
const SFX: Sfx[] = [
  {at: 0, f: 'braam', db: -3, dur: 3.4},
  {at: 3.08, f: 'hit', db: -5, dur: 2.0},
  // one whoosh per camera move, peaking mid-move
  ...MOVES.filter((m) => m.end - m.start > 0.3 && m.end < 100).map((m): Sfx => ({at: (m.start + m.end) / 2 - WPEAK, f: 'whoosh', db: m.end - m.start > 0.8 ? -3 : -7, dur: 2.4})),
  {at: 29.2, f: 'alarm', db: -2, ss: 0.4, dur: 2.8},
  {at: 48.1, f: 'drone', db: -10, ss: 0.5, dur: 2.2},
  {at: 59.86, f: 'hit', db: -4, dur: 2.0},
  {at: 64.32, f: 'boom', db: -1, dur: 3.2},
  {at: 69.64 - 0.5, f: 'missile', db: -6, dur: 1.6},
  {at: 70.5, f: 'missile', db: -10, ss: 3.2, dur: 0.9},
  {at: 70.95, f: 'boom', db: -6, dur: 2.6},
  {at: 77.6, f: 'drone', db: -4, ss: 0.5, dur: 1.8},
  {at: 79.1, f: 'boom', db: -12, dur: 1.8},
  {at: 81.3, f: 'boom', db: -4, dur: 2.6},
  {at: 85.36, f: 'hit', db: -7, dur: 2.0},
  {at: 98.3, f: 'braam', db: -9, dur: 3.0},
];

const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1215/${s.f}.mp3`)}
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
const KEYS = ['nuclear', 'hacked.', '80', 'nasa', 'nasa,', 'energy', 'nevada', 'bombs', 'stolen', 'emergency', 'fbi', 'russia', 'iran', 'intelligence', 'blueprints', 'china', 'korea', 'troops', 'same', 'riyadh', 'boom', 'houthi', 'missile', 'ambulances', 'kingdom', '13', 'trump', 'g20', 'iran', 'deal', 'bombs?', 'comments'];

export const ep1215: Episode = {
  title: 'DeSanta News · 15 Dec 2026 · TEST',
  date: D,
  duration: 101.4,
  audio: 'voice/2026-12-15/take-a-edit.mp3',
  hideOpenerTitle: true,
  openerEnd: 2.0,
  openerPins: [],
  outroStart: 98.7,
  words: wordsFromTranscript(transcript, KEYS),
  camera: CAMERA,
  overlays: [{type: 'hookTitle', at: 0, until: 3.6, line1: 'AMERICA’S NUCLEAR SITE', block: 'HACKED?', sub: 'NASA · ENERGY DEPT · NEVADA', note: 'DESANTA NEWS · 15 DEC 2026'}],
  markers: [
    {type: 'flash', at: 3.08},
    {type: 'flash', at: 64.32},
    {type: 'flash', at: 81.04},
    {type: 'portrait', pos: [-86, 33.5], person: {name: 'Donald Trump', role: 'US President · G20 Miami', src: 'media/photos/trump.jpg'}, at: 85.36, until: 88.3},
  ],
  stories: [
    {
      id: 'hack',
      start: 3.9,
      end: 37.95,
      headline: {outlet: 'Fox Business', date: '14 DEC 2026', variant: 'dark', text: 'NASA, federal agencies hit in AI-powered cyberattack campaign: report', highlight: {start: 4.0, end: 12.4}},
      media: [
        {kind: 'video', src: 'media/clips/e5servers.mp4', label: 'Nearly 80 US agencies targeted', tag: 'CNBC-TV18 · REPORT', from: 3.9, to: 17.6, muted: true},
        {kind: 'video', src: 'media/clips/e5nnss.mp4', label: 'Nevada National Security Site', tag: 'FILE · NNSS', from: 17.6, to: 22.3, muted: true},
        {kind: 'video', src: 'media/clips/e5nasa.mp4', label: 'What the hackers’ records suggest', tag: 'CNBC-TV18 · REPORT', from: 22.3, to: 37.95, muted: true},
      ],
    },
    {
      id: 'axis',
      start: 38.75,
      end: 61.95,
      headline: {outlet: 'The National', date: D, variant: 'dark', text: 'Iran war shows growing military alliance between Nato’s rivals', highlight: {start: 41.4, end: 49.8}},
      media: [
        {kind: 'video', src: 'media/clips/e5knighton.mp4', label: 'UK armed forces chief at RUSI', tag: 'SKY NEWS · REPORT', from: 38.75, to: 45.7, muted: true},
        {kind: 'video', src: 'media/clips/e5drones.mp4', label: 'Russian production of Iran-designed drones', tag: 'DEFENSE NEWS · FILE', from: 45.7, to: 61.95, muted: true},
      ],
    },
    {
      id: 'riyadh',
      start: 62.7,
      end: 83.65,
      headline: {outlet: 'The Jerusalem Post · Reuters', date: D, variant: 'dark', text: 'Boom heard in Riyadh as Saudi coalition says it intercepted Houthi ballistic missile', highlight: {start: 63.1, end: 70.8}},
      media: [
        {kind: 'video', src: 'media/clips/e5intercept.mp4', label: 'Interception over Riyadh', tag: 'THE GLOBAL REPORT · FILE', from: 62.7, to: 71.6, muted: true},
        {kind: 'video', src: 'media/clips/e5riyadhnight.mp4', label: 'Riyadh at night', tag: 'REPORT', from: 71.6, to: 79.6, muted: true},
        {kind: 'video', src: 'media/clips/e5kingdom.mp4', label: 'Kingdom Tower', tag: 'SOCIAL · 9 DEC', from: 79.6, to: 83.65, muted: true, vertical: true, startFrom: 1},
      ],
    },
    {
      id: 'trump',
      start: 84.4,
      end: 94.6,
      headline: {outlet: 'The Times of Israel · Reuters', date: '14 DEC 2026', variant: 'dark', text: 'Trump says he would like to end Iran, Russia-Ukraine wars', highlight: {start: 88.0, end: 93.9}},
      media: [
        {kind: 'video', src: 'media/clips/e5g20a.mp4', label: 'G20 leaders in Miami', tag: '12NEWS · REPORT', from: 84.4, to: 88.0, muted: true},
        {kind: 'video', src: 'media/clips/e5g20b.mp4', label: 'Trump at the G20 table', tag: 'REPORT', from: 88.0, to: 94.6, muted: true},
      ],
    },
  ],
};

// ================================================================ composition
const kicks = [
  {at: 3.08, amp: 6},
  {at: 59.86, amp: 5},
  {at: 64.32, amp: 8},
  {at: 70.95, amp: 5},
  {at: 81.3, amp: 6},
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

/** `cover`: still for the TikTok cover (no word captions). */
export const Ep1215: React.FC<{cover?: boolean}> = ({cover}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1215;
  const t = frame / fps;
  const cam = cameraAt(t, e.camera);
  const sh = shake(t);
  const alert = (prog(t, 29.3, 29.7) - prog(t, 31.8, 32.3)) * (0.55 + 0.45 * Math.sin(t * 6.5));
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

          {/* hook: the whole US, the nuclear site flagged under the title */}
          {at(t, 0, 4.4) ? <Breach cam={cam} t={t} pos={NNSS} at={1.0} until={4.2} s={0.7} /> : null}

          {/* 1 · US hack */}
          {at(t, 3.5, 38.2) ? (
            <>
              <Slab cam={cam} t={t} iso="US" at={3.9} depth={7} until={18.9} />
              <Chain cam={cam} t={t} pts={[DC, OAK_RIDGE, NNSS]} ats={[13.86, 15.9, 17.8]} until={18.9} />
              <Breach cam={cam} t={t} pos={DC} at={13.86} until={18.9} s={0.8} />
              <Breach cam={cam} t={t} pos={OAK_RIDGE} at={15.9} until={18.9} s={0.8} />
              <GeoFrame cam={cam} t={t} f={NEVADA} at={19.3} until={22.2} />
              <Breach cam={cam} t={t} pos={NNSS} at={17.8} until={22.2} />
              <GeoFrame cam={cam} t={t} f={DCF} at={22.85} until={37.95} city />
              <Breach cam={cam} t={t} pos={NASA_HQ} at={23.26} until={26.3} />
              <GeoFrame cam={cam} t={t} f={MARYLAND} at={26.75} until={37.95} />
              <Breach cam={cam} t={t} pos={ANNAPOLIS} at={26.6} until={32.9} />
            </>
          ) : null}

          {/* 2 · the rival bloc (per the UK armed forces chief) */}
          {at(t, 38.6, 62.2) ? (
            <>
              {t < 41.6 ? <Slab cam={cam} t={t} iso="GB" at={39.0} depth={7} until={41.45} /> : null}
              {t > 41.4 ? <Hostile cam={cam} t={t} iso="RU" at={41.66} /> : null}
              {t > 42.3 ? <Hostile cam={cam} t={t} iso="IR" at={42.58} /> : null}
              {t > 50.7 ? <Hostile cam={cam} t={t} iso="CN" at={50.94} /> : null}
              {t > 52.2 ? <Hostile cam={cam} t={t} iso="KP" at={52.42} /> : null}
              <Flow cam={cam} t={t} from={MOSCOW} to={TEHRAN} at={43.0} until={50.4} color="#7DE3FF" lift={0.2} />
              <Flow cam={cam} t={t} from={TEHRAN} to={MOSCOW} at={48.14} until={50.4} color="#FF5468" lift={0.32} drones />
              <Flow cam={cam} t={t} from={BEIJING} to={MOSCOW} at={51.2} until={61.9} color="#FFB547" lift={0.14} />
              <Flow cam={cam} t={t} from={PYONGYANG} to={MOSCOW} at={54.0} until={61.9} color="#FF5468" lift={0.24} />
              {[MOSCOW, TEHRAN, BEIJING, PYONGYANG].map((p, i) => (
                <Alarm key={i} cam={cam} t={t} pos={p} at={59.86 + i * 0.06} until={61.9} />
              ))}
            </>
          ) : null}

          {/* 3 · Riyadh */}
          {at(t, 62.5, 84.0) ? (
            <>
              <Slab cam={cam} t={t} iso="SA" at={62.9} depth={8} until={71.2} />
              {t > 64.32 && t < 66.5 ? <Burst p={{x: sky.x + 30, y: sky.y - 110}} q={t - 64.32} s={1.8} /> : null}
              {t > 68.7 && t < 71.4 ? <Hostile cam={cam} t={t} iso="YE" at={68.96} /> : null}
              <Intercept cam={cam} t={t} from={SAADA} to={RIYADH} launch={69.64} dur={1.6} f={0.82} until={71.1} />
              <GeoFrame cam={cam} t={t} f={RIYADH_F} at={71.6} until={83.6} city />
              <Ambulances cam={cam} t={t} pos={OLAYA} at={71.64} until={76.6} />
              <DroneWave cam={cam} t={t} to={RIYADH} at={77.98} until={80.4} />
              <SmokingHit cam={cam} t={t} pos={KINGDOM_TOWER} at={81.04} until={83.6} />
            </>
          ) : null}

          {/* 4 · Trump, then Iran / Russia-Ukraine */}
          {at(t, 84.2, 88.5) ? <Slab cam={cam} t={t} iso="US" at={84.4} depth={7} until={88.3} /> : null}
          {at(t, 88.3, 98.6) ? (
            <>
              <Hostile cam={cam} t={t} iso="IR" at={88.54} />
              {t > 91.0 ? <Hostile cam={cam} t={t} iso="RU" at={91.26} /> : null}
              {t > 91.0 ? <Slab cam={cam} t={t} iso="UA" at={91.26} depth={6} until={98.4} /> : null}
            </>
          ) : null}
        </svg>

        {/* hook: "nuclear" at 0.62 s, in the gap between the title and the leaders */}
        <Badge cam={cam} t={t} kind="nuclear" screen={{x: 540, y: 690}} at={0.62} until={3.0} />
        {/* labels: each appears on the word that names it; plain plates like the references */}
        {at(t, 3.5, 38.2) ? (
          <>
            <AgencyCount cam={cam} t={t} pos={[-99, 41.5]} at={6.38} until={13.6} />
            <Badge cam={cam} t={t} kind="nasa" pos={DC} dx={-10} dy={58} at={13.86} until={18.85} />
            <Badge cam={cam} t={t} kind="nuclear" pos={OAK_RIDGE} dx={-62} dy={40} at={16.42} until={18.85} />
            <Badge cam={cam} t={t} kind="nuclear" pos={NNSS} dx={-78} dy={-10} at={21.04} until={22.2} />
            <Badge cam={cam} t={t} kind="nasa" pos={NASA_HQ} dx={-95} dy={30} at={23.26} until={26.3} />
            <Pin cam={cam} t={t} pos={DC} title="NASA · DOE" sub="WASHINGTON" at={13.86} until={18.85} />
            <Pin cam={cam} t={t} pos={OAK_RIDGE} title="NUCLEAR LAB" sub="OAK RIDGE, TN" at={15.9} until={18.85} />
            <Pin cam={cam} t={t} pos={NNSS} title="NUCLEAR WEAPONS TEST SITE" sub="NEVADA" at={17.8} until={22.2} />
            <Tag cam={cam} t={t} pos={[-116.8, 41.6]} text="NEVADA" at={19.5} until={22.2} />
            <Tag cam={cam} t={t} pos={[-119.6, 40.4]} text="ON THE HACKERS’ LIST" sub="NO DAMAGE CONFIRMED" at={20.34} until={22.2} />
            <Tag cam={cam} t={t} pos={[-77.09, 38.965]} text="WASHINGTON, D.C." at={23.0} until={26.3} />
            <Pin cam={cam} t={t} pos={NASA_HQ} title="NASA HQ" sub="LOGINS & MAILBOXES STOLEN?" at={23.26} until={26.3} />
            <Tag cam={cam} t={t} pos={[-77.02, 38.978]} text="HACKERS’ RECORDS SUGGEST" at={22.78} until={26.3} size={19} />
            <Tag cam={cam} t={t} pos={[-77.6, 39.95]} text="MARYLAND" at={26.6} until={37.9} />
            <Pin cam={cam} t={t} pos={ANNAPOLIS} title="STATE OF EMERGENCY" sub="GOVERNOR · ANNAPOLIS" at={29.34} until={32.9} />
            <Tag cam={cam} t={t} pos={[-76.0, 38.05]} text="“COORDINATED, AI-DRIVEN”" at={30.5} until={32.9} />
            <Tag cam={cam} t={t} pos={[-78.6, 39.5]} text="ENERGY DEPT" sub="“ASSESSING THE ACTIVITY”" at={33.28} until={37.9} />
            <Tag cam={cam} t={t} pos={[-76.1, 38.05]} text="FBI" sub="NO COMMENT" at={36.48} until={37.9} />
          </>
        ) : null}
        {at(t, 38.6, 62.2) ? (
          <>
            <FlagPlaque cam={cam} t={t} iso="GB" name="UK ARMED FORCES CHIEF" pos={[LONDON[0] - 1.5, 55.6]} at={39.2} until={41.2} />
            <Tag cam={cam} t={t} pos={[45, 58.5]} text="PER UK ARMED FORCES CHIEF" at={42.0} until={50.4} size={19} />
            <FlagPlaque cam={cam} t={t} iso="RU" name="RUSSIA" pos={[44.5, 54.5]} at={41.7} until={50.4} />
            <FlagPlaque cam={cam} t={t} iso="IR" name="IRAN" pos={[55.5, 36.8]} at={42.6} until={50.4} />
            <Tag cam={cam} t={t} pos={[40.5, 43.6]} text="INTELLIGENCE" sub="FOR IRAN’S MISSILES" at={43.0} until={48.0} />
            <Tag cam={cam} t={t} pos={[50.5, 47.2]} text="DRONE BLUEPRINTS" sub="TO MOSCOW" at={48.14} until={50.4} />
            <FlagPlaque cam={cam} t={t} iso="CN" name="CHINA" pos={[105, 37]} at={51.2} until={61.9} />
            <Tag cam={cam} t={t} pos={[90, 47]} text="DRONE PARTS" at={51.72} until={61.9} />
            <FlagPlaque cam={cam} t={t} iso="KP" name="NORTH KOREA" pos={[127, 43.5]} at={52.42} until={61.9} />
            <Tag cam={cam} t={t} pos={[100, 57]} text="≈16,000 TROOPS" sub="FOR RUSSIA" at={54.66} until={61.9} />
            <Tag cam={cam} t={t} pos={[75, 27]} text="ALL AT THE SAME TIME?" at={59.86} until={61.9} />
          </>
        ) : null}
        {at(t, 62.5, 84.0) ? (
          <>
            <FlagPlaque cam={cam} t={t} iso="SA" name="SAUDI ARABIA" pos={[42.5, 25.0]} at={63.06} until={71.1} />
            <Tag cam={cam} t={t} pos={[RIYADH[0] + 3.2, RIYADH[1] - 1.9]} text="LOUD BOOM" sub="OVER RIYADH" at={64.32} until={68.3} />
            <FlagPlaque cam={cam} t={t} iso="YE" name="HOUTHIS" pos={[47.5, 18.2]} at={68.96} until={71.1} />
            <Tag cam={cam} t={t} pos={[41.5, 21.3]} text="COALITION" sub="MISSILE DESTROYED" at={70.95} until={71.15} />
            <Tag cam={cam} t={t} pos={[RIYADH_CTR[0], 25.17]} text="RIYADH" at={72.0} until={80.4} />
            <Pin cam={cam} t={t} pos={OLAYA} title="OLAYA DISTRICT" sub="AMBULANCES SEEN" at={73.26} until={76.6} />
            <Tag cam={cam} t={t} pos={[47.35, 24.35]} text="A DAY EARLIER" sub="DRONES STOPPED" at={77.98} until={80.4} />
            <Pin cam={cam} t={t} pos={KINGDOM_TOWER} title="KINGDOM TOWER" sub="HIT LAST WEEK · 13 WOUNDED" at={81.24} until={83.55} />
          </>
        ) : null}
        {at(t, 84.2, 98.6) ? (
          <>
            <Pin cam={cam} t={t} pos={DORAL} title="G20 SUMMIT" sub="DORAL, MIAMI" at={85.98} until={88.3} />
            <Tag cam={cam} t={t} pos={[53.5, 30.4]} text="“GET IRAN DONE”" at={88.9} until={96.4} />
            <Tag cam={cam} t={t} pos={[31, 46.3]} text="“RUSSIA-UKRAINE DONE”" at={91.5} until={96.4} />
            <Tag cam={cam} t={t} pos={[44, 38.5]} text="A DEAL — OR MORE BOMBS?" at={96.86} until={98.5} />
          </>
        ) : null}
        <Markers cam={cam} t={t} markers={e.markers} fps={fps} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: Math.max(0, alert) * 0.55, boxShadow: 'inset 0 0 260px 60px rgba(220,20,45,.85)', pointerEvents: 'none'}} />
      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      <Overlays t={t} overlays={e.overlays ?? []} />
      <HookTrio t={t} until={3.6} />
      <OutroCard t={t} start={e.outroStart} />
      {cover ? null : <Captions t={t} words={e.words} />}
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
      <SfxTrack />
    </AbsoluteFill>
  );
};

/** Preview: hook + story 1 (0 … 38.6 s). */
export const EP1215_PREVIEW_SECONDS = 38.6;
export const EP1215_SECONDS = ep1215.duration;
