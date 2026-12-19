import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {easeInOut, easeOut, popIn, prog, visible} from '../lib/anim';
import {greatCircle, project, type Cam} from '../lib/geo';
import type {IconName, Marker} from '../lib/types';
import {FONT} from './fonts';
import {SAFE} from '../lib/safe';
import {IconDisc} from './Icons';

const tagBase: React.CSSProperties = {
  fontFamily: FONT.mono,
  fontWeight: 700,
  fontSize: 17,
  letterSpacing: 2.2,
  textTransform: 'uppercase',
  lineHeight: 1,
  padding: '6px 9px 5px',
  whiteSpace: 'nowrap',
};

const Anchor: React.FC<{x: number; y: number; s: number; a: number; children: React.ReactNode; origin?: string}> = ({
  x,
  y,
  s,
  a,
  children,
  origin = '0 0',
}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `scale(${s})`, transformOrigin: origin}}>{children}</div>
);

const PinGlyph = () => (
  <svg width={40} height={52} viewBox="0 0 40 52" style={{position: 'absolute', left: -20, top: -52, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.55))'}}>
    <path d="M20 51 C20 51 3 31 3 19 A17 17 0 0 1 37 19 C37 31 20 51 20 51Z" fill="#fff" />
    <circle cx={20} cy={19} r={7.5} fill="#0c111c" />
  </svg>
);

