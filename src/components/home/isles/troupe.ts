import * as THREE from 'three';

type Paint = THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
type Part = THREE.Mesh<THREE.BoxGeometry,Paint>;
const fixtures = new Set(['fishery-work-platform','fishery-storage-crates','fishery-drying-net',
  'fishery-sorting-table','fishery-barrel','fishery-lantern']);

// Keep the individual pivots and bounding boxes for animation, picking and
// walking clearances. Only the copies in the instance buffers are rendered.
export function batchTroupe(scene: THREE.Scene) {
  const cast:Part[]=[], sparks:Part[]=[], dock:Part[]=[];
  scene.traverse(o=>{
    if (!(o instanceof THREE.Mesh && o.geometry instanceof THREE.BoxGeometry &&
        o.layers.mask===1 && o.material.visible && !o.material.transparent &&
        !o.material.map && !o.material.vertexColors)) return;
    const {width,height,depth}=o.geometry.parameters;
    if (width!==1 || height!==1 || depth!==1) return;
    if(o.material instanceof THREE.MeshBasicMaterial && !o.castShadow && !o.receiveShadow && o.material.toneMapped) {
      sparks.push(o);
      return;
    }
    if(!(o.material instanceof THREE.MeshStandardMaterial && o.material.emissive.getHex()===0 &&
        o.castShadow && o.receiveShadow))return;
    if(o instanceof THREE.InstancedMesh && o.instanceMatrix.count>175)return;
    // The boat and collection shed have their own hover lighting.
    for(let parent=o.parent;parent;parent=parent.parent) {
      if (parent.name.startsWith('fishery-')) {
        if (fixtures.has(parent.name)) dock.push(o);
        return;
      }
    }
    cast.push(o);
  });
  const local=new THREE.Matrix4(), world=new THREE.Matrix4(),color=new THREE.Color();
  function shown(o:THREE.Object3D) {
    for(let p:THREE.Object3D|null=o;p;p=p.parent) if(!p.visible) return false;
    return true;
  }
  function batch(parts:Part[], name:string, material:Paint, fixed=false) {
    let capacity=0;
    for(const o of parts) {
      capacity+=o instanceof THREE.InstancedMesh?o.instanceMatrix.count:1;
      o.layers.disable(0);
    }
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),material,capacity);
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=material instanceof THREE.MeshStandardMaterial;
    mesh.frustumCulled=fixed;
    mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3);
    if(!fixed) {
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    scene.add(mesh);
    function pack() {
      let k=0;
      for(const o of parts) {
        if(!shown(o))continue;
        const tint=o.material.color;
        if(o instanceof THREE.InstancedMesh) {
          for(let i=0;i<o.count;i++) {
            o.getMatrixAt(i,local);
            mesh.setMatrixAt(k,world.multiplyMatrices(o.matrixWorld,local));
            if(o.instanceColor)o.getColorAt(i,color);
            mesh.setColorAt(k++,o.instanceColor?color.multiply(tint):tint);
          }
        } else {
          mesh.setMatrixAt(k,o.matrixWorld);
          mesh.setColorAt(k++,tint);
        }
      }
      mesh.count=k;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor!.needsUpdate=true;
    }
    return {
      pack,
      dispose() {
        for(const o of parts)o.layers.enable(0);
        mesh.removeFromParent();
        mesh.dispose();
        mesh.geometry.dispose();
        material.dispose();
      },
    };
  }
  const people=batch(cast,'village-troupe',new THREE.MeshStandardMaterial({roughness:.87}));
  const fire=batch(sparks,'sparks',new THREE.MeshBasicMaterial());
  const pier=batch(dock,'fixed-pier',new THREE.MeshStandardMaterial({roughness:.85}),true);
  let packed=false;
  return {
    update() {
      scene.updateMatrixWorld();
      if(!packed){pier.pack();packed=true;}
      people.pack();
      fire.pack();
    },
    dispose() {people.dispose();fire.dispose();pier.dispose();},
  };
}
