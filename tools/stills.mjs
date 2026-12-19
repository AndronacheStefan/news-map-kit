// Render several stills of one composition with a single bundle.
// Usage: node tools/stills.mjs <CompositionId> <outDir> <sec,sec,...>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [id, outDir, list] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id});
for (const s of list.split(',').map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const output = path.join(outDir, `${id}-${s.toFixed(2)}.png`);
  for (let k = 0; k < 3; k++) {
    try {
      await renderStill({composition, serveUrl, frame, output, timeoutInMilliseconds: 240000});
      break;
    } catch (err) {
      if (k === 2) throw err;
      console.warn(`retry ${s}s: ${err.message.split('\n')[0]}`);
    }
  }
  console.log(output);
}
