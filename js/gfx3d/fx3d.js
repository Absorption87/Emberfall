/* ---------- Effects in 3D. The game keeps its own lists (tgs, fx, projs, parts) exactly as in 2D; each frame
   this module shows them as objects in the 3D scene, so they sit on the ground, go behind walls and get
   lit by the fog like everything else:
   - decals: flat rings, discs and arcs on the ground (danger zones, target rings, ripples, spin and slash arcs).
     One small shader draws every kind; a pool of quads is reused frame to frame.
   - sprites: soft additive glows that always face the camera (lamps, projectiles, portals, sparks, smoke).
   - points: the game's particles, plus drifting motes for each zone's ambience (ash, spores, fireflies).
   The few effects that read better flat (lightning, a shield bubble, stun stars, combo pips) are still drawn
   on the 2D canvas, at their 3D positions. ---------- */
import * as THREE from './three.js';
import { glowTex, flameTex } from './util3d.js';

const DECAL_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/* a ring from uIn to 1 (radius fractions), a filled disc out to uFillR, an arc from uArc.x of length uArc.y,
   optional dashes, optional warning stripes inside */
const DECAL_FS = `varying vec2 vUv;
uniform vec3 uCol; uniform float uA, uIn, uFill, uFillR, uDash, uRot, uStripe; uniform vec2 uArc;
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float ang = atan(p.y, p.x);
  if (mod(ang - uArc.x, 6.2831853) > uArc.y) discard;
  float aa = fwidth(r) * 1.5;
  float ring = smoothstep(uIn - aa, uIn, r) * (1.0 - smoothstep(1.0 - aa, 1.0, r));
  if (uDash > 0.0 && fract((ang + uRot) * uDash / 6.2831853) > 0.55) ring = 0.0;
  float fill = r < uFillR ? uFill : 0.0;
  vec3 col = uCol;
  if (uStripe > 0.0 && r < uIn && fract((p.x + p.y) * uStripe) < 0.3) { col = vec3(0.02); fill = max(fill, 0.3); }
  float al = max(ring * uA, fill);
  if (al < 0.005) discard;
  gl_FragColor = vec4(col, al);
}`;

const C = new THREE.Color();
const TAU = Math.PI * 2;

