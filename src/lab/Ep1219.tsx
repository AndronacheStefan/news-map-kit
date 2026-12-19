/**
 * 17 Dec 2026 · "This is what happened in the last 12 hours" · v3 skill, reference news style.
 * Hook (Trump, Putin, Xi) + 15 short newsreader items + recap + question. Simple map animations from WarKit only:
 * no charts, tables or number panels. Every time is the real audio clock of jay.mp3.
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
import transcript from '../episodes/ep1219.words.json';
import {Borders, Earth1217, MAP_FILTER} from './Look1217';
import {AdversaryFill, EdgePulse, FlagSticker, MapPortrait, TravelStreak, V2Defs} from '../v2/Treatments';
import {AttackLine, FrontZone, HitRings, KitDefs, Squad, Strikes, Submarine, TintPulse, Unit} from './WarKit';
import {Cash, Crate, HookTrio, Lock, Shelter, Trench, UnBadge} from './Anim1219';

const WASHINGTON: LonLat = [-77.04, 38.9];
const OTTAWA: LonLat = [-75.7, 45.42];
const RYAZAN: LonLat = [39.74, 54.63];
const BRYANSK: LonLat = [34.36, 53.24];
const KYIV: LonLat = [30.52, 50.45];
const KROP: LonLat = [32.26, 48.51];
const POKROVSK: LonLat = [37.18, 48.28];
const MIAMI: LonLat = [-80.34, 25.81];
const MOSCOW: LonLat = [37.62, 55.75];
const HAGUE: LonLat = [4.31, 52.08];
const WARSAW: LonLat = [21.01, 52.23];
const GITMO: LonLat = [-75.13, 19.95];
const JAZAN: LonLat = [42.56, 16.89];
const SAADA: LonLat = [43.9, 16.1];
const BAB: LonLat = [43.33, 12.6];
const UNBASE: LonLat = [35.95, 33.12];
const BEIJING: LonLat = [116.4, 39.9];
const TOKYO: LonLat = [139.7, 35.68];
const TAIPEI: LonLat = [121.56, 25.04];
const PYONGYANG: LonLat = [125.75, 39.03];

// ================================================================ camera
type Stop = {from: number; to: number; lon: number; lat: number; span: number; span2?: number};
const STOPS: Stop[] = [
  {from: 0, to: 2.0, lon: -30, lat: 40, span: 128},
  {from: 3.2, to: 11.45, lon: -88, lat: 41, span: 60, span2: 50},
  {from: 12.6, to: 19.8, lon: -92, lat: 58, span: 78, span2: 70},
  {from: 20.95, to: 29.8, lon: 37.4, lat: 52.7, span: 21, span2: 19},
  {from: 30.95, to: 39.3, lon: 32.9, lat: 50.7, span: 15.5, span2: 14.2},
  {from: 40.45, to: 46.55, lon: 36.9, lat: 48.15, span: 7.4, span2: 6.6},
  {from: 47.75, to: 54.15, lon: -26, lat: 64, span: 122, span2: 116},
  {from: 55.35, to: 64.5, lon: 19, lat: 55.5, span: 54, span2: 50},
  {from: 65.6, to: 71.6, lon: 21, lat: 54.6, span: 46, span2: 43},
  {from: 72.75, to: 81.45, lon: 19.6, lat: 52.2, span: 17, span2: 15.4},
  {from: 82.75, to: 89.8, lon: -77.3, lat: 22.6, span: 13.5, span2: 12.4},
  {from: 91.05, to: 98.65, lon: 45.4, lat: 21.4, span: 29, span2: 27},
  {from: 99.8, to: 106.3, lon: 43.7, lat: 13.1, span: 7.6, span2: 6.8},
  {from: 107.5, to: 115.4, lon: 35.95, lat: 33.1, span: 4.2, span2: 3.7},
  {from: 116.6, to: 124.55, lon: 126, lat: 31.8, span: 50, span2: 47},
  {from: 125.7, to: 134.45, lon: 128.2, lat: 39.2, span: 11.5, span2: 10.6},
  // recap: Washington / Russia / China
  {from: 135.5, to: 136.75, lon: -88, lat: 41, span: 62},
  {from: 137.55, to: 138.25, lon: 37.2, lat: 52.3, span: 22},
  {from: 139.0, to: 139.6, lon: 124, lat: 34, span: 56},
  // question on the turning globe
  {from: 140.7, to: 140.7, lon: 60, lat: 38, span: 128},
  {from: 143.44, to: 143.44, lon: 52, lat: 38, span: 128},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span2 ?? s.span}],
);

// ================================================================ SFX (Epidemic Sound, downloaded once for this video)
type Sfx = {at: number; f: string; db?: number; dur?: number; skip?: number};
const SFX: Sfx[] = [
  {at: 0, f: 'braam', db: 4, dur: 2.4, skip: 0.08}, // hook
  {at: 2.75 - 1.3, f: 'whoosh', db: 1, dur: 2.1}, // hook -> news
  {at: 33.85, f: 'boom', db: -3, dur: 2.8}, // ballistic missile hits Kyiv
  {at: 139.75, f: 'braam', db: 2, dur: 2.6, skip: 0.08}, // the question
];
const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1219/${s.f}.mp3`)}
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
const KEYS = ['cyberattack', 'ai-powered', 'hackers', 'cash', '72', 'threats', '408', 'drones', 'refinery', 'ballistic', 'missiles', 'nine', 'dead', 'clashes', 'pokrovsk', 'not', 'good', 'step', 'down', 'election', 'legoland', 'sabotage', 'secret', 'warned', 'military', 'billion', 'shelters', '4%', 'troops', 'guantanamo', 'houthi', 'hit', 'intercepted', 'trenches', 'un', 'four', 'mistake', 'crossing', 'line', 'taiwan', 'nuclear-powered', 'submarine', 'warning'];
const dark = 'dark' as const;
const C = {
  doj: {outlet: 'Forbes', date: '16 DEC 2026', variant: dark, text: 'Justice Department Hit In Massive AI-Powered Cyberattack Wave'},
  canada: {outlet: 'Yahoo News Canada', date: 'DEC 2026', variant: dark, text: 'Stock up on supplies and keep cash on hand due to cyber threats, the government warns'},
  ryazan: {outlet: 'Meduza', date: '17 DEC 2026', variant: dark, text: 'Russia reports more than 400 Ukrainian drones overnight. In the Ryazan region, several apartments were damaged.'},
  kyiv: {outlet: 'The Defense Post', date: '16 DEC 2026', variant: dark, text: 'Ukraine Says Kyiv Death Toll Hits Seven After Russian Ballistic Strike'},
  front: {outlet: 'Ukrinform', date: '17 DEC 2026', variant: dark, text: 'War update: 105 clashes reported on front line over past day, fiercest fighting in Pokrovsk sector'},
  trump: {outlet: 'New York Post', date: '15 DEC 2026', variant: dark, text: 'Trump slams Zelensky as ‘not a good president,’ urges him to step down or hold election'},
  lego: {outlet: 'The Telegraph', date: '15 DEC 2026', variant: dark, text: 'Operation Legoland: Secret spy force set up to attack Russia'},
  warn: {outlet: 'EUalive', date: 'DEC 2026', variant: dark, text: 'Russia warns Netherlands after report of ‘Legoland’ secret European sabotage network targeting Moscow'},
  poland: {outlet: 'Reuters', date: '16 DEC 2026', variant: dark, text: 'Poland plans bomb shelter construction drive amid fears of Russian attack'},
  gitmo: {outlet: 'NBC News', date: '15 DEC 2026', variant: dark, text: 'U.S. military plans to send troops to Guantanamo Bay as pressure increases on Cuba'},
  jazan: {outlet: 'The National', date: '17 DEC 2026', variant: dark, text: 'Houthi attack disrupts power supplies in Saudi Arabia’s Jazan region'},
  bab: {outlet: 'Al Jazeera', date: '16 DEC 2026', variant: dark, text: 'Satellite images show Houthis digging ‘trenches’ around Bab al-Mandeb'},
  un: {outlet: 'Gulf News', date: '16 DEC 2026', variant: dark, text: 'Israel military says toll from firing on Syria UN post rises to four'},
  japan: {outlet: 'South China Morning Post', date: '17 DEC 2026', variant: dark, text: 'Japan warned to ‘stop crossing the line’ after it signs Taiwan economic pact'},
  nk: {outlet: 'Taipei Times · AP', date: '17 DEC 2026', variant: dark, text: 'N Korea launches ballistic missile into Yellow Sea'},
};

const END = 143.44;
export const EP1219_SECONDS = END;
const HOOK_END = 2.6;
const ASK_AT = 139.75;

const allWords = wordsFromTranscript(transcript as any, KEYS);
const captionWords = allWords.filter((w) => w.start >= HOOK_END && w.start < ASK_AT - 0.05);

const v = (src: string, label: string, tag: string, from: number, to: number) => ({kind: 'video' as const, src: `media/clips/${src}.mp4`, label, tag, from, to, muted: true});

export const ep1219: Episode = {
  title: 'DeSanta News · 17 Dec 2026 · The last 12 hours',
  date: '17 DEC 2026',
  duration: END,
  audio: 'voice/ep1219/jay.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.3,
  openerPins: [],
  outroStart: 999,
  words: captionWords,
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: HOOK_END, line1: 'THE LAST', block: '12 HOURS', sub: 'THIS IS WHAT HAPPENED'},
    {type: 'hookTitle', at: ASK_AT, until: END, line1: 'WHICH ONE', block: 'STARTS WAR?', sub: 'TELL ME IN THE COMMENTS'},
  ],
  markers: [],
  stories: [
    {id: 'doj', start: 2.75, end: 11.6, headline: {...C.doj, highlight: {start: 4.5, end: 7.2}}, media: [
      v('e9doj', 'US Justice Department, Washington', 'CNN · FILE', 2.75, 8.0),
      v('fbihq', 'FBI headquarters, Washington', 'AP · FILE', 8.0, 11.6),
    ]},
    {id: 'canada', start: 12.15, end: 19.95, headline: {...C.canada, highlight: {start: 14.0, end: 19.4}}, media: [
      v('e9carney', 'Canadian Prime Minister Mark Carney', 'CTV NEWS · REPORT', 12.15, 19.95),
    ]},
    {id: 'ryazan', start: 20.5, end: 29.95, headline: {...C.ryazan, highlight: {start: 22.0, end: 28.6}}, media: [
      v('e9ryA', 'Dashcam video, Ryazan region, 17 December', 'TVP WORLD · REPORT', 20.5, 25.4),
      v('e9ry', 'Apartment block on fire, Ryazan', 'TVP WORLD · REPORT', 25.4, 29.95),
    ]},
    {id: 'kyiv', start: 30.5, end: 39.45, headline: {...C.kyiv, highlight: {start: 32.2, end: 38.0}}, media: [
      v('e9kr', 'After the strike, Kropyvnytskyi', 'SUSPILNE · REPORT', 30.5, 39.45),
    ]},
    {id: 'front', start: 40.0, end: 46.7, headline: {...C.front, highlight: {start: 41.6, end: 46.2}}, media: [
      v('e9po', 'Near Pokrovsk', 'CURRENT TIME · FILE', 40.0, 46.7),
    ]},
    {id: 'trump', start: 47.3, end: 54.3, headline: {...C.trump, highlight: {start: 49.2, end: 53.9}}, media: [
      v('e9tr', 'Donald Trump at the G20 in Miami', 'MONEYCONTROL · REPORT', 47.3, 54.3),
    ]},
    {id: 'lego', start: 54.9, end: 64.65, headline: {...C.lego, highlight: {start: 57.2, end: 63.4}}, media: [
      v('e9hagA', 'Dutch parliament, The Hague', 'FILE', 54.9, 59.4),
      v('e9mosA', 'Moscow', 'FILE', 59.4, 64.65),
    ]},
    {id: 'warn', start: 65.2, end: 71.75, headline: {...C.warn, highlight: {start: 65.9, end: 70.6}}, media: [
      v('e9mosB', 'The Kremlin and Red Square, Moscow', 'FILE', 65.2, 68.6),
      v('e9hagB', 'Dutch parliament, The Hague', 'FILE', 68.6, 71.75),
    ]},
    {id: 'poland', start: 72.3, end: 81.6, headline: {...C.poland, highlight: {start: 74.0, end: 78.2}}, media: [
      v('e9pl', 'Underground car park, Poland', 'TVP WORLD · FILE', 72.3, 81.6),
    ]},
    {id: 'gitmo', start: 82.3, end: 89.95, headline: {...C.gitmo, highlight: {start: 83.6, end: 89.4}}, media: [
      v('e9gtA', 'Guantanamo Bay base', 'CBS MIAMI · REPORT', 82.3, 86.6),
      v('e9gtB', 'US troops in training', 'ABC NEWS · FILE', 86.6, 89.95),
    ]},
    {id: 'jazan', start: 90.6, end: 98.8, headline: {...C.jazan, highlight: {start: 92.0, end: 95.0}}, media: [
      v('e9houM', 'Houthi missile at a parade, Sanaa, 2023', 'CCTV+ · FILE', 90.6, 95.0),
      v('e9pat', 'Patriot air defence launchers', 'FILE', 95.0, 98.8),
    ]},
    {id: 'bab', start: 99.35, end: 106.45, headline: {...C.bab, highlight: {start: 100.4, end: 103.8}}, media: [
      v('e9hv', 'Houthi forces at a parade, Sanaa, 2023', 'CCTV+ · FILE', 99.35, 106.45),
    ]},
    {id: 'un', start: 107.05, end: 115.55, headline: {...C.un, highlight: {start: 108.8, end: 113.2}}, media: [
      v('e9unA', 'Ambulances in Haifa, Israel', 'TVP WORLD · REPORT', 107.05, 111.2),
      v('e9unB', 'Wounded arrive at hospital, Haifa', 'TVP WORLD · REPORT', 111.2, 115.55),
    ]},
    {id: 'japan', start: 116.15, end: 124.7, headline: {...C.japan, highlight: {start: 118.2, end: 124.2}}, media: [
      v('e9ch', 'Chinese foreign ministry, Beijing', 'DRM NEWS · REPORT', 116.15, 121.7),
      v('e9tw', 'Japan and Taiwan sign the pact, Tokyo', 'TAIWANPLUS · REPORT', 121.7, 124.7),
    ]},
    {id: 'nk', start: 125.25, end: 134.6, headline: {...C.nk, highlight: {start: 126.2, end: 129.0}}, media: [
      v('e9nkA', 'North Korean missile launch', 'ARIRANG · FILE', 125.25, 130.6),
      v('e9nkB', 'North Korea’s nuclear-powered submarine', 'EURONEWS · FILE', 130.6, 134.6),
    ]},
  ],
};

// ================================================================ composition
const kicks = [
  {at: 0.25, amp: 5},
  {at: 33.85, amp: 4},
  {at: 93.0, amp: 2.5},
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
const LEGO: [string, number][] = [['GB', 60.3], ['NL', 60.5], ['DE', 60.7], ['NO', 60.9], ['BE', 61.1], ['DK', 61.3]];
const CAPITALS: LonLat[] = [[-0.12, 51.5], [4.9, 52.37], [13.4, 52.52], [10.75, 59.91], [4.35, 50.85], [12.57, 55.68]];

export const Ep1219: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1219;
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

          {/* HOOK + 1 · US Justice Department hacked: the flag stays, red pulse, the lock over Washington breaks */}
          {on(-1, 12) ? (
            <>
              {flag('US', 0.05, 11.75)}
              <TintPulse {...c} iso="US" at={4.6} until={9.6} />
              <HitRings {...c} pos={WASHINGTON} at={4.58} until={11.6} pin={false} />
              <Lock {...c} pos={WASHINGTON} at={3.5} openAt={6.44} until={11.6} scale={1.15} />
            </>
          ) : null}

          {/* 2 · Canada: cash and supplies at home */}
          {on(11.4, 20.3) ? (
            <>
              {flag('CA', 11.9, 20.0)}
              <Cash {...c} pos={[-108, 56]} at={15.35} until={19.9} scale={1.3} />
              <Crate {...c} pos={[-80, 52]} at={16.5} until={19.9} scale={1.3} />
            </>
          ) : null}

          <TravelStreak {...c} from={OTTAWA} to={RYAZAN} at={19.85} dur={1.0} />
          {/* 3 · drones over Russia, the refinery in Ryazan (Ukraine says) */}
          {on(20.1, 30.6) ? (
            <>
              {flag('RU', 20.4, 30.2)}
              {flag('UA', 20.7, 30.2)}
              <Strikes {...c} kind="drone" from={[34.6, 50.9]} to={[[36.2, 53.2], [34.9, 53.7]]} at={21.9} until={26.4} dur={1.9} stagger={0.35} size={0.42} scale={1.0} air />
              <Strikes {...c} kind="drone" from={[36.4, 50.3]} to={[[38.4, 52.4], [37.6, 53.5]]} at={22.1} until={26.5} dur={1.9} stagger={0.4} size={0.42} scale={1.0} air />
              <Strikes {...c} kind="drone" from={[38.2, 49.8]} to={[[40.6, 52.0], [39.9, 53.0]]} at={22.35} until={26.6} dur={1.8} stagger={0.45} size={0.42} scale={1.0} air />
              <Strikes {...c} kind="drone" from={[36.6, 50.4]} to={[RYAZAN]} at={26.1} until={30.0} dur={1.4} size={0.95} scale={1.25} />
              <HitRings {...c} pos={RYAZAN} at={27.7} until={29.95} pin={false} />
            </>
          ) : null}

          {/* 4 · Russia strikes Kyiv and Kropyvnytskyi */}
          {on(29.7, 40.4) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={30.3} until={46.7} />
              {flag('UA', 30.25, 46.7)}
              <FrontZone {...c} at={31.3} until={46.7} />
              <Strikes {...c} from={BRYANSK} to={[KYIV, [30.9, 50.2]]} at={32.6} until={39.5} dur={1.25} size={0.85} scale={1.15} />
              <Strikes {...c} from={[35.6, 52.4]} to={[KROP]} at={33.3} until={39.5} dur={1.35} size={0.8} scale={1.1} />
              <Strikes {...c} kind="drone" from={[35.9, 51.9]} to={[[32.0, 50.0], [33.2, 49.5], [31.6, 49.2], [34.0, 49.9]]} at={34.4} until={39.4} dur={1.7} stagger={0.25} size={0.38} scale={1.0} air />
              <HitRings {...c} pos={KYIV} at={36.6} until={39.5} />
              <HitRings {...c} pos={KROP} at={38.6} until={39.5} />
            </>
          ) : null}

          {/* 5 · the front around Pokrovsk */}
          {on(40.39, 47.2) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={30.3} until={46.7} />
              {flag('UA', 30.25, 46.7)}
              <FrontZone {...c} at={31.3} until={46.7} />
            </>
          ) : null}
          {on(39.8, 47.2) ? (
            <>
              <Unit {...c} kind="tank" path={[[39.3, 48.75], [38.4, 48.55], [37.65, 48.4]]} at={40.6} until={46.7} dur={4.2} scale={1.35} />
              <Unit {...c} kind="tank" path={[[39.5, 48.2], [38.5, 48.0], [37.5, 47.95]]} at={40.9} until={46.7} dur={4.2} scale={1.35} />
              <Squad {...c} path={[[34.7, 48.3], [36.2, 48.35]]} at={40.8} until={46.7} dur={4} count={6} scale={1.5} />
              <HitRings {...c} pos={POKROVSK} at={44.9} until={46.7} />
            </>
          ) : null}

          <TravelStreak {...c} from={POKROVSK} to={MIAMI} at={46.6} dur={1.1} />
          {/* 6 · Trump on Zelensky */}
          {on(46.8, 54.9) ? (
            <>
              {flag('US', 47.4, 54.5)}
              {flag('UA', 49.0, 54.5)}
              <AttackLine {...c} from={MIAMI} to={KYIV} at={49.7} until={54.3} dur={1.0} color="#ffffff" bend={0.12} />
            </>
          ) : null}

          {/* 7 · Operation Legoland */}
          {on(54.2, 65.2) ? (
            <>
              {flag('RU', 55.0, 64.9)}
              {LEGO.map(([iso, at]) => flag(iso, at, 64.9))}
              {CAPITALS.map((p, i) => (
                <AttackLine key={i} {...c} from={p} to={MOSCOW} at={62.1 + i * 0.12} until={64.7} dur={0.8} color="#ffffff" bend={0.06 + i * 0.03} arrow={i === 2} />
              ))}
              <HitRings {...c} pos={MOSCOW} at={63.1} until={64.7} pin={false} r={95} />
            </>
          ) : null}

          {/* 8 · Moscow warns the Netherlands (a threat: line and rings, nothing explodes) */}
          {on(64.7, 72.3) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={65.1} until={71.8} />
              {flag('NL', 65.0, 71.8)}
              <AttackLine {...c} from={MOSCOW} to={HAGUE} at={65.95} until={71.7} dur={0.8} bend={0.16} />
              <HitRings {...c} pos={HAGUE} at={66.75} until={71.7} />
            </>
          ) : null}

          {/* 9 · Poland builds shelters */}
          {on(71.5, 82.2) ? (
            <>
              {flag('RU', 72.6, 81.8)}
              {flag('PL', 72.4, 81.8)}
              <Shelter {...c} pos={WARSAW} at={77.2} until={81.7} scale={1.05} />
              <Shelter {...c} pos={[18.65, 53.9]} at={77.4} until={81.7} scale={0.85} />
              <Shelter {...c} pos={[16.6, 52.3]} at={77.6} until={81.7} scale={0.85} />
              <Shelter {...c} pos={[17.8, 50.7]} at={77.8} until={81.7} scale={0.85} />
              <Shelter {...c} pos={[21.8, 50.4]} at={78.0} until={81.7} scale={0.85} />
            </>
          ) : null}

          <TravelStreak {...c} from={WARSAW} to={GITMO} at={81.6} dur={1.1} />
          {/* 10 · US troops to Guantanamo (a plan: white line) */}
          {on(81.9, 90.6) ? (
            <>
              {flag('CU', 82.3, 90.0)}
              {flag('US', 82.4, 90.0)}
              <AttackLine {...c} from={[-81.2, 26.2]} to={GITMO} at={84.6} until={89.9} dur={1.0} color="#ffffff" />
              <Unit {...c} kind="jet" path={[[-81.2, 26.2], [-77.5, 23.9], [-75.4, 20.7]]} at={84.9} until={89.9} dur={3.0} scale={1.25} />
              <Squad {...c} path={[[-77.3, 20.75], [-76.0, 20.35]]} at={86.5} until={89.9} dur={1.9} count={4} scale={1.25} />
            </>
          ) : null}

          <TravelStreak {...c} from={GITMO} to={JAZAN} at={89.9} dur={1.1} />
          {/* 11 · Jazan hit, two missiles intercepted in the air */}
          {on(90.2, 99.3) ? (
            <>
              {flag('SA', 90.6, 98.9)}
              <AdversaryFill {...c} iso="YE" at={90.8} until={98.9} />
              <Strikes {...c} from={SAADA} to={[JAZAN]} at={91.9} until={98.8} dur={1.1} size={0.9} scale={1.05} arc={0.9} />
              <HitRings {...c} pos={JAZAN} at={93.15} until={98.8} />
              <Strikes {...c} from={[44.4, 15.6]} to={[[47.9, 22.6], [48.9, 21.6]]} at={94.9} until={98.8} dur={1.45} stagger={0.35} size={0.62} scale={1.0} arc={0.3} air />
              <Strikes {...c} from={[49.9, 25.9]} to={[[47.9, 22.6], [48.9, 21.6]]} at={95.45} until={98.8} dur={0.9} stagger={0.35} size={0} scale={0.75} arc={0.15} air />
            </>
          ) : null}

          {/* 12 · trenches around Bab al-Mandeb */}
          {on(98.7, 107.0) ? (
            <>
              <AdversaryFill {...c} iso="YE" at={98.75} until={106.5} />
              <Trench {...c} from={[43.52, 12.82]} to={[43.48, 13.75]} at={101.8} until={106.5} />
              <Trench {...c} from={[43.7, 12.85]} to={[44.75, 12.95]} at={102.0} until={106.5} />
              <Squad {...c} path={[[45.3, 13.75], [44.35, 13.5]]} at={101.3} until={106.5} dur={2.6} count={6} scale={1.35} />
              <HitRings {...c} pos={BAB} at={102.85} until={106.5} pin={false} />
              <Unit {...c} kind="tanker" path={[[42.5, 14.5], [42.95, 13.5], [43.3, 12.65], [44.0, 12.2], [45.2, 12.1]]} at={103.4} until={106.5} dur={4.6} scale={0.95} />
            </>
          ) : null}

          {/* 13 · the UN base in southern Syria */}
          {on(106.5, 116.1) ? (
            <>
              {flag('SY', 107.0, 115.7)}
              <AdversaryFill {...c} iso="IL" at={108.5} until={115.7} />
              <Strikes {...c} from={[35.35, 32.85]} to={[UNBASE, [36.05, 33.02]]} at={108.95} until={115.6} dur={0.85} stagger={0.35} size={0.75} scale={0.7} arc={0.7} />
              <HitRings {...c} pos={UNBASE} at={110.0} until={115.6} pin={false} />
              <UnBadge {...c} pos={UNBASE} at={108.3} until={115.6} dy={-16} />
            </>
          ) : null}

          <TravelStreak {...c} from={UNBASE} to={BEIJING} at={115.5} dur={1.1} />
          {/* 14 · China warns Japan over the Taiwan pact */}
          {on(115.9, 125.2) ? (
            <>
              <AdversaryFill {...c} iso="CN" at={116.6} until={124.8} />
              {flag('JP', 117.9, 124.8)}
              {flag('TW', 117.9, 124.8)}
              <AttackLine {...c} from={BEIJING} to={TOKYO} at={119.0} until={124.7} dur={0.8} bend={0.22} />
              <HitRings {...c} pos={TOKYO} at={119.8} until={122.6} pin={false} r={95} />
              <AttackLine {...c} from={TOKYO} to={TAIPEI} at={122.6} until={124.7} dur={0.9} color="#ffffff" bend={0.2} />
            </>
          ) : null}

          {/* 15 · North Korea: missiles into the sea, Kim's submarine */}
          {on(124.6, 135.2) ? (
            <>
              <AdversaryFill {...c} iso="KP" at={125.4} until={134.7} />
              {flag('KR', 129.2, 134.7)}
              <Strikes {...c} from={[125.4, 39.9]} to={[[123.6, 38.7], [123.9, 37.9]]} at={126.9} until={134.6} dur={1.5} stagger={0.4} size={0.9} scale={1.1} arc={0.9} splash />
              <Submarine {...c} path={[[129.6, 39.4], [131.6, 38.9]]} at={131.3} until={134.7} dur={3.4} scale={1.25} />
            </>
          ) : null}

          {/* RECAP */}
          {on(134.9, 137.6) ? (
            <>
              {flag('US', 135.1, 137.0)}
              <TintPulse {...c} iso="US" at={135.2} until={137.0} />
              <Lock {...c} pos={WASHINGTON} at={135.2} openAt={135.85} until={137.0} scale={1.15} />
            </>
          ) : null}
          {on(136.9, 139.0) ? (
            <>
              {flag('RU', 137.1, 138.6)}
              {flag('UA', 137.1, 138.6)}
              <Strikes {...c} kind="drone" from={[36.6, 50.4]} to={[RYAZAN, [37.0, 53.6], [41.0, 53.2]]} at={137.0} until={138.6} dur={0.85} stagger={0.12} size={0.6} scale={1.1} />
            </>
          ) : null}
          {on(138.4, 140.6) ? (
            <>
              <AdversaryFill {...c} iso="CN" at={138.55} until={140.2} />
              {flag('JP', 138.6, 140.2)}
              <AttackLine {...c} from={BEIJING} to={TOKYO} at={138.85} until={140.2} dur={0.5} bend={0.22} />
            </>
          ) : null}
        </svg>

        {/* ---------- portraits ---------- */}
        {on(46.8, 54.9) ? (
          <>
            <MapPortrait {...c} pos={MIAMI} size={0.85} src={P('trump')} name="Donald Trump" at={49.14} until={54.3} side="left" />
            <MapPortrait {...c} pos={KYIV} size={0.85} src={P('zelensky')} name="Volodymyr Zelensky" at={49.6} until={54.3} side="right" />
          </>
        ) : null}
        {on(115.9, 125.2) ? <MapPortrait {...c} pos={[106, 28.5]} src={P('xi')} name="Xi Jinping" at={117.04} until={124.6} side="left" /> : null}
        {on(124.6, 135.2) ? <MapPortrait {...c} pos={PYONGYANG} src={P('kim')} name="Kim Jong Un" at={130.8} until={134.6} side="left" /> : null}
        <EdgePulse t={t} at={6.44} dur={1.6} strength={0.6} />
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
