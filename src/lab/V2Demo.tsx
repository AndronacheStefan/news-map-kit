/**
 * LAB: ~24 s demo of the v2 rules (skill desanta-news-video-v2). Not part of the approved skill.
 * Story: AP, 14 Dec 2026, "Russia likely to escalate attacks on Ukraine, avoid war with NATO: UK intelligence"
 * (Jill Lawless). Numbers (120 Zircon, +42 % ballistic) are from Gen. Knighton's RUSI speech as reported by AP.
 * Missile routes and launch points are ILLUSTRATIVE; nothing else is invented.
 *
 * Treatment choices (map-rules.md):
 *   UK      = the actor/speaker of the story       → FlagSticker + FlagPole
 *   Russia  = the aggressor                         → AdversaryFill (stays on), FlagPole on top
 *   Ukraine = the country being hit, story subject  → FlagSticker on its name, missiles + fan arcs
 *   Europe  = the group being targeted ("across Europe") → BlocFill
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vignettes} from '../components/Brand';
import {Captions} from '../components/Captions';
import {HeadlineCard, MediaCard} from '../components/Cards';
import {Earth} from '../components/Globe';
import {FONT, useFonts} from '../components/fonts';
import {clamp, easeOut, easeOutBack, prog} from '../lib/anim';
import {cameraAt, H, W} from '../lib/geo';
import type {CameraKey, LonLat, MediaItem} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import words from '../episodes/v2-demo.words.json';
import {
  AdversaryFill,
  AlertPlate,
  BlocFill,
  cardStyle,
  EdgePulse,
  FanArcs,
  FlagPole,
  FlagSticker,
  Missile,
  Pin,
  CounterPlate,
  TravelStreak,
  V2Defs,
} from '../v2/Treatments';

export const V2_DEMO_SECONDS = 23.8;

// ---------------------------------------------------------------- places
const LONDON: LonLat = [-0.13, 51.5];
const KYIV: LonLat = [30.52, 50.45];
const MOSCOW: LonLat = [37.62, 55.75];
const UA_CITIES: LonLat[] = [KYIV, [36.23, 49.99], [35.05, 48.46], [30.73, 46.48], [35.14, 47.84], [24.03, 49.84]];
const LAUNCH: LonLat[] = [
  [39.8, 47.6],
  [38.2, 51.9],
  [36.5, 44.2],
];
const BELGOROD: LonLat = [36.6, 50.6];
const FAN_TO: LonLat[] = [[36.23, 49.99], [34.8, 50.91], [34.55, 49.59], [35.05, 48.46], KYIV];
const EUROPE = ['PT', 'ES', 'FR', 'BE', 'NL', 'LU', 'IE', 'DE', 'DK', 'NO', 'IT', 'CH', 'AT', 'CZ', 'SE', 'PL', 'SK', 'SI', 'HR', 'HU', 'FI', 'EE', 'LV', 'LT', 'RO', 'BA', 'RS', 'ME', 'AL', 'MK', 'BG', 'GR', 'MD'];

// ---------------------------------------------------------------- camera: holds + ~0.8 s eased moves at the word that names the place
const CAMERA: CameraKey[] = [
  {t: 0, lon: 14, lat: 47, span: 82},
  {t: 1.25, lon: 6, lat: 50, span: 68},
  {t: 2.0, lon: -2.8, lat: 54.3, span: 17},
  {t: 3.05, lon: -2.6, lat: 54.2, span: 16},
  {t: 3.85, lon: 21, lat: 52.5, span: 50},
  {t: 5.65, lon: 22, lat: 52.5, span: 48},
  {t: 6.45, lon: 35.2, lat: 48.7, span: 21},
  {t: 14.3, lon: 35.4, lat: 48.8, span: 19.5},
  // story-change transition: pull back to the globe, rotate, land (~1.1 s)
  {t: 14.85, lon: 22, lat: 50, span: 62},
  {t: 15.45, lon: 16, lat: 50, span: 50},
  {t: 23.8, lon: 16.5, lat: 50, span: 46},
];

// ---------------------------------------------------------------- cards
const HEADLINE = 'Russia likely to escalate attacks on Ukraine, avoid war with NATO: UK intelligence';
const H1 = 45; // "Russia likely to escalate attacks on Ukraine,"
/** Two highlighter passes synced to the voice: escalation (2.9–5.6), then the NATO / intelligence half (14.8–16.4). */
const hiChars = (t: number) => (t < 14.6 ? H1 * prog(t, 2.9, 5.6) : H1 + (HEADLINE.length - H1) * prog(t, 14.8, 16.4));

