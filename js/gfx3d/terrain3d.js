/* ---------- Building blocks shared by the 3D lands.
   - paintGround: the land's own 2D painter, in its ground-only mode, as a texture (and the prop positions it reports).
   - field + heightMesh: a height grid over the land from where you can walk (the land's isle shapes). In a cave the
     rock rises around the floor; on an isle the ground falls away. Steep faces take a wall texture (brick, stone
     blocks, rock, layered cliff) from their world position, so walls look built or rocky instead of stretched paint.
   - topDisc + underside / column: an isle's top as a flat disc, and the rock hanging under a floating isle or the cliff
     under a mesa or sea stack.
   - lava, dome: a glowing lava sea; a star-filled sky sphere for lands floating in the void.
   - Kit: small props every land uses (wall torches, crates, barrels, pillars, lamps) that also register their light. ---------- */
import * as THREE from './three.js';
import { std, cutaway, paintTex } from './util3d.js';

export const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise(x, y) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    fx = x - xi,
    fy = y - yi,
    u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi),
    b = hash(xi + 1, yi),
    c = hash(xi, yi + 1),
    d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/* the land's 2D painter in ground-only mode; its seeded generator and light list are put back afterwards */
export function paintGround(M, build) {
  const keepS = S,
    keepL = M.lights,
    out = {};
  const c = document.createElement('canvas');
  c.width = M.w;
  c.height = M.h;
  build(c.getContext('2d'), M, { ground: true, out });
  S = keepS;
  M.lights = keepL;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, out, canvas: c };
}

/* where you can walk, on a grid: cov (0..1 floor coverage) and dist (cells to the nearest floor) */
export function field(M, cell, I = M.isl) {
  const NX = Math.ceil(M.w / cell),
    NY = Math.ceil(M.h / cell),
    W1 = NX + 1;
  const mc = document.createElement('canvas');
  mc.width = W1;
  mc.height = NY + 1;
  const m = mc.getContext('2d');
  m.translate(0.5, 0.5);
  m.scale(1 / cell, 1 / cell);
  shapePath(m, { e: I.e || [], b: I.b || [], r: I.r || [] }, 0, 0, 0);
  m.fillStyle = '#fff';
  m.fill('nonzero');
  const px = m.getImageData(0, 0, W1, NY + 1).data,
    cov = new Float32Array(W1 * (NY + 1)),
    dist = new Float32Array(cov.length);
  for (let i = 0; i < cov.length; i++) {
    cov[i] = px[i * 4 + 3] / 255;
    dist[i] = cov[i] > 0.5 ? 0 : 1e6;
  }
  /* a two-pass chamfer: forward then backward over the grid */
  for (let pass = 0; pass < 2; pass++)
    for (let jj = 0; jj <= NY; jj++)
      for (let ii = 0; ii <= NX; ii++) {
        const i = pass ? NX - ii : ii,
          j = pass ? NY - jj : jj,
          k = j * W1 + i,
          s = pass ? -1 : 1;
        for (const [di, dj, w] of [
          [-1, 0, 1],
          [0, -1, 1],
          [-1, -1, 1.414],
          [1, -1, 1.414],
        ]) {
          const a = i + di * s,
            b = j + dj * s;
          if (a >= 0 && a <= NX && b >= 0 && b <= NY) dist[k] = Math.min(dist[k], dist[b * W1 + a] + w);
        }
      }
  const F = { NX, NY, W1, cell, cov, dist, M };
  F.at = (i, j) => Math.max(0, Math.min(NY, j)) * W1 + Math.max(0, Math.min(NX, i));
  F.walk = (x, y) => cov[F.at(Math.round(x / cell), Math.round(y / cell))] > 0.5;
  F.d = (x, y) => dist[F.at(Math.round(x / cell), Math.round(y / cell))] * cell;
  return F;
}

/* height presets: a cave's walls rise; an isle's edge falls away */
/* low: how tall a wall is (as a fraction) where its floor lies to the north, that is the south wall of a room,
   between the camera and the room. HD-2D games keep those low so you can see into every room. */
