/**
 * 19 Dec 2026 · "This is what happened in the last 24 hours" · v3 skill (built like Ep1219/Ep1220).
 * Hook + 13 newsreader items + recap + question. Animations follow the spoken phrase (Anim1221 + WarKit + Anim1219).
 * Every time is the real audio clock of jay.mp3 (pauses cut to 0.4 s).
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
import transcript from '../episodes/ep1221.words.json';
import {Borders, Earth1217, MAP_FILTER} from './Look1217';
import {AdversaryFill, DashedLink, EdgePulse, FlagSticker, MapPortrait, Pin, RoundFlag, TravelStreak, V2Defs} from '../v2/Treatments';
import {AllyFill} from './Hook1216';
import {AttackLine, HitRings, KitDefs, Squad, Strikes, Submarine, Unit} from './WarKit';
import {Cash, HookTrio, Lock, UnBadge} from './Anim1219';
import {BlackoutFlag, Calendar, HackedFlag, IconBadges, LaunchButton, RangeCircle, Scatter, StateFill} from './Anim1221';

const MINSK: LonLat = [27.56, 53.9];
const MOSCOW: LonLat = [37.62, 55.75];
const KYIV: LonLat = [30.52, 50.45];
const WARSAW: LonLat = [21.01, 52.23];
const PLOCK: LonLat = [19.7, 52.55];
const TOKYO: LonLat = [139.69, 35.69];
const MK_BASE: LonLat = [28.44, 44.36];
const BUCHAREST: LonLat = [26.1, 44.43];
const WASHINGTON: LonLat = [-77.04, 38.9];
const UN_POST: LonLat = [35.86, 33.1];
const DAMASCUS: LonLat = [36.29, 33.51];
const LUZON: LonLat = [121.0, 16.0];
const OSOGBO: LonLat = [4.56, 7.77];
const LAGOS: LonLat = [3.38, 6.52];
const KHARTOUM: LonLat = [32.56, 15.5];
const NYALA: LonLat = [24.88, 12.05];
const ETHIOPIA: LonLat = [37.4, 11.8];

// ================================================================ camera
type Stop = {from: number; to: number; lon: number; lat: number; span: number; span2?: number};
const STOPS: Stop[] = [
  {from: 0, to: 2.0, lon: 30, lat: 40, span: 128},
  {from: 3.15, to: 7.3, lon: 27.5, lat: 53.5, span: 13, span2: 12},
  {from: 8.1, to: 11.2, lon: 22, lat: 50, span: 100, span2: 94},
  {from: 11.9, to: 17.6, lon: 28, lat: 53.2, span: 15, span2: 13.5},
  {from: 18.6, to: 29.4, lon: 45, lat: 55, span: 46, span2: 42},
  {from: 30.45, to: 43.8, lon: 20, lat: 53, span: 18, span2: 16},
  {from: 44.8, to: 58.2, lon: 132, lat: 36, span: 30, span2: 27},
  {from: 59.2, to: 68.9, lon: 26.5, lat: 44.6, span: 15, span2: 13.5},
  {from: 69.9, to: 85.9, lon: -79, lat: 38.2, span: 24, span2: 21},
  {from: 86.6, to: 90.0, lon: -84, lat: 37.5, span: 32, span2: 30},
  {from: 91.05, to: 99.4, lon: 30, lat: 53, span: 22, span2: 20},
  {from: 100.0, to: 105.1, lon: 30, lat: 51.5, span: 18, span2: 16.5},
  {from: 106.15, to: 114.6, lon: 35.9, lat: 32.6, span: 7.5, span2: 6.8},
  {from: 115.6, to: 123.9, lon: 121.5, lat: 16.8, span: 20, span2: 18},
  {from: 124.9, to: 132.4, lon: 8, lat: 9, span: 16, span2: 14.5},
  {from: 133.45, to: 145.4, lon: 31, lat: 13, span: 24, span2: 22},
  {from: 146.4, to: 154.4, lon: 29, lat: 51, span: 18, span2: 16},
  // recap: Belarus / Russia / Poland
  {from: 155.2, to: 156.95, lon: 27.5, lat: 53.5, span: 13},
  {from: 157.3, to: 159.4, lon: 45, lat: 55, span: 46},
  {from: 159.75, to: 161.9, lon: 20, lat: 53, span: 18},
  // question on the turning globe
  {from: 162.6, to: 162.6, lon: 30, lat: 40, span: 128},
  {from: 166.6, to: 166.6, lon: 22, lat: 40, span: 128},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span2 ?? s.span}],
);

// ================================================================ SFX (Epidemic Sound, downloaded once for this video)
type Sfx = {at: number; f: string; db?: number; dur?: number; skip?: number};
const SFX: Sfx[] = [
  {at: 0, f: 'braam', db: 4, dur: 2.4, skip: 0.05}, // hook
  {at: 1.45, f: 'whoosh', db: 1, dur: 2.0}, // hook -> news
  {at: 6.62, f: 'button', db: -2, dur: 1.6}, // "press the launch button"
  {at: 162.3, f: 'braam', db: 2, dur: 3.0, skip: 0.05}, // the question
];
const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1221/${s.f}.mp3`)}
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
const KEYS = ['launch', 'button', 'oreshnik', 'nato', 'nuclear', '700', 'pollster', 'strike', '2022', 'cyber', 'orlen', '30', 'russia', 'record', '$410', 'submarines', 'sabotage', 'airbase', 'offline', 'hackers', 'ai', 'justice', 'guard', 'union', 'shield', '500', 'invasion', 'shell', 'un', 'dead', 'chinese', 'warships', 'pacific', 'collapsed', 'twice', 'dark', 'drones', 'ethiopia', '160', 'spread', 'deadly', 'swap', 'envoys'];
const dark = 'dark' as const;
const C = {
  luka: {outlet: 'Fox News', date: '17 DEC 2026', variant: dark, text: 'Lukashenko says he’ll press launch button on Russia’s Oreshnik missile'},
  poll: {outlet: 'Meduza', date: '16 DEC 2026', variant: dark, text: 'Russia’s state pollster VTsIOM has started asking Russians how they feel about a possible nuclear strike on Ukraine, The Moscow Times reports'},
  orlen: {outlet: 'Notes from Poland', date: '18 DEC 2026', variant: dark, text: 'Polish state energy firms Orlen and Tauron hit by cyberattacks'},
  japan: {outlet: 'The Defense Post', date: '18 DEC 2026', variant: dark, text: 'Japan Adopts New Defense Strategy With $411B Five-Year Spending Plan'},
  romania: {outlet: 'Al Jazeera', date: '18 DEC 2026', variant: dark, text: 'Romania says it foiled multiple Russian-linked sabotage attempts'},
  state: {outlet: 'Reuters · US News', date: '17 DEC 2026', variant: dark, text: 'Exclusive-US State Department Takes Some Systems Offline Following ‘Potential Security Incident,’ Internal Memo Shows'},
  doj: {outlet: 'Tech Startups', date: '16 DEC 2026', variant: dark, text: 'DOJ Hacked: AI-Powered Hackers Hit U.S. Justice Department, Exploiting Critical Microsoft Vulnerability: Report'},
  union: {outlet: 'Censor.net', date: '17 DEC 2026', variant: dark, text: 'Russia and Belarus plan Union Shield military drills in 2027'},
  un: {outlet: 'Al Jazeera', date: '17 DEC 2026', variant: dark, text: 'Strike on UN peacekeepers: Why are Israeli troops in Syria?'},
  ph: {outlet: 'The Defense Post', date: '17 DEC 2026', variant: dark, text: 'Manila Says Chinese Forces Now Operate on Its Pacific Side'},
  ng: {outlet: 'Al Jazeera', date: '17 DEC 2026', variant: dark, text: 'Nigeria suffers nationwide blackout after grid collapses twice in 24 hours'},
  sd: {outlet: 'The Defense Post', date: '15 DEC 2026', variant: dark, text: 'Sudan Says RSF Drones Launched From Ethiopia Struck Khartoum'},
  ua: {outlet: 'Al Jazeera', date: '16 DEC 2026', variant: dark, text: 'Russia hits Ukraine with deadly attacks as biggest prisoner swap under way'},
};

const END = 166.6;
export const EP1221_SECONDS = END;
const HOOK_END = 2.6;
const ASK_AT = 162.3;

const allWords = wordsFromTranscript(transcript as any, KEYS);
const captionWords = allWords.filter((w) => w.start >= HOOK_END && w.start < ASK_AT - 0.05);

const v = (src: string, label: string, tag: string, from: number, to: number) => ({kind: 'video' as const, src: `media/clips/${src}.mp4`, label, tag, from, to, muted: true});

export const ep1221: Episode = {
  title: 'DeSanta News · 19 Dec 2026 · The last 24 hours',
  date: '19 DEC 2026',
  duration: END,
  audio: 'voice/ep1221/jay.mp3',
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
    {id: 'luka', start: 2.75, end: 17.7, headline: {...C.luka, highlight: {start: 5.8, end: 8.6}}, media: [
      v('g1a', 'Alexander Lukashenko, Minsk', 'BAKU TV · RUPTLY', 2.75, 10.2),
      v('g1b', 'Alexander Lukashenko, Minsk', 'BAKU TV · RUPTLY', 10.2, 17.7),
    ]},
    {id: 'poll', start: 18.2, end: 29.55, headline: {...C.poll, highlight: {start: 19.6, end: 24.8}}, media: [
      v('g2a', 'Moscow, near the Kremlin', 'FOCUS ONLINE · REPORT', 18.2, 24.0),
      v('g2b', 'Survey sheet', 'FOCUS ONLINE · FILE', 24.0, 29.55),
    ]},
    {id: 'orlen', start: 30.05, end: 43.9, headline: {...C.orlen, highlight: {start: 30.9, end: 33.6}}, media: [
      v('g3a', 'Orlen petrol station', 'FILE', 30.05, 35.0),
      v('g3b', 'Orlen refinery, Płock', 'FILE', 35.0, 39.6),
      v('g3c', 'Vilnius, Lithuania', 'FILE', 39.6, 43.9),
    ]},
    {id: 'japan', start: 44.4, end: 58.3, headline: {...C.japan, highlight: {start: 46.5, end: 49.8}}, media: [
      v('g4a', 'PM Sanae Takaichi, Tokyo', 'APT · REPORT', 44.4, 51.6),
      v('g4b', 'Takaichi cabinet, Tokyo', 'APT · REPORT', 51.6, 58.3),
    ]},
    {id: 'romania', start: 58.8, end: 69.0, headline: {...C.romania, highlight: {start: 60.4, end: 62.0}}, media: [
      v('g5a', 'Mihail Kogălniceanu Air Base', 'TIMES NOW · REPORT', 58.8, 64.0),
      v('g5b', 'Fire near a defence plant, Romania', 'TIMES NOW · REPORT', 64.0, 69.0),
    ]},
    {id: 'state', start: 69.5, end: 78.45, headline: {...C.state, highlight: {start: 71.0, end: 75.4}}, media: [
      v('g6a', 'US State Department, Washington', 'FILE', 69.5, 78.45),
    ]},
    {id: 'doj', start: 78.95, end: 90.15, headline: {...C.doj, highlight: {start: 79.0, end: 82.6}}, media: [
      v('g6d', 'US Justice Department, Washington', 'FILE', 78.95, 84.4),
      v('g6c', 'Maryland Gov. Wes Moore, state of emergency', 'AP · REPORT', 84.4, 90.15),
    ]},
    {id: 'union', start: 90.65, end: 105.25, headline: {...C.union, highlight: {start: 92.0, end: 95.7}}, media: [
      v('g7a', 'Vladimir Putin, Defence Ministry board', 'APT · REPORT', 90.65, 98.3),
      v('g7b', 'Defence Ministry board, Moscow', 'APT · REPORT', 98.3, 105.25),
    ]},
    {id: 'un', start: 105.75, end: 114.7, headline: {...C.un, highlight: {start: 106.3, end: 108.7}}, media: [
      v('g8a', 'UN post, southern Syria', 'FRANCE 24 · REPORT', 105.75, 110.5),
      v('g8b', 'Southern Syria', 'FRANCE 24 · REPORT', 110.5, 114.7),
    ]},
    {id: 'ph', start: 115.2, end: 124.0, headline: {...C.ph, highlight: {start: 117.0, end: 122.0}}, media: [
      v('g9a', 'Philippine Navy spokesman', 'ABS-CBN · REPORT', 115.2, 119.2),
      v('g9b', 'Chinese vessels, West Philippine Sea', 'ABS-CBN · REPORT', 119.2, 124.0),
    ]},
    {id: 'ng', start: 124.5, end: 132.55, headline: {...C.ng, highlight: {start: 126.0, end: 128.3}}, media: [
      v('g10a', 'Lagos in the dark', 'WION · REPORT', 124.5, 128.6),
      v('g10b', 'Lagos in the dark', 'WION · REPORT', 128.6, 132.55),
    ]},
    {id: 'sd', start: 133.05, end: 145.5, headline: {...C.sd, highlight: {start: 133.9, end: 136.2}}, media: [
      v('g11a', 'After a drone attack, Khartoum', 'AFRICANEWS · REPORT', 133.05, 139.3),
      v('g11b', 'After a drone attack, Khartoum', 'AFRICANEWS · REPORT', 139.3, 145.5),
    ]},
    {id: 'ua', start: 146.0, end: 154.5, headline: {...C.ua, highlight: {start: 147.7, end: 151.6}}, media: [
      v('g12a', 'US envoys land in Homel, Belarus', 'AP · REPORT', 146.0, 150.0),
      v('g12b', 'Steve Witkoff and Jared Kushner, Belarus', 'AP · REPORT', 150.0, 154.5),
    ]},
  ],
};

// ================================================================ composition
const kicks = [
  {at: 0.25, amp: 5},
  {at: 6.72, amp: 4},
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
const NATO_EAST: [string, number][] = [['PL', 9.02], ['LT', 9.1], ['LV', 9.18], ['EE', 9.26], ['FI', 9.34], ['DE', 9.42], ['RO', 9.5]];
const BALLOTS: LonLat[] = [[37.6, 55.3], [44, 56.3], [40.5, 52.5], [50, 55.6], [47, 58.5], [34.5, 57.5], [53.5, 53.2], [42, 59.5], [56.5, 57.2], [39, 49.5]];
const LT_PUMPS: LonLat[] = [[25.28, 54.69], [23.9, 54.9], [21.15, 55.7], [23.3, 55.95], [25.6, 55.5], [24.35, 55.75]];
const UA_TARGETS: LonLat[] = [KYIV, [36.23, 49.99], [35.05, 48.46], [32.0, 46.97], [24.03, 49.84]];

export const Ep1221: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1221;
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

          {/* 1 · Lukashenko: launch button on Russia's Oreshnik; range circle; NATO's east lights up; nukes; 700,000 people */}
          {on(2.5, 18.2) ? (
            <>
              {flag('BY', 3.4, 17.7)}
              <AdversaryFill {...c} iso="RU" at={7.3} until={17.7} />
              <RangeCircle {...c} center={MINSK} km={5000} at={7.8} until={11.4} dur={1.2} />
              {NATO_EAST.map(([iso, at]) => (
                <AllyFill key={iso} {...c} iso={iso} at={at} until={11.4} />
              ))}
              <LaunchButton {...c} pos={MINSK} at={5.78} until={8.0} pressAt={6.72} scale={1.8} />
              <Squad {...c} path={[[25.2, 53.1], [27.2, 53.6]]} at={16.4} until={17.6} dur={1.2} count={6} scale={1.2} color="#ffffff" />
              <Squad {...c} path={[[30.6, 54.6], [28.6, 54.1]]} at={16.6} until={17.6} dur={1.0} count={5} scale={1.2} color="#ffffff" />
              <IconBadges t={t} until={17.6} items={[{icon: 'nato', at: 9.02}, {icon: 'nuke', at: 12.36, red: true}]} />
            </>
          ) : null}

          {/* 2 · Russian pollster asks about a nuclear strike on Ukraine; the 2022 calendar */}
          {on(18.0, 30.0) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={18.8} until={29.5} />
              {flag('UA', 24.4, 29.5)}
              <Scatter {...c} icon="ballot" at={19.96} until={29.4} points={BALLOTS} stagger={0.1} scale={0.72} />
              <DashedLink {...c} from={MOSCOW} to={KYIV} at={23.76} until={29.4} color="#FF2E45" bend={0.2} />
              <HitRings {...c} pos={KYIV} at={24.4} until={29.4} pin={false} r={90} />
              <Calendar {...c} pos={[52, 49.5]} at={27.8} until={29.4} fromYear="2026" toYear="2022" flipAt={28.44} scale={1.1} />
              <IconBadges t={t} until={29.4} items={[{icon: 'ballot', at: 19.96}, {icon: 'nuke', at: 23.5, red: true}]} />
            </>
          ) : null}

          {/* 3 · Cyberattack on Orlen in three countries; Lithuanian pumps shut; points to Russia */}
          {on(29.9, 44.4) ? (
            <>
              <HackedFlag {...c} iso="PL" at={30.5} until={43.9} hackAt={30.9} />
              <HackedFlag {...c} iso="LT" at={33.92} until={43.9} hackAt={34.0} />
              <HackedFlag {...c} iso="CZ" at={34.1} until={43.9} hackAt={34.2} />
              <Scatter {...c} icon="fuel" at={36.12} until={43.8} points={LT_PUMPS} stagger={0.09} scale={0.5} red />
              <AdversaryFill {...c} iso="RU" at={42.6} until={43.9} />
              <DashedLink {...c} from={[30.5, 55.5]} to={WARSAW} at={43.4} until={43.9} color="#FF2E45" bend={0.15} dur={0.5} />
              <IconBadges t={t} until={43.8} items={[{icon: 'lock', at: 30.9, red: true}, {icon: 'fuel', at: 36.1}, {icon: 'fire', at: 38.66}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={WARSAW} to={TOKYO} at={43.9} dur={1.0} />
          {/* 4 · Japan's record military plan: money, drones, AI, nuclear-powered subs; China the challenge */}
          {on(44.2, 58.8) ? (
            <>
              {flag('JP', 45.0, 58.3)}
              <Cash {...c} pos={TOKYO} at={48.48} until={51.6} scale={1.1} />
              <Submarine {...c} path={[[141.8, 36.5], [141.0, 33.6], [136.6, 32.6]]} at={54.3} until={58.2} dur={3.6} scale={1.1} />
              <AdversaryFill {...c} iso="CN" at={56.5} until={58.3} />
              <IconBadges t={t} until={58.2} items={[{icon: 'drone', at: 51.92}, {icon: 'chip', at: 52.72}, {icon: 'sub', at: 54.3}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={TOKYO} to={MK_BASE} at={58.3} dur={1.0} />
          {/* 5 · Romania foils Russian-linked sabotage: NATO airbase, drone/explosive plants, energy sites */}
          {on(58.6, 69.5) ? (
            <>
              {flag('RO', 59.4, 69.0)}
              <DashedLink {...c} from={[31.5, 46.2]} to={MK_BASE} at={60.6} until={68.9} color="#FF2E45" bend={0.2} />
              <HitRings {...c} pos={BUCHAREST} at={67.1} until={68.9} />
              <AdversaryFill {...c} iso="RU" at={68.5} until={69.0} />
              <IconBadges t={t} until={68.9} items={[{icon: 'nato', at: 62.74}, {icon: 'drone', at: 64.96}, {icon: 'fire', at: 65.14}, {icon: 'pylon', at: 66.66}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={MK_BASE} to={WASHINGTON} at={68.9} dur={1.1} />
          {/* 6-7 · State Department offline; AI hackers hit Justice, NASA, Energy; three states call the Guard */}
          {on(69.3, 90.6) ? flag('US', 70.1, 90.15) : null}
          {on(69.3, 86.5) ? (
            <>
              <Lock {...c} pos={[-76.3, 38.3]} at={72.6} openAt={73.4} until={78.4} scale={1.1} />
              <HitRings {...c} pos={WASHINGTON} at={83.84} until={86.2} pin={false} r={110} />
            </>
          ) : null}
          {on(86.0, 90.6) ? (
            <>
              <StateFill {...c} name="Maryland" at={86.38} until={90.1} labelDy={-26} />
              <StateFill {...c} name="Missouri" at={87.1} until={90.1} />
              <StateFill {...c} name="Virginia" at={87.8} until={90.1} labelDy={18} />
            </>
          ) : null}
          {on(69.3, 90.6) ? (
            <IconBadges t={t} until={90.1} items={[{icon: 'gov', at: 71.04}, {icon: 'lock', at: 73.18, red: true}, {icon: 'chip', at: 79.5}, {icon: 'shield', at: 89.82}]} />
          ) : null}

          <TravelStreak {...c} from={WASHINGTON} to={MOSCOW} at={90.1} dur={1.1} />
          {/* 8 · Union Shield 2027 with Belarus; the 2022 drills before the invasion */}
          {on(90.4, 105.6) ? (
            <>
              {flag('RU', 91.12, 105.2)}
              {flag('BY', 91.4, 105.2)}
              <AttackLine {...c} from={MOSCOW} to={MINSK} at={92.0} until={99.4} dur={0.8} color="#ffffff" bend={0.15} />
              <Unit {...c} kind="tank" path={[[30.6, 54.4], [28.2, 53.5]]} at={94.42} until={99.3} dur={2.6} scale={1.05} />
              <Unit {...c} kind="tank" path={[[31.2, 53.3], [29.0, 52.6]]} at={94.7} until={99.3} dur={2.6} scale={1.05} />
              <Squad {...c} path={[[30.0, 52.2], [27.8, 52.0]]} at={95.58} until={99.3} dur={2.2} count={6} scale={1.1} color="#ffffff" />
              <Calendar {...c} pos={[35.5, 51.3]} at={100.4} until={104.2} fromYear="2026" toYear="2022" flipAt={102.72} scale={1.1} />
              {flag('UA', 104.0, 105.2)}
              <AttackLine {...c} from={[28.0, 51.9]} to={KYIV} at={104.5} until={105.2} dur={0.5} bend={0.1} />
              <IconBadges t={t} until={99.3} items={[{icon: 'shield', at: 91.96}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={KYIV} to={UN_POST} at={105.2} dur={0.9} />
          {/* 9 · Israeli shell hits a UN base in southern Syria; four Nepalese peacekeepers dead */}
          {on(105.5, 115.1) ? (
            <>
              {flag('SY', 105.9, 114.7)}
              <AdversaryFill {...c} iso="IL" at={106.26} until={114.7} />
              <Strikes {...c} kind="missile" from={[35.55, 32.82]} to={[UN_POST]} at={106.66} until={114.6} dur={0.5} size={0.8} scale={0.8} arc={0.5} />
              <HitRings {...c} pos={UN_POST} at={107.16} until={114.6} pin={false} r={120} />
              <UnBadge {...c} pos={UN_POST} at={107.46} until={114.6} scale={0.95} dy={-60} />
            </>
          ) : null}

          <TravelStreak {...c} from={DAMASCUS} to={LUZON} at={114.6} dur={1.1} />
          {/* 10 · Chinese warships, coast guard and research ships now on the Philippines' Pacific side */}
          {on(115.0, 124.5) ? (
            <>
              {flag('PH', 115.78, 124.0)}
              <AdversaryFill {...c} iso="CN" at={117.04} until={124.0} />
              <Unit {...c} kind="warship" path={[[119.3, 17.2], [120.9, 19.4], [123.3, 17.8]]} at={117.62} until={123.9} dur={3.6} scale={0.9} />
              <Unit {...c} kind="warship" path={[[119.6, 16.0], [121.6, 19.2], [123.0, 16.2]]} at={118.0} until={123.9} dur={3.8} scale={0.9} />
              <Unit {...c} kind="warship" path={[[117.4, 15.6], [118.6, 14.6]]} at={123.4} until={123.9} dur={0.5} scale={0.9} />
            </>
          ) : null}

          <TravelStreak {...c} from={LUZON} to={LAGOS} at={123.9} dur={1.1} />
          {/* 11 · Nigeria's grid collapses twice; the whole country goes dark */}
          {on(124.3, 133.0) ? (
            <>
              <BlackoutFlag {...c} iso="NG" at={125.0} until={132.55} offAt={126.68} />
              <IconBadges t={t} until={132.4} items={[{icon: 'pylon', at: 126.02}, {icon: 'bolt', at: 130.04, red: true}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={LAGOS} to={KHARTOUM} at={132.4} dur={1.0} />
          {/* 12 · Sudan: drones from Ethiopia hit Khartoum; army strikes on the RSF; the UN warns */}
          {on(132.9, 146.0) ? (
            <>
              {flag('SD', 133.5, 145.5)}
              {flag('ET', 134.96, 145.5)}
              <DashedLink {...c} from={ETHIOPIA} to={KHARTOUM} at={135.0} until={141.9} color="#FF2E45" bend={0.2} />
              <HitRings {...c} pos={KHARTOUM} at={135.56} until={141.9} />
              <Strikes {...c} kind="drone" from={[30.2, 14.2]} to={[NYALA, [25.4, 12.5], [24.4, 11.6]]} at={138.28} until={142.0} dur={1.0} stagger={0.25} size={0.6} scale={0.9} />
              <IconBadges t={t} until={145.4} items={[{icon: 'drone', at: 133.94, red: true}, {icon: 'fire', at: 138.56}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={KHARTOUM} to={KYIV} at={145.4} dur={1.0} />
          {/* 13 · Russia's deadly strikes during the biggest prisoner swap, watched by US envoys in Belarus */}
          {on(145.8, 155.0) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={146.46} until={154.5} />
              {flag('UA', 146.9, 154.5)}
              <Strikes {...c} kind="missile" from={[38.5, 51.6]} to={UA_TARGETS} at={147.74} until={149.6} dur={0.9} stagger={0.15} size={0.6} scale={0.85} />
              {flag('BY', 149.6, 154.5)}
              <Squad {...c} path={[[31.6, 51.4], [30.6, 52.3]]} at={150.4} until={154.4} dur={1.8} count={5} scale={1.15} color="#ffffff" />
              <Squad {...c} path={[[30.0, 52.2], [31.0, 51.3]]} at={150.4} until={154.4} dur={1.8} count={5} scale={1.15} color="#ffffff" />
            </>
          ) : null}

          {/* RECAP */}
          {on(155.0, 157.3) ? (
            <>
              {flag('BY', 155.2, 157.0)}
              <LaunchButton {...c} pos={MINSK} at={155.46} until={157.0} pressAt={156.6} scale={1.8} />
            </>
          ) : null}
          {on(157.0, 159.75) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={157.3} until={159.5} />
              <Scatter {...c} icon="ballot" at={157.5} until={159.5} points={BALLOTS} stagger={0.05} scale={0.72} />
              <IconBadges t={t} until={159.5} items={[{icon: 'nuke', at: 158.48, red: true}]} />
            </>
          ) : null}
          {on(159.5, 162.4) ? (
            <>
              <HackedFlag {...c} iso="PL" at={159.8} until={162.0} hackAt={160.3} />
              <HackedFlag {...c} iso="LT" at={159.9} until={162.0} hackAt={160.4} />
              <HackedFlag {...c} iso="CZ" at={160.0} until={162.0} hackAt={160.5} />
            </>
          ) : null}
        </svg>

        {/* ---------- pins and round flags (HTML layer) ---------- */}
        <Pin {...c} pos={PLOCK} title="ORLEN HEADQUARTERS" sub="PŁOCK, POLAND" at={33.14} until={35.9} />
        <Pin {...c} pos={MK_BASE} title="MIHAIL KOGĂLNICEANU AIR BASE" sub="CONSTANȚA, ROMANIA" at={62.74} until={66.4} left />
        <Pin {...c} pos={WASHINGTON} title="STATE DEPARTMENT" sub="WASHINGTON" at={71.04} until={78.4} />
        <Pin {...c} pos={WASHINGTON} title="JUSTICE DEPARTMENT" sub="WASHINGTON" at={81.82} until={86.2} />
        <RoundFlag {...c} iso="NP" name="NEPAL" pos={[36.25, 32.75]} at={110.02} until={114.6} />
        <Pin {...c} pos={[125.0, 16.3]} title="PHILIPPINE RISE" sub="PACIFIC SIDE" at={121.58} until={123.9} />
        <Pin {...c} pos={OSOGBO} title="NATIONAL CONTROL CENTRE" sub="OSOGBO, NIGERIA" at={126.02} until={129.9} />
        <RoundFlag {...c} iso="US" name="US ENVOYS" pos={[29.0, 53.0]} at={152.82} until={154.4} />
        {/* ---------- portraits (anchors below the focus so the boxes stay under the captions) ---------- */}
        {on(2.5, 8.3) ? <MapPortrait {...c} pos={[23.6, 51.2]} src={P('lukashenko')} name="Alexander Lukashenko" role="Belarus president" at={3.74} until={7.9} side="left" /> : null}
        {on(44.2, 58.8) ? <MapPortrait {...c} pos={[127.5, 29.5]} src={P('takaichi')} name="Sanae Takaichi" role="Japan's prime minister" at={45.5} until={53.5} side="left" /> : null}
        {on(90.4, 99.6) ? <MapPortrait {...c} pos={[36.5, 49.0]} src={P('putin')} name="Vladimir Putin" at={91.12} until={99.3} side="right" /> : null}
        <EdgePulse t={t} at={6.72} dur={1.6} strength={0.6} />
        <EdgePulse t={t} at={156.6} dur={1.2} strength={0.4} />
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
