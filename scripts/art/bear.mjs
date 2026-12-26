// An illustration of the CO3Dv2 teddy subject, built from sampled ellipsoids.
// This is deliberately independent of the research figures in public/projects.
export function drawBear(canvas, _input, collect, emit) {
  const ctx = canvas?.getContext('2d');
  const W = canvas?.width ?? 1320, H = canvas?.height ?? 800, units = H / 3.48;
  const {cos, sin, sqrt, PI, max, min, round, exp} = Math;
  let seed = 20260605;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const normal = () => (random() + random() + random() - 1.5) * 2;
  const clamp = v => max(0,min(1,v));
  const mix = (a,b,t) => a.map((c,i) => c+(b[i]-c)*t);
  const fill = a => 'rgb(' + a.map(round).join(',') + ')';
  const color = value => [parseInt(value.slice(0,2),16),parseInt(value.slice(2,4),16),parseInt(value.slice(4),16)];

  if (ctx) {
    const background = ctx.createLinearGradient(0,0,W,H);
    background.addColorStop(0, '#b6cbd2');
    background.addColorStop(.53, '#dce1db');
    background.addColorStop(1, '#efe5d3');
    ctx.fillStyle = background;
    ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.translate(W*.51,H*.838);
    ctx.scale(1, .2);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,units*1.76);
    shadow.addColorStop(0,'rgba(41,36,30,.55)');
    shadow.addColorStop(.52,'rgba(50,37,20,.18)');
    shadow.addColorStop(1,'rgba(69,55,50,0)');
    ctx.fillStyle=shadow;
    ctx.fillRect(-W,-H,W*2,H*2);
    ctx.restore();
  }

  const pieces = [];
  const shape = (pos,r,hex,turn=0,finish='fur') => {
    pieces.push({pos,r,rgb:color(hex),cos:cos(turn),sin:sin(turn),finish});
  };
  // Positive y points up. The muzzle, sweater and paws overlap the torso.
  const fur='c88549', cream='f1c895', cinnamon='915131', red='c13232';
  shape([0,-.405,0],[.63,.74,.51],red,0,'knit');
  shape([0,.64,.025],[.785,.663,.648],fur,-.075);
  for (const side of [-1,1]) {
    shape([side*.550,.64+.443-.045*side,-.06],[.235,.258,.175],fur,-.45*side);
    shape([side*.564,.64+.45-.045*side,.064],[.143,.157,.069],cinnamon,-.45*side);
    shape([side*.294,.668-side*.025,.622],[.061,.067,.048],'241911',0,'glass');
    shape([side*.294-.017,.695-side*.025,.66],[.017,.017,.017],'fff5ef',0,'gloss');
    shape([side*.675,-.338,.015],[.23,.48,.241],red,side*.72,'knit');
    shape([side*.802,-.49,.021],[.238,.115,.251],'426458',side*.72,'trim');
    shape([side*.894,-.58,.062],[.209,.257,.222],fur,side*.72);
    shape([side*.399,-.94,.273],[.32,.322,.493],red,side*.12,'knit');
    shape([side*.42,-.978,.62],[.295,.33,.325],fur,-.08*side);
    shape([side*.434,-1.01,.871],[.211,.217,.092],cream,-.08*side);
  }
  shape([0,.428,.624],[.323,.233,.225],cream,-.075);
  shape([0,.511,.826],[.115,.079,.068],'372421',-.075,'glass');
  for (let i=0;i<13;i++) {
    const t=i/12;
    shape([0,.464-t*.08,.851],[.008,.01,.008],'573020',0,'thread');
    for (const s of [-1,1]) shape([s*t*.109,.385-t*(1-t)*.078-t*s*.008,.85-t*t*.027],[.009,.009,.009],'573020',0,'thread');
  }
  shape([0,.016,.075],[.569,.092,.46],'406355',0,'trim');
  shape([0,-.46,.493],[.04,.458,.029],'486551',0,'trim');
  for (let i=0;i<3;i++) shape([0,-.206-i*.22,.528],[.023,.024,.012],'e5be78',0,'thread');

  // A fixed pinhole view and a soft directional light keep splats registered.
  const rot=.37, tilt=.17, points=[];
  for (const piece of pieces) {
    const {pos,r,rgb,cos:cs,sin:sn,finish} = piece;
    const thread=finish==='thread', glass=finish==='glass'||finish==='gloss';
    const count = round((emit ? 15200 : 48500)*(r[0]*r[1]+r[1]*r[2]+r[0]*r[2])+(thread?32:120));
    for(let i=0;i<count;i++) {
      const v=random()*2-1, phi=random()*PI*2;
      const u=cos(phi)*sqrt(1-v*v), w=sin(phi)*sqrt(1-v*v);
      const nx=u/r[0]*cs-v/r[1]*sn, ny=u/r[0]*sn+v/r[1]*cs, nz=w/r[2];
      const inv=1/Math.hypot(nx,ny,nz);
      const eye = ((nz*cos(rot)-nx*sin(rot))*cos(tilt)+ny*sin(tilt))*inv;
      if (!emit && eye < -.14) continue;
      const x=pos[0]+r[0]*u*cs-r[1]*v*sn, y=pos[1]+r[0]*u*sn+r[1]*v*cs, z=pos[2]+r[2]*w;
      let occlusion=0, blocked=false;
      if (!thread && !glass) for(const other of pieces) {
        if(other===piece||other.r[0]<.05) continue;
        const rx=x-other.pos[0],ry=y-other.pos[1],rz=z-other.pos[2];
        const d=((rx*other.cos+ry*other.sin)/other.r[0])**2+((-rx*other.sin+ry*other.cos)/other.r[1])**2+(rz/other.r[2])**2;
        if (d<.985) {blocked=true;break;}
        if (d<3) occlusion+=.22*exp((1-d)*2.5);
      }
      if(blocked) continue;
      const fuzz=finish==='fur'?.016:glass||thread?.001:.008;
      const texture=normal()*fuzz;
      const xp=x+nx*inv*texture,yp=y+ny*inv*texture,zp=z+nz*inv*texture;
      const a=xp*cos(rot)+zp*sin(rot),d=zp*cos(rot)-xp*sin(rot);
      const b=yp*cos(tilt)-d*sin(tilt),depth=d*cos(tilt)+yp*sin(tilt);
      const proj=units*8.9/(8.9-depth);
      const tx=W*.525+proj*a,ty=H*.494-proj*b;
      let X=tx,Y=ty;
      const scattering=clamp(.32-a*.67);
      const loose=random()<(.022+.41*scattering**2);
      const dist=loose?random()**2*(.19+scattering*1.44):0;
      if (loose) {
        X+=proj*dist*((a>0?.58:-.87)+normal()*.32);
        Y+=proj*dist*(normal()*.37-.12);
      }
      let pigment=rgb;
      if (finish==='knit') {
        const row=round((y+.15)/.238);
        const col=round((x+(row%2)*.124)/.25);
        if (Math.hypot(x+(row%2)*.124-col*.25,y+.15-.238*row)<.046) {
          pigment=(col+row)%3===0?[86,140,103]:[250,217,176];
        }
      }
      // For the interactive sculpture, sample the *whole* surface including
      // the back and underside. The viewer provides the directional lighting.
      if (emit) {
        const tint=(finish==='fur' ? .153 : (glass||thread ? .024 : .105));
        const life=1+normal()*tint-min(.40,occlusion);
        const size=thread ? .005 : glass ? .009 : .015+.012*random()**2;
        emit([xp,yp,zp],[nx*inv,ny*inv,nz*inv],pigment.map(c=>c*life),size,finish);
        continue;
      }
      const sunlight=(-nx*.38+ny*.78+nz*.51)*inv;
      const light=clamp(.54+.5*sunlight);
      const fiber=finish==='fur'?.155:(glass||thread?.025:.105);
      const exposure=.54+.66*light+normal()*fiber-min(.44,occlusion);
      const rim=max(0,1-max(0,eye))**3;
      pigment=pigment.map((channel,k)=>channel*exposure+rim*[51,43,31][k]+[0,4,13][k]*(1-light));
      if (glass) {
        const shine=max(0,(-nx*.36+ny*.41+nz*.837)*inv)**18;
        pigment=mix(pigment,[255,253,241],shine*.74);
      }
      const radius = (thread?.0036:glass?.0068:.008+random()**2*.015)*(1+scattering**2*.8)*proj;
      const opacity=loose?.29+random()*.58:.8;
      if (loose && random()<.24) pigment=mix(pigment,[60,115,125],random()*.86);
      const wide=radius*(loose?.7+random()**3*2.7:1.28);
      const tall=radius*(loose?.42:finish==='fur'?.38:.63);
      const angle = loose?normal()*.44:Math.atan2(ny,-nx)+normal()*.8;
      if (collect && loose && dist > .12 && X > -30 && X < W+30 && Y > -30 && Y < H+30) {
        collect([X,Y,tx,ty,depth,wide,tall,angle,...pigment,opacity]);
      }
      points.push([depth,collect?tx:X,collect?ty:Y,collect&&loose?radius:wide,tall,angle,fill(pigment),opacity]);
    }
  }
  if (emit) return;
  points.sort((a,b)=>a[0]-b[0]);
  for(const [,x,y,rx,ry,angle,shade,opacity] of points) {
    ctx.fillStyle=shade;
    ctx.globalAlpha=opacity;
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,2*PI);
    ctx.fill();
  }
  ctx.globalAlpha=1;
  return canvas;
}
