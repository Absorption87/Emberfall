/* ---------- Water: one small shader for every body of water in the 3D view (Hearthmoor's pond, the cave
   river, the sea). A water surface is a flat rectangle with a depth map: a little greyscale image of how deep
   the water is at each point (0 at the shore, 1 at its deepest). The shader uses it for colour (light in the
   shallows, dark in the deep), for see-through (you can see the bed where it is shallow) and for foam along the
   shore. Waves are a few moving sine ripples that tilt the surface, which catches the sun as glints.
   The sun, sky and clock are shared by every water surface and set once a frame by the view (setWater). ---------- */
import * as THREE from './three.js';

const SHARED = {
  uT: { value: 0 },
  uSun: { value: new THREE.Color() },
  uSky: { value: new THREE.Color() },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
};
export function setWater(t, sun, sky, sunDir) {
  SHARED.uT.value = t;
  SHARED.uSun.value.copy(sun.color).multiplyScalar(sun.intensity);
  SHARED.uSky.value.copy(sky.color).multiplyScalar(sky.intensity);
  SHARED.uSunDir.value.copy(sunDir);
}

const VS = `varying vec2 vUv; varying vec3 vW;
#include <fog_pars_vertex>
void main(){
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const FS = `varying vec2 vUv; varying vec3 vW;
uniform sampler2D tDepth; uniform float uT, uScale, uFoam, uClear;
uniform vec3 uShallow, uDeep, uSun, uSky, uSunDir; uniform vec2 uFlow;
#include <fog_pars_fragment>
void main(){
  float d = texture2D(tDepth, vUv).r;
  if (d < 0.02) discard; // 0 in the depth map means "no water here"
  vec2 p = vW.xz * uScale + uFlow * uT;
  /* three ripples, each a sine wave travelling its own way; their slopes tilt the surface normal */
  float a1 = p.x * 1.3 + p.y * 0.4 + uT * 1.1, a2 = p.y * 1.7 - p.x * 0.6 - uT * 0.9, a3 = (p.x + p.y) * 3.1 + uT * 1.9;
  vec3 n = normalize(vec3(cos(a1) * 0.13 - cos(a2) * 0.07 + cos(a3) * 0.06, 1.0, cos(a1) * 0.04 + cos(a2) * 0.12 + cos(a3) * 0.06));
  vec3 col = mix(uShallow, uDeep, smoothstep(0.0, 1.0, d));
  vec3 V = normalize(cameraPosition - vW);
  float diff = 0.55 + 0.45 * max(dot(n, uSunDir), 0.0);
  float spec = pow(max(dot(n, normalize(uSunDir + V)), 0.0), 90.0);
  vec3 lit = col * (uSky * 0.55 + uSun * 0.35 * diff) + uSun * spec * 0.9;
  /* foam: bands that lap at the shore, broken up by the ripples */
  float f = smoothstep(uFoam, 0.0, d) * (0.55 + 0.45 * sin(d * 70.0 - uT * 2.2 + sin(a1) * 1.5));
  lit = mix(lit, (uSky * 0.5 + uSun * 0.5), clamp(f, 0.0, 1.0) * 0.6);
  float alpha = mix(uClear, 0.94, smoothstep(0.0, 0.6, d));
  gl_FragColor = vec4(lit, max(alpha, f * 0.8));
  #include <fog_fragment>
}`;

/* a depth map from a function depth(x, y) -> 0..1 (0: no water), sampled every `cell` world units over the rectangle */
export function depthTex(x0, y0, w, h, cell, depth) {
  const nx = Math.ceil(w / cell) + 1,
    ny = Math.ceil(h / cell) + 1,
    data = new Uint8Array(nx * ny * 4);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const v = Math.max(0, Math.min(1, depth(x0 + i * cell, y0 + j * cell))) * 255,
        k = ((ny - 1 - j) * nx + i) * 4; // rows run bottom-up in a texture
      data[k] = data[k + 1] = data[k + 2] = v;
      data[k + 3] = 255;
    }
  const t = new THREE.DataTexture(data, nx, ny);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/* a water surface over the rectangle (x0, y0, w, h) at height `level` */
export function makeWater({
  x0,
  y0,
  w,
  h,
  level,
  depth,
  shallow = '#3fb8c0',
  deep = '#0c3a5a',
  flow = [0.02, 0.01],
  scale = 0.05,
  foam = 0.14,
  clear = 0.45,
}) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        tDepth: { value: null },
        uShallow: { value: new THREE.Color(shallow) },
        uDeep: { value: new THREE.Color(deep) },
        uFlow: { value: new THREE.Vector2(flow[0], flow[1]) },
        uScale: { value: scale },
        uFoam: { value: foam },
        uClear: { value: clear },
      },
    ]),
    vertexShader: VS,
    fragmentShader: FS,
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  m.uniforms.tDepth.value = depth;
  Object.assign(m.uniforms, SHARED);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x0 + w / 2, level, y0 + h / 2);
  mesh.renderOrder = 1;
  return mesh;
}
