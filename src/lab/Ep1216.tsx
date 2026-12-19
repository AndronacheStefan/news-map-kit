/**
 * 16 Dec 2026 · "Trump just shocked the entire West" · top-video structure (thesis hook → 3-thread preview →
 * 3 threads with escalation bridges → recap on keywords → loop question), v2 quality, no clock.
 * Good countries blue (US, Ukraine, Europe), red only for aggressors (Russia, Iran, China, North Korea).
 * Map actions show what was reported; links are illustrative, claims stay attributed in the voice.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vignettes} from '../components/Brand';
import {Captions} from '../components/Captions';
import {HeadlineCard, StoryCards} from '../components/Cards';
import {CountryLayer} from '../components/FlatMap';
import {Earth} from '../components/Globe';
import {Markers} from '../components/Markers';
import {Overlays} from '../components/Overlays';
import {useFonts} from '../components/fonts';
import {clamp, easeOut, prog} from '../lib/anim';
import {cameraAt, FOCUS, H, W} from '../lib/geo';
import type {CameraKey, Episode, LonLat} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/ep1216.words.json';
import {life} from './ActionTest';
import {Tag} from './MapFrames';
import {Alarm, Flow} from './Ep1215Top';
import {AllyFill, CutoutPair} from './Hook1216';
import {AdversaryFill, AlertPlate, CounterPlate, DashedLink, EdgePulse, FlagPole, FlagSticker, MapPortrait, Pin, StampPlate, TravelStreak, V2Defs} from '../v2/Treatments';

const MOSCOW: LonLat = [37.62, 55.75];
const KYIV: LonLat = [30.52, 50.45];
const TEHRAN: LonLat = [51.39, 35.69];
const BEIJING: LonLat = [116.4, 39.9];
const PYONGYANG: LonLat = [125.75, 39.03];
const LONDON: LonLat = [-0.13, 51.5];
const BERLIN: LonLat = [13.4, 52.52];
const ROME: LonLat = [12.5, 41.9];
const DORAL: LonLat = [-80.36, 25.81];
const PALM_BEACH: LonLat = [-80.04, 26.7];
const FORT_MYERS: LonLat = [-81.87, 26.64];

// ================================================================ camera (voice clock)
type Stop = {from: number; to: number; lon: number; lat: number; span: number};
const STOPS: Stop[] = [
  // hook: whole globe, slow steady spin
  {from: 0, to: 0, lon: -64, lat: 30, span: 128},
  {from: 2.95, to: 2.95, lon: -72, lat: 30, span: 128},
  // preview · a new place every ~4 s
  {from: 3.75, to: 7.35, lon: -25, lat: 60, span: 112},
  {from: 8.05, to: 10.95, lon: 33, lat: 49, span: 30},
  {from: 11.7, to: 15.15, lon: 75, lat: 45, span: 118},
  // 1 · Florida, G20
  {from: 16.1, to: 20.45, lon: -86, lat: 33, span: 40},
  {from: 21.2, to: 33.0, lon: -25, lat: 60, span: 112},
  {from: 33.85, to: 39.35, lon: -80.6, lat: 27.3, span: 8.5},
  {from: 40.1, to: 43.75, lon: 16, lat: 50, span: 34},
  {from: 44.5, to: 48.25, lon: -80.6, lat: 27.3, span: 8.5},
  // "only half the story" · 2 · ceasefire
  {from: 49.3, to: 52.75, lon: -25, lat: 60, span: 112},
  {from: 53.5, to: 68.1, lon: 33.5, lat: 50, span: 27},
  // "not even the scariest part" · 3 · the war machine
  {from: 69.4, to: 83.5, lon: 66, lat: 50, span: 96},
  {from: 84.35, to: 93.6, lon: -80.6, lat: 27.3, span: 8.5},
  // recap, then the loop question on the turning globe
  {from: 94.6, to: 99.7, lon: 10, lat: 40, span: 125},
  {from: 105.2, to: 105.2, lon: -40, lat: 34, span: 128},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span}],
);
const MOVES = STOPS.slice(1).map((s, i) => ({start: STOPS[i].to, end: s.from}));

// ================================================================ SFX (Epidemic Sound, downloaded once for this video)
type Sfx = {at: number; f: string; db?: number; dur?: number};
const WPEAK = 0.81;
const SFX: Sfx[] = [
  {at: 0.52 - 0.11, f: 'braam', db: 0, dur: 2.6},
  // whooshes only on the special moves (user: fewer, quieter): into story 1, "half the story", "scariest part", recap
  ...MOVES.filter((m) => [15.15, 48.25, 68.1, 93.6].includes(m.start)).map((m): Sfx => ({at: Math.max(0, (m.start + m.end) / 2 - WPEAK), f: 'whoosh', db: -13, dur: 1.6})),
  {at: 6.28 - 0.23, f: 'hit', db: -8, dur: 1.4},
  {at: 27.32 - 0.23, f: 'hit', db: -8, dur: 1.4},
  {at: 46.28 - 0.23, f: 'hit', db: -6, dur: 1.4},
  {at: 48.52 - 0.23, f: 'hit', db: -2, dur: 1.6},
  {at: 53.96 - 0.23, f: 'hit', db: -8, dur: 1.4},
  {at: 69.26 - 0.23, f: 'hit', db: 0, dur: 1.8},
  {at: 92.52 - 0.23, f: 'hit', db: -6, dur: 1.4},
  {at: 100.78 - 0.11, f: 'braam', db: -4, dur: 3.4},
];
const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/ep1216/${s.f}.mp3`)}
            volume={(f) => {
              // SFX bed well under Jay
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
const KEYS = ['shocked', 'west.', 'putin', 'zelensky', 'invited.', 'ceasefire,', 'four', 'machine.', 'florida.', 'g20', 'doral', 'video', 'invasion', 'not', 'invited.', 'russia', 'lavrov,', 'musk.', 'objected.', 'merz', 'like.', 'half', 'spoken', '24th', '26th,', 'violation.', 'ready,', 'scariest', 'intelligence', 'missiles.', 'china', 'drone', 'korea', 'tonight,', 'xi', 'jinping.', '10th.', 'signed', 'table,', 'christmas,', 'arming', 'save', 'comments.'];
const CARD_G20 = {outlet: 'NBC News', date: '14 DEC 2026', variant: 'dark' as const, text: 'Trump hosts Xi, Modi and other world leaders in Florida, Putin to appear virtually'};
const CARD_DINNER = {outlet: 'NBC News', date: '15 DEC 2026', variant: 'dark' as const, text: 'Trump chides world leaders at G20 dinner as U.S. officials enjoy warm drink with Putin’s top diplomat'};
const CARD_CEASE = {outlet: 'ABC News', date: '14 DEC 2026', variant: 'dark' as const, text: 'At G20, Trump announces Christmas ceasefire between Russia, Ukraine'};
const CARD_AXIS = {outlet: 'The National', date: '14 DEC 2026', variant: 'dark' as const, text: 'Iran war shows growing military alliance between Nato’s rivals'};
const CARD_XI = {outlet: 'Reuters · Yahoo Finance', date: '15 DEC 2026', variant: 'dark' as const, text: 'Trump, Xi take centre stage at G20 as trade truce nears expiry'};

export const EP1216_SECONDS = 105.2;

export const ep1216: Episode = {
  title: 'DeSanta News · 16 Dec 2026 · Trump shocked the West',
  date: '16 DEC 2026',
  duration: EP1216_SECONDS,
  audio: 'voice/ep1216/jay.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.3,
  openerPins: [],
  outroStart: 999,
  words: wordsFromTranscript(transcript, KEYS),
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: 3.0, line1: 'TRUMP', block: 'SHOCKED', sub: 'THE ENTIRE WEST'},
    {type: 'hookTitle', at: 100.18, until: 105.2, line1: 'SHOCK', block: 'OR SAVE?', sub: 'TELL ME IN THE COMMENTS'},
  ],
  markers: [
    {type: 'flash', at: 0.52},
    {type: 'flash', at: 48.52},
    {type: 'flash', at: 69.26},
  ],
  stories: [
    {
      id: 'g20',
      start: 15.6,
      end: 32.95,
      headline: {...CARD_G20, highlight: {start: 17.4, end: 25.2}},
      media: [
        {kind: 'video', src: 'media/clips/e6doral.mp4', label: 'G20 leaders at Trump’s Doral resort', tag: 'BBC NEWS · TODAY', from: 15.6, to: 20.6, muted: true},
        {kind: 'video', src: 'media/clips/e6putinscreen.mp4', label: 'Putin addresses the G20 by video', tag: 'AFP · TODAY', from: 20.6, to: 26.2, muted: true},
        {kind: 'video', src: 'media/clips/e6putinroom.mp4', label: 'Leaders watch Putin’s video address', tag: 'AFP · TODAY', from: 26.2, to: 32.95, muted: true},
      ],
    },
    {
      id: 'dinner',
      start: 33.4,
      end: 48.25,
      headline: {...CARD_DINNER, highlight: {start: 33.6, end: 47.6}},
      media: [
        {kind: 'video', src: 'media/clips/e6lavplane.mp4', label: 'Russian delegation lands in Miami', tag: 'HINDUSTAN TIMES · REPORT', from: 33.4, to: 39.8, muted: true},
        {kind: 'video', src: 'media/clips/e6meloni.mp4', label: 'European leaders at the G20', tag: 'BBC NEWS · TODAY', from: 39.8, to: 43.6, muted: true},
        {kind: 'video', src: 'media/clips/e6fewlike.mp4', label: 'Trump’s G20 dinner speech', tag: 'AP · TODAY', from: 43.6, to: 48.25, muted: true},
      ],
    },
    {
      id: 'cease',
      start: 49.4,
      end: 67.4,
      headline: {...CARD_CEASE, highlight: {start: 50.5, end: 60.3}},
      media: [
        {kind: 'video', src: 'media/clips/e6trumptable.mp4', label: 'Trump at the G20 table', tag: 'BBC NEWS · TODAY', from: 49.4, to: 62.4, muted: true},
        {kind: 'video', src: 'media/clips/e6putinbbc.mp4', label: 'Putin’s address to the summit', tag: 'BBC NEWS · TODAY', from: 62.4, to: 67.4, muted: true},
      ],
    },
    {
      id: 'axis',
      start: 70.0,
      end: 83.5,
      headline: {...CARD_AXIS, highlight: {start: 72.8, end: 82.8}},
      media: [
        {kind: 'video', src: 'media/clips/e5knighton.mp4', label: 'UK military chief at RUSI', tag: 'SKY NEWS · REPORT', from: 70.0, to: 78.0, muted: true},
        {kind: 'video', src: 'media/clips/e5drones.mp4', label: 'Russian production of Iran-designed drones', tag: 'DEFENSE NEWS · FILE', from: 78.0, to: 83.5, muted: true},
      ],
    },
    {
      id: 'xi',
      start: 84.1,
      end: 93.3,
      headline: {...CARD_XI, highlight: {start: 89.4, end: 93.2}},
      media: [
        {kind: 'video', src: 'media/clips/e6xitable2.mp4', label: 'Xi and Trump at the G20 table', tag: 'BBC NEWS · TODAY', from: 84.1, to: 89.1, muted: true},
        {kind: 'video', src: 'media/clips/e6xitable.mp4', label: 'Xi and Trump at the G20 table', tag: 'BBC NEWS · TODAY', from: 89.1, to: 93.3, muted: true},
      ],
    },
  ],
};

// ================================================================ recap cards on the keywords
const RecapStack: React.FC<{t: number; ats: number[]; until: number}> = ({t, ats, until}) => {
  const a = life(t, ats[0] - 0.1, until, 0.2, 0.35);
  if (a <= 0) return null;
  const cards = [CARD_G20, CARD_CEASE, CARD_AXIS];
  const rot = [-2.2, 1.6, -0.8];
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: 'rgba(0,0,0,.4)'}} />
      {cards.map((c, i) => {
        const p = easeOut(prog(t, ats[i], ats[i] + 0.35));
        if (p <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 191, top: 700 + i * 250, opacity: p, transform: `translateY(${80 * (1 - p)}px) rotate(${rot[i] * p}deg) scale(0.9)`, filter: `blur(${10 * (1 - p)}px)`}}>
            <HeadlineCard d={{...c, at: ats[i], highlight: {start: ats[i], end: ats[i] + 0.5}}} t={t} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ================================================================ composition
const kicks = [
  {at: 0.52, amp: 6},
  {at: 48.52, amp: 5},
  {at: 69.26, amp: 7},
  {at: 92.52, amp: 4},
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
const BLOC: [string, LonLat][] = [
  ['RU', MOSCOW],
  ['IR', TEHRAN],
  ['CN', BEIJING],
  ['KP', PYONGYANG],
];
const P = (n: string) => `media/photos/${n}.jpg`;

export const Ep1216: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1216;
  const t = frame / fps;
  const cam = cameraAt(t, e.camera);
  const sh = shake(t);

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: 'saturate(0.89) brightness(0.89) contrast(1.08)'}}>
          <Earth cam={cam} t={t} />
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
          </defs>
          <V2Defs />

          {/* HOOK + PREVIEW A: US blue, Russia red on "shocked", Putin's video link to Florida */}
          <AllyFill cam={cam} t={t} iso="US" at={0.05} until={7.35} />
          <AdversaryFill cam={cam} t={t} iso="RU" at={0.52} until={7.35} />
          {at(t, 3.0, 7.6) ? (
            <>
              <DashedLink cam={cam} t={t} from={MOSCOW} to={DORAL} at={3.3} until={7.35} color="#FF4B5C" />
              <AllyFill cam={cam} t={t} iso="UA" at={5.02} until={7.35} />
            </>
          ) : null}
          {/* PREVIEW B: ceasefire Russia–Ukraine */}
          {at(t, 7.4, 11.2) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={7.7} until={10.95} />
              <AllyFill cam={cam} t={t} iso="UA" at={7.7} until={10.95} />
            </>
          ) : null}
          {/* PREVIEW C: four countries, one war machine */}
          {at(t, 11.2, 15.4) ? (
            <>
              {BLOC.map(([iso], i) => (
                <AdversaryFill key={iso} cam={cam} t={t} iso={iso} at={12.52 + i * 0.16} until={15.15} />
              ))}
              <Flow cam={cam} t={t} from={TEHRAN} to={MOSCOW} at={13.66} until={15.15} color="#FF4B5C" />
              <Flow cam={cam} t={t} from={BEIJING} to={MOSCOW} at={13.8} until={15.15} color="#FF4B5C" />
              <Flow cam={cam} t={t} from={PYONGYANG} to={MOSCOW} at={13.94} until={15.15} color="#FF4B5C" />
            </>
          ) : null}

          {/* 1 · FLORIDA */}
          {at(t, 15.4, 20.8) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={15.6} until={20.45} />
            </>
          ) : null}
          {at(t, 20.5, 33.4) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={20.5} until={33.0} />
              <AdversaryFill cam={cam} t={t} iso="RU" at={20.72} until={33.0} />
              <DashedLink cam={cam} t={t} from={MOSCOW} to={DORAL} at={22.66} until={33.0} color="#FF4B5C" />
              <AllyFill cam={cam} t={t} iso="UA" at={26.28} until={33.0} />
            </>
          ) : null}
          {/* Florida close-ups: the US stays blue in every US frame */}
          {at(t, 33.2, 39.8) ? <AllyFill cam={cam} t={t} iso="US" at={33.3} until={39.35} /> : null}
          {at(t, 44.0, 48.7) ? <AllyFill cam={cam} t={t} iso="US" at={44.1} until={48.25} /> : null}
          {at(t, 39.4, 44.2) ? (
            <>
              {['FR', 'IT', 'PL', 'GB', 'ES', 'NL', 'BE', 'AT'].map((iso, i) => (
                <AllyFill key={iso} cam={cam} t={t} iso={iso} at={39.92 + i * 0.05} until={43.75} />
              ))}
              <FlagSticker cam={cam} t={t} iso="DE" at={41.74} until={43.75} />
              <AdversaryFill cam={cam} t={t} iso="RU" at={40.0} until={43.75} />
              <DashedLink cam={cam} t={t} from={BERLIN} to={MOSCOW} at={42.44} until={43.75} color="#FFD23F" bend={0.15} />
            </>
          ) : null}

          {/* 2 · CEASEFIRE */}
          {at(t, 48.6, 53.2) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={49.0} until={52.75} />
              <AdversaryFill cam={cam} t={t} iso="RU" at={49.0} until={52.75} />
              <DashedLink cam={cam} t={t} from={DORAL} to={MOSCOW} at={51.32} until={52.75} />
            </>
          ) : null}
          {at(t, 52.8, 68.4) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={53.08} until={68.1} />
              <AllyFill cam={cam} t={t} iso="UA" at={53.54} until={68.1} />
              <Alarm cam={cam} t={t} pos={MOSCOW} at={61.62} until={64.4} />
            </>
          ) : null}

          {/* 3 · THE WAR MACHINE */}
          {at(t, 69.0, 84.0) ? (
            <>
              <AdversaryFill cam={cam} t={t} iso="RU" at={69.9} until={83.5} />
              <FlagSticker cam={cam} t={t} iso="GB" at={73.22} until={83.5} />
              <AdversaryFill cam={cam} t={t} iso="IR" at={75.8} until={83.5} />
              <Flow cam={cam} t={t} from={MOSCOW} to={TEHRAN} at={76.3} until={83.5} color="#FF4B5C" />
              <AdversaryFill cam={cam} t={t} iso="CN" at={78.5} until={83.5} />
              <Flow cam={cam} t={t} from={BEIJING} to={MOSCOW} at={79.44} until={83.5} color="#FF4B5C" drones />
              <AdversaryFill cam={cam} t={t} iso="KP" at={81.4} until={83.5} />
              <Flow cam={cam} t={t} from={PYONGYANG} to={MOSCOW} at={81.86} until={83.5} color="#FF4B5C" />
            </>
          ) : null}
          {at(t, 83.6, 94.0) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={84.0} until={93.6} />
              <TravelStreak cam={cam} t={t} from={BEIJING} to={DORAL} at={86.02} />
            </>
          ) : null}

          {/* RECAP */}
          {at(t, 94.0, 100.2) ? (
            <>
              <AllyFill cam={cam} t={t} iso="US" at={94.16} until={99.7} />
              {BLOC.map(([iso], i) => (
                <AdversaryFill key={iso} cam={cam} t={t} iso={iso} at={97.8 + i * 0.12} until={99.7} />
              ))}
            </>
          ) : null}
          {/* LOOP */}
          <AllyFill cam={cam} t={t} iso="US" at={100.18} until={105.2} />
          <AdversaryFill cam={cam} t={t} iso="RU" at={100.78} until={105.2} />
        </svg>

        {/* ---------- HTML layer on the map: portraits, pins, tags ---------- */}
        <>
          {at(t, 3.0, 7.6) ? <Tag cam={cam} t={t} pos={[30, 47]} text="NOT INVITED" at={6.28} until={7.35} /> : null}
          {at(t, 7.4, 11.2) ? <Tag cam={cam} t={t} pos={[33, 46.5]} text="CHRISTMAS CEASEFIRE" sub="ANNOUNCED AT THE G20" at={8.68} until={10.95} /> : null}
          {at(t, 11.2, 15.4) ? <Tag cam={cam} t={t} pos={[78, 30]} text="ONE WAR MACHINE?" at={14.16} until={15.15} /> : null}
          {at(t, 15.4, 20.8) ? <Pin cam={cam} t={t} pos={DORAL} title="G20 SUMMIT" sub="TRUMP NATIONAL DORAL · MIAMI" at={19.12} until={20.45} /> : null}
          {at(t, 20.5, 33.4) ? (
            <>
              <Tag cam={cam} t={t} pos={[-45, 40]} text="BY VIDEO" sub="DEFENDS THE INVASION" at={23.14} until={26.2} />
              <Tag cam={cam} t={t} pos={[-62, 33]} text="“NOT A MEMBER OF THE G20”" sub="TRUMP ON ZELENSKY" at={30.2} until={33.0} />
            </>
          ) : null}
          {at(t, 33.4, 39.6) ? <Tag cam={cam} t={t} pos={[-78.3, 25.4]} text="+ VANCE · ELON MUSK" at={36.86} until={39.35} /> : null}
          {at(t, 39.4, 44.2) ? (
            <>
              <Tag cam={cam} t={t} pos={[2, 46]} text="EUROPE OBJECTS" at={40.4} until={43.75} />
              <Tag cam={cam} t={t} pos={[24, 54]} text="MERZ HITS BACK" at={42.44} until={43.75} />
            </>
          ) : null}
          {at(t, 44.2, 48.6) ? <Pin cam={cam} t={t} pos={PALM_BEACH} title="G20 DINNER" sub="PALM BEACH, FLORIDA" at={44.34} until={48.25} /> : null}
          {at(t, 52.8, 68.4) ? (
            <>
              <Tag cam={cam} t={t} pos={[43, 54.5]} text="WILL ANSWER ANY VIOLATION" sub="RUSSIA" at={62.36} until={64.4} />
              <Tag cam={cam} t={t} pos={[26.5, 47.2]} text="READY — IF RUSSIA IS" sub="ZELENSKY" at={66.0} until={68.1} />
            </>
          ) : null}
          {at(t, 69.0, 84.0) ? (
            <>
              <Tag cam={cam} t={t} pos={[44, 44]} text="MISSILE INTELLIGENCE" at={76.94} until={83.5} />
              <Tag cam={cam} t={t} pos={[82, 49]} text="DRONE PARTS" at={80.18} until={83.5} />
              <Tag cam={cam} t={t} pos={[106, 57]} text="SAME ALLIANCE" at={82.54} until={83.5} />
            </>
          ) : null}
        </>
        {at(t, 3.0, 7.6) ? <MapPortrait cam={cam} t={t} pos={MOSCOW} src={P('putin')} name="Vladimir Putin" role="BY VIDEO LINK" at={3.02} until={7.35} side="right" /> : null}
        {at(t, 3.0, 7.6) ? <MapPortrait cam={cam} t={t} pos={KYIV} src={P('zelensky')} name="Zelensky" role="NOT INVITED" at={5.02} until={7.35} grey={0.6} /> : null}
        {at(t, 11.2, 15.4) ? <FlagPole cam={cam} t={t} iso="RU" name="RUSSIA" pos={MOSCOW} at={12.6} until={15.15} /> : null}
        {at(t, 20.5, 33.4) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={MOSCOW} src={P('putin')} name="Vladimir Putin" role="SANCTIONED BY THE WEST" at={20.72} until={33.0} side="right" />
            <MapPortrait cam={cam} t={t} pos={KYIV} src={P('zelensky')} name="Zelensky" role="NOT INVITED" at={26.28} until={33.0} grey={0.6} />
            <MapPortrait cam={cam} t={t} pos={DORAL} src={P('trump')} name="Donald Trump" role="G20 HOST" at={28.48} until={33.0} />
          </>
        ) : null}
        {at(t, 33.4, 39.6) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={DORAL} src={P('lavrov')} name="Sergei Lavrov" role="PUTIN’S TOP DIPLOMAT" at={35.32} until={39.35} side="right" size={1.25} />
            <MapPortrait cam={cam} t={t} pos={PALM_BEACH} src={P('trump')} name="Donald Trump" role="US PRESIDENT" at={36.04} until={39.35} size={1.25} />
            <MapPortrait cam={cam} t={t} pos={FORT_MYERS} src={P('rubio')} name="Marco Rubio" role="SECRETARY OF STATE" at={37.6} until={39.35} side="right" size={1.1} />
          </>
        ) : null}
        {at(t, 39.4, 44.2) ? (
          <>
            <FlagPole cam={cam} t={t} iso="IT" name="ITALY" pos={ROME} at={40.2} until={43.75} />
            <FlagPole cam={cam} t={t} iso="DE" name="GERMANY · MERZ" pos={BERLIN} at={41.74} until={43.75} side="right" />
          </>
        ) : null}
        {at(t, 44.2, 48.6) ? <MapPortrait cam={cam} t={t} pos={PALM_BEACH} src={P('trump')} name="Donald Trump" role="AT THE G20 DINNER" at={45.04} until={46.2} side="right" size={1.25} /> : null}
        <AlertPlate t={t} at={46.28} until={48.25} x={540} y={480} text="“A FEW OF THEM I DO NOT LIKE”" sub="TRUMP TO G20 LEADERS" />
        {at(t, 48.6, 53.2) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={DORAL} src={P('trump')} name="Donald Trump" role="“JUST SPOKE WITH PUTIN”" at={50.46} until={52.75} />
            <MapPortrait cam={cam} t={t} pos={MOSCOW} src={P('putin')} name="Vladimir Putin" at={52.22} until={52.75} side="right" />
          </>
        ) : null}
        <StampPlate t={t} at={53.96} until={58.3} x={600} y={470} text="CEASEFIRE" color="#3FA9FF" />
        <CounterPlate t={t} at={55.54} until={60.9} x={300} y={650} value={24} prefix="DEC " suffix="–26" label="CHRISTMAS PAUSE" sub="+ NEW YEAR · ORTHODOX CHRISTMAS" />
        {at(t, 52.8, 68.4) ? <MapPortrait cam={cam} t={t} pos={KYIV} src={P('zelensky')} name="Zelensky" role="UKRAINE" at={64.56} until={68.1} /> : null}
        {at(t, 69.0, 84.0) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={MOSCOW} src={P('putin')} name="Vladimir Putin" role="TALKED PEACE ON SCREEN" at={70.74} until={74.9} side="right" />
            <FlagPole cam={cam} t={t} iso="GB" name="UK MILITARY CHIEF" pos={LONDON} at={73.22} until={83.5} />
          </>
        ) : null}
        {at(t, 83.6, 94.0) ? (
          <>
            <MapPortrait cam={cam} t={t} pos={PALM_BEACH} src={P('trump')} name="Donald Trump" at={84.68} until={92.4} size={1.25} />
            <MapPortrait cam={cam} t={t} pos={DORAL} src={P('xi')} name="Xi Jinping" role="CHINA" at={88.32} until={92.4} side="right" size={1.25} />
          </>
        ) : null}
        <CounterPlate t={t} at={90.96} until={93.6} x={300} y={470} value={10} prefix="JAN " label="TRADE TRUCE ENDS" />
        <StampPlate t={t} at={92.52} until={93.6} x={620} y={600} text="NO DEAL YET" />
        <EdgePulse t={t} at={48.52} />
        <EdgePulse t={t} at={69.26} strength={1.3} />
      </AbsoluteFill>

      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      <RecapStack t={t} ats={[94.16, 95.94, 97.8]} until={99.9} />
      <Overlays t={t} overlays={e.overlays ?? []} />
      <CutoutPair t={t} from={0} until={3.0} hit={0.52} />
      <CutoutPair t={t} from={100.18} until={105.2} hit={100.78} />
      <Captions t={t} words={e.words} />
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
      <SfxTrack />
    </AbsoluteFill>
  );
};
