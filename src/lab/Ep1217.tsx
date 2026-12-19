/**
 * 17 Dec 2026 (made 16 Dec) · "World war? This is how it starts." · v3 skill, v1 video structure:
 * hook (2.4 s) + 3-beat teaser (≈ 7.6 s total) → 6 stories linked by "Meanwhile / At the same time / This comes as /
 * And it's not just / All while" → escalation recap → debate question + close.
 * Look test (user, 16 Dec): map brightness 0.95, white borders, detail texture, less text (one new text at a time,
 * no map tags), SFX only on 5 real moments, ~-18 dB under Jay. Friendly = blue, aggressors = red, US blue in every frame.
 * Map actions show what was reported; threat lines are dashed, claims stay attributed in the voice.
 * Portraits sit at or below the focus line so they never touch the caption line.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vignettes} from '../components/Brand';
import {Captions} from '../components/Captions';
import {StoryCards} from '../components/Cards';
import {Overlays} from '../components/Overlays';
import {useFonts} from '../components/fonts';
import {clamp} from '../lib/anim';
import {cameraAt, FOCUS, H, W} from '../lib/geo';
import type {CameraKey, Episode, LonLat} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/ep1217.words.json';
import timemap from '../episodes/ep1217.timemap.json';

// v2 voice (user, 16 Dec): "killed" -> "dead" patch + story gaps cut to 0.35 s. Every timing in this file stays on the
// OLD voice clock; toOld/toNew map between the new audio (real frames) and that clock.
const TM = timemap as [number, number][];
const toOld = (tn: number): number => {
  const last = TM[TM.length - 1];
  if (tn >= last[0]) return last[1] + (tn - last[0]);
  for (let k = TM.length - 2; k >= 0; k--) {
    const a = TM[k];
    const b = TM[k + 1];
    if (tn >= a[0]) return b[0] - a[0] < 0.001 ? b[1] : a[1] + ((tn - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
  }
  return tn;
};
const toNew = (to: number): number => {
  const last = TM[TM.length - 1];
  if (to >= last[1]) return last[0] + (to - last[1]);
  for (let k = 0; k < TM.length - 1; k++) {
    const a = TM[k];
    const b = TM[k + 1];
    if (to >= a[1] && to <= b[1]) return b[0] - a[0] < 0.001 ? b[0] : a[0] + ((to - a[1]) * (b[0] - a[0])) / (b[1] - a[1]);
  }
  return to;
};
import {Alarm} from './Ep1215Top';
import {AllyFill} from './Hook1216';
import {Borders, Earth1217, MAP_FILTER, Marionette} from './Look1217';
import {AdversaryFill, CounterPlate, DashedLink, FlagSticker, MapPortrait, OutlineThreat, V2Defs} from '../v2/Treatments';
import {War} from '../components/War';
import {RangeRings} from './ActionTest2';
import type {Marker} from '../lib/types';

const MOSCOW: LonLat = [37.62, 55.75];
const KYIV: LonLat = [30.52, 50.45];
const DNIPRO: LonLat = [35.05, 48.46];
const KROPYV: LonLat = [32.26, 48.51];
const BRYANSK: LonLat = [34.36, 53.24];
const ROSTOV: LonLat = [39.7, 47.23];
const KURSK: LonLat = [36.19, 51.73];
const MINSK: LonLat = [27.56, 53.9];
const TEHRAN: LonLat = [51.39, 35.69];
const BANDAR: LonLat = [56.27, 27.18];
const GULF_OMAN: LonLat = [58.6, 24.6];
const WASHINGTON: LonLat = [-77.04, 38.9];
const NUUK: LonLat = [-51.72, 64.18];
const COPENHAGEN: LonLat = [12.57, 55.68];
const PARIS: LonLat = [2.35, 48.86];
const JERUSALEM: LonLat = [35.21, 31.77];
const BAALBEK: LonLat = [36.2, 34.0];
const GALILEE: LonLat = [35.4, 32.95];
const CRIMEA: LonLat = [34.1, 45.0];
const ODESA: LonLat = [30.73, 46.48];
const KHARKIV: LonLat = [36.23, 49.99];
const CHERNIHIV: LonLat = [31.29, 51.5];
const BELGOROD: LonLat = [36.59, 50.6];
const HERMEL: LonLat = [36.38, 34.39];
const BEKAA_MID: LonLat = [35.9, 33.8];
const TELAVIV: LonLat = [34.78, 32.08];

// ================================================================ action layer (v1 War graphics): missiles, drones, jets, ships
// Only what was reported happens on the map: real strikes explode (Kyiv, Bekaa); threats stay dashed lines / range rings.
const WAR: Marker[] = [
  // teaser A: US warships hold the blockade line; teaser B: missiles over Kyiv
  {type: 'move', vehicle: 'ship', path: [[61.8, 22.2], [59.6, 23.9]], at: 2.7, dur: 1.6, until: 4.6, trail: 'solid'},
  {type: 'move', vehicle: 'ship', path: [[62.6, 23.4], [60.4, 24.9]], at: 2.85, dur: 1.6, until: 4.6, trail: 'solid'},
  {type: 'strike', from: BRYANSK, to: [KYIV], weapon: 'missile', dur: 0.7, at: 4.82, until: 5.85},
  {type: 'strike', from: KURSK, to: [KYIV, CHERNIHIV], weapon: 'missile', dur: 0.7, stagger: 0.12, at: 4.95, until: 5.85},
  // 1 · blockade (ships) on "blockade", US jet over the Gulf on "capture American jets"
  {type: 'move', vehicle: 'ship', path: [[61.5, 21.6], [59.9, 23.3]], at: 12.2, dur: 2.2, until: 24.6, trail: 'solid'},
  {type: 'move', vehicle: 'ship', path: [[62.4, 22.9], [60.8, 24.4]], at: 12.4, dur: 2.2, until: 24.6, trail: 'solid'},
  {type: 'move', vehicle: 'ship', path: [[63.3, 24.0], [61.7, 25.2]], at: 12.6, dur: 2.2, until: 24.6, trail: 'solid'},
  {type: 'move', vehicle: 'plane', path: [[62.5, 21.0], [58.0, 25.8], [55.5, 26.3]], at: 21.0, dur: 2.0, until: 24.6, trail: 'dashed'},
  // 2 · 41 missiles + 100 drones overnight (reported strikes), envoys fly to Belarus
  {type: 'strike', from: BRYANSK, to: [KYIV, CHERNIHIV], weapon: 'missile', dur: 1.0, stagger: 0.18, at: 30.05, until: 37.5, label: undefined},
  {type: 'strike', from: KURSK, to: [KYIV, DNIPRO], weapon: 'missile', dur: 1.0, stagger: 0.2, at: 30.3, until: 37.5},
  {type: 'strike', from: CRIMEA, to: [ODESA, KROPYV], weapon: 'missile', dur: 1.0, stagger: 0.2, at: 30.55, until: 37.5},
  {type: 'strike', from: BELGOROD, to: [KHARKIV, KYIV, DNIPRO], weapon: 'drone', dur: 1.4, stagger: 0.15, at: 31.55, until: 37.5},
  {type: 'strike', from: ROSTOV, to: [KROPYV, ODESA], weapon: 'drone', dur: 1.5, stagger: 0.15, at: 31.75, until: 37.5},
  {type: 'move', vehicle: 'plane', path: [[21.0, 52.6], [24.5, 53.6], MINSK], at: 38.3, dur: 2.5, until: 41.7, trail: 'dashed'},
  // 4 · Zelensky flies to Paris
  {type: 'move', vehicle: 'plane', path: [KYIV, [17, 51.5], PARIS], at: 81.7, dur: 1.5, until: 85.6, trail: 'dashed'},
  // 5 · Israeli jets, then the first strike on the Bekaa (reported)
  {type: 'move', vehicle: 'plane', path: [[34.6, 32.4], [35.2, 33.0], [35.7, 33.5]], at: 90.6, dur: 1.0, until: 93.0, trail: 'dashed'},
  {type: 'strike', from: GALILEE, to: [BAALBEK, BEKAA_MID, HERMEL], weapon: 'missile', dur: 0.8, stagger: 0.2, at: 91.55, until: 99.6, boom: 0.45},
  // recap: missiles over Kyiv
  {type: 'strike', from: BRYANSK, to: [KYIV], weapon: 'missile', dur: 0.6, at: 112.47, until: 115.4},
];

// ================================================================ camera (voice clock)
type Stop = {from: number; to: number; lon: number; lat: number; span: number; span2?: number};
const STOPS: Stop[] = [
  // hook: slow spin over the Atlantic, US + Europe in view
  {from: 0, to: 2.3, lon: -40, lat: 40, span: 128},
  // teaser: Iran / Kyiv / Greenland
  {from: 2.9, to: 4.6, lon: 53, lat: 28, span: 40},
  {from: 5.0, to: 5.85, lon: 33, lat: 49.5, span: 26},
  {from: 6.25, to: 7.9, lon: -55, lat: 56, span: 80},
  // 1 · Iran vs the US Navy
  {from: 8.7, to: 24.6, lon: 54.5, lat: 28, span: 30, span2: 25},
  {from: 25.3, to: 28.2, lon: -15, lat: 64, span: 140},
  // 2 · Ukraine
  {from: 29.3, to: 41.7, lon: 32.5, lat: 50.3, span: 22, span2: 19},
  // 3 · Greenland
  {from: 42.9, to: 49.6, lon: -60, lat: 56, span: 78, span2: 72},
  {from: 50.4, to: 61.6, lon: -22, lat: 60, span: 88},
  // 4 · Putin / Trump / Zelensky / Macron
  {from: 62.7, to: 68.2, lon: 28, lat: 57.5, span: 40},
  {from: 68.8, to: 72.3, lon: -25, lat: 62, span: 125},
  {from: 73.0, to: 85.6, lon: 19, lat: 53.5, span: 40, span2: 36},
  // 5 · Israel / Lebanon
  // north Israel + all of Lebanon in the open band between the caption and the cards
  {from: 86.8, to: 99.6, lon: 35.7, lat: 33.4, span: 8, span2: 7.4},
  // 6 · Trump on Iran war losses
  {from: 100.3, to: 109.3, lon: -15, lat: 64, span: 140},
  // escalation recap, then the debate question on the turning globe
  {from: 110.0, to: 115.4, lon: 8, lat: 46, span: 118},
  {from: 116.1, to: 116.1, lon: -38, lat: 40, span: 128},
  {from: 121.0, to: 121.0, lon: -50, lat: 40, span: 128},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span2 ?? s.span}],
);

// ================================================================ SFX (Epidemic Sound, downloaded once for this video) – 5 real moments only
type Sfx = {at: number; f: string; db?: number; dur?: number; skip?: number};
const BOOM_SKIP = 5.3; // the explosion file peaks at 5.49 s
const SFX: Sfx[] = [
  {at: 0.3 - 0.11, f: 'braam', db: -2, dur: 2.6}, // "War?"
  {at: 8.1 - 1.04, f: 'whoosh', db: -5, dur: 1.8}, // teaser -> story 1
  {at: 31.05 - 0.19, f: 'boom', db: -1, dur: 2.6, skip: BOOM_SKIP}, // missiles hit Ukraine
  {at: 92.45 - 0.19, f: 'boom', db: -2, dur: 2.6, skip: BOOM_SKIP}, // strike in the Bekaa
  {at: 115.95 - 0.11, f: 'braam', db: -4, dur: 3.4}, // "Who blinks first?"
];
const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(toNew(s.at) * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1217/${s.f}.mp3`)}
            startFrom={s.skip ? Math.round(s.skip * fps) : 0}
            volume={(f) => {
              // ~15 dB under Jay before the per-sound trim: in the background, never on top of the voice
              const g = Math.pow(10, (s.db ?? 0) / 20) * 0.17;
              if (!s.dur) return g;
              return g * clamp((s.dur * fps - f) / (0.3 * fps));
            }}
          />
        </Sequence>
      ))}
    </>
  );
};

// ================================================================ episode data
const KEYS = ['war', 'iran', 'navy', 'missiles', 'kyiv', 'greenland', 'forever', "iran's", 'blockade', 'attack', 'warships', 'capture', 'unverified', 'yet', 'russia', '41', '100', 'seven', 'dead', 'biggest', 'belarus', 'ours', 'denmark', 'texas', 'europe', 'putin', 'legitimate', 'zelensky', 'down', 'moscow', 'refused', 'macron', "israel's", 'eisenkot', 'strike', 'hezbollah', 'bombs', 'small', '18', 'vietnam', 'blinks', 'comments'];
const CARD_IRAN = {outlet: 'Gulf News', date: '16 DEC 2026', variant: 'dark' as const, text: 'Iran Orders Forces to Break US Naval Blockade in ‘First Step’: Rezaei'};
const CARD_KYIV = {outlet: 'Al Jazeera', date: '16 DEC 2026', variant: 'dark' as const, text: 'Russia hits Ukraine with deadly attacks as biggest prisoner swap under way'};
const CARD_GL = {outlet: 'ANI', date: '16 DEC 2026', variant: 'dark' as const, text: 'Trump claims Greenland is “now ours”; defends Venezuela operation and oil output figures'};
const CARD_ZE = {outlet: 'Reuters · US News', date: '15 DEC 2026', variant: 'dark' as const, text: 'Exclusive-Zelenskiy Says He Is Ready to Step Down if Russia Stops the War'};
const CARD_IL = {outlet: 'Al Jazeera', date: '15 DEC 2026', variant: 'dark' as const, text: 'Israel strikes Lebanon in first attack under new Eisenkot government'};
const CARD_LOSS = {outlet: 'Egypt Independent', date: '16 DEC 2026', variant: 'dark' as const, text: 'Recap the highlights from Trump’s press conference after the end of G20 summit'};

const OLD_END = 121.0;
export const EP1217_SECONDS = Math.round(toNew(OLD_END) * 30) / 30;
const HOOK_END = 2.45;
const ASK_AT = 115.9;

const allWords = wordsFromTranscript(transcript, KEYS);
// the hook and the question have their own big title: no duplicate caption line under them
const captionWords = allWords.filter((w) => w.start >= HOOK_END && w.start < ASK_AT - 0.05);

export const ep1217: Episode = {
  title: 'DeSanta News · 17 Dec 2026 · World war? This is how it starts',
  date: '17 DEC 2026',
  duration: OLD_END,
  audio: 'voice/ep1217/jay2.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.3,
  openerPins: [],
  outroStart: 999,
  words: captionWords,
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: HOOK_END, line1: 'WORLD', block: 'WAR?', sub: 'THIS IS HOW IT STARTS'},
    {type: 'hookTitle', at: ASK_AT, until: OLD_END, line1: 'WHO BLINKS', block: 'FIRST?', sub: 'TELL ME IN THE COMMENTS'},
  ],
  markers: [],
  stories: [
    {
      id: 'iran',
      start: 8.45,
      end: 27.95,
      headline: {...CARD_IRAN, highlight: {start: 9.6, end: 14.2}},
      media: [
        {kind: 'video', src: 'media/clips/e7rezaei.mp4', label: 'Mohsen Rezaei, Iran’s security chief', tag: 'IRAN STATE TV · TODAY', from: 8.45, to: 15.2, muted: true},
        {kind: 'video', src: 'media/clips/e7carrier.mp4', label: 'US aircraft carrier', tag: 'FILE', from: 15.2, to: 19.6, muted: true},
        {kind: 'video', src: 'media/clips/e7boats.mp4', label: 'IRGC fast boats in the Gulf', tag: 'FILE', from: 19.6, to: 25.5, muted: true},
        {kind: 'video', src: 'media/clips/e7rezaei2.mp4', label: 'Mohsen Rezaei, Iran’s security chief', tag: 'IRAN STATE TV · TODAY', from: 25.5, to: 27.95, muted: true},
      ],
    },
    {
      id: 'kyiv',
      start: 29.1,
      end: 41.95,
      headline: {...CARD_KYIV, highlight: {start: 30.0, end: 37.5}},
      media: [
        {kind: 'video', src: 'media/clips/e7kyfire.mp4', label: 'Firefighters in Kyiv after the strike', tag: 'ICTV · TODAY', from: 29.1, to: 35.5, muted: true},
        {kind: 'video', src: 'media/clips/e7kycar.mp4', label: 'Burnt-out car in Kyiv', tag: 'ICTV · TODAY', from: 35.5, to: 38.1, muted: true},
        {kind: 'video', src: 'media/clips/e7swap.mp4', label: 'Plane with Ukrainian POWs lands in Belarus', tag: 'BELTA · APT · TODAY', from: 38.1, to: 41.95, muted: true},
      ],
    },
    {
      id: 'greenland',
      start: 42.75,
      end: 61.4,
      headline: {...CARD_GL, highlight: {start: 46.4, end: 48.9}},
      media: [
        {kind: 'video', src: 'media/clips/e7grA.mp4', label: 'Trump’s closing G20 press conference', tag: 'C-SPAN · TODAY', from: 42.75, to: 52.0, muted: true},
        {kind: 'video', src: 'media/clips/e7grB.mp4', label: 'Trump’s closing G20 press conference', tag: 'C-SPAN · TODAY', from: 52.0, to: 61.4, muted: true},
      ],
    },
    {
      id: 'zelensky',
      start: 62.45,
      end: 85.5,
      headline: {...CARD_ZE, highlight: {start: 73.9, end: 76.2}},
      media: [
        {kind: 'video', src: 'media/clips/e6putinscreen.mp4', label: 'Putin addresses the G20 by video', tag: 'AFP · REPORT', from: 62.45, to: 68.4, muted: true},
        {kind: 'video', src: 'media/clips/e7trA.mp4', label: 'Trump at the G20 press conference', tag: 'DRM NEWS · TODAY', from: 68.4, to: 72.7, muted: true},
        {kind: 'video', src: 'media/clips/e7zeA.mp4', label: 'Zelensky interview', tag: 'REUTERS · TODAY', from: 72.7, to: 79.4, muted: true},
        {kind: 'video', src: 'media/clips/e7zeB.mp4', label: 'Zelensky interview', tag: 'REUTERS · TODAY', from: 79.4, to: 85.5, muted: true},
      ],
    },
    {
      id: 'israel',
      start: 86.5,
      end: 99.6,
      headline: {...CARD_IL, highlight: {start: 88.0, end: 92.0}},
      media: [
        {kind: 'video', src: 'media/clips/e7eis.mp4', label: 'Prime Minister Gadi Eisenkot', tag: 'TIMES NOW · REPORT', from: 86.5, to: 91.5, muted: true},
        {kind: 'video', src: 'media/clips/e7ilstrike.mp4', label: 'IDF footage of the strikes', tag: 'IDF · REPORT', from: 91.5, to: 96.2, muted: true},
        {kind: 'video', src: 'media/clips/e7eiswalk.mp4', label: 'Eisenkot arrives for a cabinet meeting', tag: 'TIMES NOW · REPORT', from: 96.2, to: 99.6, muted: true},
      ],
    },
    {
      id: 'losses',
      start: 100.0,
      end: 109.3,
      headline: {...CARD_LOSS, highlight: {start: 101.6, end: 104.0}},
      media: [{kind: 'video', src: 'media/clips/e7trB.mp4', label: 'Trump at the G20 press conference', tag: 'DRM NEWS · TODAY', from: 100.0, to: 109.3, muted: true}],
    },
  ],
};

// cards + clips run on the real (new) clock so each clip's Sequence starts when its card shows
const STORIES_NEW = ep1217.stories.map((s) => ({
  ...s,
  start: toNew(s.start),
  end: toNew(s.end),
  headline: {...s.headline, highlight: s.headline.highlight ? {start: toNew(s.headline.highlight.start), end: toNew(s.headline.highlight.end)} : undefined},
  media: (s.media ?? []).map((m) => ({...m, from: toNew(m.from), to: toNew(m.to)})),
}));

// ================================================================ composition
const kicks = [
  {at: 0.3, amp: 5},
  {at: 31.05, amp: 3},
  {at: 92.45, amp: 3},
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
const P = (n: string) => `media/photos/${n}.jpg`;
const EUROPE = ['FR', 'DE', 'IT', 'ES', 'PL', 'NL', 'BE', 'AT', 'SE', 'FI', 'NO', 'GB', 'IE', 'PT', 'CZ', 'RO', 'GR', 'DK'];

export const Ep1217: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1217;
  const tNew = frame / fps;
  const t = toOld(tNew);
  const cam = cameraAt(t, e.camera);
  const sh = shake(t);

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: MAP_FILTER}}>
          <Earth1217 cam={cam} />
        </AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <filter id="lab-blur3" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={3} />
            </filter>
            <filter id="lab-blur6" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={6} />
            </filter>
          </defs>
          <V2Defs />
          <Borders cam={cam} />

          {/* HOOK: US blue, Europe blue on the turning globe (Trump holds Europe on strings) */}
          <AllyFill cam={cam} t={t} iso="US" at={0.05} until={2.6} />
          {EUROPE.map((iso, i) => (
            <AllyFill key={iso} cam={cam} t={t} iso={iso} at={0.3 + i * 0.02} until={2.6} />
          ))}

          {/* TEASER A · Iran moves against the US Navy */}
          {at(t, 2.6, 4.9) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="IR" at={2.66} until={4.6} />
              <DashedLink cam={cam} t={t} from={BANDAR} to={GULF_OMAN} at={3.5} until={4.6} color="#FF4B5C" bend={0.2} />
            </>
          ) : null}
          {/* TEASER B · missiles over Kyiv (War layer) */}
          {at(t, 4.7, 6.1) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={4.82} until={5.85} />
              <AllyFill cam={cam} t={t} iso="UA" at={4.82} until={5.85} />
            </>
          ) : null}
          {/* TEASER C · Greenland "ours forever": the island gets its own flag */}
          {at(t, 5.9, 8.3) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={5.95} until={7.9} />
              <FlagSticker cam={cam} t={t} iso="GL" at={6.95} until={7.9} />
              <DashedLink cam={cam} t={t} from={WASHINGTON} to={NUUK} at={6.4} until={7.9} color="#8CC4FF" />
            </>
          ) : null}

          {/* 1 · IRAN VS THE US NAVY: blockade ships, Iran's threat range (dashed), a US jet */}
          {at(t, 8.3, 25.0) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="IR" at={8.43} until={24.6} />
              <RangeRings cam={cam} t={t} center={BANDAR} kms={[150, 300]} at={17.5} until={24.6} color="#FF4B5C" />
              <Alarm cam={cam} t={t} pos={GULF_OMAN} at={18.5} until={21.0} />
            </>
          ) : null}
          {at(t, 24.7, 28.6) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={25.2} until={28.2} />
              <AdversaryFill cam={cam} t={t} iso="IR" at={24.8} until={28.2} />
              <DashedLink cam={cam} t={t} from={WASHINGTON} to={TEHRAN} at={25.5} until={28.2} color="#8CC4FF" />
            </>
          ) : null}

          {/* 2 · UKRAINE */}
          {at(t, 28.8, 42.2) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={29.68} until={41.7} />
              <AllyFill cam={cam} t={t} iso="UA" at={29.68} until={41.7} />
              <Alarm cam={cam} t={t} pos={KYIV} at={34.4} until={38.0} />
              {/* named only: Belarus gets its flag inside its borders (no pole) */}
              <FlagSticker cam={cam} t={t} iso="BY" at={40.85} until={41.7} />
            </>
          ) : null}

          {/* 3 · GREENLAND: US blue (actor), Greenland its own flag, Denmark its flag */}
          {at(t, 42.3, 50.1) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={42.6} until={49.6} />
              <FlagSticker cam={cam} t={t} iso="GL" at={46.55} until={49.6} />
              <DashedLink cam={cam} t={t} from={WASHINGTON} to={NUUK} at={46.6} until={49.6} color="#8CC4FF" />
            </>
          ) : null}
          {at(t, 49.7, 62.2) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={49.7} until={61.6} />
              <FlagSticker cam={cam} t={t} iso="GL" at={49.7} until={61.6} />
              <FlagSticker cam={cam} t={t} iso="DK" at={50.2} until={61.6} />
              {EUROPE.filter((x) => x !== 'DK').map((iso, i) => (
                <AllyFill key={iso} cam={cam} t={t} iso={iso} at={58.2 + i * 0.025} until={61.6} />
              ))}
            </>
          ) : null}

          {/* 4 · PUTIN / TRUMP / ZELENSKY / MACRON */}
          {at(t, 62.2, 68.6) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={63.0} until={68.2} />
              <AllyFill cam={cam} t={t} iso="UA" at={65.5} until={68.2} />
            </>
          ) : null}
          {at(t, 68.3, 72.8) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={68.5} until={72.3} />
              <FlagSticker cam={cam} t={t} iso="UA" at={69.8} until={72.3} />
              <DashedLink cam={cam} t={t} from={WASHINGTON} to={KYIV} at={68.9} until={72.3} color="#8CC4FF" />
            </>
          ) : null}
          {at(t, 72.5, 86.0) ? (
            <>
              {/* Zelensky speaks: Ukraine carries its flag; Macron answers: France its flag */}
              <FlagSticker cam={cam} t={t} iso="UA" at={72.7} until={85.6} />
              <AdversaryFill cam={cam} t={t} iso="RU" at={72.7} until={85.6} />
              <DashedLink cam={cam} t={t} from={KYIV} to={MOSCOW} at={78.35} until={80.6} color="#FFFFFF" />
              <FlagSticker cam={cam} t={t} iso="FR" at={82.2} until={85.6} />
              <RangeRings cam={cam} t={t} center={KYIV} kms={[250]} at={84.1} until={85.6} color="#6FB4FF" />
            </>
          ) : null}

          {/* 5 · ISRAEL / LEBANON: Israel its flag (actor), Lebanon red outline (target), jets + strikes in the War layer */}
          {at(t, 86.3, 100.0) ? (
            <>
              <FlagSticker cam={cam} t={t} iso="IL" at={88.0} until={99.6} />
              <FlagSticker cam={cam} t={t} iso="LB" at={88.3} until={99.6} />
              <OutlineThreat cam={cam} t={t} iso="LB" at={92.45} until={99.6} />
            </>
          ) : null}

          {/* 6 · IRAN WAR LOSSES */}
          {at(t, 99.8, 109.7) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={100.2} until={109.3} />
              <AdversaryFill cam={cam} t={t} iso="IR" at={102.85} until={109.3} />
            </>
          ) : null}

          {/* RECAP: Iran / Kyiv / Greenland */}
          {at(t, 109.6, 116.0) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="IR" at={110.15} until={115.4} />
              <AdversaryFill cam={cam} t={t} iso="RU" at={112.4} until={115.4} />
              <AllyFill cam={cam} t={t} iso="UA" at={112.4} until={115.4} />
              <FlagSticker cam={cam} t={t} iso="GL" at={113.87} until={115.4} />
            </>
          ) : null}
          {/* QUESTION + CLOSE */}
          {at(t, 115.5, 121.1) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={115.6} until={121.0} />
              <AllyFill cam={cam} t={t} iso="GL" at={115.6} until={121.0} />
              {EUROPE.map((iso, i) => (
                <AllyFill key={iso} cam={cam} t={t} iso={iso} at={115.95 + i * 0.02} until={121.0} />
              ))}
            </>
          ) : null}
        </svg>
        <War cam={cam} t={t} markers={WAR} />

        {/* ---------- HTML layer on the map: portraits and flag poles only (no tags) ---------- */}
        {at(t, 8.3, 25.0) ? <MapPortrait cam={cam} t={t} pos={TEHRAN} src={P('rezaei')} name="Mohsen Rezaei" role="IRAN’S SECURITY CHIEF" at={8.83} until={24.6} side="right" /> : null}
        {at(t, 24.7, 28.6) ? <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" at={26.2} until={28.2} /> : null}
        {at(t, 42.3, 50.1) ? <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" role="“GREENLAND IS NOW OURS”" at={44.6} until={49.6} /> : null}
        {at(t, 62.2, 68.6) ? <MapPortrait cam={cam} t={t} pos={MOSCOW} src={P('putin')} name="Vladimir Putin" role="SPEAKING TO THE G20" at={63.03} until={68.2} side="right" /> : null}
        {at(t, 68.3, 72.8) ? <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" role="“LET HIM DO IT”" at={68.5} until={72.3} /> : null}
        {at(t, 72.5, 86.0) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={KYIV} src={P('zelensky')} name="Zelensky" role="UKRAINE" at={72.75} until={85.6} side="right" />
            <MapPortrait cam={cam} t={t} pos={PARIS} src={P('macron')} name="Emmanuel Macron" role="FRANCE" at={83.17} until={85.6} />
          </>
        ) : null}
        {at(t, 86.3, 100.0) ? <MapPortrait cam={cam} t={t} pos={TELAVIV} src={P('eisenkot')} name="Gadi Eisenkot" role="ISRAEL’S NEW PRIME MINISTER" at={89.27} until={99.6} side="right" /> : null}
        {at(t, 99.8, 109.7) ? <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" at={100.46} until={109.3} /> : null}
        <CounterPlate t={t} at={104.56} until={109.3} x={300} y={650} value={18} label="US DEATHS IN 8 MONTHS" sub="TRUMP’S FIGURE" />
      </AbsoluteFill>

      <Vignettes />
      {STORIES_NEW.map((s) => (
        <StoryCards key={s.id} s={s} t={tNew} />
      ))}
      <Overlays t={t} overlays={e.overlays ?? []} />
      <Marionette t={t} from={0} until={HOOK_END} hit={0.3} />
      <Marionette t={t} from={ASK_AT} until={OLD_END} hit={115.95} />
      {t < ASK_AT - 0.1 ? <Captions t={t} words={e.words} /> : null}
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
      <SfxTrack />
    </AbsoluteFill>
  );
};