// Real footage only in the media card (user rule): numbers go on the map as CounterPlates.
const MEDIA_A: MediaItem[] = [
  {kind: 'video', src: 'media/clips/e5knighton.mp4', label: 'UK armed forces chief at RUSI', tag: 'SKY NEWS · REPORT', from: 1.55, to: 5.75, muted: true},
  {kind: 'video', src: 'media/clips/strikes1.mp4', label: 'Aftermath of Russian strikes', tag: 'UATV · FILE 11 DEC', from: 5.75, to: 10.0, muted: true, startFrom: 2},
  {kind: 'video', src: 'media/clips/strikes2.mp4', label: 'Fires after Russian strikes', tag: 'UATV · FILE 11 DEC', from: 10.0, to: 14.35, muted: true, startFrom: 2},
];
const MEDIA_B: MediaItem[] = [
  {kind: 'video', src: 'media/clips/e5knighton.mp4', label: 'Gen. Knighton · London', tag: 'SKY NEWS · REPORT', from: 14.75, to: 18.75, muted: true, startFrom: 4.0},
  {kind: 'video', src: 'media/clips/e2putin.mp4', label: 'Vladimir Putin', tag: 'NBC NEWS · FILE', from: 18.75, to: 23.55, muted: true, startFrom: 1},
];

const CardColumn: React.FC<{t: number}> = ({t}) => {
  const STORY = {from: 1.35, to: 23.55};
  const block = (from: number, to: number, el: React.ReactNode) => (t >= from && t <= to ? <div style={cardStyle(t, from, to)}>{el}</div> : null);
  return (
    <div style={{position: 'absolute', left: (1080 - 698) / 2, top: 785, width: 698, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      {block(
        STORY.from,
        STORY.to,
        <HeadlineCard d={{outlet: 'Associated Press', date: '14 DEC 2026', text: HEADLINE, highlight: {start: -2, end: -1, chars: hiChars(t)}}} t={t} />,
      )}
      {block(1.55, 14.35, <MediaCard items={MEDIA_A} t={t} />)}
      {block(14.75, 23.55, <MediaCard items={MEDIA_B} t={t} />)}
    </div>
  );
};

// ---------------------------------------------------------------- hook title (no captions under it)
const HookTitle: React.FC<{t: number}> = ({t}) => {
  if (t > 1.3) return null;
  const k = easeOutBack(prog(t, 0, 0.3));
  const out = easeOut(prog(t, 1.02, 1.3));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - out, filter: `blur(${14 * out}px)`, transform: `scale(${0.92 + 0.08 * k})`}}>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 104, letterSpacing: -2, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,.8)', lineHeight: 1}}>BREAKING</div>
      <div style={{marginTop: 10, background: '#D7142B', padding: '6px 22px 4px', fontFamily: FONT.sans, fontWeight: 800, fontSize: 64, letterSpacing: 1, color: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}>RUSSIA · UKRAINE · NATO</div>
      <div style={{marginTop: 14, fontFamily: FONT.mono, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: '#dfe3ea'}}>DESANTA NEWS · 15 DEC 2026</div>
    </div>
  );
};

// ---------------------------------------------------------------- SFX (Epidemic Sound, downloaded for this demo only)
type Sfx = {at: number; f: string; db?: number; ss?: number; dur?: number};
const WP = 0.98; // whoosh peak in file
const SFX: Sfx[] = [
  {at: 0, f: 'hit', db: -2, dur: 2.6},
  {at: 1.62 - WP, f: 'whoosh', db: 0, dur: 2.2},
  {at: 3.45 - WP, f: 'whoosh', db: -4, dur: 2.2},
  {at: 6.05 - WP, f: 'whoosh', db: -2, dur: 2.2},
  {at: 6.0, f: 'missile', db: -3, dur: 2.4},
  {at: 7.5, f: 'boom', db: 0, ss: 5.2, dur: 2.8},
  {at: 11.1, f: 'missile', db: -9, ss: 0.2, dur: 1.4},
  {at: 14.85 - WP, f: 'whoosh', db: 2, dur: 2.4},
  {at: 17.8, f: 'siren', db: 6, ss: 4.6, dur: 2.4},
  {at: 22.4, f: 'hit', db: -1, dur: 1.4},
];
const SfxTrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio
            src={staticFile(`sfx/v2demo/${s.f}.mp3`)}
            trimBefore={s.ss ? Math.round(s.ss * fps) : undefined}
            volume={(f) => {
              const g = Math.pow(10, (s.db ?? 0) / 20) * 0.17;
              return s.dur ? g * clamp((s.dur * fps - f) / (0.35 * fps)) : g;
            }}
          />
        </Sequence>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- words
