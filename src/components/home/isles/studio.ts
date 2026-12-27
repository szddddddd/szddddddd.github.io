import * as THREE from 'three';
import { palette, Relief } from './strata';
import { offshore } from './light';

export type Point = [number,number,number];
export type Paint = string | number;
type Finish = 'paint' | 'lamp' | 'halo';
type Stroke = { pivot:Joint; local:THREE.Matrix4; color: Paint; finish:Finish };
type Motion = (seconds:number, night:number)=>void;
const up=new THREE.Vector3(0,1,0);
const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),scale=new THREE.Vector3();

export const tau=Math.PI*2;
export function seed(n:number) {
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}

// Joints belong to the little model, not to the renderer. All of a model's
// moving parts share a few GPU buffers regardless of how many pivots it has.
export class Joint {
  position=new THREE.Vector3();
  rotation=new THREE.Euler(0,0,0,'YXZ');
  scale=new THREE.Vector3(1,1,1);
  matrix=new THREE.Matrix4();
  private motion?:Motion;
  moving=false;
  constructor(private studio:Studio,readonly parent?:Joint) { studio.joints.push(this); }
  part(x=0,y=0,z=0,yaw=0) {
    const child=new Joint(this.studio,this);
    child.position.set(x,y,z);
    child.rotation.y=yaw;
    return child;
  }
  animate(fn:Motion) { this.motion=fn;return this; }
  pose(t:number,n:number,initial=false) {
    if(initial) this.moving=!!(this.motion || this.parent?.moving);
    else if(!this.moving)return;
    this.motion?.(t,n);
    this.matrix.compose(this.position,q.setFromEuler(this.rotation),this.scale);
    if(this.parent)this.matrix.premultiply(this.parent.matrix);
  }
  point(out:THREE.Vector3,x=0,y=0,z=0) {
    return out.set(x,y,z).applyMatrix4(this.matrix).applyMatrix4(this.studio.root.matrixWorld);
  }
  private mark(finish:Finish, x:number,y:number,z:number,w:number,h:number,d:number,color:Paint,orientation:THREE.Quaternion) {
    const local=new THREE.Matrix4().compose(v.set(x,y,z),orientation,scale.set(w,h,d));
    this.studio.strokes.push({pivot:this,local,color,finish});
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:Paint,yaw=0,tilt=0,roll=0) {
    this.mark('paint',x,y,z,w,h,d,color,q.setFromEuler(e.set(tilt,yaw,roll,'YXZ')));
  }
  light(x:number,y:number,z:number,w:number,h:number,d:number,color:Paint,yaw=0,tilt=0,roll=0) {
    this.mark('lamp',x,y,z,w,h,d,color,q.setFromEuler(e.set(tilt,yaw,roll,'YXZ')));
  }
  halo(x:number,y:number,z:number,width:number,color:Paint) {
    this.mark('halo',x,y,z,width,width,1,color,q.identity());
  }
  beam(a:Point,b:Point,width:number,color:Paint,depth=width,lit=false) {
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=v.length();
    if(!length)return;
    q.setFromUnitVectors(up,v.normalize());
    this.mark(lit?'lamp':'paint',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,length+.012,depth,color,q);
  }
}

function glowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms:{amount:{value:.22}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`varying vec2 xy; varying vec3 dye;
      void main(){
        xy=uv*2.-1.;
        dye=instanceColor;
        vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy*length(instanceMatrix[0].xyz);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec2 xy; varying vec3 dye; uniform float amount;
      void main(){
        float r=dot(xy,xy);
        float f=max(0.,1.-r);
        gl_FragColor=vec4(dye,amount*f*f/(1.+r*15.));
      }`,
  });
}

