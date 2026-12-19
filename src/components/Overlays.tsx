import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {clamp, easeInOut, easeOut, lerp, popIn, prog, visible} from '../lib/anim';
import type {Overlay, Portrait} from '../lib/types';
import {HeadlineCard} from './Cards';
import {FONT} from './fonts';
import {SAFE, SAFE_W} from '../lib/safe';

const RED = '#FF3B4E';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

/** Cut-out (transparent PNG) or, without a photo, a flag portrait with the name. */
const HookFace: React.FC<{p: Portrait & {iso?: string}; w: number}> = ({p, w}) => {
  if (p.src) {
    // cut-out standing in front of its flag, film-poster style
    return (
      <div style={{width: w, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: w, height: w * 1.3}}>
          {p.iso ? (
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: w * 0.95, borderRadius: 18, overflow: 'hidden', border: '4px solid rgba(255,255,255,.9)', boxShadow: '0 18px 40px rgba(0,0,0,.6)'}}>
              <Img src={staticFile(`flags/${p.iso.toLowerCase()}.svg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.6) saturate(1.2)'}} />
            </div>
          ) : null}
          <Img
            src={staticFile(p.src)}
            style={{position: 'absolute', left: -w * 0.08, bottom: 4, width: w * 1.16, height: w * 1.3, objectFit: 'contain', objectPosition: 'bottom', filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.7)) contrast(1.08)'}}
          />
        </div>
        <div style={{marginTop: 10, background: '#07090d', padding: '7px 14px', fontFamily: FONT.mono, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: '#fff', textTransform: 'uppercase'}}>{p.name}</div>
      </div>
    );
  }
  return (
    <div style={{width: w, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div
        style={{
          width: w,
          height: w * 1.15,
          borderRadius: 18,
          overflow: 'hidden',
          border: '5px solid #fff',
          boxSizing: 'border-box',
          position: 'relative',
          background: '#1a1f2a',
          boxShadow: '0 18px 40px rgba(0,0,0,.6)',
        }}
      >
        {p.iso ? (
          <Img src={staticFile(`flags/${p.iso.toLowerCase()}.svg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.75)'}} />
        ) : null}
        <div
          style={{
            display: p.iso ? 'none' : 'flex',
            position: 'absolute',
            inset: 0,
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT.sans,
            fontWeight: 800,
            fontSize: w * 0.3,
            color: '#fff',
            textShadow: '0 4px 14px rgba(0,0,0,.8)',
          }}
        >
          {initials(p.name)}
        </div>
      </div>
      <div style={{marginTop: 10, background: '#07090d', padding: '7px 14px', fontFamily: FONT.mono, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: '#fff', textTransform: 'uppercase'}}>
        {p.name}
      </div>
    </div>
  );
};

/** Face-off: two cut-outs slide in from the safe edges and face each other. Photos only: no names, no VS (user's call).
 * Put the person who looks right first and the one who looks left second (no mirroring: it would flip pins and text). */