/* CSS colours from the game ('#ffd86b', 'rgba(60,50,50,.55)') to linear rgb + alpha, cached */
const CSS = new Map();
function css(s) {
  let v = CSS.get(s);
  if (v) return v;
  let r = 1,
    g = 1,
    b = 1,
    a = 1;
  if (s[0] === '#') {
    const h = s.length === 4 ? s.replace(/#(.)(.)(.)/, '#$1$1$2$2$3$3') : s;
    r = parseInt(h.slice(1, 3), 16) / 255;
    g = parseInt(h.slice(3, 5), 16) / 255;
    b = parseInt(h.slice(5, 7), 16) / 255;
  } else {
    const m = s.match(/[\d.]+/g);
    if (m) {
      r = m[0] / 255;
      g = m[1] / 255;
      b = m[2] / 255;
      a = m[3] != null ? +m[3] : 1;
    }
  }
  C.setRGB(r, g, b, THREE.SRGBColorSpace);
  v = [C.r, C.g, C.b, a];
  if (CSS.size < 400) CSS.set(s, v);
  return v;
}

/* a pool of things made on demand and reused: take() hands out the next one, end() hides the rest */
class Pool {
  constructor(make) {
    this.make = make;
    this.all = [];
    this.n = 0;
  }
  take() {
    const o = this.all[this.n] || (this.all[this.n] = this.make());
    this.n++;
    o.visible = true;
    return o;
  }
  end() {
    for (let i = this.n; i < this.all.length; i++) this.all[i].visible = false;
    this.n = 0;
  }
}

/* points with their own size and colour each; square (like the 2D particles) or soft and additive (motes) */
function pointCloud(max, soft) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(max * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(max * 4), 4));
  g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(max), 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 400 }, uFog: { value: new THREE.Color() } },
    vertexShader: `attribute float size; attribute vec4 color; varying vec4 vC; uniform float uScale;
      void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = max(1.5, size * uScale / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: soft
      ? `varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard;
          gl_FragColor = vec4(vC.rgb * (1.0 - d) * (1.0 - d) * vC.a, 1.0); }`
      : `varying vec4 vC; void main(){ gl_FragColor = vC; }`,
    transparent: true,
    depthWrite: false,
    blending: soft ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  p.max = max;
  return p;
}

export class Fx3D {
  constructor(scene) {
    this.scene = scene;
    const quad = new THREE.PlaneGeometry(2, 2);
    this.decals = new Pool(() => {
      const m = new THREE.Mesh(
        quad,
        new THREE.ShaderMaterial({
          uniforms: {
            uCol: { value: new THREE.Color() },
            uA: { value: 1 },
            uIn: { value: 0.9 },
            uFill: { value: 0 },
            uFillR: { value: 0 },
            uDash: { value: 0 },
            uRot: { value: 0 },
            uStripe: { value: 0 },
            uArc: { value: new THREE.Vector2(0, TAU) },
          },
          vertexShader: DECAL_VS,
          fragmentShader: DECAL_FS,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      m.frustumCulled = false;
      m.renderOrder = 2;
      scene.add(m);
      return m;
    });
    this.sprites = new Pool(() => {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex(),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
        })
      );
      s.renderOrder = 3;
      scene.add(s);
      return s;
    });
    this.puffs = new Pool(() => {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex(), depthWrite: false, transparent: true })
      );
      s.renderOrder = 3;
      scene.add(s);
      return s;
    });
    this.flames = new Pool(() => {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: flameTex(),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
        })
      );
      s.center.set(0.5, 0.05); // the sprite stands on its base
      s.renderOrder = 3;
      scene.add(s);
      return s;
    });
    /* glows that belong to characters: drawn over the scene (not hidden by the floor they would cut into) */
    this.auras = new Pool(() => {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex(),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          transparent: true,
        })
      );
      s.renderOrder = 4;
      scene.add(s);
      return s;
    });
    const arrowGeo = new THREE.BoxGeometry(18, 1.6, 1.6);
    arrowGeo.translate(-9, 0, 0);
    this.arrows = new Pool(() => {
      const m = new THREE.Mesh(arrowGeo, new THREE.MeshBasicMaterial({ color: '#c9a26b' }));
      scene.add(m);
      return m;
    });
    this.parts = pointCloud(900, false);
    this.motes = pointCloud(80, true);
    this.mote = [];
    scene.add(this.parts, this.motes);
  }
  /* a flat decal: on the ground at (x, y), or standing and facing the camera if cam is given */
  decal(x, y, r, col, o = {}, h = 0.6, cam = null) {
    const d = this.decals.take(),
      u = d.material.uniforms;
    d.position.set(x, h, y);
    if (cam) d.quaternion.copy(cam.quaternion);
    else d.rotation.set(-Math.PI / 2, 0, 0);
    d.scale.set(r, r, 1);
    const c = css(col);
    u.uCol.value.setRGB(c[0], c[1], c[2]);
    u.uA.value = (o.a ?? 1) * c[3];
    u.uIn.value = o.w != null ? Math.max(0, 1 - o.w / r) : 0.9;
    u.uFill.value = o.fill || 0;
    u.uFillR.value = o.fillR ?? (o.fill ? 1 : 0);
    u.uDash.value = o.dash || 0;
    u.uRot.value = o.rot || 0;
    u.uStripe.value = o.stripe || 0;
    u.uArc.value.set(o.a0 || 0, o.len ?? TAU);
    return d;
  }
  /* a fire of size k at (x, h, y): three flickering tongues of flame over a warm glow */
  fire(x, h, y, k, seed = 0) {
    const cols = [
      [1, 0.42, 0.12],
      [1, 0.75, 0.3],
      [1, 0.55, 0.18],
    ];
    for (let i = 0; i < 3; i++) {
      const s = this.flames.take(),
        f = 0.8 + 0.2 * Math.sin(T * (11 + i * 3) + seed + i * 2) * Math.sin(T * 5.3 + i),
        c = cols[i];
      s.position.set(x + (i - 1) * 4 * k, h, y + (i === 1 ? 1 : 0));
      s.scale.set(9 * k * (i === 1 ? 1.2 : 0.9), 22 * k * f * (i === 1 ? 1.25 : 1), 1);
      s.material.color.setRGB(c[0], c[1], c[2]);
    }
    this.glow(x, h + 8 * k, y, 30 * k, '255,140,60', 0.45 + 0.08 * Math.sin(T * 9 + seed));
  }
  /* a soft additive glow of radius r */
  glow(x, h, y, r, rgb, a) {
    if (!(a > 0.01) || !(r > 0)) return;
    const s = this.sprites.take(),
      c = css(`rgb(${rgb})`);
    s.position.set(x, h, y);
    s.scale.set(r * 2, r * 2, 1);
    s.material.color.setRGB(c[0] * a, c[1] * a, c[2] * a);
    return s;
  }
  frame(V, L, cam) {
    const night = V.night;
    /* ---- ground decals ---- */
    for (const g of tgs) {
      const p = g.t / g.dur;
      if (SET.cb) {
        this.decal(g.x, g.y, g.r, '#ffe640', { w: 3, fill: 0.22, fillR: 1, stripe: 0.09 * g.r });
        this.decal(g.x, g.y, Math.max(1, g.r * p), 'rgba(255,235,80,.45)', { w: 0, fill: 0.45 });
      } else {
        this.decal(g.x, g.y, g.r, '#ff7850', {
          w: 2.5,
          a: 0.6 + 0.4 * Math.sin(T * 20),
          fill: 0.2,
          fillR: 1,
        });
        this.decal(g.x, g.y, Math.max(1, g.r * p), '#ff5a32', { w: 0, fill: 0.35 });
      }
    }
    for (const n of npcs) {
      if (n.k === 'portal' && V.near(n, 200)) {
        const lock = n.need && !fl()[n.need],
          rgb = lock ? '140,140,150' : n.rgb || '160,220,255';
        this.decal(n.x, n.y, 30, `rgb(${rgb})`, { w: 4, a: 0.8, fill: 0.25, fillR: 0.9 });
        this.decal(n.x, n.y + 2, 24, `rgb(${rgb})`, { w: 4, a: 0.9, dash: 6, rot: T * 1.5 }, 30, cam);
        this.glow(n.x, 34, n.y + 2, 36, rgb, lock ? 0.2 : 0.4 + 0.08 * Math.sin(T * 3));
      } else if (n.k === 'lightwell' && V.near(n, 100) && lampReady(n, HAZ.lampCd))
        this.glow(n.x, 28, n.y + 4, 26, '120,200,255', 0.45);
    }
    for (const n of nodes)
      if (n.k === 'fish' && !n.dead && V.near(n, 60))
        for (let i = 0; i < 3; i++) {
          const r = ((T * 14 + i * 9) % 27) + 4;
          this.decal(n.x, n.y, r, '#ffffff', { w: 1.5, a: 0.6 - r / 45 }, (L.water ?? 0) + 0.4);
        }
    for (const m of mobs) {
      if (m.sub > 0 && !m.dead)
        for (let i = 0; i < 3; i++) {
          const r = ((T * 30 + i * 20) % 60) + 10;
          this.decal(
            m.dx || m.x,
            m.dy || m.y,
            r,
            '#c8f0ff',
            { w: 2, a: 0.6 - r / 120 },
            Math.max(0.6, (L.water ?? 0) + 0.4)
          );
        }
    }
    for (const e of V.actors.shown) {
      if (e.root > 0) this.decal(e.x, e.y, (e.sz || 12) + 8, 'rgba(190,240,255,.55)', { w: 0, fill: 0.55 });
      else if (e.slow > 0) this.decal(e.x, e.y, (e.sz || 12) + 5, 'rgba(150,220,255,.8)', { w: 2 });
    }
    for (const tm of totems)
      if (tm.kind === 'tide')
        this.decal(tm.x, tm.y, 170, 'rgba(140,220,255,.35)', { w: 2, dash: 30, rot: T * 0.3 });
    if (pl && pl.moveTo) {
      this.decal(pl.moveTo.x, pl.moveTo.y, 9, 'rgba(140,255,140,.7)', { w: 2 });
      if (pl.path && pl.path.length > 1)
        for (const p of pl.path.slice(0, -1))
          this.decal(p[0], p[1], 2.5, 'rgba(200,255,200,.35)', { w: 0, fill: 0.35 });
    }
    const ring = (t, col, dash) =>
      this.decal(t.x, t.y + 1, (t.sz || 12) * (t.s > 1 ? 1.2 : 1) + 8, col, {
        w: 2.5,
        dash: dash ? 14 : 0,
        rot: T * 1.2,
      });
    if (pl && pl.target && !(pl.target.sub > 0))
      ring(pl.target, pl.target.npc || pl.target.node ? '#f2e14e' : pl.target.dead ? '#888' : '#ff4a3a', 1);
    if (hover && hover !== (pl && pl.target) && hover.k !== 'well') ring(hover, 'rgba(255,255,255,.45)');
    if (pl && allDone() && !pl.fl.maren && MAP.id === 'over')
      this.glow(400, 12, 902, 34 + 4 * Math.sin(T * 2), '255,150,70', 0.4);

    /* ---- effects from the game's fx list ---- */
    for (const f of fx) {
      const p = f.t / f.dur;
      if (f.t < 0) continue;
      if (f.k === 'ring') this.decal(f.x, f.y, f.r * (0.3 + 0.7 * p), f.col, { w: 4, a: 1 - p });
      else if (f.k === 'spin')
        this.decal(f.x, f.y, 70, `rgba(255,240,220,${1 - p})`, { w: 5, a0: -(p * 12 + 3.5), len: 3.5 }, 6);
      else if (f.k === 'knives')
        this.decal(f.x, f.y, 20 + p * 80, `rgba(230,235,245,${1 - p})`, { w: 10, dash: 10 }, 6);
      else if (f.k === 'slash')
        this.decal(
          f.x - f.f * 6,
          f.y + 4,
          20,
          `rgba(255,250,230,${1 - p})`,
          { w: 3.5, a0: 0.2 - p * 1.6, len: 1.4 },
          22,
          cam
        );
      else if (f.k === 'glowpt') this.glow(f.x, 14, f.y, 40 + 40 * p, f.rgb, 0.6 * (1 - p));
      else if (f.k === 'beam') {
        const s = this.glow(f.x, 80, f.y, 1, '255,240,180', 0.8 * (1 - p));
        if (s) s.scale.set(34, 180, 1);
      } else if (f.k === 'meteor') {
        const q = 1 - p;
        this.glow(f.x + 140 * q, 12 + 260 * q, f.y, 36, '255,140,60', 0.9);
        this.glow(f.x + 140 * q, 12 + 260 * q, f.y, 10, '255,230,170', 1);
        this.glow(f.x + 170 * q, 52 + 260 * q, f.y, 18, '255,170,90', 0.4);
      }
    }
    /* ---- the glows of characters' sprites (herbs, echo stones, wisps, the Heart) ---- */
    for (const cd of V.actors.cards) {
      if (!cd.e || !cd.mesh.visible || !cd.glows) continue;
      const e = cd.e;
      for (const [dx, dh, r, rgb, a] of cd.glows) {
        if (!(a > 0.02) || !(r > 0)) continue;
        const s = this.auras.take(),
          c = css(`rgb(${rgb})`),
          k = Math.min(0.8, a * 1.1);
        s.position.set(e.x + dx, Math.max(2, dh), e.y + 2);
        s.scale.setScalar(Math.min(r, 200) * 2);
        s.material.color.setRGB(c[0] * k, c[1] * k, c[2] * k);
      }
    }
    /* ---- projectiles and arrows ---- */
    for (const p of projs) {
      if (p.arrow) {
        const a = this.arrows.take();
        a.position.set(p.x, 22, p.y);
        a.rotation.set(0, -(p.a || 0), 0);
        continue;
      }
      const c = css(p.col);
      this.glow(p.x, 22, p.y, p.sz * 3, `${(c[0] * 255) | 0},${(c[1] * 255) | 0},${(c[2] * 255) | 0}`, 1);
      this.glow(p.x, 22, p.y, p.sz * 0.9, '255,248,224', 1);
    }
    /* ---- lamp glows (at night or in the dark), siege fires, chimney smoke ---- */
    for (const [x, h, y, rgb, r, always] of L.glows) {
      const a = typeof always === 'function' ? always() : always || 0.45 * night;
      if (a > 0.02 && V.near({ x, y }, 260)) this.glow(x, h, y, r * 1.25, rgb, a);
    }
    if (typeof SG !== 'undefined' && SG.on && SG.fires && MAP === MAPS.over)
      for (const f of SG.fires)
        if (f.on) {
          this.glow(f.x, 30, f.y, 70, '255,120,40', 0.5 + 0.15 * Math.sin(T * 7 + f.x));
          for (let i = 0; i < 3; i++) this.fire(f.x - 24 + i * 24, 2, f.y + (i % 2) * 6, 1.6, f.x + i);
        }
    for (const [x, h, y, k] of L.fires || []) if (V.near({ x, y }, 200)) this.fire(x, h, y, k, x);
    for (const [x, h, y] of L.smoke || [])
      if (V.near({ x, y }, 300))
        for (let i = 0; i < 4; i++) {
          const t = (T * 0.35 + i / 4 + x * 0.013) % 1,
            s = this.puffs.take();
          s.position.set(x + Math.sin(t * 5 + i) * 5 + t * 18, h + t * 60, y - t * 6);
          s.scale.setScalar(8 + t * 26);
          s.material.color.set(L.smokeCol || (MAP.id === 'deep' ? '#3a3330' : '#d8d4cc'));
          s.material.opacity = 0.32 * Math.sin(t * Math.PI) * (1 - 0.5 * night);
        }
    /* ---- the game's particles: each keeps the ground row it started on; rising on screen means rising in 3D ---- */
    this.points(V);
    this.ambience(V);
    this.decals.end();
    this.sprites.end();
    this.puffs.end();
    this.auras.end();
    this.flames.end();
    this.arrows.end();
  }
  points(V) {
    const P = this.parts,
      pos = P.geometry.attributes.position.array,
      col = P.geometry.attributes.color.array,
      sz = P.geometry.attributes.size.array;
    let n = 0;
    for (const p of parts) {
      if (n >= P.max) break;
      if (p._z == null) p._z = p.y + 12;
      let h = p._z - p.y,
        z = p._z;
      if (h < 1) {
        z += 1 - h;
        h = 1;
      }
      const c = css(p.col);
      pos[n * 3] = p.x;
      pos[n * 3 + 1] = h;
      pos[n * 3 + 2] = z;
      col[n * 4] = c[0];
      col[n * 4 + 1] = c[1];
      col[n * 4 + 2] = c[2];
      col[n * 4 + 3] = c[3] * (1 - p.t / p.life);
      sz[n] = p.sz;
      n++;
    }
    this.flush(P, n, V);
  }
  /* zone ambience: ash and embers drift up, spores float, fireflies wander */
  ambience(V) {
    const A = this.motes,
      pos = A.geometry.attributes.position.array,
      col = A.geometry.attributes.color.array,
      sz = A.geometry.attributes.size.array,
      want = SET.motion ? 60 : 24;
    while (this.mote.length < want) this.mote.push({ t: 99 });
    this.mote.length = want;
    let n = 0;
    for (const m of this.mote) {
      m.t += 1 / 60;
      if (m.t > m.life || Math.abs(m.x - V.tx) > 700 || m.y < V.ty - 900 || m.y > V.ty + 400) {
        m.x = V.tx + rnd(-650, 650);
        m.y = V.ty + rnd(-850, 350);
        m.h = rnd(4, 60);
        m.t = 0;
        m.life = rnd(4, 9);
        m.v = rnd(0.5, 1.5);
        m.z = zoneAt(m.x, m.y).a;
      }
      const z = m.z;
      if (!z || z === 'wind') continue;
      const rgb =
        z === 'ff'
          ? [0.8, 1, 0.3]
          : z === 'spore'
            ? [0.3, 0.8, 1]
            : z === 'spark'
              ? [1, 1, 1]
              : [1, 0.3, 0.05];
      const rise = z === 'ash' || z === 'ember' || z === 'spore';
      m.x += Math.sin(m.t * m.v) * 0.4;
      m.h += rise ? 0.3 * m.v : Math.cos(m.t * m.v * 1.3) * 0.25;
      const a = Math.max(0, Math.sin((m.t / m.life) * Math.PI));
      pos[n * 3] = m.x;
      pos[n * 3 + 1] = m.h;
      pos[n * 3 + 2] = m.y;
      col[n * 4] = rgb[0];
      col[n * 4 + 1] = rgb[1];
      col[n * 4 + 2] = rgb[2];
      col[n * 4 + 3] = a * (z === 'ff' ? 0.9 : 0.6);
      sz[n] = z === 'ff' ? 9 : 7;
      n++;
    }
    this.flush(A, n, V);
  }
  flush(P, n, V) {
    const g = P.geometry;
    g.setDrawRange(0, n);
    for (const k of ['position', 'color', 'size']) {
      const a = g.attributes[k];
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
    }
    P.material.uniforms.uScale.value = V.pxH / (2 * Math.tan((V.camera.fov * Math.PI) / 360));
    P.visible = n > 0;
  }
}
