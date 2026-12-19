// 16 Dec 2026 episode · HOOK preview only (top-video structure, v2 quality).
// "Trump just shocked the entire West." · real file photo (Kremlin.ru, G20 Hamburg 2017, CC BY 4.0) over a turning globe.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vignettes} from '../components/Brand';
import {Captions} from '../components/Captions';
import {CountryLayer} from '../components/FlatMap';
import {Earth} from '../components/Globe';
import {Markers} from '../components/Markers';
import {Overlays} from '../components/Overlays';
import {FONT, useFonts} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, prog} from '../lib/anim';
import {cameraAt, FOCUS, getCountry, H, W, type Cam} from '../lib/geo';
import {life} from './ActionTest';
import type {CameraKey, Episode} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/ep1216hook.words.json';
import {AdversaryFill, pathFor, V2Defs} from '../v2/Treatments';

export const HOOK1216_SECONDS = 3.6;
const HIT = 0.66; // "shocked"

const CAMERA: CameraKey[] = [
  // whole globe, slow steady spin during the hook; the fly-in to the country starts with the preview
  {t: 0, lon: -64, lat: 30, span: 128},
  {t: 3.6, lon: -78, lat: 30, span: 128},
];

const hook: Episode = {
  title: 'DeSanta News · 16 Dec 2026 · HOOK PREVIEW',
  date: '16 DEC 2026',
  duration: HOOK1216_SECONDS,
  audio: 'voice/ep1216/hook.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.3,
  openerPins: [],
  outroStart: 999,
  words: wordsFromTranscript(transcript, ['shocked', 'west.']),
  camera: CAMERA,
  overlays: [{type: 'hookTitle', at: 0, until: 3.6, line1: 'TRUMP', block: 'SHOCKED', sub: 'THE ENTIRE WEST'}],
  markers: [{type: 'flash', at: HIT}],
  stories: [],
};

// friendly country = strong blue (user rule: good countries blue, red only for aggressors)
export const AllyFill: React.FC<{cam: Cam; t: number; iso: string; at: number; until: number}> = ({cam, t, iso, at, until}) => {
  const a = life(t, at, until, 0.25, 0.3);
  if (a <= 0) return null;
  const c = getCountry(iso);
  const d = c ? pathFor(cam)(c.feature) : null;
  if (!d) return null;
  const pulse = 0.5 + 0.5 * Math.sin((t - at) * 5);
  return (
    <g opacity={a}>
      <path d={d} fill="#1F6BFF" fillOpacity={0.5 + 0.06 * pulse} />
      <path d={d} fill="none" stroke="#5FA8FF" strokeWidth={9} strokeOpacity={0.35} filter="url(#lab-blur6)" />
      <path d={d} fill="none" stroke="#8CC4FF" strokeWidth={2.6} strokeLinejoin="round" />
    </g>
  );
};

// Trump + Putin cut out of the real photo, rising from the bottom like the reference leader cut-outs
export const CutoutPair: React.FC<{t: number; from?: number; until?: number; hit?: number}> = ({t: tt, from = 0, until = 3.6, hit = HIT}) => {
  if (tt < from || tt > until) return null;
  const t = tt - from;
  const HITL = hit - from;
  const r = easeOut(prog(t, 0.1, 0.6));
  const punch = t > HITL ? Math.exp(-(t - HITL) * 7) : 0;
  const push = easeInOut(prog(t, until - from - 0.6, until - from));
  // closer to camera: 1.4× the frame width, centred, feet under the bottom fade
  const w = 1512;
  const h = w * (800 / 1200);
  const s = (1 + 0.06 * punch) * (1 + 0.03 * clamp((t - HITL) / 3)) * (1 + 0.25 * push);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: (1080 - w) / 2,
          top: 1840 - h,
          width: w,
          height: h,
          opacity: r * (1 - push),
          transform: `translateY(${90 * (1 - r)}px) scale(${s})`,
          transformOrigin: '50% 70%',
          filter: `blur(${16 * push}px) brightness(${1 + 0.35 * punch})`,
          WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 22%)',
          maskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 22%)',
        }}
      >
        <Img src={staticFile('media/photos/hook1216/trump-putin-cut.png')} style={{width: w, height: h, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.7)) contrast(1.06)'}} />
      </div>
    </AbsoluteFill>
  );
};

type Sfx ={at: number; f: string; db?: number; dur?: number};
const SFX: Sfx[] = [
  {at: HIT - 0.11, f: 'braam', db: 0, dur: 3.0},
  {at: 2.75, f: 'whoosh', db: -4, dur: 0.85},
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

const shake = (t: number) => {
  const q = t - HIT;
  if (q < 0 || q > 0.5) return {x: 0, y: 0};
  const amp = 7 * Math.exp(-q * 9);
  return {x: amp * Math.sin(q * 60), y: amp * Math.cos(q * 51)};
};

export const Hook1216: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t, hook.camera);
  const sh = shake(t);
  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: 'saturate(0.89) brightness(0.89) contrast(1.08)'}}>
          <Earth cam={cam} t={t} />
        </AbsoluteFill>
        <CountryLayer cam={cam} t={t} markers={hook.markers} />
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <filter id="lab-blur6" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={6} />
            </filter>
          </defs>
          <V2Defs />
          <AllyFill cam={cam} t={t} iso="US" at={0.05} until={3.6} />
          <AdversaryFill cam={cam} t={t} iso="RU" at={HIT} until={3.6} />
        </svg>
        <Markers cam={cam} t={t} markers={hook.markers} fps={fps} />
      </AbsoluteFill>
      <Vignettes />
      <Overlays t={t} overlays={hook.overlays ?? []} />
      <CutoutPair t={t} />
      <Captions t={t} words={hook.words} />
      <Audio src={staticFile(hook.audio!)} />
      <SfxTrack />
    </AbsoluteFill>
  );
};
