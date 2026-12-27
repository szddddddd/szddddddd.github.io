import * as THREE from 'three';

// The original cast is rigged with a group at every knee, wrist and hoof.
// Keep those pivots (and all behaviour) but submit small opaque parts as one
// instance stream. Exclude special materials, illuminated props and hit areas.
export function batchTroupe(scene: THREE.Scene) {
  const parts: (THREE.Mesh|THREE.InstancedMesh)[] = [];
  let capacity=0;
  scene.traverse(o=>{
    if (!(o instanceof THREE.Mesh && o.geometry instanceof THREE.BoxGeometry &&
        o.material instanceof THREE.MeshStandardMaterial && !o.material.transparent &&
        !o.material.map && !o.material.vertexColors && o.material.emissive.getHex()===0 &&
        o.castShadow && o.receiveShadow && o.layers.mask===1)) return;
    const {width,height,depth}=o.geometry.parameters;
    if (width!==1 || height!==1 || depth!==1) return;
    const count=o instanceof THREE.InstancedMesh ? o.instanceMatrix.count : 1;
    if(count>175) return;
    for(let parent=o.parent;parent;parent=parent.parent) {
      if (parent.name.startsWith('fishery-')) return;
    }
    parts.push(o);
    capacity+=count;
    // Do not overwrite visibility switches used by the animation controllers.
    o.layers.disable(0);
  });
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({roughness:.87}),capacity);
  mesh.name='village-troupe';
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  const local=new THREE.Matrix4(), world=new THREE.Matrix4(),color=new THREE.Color();
  function shown(o:THREE.Object3D) {
    for(let p:THREE.Object3D|null=o;p;p=p.parent) if(!p.visible) return false;
    return true;
  }
  function update() {
    scene.updateMatrixWorld();
    let k=0;
    for (const o of parts) {
      if (!shown(o))continue;
      const tint=(o.material as THREE.MeshStandardMaterial).color;
      if (o instanceof THREE.InstancedMesh) {
        for(let i=0;i<o.count;i++) {
          o.getMatrixAt(i,local);
          mesh.setMatrixAt(k, world.multiplyMatrices(o.matrixWorld,local));
          if(o.instanceColor) o.getColorAt(i,color);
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
    update,
    dispose(){
      for(const o of parts)o.layers.enable(0);
      mesh.removeFromParent();mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();
    },
  };
}
