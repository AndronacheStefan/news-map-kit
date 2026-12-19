/**
 * 18 Dec 2026 · "This is what happened in the last 24 hours" · v3 skill (built like Ep1219).
 * Hook (Trump, Putin, Xi) + 15 short newsreader items + recap + question. Simple map animations from WarKit / Anim1219:
 * no charts, tables or number panels. Every time is the real audio clock of jay.mp3 (pauses cut to 0.4 s).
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
import transcript from '../episodes/ep1220.words.json';
import {Borders, Earth1217, MAP_FILTER} from './Look1217';
import {AdversaryFill, EdgePulse, FlagSticker, MapPortrait, TravelStreak, V2Defs} from '../v2/Treatments';
import {AllyFill} from './Hook1216';
import {AttackLine, FrontZone, HitRings, KitDefs, Squad, Strikes, Unit} from './WarKit';
import {Crate, HookTrio, Lock, Trench} from './Anim1219';

const HORMUZ: LonLat = [56.45, 26.55];
const TEHRAN: LonLat = [51.39, 35.69];
const SOUTH_LB: LonLat = [35.45, 33.3];
const WASHINGTON: LonLat = [-77.04, 38.9];
const FLORIDA: LonLat = [-80.6, 25.6];
const GITMO: LonLat = [-75.13, 19.95];
const HAVANA: LonLat = [-82.37, 23.11];
const BEIJING: LonLat = [116.4, 39.9];
const TAIPEI: LonLat = [121.56, 25.04];
const PYONGYANG: LonLat = [125.75, 39.03];
const KERCH: LonLat = [36.5, 45.3];
const KYIV: LonLat = [30.52, 50.45];
const ZAP: LonLat = [35.14, 47.84];
const MOSCOW: LonLat = [37.62, 55.75];
const WARSAW: LonLat = [21.01, 52.23];
const BERLIN: LonLat = [13.4, 52.52];
const HELSINKI: LonLat = [24.94, 60.17];
const VILNIUS: LonLat = [25.28, 54.69];
const RIGA: LonLat = [24.1, 56.95];
const TALLINN: LonLat = [24.75, 59.44];

// ================================================================ camera
type Stop = {from: number; to: number; lon: number; lat: number; span: number; span2?: number};
const STOPS: Stop[] = [
  {from: 0, to: 2.0, lon: 40, lat: 28, span: 128},
  {from: 3.15, to: 11.0, lon: 56.4, lat: 26.0, span: 9, span2: 8},
  {from: 12.0, to: 22.5, lon: 57.4, lat: 25.6, span: 12.5, span2: 11.2},
  {from: 23.55, to: 30.05, lon: 52.5, lat: 32.8, span: 22, span2: 20},
  {from: 31.1, to: 37.0, lon: 35.6, lat: 33.4, span: 4.4, span2: 4.0},
  {from: 38.05, to: 53.15, lon: -79, lat: 38.5, span: 28, span2: 23},
  {from: 54.2, to: 64.7, lon: -78.5, lat: 22.6, span: 13.5, span2: 12.2},
  {from: 65.75, to: 71.75, lon: -80.2, lat: 22.0, span: 10.5, span2: 9.4},
  {from: 72.8, to: 81.6, lon: 121, lat: 31, span: 42, span2: 39},
  {from: 82.7, to: 88.45, lon: 127, lat: 39.6, span: 10, span2: 9},
  {from: 89.5, to: 95.9, lon: 35.2, lat: 45.9, span: 7.5, span2: 6.8},
  {from: 96.95, to: 103.55, lon: 33.5, lat: 49.3, span: 17, span2: 15.5},
  {from: 104.6, to: 109.0, lon: 35.5, lat: 47.6, span: 5.6, span2: 5.0},
  {from: 110.05, to: 118.35, lon: 30, lat: 54, span: 42, span2: 39},
  {from: 119.4, to: 126.9, lon: 28, lat: 55, span: 30, span2: 27},
  // recap: Hormuz / Washington / Europe
  {from: 127.45, to: 128.95, lon: 56.4, lat: 26.0, span: 11},
  {from: 129.25, to: 130.4, lon: -79, lat: 38.5, span: 28},
  {from: 130.75, to: 132.0, lon: 30, lat: 54, span: 38},
  // question on the turning globe
  {from: 132.9, to: 132.9, lon: 60, lat: 38, span: 128},
  {from: 136.4, to: 136.4, lon: 52, lat: 38, span: 128},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span2 ?? s.span}],
);

// ================================================================ SFX (Epidemic Sound, downloaded once for this video)
type Sfx = {at: number; f: string; db?: number; dur?: number; skip?: number};
const SFX: Sfx[] = [
  {at: 0, f: 'braam', db: 4, dur: 2.4, skip: 0.05}, // hook
  {at: 2.75 - 1.3, f: 'whoosh', db: 1, dur: 2.0}, // hook -> news
  {at: 5.0, f: 'boom', db: -3, dur: 2.8}, // the tankers are hit
  {at: 132.48, f: 'braam', db: 2, dur: 3.0, skip: 0.05}, // the question
];
const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1220/${s.f}.mp3`)}
            startFrom={s.skip ? Math.round(s.skip * fps) : 0}
            volume={(f) => {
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

// ================================================================ episode data (headlines exactly as published)
const KEYS = ['hit', 'eight', 'tankers', 'hormuz', 'offensive', 'warships', 'blockade', 'dignified', 'struck', 'ceasefire', 'overridden', 'veto', '415', '98', 'law', 'cuba', 'guantanamo', 'defenses', 'forces', 'misquoted', 'taiwan', 'weapons', '2027', 'crimean', 'bridge', '192', 'drones', '153', '23', 'children', 'nato', 'war', '2030', 'putin', 'attack', 'weeks'];
const dark = 'dark' as const;
const C = {
  tankers: {outlet: 'Al Jazeera', date: '17 DEC 2026', variant: dark, text: 'Iran attacks most tankers in single day since start of war'},
  hormuz: {outlet: 'Al Jazeera', date: '18 DEC 2026', variant: dark, text: 'How long can US hold out in Hormuz as Iran pushes back against blockade?'},
  fm: {outlet: 'Al Jazeera', date: '18 DEC 2026', variant: dark, text: 'Iran war live: Iran seeks dignified end to war, will not back down, says FM'},
  leb: {outlet: 'AFREEQUE', date: '18 DEC 2026', variant: dark, text: 'Israel strikes three areas in southern Lebanon despite ceasefire'},
  override: {outlet: 'NBC News', date: '17 DEC 2026', variant: dark, text: 'Congress overrides Trump’s veto of the Epstein files enforcement bill'},
  next: {outlet: 'Al Jazeera', date: '17 DEC 2026', variant: dark, text: 'Congress overrides Trump’s Epstein files veto: What happens next?'},
  cuba: {outlet: 'WSVN 7News · CNN', date: '17 DEC 2026', variant: dark, text: 'High-level military planning is underway for a potential US operation in Cuba, sources say'},
  havana: {outlet: 'Al Jazeera', date: '18 DEC 2026', variant: dark, text: 'Cuba strengthens defences as US military pressure mounts'},
  taiwan: {outlet: 'The Japan Times', date: '18 DEC 2026', variant: dark, text: 'U.S. says China inaccurately quoted Trump on Taiwan'},
  kim: {outlet: 'The Manila Times', date: '18 DEC 2026', variant: dark, text: 'North Korea’s Kim calls for expanding weapons production capacity'},
  bridge: {outlet: 'The Moscow Times', date: '18 DEC 2026', variant: dark, text: 'Ukraine Attacks Crimean Bridge, Halting Traffic'},
  drones: {outlet: 'Ukrinform', date: '18 DEC 2026', variant: dark, text: 'Air defenses down 153 of 192 Russian drones launched against Ukraine overnight'},
  zap: {outlet: 'Ukrinform', date: '17 DEC 2026', variant: dark, text: 'Injury toll in Russian attack on Zaporizhzhia rises to 23, including children'},
  belousov: {outlet: 'Meduza', date: '17 DEC 2026', variant: dark, text: 'Russian Defense Minister Belousov says NATO aims to inflict ‘strategic defeat’ on Moscow ‘around 2030’'},
  telegraph: {outlet: 'Kyiv Post', date: '17 DEC 2026', variant: dark, text: 'Europe Fears Russia Could Hit NATO in Weeks – Telegraph'},
};

const END = 136.4;
export const EP1220_SECONDS = END;
const HOOK_END = 2.6;
const ASK_AT = 132.48;

const allWords = wordsFromTranscript(transcript as any, KEYS);
const captionWords = allWords.filter((w) => w.start >= HOOK_END && w.start < ASK_AT - 0.05);

const v = (src: string, label: string, tag: string, from: number, to: number) => ({kind: 'video' as const, src: `media/clips/${src}.mp4`, label, tag, from, to, muted: true});

export const ep1220: Episode = {
  title: 'DeSanta News · 18 Dec 2026 · The last 24 hours',
  date: '18 DEC 2026',
  duration: END,
  audio: 'voice/ep1220/jay.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.3,
  openerPins: [],
  outroStart: 999,
  words: captionWords,
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: HOOK_END, line1: 'THE LAST', block: '24 HOURS', sub: 'THIS IS WHAT HAPPENED'},
    {type: 'hookTitle', at: ASK_AT, until: END, line1: 'WHICH ONE', block: 'STARTS WAR?', sub: 'TELL ME IN THE COMMENTS'},
  ],
  markers: [],
  stories: [
    {id: 'tankers', start: 2.75, end: 11.13, headline: {...C.tankers, highlight: {start: 6.8, end: 8.9}}, media: [
      v('e0tank', 'Tanker on fire off the UAE, 17 December', 'KANAL13 · REPORT', 2.75, 11.13),
    ]},
    {id: 'hormuz', start: 11.63, end: 22.65, headline: {...C.hormuz, highlight: {start: 19.4, end: 22.2}}, media: [
      v('e0irgcA', 'IRGC speedboats, Strait of Hormuz, June 2026', 'TOI · FILE', 11.63, 17.3),
      v('e0irgcB', 'IRGC speedboats, Strait of Hormuz, June 2026', 'TOI · FILE', 17.3, 22.65),
    ]},
    {id: 'fm', start: 23.15, end: 30.19, headline: {...C.fm, highlight: {start: 26.3, end: 29.9}}, media: [
      v('e0arag', 'Abbas Araghchi at the Doha Forum, 5 December', 'AL JAZEERA · FILE', 23.15, 30.19),
    ]},
    {id: 'leb', start: 30.69, end: 37.17, headline: {...C.leb, highlight: {start: 32.6, end: 35.8}}, media: [
      v('e0leb', 'Israeli strike in southern Lebanon, 2025', 'WION · FILE', 30.69, 37.17),
    ]},
    {id: 'override', start: 37.67, end: 46.71, headline: {...C.override, highlight: {start: 39.4, end: 42.1}}, media: [
      v('e0houseA', 'House vote on the veto override', 'LIVENOW FOX · REPORT', 37.67, 42.3),
      v('e0houseB', 'House floor, the final tally', 'LIVENOW FOX · REPORT', 42.3, 46.71),
    ]},
    {id: 'next', start: 47.21, end: 53.29, headline: {...C.next, highlight: {start: 50.3, end: 53.0}}, media: [
      v('e0trump', 'Donald Trump at the G20 in Miami', 'CBS19 · FILE', 47.21, 53.29),
    ]},
    {id: 'cuba', start: 53.79, end: 64.87, headline: {...C.cuba, highlight: {start: 56.3, end: 60.4}}, media: [
      v('e0gitA', 'US Naval Station Guantanamo Bay', 'CBS19 · REPORT', 53.79, 62.4),
      v('e0gitB', 'US troops at Guantanamo Bay', 'CBS19 · REPORT', 62.4, 64.87),
    ]},
    {id: 'havana', start: 65.37, end: 71.91, headline: {...C.havana, highlight: {start: 65.8, end: 67.5}}, media: [
      v('e0cubaA', 'Cuban parliament, Havana', 'NEWSX · REPORT', 65.37, 69.0),
      v('e0cubaB', 'Cuban parliament, Havana', 'NEWSX · REPORT', 69.0, 71.91),
    ]},
    {id: 'taiwan', start: 72.41, end: 81.79, headline: {...C.taiwan, highlight: {start: 75.0, end: 77.3}}, media: [
      v('e0xi', 'Trump welcomes Xi Jinping to dinner, Miami', 'DRM NEWS · REPORT', 72.41, 81.79),
    ]},
    {id: 'kim', start: 82.29, end: 88.59, headline: {...C.kim, highlight: {start: 83.7, end: 86.0}}, media: [
      v('e0kimA', 'Kim Jong Un at a munitions factory', 'ANN · KCNA', 82.29, 85.5),
      v('e0kimB', 'Kim Jong Un at a munitions factory', 'ANN · KCNA', 85.5, 88.59),
    ]},
    {id: 'bridge', start: 89.09, end: 96.03, headline: {...C.bridge, highlight: {start: 90.8, end: 92.4}}, media: [
      v('e0crim', 'Night attack on the Crimean bridge, 18 December', 'SOCIAL MEDIA VIDEO', 89.09, 96.03),
    ]},
    {id: 'drones', start: 96.53, end: 103.71, headline: {...C.drones, highlight: {start: 98.0, end: 103.6}}, media: [
      v('e0shahed', 'Ukrainian air defence crew', 'FILE', 96.53, 103.71),
    ]},
    {id: 'zap', start: 104.21, end: 109.17, headline: {...C.zap, highlight: {start: 104.6, end: 109.0}}, media: [
      v('e0zap', 'After the drone attack, Zaporizhzhia, 17 December', 'SICHEMO · REPORT', 104.21, 109.17),
    ]},
    {id: 'belousov', start: 109.67, end: 118.49, headline: {...C.belousov, highlight: {start: 112.3, end: 118.0}}, media: [
      v('e0modA', 'Defence Minister Andrei Belousov, Moscow, 17 December', 'HINDUSTAN TIMES · REPORT', 109.67, 115.3),
      v('e0modB', 'Defence Ministry board meeting, Moscow', 'HINDUSTAN TIMES · REPORT', 115.3, 118.49),
    ]},
    {id: 'telegraph', start: 118.99, end: 127.2, headline: {...C.telegraph, highlight: {start: 122.8, end: 126.4}}, media: [
      v('e0natoA', 'NATO exercise on the Baltic coast, Germany, Feb 2026', 'AP · FILE', 118.99, 123.6),
      v('e0natoB', 'NATO exercise on the Baltic coast, Germany, Feb 2026', 'AP · FILE', 123.6, 127.2),
    ]},
  ],
};

// ================================================================ composition
const kicks = [
  {at: 0.25, amp: 5},
  {at: 5.0, amp: 4},
  {at: 92.1, amp: 2.5},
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
const P = (n: string) => `media/photos/${n}.jpg`;
const TANKERS: {path: LonLat[]; burn: number}[] = [
  {path: [[55.7, 26.05], [55.95, 26.0]], burn: 4.95},
  {path: [[56.75, 25.75], [56.8, 25.5]], burn: 5.2},
  {path: [[56.6, 25.1], [56.75, 24.95]], burn: 5.45},
  {path: [[57.4, 25.55], [57.2, 25.4]], burn: 5.7},
];
const NATO14: [string, number][] = [['PL', 112.4], ['DE', 112.6], ['FI', 112.8], ['EE', 113.0], ['LV', 113.2], ['LT', 113.4], ['SE', 113.6], ['RO', 113.8]];
const NATO15 = ['PL', 'LT', 'LV', 'EE', 'FI', 'DE', 'SE', 'RO'];

export const Ep1220: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1220;
  const t = frame / fps;
  const cam = cameraAt(t, e.camera);
  const c = {cam, t};
  const sh = shake(t);
  const on = (a: number, b: number) => t > a && t < b;
  const flag = (iso: string, at: number, until: number) => (
    <g key={iso} opacity={0.9}>
      <FlagSticker {...c} iso={iso} at={at} until={until} />
    </g>
  );

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: MAP_FILTER}}>
          <Earth1217 cam={cam} />
        </AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <V2Defs />
          <KitDefs />
          <Borders cam={cam} />

          {/* 1 · Iran hits tankers near Hormuz: Iran red, drones from the Iranian coast, four tankers catch fire */}
          {on(2.5, 12.0) ? (
            <>
              <AdversaryFill {...c} iso="IR" at={3.5} until={22.6} />
              {flag('AE', 3.9, 11.0)}
              {TANKERS.map((k, i) => (
                <Unit key={i} {...c} kind="tanker" path={k.path} at={3.6 + i * 0.12} until={11.0} dur={6} scale={0.95} burnAt={k.burn} />
              ))}
              <Strikes {...c} kind="drone" from={[56.3, 27.15]} to={TANKERS.map((k) => k.path[1])} at={3.95} until={11.0} dur={1.0} stagger={0.25} size={0.55} scale={0.9} />
              <HitRings {...c} pos={[56.6, 25.55]} at={5.3} until={11.0} pin={false} r={140} />
            </>
          ) : null}

          {/* 2 · IRGC "control" of Hormuz, threat to US warships */}
          {on(11.0, 23.0) ? (
            <>
              <AdversaryFill {...c} iso="IR" at={3.5} until={22.6} />
              <Lock {...c} pos={HORMUZ} at={14.5} openAt={999} until={22.5} scale={1.1} />
              <Unit {...c} kind="warship" path={[[60.0, 23.6], [58.9, 24.45]]} at={19.9} until={22.5} dur={2.4} scale={0.9} />
              <Unit {...c} kind="warship" path={[[60.6, 24.4], [59.5, 25.05]]} at={20.2} until={22.5} dur={2.2} scale={0.9} />
              <AttackLine {...c} from={[57.3, 26.95]} to={[58.9, 24.6]} at={19.5} until={22.5} dur={0.8} bend={0.15} />
              <HitRings {...c} pos={[59.1, 24.6]} at={20.6} until={22.5} pin={false} r={110} />
            </>
          ) : null}

          {/* 3 · Iran's foreign minister: the flag only, his portrait */}
          {on(22.6, 30.6) ? flag('IR', 23.3, 30.2) : null}

          {/* 4 · Israel strikes three areas in south Lebanon */}
          {on(30.3, 37.6) ? (
            <>
              {flag('LB', 30.9, 37.2)}
              <AdversaryFill {...c} iso="IL" at={32.1} until={37.2} />
              <Strikes {...c} from={[35.05, 32.75]} to={[[35.28, 33.27], [35.5, 33.38], [35.6, 33.14]]} at={32.5} until={37.1} dur={0.9} stagger={0.3} size={0.7} scale={0.7} arc={0.7} />
              <HitRings {...c} pos={SOUTH_LB} at={33.7} until={37.1} pin={false} r={150} />
            </>
          ) : null}

          <TravelStreak {...c} from={SOUTH_LB} to={WASHINGTON} at={37.05} dur={1.0} />
          {/* 5-6 · Congress overrides Trump's veto; the bill becomes law (the lock opens) */}
          {on(37.4, 53.8) ? (
            <>
              {flag('US', 37.9, 53.3)}
              <HitRings {...c} pos={WASHINGTON} at={39.6} until={46.7} />
              <Lock {...c} pos={WASHINGTON} at={47.6} openAt={52.68} until={53.2} scale={1.2} />
            </>
          ) : null}

          {/* 7 · US plans for Cuba: white plan line, cargo flights to Guantanamo */}
          {on(53.5, 72.3) ? flag('CU', 54.0, 71.9) : null}
          {on(53.5, 65.3) ? (
            <>
              {flag('US', 54.3, 64.9)}
              <AttackLine {...c} from={FLORIDA} to={GITMO} at={59.4} until={64.8} dur={1.0} color="#ffffff" bend={0.12} />
              <Unit {...c} kind="jet" path={[FLORIDA, [-77.6, 23.6], [-75.4, 20.4]]} at={62.12} until={64.8} dur={2.4} scale={1.15} />
              <Unit {...c} kind="jet" path={[FLORIDA, [-77.9, 23.9], [-75.5, 20.6]]} at={63.4} until={64.8} dur={1.4} scale={1.15} />
            </>
          ) : null}

          {/* 8 · Cuba digs in: trenches on the coast, troops moving */}
          {on(65.0, 72.3) ? (
            <>
              <Trench {...c} from={[-82.9, 23.05]} to={[-81.7, 23.12]} at={66.2} until={71.8} />
              <Trench {...c} from={[-76.4, 19.97]} to={[-75.4, 19.95]} at={66.5} until={71.8} />
              <Squad {...c} path={[[-79.6, 22.1], [-81.3, 22.75]]} at={67.8} until={71.8} dur={3.0} count={6} scale={1.3} />
              <Squad {...c} path={[[-77.2, 20.6], [-75.9, 20.25]]} at={69.6} until={71.8} dur={2.0} count={4} scale={1.3} />
            </>
          ) : null}

          <TravelStreak {...c} from={HAVANA} to={BEIJING} at={71.8} dur={1.1} />
          {/* 9 · China and Taiwan after the Trump–Xi dinner */}
          {on(72.2, 82.2) ? (
            <>
              {flag('CN', 74.9, 81.9)}
              {flag('TW', 76.7, 81.9)}
              <AttackLine {...c} from={BEIJING} to={TAIPEI} at={76.9} until={81.7} dur={0.8} color="#ffffff" bend={0.2} />
            </>
          ) : null}

          <TravelStreak {...c} from={TAIPEI} to={PYONGYANG} at={81.7} dur={0.9} />
          {/* 10 · Kim orders more weapons: crates at the factories, tanks roll out */}
          {on(82.0, 89.0) ? (
            <>
              {flag('KP', 82.6, 88.7)}
              <Crate {...c} pos={[126.6, 40.3]} at={85.1} until={88.5} scale={1.05} />
              <Crate {...c} pos={[127.6, 39.55]} at={85.3} until={88.5} scale={1.05} />
              <Crate {...c} pos={[125.95, 39.75]} at={85.5} until={88.5} scale={1.05} />
              <Unit {...c} kind="tank" path={[[126.1, 40.0], [127.1, 39.75]]} at={86.8} until={88.5} dur={1.6} scale={1.1} />
            </>
          ) : null}

          <TravelStreak {...c} from={PYONGYANG} to={KERCH} at={88.5} dur={1.1} />
          {/* 11 · Ukraine strikes the Crimean bridge (both flags) */}
          {on(88.8, 96.5) ? (
            <>
              {flag('UA', 89.4, 96.1)}
              {flag('RU', 89.6, 96.1)}
              <Strikes {...c} kind="drone" from={[33.5, 46.75]} to={[KERCH, [36.58, 45.33]]} at={90.95} until={95.9} dur={1.1} stagger={0.3} size={0.85} scale={1.1} />
              <HitRings {...c} pos={KERCH} at={92.1} until={95.9} />
            </>
          ) : null}

          {/* 12 · 192 Russian drones, 153 shot down (blasts in the air) */}
          {on(96.2, 109.6) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={96.6} until={109.2} />
              {flag('UA', 96.6, 109.2)}
            </>
          ) : null}
          {on(96.2, 104.0) ? (
            <>
              <Strikes {...c} kind="drone" from={[36.6, 51.3]} to={[[33.6, 50.1], [32.6, 49.6], [34.3, 49.3], [31.6, 50.6]]} at={98.05} until={103.6} dur={1.8} stagger={0.25} size={0.42} scale={0.95} air />
              <Strikes {...c} kind="drone" from={[38.6, 49.1]} to={[[35.2, 48.9], [36.1, 49.7], [34.3, 48.3]]} at={98.4} until={103.6} dur={1.8} stagger={0.3} size={0.42} scale={0.95} air />
              <Strikes {...c} kind="drone" from={[33.9, 52.3]} to={[[30.9, 50.3], [31.7, 51.3], [KYIV[0] + 0.3, KYIV[1] + 0.2]]} at={99.0} until={103.6} dur={1.7} stagger={0.3} size={0.42} scale={0.95} air />
              <Strikes {...c} kind="drone" from={[37.2, 50.6]} to={[[32.9, 49.9], [33.8, 50.6], [35.4, 50.2]]} at={101.4} until={103.6} dur={1.6} stagger={0.25} size={0.42} scale={0.95} air />
            </>
          ) : null}

          {/* 13 · Zaporizhzhia hit */}
          {on(103.8, 109.6) ? (
            <>
              <FrontZone {...c} at={104.2} until={109.2} />
              <Strikes {...c} kind="drone" from={[36.7, 47.15]} to={[ZAP, [35.24, 47.78]]} at={105.2} until={109.1} dur={1.0} stagger={0.3} size={0.75} scale={1.1} />
              <HitRings {...c} pos={ZAP} at={106.3} until={109.1} />
            </>
          ) : null}

          {/* 14 · Moscow's claim: NATO is preparing war (white lines toward Moscow) */}
          {on(109.4, 118.9) ? (
            <>
              {flag('RU', 110.0, 118.5)}
              {NATO14.map(([iso, at]) => flag(iso, at, 118.5))}
              {[WARSAW, BERLIN, HELSINKI, VILNIUS].map((p, i) => (
                <AttackLine key={i} {...c} from={p} to={MOSCOW} at={112.94 + i * 0.15} until={118.3} dur={0.8} color="#ffffff" bend={0.08 + i * 0.03} arrow={i === 0} />
              ))}
              <HitRings {...c} pos={MOSCOW} at={113.8} until={118.3} pin={false} r={95} />
            </>
          ) : null}

          {/* 15 · Telegraph: Europe fears Putin could attack NATO within weeks */}
          {on(118.7, 127.6) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={119.3} until={127.2} />
              {NATO15.map((iso, i) => (
                <AllyFill key={iso} {...c} iso={iso} at={121.46 + i * 0.12} until={127.2} />
              ))}
              {[TALLINN, RIGA, VILNIUS, WARSAW].map((p, i) => (
                <AttackLine key={i} {...c} from={MOSCOW} to={p} at={124.4 + i * 0.15} until={127.1} dur={0.7} bend={0.1 + i * 0.03} />
              ))}
              <HitRings {...c} pos={VILNIUS} at={125.2} until={127.1} pin={false} r={110} />
            </>
          ) : null}

          {/* RECAP */}
          {on(127.2, 129.3) ? (
            <>
              <AdversaryFill {...c} iso="IR" at={127.3} until={129.0} />
              {TANKERS.map((k, i) => (
                <Unit key={i} {...c} kind="tanker" path={k.path} at={127.35} until={129.0} dur={1.6} scale={0.95} burnAt={127.9 + i * 0.1} />
              ))}
              <HitRings {...c} pos={[56.6, 25.55]} at={128.0} until={129.0} pin={false} r={120} />
            </>
          ) : null}
          {on(129.0, 130.7) ? (
            <>
              {flag('US', 129.15, 130.45)}
              <Lock {...c} pos={WASHINGTON} at={129.2} openAt={129.55} until={130.45} scale={1.2} />
            </>
          ) : null}
          {on(130.4, 132.6) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={130.55} until={132.2} />
              {['PL', 'LT', 'LV', 'EE', 'FI'].map((iso, i) => (
                <AllyFill key={iso} {...c} iso={iso} at={130.7 + i * 0.08} until={132.2} />
              ))}
              {[TALLINN, VILNIUS, WARSAW].map((p, i) => (
                <AttackLine key={i} {...c} from={MOSCOW} to={p} at={131.0 + i * 0.1} until={132.1} dur={0.5} bend={0.1 + i * 0.03} />
              ))}
            </>
          ) : null}
        </svg>

        {/* ---------- portraits (anchors below the focus so the boxes stay under the captions) ---------- */}
        {on(22.6, 30.6) ? <MapPortrait {...c} pos={[50.5, 31.0]} src={P('araghchi')} name="Abbas Araghchi" role="Iran's foreign minister" at={24.6} until={30.0} side="right" /> : null}
        {on(37.4, 53.8) ? <MapPortrait {...c} pos={[-86, 35.5]} size={0.9} src={P('trump')} name="Donald Trump" at={40.24} until={53.2} side="left" /> : null}
        {on(72.2, 82.2) ? (
          <>
            <MapPortrait {...c} pos={[136, 24]} size={0.85} src={P('trump')} name="Donald Trump" at={76.28} until={81.7} side="right" />
            <MapPortrait {...c} pos={[108, 27]} size={0.85} src={P('xi')} name="Xi Jinping" at={78.46} until={81.7} side="left" />
          </>
        ) : null}
        {on(82.0, 89.0) ? <MapPortrait {...c} pos={[125.0, 38.2]} src={P('kim')} name="Kim Jong Un" at={82.94} until={88.5} side="left" /> : null}
        {on(109.4, 118.9) ? <MapPortrait {...c} pos={[38, 50]} src={P('belousov')} name="Andrei Belousov" role="Russia's defence minister" at={111.3} until={118.3} side="right" /> : null}
        {on(118.7, 127.6) ? <MapPortrait {...c} pos={[36, 50.5]} src={P('putin')} name="Vladimir Putin" at={123.08} until={127.1} side="right" /> : null}
        <EdgePulse t={t} at={5.0} dur={1.6} strength={0.6} />
      </AbsoluteFill>

      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      <Overlays t={t} overlays={e.overlays ?? []} />
      <HookTrio t={t} from={0} until={HOOK_END} />
      <HookTrio t={t} from={ASK_AT} until={END + 0.5} />
      {t < ASK_AT - 0.1 ? <Captions t={t} words={e.words} /> : null}
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
      <SfxTrack />
    </AbsoluteFill>
  );
};