export function caveHeights(F, { wall = 80, rise = 22, rough = 30, steep = 0.7, low = 0.28 } = {}) {
  /* for each rock cell: how far straight north and straight south to the nearest floor */
  const N = new Float32Array(F.cov.length),
    Sd = new Float32Array(F.cov.length);
  for (let i = 0; i <= F.NX; i++) {
    let run = 1e6;
    for (let j = 0; j <= F.NY; j++) {
      const k = F.at(i, j);
      run = F.cov[k] > 0.5 ? 0 : run + 1;
      N[k] = run;
    }
    run = 1e6;
    for (let j = F.NY; j >= 0; j--) {
      const k = F.at(i, j);
      run = F.cov[k] > 0.5 ? 0 : run + 1;
      Sd[k] = run;
    }
  }
  return (i, j) => {
    const k = F.at(i, j),
      c = F.cov[k];
    if (c > 0.5) return 0;
    const d = F.dist[k] * F.cell,
      x = i * F.cell,
      y = j * F.cell,
      /* 1 for a north wall (floor to the south), low for a south wall (floor to the north), blended between */
      f = low + (1 - low) * Math.min(1, Math.max(0, (N[k] - Sd[k]) / 3 + 0.5));
    return (
      (1 - c) *
      f *
      (wall * Math.min(1, d / rise) ** steep + noise(x / 70, y / 70) * rough * Math.min(1, d / 60))
    );
  };
}
export function isleHeights(F, { drop = 30, rise = 16, rough = 8 } = {}) {
  return (i, j) => {
    const k = F.at(i, j),
      c = F.cov[k];
    if (c > 0.5) return 0;
    const d = F.dist[k] * F.cell,
      x = i * F.cell,
      y = j * F.cell;
    return -(1 - c) * (drop * Math.min(1, d / rise) + noise(x / 50, y / 50) * rough * Math.min(1, d / 40));
  };
}

/* repeating wall textures: built (brick, blocks), natural (rock, strata), and a timber-framed plaster */
const WT = {};
export function wallTex(kind, base, dark, light) {
  const key = kind + base + dark + light;
  if (WT[key]) return WT[key];
  const t = paintTex(
    128,
    128,
    (c, W, H) => {
      c.fillStyle = base;
      c.fillRect(0, 0, W, H);
      if (kind === 'brick' || kind === 'block') {
        const bh = kind === 'brick' ? 16 : 32,
          bw = kind === 'brick' ? 32 : 64;
        for (let y = 0, r = 0; y < H; y += bh, r++)
          for (let x = -(r % 2) * (bw / 2); x < W; x += bw) {
            c.fillStyle = hash(x, y) < 0.3 ? light : hash(y, x) < 0.25 ? dark : base;
            c.fillRect(x + 2, y + 2, bw - 4, bh - 4);
            c.fillStyle = 'rgba(255,255,255,.07)';
            c.fillRect(x + 2, y + 2, bw - 4, 2);
          }
        c.fillStyle = 'rgba(0,0,0,.35)';
        for (let y = 0; y < H; y += bh) c.fillRect(0, y, W, 2);
      } else if (kind === 'rock' || kind === 'strata') {
        for (let y = 0; y < H; y += 4) {
          const v = noise(3, y / (kind === 'strata' ? 9 : 5));
          c.fillStyle = v > 0.6 ? light : v < 0.35 ? dark : base;
          c.globalAlpha = kind === 'strata' ? 0.8 : 0.45;
          c.fillRect(0, y, W, 4);
        }
        c.globalAlpha = 1;
        c.strokeStyle = 'rgba(0,0,0,.3)';
        c.lineWidth = 1.5;
        for (let i = 0; i < (kind === 'rock' ? 14 : 6); i++) {
          let x = hash(i, 1) * W,
            y = hash(i, 2) * H;
          c.beginPath();
          c.moveTo(x, y);
          for (let k = 0; k < 4; k++) c.lineTo((x += (hash(i, k) - 0.5) * 30), (y += hash(k, i) * 24));
          c.stroke();
        }
      } else if (kind === 'plaster') {
        c.fillStyle = dark;
        for (const x of [0, 64]) c.fillRect(x, 0, 8, H);
        c.fillRect(0, 60, W, 8);
        c.fillStyle = light;
        c.fillRect(24, 16, 22, 30);
        c.fillRect(88, 84, 22, 30);
      }
    },
    true
  );
  t.anisotropy = 4;
  return (WT[key] = { tex: t, size: kind === 'brick' ? 48 : 64 });
}

/* the height grid as one mesh, draped with the painted ground; steep faces take the wall texture.
   o.shade(h) -> [r, g, b] darkens by height; o.floor hides everything below that height; o.emissive lifts the paint */
