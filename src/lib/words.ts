import type {Word} from './types';

/**
 * Spread each line's words evenly over its window. ONLY for tests and script previews:
 * real episodes use word timestamps transcribed from the Jay MP3.
 * Wrap a word in *asterisks* to mark it as a red key word.
 */
export const wordsFromLines = (lines: [number, number, string][]): Word[] =>
  lines.flatMap(([start, end, text]) => {
    const ws = text.split(/\s+/).filter(Boolean);
    const weights = ws.map((w) => w.replace(/\*/g, '').length + 2);
    const total = weights.reduce((a, b) => a + b, 0);
    let t = start;
    return ws.map((w, i) => {
      const d = ((end - start) * weights[i]) / total;
      const word: Word = {text: w.replace(/\*/g, ''), start: t, end: t + d * 0.92, key: /^\*.*\*[.,;:!?]?$/.test(w)};
      t += d;
      return word;
    });
  });

/** Convert a word-level transcript (e.g. ElevenLabs / Whisper JSON) to Word[]. */
export const wordsFromTranscript = (items: {text?: string; word?: string; start: number; end: number}[], keys: string[] = []): Word[] => {
  const k = new Set(keys.map((s) => s.toLowerCase()));
  return items
    .map((w) => ({text: (w.text ?? w.word ?? '').trim(), start: w.start, end: w.end}))
    .filter((w) => w.text)
    .map((w) => ({...w, key: k.has(w.text.replace(/[^\p{L}\p{N}'-]/gu, '').toLowerCase())}));
};