const FaceOff: React.FC<{faces: (Portrait & {iso?: string})[]; p: number; push: number}> = ({faces, p, push}) => {
  const top = 770;
  const h = SAFE.bottom - top; // ends on the bottom safe line
  const w = 440;
  return (
    <AbsoluteFill style={{opacity: 1 - push, filter: `blur(${10 * push}px)`}}>
      {/* coloured glow behind each side */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 45% 35% at 22% 72%, rgba(37,99,235,.55), rgba(0,0,0,0) 70%), radial-gradient(ellipse 45% 35% at 78% 72%, rgba(215,16,46,.55), rgba(0,0,0,0) 70%)', opacity: easeOut(prog(p, 0.3, 0.9))}} />
      {faces.map((f, i) => {
        const r = easeOut(prog(p, 0.35 + i * 0.12, 0.85 + i * 0.12));
        const left = i === 0;
        const x = left ? SAFE.left - 10 : SAFE.right - w + 10;
        const slide = (left ? -1 : 1) * 380 * (1 - r);
        return (
          <div key={i} style={{position: 'absolute', left: x, top, width: w, height: h, transform: `translateX(${slide}px) scale(${1 + 0.15 * push})`, opacity: r}}>
            <Img
              src={staticFile(f.src ?? '')}
              style={{
                // same height for both, so the heads match whatever the photo's crop
                position: 'absolute',
                bottom: 0,
                [left ? 'left' : 'right']: 0,
                height: '84%',
                width: 'auto',
                maxWidth: 'none',
                filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.7)) contrast(1.08) saturate(1.05)',
                WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 22%)',
                maskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 22%)',
              }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Red digital clock that races down from `hours`:00:00 to zero while the hook title is up. */
const Countdown: React.FC<{hours: number; p: number; len: number; push: number; top?: number}> = ({hours, p, len, push, top = 900}) => {
  const r = easeOut(prog(p, 0.1, 0.4));
  const run = easeInOut(prog(p, 0.25, Math.max(0.5, len - 0.7)));
  const secs = Math.round(hours * 3600 * (1 - run));
  const pad = (n: number) => String(n).padStart(2, '0');
  const txt = `${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}`;
  return (
    <div style={{position: 'absolute', left: SAFE.left, right: 1080 - SAFE.right, top, textAlign: 'center', opacity: r * (1 - push), transform: `scale(${(0.85 + 0.15 * r) * (1 + 0.4 * push)})`, filter: `blur(${16 * push}px)`}}>
      <div style={{display: 'inline-block', padding: '18px 34px 22px', background: 'rgba(7,9,13,.82)', border: `4px solid ${RED}`, borderRadius: 18, boxShadow: '0 0 60px rgba(255,59,78,.45)'}}>
        <span style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 132, letterSpacing: 4, color: RED, lineHeight: 1, textShadow: '0 0 28px rgba(255,59,78,.8)', fontVariantNumeric: 'tabular-nums'}}>{txt}</span>
      </div>
    </div>
  );
};

/** "WORLD WAR [III] / MAY HAVE JUST STARTED": title builds, faces rise, then the camera pushes through. */
const HookTitle: React.FC<{o: Extract<Overlay, {type: 'hookTitle'}>; t: number}> = ({o, t}) => {
  const until = o.until ?? o.at + 3;
  const p = t - o.at;
  const push = easeInOut(prog(t, until - 0.65, until));
  if (t < o.at || t > until) return null;
  const l1 = easeOut(prog(p, 0, 0.35));
  const blk = popIn(p, 0.22, 0.3);
  const line = easeOut(prog(p, 0.5, 0.9));
  const typed = Math.floor(clamp((p - 0.75) / 0.75) * o.sub.length);
  const cursor = p > 0.75 && Math.floor(p * 4) % 2 === 0 && typed < o.sub.length;
  const faces = o.faces ?? [];
  // faces row must fit the safe columns (SAFE_W) and end above TikTok's caption area
  const gap = 22;
  // title shrinks with its length so "WORLD WAR III?" still fits the safe columns
  const titleChars = o.line1.length + (o.block?.length ?? 0) + 1;
  const tfs = Math.min(100, Math.floor(SAFE_W / (titleChars * 0.66)));
  const fw = Math.min(240, Math.floor((SAFE_W - gap * (faces.length - 1)) / Math.max(1, faces.length)));
  return (
    <AbsoluteFill>
      {/* darken the bottom so the faces read */}
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,.92) 0%, rgba(0,0,0,.6) 35%, rgba(0,0,0,0) 62%)', opacity: 1 - push}} />
      <div
        style={{
          position: 'absolute',
          left: SAFE.left,
          right: 1080 - SAFE.right,
          top: 400,
          textAlign: 'center',
          transform: `scale(${1 + 0.5 * push})`,
          filter: `blur(${22 * push}px)`,
          opacity: 1 - push,
        }}
      >
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 22, opacity: l1, transform: `translateY(${30 * (1 - l1)}px)`}}>
          <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: tfs, letterSpacing: -2, color: '#fff', lineHeight: 1, textShadow: '0 6px 30px rgba(0,0,0,.8)'}}>{o.line1}</span>
          {o.block ? (
            <span
              style={{
                display: 'inline-block',
                background: '#D7102E',
                color: '#fff',
                fontFamily: FONT.sans,
                fontWeight: 800,
                fontSize: tfs,
                lineHeight: 1,
                padding: '5px 18px 8px',
                transform: `scale(${blk})`,
                boxShadow: '0 10px 40px rgba(215,16,46,.55)',
              }}
            >
              {o.block}
            </span>
          ) : null}
        </div>
        <div style={{margin: '20px auto 0', width: 680 * line, height: 8, background: RED, boxShadow: '0 0 24px rgba(255,59,78,.7)'}} />
        <div style={{marginTop: 22,fontFamily: FONT.sans, fontWeight: 800, fontSize: 50, letterSpacing: 1, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,.8)', minHeight: 70}}>
          {o.sub.slice(0, typed)}
          <span style={{opacity: cursor ? 1 : 0, color: RED}}>|</span>
        </div>
        {o.note ? (
          <div style={{marginTop: 18, fontFamily: FONT.mono, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: '#c9d1dd', opacity: easeOut(prog(p, 1.4, 1.8))}}>{o.note}</div>
        ) : null}
      </div>
      {o.faceOff && faces.length === 2 ? <FaceOff faces={faces} p={p} push={push} /> : null}
      {o.countdown ? <Countdown hours={o.countdown} p={p} len={until - o.at} push={push} top={o.faceOff ? 690 : 900} /> : null}
      <div style={{position: 'absolute', left: SAFE.left, right: 1080 - SAFE.right, top: 1110, display: o.faceOff ? 'none' : 'flex', justifyContent: 'center', alignItems: 'flex-end', gap}}>
        {faces.map((f, i) => {
          const r = easeOut(prog(p, 0.45 + i * 0.16, 0.95 + i * 0.16));
          const mid = i === Math.floor(faces.length / 2);
          // depth of field: the middle face pushes in sharp, the others blur away
          const s = 1 + push * (mid ? 0.9 : 0.35);
          const b = push * (mid ? 4 : 22);
          return (
            <div key={i} style={{opacity: r * (1 - push * (mid ? 0.6 : 1)), transform: `translateY(${220 * (1 - r)}px) scale(${s})`, filter: `blur(${b}px)`, transformOrigin: '50% 30%'}}>
              <HookFace p={f} w={fw} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Counter card: red italic serif number counts up (2 → 33 countries). */
const Stat: React.FC<{o: Extract<Overlay, {type: 'stat'}>; t: number}> = ({o, t}) => {
  const a = visible(t, o.at, o.until ?? o.at + 3, 0.3, 0.35);
  if (a <= 0) return null;
  const inP = easeOut(prog(t, o.at, o.at + 0.35));
  const v = Math.round(lerp(o.from, o.to, easeOut(prog(t, o.at + 0.25, o.at + 0.25 + (o.dur ?? 1.6)))));
  const done = t >= o.at + 0.25 + (o.dur ?? 1.6);
  const bump = done ? 1 + 0.08 * Math.max(0, 1 - (t - (o.at + 0.25 + (o.dur ?? 1.6))) / 0.25) : 1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div
        style={{
          width: 760,
          borderRadius: 18,
          background: 'rgba(9,11,16,.92)',
          border: '1px solid rgba(255,255,255,.12)',
          boxShadow: '0 20px 50px rgba(0,0,0,.6)',
          padding: '30px 40px 34px',
          textAlign: 'center',
          transform: `translateY(${30 * (1 - inP)}px)`,
          filter: `blur(${12 * (1 - inP)}px)`,
        }}
      >
        <div style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 22, letterSpacing: 5, color: '#9aa3b2', textTransform: 'uppercase'}}>{o.sub}</div>
        <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 800, fontSize: 250, lineHeight: 1.05, color: RED, transform: `scale(${bump})`, textShadow: '0 8px 40px rgba(255,59,78,.35)'}}>{v}</div>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 46, color: '#fff', textTransform: 'uppercase', letterSpacing: 1}}>{o.label}</div>
      </div>
    </div>
  );
};

