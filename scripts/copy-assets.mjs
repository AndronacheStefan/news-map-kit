// Copies flags and the skill's bundled map/photo assets into public/.
import {cpSync, existsSync, mkdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';

const pub = 'public';
mkdirSync(join(pub, 'flags'), {recursive: true});
cpSync(join('node_modules', 'flag-icons', 'flags', '4x3'), join(pub, 'flags'), {recursive: true});

const skillAssets = join(homedir(), '.claude', 'skills', 'desanta-news-video', 'assets');
for (const f of ['earth.jpg', 'knesset-exterior.jpg']) {
  const src = join(skillAssets, f);
  if (existsSync(src) && !existsSync(join(pub, f))) cpSync(src, join(pub, f));
  if (!existsSync(join(pub, f))) console.warn(`missing ${f}: copy it into public/ manually`);
}
console.log('assets ready in public/');