const KEYS = ["britain's", 'putin', 'escalating', 'russia', 'fired', 'one', 'hundred', 'twenty', 'zircon', 'hypersonic', 'ukraine', 'ballistic', 'forty-two', 'percent', 'british', 'intelligence', 'moscow', 'sabotage', 'cyberattacks', 'europe', 'war'];
const WORDS = wordsFromTranscript(words as any, KEYS).filter((w) => w.start >= 1.2);

const at = (t: number, a: number, b: number) => t >= a && t <= b;

export const V2Demo: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t, CAMERA);
  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{filter: 'saturate(0.8) brightness(0.8) contrast(1.08)'}}>
        <Earth cam={cam} t={t} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <V2Defs />
        {/* Europe (bloc) under everything else */}
        <BlocFill cam={cam} t={t} isos={EUROPE} at={20.16} />
        {/* aggressor stays on from "Putin" to the end */}
        <AdversaryFill cam={cam} t={t} iso="RU" at={3.25} />
        {/* actor / subject flags */}
        <FlagSticker cam={cam} t={t} iso="GB" at={1.38} />
        {/* target of the action: on screen as the camera lands, BEFORE the first missile (user feedback) */}
        <FlagSticker cam={cam} t={t} iso="UA" at={6.1} until={14.45} />
        {/* Zircon wave on "fired" (illustrative routes) */}
        {at(t, 6.2, 11.2)
          ? UA_CITIES.map((c, i) => <Missile key={i} cam={cam} t={t} from={LAUNCH[i % 3]} to={c} at={6.45 + i * 0.16} dur={1.05 + (i % 3) * 0.12} until={11.0} bend={0.2 + (i % 2) * 0.1} />)
          : null}
        {/* ballistic: red dashed fan on "ballistic" */}
        <FanArcs cam={cam} t={t} from={BELGOROD} to={FAN_TO} at={11.12} until={14.4} />
        {/* transition streak: old location → new one while the camera flies */}
        <TravelStreak cam={cam} t={t} from={KYIV} to={LONDON} at={14.4} dur={1.0} />
      </svg>

      {/* labels: each on the word that names it */}
      <FlagPole cam={cam} t={t} iso="GB" name="UNITED KINGDOM" pos={[-1.6, 52.6]} at={1.45} until={3.1} />
      <FlagPole cam={cam} t={t} iso="RU" name="RUSSIA" pos={[44, 55.5]} at={3.3} until={5.7} />
      <FlagPole cam={cam} t={t} iso="UA" name="UKRAINE" pos={[31.2, 49.2]} at={6.2} until={14.4} />
      <FlagPole cam={cam} t={t} iso="GB" name="UNITED KINGDOM" pos={[-1.6, 52.6]} at={14.95} />
      {/* numbers on the map, never in place of the footage */}
      <CounterPlate t={t} at={6.72} count={0.95} until={11.0} x={790} y={560} value={120} label="ZIRCON MISSILES" sub="HYPERSONIC · FIRED IN 2026" />
      <CounterPlate t={t} at={11.95} count={0.8} until={14.35} x={790} y={560} value={42} prefix="+" suffix="%" label="BALLISTIC ATTACKS" sub="SHORT-RANGE · 2026" />
      <Pin cam={cam} t={t} pos={MOSCOW} title="KREMLIN" sub="MOSCOW" at={16.16} left />
      <AlertPlate t={t} at={17.96} text="SABOTAGE · CYBERATTACKS" sub="ACROSS EUROPE" x={610} y={500} />
      <AlertPlate t={t} at={20.88} text="BELOW THE THRESHOLD OF WAR" x={540} y={705} />

      <EdgePulse t={t} at={6.32} dur={1.7} />
      <EdgePulse t={t} at={17.96} dur={1.4} strength={0.8} />
      <EdgePulse t={t} at={22.48} dur={1.32} />
      <Vignettes />
      <CardColumn t={t} />
      <HookTitle t={t} />
      <Captions t={t} words={WORDS} />
      <Audio src={staticFile('voice/v2-demo/jay.mp3')} />
      <SfxTrack />
    </AbsoluteFill>
  );
};
