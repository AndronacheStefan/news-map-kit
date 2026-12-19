import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/playfair-display/600.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/800-italic.css';
import '@fontsource/playfair-display/600-italic.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';

export const FONT = {
  sans: "'Inter', 'Segoe UI', sans-serif",
  serif: "'Playfair Display', Georgia, serif",
  mono: "'JetBrains Mono', Consolas, monospace",
};

const FACES = [
  '600 20px Inter',
  '700 20px Inter',
  '800 20px Inter',
  '600 20px "Playfair Display"',
  '700 20px "Playfair Display"',
  'italic 800 20px "Playfair Display"',
  'italic 600 20px "Playfair Display"',
  '500 20px "JetBrains Mono"',
  '700 20px "JetBrains Mono"',
];

/** Blocks rendering until every face is loaded, so frame 0 never uses a fallback font. */
export const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FACES.map((f) => document.fonts.load(f)))
      .catch(() => undefined)
      .then(() => continueRender(handle));
  }, [handle]);
};
