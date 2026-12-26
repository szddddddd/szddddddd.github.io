// Exploded axonometric view. All four planes come from the same example
// in the course figure. This is an editorial illustration, not an evaluation.
export function drawMRI(canvas, report, collect) {
  const { width: W, height: H } = canvas;
  const ctx = canvas.getContext('2d');
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a,b,v) => a.map((c,i) => c+(b[i]-c)*v);
  const rgba = (rgb,a) => 'rgba(' + rgb.map(Math.round).join(',') + ',' + a + ')';
  const mint = [116,201,206], blue = [101,155,209], white=[242,242,229];

  const bg = ctx.createRadialGradient(W*.48,H*.41,0,W*.48,H*.41,W*.67);
  bg.addColorStop(0,'#33485e');
  bg.addColorStop(.35,'#1d2d43');
  bg.addColorStop(.78,'#101a2a');
  bg.addColorStop(1,'#0d1620');
  ctx.fillStyle=bg;
  ctx.fillRect(0,0,W,H);
  // Registration marks and a quiet dot grid in the space behind the stack.
  for(let y=0;y<=H;y+=30) for(let x=0;x<=W;x+=30) {
    const px=x+12,py=y+14;
    ctx.fillStyle='rgba(176,207,236,.25)';
    ctx.fillRect(px,py,1.6,1.6);
  }
  const line = (x,y,u,v,color,size,dash=[]) => {
    ctx.strokeStyle=color;ctx.lineWidth=size;ctx.setLineDash(dash);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  };
  const size=461, sx=.702, sy=-.24;
  const center = i => [W/2 + (i-1.5)*214,H/2 + (i-1.5)*40];
  const corners = [[1,1],[1,-1],[-1,1],[-1,-1]];
  for (const [a,b] of corners) {
    const [x,y]=center(-.36),[u,v]=center(3.36);
    line(x+a*sx*size/2,y+(b+a*sy)*size/2,u+a*sx*size/2,v+(b+a*sy)*size/2,rgba(mint,.43),1.8,[5,9]);
  }

  if (collect) {
    collect('background');
    ctx.clearRect(0,0,W,H);
  }
  const texture=document.createElement('canvas');
  const N=texture.width=texture.height=444;
  const tex=texture.getContext('2d',{willReadFrequently:true});
  const sample=(col,row) => {
    tex.drawImage(report,18+592*col,[56,563,1071][row],444,444,0,0,N,N);
    return tex.getImageData(0,0,N,N);
  };
  const masks=[sample(0,2),sample(1,2),sample(2,2)];
  for (let i=0;i<4;i++) {
    const [cx,cy]=center(i);
    const c=[blue, [120,191,212], mint, [172,201,229]][i];
    const mri=sample(i,0), pixels=mri.data, base=pixels[0];
    for(let j=0;j<pixels.length;j+=4) {
      const value=clamp((pixels[j]-12)/228);
      const contrast=Math.min(1,Math.abs(pixels[j]-base)/16);
      const border=Math.min(j/4%N,N-1-j/4%N,Math.floor(j/4/N),N-1-Math.floor(j/4/N));
      const edge=clamp(border/2);
      let t=mix([10,20,35],c,clamp(value*1.49));
      t=mix(t,white,clamp((value-.48)*2.1));
      let a=(.08+contrast*.91)*edge;
      if (i===3){
        const wt=masks[0].data[j]/255,tc=masks[1].data[j]/255,et=masks[2].data[j]/255;
        t=mix(t,[61,207,196],wt*.82);
        t=mix(t,[248,128,78],tc*.88);
        t=mix(t,[255,224,117],et*.94);
        a=Math.max(a,wt);
      }
      pixels[j]=t[0];pixels[j+1]=t[1];pixels[j+2]=t[2];pixels[j+3]=Math.round(255*a);
    }
    tex.putImageData(mri,0,0);
    ctx.save();
    ctx.transform(sx,sy,0,1,cx,cy);
    const h=size*.5;
    ctx.beginPath();ctx.roundRect(-h,-h,size,size,12);
    ctx.shadowColor='rgba(0,6,16,.78)';ctx.shadowBlur=45;ctx.shadowOffsetX=-15;ctx.shadowOffsetY=20;
    ctx.fillStyle=rgba([17,31,50],.88);ctx.fill();
    ctx.shadowColor=rgba(c,.33);ctx.shadowBlur=23;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0;
    ctx.strokeStyle=rgba(c,.8);ctx.lineWidth=2.5;ctx.setLineDash([]);ctx.stroke();
    ctx.shadowColor='transparent';
    const glass=ctx.createLinearGradient(-h,-h,h,h);
    glass.addColorStop(0,rgba(c,.25));glass.addColorStop(.38,rgba(c,.04));glass.addColorStop(1,rgba(c,.14));
    ctx.fillStyle=glass;ctx.fill();
    ctx.drawImage(texture,-h+4,-h+14,size-28,size-28);
    for(const [a,b] of corners) {
      const x=a*(h-15),y=b*(h-15);
      line(x,y,x-a*22,y,rgba(white,.68),2.5);
      line(x,y,x,y-b*22,rgba(white,.68),2.5);
    }
    ctx.restore();
    if (collect) {
      collect('slice-'+i);
      ctx.clearRect(0,0,W,H);
    }
  }
}