/** Semicircle gauge, needle at f (0 empty … 1 full); red zone on the left. */
const Gauge: React.FC<{f: number}> = ({f}) => {
  const ang = Math.PI * (1 - f);
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [100 + 80 * Math.cos(a), 100 - 80 * Math.sin(a)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${x0} ${y0} A80 80 0 0 1 ${x1} ${y1}`;
  };
  return (
    <svg width={200} height={116} viewBox="0 0 200 116">
      <path d={arc(Math.PI, Math.PI * 0.75)} stroke="#FF3B4E" strokeWidth={16} fill="none" />
      <path d={arc(Math.PI * 0.75, Math.PI * 0.4)} stroke="#FFC233" strokeWidth={16} fill="none" />
      <path d={arc(Math.PI * 0.4, 0)} stroke="#3ED47A" strokeWidth={16} fill="none" />
      <line x1={100} y1={100} x2={100 + 70 * Math.cos(ang)} y2={100 - 70 * Math.sin(ang)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <circle cx={100} cy={100} r={10} fill="#fff" />
    </svg>
  );
};

/** Thermometer filling up to f. */
const Thermo: React.FC<{f: number}> = ({f}) => (
  <svg width={80} height={230} viewBox="0 0 80 230">
    <rect x={26} y={8} width={28} height={170} rx={14} fill="#1d222c" stroke="#fff" strokeWidth={4} />
    <rect x={32} y={14 + 160 * (1 - f)} width={16} height={160 * f + 10} rx={8} fill="#FF3B4E" />
    <circle cx={40} cy={196} r={26} fill="#FF3B4E" stroke="#fff" strokeWidth={4} />
    {[0.25, 0.5, 0.75].map((k) => (
      <line key={k} x1={58} x2={68} y1={14 + 160 * (1 - k)} y2={14 + 160 * (1 - k)} stroke="#9aa3b2" strokeWidth={3} />
    ))}
  </svg>
);

/** Screen-space markers anchored to lon/lat: they ride with the camera. */
export const Markers: React.FC<{cam: Cam; t: number; markers: Marker[]; fps: number}> = ({cam, t, markers}) => {
  const arcs = markers.filter((m) => m.type === 'arc' || m.type === 'area' || m.type === 'pulse');
  const others = markers.filter((m) => !(m.type === 'arc' || m.type === 'area' || m.type === 'pulse' || m.type === 'flash'));
  const flashes = markers.filter((m) => m.type === 'flash');

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {arcs.map((m, i) => {
          const a = visible(t, m.at, m.until ?? Infinity, 0.15, 0.4);
          if (a <= 0) return null;
          if (m.type === 'pulse') {
            const p = project(cam, m.pos);
            const col = m.color === 'red' ? '#FF3B4E' : '#ffffff';
            return (
              <g key={i} opacity={a}>
                {[0, 0.45, 0.9].map((d) => {
                  const ph = ((t - m.at - d) % 1.5) / 1.5;
                  if (t - m.at - d < 0) return null;
                  return <circle key={d} cx={p.x} cy={p.y} r={10 + 90 * easeOut(ph)} fill="none" stroke={col} strokeWidth={3} opacity={1 - ph} />;
                })}
              </g>
            );
          }
          if (m.type === 'area') {
            const p = project(cam, m.center);
            const q = project(cam, [m.center[0] + m.rx, m.center[1] + m.ry]);
            const rx = Math.abs(q.x - p.x);
            const ry = Math.abs(q.y - p.y);
            const d = easeInOut(prog(t, m.at, m.at + 0.8));
            const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
            return (
              <ellipse
                key={i}
                cx={p.x}
                cy={p.y}
                rx={rx}
                ry={ry}
                fill="rgba(255,255,255,0.08)"
                stroke="#fff"
                strokeWidth={3}
                strokeDasharray={`${len * d} ${len}`}
                opacity={a}
                transform={`rotate(-90 ${p.x} ${p.y})`}
              />
            );
          }
          if (m.type !== 'arc') return null;
          const pts = greatCircle(m.from, m.to).map((ll) => project(cam, ll)).filter((p) => p.z >= 0);
          const d = easeInOut(prog(t, m.at, m.at + (m.dur ?? 1)));
          const n = Math.max(1, Math.round(d * (pts.length - 1)));
          const shown = pts.slice(0, n + 1);
          const col = m.color === 'red' ? '#FF3B4E' : '#ffffff';
          const head = shown[shown.length - 1];
          const path = shown.map((p, j) => `${j ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
          return (
            <g key={i} opacity={a}>
              <path d={path} fill="none" stroke="rgba(0,0,0,.45)" strokeWidth={7} strokeLinecap="round" />
              <path d={path} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" strokeDasharray={m.dashed ? '14 10' : undefined} />
              {d < 1 ? <circle cx={head.x} cy={head.y} r={9} fill={col} stroke="#000" strokeOpacity={0.4} strokeWidth={2} /> : null}
            </g>
          );
        })}
      </svg>

      {others.map((m, i) => {
        const a = visible(t, m.at, m.until ?? Infinity, 0.2, 0.35);
        if (a <= 0) return null;
        const s = popIn(t, m.at);
        if (m.type === 'flagPlaque') {
          const p = project(cam, m.pos);
          return (
            <Anchor key={i} x={p.x} y={p.y} s={s} a={a}>
              <div style={{position: 'absolute', left: -1, top: -64, width: 3, height: 64, background: '#e8e8e8', boxShadow: '0 0 4px rgba(0,0,0,.6)'}} />
              <Img
                src={staticFile(`flags/${m.iso.toLowerCase()}.svg`)}
                style={{position: 'absolute', left: 2, top: -64, width: 64, height: 42, objectFit: 'cover', border: '2px solid #fff', boxShadow: '0 3px 6px rgba(0,0,0,.5)'}}
              />
              <div style={{position: 'absolute', ...(p.x > SAFE.right - 220 ? {right: -6} : {left: -6}), top: 6, ...tagBase, background: '#0b0e14', color: '#fff'}}>{m.label}</div>
            </Anchor>
          );
        }
        if (m.type === 'pin') {
          const p = project(cam, m.pos);
          // labels near the right edge flip left so TikTok's button column never covers them
          const left = m.side === 'left' || (m.side !== 'right' && p.x > SAFE.right - 260);
          return (
            <Anchor key={i} x={p.x} y={p.y} s={s} a={a} origin="0 0">
              <PinGlyph />
              <div style={{position: 'absolute', top: -66, ...(left ? {right: 30} : {left: 30}), display: 'flex', flexDirection: 'column', alignItems: left ? 'flex-end' : 'flex-start', gap: 4}}>
                {m.update && t >= m.update.at ? (
                  <div
                    style={{
                      ...tagBase,
                      fontSize: 19,
                      background: '#FF3B4E',
                      color: '#fff',
                      transform: `scale(${popIn(t, m.update.at, 0.3)}) translateX(${Math.sin((t - m.update.at) * 60) * 6 * Math.max(0, 1 - (t - m.update.at) / 0.35)}px)`,
                      transformOrigin: left ? '100% 50%' : '0 50%',
                      boxShadow: '0 0 18px rgba(255,59,78,.6)',
                    }}
                  >
                    {m.update.title}
                  </div>
                ) : (
                  <div style={{...tagBase, fontSize: 19, background: '#0b0e14', color: '#fff'}}>{m.title}</div>
                )}
                {m.city ? <div style={{...tagBase, fontSize: 15, background: '#fff', color: '#0b0e14'}}>{m.city}</div> : null}
              </div>
            </Anchor>
          );
        }
        if (m.type === 'badge') {
          const p = project(cam, m.pos);
          return (
            <Anchor key={i} x={p.x} y={p.y} s={s} a={a} origin="50% 50%">
              <div
                style={{
                  transform: 'translate(-50%,-50%)',
                  background: '#fff',
                  borderRadius: 14,
                  padding: m.image ? '8px 14px' : '10px 18px',
                  fontFamily: FONT.sans,
                  fontWeight: 800,
                  fontSize: 30,
                  color: '#0b0e14',
                  boxShadow: '0 4px 12px rgba(0,0,0,.5)',
                  whiteSpace: 'nowrap',
                }}
              >
                {m.image ? <Img src={staticFile(m.image)} style={{height: 40}} /> : m.text}
              </div>
            </Anchor>
          );
        }
        if (m.type === 'clock') {
          // red deadline clock: the minute hand sweeps to 12, the face pulses as it gets there
          const p = project(cam, m.pos);
          const q = Math.min(1, (t - m.at) / 1.6);
          const minute = -150 * (1 - q * (2 - q));
          const hour = minute / 12;
          const beat = 1 + 0.06 * Math.max(0, Math.sin((t - m.at) * 7));
          return (
            <Anchor key={i} x={p.x} y={p.y} s={s * beat} a={a} origin="50% 50%">
              <div style={{position: 'absolute', left: -62, top: -62, width: 124, height: 124}}>
                <svg width={124} height={124} viewBox="-62 -62 124 124">
                  <circle r={58} fill="#0b0e14" stroke="#FF3B4E" strokeWidth={7} />
                  {Array.from({length: 12}, (_, k) => (
                    <line key={k} x1={0} y1={-46} x2={0} y2={k % 3 ? -41 : -36} stroke="#fff" strokeWidth={k % 3 ? 3 : 5} transform={`rotate(${k * 30})`} />
                  ))}
                  <line x1={0} y1={6} x2={0} y2={-24} stroke="#fff" strokeWidth={7} strokeLinecap="round" transform={`rotate(${hour})`} />
                  <line x1={0} y1={8} x2={0} y2={-40} stroke="#FF3B4E" strokeWidth={5} strokeLinecap="round" transform={`rotate(${minute})`} />
                  <circle r={6} fill="#FF3B4E" />
                </svg>
                <div style={{position: 'absolute', top: 132, left: '50%', transform: 'translateX(-50%)', ...tagBase, fontSize: 19, background: '#FF3B4E', color: '#fff', whiteSpace: 'nowrap'}}>{m.label}</div>
              </div>
            </Anchor>
          );
        }
        if (m.type === 'counter') {
          const p = project(cam, m.pos);
          const dur = m.dur ?? 1.1;
          const v = Math.round((m.from ?? 0) + (m.to - (m.from ?? 0)) * easeOut(prog(t, m.at + 0.15, m.at + 0.15 + dur)));
          const end = m.at + 0.15 + dur;
          const bump = t >= end ? 1 + 0.12 * Math.max(0, 1 - (t - end) / 0.3) : 1;
          return (
            <Anchor key={i} x={p.x} y={p.y} s={s} a={a} origin="50% 50%">
              <div style={{transform: 'translate(-50%,-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <div style={{background: 'rgba(9,11,16,.9)', border: '3px solid #FF3B4E', borderRadius: 14, padding: '4px 18px 6px', boxShadow: '0 0 30px rgba(255,59,78,.45)', transform: `scale(${bump})`}}>
                  <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 64, color: '#FF3B4E', lineHeight: 1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
                    {m.prefix ?? ''}
                    {v.toLocaleString('en-US')}
                    {m.suffix ?? ''}
                  </span>
                </div>
                <div style={{marginTop: 6, ...tagBase, fontSize: 17, background: '#fff', color: '#0b0e14'}}>{m.label}</div>
              </div>
            </Anchor>
          );
        }
        if (m.type === 'icon') {
          const p = project(cam, m.pos);
          return (
            <Anchor key={i} x={p.x} y={p.y} s={s} a={a}>
              <div style={{position: 'absolute', left: -40, top: -40}}>
                <IconDisc name={m.icon} />
              </div>
            </Anchor>
          );
        }
        if (m.type === 'iconRow' || m.type === 'flagRow') {
          const p = project(cam, m.pos);
          const step = m.step ?? 0.22;
          const items = m.type === 'iconRow' ? m.icons : m.isos;
          const vertical = m.type === 'iconRow' && m.vertical;
          return (
            <div key={i} style={{position: 'absolute', left: p.x, top: p.y, opacity: a, transform: 'translate(-50%,-50%)'}}>
              <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 16, alignItems: 'center'}}>
                {items.map((it, k) => {
                  const ks = popIn(t, m.at + k * step, 0.3);
                  return (
                    <div key={k} style={{transform: `scale(${ks})`, opacity: Math.min(1, ks * 2)}}>
                      {m.type === 'iconRow' ? (
                        <IconDisc name={it as IconName} size={84} />
                      ) : (
                        <div style={{width: 84, height: 84, borderRadius: 42, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,.55)'}}>
                          <Img src={staticFile(`flags/${it.toLowerCase()}.svg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {m.type === 'flagRow' && m.label ? (
                <div style={{textAlign: 'center', marginTop: 10, opacity: easeOut(prog(t, m.at + items.length * step, m.at + items.length * step + 0.3))}}>
                  <span style={{...tagBase, background: '#0b0e14', color: '#fff'}}>{m.label}</span>
                </div>
              ) : null}
            </div>
          );
        }
        if (m.type === 'portrait') {
          const p = project(cam, m.pos);
          const g = m.greyAt === undefined ? 0 : easeOut(prog(t, m.greyAt, m.greyAt + 0.4));
          const stamp = m.greyAt === undefined ? 0 : popIn(t, m.greyAt + 0.1, 0.3);
          // the card sits 262 px above its point: keep it below TikTok's top bar and the caption line
          return (
            <Anchor key={i} x={p.x} y={Math.max(p.y, 340 + 262)} s={s} a={a} origin="0 0">
              <div style={{position: 'absolute', left: -85, top: -262, width: 170, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <div style={{position: 'relative', width: 150, height: 172, borderRadius: 12, overflow: 'hidden', border: '5px solid #fff', boxSizing: 'border-box', background: 'linear-gradient(160deg,#39414f,#141820)', boxShadow: '0 10px 26px rgba(0,0,0,.6)'}}>
                  <div style={{position: 'absolute', inset: 0, filter: `grayscale(${g}) brightness(${1 - 0.35 * g})`}}>
                    {m.person.src ? (
                      <Img src={staticFile(m.person.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                    ) : (
                      <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 58, color: '#fff', background: 'linear-gradient(160deg,#2a5bd7,#0f1f4d)'}}>
                        {m.person.name
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')
                          .toUpperCase()}
                      </div>
                    )}
                  </div>
                  {m.stamp && stamp > 0 ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        transform: `translate(-50%,-50%) rotate(-14deg) scale(${stamp})`,
                        border: '4px solid #FF3B4E',
                        color: '#FF3B4E',
                        background: 'rgba(0,0,0,.55)',
                        fontFamily: FONT.mono,
                        fontWeight: 700,
                        fontSize: 24,
                        letterSpacing: 3,
                        padding: '4px 10px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {m.stamp}
                    </div>
                  ) : null}
                </div>
                <div style={{marginTop: 6, ...tagBase, fontSize: 15, background: '#0b0e14', color: '#fff'}}>{m.person.name}</div>
                {m.person.role ? <div style={{...tagBase, fontSize: 12, background: '#fff', color: '#0b0e14', marginTop: 2}}>{m.person.role}</div> : null}
              </div>
            </Anchor>
          );
        }
        if (m.type === 'meter') {
          const p = project(cam, m.pos);
          const dur = m.dur ?? 1.6;
          const v = m.from + (m.to - m.from) * easeInOut(prog(t, m.at + 0.3, m.at + 0.3 + dur));
          const f = Math.max(0, Math.min(1, (v - m.min) / (m.max - m.min)));
          const shown = `${Math.round(v)}${m.unit ?? ''}`;
          return (
            <Anchor key={i} x={p.x} y={p.y} s={s} a={a} origin="0 0">
              <div style={{position: 'absolute', transform: 'translate(-50%,-50%)', background: 'rgba(9,11,16,.92)', border: '1px solid rgba(255,255,255,.15)', borderRadius: 16, padding: '14px 18px 12px', boxShadow: '0 10px 26px rgba(0,0,0,.55)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                {m.kind === 'gauge' ? <Gauge f={f} /> : <Thermo f={f} />}
                <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 40, color: f > 0.66 || (m.kind === 'gauge' && f < 0.25) ? '#FF3B4E' : '#fff', marginTop: 4}}>{shown}</div>
                <div style={{...tagBase, fontSize: 14, padding: '2px 0', color: '#9aa3b2'}}>{m.label}</div>
              </div>
            </Anchor>
          );
        }
        return null;
      })}

      {/* Icons riding the head of an arc (radiation on a nuclear-umbrella line, plane on a flight) */}
      {markers.map((m, i) => {
        if (m.type !== 'arc' || !m.icon) return null;
        const a = visible(t, m.at, m.until ?? Infinity, 0.15, 0.4);
        if (a <= 0) return null;
        const pts = greatCircle(m.from, m.to).map((ll) => project(cam, ll)).filter((p) => p.z >= 0);
        const d = easeInOut(prog(t, m.at, m.at + (m.dur ?? 1)));
        const head = pts[Math.max(0, Math.min(pts.length - 1, Math.round(d * (pts.length - 1))))];
        return (
          <div key={`ai${i}`} style={{position: 'absolute', left: head.x - 32, top: head.y - 32, opacity: a}}>
            <IconDisc name={m.icon} size={64} />
          </div>
        );
      })}

      {/* Held red wash: the screen floods red from the edges and breathes */}
      {markers.map((m, i) => {
        if (m.type !== 'wash') return null;
        const a = visible(t, m.at, m.until ?? m.at + 2, 0.35, 0.5);
        if (a <= 0) return null;
        const breathe = 0.85 + 0.15 * Math.sin((t - m.at) * 5);
        return (
          <AbsoluteFill
            key={`w${i}`}
            style={{
              opacity: a * breathe,
              background: 'radial-gradient(ellipse at 50% 42%, rgba(200,16,40,0.18) 0%, rgba(200,16,40,0.45) 55%, rgba(200,16,40,0.9) 100%)',
              mixBlendMode: 'multiply',
            }}
          />
        );
      })}

      {/* Escalation flash: red glow pulses in from the edges once */}
      {flashes.map((m, i) => {
        const p = prog(t, m.at, m.at + 0.9);
        if (p <= 0 || p >= 1) return null;
        const a = Math.sin(p * Math.PI);
        return (
          <AbsoluteFill
            key={`f${i}`}
            style={{opacity: a * 0.8, background: 'radial-gradient(ellipse at 50% 45%, rgba(220,20,45,0) 45%, rgba(220,20,45,0.85) 100%)'}}
          />
        );
      })}
    </AbsoluteFill>
  );
};