export function heightMesh(M, F, hAt, tex, o = {}) {
  const geo = new THREE.PlaneGeometry(F.NX * F.cell, F.NY * F.cell, F.NX, F.NY);
  geo.rotateX(-Math.PI / 2);
  geo.translate((F.NX * F.cell) / 2, 0, (F.NY * F.cell) / 2);
  const pos = geo.attributes.position,
    uv = geo.attributes.uv,
    col = new Float32Array(pos.count * 3),
    H = new Float32Array(pos.count);
  for (let k = 0; k < pos.count; k++) {
    const i = k % F.W1,
      j = (k / F.W1) | 0,
      h = hAt(i, j);
    H[k] = h;
    pos.setY(k, h);
    uv.setXY(k, (i * F.cell) / M.w, 1 - (j * F.cell) / M.h);
    const c = o.shade ? o.shade(h) : [1, 1, 1];
    col.set(c, k * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({
    map: tex,
    vertexColors: true,
    ...(o.emissive
      ? { emissive: new THREE.Color('#ffffff'), emissiveMap: tex, emissiveIntensity: o.emissive }
      : {}),
  });
  const wall = o.wall,
    U = {
      tWall: { value: wall ? wall.tex : null },
      uWallS: { value: wall ? 1 / wall.size : 0 },
      uFloor: { value: o.floor ?? -1e9 },
    };
  cutaway(
    m,
    sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader =
        'varying vec3 vWN;\n' +
        sh.vertexShader.replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\nvWN = objectNormal;'
        );
      sh.fragmentShader =
        'varying vec3 vWN; uniform sampler2D tWall; uniform float uWallS, uFloor;\n' +
        sh.fragmentShader
          .replace(
            '#include <clipping_planes_fragment>',
            '#include <clipping_planes_fragment>\nif (vCutW.y < uFloor) discard;'
          )
          .replace(
            '#include <map_fragment>',
            wall
              ? `#ifdef USE_MAP
                  vec4 topC = texture2D(map, vMapUv);
                  vec4 wallC = texture2D(tWall, vec2(vCutW.x + vCutW.z, -vCutW.y) * uWallS);
                  float st = smoothstep(0.4, 0.7, 1.0 - abs(normalize(vWN).y));
                  diffuseColor *= mix(topC, wallC, st);
                #endif`
              : '#include <map_fragment>'
          );
    },
    wall ? 'wall' : 'terr'
  );
  const mesh = new THREE.Mesh(geo, m);
  mesh.receiveShadow = mesh.castShadow = true;
  mesh.heights = H;
  return mesh;
}
/* the height under a world point, from a height function on F's grid */
export const heightAt = (F, hAt, x, y) => hAt(Math.round(x / F.cell), Math.round(y / F.cell));

/* an isle's walkable top as a flat ellipse, painted with the land's ground texture */
export function topDisc(M, e, mat, pad = 4) {
  const g = new THREE.CircleGeometry(1, 48);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let k = 0; k < p.count; k++) {
    const x = e[0] + p.getX(k) * (e[2] + pad),
      y = e[1] + p.getZ(k) * (e[3] + pad);
    p.setXYZ(k, x, 0, y);
    uv.setXY(k, x / M.w, 1 - y / M.h);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  return m;
}
/* rock under an isle (profile: radius fraction, depth fraction), craggy, lighter at the top and darker below.
   'float' hangs to a point; 'column' drops straight to the ground far below; 'mound' slopes gently */
