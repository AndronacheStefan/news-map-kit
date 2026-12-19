import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeOut, prog, visible} from '../lib/anim';
import {FONT} from './fonts';
import {SAFE} from '../lib/safe';

/** Soft dark band so the title reads over bright desert or ocean. */
const TitleBackdrop: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: -120,
      height: 520,
      zIndex: -1,
      background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,.62) 35%, rgba(0,0,0,.62) 65%, rgba(0,0,0,0) 100%)',
    }}
  />
);

/** Opener title (sits under the globe so the top caption line stays free for Jay). */
export const OpenerTitle: React.FC<{t: number; end: number; date: string}> = ({t, end, date}) => {
  const a = visible(t, 0.05, end, 0.3, 0.35);
  if (a <= 0) return null;
  const sub = easeOut(prog(t, 0.35, 0.75));
  return (
    <div style={{position: 'absolute', left: SAFE.left, right: 1080 - SAFE.right, top: 1240, textAlign: 'center', opacity: a}}>
      <TitleBackdrop />
      <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 26, letterSpacing: 9, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,.8)'}}>DESANTA NEWS</div>
      <div
        style={{
          fontFamily: FONT.sans,
          fontWeight: 800,
          fontSize: 78,
          letterSpacing: -1.5,
          color: '#fff',
          marginTop: 10,
          lineHeight: 1,
          textShadow: '0 4px 20px rgba(0,0,0,.7)',
          transform: `translateY(${18 * (1 - easeOut(prog(t, 0.05, 0.4)))}px)`,
        }}
      >
        TODAY IN <span style={{color: '#FF3B4E'}}>GEOPOLITICS</span>
      </div>
      <div style={{fontFamily: FONT.mono, fontSize: 24, letterSpacing: 5, color: '#c9d1dd', marginTop: 16, opacity: sub}}>{date}</div>
    </div>
  );
};

export const OutroCard: React.FC<{t: number; start: number}> = ({t, start}) => {
  const a = easeOut(prog(t, start + 0.5, start + 0.95));
  const chip = easeOut(prog(t, start + 0.9, start + 1.3));
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', left: SAFE.left, right: 1080 - SAFE.right, top: 1240, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: a}}>
      <TitleBackdrop />
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 84, letterSpacing: -2, color: '#fff', lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,.7)'}}>
        DE<span style={{color: '#FF3B4E'}}>SANTA</span> NEWS
      </div>
      <div style={{fontFamily: FONT.mono, fontSize: 22, letterSpacing: 6, color: '#c9d1dd', marginTop: 14}}>THE DAILY GEOPOLITICS BRIEFING</div>
      <div
        style={{
          marginTop: 34,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          background: 'rgba(12,15,22,.92)',
          border: '1px solid rgba(255,255,255,.15)',
          borderRadius: 40,
          padding: '12px 14px 12px 22px',
          opacity: chip,
          transform: `translateY(${16 * (1 - chip)}px)`,
        }}
      >
        <span style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 28, color: '#fff'}}>Follow for the daily briefing</span>
        <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 24, color: '#fff', background: '#FF3B4E', borderRadius: 28, padding: '10px 22px'}}>Follow</span>
      </div>
    </div>
  );
};

export const Vignettes: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {/* Only as dark as the caption line needs; the rest of the map stays bright */}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0px, rgba(0,0,0,.3) 260px, rgba(0,0,0,0) 440px)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,.3) 0px, rgba(0,0,0,0) 300px)'}} />
  </AbsoluteFill>
);

/** Check overlay: shades where TikTok draws its UI. Turn on with --props='{"safeGuide":true}'; never in a final export. */
export const SafeGuide: React.FC = () => {
  const shade = 'rgba(255,214,0,.33)';
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: shade}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: SAFE.bottom, bottom: 0, background: shade}} />
      <div style={{position: 'absolute', left: 0, width: SAFE.left, top: SAFE.top, bottom: 1920 - SAFE.bottom, background: shade}} />
      <div style={{position: 'absolute', left: SAFE.right, right: 0, top: SAFE.top, bottom: 1920 - SAFE.bottom, background: shade}} />
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, outline: '3px dashed #FFD600'}} />
    </AbsoluteFill>
  );
};

export const ReviewBadge: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 30,
      top: 30,
      fontFamily: FONT.mono,
      fontWeight: 700,
      fontSize: 18,
      letterSpacing: 2,
      color: '#111',
      background: '#FFD21F',
      padding: '6px 10px',
      borderRadius: 4,
    }}
  >
    REVIEW CUT · NO FINAL VOICE
  </div>
);
