import * as THREE from 'three';

// A small flock banking on the updraft above the headland. The four parts of
// each wing share two pivots, and all the birds share one instanced draw call.
export function createSeaBirds(scene: THREE.Scene) {
  const flock = new THREE.Group();
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardMaterial({ roughness: .9 });
  const parts: { shape: THREE.Object3D; color: THREE.Color }[] = [];
  const block = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, hex: string) => {
    const shape = new THREE.Object3D();
    shape.scale.set(w,h,d);
    shape.position.set(x,y,z);
    parent.add(shape);
    parts.push({shape, color: new THREE.Color(hex)});
    return shape;
  };
  const birds = [1.12, .9, .69].map((size, i) => {
    const bird = new THREE.Group();
    flock.add(bird);
    bird.scale.setScalar(size);
    const cream = '#faf5dc', wing = '#9daeb0', ink = '#283e46';
    block(bird,0,0,0,.24,.23,.66,cream);
    block(bird,0,.035,.32,.22,.23,.22,cream);
    block(bird,0,.015,.49,.13,.09,.17,'#da822e');
    block(bird,0,.04,-.39,.36,.07,.24,wing);
    block(bird,0,.06,-.52,.37,.055,.07,ink);
    const wings = [-1,1].map(sign => {
      const shoulder = new THREE.Group();
      shoulder.position.set(sign*.08,.04,0);
      bird.add(shoulder);
      block(shoulder,sign*.26,0,0,.53,.105,.32,wing);
      block(shoulder,sign*.28,-.05,.16,.53,.07,.08,cream);
      const wrist = new THREE.Group();
      wrist.position.set(sign*.5,0,0);
      shoulder.add(wrist);
      block(wrist,sign*.23,0,-.04,.48,.085,.23,wing);
      block(wrist,sign*.51,0,-.1,.23,.075,.19,ink);
      block(wrist,sign*.67,0,-.17,.14,.05,.1,ink);
      return {sign, shoulder, wrist};
    });
    return {bird,wings,i};
  });
  const mesh = new THREE.InstancedMesh(geometry,material,parts.length);
  mesh.name = 'island-gulls';
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  parts.forEach(({color}, i) => mesh.setColorAt(i,color));
  scene.add(mesh);
  return {
    update(t: number) {
      const turn = t*.095;
      for (const {bird, wings, i} of birds) {
        const a = turn + i*.225;
        const r = 18 - i*3.4;
        bird.position.set(-r*Math.cos(a)+1.6, 13.25+.38*Math.cos(1.2*t+i)+i*.1, -2-r*.8*Math.sin(a)-i*1.8);
        bird.rotation.set(.12, Math.PI-Math.atan2(Math.sin(a),.80*Math.cos(a)), -.12);
        const phase = t*4.8+i*2.1+.6;
        const lift = .24+.38*Math.sin(phase)*Math.max(0,Math.cos(.95*t+i));
        for(const {shoulder,wrist,sign} of wings) {
          shoulder.rotation.z = sign * lift;
          wrist.rotation.z = sign * (-.55+.16*Math.sin(phase-.8));
        }
      }
      flock.updateMatrixWorld(true);
      parts.forEach(({shape}, i) => mesh.setMatrixAt(i,shape.matrixWorld));
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
