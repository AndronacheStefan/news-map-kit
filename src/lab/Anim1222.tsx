/**
 * New flat drawings for Ep1222, each on its spoken word: lights going out over the annexed regions,
 * "TOP SECRET" passes fanning out, a British flag torn in two, quake rings from an epicentre,
 * and the end screen (comment bubble + FOLLOW button that gets tapped). Simple reference style, no panels.
 */
import React from 'react';
import {FONT} from '../components/fonts';
import {clamp, easeInOut, easeOut, easeOutBack, prog} from '../lib/anim';
import {project, type Cam} from '../lib/geo';
import type {LonLat} from '../lib/types';
import {life, useFlag} from '../v2/Treatments';

// ================================================================ lights out
/** Warm city lights over the given points; they go dark one by one from `offAt`, leaving a dark smudge. */
export const LightsOut: React.FC<{cam: Cam; t: number; points: LonLat[]; at: number; until: number; offAt: number; stagger?: number}> = ({cam, t, points, at, until, offAt, stagger = 0.12}) => {
  const a = life(t, at, until, 0.2, 0.35);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {points.map((pt, i) => {
        const p = project(cam, pt);
        if (p.z < 0) return null;
        const on = easeOutBack(prog(t, at + i * 0.05, at + i * 0.05 + 0.35));
        const off = easeOut(prog(t, offAt + i * stagger, offAt + i * stagger + 0.35));
        const flick = off > 0 && off < 1 ? 0.6 + 0.4 * Math.sin((t - offAt) * 60 + i) : 1;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <circle r={58 * on} fill="#000" opacity={0.55 * off} filter="url(#k-drop)" />
            <circle r={34 * on} fill="#FFC94A" opacity={0.35 * (1 - off) * flick} filter="url(#k-glow)" />
            <circle r={9 * on} fill={off > 0.5 ? '#2a2f38' : '#FFE08A'} stroke="#0c1118" strokeWidth={2.5} opacity={1 - off * 0.4} />
          </g>
        );
      })}
    </g>
  );
};

