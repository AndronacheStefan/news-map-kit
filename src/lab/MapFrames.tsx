/**
 * Map framing kit for the 15 Dec test (camera rules from docs/camera-analysis):
 * - SatPatch: sharp Sentinel-2 cloudless mosaics (EOX, CC BY 4.0) over the base globe at state/city zoom.
 * - GeoFrame: a state or city outline that draws itself in ~0.35 s with a light fill, like the references.
 * - Tag: plain black label plate with white text (optional white sub-plate), no glow, no glitch.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {geoArea} from 'd3-geo';
import {feature} from 'topojson-client';
import usTopo from 'us-atlas/states-10m.json';
import {FONT} from '../components/fonts';
import {clamp, easeOut, prog} from '../lib/anim';
import {project, type Cam} from '../lib/geo';
import type {LonLat} from '../lib/types';
import {life, projFor} from './ActionTest';

// ---------------------------------------------------------------- geometry
type Feat = {type: 'Feature'; geometry: any; properties?: any};

/** d3 wants clockwise exterior rings; OSM/RFC 7946 data is often the other way round. */
const fixWinding = (f: Feat): Feat => {
  if (geoArea(f as any) <= 2 * Math.PI) return f;
  const g = f.geometry;
  const rev = (rings: number[][][]) => rings.map((r) => [...r].reverse());
  const geometry = g.type === 'Polygon' ? {...g, coordinates: rev(g.coordinates)} : {...g, coordinates: g.coordinates.map(rev)};
  return {...f, geometry};
};

const states = feature(usTopo as any, (usTopo as any).objects.states) as any;
/** US state (or DC) outline by FIPS code, e.g. '32' Nevada, '24' Maryland, '11' District of Columbia. */
export const usState = (fips: string): Feat => fixWinding(states.features.find((s: any) => s.id === fips));
export const geoFeature = (f: any): Feat => fixWinding(f as Feat);

// ---------------------------------------------------------------- sharp imagery
export type Patch = {src: string; bbox: [number, number, number, number]; /** fully shown at or below this span */ span: number; filter?: string};

export const SatPatch: React.FC<{cam: Cam; patches: Patch[]}> = ({cam, patches}) => (
  <>
    {patches.map((p, i) => {
      const op = clamp((p.span * 2.2 - cam.span) / (p.span * 1.2));
      if (op <= 0) return null;
      const [w, s, e, n] = p.bbox;
      const lc = (s + n) / 2;
      const oc = (w + e) / 2;
      const L = project(cam, [w, lc]);
      const R = project(cam, [e, lc]);
      const T = project(cam, [oc, n]);
      const B = project(cam, [oc, s]);
      if (L.z < 0.2 || R.z < 0.2 || T.z < 0.2 || B.z < 0.2) return null;
      const width = R.x - L.x;
      const height = B.y - T.y;
      if (L.x > 1300 || R.x < -200 || T.y > 2100 || B.y < -200) return null;
      const feather = 'linear-gradient(to right, transparent 0%, #000 7%, #000 93%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 7%, #000 93%, transparent 100%)';
      return (
        <Img
          key={i}
          src={staticFile(p.src)}
          style={{
            position: 'absolute',
            left: L.x,
            top: T.y,
            width,
            height,
            opacity: op,
            filter: p.filter,
            maskImage: feather,
            WebkitMaskImage: feather,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        />
      );
    })}
  </>
);

// ---------------------------------------------------------------- outlines
export const GeoFrame: React.FC<{cam: Cam; t: number; f: Feat; at: number; until: number; city?: boolean}> = ({cam, t, f, at, until, city}) => {
  const a = life(t, at, until, 0.15, 0.35);
  if (a <= 0) return null;
  const d = projFor(cam)(f as any);
  if (!d) return null;
  const draw = easeOut(prog(t, at, at + 0.35));
  const fill = easeOut(prog(t, at + 0.1, at + 0.45));
  return (
    <g opacity={a}>
      <path d={d} fill={city ? '#5d7593' : '#ffffff'} fillOpacity={(city ? 0.42 : 0.1) * fill} stroke="none" />
      <path d={d} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={6} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fff" strokeWidth={city ? 2.6 : 2.2} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinejoin="round" />
    </g>
  );
};

// ---------------------------------------------------------------- labels
/** Plain label plate (reference style): black plate, white mono caps; optional white sub-plate. */
export const Tag: React.FC<{cam: Cam; t: number; pos: LonLat; text: string; sub?: string; at: number; until: number; size?: number}> = ({cam, t, pos, text, sub, at, until, size = 21}) => {
  const a = life(t, at, until, 0.12, 0.3);
  if (a <= 0) return null;
  const p = project(cam, pos);
  const s = easeOut(prog(t, at, at + 0.25));
  const s2 = easeOut(prog(t, at + 0.15, at + 0.4));
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: a, transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{transformOrigin: '50% 50%', transform: `scaleX(${s})`, fontFamily: FONT.mono, fontWeight: 700, fontSize: size, letterSpacing: 2, background: '#0b0e14', color: '#fff', padding: '7px 12px 6px', whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,0,0,.45)'}}>{text}</div>
      {sub ? (
        <div style={{opacity: s2, fontFamily: FONT.mono, fontWeight: 700, fontSize: Math.round(size * 0.78), letterSpacing: 1.6, background: '#fff', color: '#0b0e14', padding: '3px 8px 2px', whiteSpace: 'nowrap'}}>{sub}</div>
      ) : null}
    </div>
  );
};
