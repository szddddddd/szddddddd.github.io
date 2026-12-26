// Each illustration gets one gesture. The links work independently of canvas,
// hover support, JavaScript, and the optional high resolution assets.
type Paint = (progress: number, x: number, clock: number) => void;
const clamp = (value:number) => Math.max(0,Math.min(1,value));
const smooth = (t:number) => t*t*(3-2*t);
const path = '/illustrations/motion/';
async function image(file:string) {
  const layer = new Image();
  layer.src = path + file + '.webp';
  await layer.decode();
  return layer;
}

async function teddy(ctx:CanvasRenderingContext2D): Promise<Paint> {
  const [base, points] = await Promise.all([
    image('reconstructed'),
    fetch(path + 'ellipsoids.bin').then(r => {
      if (!r.ok) throw new Error('Missing splats');
      return r.arrayBuffer();
    }),
  ]);
  // The offline renderer exported positions in the scattered and reconstructed
  // states. Delay the distant points, keeping the foreground along the silhouette.
  const view = new DataView(points);
  const splats = Array.from({length: points.byteLength/16},(_,i) => {
    const n = i*16;
    const byte = (offset:number) => view.getUint8(n+offset);
    return {
      x: view.getInt16(n,true)/4, y: view.getInt16(n+2,true)/4,
      tx: view.getInt16(n+4,true)/4, ty: view.getInt16(n+6,true)/4,
      depth: (byte(8)-128)/95, a: byte(9)/6, b: byte(10)/12,
      angle: (byte(11)-128)/40,
      color: 'rgb('+byte(12)+','+byte(13)+','+byte(14)+')', opacity: byte(15)/255,
      delay: .19*(.5+.5*Math.sin(i*14.416)),
    };
  });
  return (t,x) => {
    ctx.setTransform(.65,0,0,.65,0,0);
    ctx.canvas.style.opacity=String(smooth(clamp(t*4.5)));
    ctx.globalAlpha = 1;
    ctx.drawImage(base,0,0,1320,800);
    if (t >= .999) return;
    for (const s of splats) {
      const p = smooth(clamp((t-s.delay)/(1-s.delay)));
      const wind = p*(1-p)*4;
      const drift = wind * (s.depth*30 + x*34);
      const u = s.x + (s.tx-s.x)*p + drift;
      const v = s.y + (s.ty-s.y)*p - wind*(24+s.depth*26) + (s.tx-s.x)*wind*s.angle*.35;
      ctx.fillStyle=s.color;
      ctx.globalAlpha=s.opacity * (1-p*p);
      ctx.beginPath();
      ctx.ellipse(u,v,Math.max(1,s.a*(1-p*.68)),s.b,s.angle+wind*s.depth*.78,0,Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha=1;
  };
}

async function slices(ctx:CanvasRenderingContext2D):Promise<Paint> {
  const [grid,...layers]=await Promise.all(['background','slice-0','slice-1','slice-2','slice-3'].map(image));
  return (t,x) => {
    const p=smooth(t);
    ctx.canvas.style.opacity=String(smooth(clamp(t*5)));
    ctx.drawImage(grid,0,0);
    const cursor = 1.5 + x*1.85;
    for(let i=0;i<layers.length;i++) {
      const lift=Math.exp(-((cursor-i)**2)*2.4);
      ctx.drawImage(layers[i],(i-1.5)*p*54 + x*(i-1.5)*p*5,((1.5-i)*16-lift*41+9)*p);
    }
  };
}

async function scan(ctx:CanvasRenderingContext2D):Promise<Paint> {
  const [start,finish]=await Promise.all(['aliased','task3'].map(image));
  const {width,height}=ctx.canvas;
  return (t,x) => {
    const progress=smooth(t);
    const edge=Math.round(width*(.5+progress*(x*.38-.12)-Math.sin(t*Math.PI)*.18));
    ctx.canvas.style.opacity=String(smooth(clamp(t*6)));
    ctx.drawImage(finish,0,0);
    if(edge>0)ctx.drawImage(start,0,0,edge,height,0,0,edge,height);
    ctx.fillStyle='rgba(255,242,214,.78)';
    ctx.fillRect(edge-1,24,2,height-48);
    for(const y of [32,height-32]){
      ctx.save();
      ctx.translate(edge,y);
      ctx.rotate(Math.PI/4);
      ctx.fillRect(-5,-5,10,10);
      ctx.restore();
    }
  };
}

function birds(ctx:CanvasRenderingContext2D):Paint {
  // Pixel silhouettes flap, bank and cross the original Shadertoy sky. The
  // landscape stays completely still and the original work is linked inside.
  const w=ctx.canvas.width=429;
  ctx.canvas.height=260;
  function bird(x:number,y:number,scale:number,phase:number) {
    const beat=Math.sin(phase);
    const length=Math.round(5+scale*3);
    for (const side of [-1,1]) {
      for(let i=0;i<=length;i++) {
        const u=i/length;
        const wing=beat*(u**1.65)*scale*5 + Math.sin(u*Math.PI)*scale*2;
        ctx.fillRect(Math.floor(x+side*i),Math.floor(y-wing),2,u<.45?2:1);
      }
    }
    ctx.fillRect(Math.floor(x),Math.floor(y),4,1);
  }
  return (t,x,clock) => {
    ctx.clearRect(0,0,w,260);
    ctx.canvas.style.opacity=String(smooth(t));
    ctx.fillStyle='#4e4051';
    for(let i=0;i<5;i++) {
      const fraction=((clock*.127+.15+i*.038) % 1);
      const speed = 1+.85*Math.sin(fraction*Math.PI);
      const u=fraction*1.36-.28;
      const v=92 - 60*Math.sin(u*Math.PI*.88) + 10*Math.sin(i*4.9+clock*.9) - (i%2)*13;
      ctx.globalAlpha=.48+.31*clamp(i/3);
      bird(u*w + x*(i-2)*4,v,(.49+(i%3)*.12)*speed,clock*(5.7+.19*i)+i*3.62);
    }
    ctx.globalAlpha=1;
  };
}

function attach(host: HTMLElement) {
  const link=host.closest('a')!;
  const effect=host.dataset.effect;
  const canvas=document.createElement('canvas');
  canvas.width=858;
  canvas.height=520;
  canvas.style.opacity='0';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  let paint:Paint|undefined, loading=false, frame=0, last=0, counter=0;
  let active=false, visible=false, progress=0, cursor=0, target=0;
  let previewed=false, timeout=0;
  const allowed=()=> document.documentElement.dataset.motion==='enabled';
  const render=(now:number) => {
    frame=0;
    if (!paint || document.hidden || !visible || !allowed()) {
      progress=counter=last=0;
      canvas.style.opacity='0';
      return;
    }
    const step=Math.min(70,last?now-last:16);
    last=now;
    counter+=step/1000;
    const duration=effect==='splats' ? 820 : effect==='slices' ? 510 : effect==='scan' ? 720 : 285;
    progress=clamp(progress+(active?1:-1.24)*step/duration);
    cursor+=(target-cursor)*(1-Math.exp(-step/95));
    paint(progress,cursor,counter);
    if (progress > 0 && (progress < 1 || effect==='birds' || Math.abs(cursor-target)>.002)) {
      frame=requestAnimationFrame(render);
    } else {
      if (!progress) counter=0;
      last=0;
    }
  };
  const request=()=>{ if (!frame && paint) frame=requestAnimationFrame(render); };
  const load = async () => {
    if (paint || loading || !allowed()) return;
    loading=true;
    try {
      paint = effect==='splats' ? await teddy(ctx) : effect==='slices' ? await slices(ctx)
        : effect==='scan' ? await scan(ctx) : birds(ctx);
      host.append(canvas);
      if (active && visible) request();
    } catch { loading=false; /* Always keep the original static cover. */ }
  };
  const play = () => { clearTimeout(timeout); active=true; void load(); request(); };
  const end = () => { active=false; target=0; request(); };
  const touch=matchMedia('(hover: none)');
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) {
      if (!touch.matches || entry.intersectionRatio>.15) void load();
      if (touch.matches && !previewed && allowed() && entry.intersectionRatio>.68) {
        previewed=true;
        play();
        timeout=window.setTimeout(end,effect==='birds'?2670:1390);
      }
      if (active) request();
    } else {
      clearTimeout(timeout);
      active=false;
      if (progress) request();
    }
  },{threshold:[0,.2,.7]}).observe(host);
  link.addEventListener('pointerenter',e=>{ if(e.pointerType!=='touch') play(); });
  link.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch' || effect==='splats' && progress===1) return;
    const box=host.getBoundingClientRect();
    target=clamp((e.clientX-box.left)/box.width)*2-1;
    if (active) request();
  },{passive:true});
  link.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch') end()});
  const focusTarget=link.closest('article')?.querySelector('h2 a') || link;
  focusTarget.addEventListener('focus',()=>{ if(focusTarget.matches(':focus-visible')) play(); });
  focusTarget.addEventListener('blur',end);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && active) request()});
  new MutationObserver(()=>{if (!allowed()) end()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
}

function attachFilm(host: HTMLElement) {
  const link = host.closest('a')!;
  const title = host.closest('article')?.querySelector('h2 a');
  let video: HTMLVideoElement | undefined;
  let visible = false, played = false, active = false;
  let timer = 0;
  const allowed = () => document.documentElement.dataset.motion === 'enabled' && !document.hidden;
  const end = () => {
    clearTimeout(timer);
    active = false;
    video?.pause();
    video?.removeAttribute('data-running');
  };
  const play = () => {
    if (!allowed() || !visible) return;
    active = true;
    if (!video) {
      video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.disablePictureInPicture = true;
      video.setAttribute('aria-hidden','true');
      video.addEventListener('playing', () => {
        if (active && visible && allowed()) video!.setAttribute('data-running','');
        else end();
      });
      video.addEventListener('ended',end);
      video.addEventListener('error',end);
      video.src = path + host.dataset.film + '.mp4';
      host.append(video);
    }
    if (video.readyState > 0) video.currentTime = 0;
    void video.play().catch(end);
  };
  const touch=matchMedia('(hover: none)');
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    clearTimeout(timer);
    if (!visible) end();
    else if (touch.matches && !played && allowed() && entry.intersectionRatio>.68) {
      timer=window.setTimeout(()=>{ played=true; play(); },320);
    }
  },{threshold:[0,.7]}).observe(host);
  link.addEventListener('pointerenter',e=>{ if (e.pointerType!=='touch') play(); });
  link.addEventListener('pointerleave',e=>{ if (e.pointerType!=='touch') end(); });
  title?.addEventListener('focus',()=>{ if(title.matches(':focus-visible')) play(); });
  title?.addEventListener('blur',end);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) end(); });
  new MutationObserver(()=>{ if(!allowed()) end(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
}

export function installCoverStudies() {
  const smallData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (smallData) return;
  document.querySelectorAll<HTMLElement>('cover-study[data-effect]').forEach(attach);
  document.querySelectorAll<HTMLElement>('cover-study[data-film]').forEach(attachFilm);
}
