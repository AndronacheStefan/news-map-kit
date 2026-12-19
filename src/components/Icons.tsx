import React from 'react';
import type {IconName} from '../lib/types';

const INK = '#0b0e14';

/** Glyphs on a 24×24 grid, drawn in INK. */
const GLYPH: Record<Exclude<IconName, 'radiation'>, React.ReactNode> = {
  bolt: <path d="M13.5 2 L4.5 13.5 H11 L9.8 22 L19.5 9.8 H13 Z" fill={INK} />,
  water: <path d="M12 2.5 C12 2.5 5 10.5 5 15.2 A7 7 0 0 0 19 15.2 C19 10.5 12 2.5 12 2.5 Z" fill={INK} />,
  train: (
    <g fill={INK}>
      <rect x={5} y={3} width={14} height={14} rx={3} />
      <rect x={7.2} y={5.5} width={9.6} height={4.5} rx={1} fill="#fff" />
      <circle cx={8.6} cy={13.8} r={1.4} fill="#fff" />
      <circle cx={15.4} cy={13.8} r={1.4} fill="#fff" />
      <path d="M8 17.5 L5.5 21.5 H7.6 L9.6 18.2 Z M16 17.5 L18.5 21.5 H16.4 L14.4 18.2 Z" />
    </g>
  ),
  bank: (
    <g fill={INK}>
      <path d="M12 2.5 L21.5 7.5 V9 H2.5 V7.5 Z" />
      <rect x={4.2} y={10.2} width={2.4} height={7.6} />
      <rect x={8.6} y={10.2} width={2.4} height={7.6} />
      <rect x={13} y={10.2} width={2.4} height={7.6} />
      <rect x={17.4} y={10.2} width={2.4} height={7.6} />
      <rect x={2.5} y={19} width={19} height={2.5} />
    </g>
  ),
  cart: (
    <g fill={INK}>
      <path d="M2 3.5 H5.4 L8 15 H18.6 L21 7 H7" fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={9.5} cy={19.3} r={1.9} />
      <circle cx={17} cy={19.3} r={1.9} />
    </g>
  ),
  mail: (
    <g>
      <rect x={2.5} y={5} width={19} height={14} rx={2} fill={INK} />
      <path d="M4 7 L12 13 L20 7" fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
    </g>
  ),
  ship: (
    <g fill={INK}>
      <path d="M2.5 14 H21.5 L18.5 20 H5.5 Z" />
      <rect x={7} y={9} width={10} height={4} />
      <rect x={10.5} y={4} width={3} height={5} />
    </g>
  ),
  network: (
    <g>
      <path d="M12 4.5 L5 12 L12 19.5 L19 12 Z M5 12 H19 M12 4.5 V19.5" fill="none" stroke={INK} strokeWidth={1.8} />
      {[[12, 4.5], [5, 12], [19, 12], [12, 19.5], [12, 12]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.4} fill={INK} />
      ))}
    </g>
  ),
  people: (
    <g fill={INK}>
      <circle cx={8.5} cy={7.5} r={3.2} />
      <path d="M2.5 20 C2.5 14.5 5 12.5 8.5 12.5 C12 12.5 14.5 14.5 14.5 20 Z" />
      <circle cx={16.5} cy={8.5} r={2.6} />
      <path d="M15.5 13.2 C19 13 21.5 14.8 21.5 19 H16.3 C16.3 16.5 16 14.6 15.5 13.2 Z" />
    </g>
  ),
  lock: (
    <g>
      <path d="M7.5 11 V8 A4.5 4.5 0 0 1 16.5 8 V11" fill="none" stroke={INK} strokeWidth={2.4} />
      <rect x={4.5} y={10.5} width={15} height={11} rx={2} fill={INK} />
      <circle cx={12} cy={15.5} r={1.8} fill="#fff" />
    </g>
  ),
  plane: <path d="M21 15.5 V13.6 L13.5 9 V4 A1.5 1.5 0 0 0 10.5 4 V9 L3 13.6 V15.5 L10.5 13.2 V18 L8.3 19.6 V21 L12 20 L15.7 21 V19.6 L13.5 18 V13.2 Z" fill={INK} />,
  missile: (
    <g fill={INK} transform="rotate(45 12 12)">
      <path d="M12 1.5 C14 3.5 14.4 6 14.4 8 V17 H9.6 V8 C9.6 6 10 3.5 12 1.5 Z" />
      <path d="M9.6 13 L6.5 17.5 V19 H9.6 Z M14.4 13 L17.5 17.5 V19 H14.4 Z" />
      <path d="M10.5 18 H13.5 L12 22.5 Z" fill="#FF3B4E" />
    </g>
  ),
  alert: (
    <g>
      <path d="M12 2.8 L22 20.5 H2 Z" fill={INK} strokeLinejoin="round" />
      <rect x={10.9} y={8.5} width={2.2} height={6.5} rx={1} fill="#fff" />
      <circle cx={12} cy={17.6} r={1.3} fill="#fff" />
    </g>
  ),
};

/** Round map icon: white disc, dark ring, glyph. Radiation uses the yellow trefoil. */
export const IconDisc: React.FC<{name: IconName; size?: number; red?: boolean}> = ({name, size = 80, red}) => {
  if (name === 'radiation') {
    return (
      <svg width={size} height={size} viewBox="-50 -50 100 100" style={{display: 'block', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.6))'}}>
        <circle r={48} fill="#FFD21F" stroke="#111" strokeWidth={3} />
        {[0, 120, 240].map((r) => (
          <path key={r} transform={`rotate(${r})`} d="M0 0 L-17 -32 A36 36 0 0 1 17 -32 Z" fill="#111" />
        ))}
        <circle r={12} fill="#FFD21F" />
        <circle r={8} fill="#111" />
      </svg>
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        background: red ? '#FF3B4E' : '#fff',
        border: `${Math.round(size * 0.05)}px solid ${red ? '#fff' : '#0b0e14'}`,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 10px rgba(0,0,0,.5)',
      }}
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24">
        {GLYPH[name]}
      </svg>
    </div>
  );
};
