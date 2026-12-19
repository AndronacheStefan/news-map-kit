import React, {useMemo} from 'react';
import type {Word} from '../lib/types';
import {FONT} from './fonts';
import {SAFE} from '../lib/safe';

// References: 1–4 words per phrase, resetting about every second.
const MAX_CHARS = 22;
const LOOKAHEAD = 0.18; // the next word shows grey this early

type Phrase = {words: Word[]; from: number; to: number};

export const buildPhrases = (words: Word[]): Phrase[] => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const brk =
      cur.length > 0 &&
      (len + 1 + w.text.length > MAX_CHARS ||
        cur.length >= 4 ||
        (prev && w.start - prev.end > 0.3) ||
        (prev && /[.!?;:,]$/.test(prev.text)));
    if (brk) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += (len ? 1 : 0) + w.text.length;
  });
  if (cur.length) out.push(cur);
  return out.map((ws, i) => {
    const next = out[i + 1];
    const last = ws[ws.length - 1];
    return {
      words: ws,
      from: ws[0].start - LOOKAHEAD,
      to: next ? Math.min(next[0].start - LOOKAHEAD, last.end + 0.9) : last.end + 0.9,
    };
  });
};

const clean = (s: string) => s.replace(/[.,;:]+$/, '');

/** One top line, built word by word; key words turn red when spoken. */
export const Captions: React.FC<{t: number; words: Word[]}> = ({t, words}) => {
  const phrases = useMemo(() => buildPhrases(words), [words]);
  const ph = phrases.find((p) => t >= p.from && t < p.to);
  if (!ph) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.left,
        right: 1080 - SAFE.right,
        top: 262,
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'nowrap',
        gap: '0 13px',
        fontFamily: FONT.sans,
        fontWeight: 700,
        fontSize: 44,
        letterSpacing: -0.6,
        lineHeight: 1.1,
        textShadow: '0 2px 10px rgba(0,0,0,.65), 0 0 2px rgba(0,0,0,.5)',
        whiteSpace: 'nowrap',
      }}
    >
      {ph.words.map((w, i) => {
        if (t < w.start - LOOKAHEAD) return null;
        const spoken = t >= w.start;
        const color = spoken ? (w.key ? '#FF3B4E' : '#FFFFFF') : 'rgba(255,255,255,0.42)';
        return (
          <span key={i} style={{color}}>
            {clean(w.text)}
          </span>
        );
      })}
    </div>
  );
};
