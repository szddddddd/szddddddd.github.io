// Render selected pages verbatim with Poppler. The committed WebPs let
// the ordinary site build run without Poppler or the PDF rendering tools.
import { execFileSync } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { technicalReports } from '../../src/data/publications.ts';

for (const report of technicalReports) {
  if (!report.projectId || !report.excerpts?.length) continue;
  const folder = join('public', 'projects', report.projectId);
  const matches = (await readdir(folder)).filter(name => /report\.pdf$/i.test(name));
  if (matches.length !== 1) throw new Error('Check the source PDF in ' + folder);
  const file = join(folder, matches[0]);
  const info = execFileSync('pdfinfo', [file], { encoding: 'utf8', env: {...process.env, LC_ALL:'C'} });
  const total = Number(info.match(/^Pages:\s+(\d+)$/m)?.[1]);
  if (!total || report.pages !== total) throw new Error('Check the page count of ' + file);
  const directory = join('public', 'reports', report.projectId);
  await mkdir(directory, { recursive: true });
  for (const { page } of report.excerpts) {
    if (page < 1 || page > total || !Number.isInteger(page)) throw new Error('Missing page in ' + file);
    const original = execFileSync('pdftoppm', [
      '-png', '-singlefile', '-f', String(page), '-l', String(page), '-scale-to', '2112', file,
    ], { maxBuffer: 32 * 1024 * 1024 });
    const base = join(directory, String(page));
    const large = await sharp(original).webp({ quality: 92, effort: 5 }).toFile(base + '.webp');
    const small = await sharp(original).resize({ height: 336 }).webp({ quality: 83 }).toFile(base + '-small.webp');
    console.log(report.projectId, page, 'of', total, large.size, small.size);
  }
}