const PROFILES = {
  float: [
    [1.03, 0],
    [1.0, -0.03],
    [0.95, -0.09],
    [0.86, -0.2],
    [0.7, -0.36],
    [0.5, -0.55],
    [0.3, -0.74],
    [0.12, -0.9],
    [0, -1],
  ],
  column: [
    [1.02, 0],
    [1.0, -0.05],
    [1.03, -0.3],
    [1.06, -0.6],
    [1.14, -0.9],
    [1.24, -1],
  ],
  mound: [
    [1.03, 0],
    [1.12, -0.15],
    [1.3, -0.45],
    [1.5, -0.8],
    [1.6, -1],
  ],
};
export function underside(
  e,
  depth,
  { kind = 'float', top = '#8a7a6a', bottom = '#3a3040', crag = 0.14, wall } = {}
) {
  const pts = PROFILES[kind].map(([r, y]) => new THREE.Vector2(r, y * depth));
  const g = new THREE.LatheGeometry(pts, 28);
  const p = g.attributes.position,
    col = new Float32Array(p.count * 3),
    ct = new THREE.Color(top),
    cb = new THREE.Color(bottom),
    c = new THREE.Color();
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k),
      y = p.getY(k),
      z = p.getZ(k),
      a = Math.atan2(z, x),
      t = -y / depth;
    /* push the rock in and out by a bumpy amount, except at the rim where it meets the top */
    const f = 1 + (t > 0.02 ? crag * (noise(a * 3 + e[0], t * 6) - 0.5) * 2 * Math.min(1, t * 8) : 0);
    p.setX(k, x * f * e[2]);
    p.setZ(k, z * f * e[3]);
    c.copy(ct).lerp(cb, Math.min(1, t * 1.2));
    col.set([c.r, c.g, c.b], k * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const mat = wall
    ? heightlessWall(wall)
    : cutaway(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  const m = new THREE.Mesh(g, mat);
  m.position.set(e[0], 0, e[1]);
  m.castShadow = m.receiveShadow = true;
  return m;
}
/* a material for cliffs: the wall texture by world position, tinted by the vertex colours */
function heightlessWall(wall) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  return cutaway(
    m,
    sh => {
      sh.uniforms.tWall = { value: wall.tex };
      sh.uniforms.uWallS = { value: 1 / wall.size };
      sh.fragmentShader =
        'uniform sampler2D tWall; uniform float uWallS;\n' +
        sh.fragmentShader.replace(
          '#include <map_fragment>',
          'diffuseColor *= texture2D(tWall, vec2(vCutW.x + vCutW.z, -vCutW.y) * uWallS);'
        );
    },
    'cliff'
  );
}

