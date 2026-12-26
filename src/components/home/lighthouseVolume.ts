import * as THREE from "three";

export function createLighthouseVolume(light: THREE.SpotLight, hdr = true, samples = 4) {
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples,
    depthTexture: new THREE.DepthTexture(1, 1),
  });
  const uniforms = {
    beauty: { value: target.texture },
    surfaceDepth: { value: target.depthTexture },
    lightDepth: { value: null as THREE.DepthTexture | null },
    inverseProjection: { value: new THREE.Matrix4() },
    cameraWorld: { value: new THREE.Matrix4() },
    lightMatrix: { value: light.shadow.matrix },
    lightPosition: { value: new THREE.Vector3() },
    lightDirection: { value: new THREE.Vector3() },
    lightColor: { value: light.color },
    miniature: { value: false },
    daylight: { value: 1 },
    tide: { value: 0 },
    strength: { value: 0 },
    coneCos: { value: Math.cos(light.angle) },
    innerCos: { value: Math.cos(light.angle * (1 - light.penumbra)) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 screenUv;
      void main() {
        screenUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp sampler2DShadow;
      uniform sampler2D beauty, surfaceDepth;
      uniform sampler2DShadow lightDepth;
      uniform mat4 inverseProjection, cameraWorld, lightMatrix;
      uniform vec3 lightPosition, lightDirection, lightColor;
      uniform float strength, coneCos, innerCos;
      uniform bool miniature;
      uniform float daylight, tide;
      varying vec2 screenUv;
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      vec3 worldAt(float depth) {
        vec4 p = inverseProjection * vec4(screenUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
        return (cameraWorld * vec4(p.xyz / p.w, 1.0)).xyz;
      }
      void main() {
        vec4 base = texture2D(beauty, screenUv);
        vec3 origin = worldAt(0.0);
        vec3 surface = worldAt(texture2D(surfaceDepth, screenUv).r);
        vec3 ray = normalize(worldAt(1.0) - origin);
        // Bound integration to a sphere enclosing the light cone, and stop at visible surfaces.
        vec3 offset = origin - (lightPosition + lightDirection * 20.0);
        float b = dot(offset, ray);
        float discriminant = b * b - dot(offset, offset) + 441.0;
        float scatter = 0.0;
        if (discriminant > 0.0 && strength > 0.001) {
          float start = max(0.0, -b - sqrt(discriminant));
          float end = min(length(surface - origin), -b + sqrt(discriminant));
          float stepSize = max(0.0, end - start) / 80.0;
          for (int i = 0; i < 80; i++) {
            vec3 p = origin + ray * (start + (float(i) + 0.5) * stepSize);
            vec3 delta = p - lightPosition;
            float distanceToLight = length(delta);
            float cone = smoothstep(coneCos, innerCos, dot(delta / max(distanceToLight, 0.001), lightDirection));
            if (cone > 0.0 && distanceToLight > 0.15 && distanceToLight < 40.0) {
              vec4 shadow = lightMatrix * vec4(p, 1.0);
              vec3 coord = shadow.xyz / shadow.w;
              if (all(greaterThanEqual(coord, vec3(0.0))) && all(lessThanEqual(coord, vec3(1.0)))) {
                float visibility = texture(lightDepth, vec3(coord.xy, coord.z - 0.00003));
                float fade = exp(-distanceToLight * 0.065) * (1.0 - smoothstep(28.0, 40.0, distanceToLight));
                scatter += visibility * cone * fade * stepSize;
              }
            }
          }
        }
        // Mild forward scattering brightens the shaft when looking toward its source.
        float phase = 0.65 + 0.35 * pow(max(dot(-ray, lightDirection), 0.0), 3.0);
        gl_FragColor = vec4(base.rgb + lightColor * scatter * strength * phase * 0.12, base.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec2 sea = origin.xz + ray.xz * ((-0.84 - origin.y) / ray.y);
        if (!miniature && surface.y < -1.8) {
          // A broken shelf of shallow water and little horizontal wavelets.
          // Their positions stay fixed in the bay when the camera turns.
          vec2 shoal = floor(sea * 1.35) / 1.35 + vec2(2., 1.5);
          float coast = length(shoal * vec2(1.,1.1))
            + 1.6 * sin(shoal.x * .44 + shoal.y * .27) + .85 * sin(shoal.y * .78);
          float depth = smoothstep(13., 36., coast);
          vec3 shallow = mix(vec3(.08,.34,.39),vec3(.62,.91,.81),daylight);
          vec3 deep = mix(vec3(.06,.18,.29),vec3(.1,.5,.65),daylight);
          vec2 field = vec2(sea.x * .42, sea.y * 1.45);
          field.x += floor(field.y) * .31;
          float key = hash(floor(field));
          vec2 stroke = abs(fract(field)-.5);
          float fleck = smoothstep(.884,.99,key) * (1.-smoothstep(.075,.155,stroke.y))
            * (1.-smoothstep(.12,.32,stroke.x)) * (.5+.45*sin(tide*1.7+key*174.));
          vec3 rgb = gl_FragColor.rgb;
          rgb += (key-.5) * mix(.018,.032,daylight);
          rgb = mix(rgb,mix(shallow,deep,depth),mix(.34,.46,daylight));
          rgb += fleck * mix(.14,.33,daylight);
          gl_FragColor = vec4(rgb,1.);
        }
        if (miniature) {
          // Project each ray onto the sea. The paper edge is anchored to the
          // same world-space grid as the terrain, even when the camera turns.
          vec2 cell = floor(sea + 0.5);
          vec2 home = (cell + vec2(2.0, 1.5)) / vec2(20., 17.5);
          vec2 cape = (cell - vec2(12., -12.)) / vec2(7.0, 7.);
          float d = min(length(home), 0.7 + length(cape) * 0.35);
          float n = hash(cell);
          float ripple = hash(floor(sea * vec2(.48, 1.34)));
          float grain = hash(floor(sea * 14.));
          float alpha = 1.;
          vec3 rgb = gl_FragColor.rgb;
          float luma = dot(rgb, vec3(.299,.587,.114));
          rgb = mix(vec3(luma), rgb, 1.15);
          rgb = (rgb - .47) * 1.045 + .47;
          if (surface.y < -1.8) {
            // Staggered shallows and short, bright strokes keep the coastline
            // legible without drawing a rectangular background behind it.
            float distance = d + (n - .5)*.082 + .044*sin(cell.x*1.23+cell.y*.7);
            alpha = 1.-smoothstep(1.06,1.46,distance + (n-.5)*.12);
            float foam = smoothstep(.75,1.36,distance);
            vec3 turquoise = mix(vec3(.06,.25,.33), vec3(.28,.74,.76), daylight);
            vec3 wash = mix(vec3(.21,.46,.51), vec3(.76,.93,.88), daylight);
            vec3 ink = mix(turquoise,wash,foam);
            rgb = mix(rgb,ink,.6) + (ripple-.47)*.07 + (n-.5)*.05;
            vec2 lineUv = fract(sea * vec2(.48,1.34)) - .5;
            float glint = smoothstep(.79,.96,ripple) * (1.-smoothstep(.04,.10,abs(lineUv.y)));
            glint *= 1.-smoothstep(.19,.4,abs(lineUv.x));
            glint *= .63+.3*sin(tide * 1.85+n*7.);
            rgb = mix(rgb, vec3(1.), glint);
            if (d > 1.28 && n > .92) alpha = max(alpha,.5*(1.-smoothstep(1.35,1.57,d)));
          }
          alpha *= smoothstep(.0,.066,min(min(screenUv.x,1.-screenUv.x), min(screenUv.y,1.-screenUv.y)));
          rgb += (grain-.5)*.02;
          gl_FragColor = vec4(clamp(rgb,0.,1.) * alpha, alpha);
        }
      }
    `,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const composite = new THREE.Scene();
  composite.add(new THREE.Mesh(geometry, material));
  const screenCamera = new THREE.Camera();
  const size = new THREE.Vector2();
  const destination = new THREE.Vector3();
  return {
    async prepare(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
      // Match the two actual render targets. Compiling only to the screen
      // would leave the expensive linear-color materials until first draw.
      renderer.setRenderTarget(target);
      const island = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      await Promise.all([island, renderer.compileAsync(composite, screenCamera)]);
    },
    render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, miniature = false, time = 0) {
      renderer.getDrawingBufferSize(size);
      if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      uniforms.lightDepth.value = light.shadow.map?.depthTexture ?? null;
      uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
      uniforms.cameraWorld.value.copy(camera.matrixWorld);
      light.getWorldPosition(uniforms.lightPosition.value);
      light.target.getWorldPosition(destination);
      uniforms.lightDirection.value.subVectors(destination, uniforms.lightPosition.value).normalize();
      uniforms.strength.value = light.intensity / 650;
      uniforms.miniature.value = miniature;
      uniforms.daylight.value = scene.userData.daylight ?? 1;
      uniforms.tide.value = time;
      renderer.setRenderTarget(null);
      renderer.render(composite, screenCamera);
    },
    dispose() {
      target.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
