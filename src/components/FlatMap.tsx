import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {geoOrthographic, geoPath} from 'd3-geo';
import {visible} from '../lib/anim';
import {FOCUS, getCountry, H, project, radius, W, type Cam} from '../lib/geo';
import type {Marker} from '../lib/types';

type CountryMarker = Extract<Marker, {type: 'flagCountry' | 'redCountry'}>;
type TintMarker = Extract<Marker, {type: 'tintCountry'}>;
type DotsMarker = Extract<Marker, {type: 'dots'}>;

const TINT: Record<string, [string, string]> = {
  blue: ['#2F6BFF', '#9DB8FF'],
  grey: ['#7d828c', '#c9ccd2'],
  red: ['#B3122A', '#FF3347'],
  gold: ['#E8B33A', '#FFE08A'],
};

const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

/** Random lon/lat points over the country's box; a clipPath keeps those inside. Ordered by distance from origin. */
const dotField = (m: DotsMarker, box: [number, number, number, number]) => {
  const r = rng(m.seed ?? 7);
  const [w, s, e, n] = box;
  const pts = Array.from({length: m.count ?? 160}, () => {
    const lon = w + r() * (e - w);
    const lat = s + r() * (n - s);
    return {lon, lat, d: Math.hypot((lon - m.origin[0]) * Math.cos((lat * Math.PI) / 180), lat - m.origin[1]), j: r()};
  });
  const max = Math.max(...pts.map((p) => p.d), 1e-6);
  return pts.map((p) => ({...p, d: p.d / max}));
};

/** Country fills (flags, red, tints) and spreading dots, drawn on the globe in screen space. */
export const CountryLayer: React.FC<{cam: Cam; t: number; markers: Marker[]}> = ({cam, t, markers}) => {
  const proj = geoOrthographic()
    .rotate([-cam.lon, -cam.lat])
    .scale(radius(cam.span))
    .translate([FOCUS.x, FOCUS.y])
    .clipAngle(90)
    .precision(0.2);
  const path = geoPath(proj);
  const fills = markers.filter((m): m is CountryMarker => m.type === 'flagCountry' || m.type === 'redCountry');
  const tints = markers.filter((m): m is TintMarker => m.type === 'tintCountry');
  const dots = markers.filter((m): m is DotsMarker => m.type === 'dots');
  const live = (m: Marker, fi = 0.3) => visible(t, m.at, m.until ?? Infinity, fi, 0.4);
  const clipIsos = [...new Set([...fills.filter((m) => live(m) > 0), ...dots.filter((m) => live(m) > 0)].map((m) => m.iso))];

  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          {clipIsos.map((iso) => {
            const c = getCountry(iso);
            const d = c ? path(c.feature) : null;
            return d ? (
              <clipPath key={iso} id={`clip-${iso}`}>
                <path d={d} />
              </clipPath>
            ) : null;
          })}
        </defs>
        {tints.map((m, i) => {
          const c = getCountry(m.iso);
          const a = live(m);
          const d = c && a > 0 ? path(c.feature) : null;
          if (!d) return null;
          const [fill, stroke] = TINT[m.color ?? 'blue'];
          return (
            <g key={`tint-${i}`} opacity={a}>
              <path d={d} fill={fill} fillOpacity={0.5} />
              <path d={d} fill="none" stroke={stroke} strokeWidth={2} />
            </g>
          );
        })}
        {fills.map((m, i) => {
          const c = getCountry(m.iso);
          const a = live(m);
          const d = c && a > 0 ? path(c.feature) : null;
          if (!c || !d) return null;
          if (m.type === 'redCountry') {
            return (
              <g key={`f-${i}`} opacity={a}>
                <path d={d} fill="#B3122A" fillOpacity={0.55} />
                <path d={d} fill="none" stroke="#FF3347" strokeWidth={2.5} />
              </g>
            );
          }
          // flag covers the main landmass at a true 4:3
          const [[bx0, by0], [bx1, by1]] = path.bounds(c.main);
          const bw = bx1 - bx0;
          const bh = by1 - by0;
          if (!(bw > 0 && bh > 0)) return null;
          const [fw, fh] = bw / bh > 4 / 3 ? [bw, (bw * 3) / 4] : [(bh * 4) / 3, bh];
          const mx = (bx0 + bx1) / 2;
          const my = (by0 + by1) / 2;
          return (
            <g key={`f-${i}`} opacity={a}>
              <path d={d} transform="translate(0 5)" fill="#000" fillOpacity={0.5} />
              <path d={d} fill="#E9EDF3" />
              <image href={staticFile(`flags/${m.iso.toLowerCase()}.svg`)} x={mx - fw / 2} y={my - fh / 2} width={fw} height={fh} preserveAspectRatio="none" clipPath={`url(#clip-${m.iso})`} />
              <path d={d} fill="none" stroke="#fff" strokeWidth={2.5} />
            </g>
          );
        })}
        {dots.map((m, i) => {
          const c = getCountry(m.iso);
          const a = live(m, 0.1);
          if (!c || a <= 0) return null;
          const dur = m.dur ?? 2;
          return (
            <g key={`dots-${i}`} opacity={a} clipPath={`url(#clip-${m.iso})`}>
              {dotField(m, c.box).map((p, k) => {
                const st = m.at + (p.d * 0.85 + p.j * 0.15) * dur;
                const q = t - st;
                if (q < 0) return null;
                const s = Math.min(1, q / 0.18);
                const ring = q < 0.6 ? q / 0.6 : 1;
                const sp = project(cam, [p.lon, p.lat]);
                if (sp.z < 0) return null;
                return (
                  <g key={k}>
                    {ring < 1 ? <circle cx={sp.x} cy={sp.y} r={8 * (1 + 2.6 * ring)} fill="none" stroke="#FF3B4E" strokeWidth={2} opacity={1 - ring} /> : null}
                    <circle cx={sp.x} cy={sp.y} r={8 * s} fill="#FF2E45" stroke="#fff" strokeWidth={1.5} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      {/* red glow bleeding in from the side of each opposing country */}
      {fills
        .filter((m) => m.type === 'redCountry')
        .map((m, i) => {
          const c = getCountry(m.iso);
          const a = visible(t, m.at, m.until ?? Infinity, 0.4, 0.4);
          if (!c || a <= 0) return null;
          const p = project(cam, c.centroid);
          if (p.z < 0) return null;
          const gx = Math.min(W + 150, Math.max(-150, p.x));
          const gy = Math.min(H * 0.55, Math.max(-150, p.y));
          return (
            <AbsoluteFill
              key={`glow-${i}`}
              style={{
                opacity: a * 0.55,
                background: `radial-gradient(circle at ${gx}px ${gy}px, rgba(200,16,40,0.85) 0px, rgba(200,16,40,0.35) 420px, rgba(200,16,40,0) 900px)`,
                mixBlendMode: 'screen',
              }}
            />
          );
        })}
    </AbsoluteFill>
  );
};