export class Studio {
  root=new THREE.Group();
  joints:Joint[]=[];
  strokes:Stroke[]=[];
  pen=new Joint(this);
  land=new Relief();
  private streams:((night:number)=>void)[]=[];
  private pools:THREE.Vector4[]=[];
  private tints:THREE.Color[]=[];
  // Vertex lighting for lanterns. Only this island's surfaces pay for its
  // three pools of light, even when the whole archipelago is visible.
  pool(x:number,y:number,z:number,r:number,color:Paint,strength=1) {
    this.pools.push(new THREE.Vector4(x,y,z,1/(r*r)));
    this.tints.push(new THREE.Color(color).multiplyScalar(strength));
  }
  private bounce(material:THREE.MeshStandardMaterial) {
    const night={value:0};
    while(this.pools.length<3)this.pool(0,0,0,1,0,0);
    this.streams.push(n=>night.value=n);
    material.onBeforeCompile=shader=>{
      offshore(shader);
      shader.uniforms.pools={value:this.pools};
      shader.uniforms.tints={value:this.tints};
      shader.uniforms.lamps=night;
      shader.vertexShader='varying vec3 bounce; uniform vec4 pools[3]; uniform vec3 tints[3];\n'+shader.vertexShader
        .replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 pointHere=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            pointHere=instanceMatrix*pointHere;
          #endif
          bounce=vec3(.032,.06,.11);
          for(int i=0;i<3;++i){
            vec3 delta=pools[i].xyz-pointHere.xyz;
            float d=dot(delta,delta)*pools[i].w;
            bounce+=tints[i]*max(0.,1.-d)/(1.+d*9.);
          }
        `);
      shader.fragmentShader='varying vec3 bounce; uniform float lamps;\n'+shader.fragmentShader
        .replace('#include <emissivemap_fragment>',`
          #include <emissivemap_fragment>
          totalEmissiveRadiance+=lamps*diffuseColor.rgb*bounce;
        `);
    };
  }
  constructor(name:string,x=0,z=0) {
    this.root.name=name;
    this.root.position.set(x,0,z);
  }
  // Bake rigid transforms once. Only the moving suffix of each instance
  // attribute is transferred again during animation.
  finish() {
    const color=palette();
    if(this.land.heights.size) {
      const landscape=this.land.finish();
      landscape.name=this.root.name+'-cliffs';
      this.root.add(landscape);
    }
    this.joints.forEach(j=>j.pose(0,0,true));
    for(const finish of ['paint','lamp','halo'] as const) {
      const marks=this.strokes.filter(s=>s.finish===finish);
      if(!marks.length) continue;
      let count=0;
      const lit=finish!=='paint',halo=finish==='halo';
      const material=halo?glowMaterial():lit?
        new THREE.MeshBasicMaterial({toneMapped:false}):new THREE.MeshStandardMaterial({roughness:.88});
      const mesh=new THREE.InstancedMesh(halo?new THREE.PlaneGeometry():new THREE.BoxGeometry(),material,marks.length);
      mesh.name=this.root.name+'-'+finish;
      mesh.castShadow=mesh.receiveShadow=!lit;
      if(halo) mesh.renderOrder=4;
      const matrix=new THREE.Matrix4();
      const moving:Stroke[]=[];
      for(const s of marks) {
        if(s.pivot.moving){moving.push(s);continue;}
        mesh.setColorAt(count,color(s.color));
        mesh.setMatrixAt(count++,matrix.multiplyMatrices(s.pivot.matrix,s.local));
      }
      if(moving.length) {
        moving.forEach((s,i)=>mesh.setColorAt(count+i,color(s.color)));
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.streams.push(()=>{
          let i=count;
          for(const s of moving)mesh.setMatrixAt(i++,matrix.multiplyMatrices(s.pivot.matrix,s.local));
          mesh.instanceMatrix.clearUpdateRanges();
          mesh.instanceMatrix.addUpdateRange(16*count,16*moving.length);
          mesh.instanceMatrix.needsUpdate=true;
        });
        // Include the articulated extremities in the culling volume.
        this.streams.at(-1)!(0);
        mesh.computeBoundingSphere();
        mesh.boundingSphere!.radius+=9;
      }
      if(material instanceof THREE.ShaderMaterial){
        this.streams.push(n=>{material.uniforms.amount.value=.22+.78*n;});
        mesh.frustumCulled=false;
      }
      this.root.add(mesh);
    }
    this.strokes.length=0;
    if(this.pools.length)this.root.traverse(o=>{
      if(o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial)this.bounce(o.material);
    });
    // Joints and the moving suffix were posed above for the initial bounds.
    this.root.updateMatrixWorld(true);
    return this;
  }
  update(seconds:number,night:number) {
    if(!this.root.visible) return;
    for(const j of this.joints)if(j.moving)j.pose(seconds,night);
    for(const draw of this.streams)draw(night);
  }
  dispose() {
    this.root.removeFromParent();
    this.root.traverse(o=>{
      if(o instanceof THREE.InstancedMesh)o.dispose();
      if(o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); }
    });
    this.streams.length=0;
    this.joints.length=0;
  }
}

// One face-coloured cliff and one instanced block exercise both offshore
// programs. No buffers are uploaded for these samples, which never render.
export function coastSample() {
  const sample=new Studio('coast-sample');
  sample.land.add(0,0,-1,0,'#fff');
  sample.pen.box(0,0,0,1,1,1,0xffffff);
  sample.pool(0,0,0,1,0,0);
  return sample.finish();
}
