// Build a complete toy from the same analytic surfaces as the cover. This
// work happens off the main thread, then transfers the vertex buffer once.
import { drawBear } from '../../../scripts/art/bear.mjs';

const data=new DataView(new ArrayBuffer(14*80000));
let offset=0;
const finishes=['fur','knit','trim','thread','glass','gloss'];
drawBear(null,null,null,(position,normal,color,size,finish)=>{
  for(const n of position) {
    data.setInt16(offset,Math.round(n*16000),true);
    offset+=2;
  }
  for(const n of normal)data.setInt8(offset++,Math.round(n*127));
  data.setUint8(offset++,Math.round(size*6000));
  data.setUint8(offset++,finishes.indexOf(finish));
  for(const c of color)data.setUint8(offset++,Math.min(255,Math.max(0,Math.round(c))));
});
const geometry=data.buffer.slice(0,offset);
self.postMessage(geometry,[geometry]);
