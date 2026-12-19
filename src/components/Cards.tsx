import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {easeOut, lerp, prog, visible} from '../lib/anim';
import type {HeadlineCardData, MediaItem, Story} from '../lib/types';
import {FONT} from './fonts';

import {SAFE} from '../lib/safe';

const CARD_W = 698;
const MEDIA_W = 640;
/** Card column: centred on the frame, top low enough to leave the map free, bottom above TikTok's caption area. */
const CARDS_LEFT = (1080 - CARD_W) / 2;
const CARDS_TOP = 785;

const enter = (t: number, at: number) => easeOut(prog(t, at, at + 0.34));

const cardMotion = (inP: number, outP: number): React.CSSProperties => ({
  opacity: inP * (1 - outP),
  transform: `translateY(${30 * (1 - inP)}px) scale(${lerp(0.985, 1, inP) - 0.03 * outP})`,
  filter: `blur(${12 * (1 - inP) + 16 * outP}px)`,
});

const Strip: React.FC<{left: React.ReactNode; right: React.ReactNode; h?: number}> = ({left, right, h = 66}) => (
  <div style={{height: h, background: '#07090d', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>{left}</div>
    <div style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: 17, letterSpacing: 2.4, color: '#9aa3b2', textTransform: 'uppercase'}}>{right}</div>
  </div>
);

