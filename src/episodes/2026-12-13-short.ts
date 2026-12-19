// DeSanta News · 13 Dec 2026 · 1:10 cut of episode 3 (user's request): hook, Israel–Iran, Cuba, Ukraine, closing question.
// The voice is take A cut at its own pauses (public/voice/2026-12-13/take-a-short-pad.mp3, no new generation).
// Everything else is the long episode, re-timed: what falls in a removed stretch is dropped.
import {cameraAt} from '../lib/geo';
import type {CameraKey, Episode, Marker, Overlay, Story} from '../lib/types';
import {ep20261213 as full} from './2026-12-13';

/** Kept stretches of the long voice clock (cut points sit in silences). */
const SEGS: [number, number][] = [
  [0, 27.0], // hook + Israel (to "walked out unconvinced")
  [37.6, 46.25], // Cuba: Atlantic report (no exile/Turkey)
  [51.25, 77.85], // Cuba: Trump + Havana, then Ukraine
  [122.85, 127.2], // "Is 2027 going to be even worse? Tell me in the comments."
];

const starts: number[] = [];
SEGS.reduce((acc, [a, b]) => (starts.push(acc), acc + (b - a)), 0);
const lastEnd = SEGS[SEGS.length - 1][1];
const newLastEnd = starts[starts.length - 1] + (lastEnd - SEGS[SEGS.length - 1][0]);

/** Long-clock time → short-clock time; null inside a removed stretch. */
const map = (t: number): number | null => {
  if (t < SEGS[0][0]) return t;
  for (let i = 0; i < SEGS.length; i++) {
    const [a, b] = SEGS[i];
    if (t >= a && t <= b) return starts[i] + (t - a);
  }
  if (t > lastEnd) return newLastEnd + (t - lastEnd);
  return null;
};
/** Like map, but a removed stretch collapses onto the cut. */
const clamp = (t: number): number => {
  const m = map(t);
  if (m !== null) return m;
  for (let i = SEGS.length - 1; i >= 0; i--) if (t > SEGS[i][1]) return starts[i] + (SEGS[i][1] - SEGS[i][0]);
  return 0;
};
const r = (n: number) => Math.round(n * 1000) / 1000;

const markers: Marker[] = full.markers
  .filter((m) => map(m.at) !== null)
  .map((m) => {
    const out = {...m, at: r(map(m.at)!), until: m.until === undefined ? undefined : r(clamp(m.until))} as Marker;
    if (out.type === 'pin' && out.update) out.update = {...out.update, at: r(clamp(out.update.at))};
    if (out.type === 'portrait' && out.greyAt !== undefined) out.greyAt = r(clamp(out.greyAt));
    return out;
  });

const overlays: Overlay[] = (full.overlays ?? []).filter((o) => map(o.at) !== null).map((o) => ({...o, at: r(map(o.at)!), until: o.until === undefined ? undefined : r(clamp(o.until))}) as Overlay);

const stories: Story[] = full.stories
  .filter((s) => map(s.start) !== null)
  .map((s) => ({
    ...s,
    start: r(map(s.start)!),
    end: r(clamp(s.end)),
    headline: {...s.headline, highlight: s.headline.highlight && {...s.headline.highlight, start: r(clamp(s.headline.highlight.start)), end: r(clamp(s.headline.highlight.end))}},
    reaction: s.reaction && s.reaction.at !== undefined && map(s.reaction.at) !== null ? {...s.reaction, at: r(map(s.reaction.at)!)} : undefined,
    // e3havana opens on the uploader's 1.5 s "Welcome" logo: start past it
    media: s.media
      ?.map((m) => ({...m, from: r(clamp(m.from)), to: r(clamp(m.to)), ...(m.kind === 'video' && m.src.includes('e3havana') ? {startFrom: 1.6} : {})}))
      .filter((m) => m.to - m.from > 0.3),
  }));

// camera: keys inside each kept stretch; each cut starts from where the previous stretch left the camera,
// so the move to the next story is a fly, not a jump.
const camera: CameraKey[] = [];
SEGS.forEach(([a, b], i) => {
  const inside = full.camera.filter((k) => k.t > a && k.t <= b);
  if (i === 0) camera.push(...full.camera.filter((k) => k.t <= b));
  else {
    camera.push({t: r(starts[i]), ...cameraAt(SEGS[i - 1][1], full.camera)});
    if (!inside.length || inside[0].t - a > 1.5) camera.push({t: r(starts[i] + 0.9), ...cameraAt(a + 0.9, full.camera)});
    camera.push(...inside.map((k) => ({...k, t: r(map(k.t)!)})));
  }
});
camera.push(...full.camera.filter((k) => k.t > lastEnd).map((k) => ({...k, t: r(map(k.t)!)})));

const delay = full.audioDelay ?? 0;
const outroStart = r(map(full.outroStart)!);

export const ep20261213Short: Episode = {
  ...full,
  title: 'DeSanta News · 13 Dec 2026 · short',
  audio: 'voice/2026-12-13/take-a-short-pad.mp3',
  duration: r(outroStart + (full.duration - delay - full.outroStart) + delay),
  outroStart,
  words: full.words.filter((w) => map(w.start) !== null && map(w.end) !== null).map((w) => ({...w, start: r(map(w.start)!), end: r(map(w.end)!)})),
  camera,
  markers,
  overlays,
  stories,
};
