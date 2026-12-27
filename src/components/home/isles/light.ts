import * as THREE from 'three';

// The harbour's many short-range candles cannot reach the other islands.
// Exclude them from the two full-frame water layers and from offshore
// surfaces. Sun, skylight, the lighthouse and shadows work as usual.
const distantLights = THREE.ShaderChunk.lights_fragment_begin.replaceAll('NUM_POINT_LIGHTS','0');

export function offshore(shader:{fragmentShader:string}) {
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',distantLights);
}

// Software rasterizers get inexpensive diffuse lighting. Leave material
// colors, voxel faces, water normals and the painted lantern glow intact.
const simple = `
  vec3 irradiance = vec3(0.);
  #if NUM_HEMI_LIGHTS > 0
    irradiance += getHemisphereLightIrradiance(hemisphereLights[0], normal);
  #endif
  #if NUM_DIR_LIGHTS > 0
    irradiance += directionalLights[0].color*max(dot(normal,directionalLights[0].direction),0.);
  #endif
  #if NUM_SPOT_LIGHTS > 0
    IncidentLight beam;
    getSpotLightInfo(spotLights[0],-vViewPosition,beam);
    irradiance += min(beam.color,vec3(5.))*max(dot(normal,beam.direction),0.);
  #endif
  reflectedLight.directDiffuse=diffuseColor.rgb*irradiance*RECIPROCAL_PI;
`;
const prepared = new WeakSet<THREE.Material>();
export function setSoftwareLighting(root:THREE.Object3D) {
  root.traverse(o=>{
    if(!(o instanceof THREE.Mesh))return;
    const m=o.material;
    if(!(m instanceof THREE.MeshStandardMaterial)||prepared.has(m))return;
    prepared.add(m);
    const compile=m.onBeforeCompile, key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-diffuse';
    m.onBeforeCompile=(shader,renderer)=>{
      // Substitute before the object's own hook so it can add vertex light.
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <lights_fragment_begin>',simple)
        .replace('#include <lights_fragment_maps>','')
        .replace('#include <lights_fragment_end>','');
      compile.call(m,shader,renderer);
    };
  });
}
