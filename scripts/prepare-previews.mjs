import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

// Work from the original artwork. Never rename or overwrite a file that might
// be linked from a course report. The high resolution file stays available.
export async function preparePreviews() {
  const targets = ['projects', 'illustrations', 'profile'];
  const sources = (await Promise.all(targets.map(async folder =>
    (await readdir('public/' + folder, { recursive: true }))
      .filter(file => /\.(png|jpe?g|webp)$/i.test(file))
      .map(file => '/' + folder + '/' + file.replaceAll('\\', '/'))
  ))).flat().filter(src => !src.includes('/island-card.') && !src.includes('/illustrations/motion/'));
  await mkdir('public/previews',{ recursive: true });
  await mkdir('.astro',{ recursive: true });
  const records = {};
  for (const src of sources) {
    const input = await readFile('public' + src);
    const { width, height } = await sharp(input).metadata();
    const name = basename(src, extname(src)).replace(/[^a-z0-9_-]/gi,'');
    const hash = createHash('sha256').update(input).update('v1').digest('hex').slice(0,10);
    const variants = [];
    if (input.byteLength > 65000 && width > 640) {
      for (const pixels of [720, 1440]) {
        if (pixels === 1440 && width <= 800) break;
        const scaled = Math.min(pixels, width);
        const filename = name + '-' + hash + '-' + scaled + '.webp';
        const output = join('public/previews',filename);
        if (!existsSync(output)) {
          await sharp(input).resize({width: scaled, withoutEnlargement:true})
            .webp({ quality: src.endsWith('.png') ? 92 : 85, effort: 5 }).toFile(output);
        }
        variants.push('/previews/' + filename + ' ' + scaled + 'w');
        if (scaled >= width) break;
      }
    }
    records[src] = {width,height,srcset: variants.join(', ') || undefined};
  }
  await writeFile('.astro/previews.json',JSON.stringify(records));
}
