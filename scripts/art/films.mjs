/**
 * Pack the original Blender stills and motion studies. The selected through-
 * frames are encoded once here, never at page load or in the Astro build.
 */
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const src=process.env.STUDIO_DIR || '.workshop/studio';
const out='public/illustrations';
const enabled=process.argv.slice(2);
await mkdir(join(out,'motion'),{recursive:true});
for (const name of ['arm','balance','envelopes']) {
  if(enabled.length && !enabled.includes(name)) continue;
  const poster=await readFile(join(src,name+'.png'));
  await sharp(poster).webp({quality:92,effort:6}).toFile(join(out,name+'.webp'));
  if(process.env.POSTERS_ONLY)continue;
  const mirror = name!=='balance';
  const count=mirror?49:96;
  const target=join(out,'motion',name+'.mp4');
  const file=join(src,'sequence',name+'-%03d.png');
  for(let i=0;i<count;i++) await stat(file.replace('%03d',String(i).padStart(3,'0')));
  // The arm puts the cube back down along exactly the path it took to lift it.
  // Render one half only. Do not duplicate the turning frame or either end.
  const sequence=mirror
    ? '[0:v]split=2[up][back];[back]trim=start_frame=1:end_frame=48,setpts=PTS-STARTPTS,reverse[down];[up][down]concat=n=2:v=1:a=0,'
    : '[0:v]';
  const filters = sequence+'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p[v]';
  const result=spawnSync(process.env.FFMPEG || 'ffmpeg',[
    '-hide_banner','-loglevel','error','-y','-framerate','30','-i',file,
    '-filter_complex',filters,'-map','[v]','-an','-r','30','-c:v','libx264',
    '-threads','4','-preset','slow','-crf','17','-colorspace','bt709','-color_primaries','bt709',
    '-color_trc','bt709','-movflags','+faststart',target,
  ],{stdio:'inherit'});
  if(result.status!==0)throw (result.error||Error('Video encoding failed for '+name));
  console.log(target,(await stat(target)).size);
}
