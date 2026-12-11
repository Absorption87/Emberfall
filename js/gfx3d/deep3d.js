/* ---------- Glimmerdeep in 3D: the painted cave floor, rock walls raised around it, timber supports,
   mine lamps, carts, crates, the camp fire, the river and glowing ore. All placed from the same data the
   2D painter uses (data/lands/deep.js and js/world/lands/deep.js), so walls stand exactly where you can't walk.
   The hero's lamp is the main light down here: the view turns the game's Light meter into its reach. ---------- */
import * as THREE from './three.js';
import { std, cutaway } from './util3d.js';
import { makeWater, depthTex } from './water3d.js';

const CELL = 10, // the rock heightfield's grid, in world units
  WALL = 78, // how high the rock rises around the floor
  RIVER = [1812, 1380, 1900, 2000]; // the underground river's channel: x0, y0, x1, y1

/* a smooth bumpy value from a position, for rock tops */
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x, y) {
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

export function buildDeep3d(M) {
  const group = new THREE.Group(),
    lamps = [],
    glows = [];

  /* ground: the 2D painter without its props. Its seeded generator and the land's light list are restored. */
  const keepS = S,
    keepL = M.lights,
    out = {};
  const gc = document.createElement('canvas');
  gc.width = M.w;
  gc.height = M.h;
  buildDeep(gc.getContext('2d'), M, { ground: true, out });
  S = keepS;
  M.lights = keepL;
  const gt = new THREE.CanvasTexture(gc);
  gt.colorSpace = THREE.SRGBColorSpace;
  gt.anisotropy = 8;

  /* where the floor is: the same shapes the game walks on, drawn small, one pixel per grid cell */
  const NX = Math.ceil(M.w / CELL),
    NY = Math.ceil(M.h / CELL);
  const mc = document.createElement('canvas');
  mc.width = NX + 1;
  mc.height = NY + 1;
  const m = mc.getContext('2d');
  m.translate(0.5, 0.5);
  m.scale(1 / CELL, 1 / CELL);
  shapePath(m, M.isl, 0, 0, 0);
  m.fillStyle = '#fff';
  m.fill('nonzero');
  const px = m.getImageData(0, 0, NX + 1, NY + 1).data;
  const W1 = NX + 1,
    cov = new Float32Array(W1 * (NY + 1));
  for (let i = 0; i < cov.length; i++) cov[i] = px[i * 4 + 3] / 255;
  /* distance from the floor, in cells (a two-pass chamfer) */
  const dist = new Float32Array(cov.length);
  for (let i = 0; i < cov.length; i++) dist[i] = cov[i] > 0.5 ? 0 : 1e6;
  const at = (i, j) => j * W1 + i;
  for (let j = 0; j <= NY; j++)
    for (let i = 0; i <= NX; i++) {
      const k = at(i, j);
      if (i > 0) dist[k] = Math.min(dist[k], dist[k - 1] + 1);
      if (j > 0) dist[k] = Math.min(dist[k], dist[k - W1] + 1);
      if (i > 0 && j > 0) dist[k] = Math.min(dist[k], dist[k - W1 - 1] + 1.414);
      if (i < NX && j > 0) dist[k] = Math.min(dist[k], dist[k - W1 + 1] + 1.414);
    }
  for (let j = NY; j >= 0; j--)
    for (let i = NX; i >= 0; i--) {
      const k = at(i, j);
      if (i < NX) dist[k] = Math.min(dist[k], dist[k + 1] + 1);
      if (j < NY) dist[k] = Math.min(dist[k], dist[k + W1] + 1);
      if (i < NX && j < NY) dist[k] = Math.min(dist[k], dist[k + W1 + 1] + 1.414);
      if (i > 0 && j < NY) dist[k] = Math.min(dist[k], dist[k + W1 - 1] + 1.414);
    }
  const inRiver = (x, y) => x > RIVER[0] - 4 && y > RIVER[1] && x < RIVER[2] + 40 && y < RIVER[3] + 40;
  /* the rock's height at a grid point: a steep wall at the floor's edge, then a lumpy top */
  const hAt = (i, j) => {
    const x = i * CELL,
      y = j * CELL;
    if (inRiver(x, y)) return -12;
    const c = cov[at(i, j)];
    if (c > 0.5) return 0;
    const d = dist[at(i, j)] * CELL,
      rise = Math.min(1, d / 22) ** 0.7;
    return (1 - c) * (WALL * rise + noise(x / 70, y / 70) * 34 * Math.min(1, d / 60) - 6 * c);
  };
  /* the height under any world point (for placing crystals on the walls) */
  const heightAt = (x, y) => {
    const i = Math.max(0, Math.min(NX, Math.round(x / CELL))),
      j = Math.max(0, Math.min(NY, Math.round(y / CELL)));
    return Math.max(0, hAt(i, j));
  };

  /* one mesh for floor and walls: the painted texture draped over the heightfield */
  const geo = new THREE.PlaneGeometry(NX * CELL, NY * CELL, NX, NY);
  geo.rotateX(-Math.PI / 2);
  geo.translate((NX * CELL) / 2, 0, (NY * CELL) / 2);
  const pos = geo.attributes.position,
    uv = geo.attributes.uv,
    col = new Float32Array(pos.count * 3);
  for (let k = 0; k < pos.count; k++) {
    const i = k % W1,
      j = (k / W1) | 0,
      h = hAt(i, j);
    pos.setY(k, h);
    uv.setXY(k, (i * CELL) / M.w, 1 - (j * CELL) / M.h);
    /* rock tops darker and cooler than the floor, so the floor reads as the place to walk */
    const t = Math.max(0, Math.min(1, h / WALL)),
      g = 1 - 0.5 * t;
    col[k * 3] = g;
    col[k * 3 + 1] = g * (1 - 0.05 * t);
    col[k * 3 + 2] = g * (1 + 0.04 * t);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  /* a faint glow of its own keeps the unlit rock readable as shapes rather than black holes */
  const ground = new THREE.Mesh(
    geo,
    cutaway(
      new THREE.MeshLambertMaterial({
        map: gt,
        vertexColors: true,
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: gt,
        emissiveIntensity: 0.07,
      })
    )
  );
  ground.receiveShadow = ground.castShadow = true;
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(M.w + 6000, M.h + 6000), std('#0d0b0a'));
  beyond.rotation.x = -Math.PI / 2;
  beyond.position.set(M.w / 2, -20, M.h / 2);
  group.add(ground, beyond);

  /* the river: water flowing south down its channel, clear at its edges, dark in the middle */
  group.add(
    makeWater({
      x0: RIVER[0] - 6,
      y0: RIVER[1] - 10,
      w: RIVER[2] - RIVER[0] + 50,
      h: RIVER[3] - RIVER[1] + 50,
      level: -5,
      depth: depthTex(
        RIVER[0] - 6,
        RIVER[1] - 10,
        RIVER[2] - RIVER[0] + 50,
        RIVER[3] - RIVER[1] + 50,
        8,
        (x, y) => (x < RIVER[0] - 2 ? 0 : 0.1 + 0.7 * Math.min(1, (x - RIVER[0]) / 40))
      ),
      shallow: '#2a8aa0',
      deep: '#06222e',
      flow: [0, 0.35],
      scale: 0.07,
      foam: 0.18,
    })
  );
  /* timber: the support pillars, and frames across the tunnels like the 2D painter's posts and beams */
  const wood = std('#6a4a2a'),
    woodDark = std('#4a3020');
  const add = (geo, mat, x, h, y, ry = 0) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, h, y);
    o.rotation.y = ry;
    o.castShadow = o.receiveShadow = true;
    group.add(o);
    return o;
  };
  for (const [x, y] of STAL) {
    add(new THREE.BoxGeometry(12, 52, 12), wood, x, 26, y);
    add(new THREE.BoxGeometry(34, 8, 16), woodDark, x, 54, y);
  }
  M.isl.b.forEach(s => {
    const dx = s[2] - s[0],
      dy = s[3] - s[1],
      l = Math.hypot(dx, dy),
      ux = dx / l,
      uy = dy / l,
      nx = -uy,
      ny = ux,
      h = s[4] / 2 - 3;
    for (let t = 40; t < l - 20; t += 90) {
      const x = s[0] + ux * t,
        y = s[1] + uy * t,
        yaw = -Math.atan2(ny, nx);
      for (const k of [-1, 1]) add(new THREE.BoxGeometry(8, 50, 8), wood, x + nx * h * k, 25, y + ny * h * k);
      add(new THREE.BoxGeometry(h * 2 + 12, 7, 9), woodDark, x, 52, y, yaw);
    }
  });

  /* mine lamps: a post, an arm and a lantern; each is a lamp for the view's light pool and a glow */
  const lantern = std('#ffe2a0', { emissive: new THREE.Color('#ffc870'), emissiveIntensity: 1.1 });
  for (const [x, y] of out.lamps) {
    add(new THREE.CylinderGeometry(1.6, 2, 32, 6), woodDark, x, 16, y);
    add(new THREE.BoxGeometry(11, 2, 2), woodDark, x + 5, 31, y);
    add(new THREE.BoxGeometry(7, 9, 7), lantern, x + 9, 25, y);
    lamps.push({ x: x + 9, h: 30, y: y + 8, col: '#ffc070', dist: 230, base: 2200, always: 1 });
    glows.push([x + 9, 25, y, '255,200,120', 18]);
  }
  /* crates and barrels */
  const crateM = std('#7a5a3a'),
    barrelM = std('#6a4a2a');
  for (const [x, y, box] of out.crates)
    box
      ? add(new THREE.BoxGeometry(20, 20, 20), crateM, x, 10, y - 4, x * 0.01)
      : add(new THREE.CylinderGeometry(8, 8, 20, 10), barrelM, x, 10, y - 4);
  /* mine carts with a load of ore */
  const cartM = std('#5a5048'),
    oreM = ['#7fd8f0', '#6a5a50', '#8a7a6a'].map(c => std(c));
  for (const [x, y] of out.carts) {
    add(new THREE.BoxGeometry(38, 15, 24), cartM, x, 13, y - 8);
    for (let i = 0; i < 5; i++)
      add(
        new THREE.IcosahedronGeometry(4, 0),
        oreM[(i + x) % 3],
        x - 12 + i * 6,
        22,
        y - 8 + ((i * 7) % 9) - 4
      );
    for (const dx of [-11, 11])
      for (const dz of [-12, 12]) {
        const w = add(new THREE.CylinderGeometry(4.5, 4.5, 3, 10), woodDark, x + dx, 4.5, y - 8 + dz);
        w.rotation.x = Math.PI / 2;
      }
  }
  /* Kessa's camp: crates on the planks, and a fire that flickers */
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(15, 16, 15), crateM, 383 + i * 18, 8, 272);
  for (let i = 0; i < 3; i++)
    add(new THREE.CylinderGeometry(2.4, 2.4, 22, 6), woodDark, 250, 3, 358, i * 1.05).rotation.z =
      Math.PI / 2;
  const fire = { x: 250, h: 26, y: 362, col: '#ff9a4a', dist: 300, base: 2600, always: 1, k: 1 };
  lamps.push(fire);
  glows.push([250, 14, 358, '255,170,90', 26]);

  /* ore: little clusters of glowing crystal where the 2D painter puts its veins, on the rock face */
  {
    const crys = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(1, 0),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      out.ore.length * 3
    );
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      c = new THREE.Color();
    out.ore.forEach(([x, y, rgb], i) => {
      const h = Math.min(WALL * 0.7, heightAt(x, y));
      c.setStyle(`rgb(${rgb})`);
      for (let k = 0; k < 3; k++) {
        e.set(hash(i, k) - 0.5, hash(k, i) * 3, (hash(i + k, 3) - 0.5) * 0.8);
        m4.compose(
          v.set(x + (k - 1) * 4, h + 2 + k * 1.5, y + 6 + (k % 2) * 3),
          q.setFromEuler(e),
          sc.set(2.2, 6 + hash(i, k + 5) * 5, 2.2)
        );
        crys.setMatrixAt(i * 3 + k, m4);
        crys.setColorAt(i * 3 + k, c);
      }
      glows.push([x, h + 8, y + 6, rgb, 7, 0.4]);
    });
    group.add(crys);
  }
  /* rough stalagmites along the rock near the floor's edge, for a craggier skyline */
  {
    const pts = [];
    for (let j = 2; j < NY - 1 && pts.length < 260; j += 3)
      for (let i = 2; i < NX - 1; i += 3) {
        const d = dist[at(i, j)];
        if (d > 2.5 && d < 7 && hash(i, j) < 0.22) pts.push([i * CELL, j * CELL, hAt(i, j)]);
      }
    const stal = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), std('#3d3027'), pts.length);
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3();
    pts.forEach(([x, y, h], k) => {
      const r = 6 + hash(k, 9) * 7,
        tall = 18 + hash(9, k) * 30;
      stal.setMatrixAt(k, m4.compose(v.set(x, h + tall / 2 - 3, y), q.identity(), sc.set(r, tall, r)));
    });
    stal.castShadow = stal.receiveShadow = true;
    group.add(stal);
  }
  /* the glimmer lamps (light wells) glow blue while they are ready */
  for (const n of M.npcs)
    if (n.k === 'lightwell') {
      const id = n.id;
      lamps.push({
        x: n.x,
        h: 40,
        y: n.y + 6,
        col: '#78c8ff',
        dist: 220,
        base: 1800,
        always: 1,
        k: () => {
          const e = npcs.find(o => o.id === id);
          return e && lampReady(e, HAZ.lampCd) ? 1 : 0.15;
        },
      });
    }

  function update() {
    const f = 0.85 + 0.15 * Math.sin(T * 13) * Math.sin(T * 5.3);
    fire.k = f;
  }
  return {
    group,
    update,
    glows,
    lamps,
    props: [],
    smoke: [[250, 20, 358]],
    fires: [[250, 3, 358, 0.75]],
    water: -5,
    env: { dark: true },
    hide: new Set(),
  };
}
