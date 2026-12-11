/* ---------- The finishing pass: the frame is drawn to an off-screen image, then shown with a tilt-shift
   blur: sharp in a band around the hero, soft toward the top and bottom, like a miniature. ---------- */
import * as THREE from './three.js';

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 });
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.rt.texture },
        uRes: { value: new THREE.Vector2(1, 1) },
        uFocus: { value: 0.46 },
        uBlur: { value: 7 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uFocus, uBlur; varying vec2 vUv;
        void main(){
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          float rad = uBlur * smoothstep(0.14, 0.5, abs(vUv.y - uFocus));
          if (rad > 0.4) {  // only the soft bands pay for the blur
            vec3 acc = col;
            for (int i = 0; i < 8; i++) {
              float fi = float(i), a = fi * 2.39996, r = sqrt((fi + 0.5) / 8.0);
              acc += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * rad / uRes).rgb;
            }
            col = acc / 9.0;
          }
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  /* edge smoothing: 0 (off), 2 or 4 samples; the off-screen image is rebuilt when it changes */
  setSamples(n) {
    if (this.rt.samples === n) return;
    this.rt.samples = n;
    this.rt.dispose();
  }
  setSize(w, h) {
    this.rt.setSize(w, h);
    this.mat.uniforms.uRes.value.set(w, h);
  }
  render(scene, camera) {
    this.r.setRenderTarget(this.rt);
    this.r.render(scene, camera);
    this.r.setRenderTarget(null);
    this.r.render(this.scene, this.cam);
  }
}
