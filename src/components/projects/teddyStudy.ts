import { horizontalDrag } from '../../lib/gestures';
// A small, hand-built 3D illustration independent of any experimental dataset.
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 material;
layout(location=3) in vec3 tint;
layout(location=4) in vec4 drift;
uniform vec4 orbit;
uniform vec2 viewport;
uniform float scatter;
out vec3 pigment;
out vec2 axis;
out float thickness;
out float opacity;

vec3 rotate(vec3 point) {
  vec2 a = vec2(dot(point.xz,orbit.xy),dot(point.zx,orbit.xy*vec2(1.,-1.)));
  return vec3(a.x,point.y*orbit.z-a.y*orbit.w,a.y*orbit.z+point.y*orbit.w);
}

void main() {
  vec3 n = normalize(rotate(normal));
  vec3 p = rotate(position / 16000. + drift.xyz * scatter);
  float perspective = 8.9/(8.9-p.z);
  float unit = viewport.y*perspective/3.48;
  gl_Position = vec4(vec2(.035,.01)+p.xy*unit*2./viewport,0.,1.);
  float kind=material.y;
  bool glass=kind>=4.;
  bool fur=kind<.5;
  float light=clamp(.52+.52*dot(n,normalize(vec3(-.43,.71,.59))),0.,1.);
  float rim=pow(1.-clamp(n.z,0.,1.),3.);
  pigment=tint*(.55+.68*light) + rim*vec3(.20,.16,.13) + (1.-light)*vec3(.0,.015,.05);
  if(glass) pigment=mix(pigment,vec3(1.,.98,.92),.74*pow(max(0.,dot(n,normalize(vec3(-.36,.41,.837)))),18.));
  float loose=clamp(length(drift.xyz)*scatter*2.25,0.,1.);
  float size=unit*material.x/6000.;
  gl_PointSize=clamp(3.8*size*(1.+loose*.6),2.,90.);
  float tilt=atan(n.y,n.x)+drift.w*1.7;
  axis=vec2(cos(tilt),-sin(tilt));
  thickness=mix(fur?.48:.72,.34,loose);
  opacity=(glass?1.0:.89)*(1.-loose*.34);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 pigment;
in vec2 axis;
in float thickness;
in float opacity;
out vec4 outColor;
void main() {
  vec2 p=gl_PointCoord*2.-1.;
  vec2 v=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x))/thickness);
  float r=dot(v,v);
  if(r>1.) discard;
  float a=opacity*exp(-3.28*r);
  outColor=vec4(min(pigment,vec3(1.))*a,a);
}`;

function programFor(gl:WebGL2RenderingContext) {
  const program=gl.createProgram()!;
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program)??'Sculpture shader compilation failed');
  }
  gl.useProgram(program);
  return program;
}

export async function showTeddy(figure:HTMLElement) {
  const canvas=figure.querySelector('canvas')!;
  const range=figure.querySelector('input')!;
  const reset=figure.querySelector<HTMLButtonElement>('[data-restart]')!;
  const gl=canvas.getContext('webgl2',{powerPreference:'low-power',antialias:false,depth:false,alpha:true});
  if(!gl) return;
  const worker=new Worker(new URL('./teddy.worker.js',import.meta.url),{type:'module'});
  const bytes=await new Promise<ArrayBuffer>((resolve,reject)=>{
    worker.onmessage=e=>resolve(e.data);
    worker.onerror=reject;
  }).finally(()=>worker.terminate());
  const count=bytes.byteLength/14;
  if(!Number.isInteger(count) || count<1000 || count>180000 || !figure.isConnected) return;
  const geometry=new Float32Array(count*3);
  const drift=new Float32Array(count*4);
  const data=new DataView(bytes);
  let seed=182;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const normal=()=>random()+random()+random()-1.5;
  for(let i=0;i<count;i++){
    for(let a=0;a<3;a++)geometry[i*3+a]=data.getInt16(i*14+a*2,true)/16000;
    const x=geometry[i*3], left=Math.min(1,Math.max(0,.25-x*.85));
    // Most of the wind catches the left side of the sweater and sleeve.
    const face=geometry[i*3+1]>.2 && geometry[i*3+2]>.43 && x>-.49;
    const loose=random()<(face ? .003 : .045+.49*left*left);
    const distance=loose ? (.35+left*2.6)*random()**1.4 : (face ? .008 : .037)*random()**3;
    drift[4*i]=distance*((x>0?.45:-.94)+normal()*.44);
    drift[4*i+1]=distance*(.15+normal()*.72);
    drift[4*i+2]=distance*normal()*.81;
    drift[4*i+3]=normal()*1.8;
  }
  const program=programFor(gl);
  const setup=(loc:number,n:number,type:number,norm:boolean,stride:number,offset:number)=>{
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,n,type,norm,stride,offset);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.STATIC_DRAW);
  setup(0,3,gl.SHORT,false,14,0);
  setup(1,3,gl.BYTE,true,14,6);
  setup(2,2,gl.UNSIGNED_BYTE,false,14,9);
  setup(3,3,gl.UNSIGNED_BYTE,true,14,11);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,drift,gl.STATIC_DRAW);
  setup(4,4,gl.FLOAT,false,16,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,count*4,gl.DYNAMIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const uniform=(name:string)=>gl.getUniformLocation(program,name)!;
  const orbit=uniform('orbit'),viewport=uniform('viewport'),scatter=uniform('scatter');
  const bins=new Uint32Array(2048);
  const depth=new Uint16Array(count);
  const order=new Uint32Array(count);
  let yaw=.37,pitch=.17,last=0,raf=0,velocity=0;
  let drag:{id:number;x:number;y:number;angle:number;tilt:number;last:number}|undefined;
  function draw(now:number) {
    raf=0;
    if (!gl || gl.isContextLost() || !canvas.width || !canvas.height) return;
    if (velocity && !drag) {
      const dt=Math.min(now-last,70)/1000;
      const rest=Math.exp(-dt/.126);
      yaw+=velocity*.126*(1-rest);
      velocity= Math.abs(velocity)>.023 && document.documentElement.dataset.motion==='enabled' ? velocity*rest : 0;
      if(velocity) schedule();
    }
    last=now;
    const amount=1-range.valueAsNumber/100;
    const cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(pitch),st=Math.sin(pitch);
    // Projected depth changes with both the camera and the dispersion. Keep
    // the back-to-front ordering stable with one linear-time bucket pass.
    bins.fill(0);
    for(let i=0;i<count;i++) {
      const px=geometry[i*3]+drift[4*i]*amount;
      const py=geometry[i*3+1]+drift[4*i+1]*amount;
      const pz=geometry[i*3+2]+drift[4*i+2]*amount;
      const z=(pz*cs-px*sn)*ct+py*st;
      const bucket=Math.max(0,Math.min(2047,Math.floor(z*216)+1024));
      depth[i]=bucket;
      bins[bucket]++;
    }
    let base=0;
    for(let b=0;b<bins.length;b++){
      const size=bins[b]; bins[b]=base; base+=size;
    }
    for(let i=0;i<count;i++) order[bins[depth[i]]++]=i;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,order);
    gl.uniform4f(orbit,cs,sn,ct,st);
    gl.uniform2f(viewport,canvas.width,canvas.height);
    gl.uniform1f(scatter,amount);
    gl.drawElements(gl.POINTS,count,gl.UNSIGNED_INT,0);
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  const resize=()=>{
    const dpr=Math.min(2.25,Math.max(1.6,devicePixelRatio));
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    schedule();
  };
  const limit=(p:number)=>Math.max(-.66,Math.min(.87,p));
  const home=()=>{
    yaw=.37;pitch=.17;velocity=0;range.value=range.defaultValue;
    schedule();
  };
  reset.addEventListener('click',home);
  horizontalDrag(canvas);
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    velocity=0;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:yaw,tilt:pitch,last:e.timeStamp};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const angle=drag.angle+(e.clientX-drag.x)*.014;
    const speed=(angle-yaw)*1000/Math.max(e.timeStamp-drag.last,2);
    velocity=velocity*.54+.46*Math.min(4,Math.max(-4,speed));
    drag.last=e.timeStamp;
    yaw=angle;
    pitch=limit(drag.tilt+(drag.y-e.clientY)*.006);
    schedule();
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if (!drag || drag.id!==e.pointerId)return;
    if (document.documentElement.dataset.motion!=='enabled' || e.timeStamp-drag.last>95) velocity=0;
    drag=undefined;
    last=performance.now();
    schedule();
  });
  canvas.addEventListener('pointercancel',()=>{velocity=0;drag=undefined});
  canvas.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    switch(e.key){
      case 'ArrowLeft': yaw-=.18;break;
      case 'ArrowRight': yaw+=.18;break;
      case 'ArrowUp':pitch=limit(pitch+.1);break;
      case 'ArrowDown':pitch=limit(pitch-.1);break;
      case 'Home':home();break;
      default:return;
    }
    velocity=0;
    e.preventDefault();
    schedule();
  });
  range.addEventListener('input',schedule);
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  const ready=(on:boolean)=>{
    figure.toggleAttribute('data-live',on);
    figure.querySelectorAll<HTMLElement>('.orbit, label, [data-restart]').forEach(e=>e.hidden=!on);
    canvas.tabIndex=on?0:-1;
  };
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(raf);
    observer.disconnect();
    ready(false);
  });
  resize();
  cancelAnimationFrame(raf);
  draw(0);
  if(gl.getError()===gl.NO_ERROR) ready(true);
}
