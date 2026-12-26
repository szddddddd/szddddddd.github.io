// Four screen-printed illustrations for the essay shelf. All shapes are drawn
// at 260 × 332 in local coordinates and rasterized at 3× for high-DPI screens.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const destination = new URL('../../public/illustrations/essays/',import.meta.url);
await mkdir(destination,{recursive:true});
let seed = 36934;
const random = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
const repeat = (n,fn) => Array.from({length:n},(_,i) => fn(i)).join('');
const path = (fill,d,extra='') => '<path fill="'+fill+'" d="'+d+'" '+extra+'/>';
const line = (color,d,width=1,extra='') => path('none',d,'stroke="'+color+'" stroke-width="'+width+'" '+extra);
const rect = (color,x,y,w,h) => '<rect fill="'+color+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
const circle = (color,x,y,r) => '<circle fill="'+color+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const ring = (color,x,y,r,w=1,extra='') => '<circle fill="none" stroke="'+color+'" cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="'+w+'" '+extra+'/>';
const at = (tr,art,opacity=1) => '<g transform="'+tr+'" opacity="'+opacity+'">'+art+'</g>';
const background = color => rect(color,-8,-8,276,348);
function ramp(from,to) {
  return '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+from+'"/><stop offset="1" stop-color="'+to+'"/></linearGradient></defs>'+background('url(#s)');
}

const lineOfCamels = (ink) => {
  const animal=path(ink,'M1 -10q0 -4 3 -4q2 -6 5 -1q4 -6 6 1q2 1 3 0l1 -5 2 -1 4 2 -1 1 -3 0 -1 6 -3 2 -2 1 2 7 -2 1 -2 -7 -1 0 -3 7 -1 0 1 -7 -5 0 -2 6 1 1 -3 0 2 -8 -3 4 0 -2z')+circle(ink,10,-20,1.35)+path(ink,'M9 -19h2l2 6 -5 0z');
  return repeat(3,i=>at('translate('+(67+i*33)+' '+(255-i*3.8)+') scale(.93)',animal))+
    line(ink,'M88 238Q94 245 102 240M121 234Q127 241 135 236M155 230Q164 236 175 228',.72)+
    circle(ink,176,222,2.1)+path(ink,'M175 224l3 0 4 12 -10 0zM174 235l2 0 -2 8 -1 0ZM178 235l2 0 2 7 -1 0z');
};

function astronomy() {
  const ink='#102f34',ochre='#d89852',ivory='#ffe2a5';
  const wheel = repeat(90,i=>{
    const a=i*Math.PI/45; const r=i%5?89:86;
    return line(ivory,'M'+(130+92*Math.sin(a))+' '+(124+92*Math.cos(a))+'L'+(130+r*Math.sin(a))+' '+(124+r*Math.cos(a)),i%5?.6:1.15);
  });
  const stars=repeat(129,()=>circle(random()>.6?ivory:'#82b2a2',random()*260,random()*227,.24+random()*.66));
  const sparks=[[34,39,4],[203,53,5],[52,172,4],[172,172,3],[98,98,3.2],[242,114,4],[23,124,2.8],[204,209,3],[89,10,3]].map(([x,y,r])=>
    at('translate('+x+' '+y+') scale('+r/5+')',path(ivory,'M0 -6L.9 -1 5 0 1 1 0 6 -1 1 -5 0 -1 -1Z'))).join('');
  // Tusi couple. The small circle has half the large circle’s radius.
  const sky = ramp('#0d3035','#397b6e') + stars+sparks+
    ring(ivory,130,124,92,1.25)+wheel+ring(ochre,130,124,80,.85)+
    ring('#b1cbb0',130,124,40,.65,'stroke-dasharray="1.5 2"')+
    circle('#e76538',150,89.359,40)+ring(ivory,150,89.359,40,.7)+
    line(ivory,'M30 124H230M130 24V224',.75)+
    line(ivory,'M130 124L170 54.72M150 89.36L170 124M150 89.36L130 124',1.15)+
    circle(ivory,150,89.36,2.7)+circle(ivory,130,124,3)+circle(ivory,170,124,4.3)+circle(ink,170,124,1.8)+
    at('rotate(-24 130 124)','<ellipse fill="none" cx="130" cy="124" rx="134" ry="33" stroke="#e9b677" stroke-width=".93"/>')+
    circle(ivory,26,187,3.2);
  return sky+
    path('#db9752','M-3 202C60 234 138 154 268 187V348H-3Z')+
    path('#f5c377','M-3 195Q21 204 67 204C115 201 145 246 261 207V337H-3Z')+
    path('#d1703c','M59 206Q178 240 265 207L268 288H-2V255Q149 252 59 206Z')+
    path(ivory,'M-5 266Q54 255 135 247T270 204V341H-5Z')+lineOfCamels(ink)+
    path('#b94e31','M-4 274C81 250 140 276 261 224V340H-4Z')+
    path(ink,'M-8 259Q40 282 164 281T270 325L270 345H-8Z')+
    path('#21545a','M-2 311Q108 284 260 291V340H-2Z')+
    line(ochre,'M-6 315Q112 288 267 294',.66);
}

