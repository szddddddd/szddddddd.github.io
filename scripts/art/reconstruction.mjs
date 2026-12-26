// Two views from the first row of the project comparison figure. An ink
// interpretation for the index, a lossless single-slice pair for the reader.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath as path } from 'node:url';

const art = new URL('../../public/illustrations/',import.meta.url);
const data = new URL('../../public/studies/mri/',import.meta.url);
await Promise.all([art, data, new URL('motion/',art)].map(url=>mkdir(url,{recursive:true})));
const report = sharp(path(new URL('../projects/bme1312/qualitative-comparison.png',art)));
const width=1320, height=800;
const print = { width, height, channels:3 };
const index=(x,y)=>(x+y*width)*3;
const clamp=t=>Math.min(1,Math.max(0,t));
const blend=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(t)));
const point=(image,x,y,tint,amount=1)=>{
  if(x<0||y<0||x>=width||y>=height)return;
  const j=index(x,y);
  image.set(blend([image[j],image[j+1],image[j+2]],tint,amount),j);
};
const layers=[];
const layersPath=name=>path(new URL('motion/'+name+'.webp',art));
for (const [name,left] of [['aliased',16],['task3',2247]]) {
  const source=report.clone().extract({left,top:49,width:554,height:554});
  await source.clone().webp({lossless:true,effort:6}).toFile(path(new URL(name+'.webp',data)));
  const dim=1140, above=(dim-height)/2, right=(width-dim)/2;
  const pixels=await source.clone().greyscale().resize(dim,dim).raw().toBuffer();
  const illumination=name==='aliased' ? [140,199,238]: [254,220,184];
  const fg=name==='aliased' ? [79,136,188]: [185,124,136];
  const surface=Buffer.alloc(width*height*3);
  let seed=1312;
  const sample=()=>((seed=1664525*seed+1013904223>>>0)/2**32);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const nx=(x-width/2)/width,ny=(y-height/2)/height;
    const rad=nx*nx*3.4+ny*ny*2.2;
    const grain=(sample()+sample()-1)*8;
    const wash=blend([75,66,91],[21,19,37],Math.sqrt(rad)*1.07);
    const level=(pixels[(y+above)*dim+Math.min(dim-1,Math.max(0,x-right))]||0)/255;
    const t=Math.pow(Math.min(1,level*1.24),.78);
    const value=t<.35 ? blend(wash,fg,t/.35) : t<.74 ? blend(fg,illumination,(t-.35)/.39) : blend(illumination,[255,248,225],(t-.74)/.26);
    const color=value.map(v=>Math.max(0,Math.min(255,Math.round(v+grain))));
    surface.set(color,index(x,y));
  }
  // A set of fine signal traces runs in from the margins. Each trace is
  // displaced by the local intensity of this particular slice.
  const raw=name==='aliased';
  for(let y=32;y<height-18;y+=raw?14:28) {
    const r=sample();
    const strength=(raw ? .33 : .21)*(.57+.43*r);
    const amplitude=raw ? 36 : 19;
    let previous=y;
    for(let x=0;x<width;x++) {
      const px=raw ? x:width-1-x;
      const level=pixels[(y+above)*dim+Math.max(0,Math.min(dim-1,px-right))]/255;
      const w=Math.sin(x*Math.PI/width);
      const py=Math.round(y-level*amplitude+(r-.5)*Math.cos(x*.014)*7*w);
      const alpha=strength*clamp((width-x)/290)*(1-.55*w);
      for(let v=Math.min(previous,py);v<=Math.max(previous,py)+1;v++)point(surface,px,v,illumination,alpha);
      previous=py;
    }
  }
  for(const [x,dx] of [[67,1],[width-68,-1]]) {
    for(const [y,dy] of [[66,1],[height-67,-1]]) for(let i=0;i<32;i++) for(let j=0;j<2;j++) {
      point(surface,x+i*dx,y+j*dy,illumination,.6);
      point(surface,x+j*dx,y+i*dy,illumination,.6);
    }
    for(let i=-9;i<=9;i++) {
      const line=i%3===0?20:9;
      for(let j=0;j<line;j++)for(let k=0;k<2;k++)point(surface,x+dx*j,400+27*i+k,illumination,.64);
    }
  }
  await sharp(surface,{raw:print}).resize(858,520).webp({quality:89,effort:6}).toFile(layersPath(name));
  layers.push(surface);
}
const image=Buffer.from(layers[0]);
const centre=width/2;
for(let y=0;y<height;y++) {
  layers[1].copy(image,index(centre,y),index(centre,y),index(width,y));
  const edge=Math.min(y,height-y-1);
  for(let x=-3;x<=3;x++)point(image,centre+x,y,[255,241,194],(.85-Math.abs(x)*.24)*clamp((edge-20)/36));
  for(let x=-12;x<=12;x++)if(Math.abs(x)+Math.abs(edge-50)<12)point(image,centre+x,y,[246,213,168]);
}
await sharp(image,{raw:print}).webp({quality:91,effort:6}).toFile(path(new URL('t2.webp',art)));