const OutletMark: React.FC<{name: string}> = ({name}) => (
  <div
    style={{
      width: 34,
      height: 34,
      borderRadius: 17,
      background: '#fff',
      color: '#C8102E',
      fontFamily: FONT.serif,
      fontWeight: 700,
      fontSize: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {name.trim()[0]}
  </div>
);

export const HeadlineCard: React.FC<{d: HeadlineCardData; t: number; style?: React.CSSProperties}> = ({d, t, style}) => {
  const statement = d.variant === 'statement';
  const dark = d.variant === 'dark' || statement;
  const words = d.text.split(' ');
  const total = d.highlight?.chars ?? d.text.length;
  const hp = d.highlight ? prog(t, d.highlight.start, d.highlight.end) * total : 0;
  // Counter-claim cards settle into a dimmed, desaturated state after they land.
  const dim = d.counter ? easeOut(prog(t, (d.at ?? 0) + 0.5, (d.at ?? 0) + 1.0)) : 0;
  let pos = 0;
  return (
    <div style={{width: CARD_W, flexShrink: 0, borderRadius: 14, overflow: 'hidden', boxShadow: '0 14px 40px rgba(0,0,0,.55)', ...style}}>
      {d.counter ? (
        <div style={{height: 38, background: '#C8102E', display: 'flex', alignItems: 'center', padding: '0 22px', fontFamily: FONT.mono, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: '#fff'}}>
          COUNTER-CLAIM · THE OTHER SIDE SAYS
        </div>
      ) : null}
      <div style={{filter: `grayscale(${0.85 * dim}) brightness(${1 - 0.28 * dim})`}}>
      <Strip
        left={
          <>
            <OutletMark name={d.outlet} />
            <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 27, color: '#fff', letterSpacing: 0.6, textTransform: 'uppercase'}}>{d.outlet}</span>
          </>
        }
        right={d.date}
      />
      <div style={{background: dark ? '#14161c' : '#FBFAF7', padding: '20px 24px 14px', position: 'relative'}}>
        {statement ? (
          <div style={{position: 'absolute', left: 16, top: -8, fontFamily: FONT.serif, fontWeight: 800, fontSize: 120, lineHeight: 1, color: '#FF3B4E', opacity: 0.9}}>“</div>
        ) : null}
        <div
          style={{
            fontFamily: FONT.serif,
            fontWeight: statement ? 600 : 700,
            fontStyle: statement ? 'italic' : 'normal',
            fontSize: statement ? 37 : 39,
            lineHeight: 1.22,
            color: dark ? '#F4F4F4' : '#121212',
            paddingLeft: statement ? 52 : 0,
          }}
        >
          {words.map((w, i) => {
            const a = pos;
            const b = pos + w.length + 1;
            pos = b;
            const f = Math.max(0, Math.min(1, (hp - a) / (b - a))) * 100;
            const s: React.CSSProperties = dark
              ? {backgroundImage: `linear-gradient(90deg, #FF5C74 ${f}%, #F4F4F4 ${f}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}
              : {backgroundImage: `linear-gradient(90deg, rgba(255,77,106,.42) ${f}%, rgba(255,77,106,0) ${f}%)`};
            return (
              <span key={i} style={s}>
                {w + (i < words.length - 1 ? ' ' : '')}
              </span>
            );
          })}
        </div>
        <div style={{fontFamily: FONT.mono, fontSize: 17, color: dark ? '#8a909c' : '#8b8b8b', marginTop: 12, paddingLeft: statement ? 52 : 0}}>
          {statement ? 'Official statement as published · DeSanta News card' : 'Headline as published · DeSanta News card'}
        </div>
      </div>
      </div>
    </div>
  );
};

const MediaBody: React.FC<{m: MediaItem; t: number}> = ({m, t}) => {
  const {fps} = useVideoConfig();
  const zoom = 1 + 0.06 * prog(t, m.from, m.to);
  if (m.kind === 'image') {
    return <Img src={staticFile(m.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />;
  }
  if (m.kind === 'video') {
    return (
      <Sequence from={Math.round(m.from * fps)} layout="none">
        <OffthreadVideo
          src={staticFile(m.src)}
          startFrom={Math.round((m.startFrom ?? 0) * fps)}
          muted={m.muted ?? true}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </Sequence>
    );
  }
  return null;
};

export const MediaCard: React.FC<{items: MediaItem[]; t: number; style?: React.CSSProperties}> = ({items, t, style}) => {
  const cur = items.find((m) => t >= m.from && t < m.to) ?? items[items.length - 1];
  if (cur.kind === 'person') {
    return (
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>
        <div style={{width: 230, height: 250, borderRadius: 16, border: '6px solid #fff', overflow: 'hidden', background: '#ddd', boxShadow: '0 12px 30px rgba(0,0,0,.5)'}}>
          <Img src={staticFile(cur.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        <div style={{marginTop: 10, background: '#07090d', padding: '8px 16px', textAlign: 'center'}}>
          <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 21, color: '#fff', letterSpacing: 1, textTransform: 'uppercase'}}>{cur.name}</div>
          <div style={{fontFamily: FONT.mono, fontSize: 14, color: '#9aa3b2', letterSpacing: 1.6, textTransform: 'uppercase', marginTop: 3}}>{cur.role}</div>
        </div>
      </div>
    );
  }
  const vertical = cur.kind === 'video' && cur.vertical;
  const w = vertical ? 330 : MEDIA_W;
  const h = vertical ? 520 : Math.round((MEDIA_W * 9) / 16);
  return (
    <div style={{width: w, borderRadius: 14, overflow: 'hidden', boxShadow: '0 14px 40px rgba(0,0,0,.55)', background: '#07090d', ...style}}>
      <Strip
        h={56}
        left={
          <>
            <div style={{width: 11, height: 11, borderRadius: 6, background: '#FF3B4E'}} />
            <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 21, color: '#fff', letterSpacing: 1, textTransform: 'uppercase'}}>{cur.label}</span>
          </>
        }
        right={cur.tag}
      />
      <div style={{position: 'relative', width: w, height: h, overflow: 'hidden'}}>
        {items
          .filter((m) => m.kind !== 'person')
          .map((m, i) => {
            const a = visible(t, m.from, m.to, 0.2, 0.2);
            if (a <= 0) return null;
            return (
              <div key={i} style={{position: 'absolute', inset: 0, opacity: a}}>
                <MediaBody m={m} t={t} />
              </div>
            );
          })}
      </div>
    </div>
  );
};

/** Headline card (+ optional reaction card) and media card for one story, with the blur in/out. */
export const StoryCards: React.FC<{s: Story; t: number}> = ({s, t}) => {
  if (t < s.start || t > s.end) return null;
  const out = easeOut(prog(t, s.end - 0.45, s.end - 0.05));
  const hAt = s.headline.at ?? s.start + 0.1;
  const rAt = s.reaction?.at ?? Infinity;
  const mAt = (s.media?.[0]?.from ?? Infinity) + 0.0;
  return (
    <div style={{position: 'absolute', left: CARDS_LEFT, top: CARDS_TOP, width: CARD_W, maxHeight: SAFE.bottom - CARDS_TOP, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <HeadlineCard d={s.headline} t={t} style={cardMotion(enter(t, hAt), out)} />
      {s.reaction && t >= rAt ? <HeadlineCard d={{...s.reaction}} t={t} style={cardMotion(enter(t, rAt), out)} /> : null}
      {s.media && s.media.length && t >= mAt && !(s.reaction && t >= rAt) ? (
        <MediaCard items={s.media} t={t} style={cardMotion(enter(t, Math.max(mAt, hAt + 0.13)), out)} />
      ) : null}
    </div>
  );
};
