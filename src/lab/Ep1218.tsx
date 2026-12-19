/**
 * 18 Dec 2026 (made 17 Dec) · "Here's what happened in the last 12 hours" · v3 skill, reference news style:
 * hook + 3-beat teaser, then 11 short newsreader items, each with its own card, camera stop and map action,
 * overlapped ~1.2 s transitions (frosted card out, camera flight with a red line on far moves, card in), recap + question.
 * Most dramatic first (user, 17 Dec): Iran vs the US Navy. All nine new map animations from Anim1218.tsx are used.
 * One voice take, gaps tightened to 0.36 s: every time here is the real audio clock (no time map).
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
import type {CameraKey, Episode, LonLat, Marker} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/ep1218.words.json';
import {Alarm} from './Ep1215Top';
import {AllyFill} from './Hook1216';
import {Borders, Earth1217, MAP_FILTER} from './Look1217';
import {AdversaryFill, CounterPlate, EdgePulse, FlagSticker, MapPortrait, StampPlate, TravelStreak, V2Defs} from '../v2/Treatments';
import {War} from '../components/War';
import {Ballistic, BlocTriangle, ChipFlow, Gavel, HookCutout, MidnightRing, MineField, PardonGrid, RadarSweep, StockDrop, StrikeZone, SwapFlow, TariffWall, VoteBars} from './Anim1218';

const KYIV: LonLat = [30.52, 50.45];
const BRYANSK: LonLat = [34.36, 53.24];
const BORDER_BY: LonLat = [30.75, 51.62];
const TEHRAN: LonLat = [51.39, 35.69];
const BANDAR: LonLat = [56.27, 27.18];
const HORMUZ: LonLat = [56.5, 26.45];
const JASK: LonLat = [57.77, 25.64];
const ZONE: LonLat = [57.25, 25.9];
const WASHINGTON: LonLat = [-77.04, 38.9];
const CAPITOL: LonLat = [-77.009, 38.89];
const MIAMI: LonLat = [-80.34, 25.81];
const BEIJING: LonLat = [116.4, 39.9];
const NYC: LonLat = [-74.01, 40.71];
const CARACAS: LonLat = [-66.9, 10.49];
const OTTAWA: LonLat = [-75.7, 45.42];
const MEXICO_CITY: LonLat = [-99.13, 19.43];
const BRASILIA: LonLat = [-47.88, -15.79];

// ================================================================ War layer: ships, jets (only what was reported)
const WAR: Marker[] = [
  // teaser A: US ships on the blockade line
  {type: 'move', vehicle: 'ship', path: [[59.6, 23.6], [58.2, 24.9]], at: 3.1, dur: 1.6, until: 5.5, trail: 'solid'},
  {type: 'move', vehicle: 'ship', path: [[60.4, 24.3], [59.0, 25.5]], at: 3.25, dur: 1.6, until: 5.5, trail: 'solid'},
  // 1 · the blockade on "blockade"; one ship ends inside Iran's ring
  {type: 'move', vehicle: 'ship', path: [[59.6, 23.9], [57.75, 25.45]], at: 15.4, dur: 3.4, until: 26.2, trail: 'solid'},
  {type: 'move', vehicle: 'ship', path: [[60.3, 24.6], [58.9, 25.4]], at: 15.6, dur: 2.6, until: 26.2, trail: 'solid'},
  {type: 'move', vehicle: 'ship', path: [[60.0, 23.2], [58.7, 24.2]], at: 15.8, dur: 2.6, until: 26.2, trail: 'solid'},
  // "capture American jets": a US jet on patrol (the claim stays a claim: no hit)
  {type: 'move', vehicle: 'plane', path: [[59.6, 23.2], [57.6, 24.7], [56.4, 25.4]], at: 24.6, dur: 1.6, until: 26.3, trail: 'dashed'},
  // recap: ships again
  {type: 'move', vehicle: 'ship', path: [[60.0, 22.6], [58.4, 24.4]], at: 105.8, dur: 1.6, until: 107.9, trail: 'solid'},
];

// ================================================================ camera
type Stop = {from: number; to: number; lon: number; lat: number; span: number; span2?: number};
const STOPS: Stop[] = [
  {from: 0, to: 2.6, lon: -40, lat: 38, span: 128},
  // teaser: Gulf / Kyiv / Washington
  {from: 3.25, to: 5.4, lon: 56.5, lat: 26, span: 26},
  {from: 6.0, to: 8.4, lon: 32, lat: 51, span: 20},
  {from: 9.1, to: 10.9, lon: -88, lat: 43, span: 60},
  // 1 · Iran vs the US Navy (close on the strait)
  {from: 11.9, to: 26.2, lon: 57.1, lat: 25.75, span: 9.5, span2: 8.4},
  // 2 · Kyiv strike + 3 · swap
  {from: 27.35, to: 43.15, lon: 31.6, lat: 51.4, span: 12.5, span2: 11},
  // 4–5 · Epstein (Washington)
  {from: 44.4, to: 60.2, lon: -77.03, lat: 38.86, span: 5.4, span2: 4.4},
  // 6 · Supreme Court
  {from: 60.9, to: 68.7, lon: -77.03, lat: 38.86, span: 4.4, span2: 4.4},
  // 7 · Doral dinner, then the US → China chip line on the globe
  {from: 69.8, to: 72.6, lon: -80.4, lat: 26.5, span: 7},
  {from: 73.6, to: 78.5, lon: -160, lat: 60, span: 125},
  // 8 · Wall Street
  {from: 79.6, to: 84.6, lon: -74.0, lat: 40.6, span: 5, span2: 4.4},
  // 9 · mines east of Hormuz
  {from: 85.9, to: 90.5, lon: 56.75, lat: 26.05, span: 3.4, span2: 3.0},
  // 10 · Venezuela
  {from: 91.8, to: 99.6, lon: -66.0, lat: 11.8, span: 15, span2: 13.5},
  // 11 · Canada / Mexico / Brazil
  {from: 100.7, to: 105.4, lon: -76, lat: 15, span: 140},
  // recap: Gulf / Kyiv / US
  {from: 105.9, to: 107.8, lon: 54, lat: 28, span: 34},
  {from: 108.3, to: 109.9, lon: 32, lat: 51, span: 22},
  {from: 110.5, to: 112.3, lon: -92, lat: 44, span: 62},
  // question on the turning globe
  {from: 112.9, to: 112.9, lon: -38, lat: 38, span: 128},
  {from: 117.6, to: 117.6, lon: -50, lat: 38, span: 128},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span2 ?? s.span}],
);

// ================================================================ SFX (Epidemic Sound, downloaded once for this video)
type Sfx = {at: number; f: string; db?: number; dur?: number; skip?: number};
const SFX: Sfx[] = [
  {at: 0.25 - 0.09, f: 'braam', db: -3, dur: 2.7}, // hook
  {at: 11.2 - 1.02, f: 'whoosh', db: -6, dur: 1.8}, // teaser -> news
  {at: 29.94 - 0.23, f: 'boom', db: -2, dur: 2.8}, // ballistic missile hits Kyiv
  {at: 112.8 - 0.09, f: 'braam', db: -5, dur: 3.6}, // "Who breaks first?"
];
const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1218/${s.f}.mp3`)}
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
const KEYS = ['12', 'hours', 'iran', 'strikes', 'warships', 'missiles', 'kyiv', 'epstein', 'beat', 'blockade', 'strike', 'close', 'first', 'capture', 'ballistic', 'seven', 'dead', 'children', '2,000', 'biggest', 'midnight', 'signature', '419', 'unanimously', 'sue', 'waste', 'supreme', '$83', 'xi', 'chips', '786', 'fifth', 'mine', 'hormuz', 'pardons', '1,000', 'largest', 'bloc', 'tariffs', 'navy'];
const dark = 'dark' as const;
const C = {
  iran: {outlet: 'Gulf News', date: '16 DEC 2026', variant: dark, text: 'Iran Orders Forces to Break US Naval Blockade in ‘First Step’: Rezaei'},
  kyiv: {outlet: 'Al Jazeera', date: '16 DEC 2026', variant: dark, text: 'Russia hits Ukraine with deadly attacks as biggest prisoner swap continues'},
  swap: {outlet: 'OPB · AP', date: '16 DEC 2026', variant: dark, text: 'Russia and Ukraine swap hundreds more prisoners in biggest release overseen by US envoys'},
  eps: {outlet: 'Democracy Now!', date: '16 DEC 2026', variant: dark, text: 'Trump Faces Midnight Deadline to Sign or Veto Epstein Files Transparency Act II'},
  surv: {outlet: 'KVOA News 4 Tucson', date: '16 DEC 2026', variant: dark, text: 'New Epstein files law gives survivors the right to sue DOJ'},
  carroll: {outlet: 'CBS News', date: '16 DEC 2026', variant: dark, text: 'Supreme Court agrees to review appeal of E. Jean Carroll defamation case against Trump'},
  xi: {outlet: 'NBC News', date: '16 DEC 2026', variant: dark, text: 'Live updates: Trump discusses chip exports with China’s Xi; Supreme Court to take up $83M E. Jean Carroll verdict'},
  dow: {outlet: 'US News America', date: '16 DEC 2026', variant: dark, text: 'The Morning Briefing: Wednesday, December 16, 2026'},
  tank: {outlet: 'US News · Reuters', date: '16 DEC 2026', variant: dark, text: 'Iran Says Oil Tankers on Fire in Hormuz, Announces New ‘Phase of Management’'},
  ven: {outlet: 'Democracy Now!', date: '16 DEC 2026', variant: dark, text: 'Venezuela’s Acting President Rodríguez Announces Pardons for Over 1,000 Prisoners Accused of Violence and Political Crimes'},
  bloc: {outlet: 'Democracy Now!', date: '16 DEC 2026', variant: dark, text: 'Canada, Mexico and Brazil Announce New Trade Bloc in the Face of U.S. Tariffs'},
};

const END = 117.6;
export const EP1218_SECONDS = END;
const HOOK_END = 2.95;
const ASK_AT = 112.7;

const allWords = wordsFromTranscript(transcript as any, KEYS);
const captionWords = allWords.filter((w) => w.start >= HOOK_END && w.start < ASK_AT - 0.05);

const v = (src: string, label: string, tag: string, from: number, to: number) => ({kind: 'video' as const, src: `media/clips/${src}.mp4`, label, tag, from, to, muted: true});

export const ep1218: Episode = {
  title: 'DeSanta News · 18 Dec 2026 · The last 12 hours',
  date: '18 DEC 2026',
  duration: END,
  audio: 'voice/ep1218/jay.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.3,
  openerPins: [],
  outroStart: 999,
  words: captionWords,
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: HOOK_END, line1: 'THE LAST', block: '12 HOURS', sub: 'HERE’S WHAT HAPPENED'},
    {type: 'hookTitle', at: ASK_AT, until: END, line1: 'WHO BREAKS', block: 'FIRST?', sub: 'TELL ME IN THE COMMENTS'},
  ],
  markers: [],
  stories: [
    {id: 'iran', start: 11.3, end: 26.35, headline: {...C.iran, highlight: {start: 12.7, end: 15.9}}, media: [
      v('e8rez', 'Mohsen Rezaei, Iran’s security chief', 'IRAN STATE TV · REPORT', 11.3, 15.0),
      v('e8carrier', 'US aircraft carrier', 'FILE', 15.0, 19.0),
      v('e8boats', 'Ships in the Strait of Hormuz', 'FILE', 19.0, 23.0),
      v('e8rez2', 'Mohsen Rezaei, Iran’s security chief', 'IRAN STATE TV · REPORT', 23.0, 26.35),
    ]},
    {id: 'kyiv', start: 26.95, end: 34.45, headline: {...C.kyiv, highlight: {start: 28.3, end: 31.6}}, media: [
      v('e7kyfire', 'Firefighters in Kyiv after the strike', 'ICTV · REPORT', 26.95, 31.0),
      v('e7kycar', 'Burnt-out car in Kyiv', 'ICTV · REPORT', 31.0, 34.45),
    ]},
    {id: 'swap', start: 34.35, end: 43.25, headline: {...C.swap, highlight: {start: 36.1, end: 40.6}}, media: [
      v('e8bus', 'Freed prisoners at the Belarus border', 'GLOBAL NEWS · TODAY', 34.35, 38.6),
      v('e8witkoff', 'US envoy Steve Witkoff with a freed prisoner', 'GLOBAL NEWS · TODAY', 38.6, 43.25),
    ]},
    {id: 'eps', start: 43.85, end: 53.75, headline: {...C.eps, highlight: {start: 45.8, end: 49.2}}, media: [
      v('e8epsface', 'Jeffrey Epstein', 'FILE', 43.85, 48.4),
      v('e8vote', 'House vote on the Epstein files bill', 'HOUSE TV · FORBES', 48.4, 53.75),
    ]},
    {id: 'surv', start: 53.65, end: 60.45, headline: {...C.surv, highlight: {start: 54.4, end: 57.4}}, media: [
      v('e8survc', 'Epstein survivors at the Capitol', 'REPORT', 53.65, 57.8),
      v('e8trumpeps', 'Donald Trump', 'FILE', 57.8, 60.45),
    ]},
    {id: 'carroll', start: 60.35, end: 68.85, headline: {...C.carroll, highlight: {start: 61.6, end: 64.8}}, media: [
      v('e8carwalk', 'E. Jean Carroll', 'CBS NEWS · FILE', 60.35, 64.6),
      v('e8carpress', 'E. Jean Carroll', 'CBS NEWS · FILE', 64.6, 68.85),
    ]},
    {id: 'xi', start: 69.45, end: 78.65, headline: {...C.xi, highlight: {start: 73.6, end: 77.9}}, media: [
      v('e8xiA', 'Xi Jinping arrives for dinner with Trump, Doral', 'NDTV · REPORT', 69.45, 74.2),
      v('e8xiB', 'Trump and Xi at Doral', 'NDTV · REPORT', 74.2, 78.65),
    ]},
    {id: 'dow', start: 79.25, end: 84.75, headline: {...C.dow, highlight: {start: 79.9, end: 83.9}}, media: [
      v('e8nyseA', 'New York Stock Exchange', 'AP · FILE', 79.25, 81.9),
      v('e8nyseB', 'NYSE trading floor', 'AP · FILE', 81.9, 84.75),
    ]},
    {id: 'tank', start: 85.55, end: 90.65, headline: {...C.tank, highlight: {start: 86.3, end: 89.9}}, media: [
      v('e8tankA', 'IRGC boats in the Strait of Hormuz', 'FILE', 85.55, 88.0),
      v('e8tankB', 'IRGC boats in the Strait of Hormuz', 'FILE', 88.0, 90.65),
    ]},
    {id: 'ven', start: 91.35, end: 99.75, headline: {...C.ven, highlight: {start: 93.6, end: 97.4}}, media: [
      v('e8delcy', 'Delcy Rodríguez, acting president', 'VENEZUELA STATE TV · TODAY', 91.35, 95.6),
      v('e8reunite', 'Freed detainees reunite with families, Caracas', 'MONEYCONTROL · REPORT', 95.6, 99.75),
    ]},
    {id: 'bloc', start: 100.35, end: 105.5, headline: {...C.bloc, highlight: {start: 100.3, end: 104.9}}, media: [
      v('e8g20', 'G20 leaders in Miami', 'AP · REPORT', 100.35, 105.5),
    ]},
  ],
};

// ================================================================ composition
const kicks = [
  {at: 0.25, amp: 5},
  {at: 7.05, amp: 2.5},
  {at: 29.94, amp: 4},
  {at: 108.95, amp: 2.5},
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

export const Ep1218: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1218;
  const t = frame / fps;
  const cam = cameraAt(t, e.camera);
  const sh = shake(t);

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: MAP_FILTER}}>
          <Earth1217 cam={cam} />
        </AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <V2Defs />
          <Borders cam={cam} />

          {/* HOOK: US blue on the turning globe */}
          <AllyFill cam={cam} t={t} iso="US" at={0.05} until={2.7} />

          {/* TEASER A · Iran vs US warships */}
          {at(t, 2.9, 5.8) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="IR" at={3.06} until={5.5} />
              <StrikeZone cam={cam} t={t} center={ZONE} kmFrom={150} kmTo={90} at={3.46} shrinkAt={3.6} pulseAt={4.78} until={5.5} />
            </>
          ) : null}
          {/* TEASER B · missiles on Kyiv during the swap */}
          {at(t, 5.6, 8.8) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={5.9} until={8.5} />
              <AllyFill cam={cam} t={t} iso="UA" at={5.9} until={8.5} />
              <Ballistic cam={cam} t={t} from={BRYANSK} to={KYIV} at={6.0} dur={1.05} until={8.5} />
              <SwapFlow cam={cam} t={t} pos={BORDER_BY} at={7.6} until={8.5} width={200} />
            </>
          ) : null}
          {/* TEASER C · Epstein files beat Trump */}
          {at(t, 8.7, 11.4) ? <AllyFill cam={cam} t={t} iso="US" at={8.95} until={11.0} /> : null}

          {/* 1 · IRAN VS THE US NAVY */}
          {at(t, 11.2, 26.6) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="IR" at={12.7} until={26.3} />
              <RadarSweep cam={cam} t={t} center={BANDAR} km={120} at={13.1} until={18.6} />
              <StrikeZone cam={cam} t={t} center={ZONE} kmFrom={150} kmTo={55} at={17.0} shrinkAt={17.6} pulseAt={19.1} until={26.2} />
            </>
          ) : null}

          {/* far move Gulf → Ukraine */}
          <TravelStreak cam={cam} t={t} from={HORMUZ} to={KYIV} at={26.4} dur={1.0} />
          {/* 2 · KYIV STRIKE · 3 · SWAP */}
          {at(t, 26.8, 43.4) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={27.2} until={43.15} />
              <AllyFill cam={cam} t={t} iso="UA" at={27.42} until={43.15} />
              <Ballistic cam={cam} t={t} from={BRYANSK} to={KYIV} at={28.64} dur={1.3} until={34.4} />
              <SwapFlow cam={cam} t={t} pos={BORDER_BY} at={35.7} until={43.15} width={420} scale={1.6} />
            </>
          ) : null}

          {/* far move Ukraine → Washington */}
          <TravelStreak cam={cam} t={t} from={KYIV} to={WASHINGTON} at={43.3} dur={1.0} />
          {/* 4 · EPSTEIN */}
          {at(t, 43.6, 60.5) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={43.68} until={60.2} />
              <MidnightRing cam={cam} t={t} pos={CAPITOL} at={46.6} dur={1.3} until={50.3} r={78} />
            </>
          ) : null}

          {/* 7 · TRUMP–XI: chips line US → China (China's account: dashed) */}
          {at(t, 73.0, 78.9) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={73.3} until={78.5} />
              <AdversaryFill cam={cam} t={t} iso="CN" at={73.66} until={78.5} />
              <ChipFlow cam={cam} t={t} from={WASHINGTON} to={BEIJING} at={76.5} until={78.5} bend={0.08} />
            </>
          ) : null}

          {/* far move New York → Hormuz */}
          <TravelStreak cam={cam} t={t} from={NYC} to={HORMUZ} at={84.8} dur={1.0} />
          {/* 9 · MINES EAST OF HORMUZ (reported) */}
          {at(t, 85.4, 90.8) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="IR" at={85.72} until={90.5} />
              <MineField
                cam={cam}
                t={t}
                mines={[[56.5, 26.35], [56.68, 26.12], [56.86, 25.92], [56.44, 26.02], [56.78, 25.7], [56.98, 26.2], [57.08, 25.82]]}
                tankerPath={[[57.75, 25.25], [57.3, 25.6], [56.86, 25.92]]}
                at={86.0}
                tankerAt={86.4}
                hitAt={88.52}
                hitIndex={2}
                until={90.5}
              />
            </>
          ) : null}

          {/* far move Hormuz → Caracas */}
          <TravelStreak cam={cam} t={t} from={HORMUZ} to={CARACAS} at={90.7} dur={1.05} />
          {/* 10 · VENEZUELA */}
          {at(t, 91.0, 99.9) ? <FlagSticker cam={cam} t={t} iso="VE" at={91.06} until={99.6} /> : null}

          {/* 11 · CANADA / MEXICO / BRAZIL + the US tariff wall */}
          {at(t, 99.9, 105.7) ? (
            <>
              <FlagSticker cam={cam} t={t} iso="CA" at={100.2} until={105.4} />
              <FlagSticker cam={cam} t={t} iso="MX" at={100.92} until={105.4} />
              <FlagSticker cam={cam} t={t} iso="BR" at={101.6} until={105.4} />
              <BlocTriangle cam={cam} t={t} pts={[OTTAWA, MEXICO_CITY, BRASILIA]} at={102.3} step={0.45} until={105.4} />
              <AllyFill cam={cam} t={t} iso="US" at={104.3} until={105.4} />
              <TariffWall cam={cam} t={t} iso="US" at={104.64} until={105.4} />
            </>
          ) : null}

          {/* RECAP */}
          {at(t, 105.6, 108.1) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="IR" at={105.9} until={107.8} />
              <StrikeZone cam={cam} t={t} center={ZONE} kmFrom={260} kmTo={180} at={106.2} shrinkAt={106.4} pulseAt={107.3} until={107.8} />
            </>
          ) : null}
          {at(t, 108.0, 110.2) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={108.16} until={109.9} />
              <AllyFill cam={cam} t={t} iso="UA" at={108.16} until={109.9} />
              <Ballistic cam={cam} t={t} from={BRYANSK} to={KYIV} at={108.2} dur={0.75} until={109.9} />
              <SwapFlow cam={cam} t={t} pos={BORDER_BY} at={109.4} until={109.9} width={180} />
            </>
          ) : null}
          {at(t, 110.2, 112.6) ? <AllyFill cam={cam} t={t} iso="US" at={110.5} until={112.3} /> : null}

          {/* QUESTION */}
          {at(t, 112.6, END + 0.1) ? <AllyFill cam={cam} t={t} iso="US" at={112.8} until={END} /> : null}
        </svg>
        <War cam={cam} t={t} markers={WAR} />

        {/* ---------- HTML layer on the map: portraits, panels ---------- */}
        {at(t, 8.7, 11.4) ? <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" at={10.06} until={11.0} /> : null}
        {at(t, 11.2, 26.6) ? <MapPortrait cam={cam} t={t} pos={JASK} src={P('rezaei')} name="Mohsen Rezaei" role="IRAN’S SECURITY CHIEF" at={20.22} until={26.2} side="left" /> : null}
        <EdgePulse t={t} at={17.02} dur={1.6} strength={0.7} />
        {at(t, 26.8, 43.4) ? (
          <>
            <Alarm cam={cam} t={t} pos={KYIV} at={30.3} until={34.3} />
            <CounterPlate t={t} at={30.84} until={34.3} x={300} y={660} value={7} label="DEAD IN KYIV" sub="20 INJURED · 4 CHILDREN" count={0.4} />
            <CounterPlate t={t} at={37.06} until={43.0} x={760} y={680} value={2000} suffix="+" label="PRISONERS SWAPPED" sub="IN TWO DAYS" />
          </>
        ) : null}
        {at(t, 43.6, 60.5) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" at={47.72} until={50.3} side="right" />
            <StampPlate t={t} at={48.74} until={50.3} x={540} y={700} text="NO SIGNATURE" />
            <VoteBars t={t} x={540} y={430} houseAt={50.5} senateAt={52.56} until={53.6} />
            <StampPlate t={t} at={56.16} until={58.0} x={540} y={560} text="SURVIVORS CAN SUE" color="#4C9BFF" rot={-5} />
            <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" role="“A WASTE OF TIME”" at={58.06} until={60.2} side="right" />
          </>
        ) : null}
        {at(t, 60.2, 69.0) ? (
          <>
            <Gavel t={t} x={540} y={560} at={61.64} hitAt={64.4} until={68.6} />
            <CounterPlate t={t} at={65.12} until={68.6} x={540} y={690} value={83} prefix="$" suffix="M" label="CARROLL VERDICT" sub="TRUMP’S APPEAL" />
          </>
        ) : null}
        {at(t, 69.4, 73.4) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={MIAMI} src={P('trump')} name="Donald Trump" at={70.3} until={72.7} side="right" />
            <MapPortrait cam={cam} t={t} pos={MIAMI} src={P('xi')} name="Xi Jinping" at={70.62} until={72.7} side="left" />
          </>
        ) : null}
        <StockDrop t={t} x={540} y={410} at={79.3} numberAt={81.16} until={84.5} />
        {at(t, 91.0, 99.9) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={CARACAS} src={P('delcy')} name="Delcy Rodríguez" role="ACTING PRESIDENT" at={92.74} until={99.6} side="right" />
            <PardonGrid t={t} x={800} y={390} at={94.38} countAt={95.5} until={99.6} />
          </>
        ) : null}
        {at(t, 110.2, 112.6) ? <MapPortrait cam={cam} t={t} pos={WASHINGTON} src={P('trump')} name="Donald Trump" at={110.76} until={112.3} /> : null}
      </AbsoluteFill>

      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      <Overlays t={t} overlays={e.overlays ?? []} />
      <HookCutout t={t} from={0} until={HOOK_END} />
      <HookCutout t={t} from={ASK_AT} until={END} />
      {t < ASK_AT - 0.1 ? <Captions t={t} words={e.words} /> : null}
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
      <SfxTrack />
    </AbsoluteFill>
  );
};