/* lava: slow rolling fire under a dark crust, glowing whatever the light */
export function lava(x0, y0, w, h, level) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 } }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 vW; uniform float uT;
      #include <fog_pars_fragment>
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ return n2(p) * 0.55 + n2(p * 2.1 + 3.1) * 0.3 + n2(p * 4.3 + 7.7) * 0.15; }
      void main(){
        vec2 p = vW.xz * 0.0055;
        float f = fbm(p + vec2(uT * 0.02, uT * 0.014));
        float g = fbm(p * 2.0 - vec2(uT * 0.03, 0.0) + f * 1.6);
        /* mostly dark crust, with rivers of fire between the plates and white-hot seams in them */
        vec3 col = mix(vec3(0.07, 0.012, 0.004), vec3(0.85, 0.2, 0.02), smoothstep(0.48, 0.66, g));
        col = mix(col, vec3(1.0, 0.62, 0.2), smoothstep(0.66, 0.8, g));
        gl_FragColor = vec4(col * 1.35, 1.0);
        #include <fog_fragment>
      }`,
    fog: true,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x0 + w / 2, level, y0 + h / 2);
  mesh.update = t => (m.uniforms.uT.value = t);
  return mesh;
}

/* the sky as a sphere round the camera: a gradient with stars and soft nebulae; the view keeps it centred */
export function dome({
  top = '#05040f',
  mid = '#160e38',
  low = '#3a2a70',
  stars = 900,
  neb = ['120,90,220', '60,120,220', '220,120,200'],
  moon = null,
} = {}) {
  const t = paintTex(1024, 512, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(0.5, mid);
    g.addColorStop(1, low);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++)
      glow(c, hash(i, 3) * W, hash(i, 4) * H, 40 + hash(i, 5) * 120, neb[i % neb.length], 0.08);
    for (let i = 0; i < stars; i++) {
      c.fillStyle = `rgba(255,255,255,${0.3 + hash(i, 7) * 0.7})`;
      const r = 0.4 + hash(i, 8) * 1.3;
      c.fillRect(hash(i, 9) * W, hash(i, 10) * H, r, r);
    }
    if (moon) {
      glow(c, moon[0] * W, moon[1] * H, 60, '255,240,210', 0.5);
      c.fillStyle = '#fff6dc';
      c.beginPath();
      c.arc(moon[0] * W, moon[1] * H, 14, 0, 7);
      c.fill();
    }
  });
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(5000, 32, 16),
    new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  m.renderOrder = -1;
  m.frustumCulled = false;
  return m;
}

/* props every land uses; each adds itself to the group and registers its light and flame */
export class Kit {
  constructor(group, L) {
    this.g = group;
    this.L = L; // the land's { lamps, glows, fires } lists
  }
  add(geo, mat, x, h, y, ry = 0, shadow = true) {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, h, y);
    o.rotation.y = ry;
    o.castShadow = shadow;
    o.receiveShadow = true;
    this.g.add(o);
    return o;
  }
  /* a torch on a wall: (x, y) is just inside the rock; it is mounted on the face nearest the floor to the south */
  wallTorch(F, x, y, { h = 36, col = '#ffb060', rgb = '255,180,90' } = {}) {
    let fy = y;
    for (let k = 0; k < 20 && !F.walk(x, fy); k++) fy += 4;
    fy -= 5;
    this.add(new THREE.BoxGeometry(5, 4, 8), std('#3a2a1a'), x, h - 4, fy);
    const stick = this.add(new THREE.CylinderGeometry(1.4, 1.8, 12, 5), std('#5a4030'), x, h, fy + 3);
    stick.rotation.x = 0.35;
    this.L.fires.push([x, h + 5, fy + 5, 0.42]);
    this.L.lamps.push({ x, h: h + 10, y: fy + 14, col, dist: 240, base: 1500, always: 1 });
    this.L.glows.push([x, h + 8, fy + 5, rgb, 14]);
  }
  crate(x, y, s = 20, ry = 0) {
    return this.add(new THREE.BoxGeometry(s, s, s), std('#7a5a3a'), x, s / 2, y, ry);
  }
  barrel(x, y, r = 8, h = 20) {
    return this.add(new THREE.CylinderGeometry(r, r, h, 10), std('#6a4a2a'), x, h / 2, y);
  }
  /* a stone column with a base and a capital */
  pillar(x, y, r = 12, h = 54, col = '#5a5462', cap = '#4a4452') {
    this.add(new THREE.BoxGeometry(r * 2 + 8, 6, r * 2 + 8), std(cap), x, 3, y);
    this.add(new THREE.CylinderGeometry(r * 0.85, r, h, 10), std(col), x, h / 2 + 4, y);
    this.add(new THREE.BoxGeometry(r * 2 + 8, 7, r * 2 + 8), std(cap), x, h + 7, y);
  }
  /* a mine lamp on a post: (x, y) is the post; the lantern hangs to its right */
  mineLamp(x, y) {
    this.add(new THREE.CylinderGeometry(1.6, 2, 32, 6), std('#4a3020'), x, 16, y);
    this.add(new THREE.BoxGeometry(11, 2, 2), std('#4a3020'), x + 5, 31, y);
    this.add(
      new THREE.BoxGeometry(7, 9, 7),
      std('#ffe2a0', { emissive: new THREE.Color('#ffc870'), emissiveIntensity: 1.1 }),
      x + 9,
      25,
      y
    );
    this.L.lamps.push({ x: x + 9, h: 30, y: y + 8, col: '#ffc070', dist: 230, base: 2200, always: 1 });
    this.L.glows.push([x + 9, 25, y, '255,200,120', 18]);
  }
  /* a stone brazier with a fire in it */
  brazier(x, y, h = 20) {
    this.add(new THREE.CylinderGeometry(10, 6, 8, 8), std('#3a3040'), x, h, y);
    this.add(new THREE.CylinderGeometry(3, 5, h - 4, 6), std('#2a2430'), x, (h - 4) / 2, y);
    this.L.fires.push([x, h + 3, y, 0.6]);
    this.L.lamps.push({ x, h: h + 20, y: y + 10, col: '#ff9a4a', dist: 280, base: 2000, always: 1 });
  }
  /* glowing crystals in a cluster, unlit by anything (they shine by themselves) */
  crystals(list, mat) {
    const n = list.length;
    const im = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(1, 0),
      mat || new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      n
    );
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      c = new THREE.Color();
    list.forEach(([x, h, y, w, tall, col, rot = 0], i) => {
      q.setFromEuler(e.set((hash(i, 1) - 0.5) * 0.6, hash(i, 2) * 3 + rot, (hash(i, 3) - 0.5) * 0.6));
      im.setMatrixAt(i, m4.compose(v.set(x, h, y), q, sc.set(w, tall, w)));
      im.setColorAt(i, c.set(col));
    });
    im.castShadow = true;
    this.g.add(im);
    return im;
  }
}
