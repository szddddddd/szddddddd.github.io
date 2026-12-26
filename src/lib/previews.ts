import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type Preview = { width: number; height: number; srcset?: string };
const file = resolve('.astro/previews.json');
const index: Record<string, Preview> = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : {};

/** These dimensions reserve space before lazy-loaded images arrive. */
export function imageProps(src: string, sizes: string) {
  const record = index[src];
  return { src, ...record, sizes: record?.srcset ? sizes : undefined };
}
