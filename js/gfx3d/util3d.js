/* ---------- Small helpers shared by the 3D lands: materials, painted textures, the soft glow texture,
   and the "see-through" cutaway that dissolves whatever stands between the camera and the hero. ---------- */
import * as THREE from './three.js';

/* Lambert shading: matte, and much cheaper per pixel than the physically based material.
   Every land prop goes through here, so every prop gets the cutaway too. */
export const std = (color, o = {}) =>
  cutaway(new THREE.MeshLambertMaterial({ color, flatShading: true, ...o }));

/* a canvas texture painted by a small function */
export function paintTex(w, h, paint, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* a white spot that fades to nothing at the edge: lamp glows, sparks, motes, smoke */
let GLOW = null;
export function glowTex() {
  if (GLOW) return GLOW;
  GLOW = paintTex(64, 64, (c, W) => {
    const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, W);
  });
  return GLOW;
}

/* a flame: a teardrop, white-hot at the base, fading upward; drawn additive, so it glows */
let FLAME = null;
export function flameTex() {
  if (FLAME) return FLAME;
  FLAME = paintTex(32, 64, (c, W, H) => {
    const g = c.createRadialGradient(W / 2, H * 0.78, 1, W / 2, H * 0.66, H * 0.62);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,.7)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(W / 2, 0);
    c.quadraticCurveTo(W * 0.95, H * 0.62, W / 2, H * 0.98);
    c.quadraticCurveTo(W * 0.05, H * 0.62, W / 2, 0);
    c.fill();
  });
  return FLAME;
}

/* The cutaway. Each frame the view sets CUT.at to the hero's chest. A pixel of a prop is dropped when it is
   nearer the camera than the hero, more than knee-high, and inside a cone from the camera to the hero:
   fully inside the cone it vanishes, at the cone's edge it thins out through an ordered dither, so walls and
   roofs open into a soft round window rather than a hard hole. Shadows still come from the whole prop. */
export const CUT = { at: { value: new THREE.Vector3() }, r: { value: 0 } };
/* more(shader), if given, changes the shader further (the terrain's wall texturing); key names that variant */
export function cutaway(m, more, key = '') {
  m.onBeforeCompile = sh => {
    sh.uniforms.uCutAt = CUT.at;
    sh.uniforms.uCutR = CUT.r;
    sh.vertexShader =
      'varying vec3 vCutW;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        #ifdef USE_INSTANCING
          vCutW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vCutW = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif`
      );
    sh.fragmentShader =
      `varying vec3 vCutW; uniform vec3 uCutAt; uniform float uCutR;
      float cutB2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
      float cutB4(vec2 a) { return cutB2(0.5 * a) * 0.25 + cutB2(a); }\n` +
      sh.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if (uCutR > 1.0 && vCutW.y > 7.0) {
          vec3 toH = uCutAt - cameraPosition;
          float lh = length(toH);
          vec3 dir = toH / lh, toF = vCutW - cameraPosition;
          float t = dot(toF, dir);
          if (t < lh - 14.0) {
            float r = uCutR * t / lh, d = length(toF - dir * t);
            float k = 1.0 - smoothstep(r * 0.5, r, d);
            if (k > cutB4(gl_FragCoord.xy) * 0.98 + 0.01) discard;
          }
        }`
      );
    if (more) more(sh);
  };
  m.customProgramCacheKey = () => 'cut1' + key;
  return m;
}
