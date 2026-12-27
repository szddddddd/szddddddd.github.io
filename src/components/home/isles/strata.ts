import * as THREE from 'three';

type Layer = { x:number; y:number; z:number; w:number; h:number; d:number; c:string };
type Bed = { low:number; high:number };
const eps = 1e-5;
const sides = [[1,0],[0,1],[-1,0],[0,-1]];

// Each island paints thousands of blocks from a much smaller palette.
// Convert the paint to linear space only once per colour per build.
export function palette() {
  const swatches=new Map<string|number,THREE.Color>();
  return (paint:string|number)=>{
    let color=swatches.get(paint);
    if(!color)swatches.set(paint,color=new THREE.Color(paint));
    return color;
  };
}

// Tessellate the outside skin only. Each vertical column can have multiple
// intervals of solid rock, so the same pass handles caves and overhangs.
export function strata(layers: Layer[]) {
  const pos:number[]=[], rgb:number[]=[], normals:number[]=[], index:number[]=[];
  const columns = new Map<number,Bed[]>();
  const key = (x:number,z:number)=>x*4096+z;
  const color=palette();
  let tint:THREE.Color;
  for (const {x,y,z,w,d,h} of layers) {
    if (w!==1 || d!==1) continue;
    const k=key(x,z);
    if (!columns.has(k)) columns.set(k,[]);
    columns.get(k)!.push({low:y-h/2, high:y+h/2});
  }
  for (const col of columns.values()) col.sort((a,b)=>a.low-b.low);

  // Faces don't share vertices. We already know the outward normal,
  // so no second pass over all the triangles is necessary.
  function quad(x:number,y:number,z:number,lo=1,hi=lo) {
    normals.push(x,y,z, x,y,z, x,y,z, x,y,z);
    const i=pos.length/3-4;
    index.push(i,i+1,i+2,i,i+2,i+3);
    const {r,g,b}=tint;
    rgb.push(r*lo,g*lo,b*lo, r*lo,g*lo,b*lo, r*hi,g*hi,b*hi, r*hi,g*hi,b*hi);
  }
  for(const {x,y,z,w,d,h,c} of layers) {
    const full = w===1 && d===1;
    const a=x-w/2, b=x+w/2, l=z-d/2, r=z+d/2, top=y+h/2, low=y-h/2;
    const stack=full?columns.get(key(x,z)):undefined;
    tint=color(c);
    if (!stack?.some(v=>Math.abs(v.low-top)<eps)) {
      pos.push(a,top,r,b,top,r,b,top,l,a,top,l);
      quad(0,1,0);
    }
    if (low> -2.45 && !stack?.some(v=>Math.abs(v.high-low)<eps)) {
      pos.push(a,low,l,b,low,l,b,low,r,a,low,r);
      quad(0,-1,0,.72);
    }
    for(const [dx,dz] of sides) {
      const nx=x+dx*w/2,nz=z+dz*d/2;
      const ux=dz*w/2,uz=-dx*d/2;
      const side=(bottom:number,ceiling:number)=>{
        if(ceiling-bottom<eps)return;
        pos.push(nx-ux,bottom,nz-uz,nx+ux,bottom,nz+uz,nx+ux,ceiling,nz+uz,nx-ux,ceiling,nz-uz);
        quad(dx,0,dz,.72,.96);
      };
      let open=low;
      if (full) {
        const adjacent=columns.get(key(x+dx,z+dz));
        if(adjacent) for(const solid of adjacent) {
          if(solid.low>=top-eps)break;
          side(open,solid.low);
          open=Math.max(open,solid.high);
          if(open>=top-eps)break;
        }
      }
      side(open,top);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setIndex(index);
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96});
  const mesh=new THREE.Mesh(geometry, material);
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}

export class Relief {
  private layers: Layer[] = [];
  readonly heights = new Map<number,number>();
  add(x:number,z:number,low:number,top:number,c:string) {
    if (top<=low+eps) return;
    this.layers.push({x,z,y:(top+low)*.5,h:top-low,w:1,d:1,c});
    this.heights.set(x*4096+z,top);
  }
  at(x:number,z:number) { return this.heights.get(Math.round(x)*4096+Math.round(z)) ?? -3; }
  finish() { return strata(this.layers); }
}
