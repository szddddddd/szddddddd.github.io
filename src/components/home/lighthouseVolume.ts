import * as THREE from "three";
import { sites, type View } from './isles/chart';

const position = ({x,z}: View) => `vec2(${x}.0,${z}.0)`;

export function createLighthouseVolume(light: THREE.SpotLight, hdr = true, samples = 4, shadows = true) {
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
    wash: { value: new THREE.Vector4() },
    miniature: { value: false },
    cellar: { value: false },
    daylight: { value: 1 },
    tide: { value: 0 },
    strength: { value: 0 },
    coneCos: { value: Math.cos(light.angle) },
    innerCos: { value: Math.cos(light.angle * (1 - light.penumbra)) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    defines:shadows?{CAST_LIGHT:1}:{},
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
      #ifdef CAST_LIGHT
        uniform sampler2DShadow lightDepth;
      #endif
      uniform mat4 inverseProjection, cameraWorld, lightMatrix;
      uniform vec3 lightPosition, lightDirection, lightColor;
      uniform float strength, coneCos, innerCos;
      uniform vec4 wash;
      uniform bool miniature, cellar;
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
      // Apply the compass wash in the existing screen-space pass, after
      // the colour conversion. The underlying water and its depth stay intact.
      void compassWash() {
        vec2 p=(screenUv-wash.xy)*wash.zw;
        float r=length(p);
        if (r>=.98) return;
        float opacity=.91-.15*clamp((r-.1)/.38,0.,1.)-.76*clamp((r-.48)/.5,0.,1.);
        vec3 ink=cellar ? vec3(15.,17.,36.) : daylight<.5 ? vec3(16.,35.,47.) : vec3(195.,237.,226.);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,ink/255.,opacity);
      }
      void main() {
        vec4 base = texture2D(beauty, screenUv);
        if (cellar) {
          gl_FragColor=base;
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          vec2 c=(screenUv-.5)*vec2(1.36,1.);
          if(texture2D(surfaceDepth,screenUv).r>=.99999){
            // Drifting cinders in the space behind the cutaway.
            vec2 tile=floor(c*vec2(220.,180.));
            vec3 fog=mix(vec3(.051,.066,.134),vec3(.305,.122,.185),exp(-7.*dot(c+vec2(0.,.27),c+vec2(0.,.27))));
            fog+=(hash(floor(tile/3.))-.5)*.016;
            vec2 spark=tile-vec2(floor(tide*1.8),floor(tide*6.));
            fog+=vec3(.91,.47,.1)*smoothstep(.997,.9999,hash(spark))*(.48+.36*sin(tide+hash(spark)*34992.));
            gl_FragColor=vec4(fog,1.);
          }
          compassWash();
          return;
        }
        vec3 origin = worldAt(0.0);
        vec3 surface = worldAt(texture2D(surfaceDepth, screenUv).r);
        vec3 ray = -cameraWorld[2].xyz; // Orthographic camera
        // Bound integration to a sphere enclosing the light cone, and stop at visible surfaces.
        vec3 offset = origin - (lightPosition + lightDirection * 20.0);
        float b = dot(offset, ray);
        float discriminant = b * b - dot(offset, offset) + 441.0;
        float scatter = 0.0;
        if (discriminant > 0.0 && strength > 0.001) {
          float start = max(0.0, -b - sqrt(discriminant));
          float end = min(length(surface - origin), -b + sqrt(discriminant));
          // Intersect the ray with the cone before sampling the shadow map.
          // A nearly parallel ray keeps the conservative sphere interval.
          vec3 delta0=origin-lightPosition;
          float u=dot(delta0, lightDirection), v=dot(ray, lightDirection);
          float k=coneCos*coneCos;
          float a=k-v*v;
          if(a>.0005){
            float q=k*dot(delta0,ray)-u*v;
            float h=q*q-a*(k*dot(delta0,delta0)-u*u);
            float root=sqrt(max(0.,h));
            start=max(start,(-q-root)/a);
            end=min(end,(-q+root)/a);
          }
          if(max(u+v*start,u+v*end)<=0.)end=start;
          int samples=int(clamp(ceil((end-start)*2.25),10.,32.));
          float stepSize=(end-start)/float(samples);
          for (int i = 0; i < 32; i++) {
            if(stepSize<=0.||i>=samples)break;
            vec3 p = origin + ray * (start + (float(i) + 0.5) * stepSize);
            vec3 delta = p - lightPosition;
            float distanceToLight = length(delta);
            float cone = smoothstep(coneCos, innerCos, dot(delta / max(distanceToLight, 0.001), lightDirection));
            if (cone > 0.0 && distanceToLight > 0.15 && distanceToLight < 40.0) {
              #ifdef CAST_LIGHT
                vec4 shadow = lightMatrix * vec4(p, 1.0);
                vec3 coord = shadow.xyz / shadow.w;
                if (any(lessThan(coord,vec3(0.)))||any(greaterThan(coord,vec3(1.)))) continue;
                float visibility = texture(lightDepth, vec3(coord.xy, coord.z - 0.00003));
              #else
                float visibility = .75;
              #endif
              float fade = exp(-distanceToLight * 0.065) * (1.0 - smoothstep(28.0, 40.0, distanceToLight));
              scatter += visibility * cone * fade * stepSize;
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
          vec2 shoal = floor(sea*1.52)/1.52;
          float grain = hash(floor(shoal*1.52));
          float current = .76*sin(shoal.x*.44+shoal.y*.27)+.51*sin(shoal.y*.78)+.52*(grain-.5);
          vec2 bank=shoal+vec2(1.7,1.5);
          float home=length(bank*vec2(.94,1.07))-16.+current;
          vec2 bay=(shoal-${position(sites.reef)})*vec2(.87,1.);
          float reef=length(bay)-8.6+current;
          float keep=length((shoal-${position(sites.keep)})*vec2(1.04,1.09))-9.5+current;
          float peak=length((shoal-${position(sites.moon)})*vec2(.82,1.08))-8.3+current;
          float coast=min(min(home,reef),min(keep,peak));
          float depth=smoothstep(-1.9,11.5,coast);
          vec3 shallow=mix(vec3(.053,.368,.411),vec3(.57,.906,.815),daylight);
          vec3 deep=mix(vec3(.052,.142,.265),vec3(.02,.381,.594),daylight);
          vec3 water=mix(shallow,deep,depth);
          water=mix(water,mix(vec3(.023,.475,.527),vec3(.184,1.,.815),daylight),.76*(1.-smoothstep(-3.,8.6,reef)));
          water=mix(water,mix(vec3(.229,.13,.303),vec3(.196,.371,.569),daylight),.9*(1.-smoothstep(-1.,8.,keep)));
          water=mix(water,mix(vec3(.026,.254,.571),vec3(.333,.769,.986),daylight),.82*(1.-smoothstep(.1,8.,peak)));
          float border=1.-smoothstep(.15,1.35,abs(coast-1.23-.26*sin(tide*1.19+current)));
          float fringe=1.-smoothstep(.19,.63,abs(coast-3.7-current));
          float foam=(.9*border+.38*fringe)*smoothstep(.19,.88,grain);
          water+=vec3(.23,.22,.18)*foam;
          vec2 field = vec2(sea.x * .42, sea.y * 1.45);
          field.x += floor(field.y) * .31;
          float key = hash(floor(field));
          vec2 stroke = abs(fract(field)-.5);
          float fleck = smoothstep(.884,.99,key) * (1.-smoothstep(.075,.155,stroke.y))
            * (1.-smoothstep(.12,.32,stroke.x)) * (.5+.45*sin(tide*1.7+key*174.));
          vec3 rgb = gl_FragColor.rgb;
          rgb += (key-.5) * mix(.018,.032,daylight);
          rgb = mix(rgb,water,mix(.49,.53,daylight));
          rgb += (1.-depth)*.042*(grain-.6);
          rgb += fleck * mix(.14,.33,daylight);
          gl_FragColor = vec4(rgb,1.);
        }
        if (!miniature) compassWash();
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
    chartSize(width:number, height:number, rem:number) {
      // Match the compact label used in landscape orientation.
      const compact=matchMedia('(max-height:640px) and (min-width:531px)').matches;
      const w=width/rem,h=height/rem;
      if (compact) uniforms.wash.value.set(9.5/w,1-1.1/h,w/21,h/4.4);
      else uniforms.wash.value.set(6.4/w,1-1.8/h,w/17,h/6.9);
    },
    async prepare(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
      // Match the two actual render targets. Compiling only to the screen
      // would leave the expensive linear-color materials until first draw.
      renderer.setRenderTarget(target);
      const island = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      await Promise.all([island, renderer.compileAsync(composite, screenCamera)]);
    },
    // Start linking while the chart module is in flight. The real
    // materials will claim these programs and wait for them in warm().
    prime(renderer:THREE.WebGLRenderer, sample:THREE.Object3D, camera:THREE.Camera, scene:THREE.Scene) {
      const previous = renderer.getRenderTarget();
      try {
        renderer.setRenderTarget(target);
        renderer.compile(sample,camera,scene);
      } finally { renderer.setRenderTarget(previous); }
    },
    async warm(renderer: THREE.WebGLRenderer, object: THREE.Object3D, camera: THREE.Camera, scene: THREE.Scene) {
      const previous = renderer.getRenderTarget();
      let ready;
      try {
        renderer.setRenderTarget(target);
        ready = renderer.compileAsync(object, camera, scene);
      } finally { renderer.setRenderTarget(previous); }
      await ready;
    },
    // compileAsync doesn't upload instance buffers or create depth
    // programs. Exercise both on a tiny viewport in the existing target.
    // Never touch the displayed canvas or leave the main shadow pass dirty.
    preview(renderer:THREE.WebGLRenderer, scene:THREE.Scene) {
      const previous=renderer.getRenderTarget();
      const viewport=target.viewport.clone();
      const pending=renderer.shadowMap.needsUpdate;
      const camera=new THREE.OrthographicCamera(-16,16,16,-16,.5,100);
      camera.position.set(0,25,45);
      camera.lookAt(0,3,0);
      try {
        target.viewport.set(0,0,8,8);
        renderer.setRenderTarget(target);
        renderer.shadowMap.needsUpdate=true;
        renderer.render(scene,camera);
      } finally {
        target.viewport.copy(viewport);
        renderer.setRenderTarget(previous);
        renderer.shadowMap.needsUpdate=pending;
      }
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
      uniforms.cellar.value = scene.userData.cellar === true;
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