function stillRoom() {
  const shade='#132d35';
  const clouds=repeat(40,()=>rect('#efe1b7',random()*260-38,80+random()*62,random()*93+4,.25+random()*.69));
  const hills=path('#82a596','M0 128Q29 131 52 110L88 136 115 123 126 130 169 102 213 116 244 91 263 94V237H0Z')+
    path('#527f79','M-2 159L43 134 63 148 89 137 123 155 160 136 211 130 261 107V250H-1Z')+
    path('#315c5d','M-2 174Q32 150 50 154L83 168 129 173 173 160 189 169 219 144 260 126V271H-2Z');
  const town=repeat(15,i=>{
    const h=random()*34+18, y=219-h, x=i*19-15;
    return rect(i%2?'#b16544':'#d39262',x,y,23,h+17)+path('#263f44','M'+(x-2)+' '+y+'l11 -7 17 7 0 2 -29 0Z')+
      repeat(3,j=>rect(random()>.4?'#28444b':'#ffc079',x+3+j*6,y+5,3,6));
  });
  const wires=line('#182f37','M-5 124Q65 155 178 139T269 129M-5 132Q113 155 178 144T269 136M-15 150Q79 140 123 145T265 159',.8)+
    path(shade,'M138 130h2l2 94h-5Z')+rect(shade,130,134,19,2)+rect(shade,133,130,2,6)+rect(shade,144,130,2,6)+
    path(shade,'M94 107q0 -6 -8 -6q5 -2 8 2q5 -5 11 -4q-9 3 -11 8M119 101q-2 -4 -6 -5q5 -1 6 2q4 -3 8 -2q-5 1 -8 5');
  return ramp('#f2ca95','#f3bb7c')+clouds+circle('#eb633f',113,94,27)+hills+town+wires+
    rect(shade,0,213,261,66)+
    path('#bd4b33','M0 0h260v332H0ZM30 46v172h200V46Z','fill-rule="evenodd"')+
    rect('#9b4634',0,217,260,46)+rect('#622f2b',0,263,260,69)+
    path(shade,'M0 0H260V23H0ZM18 24H242V226H18ZM32 46V212H228V46Z','fill-rule="evenodd"')+
    rect(shade,71,38,5,179)+rect(shade,184,38,5,179)+rect(shade,30,65,203,4)+
    rect(shade,29,157,42,3)+rect(shade,189,157,40,3)+rect('#edac66',16,226,228,3)+
    repeat(11,i=>rect('#eec087',29+i*19,31,11,6))+
    path('#edab65','M27 235H176L202 266H17ZM184 235H235L260 270H212Z')+
    path(shade,'M6 279H250L233 290H183L201 345H190L169 291H80L70 345H60L66 291H26Z')+
    path(shade,'M90 269Q102 255 120 263Q128 270 119 279H94Q89 276 90 269M94 270L83 261L79 262L94 275M102 259L106 255L109 259Z')+
    line(shade,'M115 269Q132 258 130 267Q130 275 117 274',3)+
    path(shade,'M150 269H167L164 279H153ZM42 260H47L52 345H42ZM219 248H224L218 340H211Z')+
    path('#e6d2a2','M136 276l12 -5 9 4 -7 4h-15Z')+
    line('#f3d2a0','M108 250Q103 245 109 239Q115 233 110 230M106 244Q97 240 103 234',.8);
}