// ================================================================ top secret passes
/** Small "TOP SECRET" ID passes popping out around a point, fanning outward one after another. */
export const SecretPasses: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number; count?: number; radius?: number; scale?: number}> = ({cam, t, pos, at, until, count = 12, radius = 230, scale = 1}) => {
  const a = life(t, at, until, 0.2, 0.35);
  if (a <= 0) return null;
  const c = project(cam, pos);
  if (c.z < 0) return null;
  return (
    <g opacity={a} transform={`translate(${c.x} ${c.y}) scale(${scale})`}>
      {Array.from({length: count}, (_, i) => {
        const s = at + i * 0.11;
        const q = easeOutBack(prog(t, s, s + 0.45));
        if (q <= 0) return null;
        const ang = (i / count) * Math.PI * 2 + 0.4;
        const r = radius * (0.55 + 0.45 * ((i * 7) % 5) / 4) * easeOut(prog(t, s, s + 0.5));
        const rot = ((i * 37) % 30) - 15;
        return (
          <g key={i} transform={`translate(${Math.cos(ang) * r} ${Math.sin(ang) * r * 0.8}) rotate(${rot}) scale(${q})`}>
            <rect x={-46} y={-30} width={92} height={60} rx={7} fill="#f4f1e6" stroke="#0c1118" strokeWidth={3} />
            <rect x={-46} y={-30} width={92} height={16} rx={7} fill="#C8102E" />
            <rect x={-46} y={-20} width={92} height={6} fill="#C8102E" />
            <circle cx={-26} cy={6} r={10} fill="#9aa3ae" />
            <path d="M-38 24 Q-26 10 -14 24 Z" fill="#9aa3ae" />
            <rect x={-8} y={-2} width={44} height={5} rx={2} fill="#9aa3ae" />
            <rect x={-8} y={8} width={34} height={5} rx={2} fill="#9aa3ae" />
            <text x={0} y={-18} fill="#fff" fontFamily={FONT.sans} fontWeight={800} fontSize={10.5} textAnchor="middle" letterSpacing={1}>
              TOP SECRET
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ================================================================ torn flag
/** A flag on the map that is ripped in two at `tearAt`: the halves twist and fall away. */
export const TornFlag: React.FC<{cam: Cam; t: number; pos: LonLat; iso: string; at: number; until: number; tearAt: number; w?: number}> = ({cam, t, pos, iso, at, until, tearAt, w = 150}) => {
  const src = useFlag(`flags/${iso.toLowerCase()}.svg`);
  const a = life(t, at, until, 0.2, 0.35);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const h = w * 0.5;
  const k = easeOutBack(prog(t, at, at + 0.4));
  const q = easeInOut(prog(t, tearAt, tearAt + 0.9));
  const gone = 1 - prog(t, tearAt + 0.7, tearAt + 1.3);
  // jagged tear line down the middle
  const tear = 'L4 -' + (h / 2) + ' L-5 ' + (-h / 4) + ' L6 0 L-4 ' + h / 4 + ' L3 ' + h / 2;
  const left = `M${-w / 2} ${-h / 2} L0 ${-h / 2} ${tear.replace(/L/g, ' L')} L${-w / 2} ${h / 2} Z`;
  const right = `M${w / 2} ${-h / 2} L0 ${-h / 2} ${tear.replace(/L/g, ' L')} L${w / 2} ${h / 2} Z`;
  const half = (d: string, side: number, id: string) => (
    <g transform={`translate(${side * 38 * q} ${70 * q * q}) rotate(${side * 28 * q})`} opacity={gone}>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <image href={src} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="none" />
      </g>
      <path d={d} fill="none" stroke="#0c1118" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
  return (
    <g opacity={a} transform={`translate(${p.x} ${p.y - 30}) scale(${k})`}>
      <ellipse cx={0} cy={h / 2 + 18} rx={w * 0.45} ry={10} fill="#000" opacity={0.4 * (1 - q)} filter="url(#k-drop)" />
      {half(left, -1, `tf-l-${iso}`)}
      {half(right, 1, `tf-r-${iso}`)}
      {t >= tearAt && t < tearAt + 0.5 ? <circle r={60} fill="#FF2E45" opacity={0.5 * (1 - (t - tearAt) / 0.5)} filter="url(#k-glow)" /> : null}
    </g>
  );
};

// ================================================================ quake rings
/** Seismic rings spreading from an epicentre, a star at the centre, repeating every `period` seconds. */
export const QuakeRings: React.FC<{cam: Cam; t: number; pos: LonLat; at: number; until: number; period?: number; r?: number}> = ({cam, t, pos, at, until, period = 0.9, r = 260}) => {
  const a = life(t, at, until, 0.15, 0.4);
  if (a <= 0) return null;
  const p = project(cam, pos);
  if (p.z < 0) return null;
  const k = easeOutBack(prog(t, at, at + 0.4));
  const rings = [0, 1, 2].map((i) => ((t - at) / period + i / 3) % 1);
  const star = Array.from({length: 10}, (_, i) => {
    const rr = i % 2 ? 11 : 26;
    const an = (i / 10) * Math.PI * 2 - Math.PI / 2;
    return `${Math.cos(an) * rr},${Math.sin(an) * rr}`;
  }).join(' ');
  return (
    <g opacity={a} transform={`translate(${p.x} ${p.y})`}>
      {rings.map((q, i) => (
        <ellipse key={i} rx={r * q} ry={r * q * 0.82} fill="none" stroke="#FF4A2E" strokeWidth={6 * (1 - q) + 1.5} opacity={(1 - q) * clamp((t - at) / 0.3)} />
      ))}
      <circle r={44 * k} fill="#FF2E45" opacity={0.35} filter="url(#k-glow)" />
      <polygon points={star} transform={`scale(${k})`} fill="#FFD23F" stroke="#0c1118" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

// ================================================================ end screen: comments + follow
/** Screen-space end: a comment bubble pops on "comments", then a FOLLOW button that a hand taps; it turns into FOLLOWING. */
export const FollowEnd: React.FC<{t: number; commentAt: number; followAt: number; tapAt: number; until: number; y?: number}> = ({t, commentAt, followAt, tapAt, until, y = 1330}) => {
  const a = life(t, commentAt, until, 0.15, 0.3);
  if (a <= 0) return null;
  const cb = easeOutBack(prog(t, commentAt, commentAt + 0.4));
  const fb = easeOutBack(prog(t, followAt, followAt + 0.4));
  const hand = easeInOut(prog(t, tapAt - 0.45, tapAt));
  const press = t >= tapAt ? 1 - easeOut(prog(t, tapAt + 0.08, tapAt + 0.35)) : 0;
  const done = t >= tapAt + 0.12;
  const bob = 1 + 0.04 * Math.sin((t - followAt) * 7) * (done ? 0 : 1);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 260, opacity: a, pointerEvents: 'none'}}>
      {/* comment bubble */}
      <div style={{position: 'absolute', left: 140, top: 40, transform: `scale(${cb})`, transformOrigin: '50% 100%'}}>
        <svg width={170} height={150} viewBox="-85 -75 170 150">
          <path d="M-70 -50 Q-70 -66 -54 -66 H54 Q70 -66 70 -50 V20 Q70 36 54 36 H-10 L-40 62 L-34 36 H-54 Q-70 36 -70 20 Z" fill="#fff" stroke="#0c1118" strokeWidth={5} strokeLinejoin="round" />
          {[-30, 0, 30].map((x, i) => (
            <circle key={x} cx={x} cy={-15} r={9} fill="#0c1118" opacity={0.4 + 0.6 * clamp(Math.sin((t - commentAt) * 6 - i) * 0.5 + 0.5)} />
          ))}
        </svg>
      </div>
      {/* follow button */}
      <div
        style={{
          position: 'absolute',
          left: 340,
          top: 70,
          width: 560,
          height: 120,
          borderRadius: 60,
          transform: `scale(${fb * bob * (1 - press * 0.08)})`,
          background: done ? '#2a2f38' : '#E0162E',
          border: '5px solid #0c1118',
          boxShadow: done ? 'none' : '0 0 40px rgba(255,46,69,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          color: '#fff',
          fontFamily: FONT.sans,
          fontWeight: 900,
          fontSize: done ? 54 : 62,
          whiteSpace: 'nowrap',
          letterSpacing: 3,
        }}
      >
        {done ? '✓ FOLLOWING' : '+ FOLLOW'}
      </div>
      {/* tapping hand */}
      {fb > 0.5 ? (
        <div style={{position: 'absolute', left: 640 + 90 * (1 - hand), top: 140 + 110 * (1 - hand) + 8 * press, opacity: clamp((t - followAt - 0.2) / 0.2) * (1 - prog(t, tapAt + 0.6, tapAt + 0.9))}}>
          <svg width={120} height={140} viewBox="0 0 120 140">
            <path
              d="M40 10 Q52 4 58 14 V58 L62 44 Q74 38 78 50 V60 Q90 52 96 64 V72 Q108 66 110 80 V104 Q110 132 80 136 H56 Q36 134 26 116 L10 86 Q6 72 20 72 L34 86 V18 Q34 12 40 10 Z"
              fill="#fff"
              stroke="#0c1118"
              strokeWidth={5}
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : null}
    </div>
  );
};
