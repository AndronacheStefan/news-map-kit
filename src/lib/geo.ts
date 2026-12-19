import {geoBounds, geoCentroid, geoDistance, geoInterpolate} from 'd3-geo';
import {feature} from 'topojson-client';
import countries from 'i18n-iso-countries';
import topo from 'world-atlas/countries-50m.json';
import {clamp, easeInOut, lerp, prog} from './anim';
import type {CameraKey, LonLat} from './types';

export const W = 1080;
export const H = 1920;
/** Screen point the camera's lon/lat lands on (upper half, above the cards). */
export const FOCUS = {x: 540, y: 560};

/**
 * One projection for the whole film: an orthographic globe seen from space. Zooming in is just the
 * camera getting closer, so the Earth is never flattened or reshaped. `span` = degrees of great-circle
 * distance across the 1080 px width at the centre of the view.
 */
export type Cam = {lon: number; lat: number; span: number};

export const radius = (span: number) => (W / span) * (180 / Math.PI);

const D2R = Math.PI / 180;

/** Fly between keys; long hops at close zoom pull back first so the move reads like a real camera. */
export const cameraAt = (t: number, keys: CameraKey[]): Cam => {
  const k = [...keys].sort((a, b) => a.t - b.t);
  const norm = (c: CameraKey): Cam => ({lon: c.lon, lat: c.lat, span: c.span});
  if (t <= k[0].t) return norm(k[0]);
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i];
    const b = k[i + 1];
    if (t <= b.t) {
      const p = easeInOut(prog(t, a.t, b.t));
      const f = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
      const [lon, lat] = f(p);
      const dist = geoDistance([a.lon, a.lat], [b.lon, b.lat]) / D2R;
      const base = Math.exp(lerp(Math.log(a.span), Math.log(b.span), p));
      const hump = Math.max(0, dist * 1.15 - Math.max(a.span, b.span));
      return {lon, lat, span: base + hump * Math.sin(Math.PI * p)};
    }
  }
  return norm(k[k.length - 1]);
};

/** Screen position of lon/lat. z < 0 means the far side of the globe (returned off-screen). */
export const project = (c: Cam, [lon, lat]: LonLat) => {
  const R = radius(c.span);
  const l = (lon - c.lon) * D2R;
  const p = lat * D2R;
  const p0 = c.lat * D2R;
  const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  if (z < 0) return {x: -99999, y: -99999, z};
  return {
    x: FOCUS.x + R * Math.cos(p) * Math.sin(l),
    y: FOCUS.y - R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)),
    z,
  };
};

export const greatCircle = (a: LonLat, b: LonLat, n = 64): LonLat[] => {
  const f = geoInterpolate(a, b);
  return Array.from({length: n + 1}, (_, i) => f(i / n) as LonLat);
};

// ---------- countries ----------
const fc = feature(topo as any, (topo as any).objects.countries) as any;

type Ring = LonLat[];
export type Country = {
  /** whole country (all islands), GeoJSON */
  feature: any;
  /** main landmass only (contiguous US, mainland France…), GeoJSON */
  main: any;
  centroid: LonLat;
  /** main landmass box [west, south, east, north] */
  box: Box;
};
const cache = new Map<string, Country | null>();

const ringArea = (r: Ring) => {
  let a = 0;
  for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
  return Math.abs(a / 2);
};

/** world-atlas draws Crimea as part of Russia; the map uses the internationally recognised borders of Ukraine. */
const isCrimea = (p: Ring[]) => p[0].every(([x, y]) => x > 32 && x < 37 && y > 44 && y < 46.6);
const withCrimea = (key: string, f: any) => {
  if (!f || (key !== 'RU' && key !== 'UA')) return f;
  const list = (x: any): Ring[][] => (x.geometry.type === 'Polygon' ? [x.geometry.coordinates] : x.geometry.coordinates);
  const ru = list(fc.features.find((x: any) => x.id === countries.alpha2ToNumeric('RU')));
  const coordinates = key === 'RU' ? ru.filter((p) => !isCrimea(p)) : [...list(f), ...ru.filter(isCrimea)];
  return {...f, geometry: {type: 'MultiPolygon', coordinates}};
};

/** Country by ISO alpha-2 (e.g. "DE"). */
export const getCountry = (iso: string): Country | null => {
  const key = iso.toUpperCase();
  if (cache.has(key)) return cache.get(key)!;
  const num = countries.alpha2ToNumeric(key);
  const f = withCrimea(key, fc.features.find((x: any) => x.id === num));
  if (!f) {
    cache.set(key, null);
    return null;
  }
  const polys: Ring[][] = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const mainCoords = polys.reduce((best, p) => (ringArea(p[0]) > ringArea(best[0]) ? p : best), polys[0]);
  const main = {type: 'Feature', properties: {}, geometry: {type: 'Polygon', coordinates: mainCoords}};
  const [[w, s], [e, n]] = geoBounds(main as any);
  const c: Country = {feature: f, main, centroid: geoCentroid(main as any) as LonLat, box: [w, s, e < w ? e + 360 : e, n]};
  cache.set(key, c);
  return c;
};

// ---------- framing ----------
/** [west lon, south lat, east lon, north lat] */
export type Box = [number, number, number, number];

/** Free map area between the caption line and the cards. Framing keeps the subject inside it. */
export const MAP_AREA = {x0: 110, x1: 910, y0: 340, y1: 770};

export const countryBox = (iso: string): Box | null => getCountry(iso)?.box ?? null;

export const unionBox = (boxes: Box[]): Box => [
  Math.min(...boxes.map((b) => b[0])),
  Math.min(...boxes.map((b) => b[1])),
  Math.max(...boxes.map((b) => b[2])),
  Math.max(...boxes.map((b) => b[3])),
];

export const pointsBox = (pts: LonLat[]): Box => unionBox(pts.map(([x, y]) => [x, y, x, y]));

/** Camera key that fits a box inside MAP_AREA (pad = extra margin, 0.12 = 12 % each side). */
export const fitBox = (b: Box, t: number, opts: {pad?: number; minSpan?: number} = {}): CameraKey => {
  const pad = opts.pad ?? 0.12;
  const midLat = (b[1] + b[3]) / 2;
  const cos = Math.cos(clamp(midLat, -80, 80) * D2R);
  const w = Math.max(0.3, (b[2] - b[0]) * cos) * (1 + 2 * pad); // true degrees across
  const h = Math.max(0.3, b[3] - b[1]) * (1 + 2 * pad);
  const pxPerDeg = Math.min((MAP_AREA.x1 - MAP_AREA.x0) / w, (MAP_AREA.y1 - MAP_AREA.y0) / h);
  const span = Math.max(opts.minSpan ?? 2, W / pxPerDeg);
  const areaMidY = (MAP_AREA.y0 + MAP_AREA.y1) / 2;
  let lon = (b[0] + b[2]) / 2;
  if (lon > 180) lon -= 360;
  return {t, lon, lat: midLat + (areaMidY - FOCUS.y) / pxPerDeg, span};
};

/** Frame one or more countries (their main landmasses), optionally with extra points. */
export const fitCountries = (isos: string[], t: number, opts: {pad?: number; extra?: LonLat[]} = {}): CameraKey => {
  const boxes = isos.map(countryBox).filter((b): b is Box => !!b);
  if (opts.extra?.length) boxes.push(pointsBox(opts.extra));
  return fitBox(unionBox(boxes), t, {pad: opts.pad});
};

/** Same framing a little tighter, for a slow push-in while the story plays. */
export const pushIn = (k: CameraKey, t: number, amount = 0.9): CameraKey => ({...k, t, span: k.span * amount});