function piano() {
  const ink='#202e35',brick='#a33a29',cream='#f8dfae';
  const stacks=repeat(4,i=>{
    const x=[34,78,182,212][i],y=[91,50,78,103][i];
    return path(ink,'M'+x+' '+y+'h9l6 146h-20z')+
      rect(brick,x,y+6,9,5)+rect(ink,x-1,y-2,11,3)+
      line(cream,'M'+(x+2)+' '+(y+13)+'l-3 97',.95);
  });
  const smoke=path('#f7c594','M77 47Q59 51 47 38Q29 39 27 31Q2 37 -5 23V4Q27 0 31 11Q54 4 56 23Q84 16 85 47Z')+
    path('#f7c594','M177 74Q157 75 157 58Q134 56 133 42Q113 41 115 28Q155 22 169 41Q191 40 189 75Z')+
    line('#e47851','M86 43Q74 32 57 31Q46 19 36 21Q8 18 0 14M185 73Q183 63 172 62Q168 47 150 47',2);
  const bars=repeat(8,i=>rect(ink,13+30*i,139+8*(i%3),4,79));
  const factory=repeat(6,i=>{
    const x=i*52-20, y=169-11*(i%2);
    return path(ink,'M'+x+' 235V'+y+'l52 -28v113Z')+
      repeat(4,j=>rect((j+i)%3?'#e8ae76':'#bd4930',x+j*10+4,y+4,7,13));
  });
  // The factory roof resolves into a keyboard.
  const keys=repeat(15,i=>{
    const dx=260/15,x=i*dx;
    return path(i===9?'#cf4729':cream,'M'+(x+.7)+' 214h'+(dx-1.6)+'v80h-'+(dx-1.6)+'Z');
  })+repeat(14,i=>[2,6].includes(i%7)?'':rect(ink,(i+1)*260/15-4.3,210,8.6,53));
  return ramp('#bf3b2f','#ff9052')+circle(cream,128,122,60)+smoke+stacks+bars+
    line(ink,'M0 141L54 136 117 151 183 148 267 132M0 126L38 131 193 139 262 125M0 114Q72 136 152 126T268 122',1.3)+
    path('#6c3332','M0 151L22 152 42 128 88 155 144 138 171 156 230 146 260 154V231H0Z')+
    factory+rect(ink,-6,198,280,142)+rect('#ad3726',0,207,260,4)+keys+
    rect('#a93828',0,299,270,3)+line('#dbac74','M3 321H257M3 325H257',.66);
}

function freedom() {
  const dark='#24344b', shadow='#374761',cream='#ffe3af';
  const step=repeat(15,i=>{
    const x=-7+12*i,y=308-10*i;
    return path(i%2?shadow:'#334158','M'+x+' '+y+'h98v120H'+x+'Z')+
      path(cream,'M'+x+' '+y+'L'+(x+38)+' '+(y-14)+'h77l-25 14Z')+
      path('#d49466','M'+x+' '+y+'h86v3h-86Z');
  });
  const body=at('translate(121 206)',circle(dark,2,-45,4.5)+path(dark,'M1 -42h3l1 4 6 5 1 15 -2 1 -3 -11 -1 4 4 12 -5 0 -1 12 -4 0 -1 -14 -3 14 -4 0 3 -16 -5 -1 4 -16 5 -4Z')+line(dark,'M-6 -30l-6 14m18 -15 4 13',2.4));
  return ramp('#5e7d94','#e8bbb1')+
    circle('#ed926c',72,91,42)+
    repeat(8,i=>line('#fde1b1','M'+(15+i*7)+' '+(101+i*4)+'h109',i===5?1.9:.64))+
    path('#9096a6','M0 177L62 151 103 174 154 119 211 163 265 143V333H0Z')+
    path('#686d88','M0 208L81 183 111 195 147 157 178 182 260 142V336H0Z')+
    path(dark,'M162 167V49L204 29L246 54V172Z')+
    path(cream,'M162 168V49L204 29V153Z')+
    path('#f0b67c','M167 162V52L194 41V157Z')+
    path('#fff1c8','M173 160V55L200 39V155Z')+
    path(dark,'M203 29L245 52 247 239H203Z')+
    rect('#28354c',248,151,20,188)+step+
    path('#805969','M122 205L113 206V218L107 218L115 214L117 209L125 206Z')+body+
    line('#f8d59f','M30 187h30m-50 10h57m136 -181h31m-7 6h23',.8)+
    path(dark,'M2 311L67 284 104 273 204 189 262 168V340H-4Z')+
    path('#45536c','M108 332L214 231 245 221 271 193V337Z')+
    line('#e1ae95','M169 318l74 -72m-52 69 52 -47M214 317l35 -33',.75);
}

for (const [slug,draw] of Object.entries({
  'global-knowledge':astronomy, 'city-of-sadness':stillRoom, 'steel-piano':piano, existentialism:freedom,
})) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="996" viewBox="0 0 260 332">'+draw()+'</svg>';
  const {data,info}=await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer({resolveWithObject:true});
  // Speckled, two-scale paper texture. Deterministic, so rebuilds stay stable.
  for (let i=0; i<data.length; i+=3) {
    const grain=(random()+random()+random()-1.5)*16+(random()<.016?random()*49:0);
    for (let c=0;c<3;c++) data[i+c]=Math.max(0,Math.min(255,data[i+c]+grain));
  }
  const target=fileURLToPath(new URL(slug+'.webp',destination));
  const item=await sharp(data,{raw:info}).webp({quality:84,effort:5}).toFile(target);
  console.log(slug, item.size);
}
