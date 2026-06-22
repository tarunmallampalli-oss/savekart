import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';
import toIco from 'to-ico';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');
const svg = readFileSync(join(publicDir, 'favicon.svg'));

async function generate() {
  const png16 = await sharp(svg).resize(16, 16).png().toBuffer();
  const png32 = await sharp(svg).resize(32, 32).png().toBuffer();
  const png180 = await sharp(svg).resize(180, 180).png().toBuffer();

  writeFileSync(join(publicDir, 'favicon-16x16.png'), png16);
  writeFileSync(join(publicDir, 'favicon-32x32.png'), png32);
  writeFileSync(join(publicDir, 'apple-touch-icon.png'), png180);

  const ico = await toIco([png16, png32]);
  writeFileSync(join(publicDir, 'favicon.ico'), ico);

  console.log('Favicons generated in public/');
}

generate().catch((error) => {
  console.error(error);
  process.exit(1);
});