/** Big number banner ("90 DAYS") with an underline that draws. */
const Banner: React.FC<{o: Extract<Overlay, {type: 'banner'}>; t: number}> = ({o, t}) => {
  const a = visible(t, o.at, o.until ?? o.at + 2.5, 0.25, 0.35);
  if (a <= 0) return null;
  const s = popIn(t, o.at, 0.35);
  const line = easeOut(prog(t, o.at + 0.3, o.at + 0.7));
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.75) 0%, rgba(0,0,0,.35) 60%, rgba(0,0,0,0) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', transform: `scale(${0.85 + 0.15 * s})`}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 140, letterSpacing: -4, color: '#fff', lineHeight: 1, textShadow: '0 8px 40px rgba(0,0,0,.8)'}}>{o.text}</div>
        <div style={{margin: '18px auto 0', width: 640 * line, height: 12, background: RED}} />
        {o.sub ? <div style={{marginTop: 24, fontFamily: FONT.mono, fontWeight: 700, fontSize: 28, letterSpacing: 5, color: '#e1e6ee', textTransform: 'uppercase'}}>{o.sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/** Black pause card ("AND IF YOU'RE / WONDERING WHY"), words drop in one by one. */
const Interstitial: React.FC<{o: Extract<Overlay, {type: 'interstitial'}>; t: number}> = ({o, t}) => {
  const a = visible(t, o.at, o.until ?? o.at + 1.8, 0.25, 0.3);
  if (a <= 0) return null;
  let k = 0;
  return (
    <AbsoluteFill style={{opacity: a, background: 'rgba(3,4,7,.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      {o.lines.map((ln, li) => (
        <div key={li} style={{display: 'flex', gap: 24}}>
          {ln.split(' ').map((w, wi) => {
            const p = easeOut(prog(t, o.at + 0.12 + k++ * 0.12, o.at + 0.42 + k * 0.12));
            return (
              <span
                key={wi}
                style={{
                  fontFamily: FONT.sans,
                  fontWeight: 800,
                  fontSize: 88,
                  lineHeight: 1.12,
                  letterSpacing: -2,
                  color: li === o.lines.length - 1 ? RED : '#fff',
                  opacity: p,
                  transform: `translateY(${-30 * (1 - p)}px)`,
                  filter: `blur(${8 * (1 - p)}px)`,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Three headline cards fan in as a recap stack. */
const Recap: React.FC<{o: Extract<Overlay, {type: 'recap'}>; t: number}> = ({o, t}) => {
  const a = visible(t, o.at, o.until ?? o.at + 3, 0.2, 0.35);
  if (a <= 0) return null;
  const rot = [-2.2, 1.6, -0.8];
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: 'rgba(0,0,0,.45)'}} />
      {o.cards.map((c, i) => {
        const p = easeOut(prog(t, o.at + i * 0.28, o.at + i * 0.28 + 0.4));
        if (p <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 191,
              top: 680 + i * 250,
              opacity: p,
              transform: `translateY(${80 * (1 - p)}px) rotate(${rot[i % 3] * p}deg) scale(${0.9})`,
              filter: `blur(${10 * (1 - p)}px)`,
              transformOrigin: '50% 50%',
            }}
          >
            <HeadlineCard d={c} t={t} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Overlays: React.FC<{t: number; overlays: Overlay[]}> = ({t, overlays}) => (
  <>
    {overlays.map((o, i) => {
      if (o.type === 'hookTitle') return <HookTitle key={i} o={o} t={t} />;
      if (o.type === 'stat') return <Stat key={i} o={o} t={t} />;
      if (o.type === 'banner') return <Banner key={i} o={o} t={t} />;
      if (o.type === 'interstitial') return <Interstitial key={i} o={o} t={t} />;
      if (o.type === 'recap') return <Recap key={i} o={o} t={t} />;
      return null;
    })}
  </>
);
