/* ---------- The Skyreach Isles in 3D: grassy isles floating in open sky, each hanging over a crag of rock,
   joined by bridges of cloud, with the marble columns and sky pools of the 2D map. Far below, a sea of
   cloud drifts by; a few small rocks float between the isles and bob gently. Day and night as outdoors. ---------- */
import * as THREE from './three.js';
import { std, paintTex } from './util3d.js';
import { makeWater, depthTex } from './water3d.js';
import { paintGround, topDisc, underside, wallTex, Kit, hash } from './terrain3d.js';

export function buildSky3d(M) {
  const group = new THREE.Group(),
    L = { lamps: [], glows: [], fires: [] },
    kit = new Kit(group, L);
  const { tex } = paintGround(M, buildSky);
  let bridgeM;
  const topM = new THREE.MeshLambertMaterial({ map: tex });
  const rock = wallTex('rock', '#8a7a6a', '#6a5a4a', '#a89070');
  for (const e of M.isl.e) {
    group.add(topDisc(M, e, topM));
    group.add(underside(e, 110 + e[2] * 0.6, { top: '#c8b090', bottom: '#5a5068', wall: rock }));
  }
  /* bridges of cloud: soft puffs, flattened, three abreast */
  {
    const pts = [];
    for (const s of M.isl.b) {
      const dx = s[2] - s[0],
        dy = s[3] - s[1],
        l = Math.hypot(dx, dy),
        nx = -dy / l,
        ny = dx / l;
      for (let t = 0; t <= l; t += 13)
        for (const o of [-0.32, 0, 0.32]) {
          const k = pts.length;
          pts.push([
            s[0] + (dx * t) / l + nx * o * s[4],
            s[1] + (dy * t) / l + ny * o * s[4],
            9 + hash(k, 1) * 6,
          ]);
        }
    }
    const im = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 10, 7),
      (bridgeM = new THREE.MeshLambertMaterial({
        color: '#f4f8ff',
        emissive: new THREE.Color('#c8d8f0'),
        emissiveIntensity: 0.35,
      })),
      pts.length
    );
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3();
    pts.forEach(([x, y, r], i) =>
      im.setMatrixAt(i, m4.compose(v.set(x, -r * 0.42, y), q, sc.set(r, r * 0.45, r)))
    );
    im.receiveShadow = true;
    group.add(im);
  }
  /* the marble columns */
  for (const [x, y] of COLS) kit.pillar(x, y, 8, 46, '#e8e0d0', '#f4ecdc');
  /* the sky pools */
  for (const [x, y, rx, ry] of M.sol.e)
    group.add(
      makeWater({
        x0: x - rx - 4,
        y0: y - ry - 4,
        w: rx * 2 + 8,
        h: ry * 2 + 8,
        level: 0.7,
        depth: depthTex(x - rx - 4, y - ry - 4, rx * 2 + 8, ry * 2 + 8, 3, (px, py) => {
          const r = ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2;
          return r < 1 ? 0.05 + 0.9 * (1 - r) : 0;
        }),
        shallow: '#8ad8f8',
        deep: '#2a7ab0',
        scale: 0.1,
      })
    );
  /* the sea of cloud far below */
  const cloudT = paintTex(
    512,
    512,
    (c, W, H) => {
      c.fillStyle = '#c8dcf4';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) {
        const x = hash(i, 1) * W,
          y = hash(i, 2) * H,
          r = 30 + hash(i, 3) * 70;
        for (const [ox, oy] of [
          [0, 0],
          [W, 0],
          [0, H],
          [-W, 0],
          [0, -H],
        ])
          glow(c, x + ox, y + oy, r, '255,255,255', 0.55);
      }
    },
    true
  );
  cloudT.repeat.set(6, 6);
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(M.w + 9000, M.h + 9000),
    new THREE.MeshLambertMaterial({
      map: cloudT,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: cloudT,
      emissiveIntensity: 0.3,
    })
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(M.w / 2, -620, M.h / 2);
  group.add(sea);
  /* small rocks drifting between the isles */
  const bits = [];
  for (let i = 0; i < 14; i++) {
    const x = hash(i, 11) * M.w,
      y = hash(i, 12) * M.h;
    if (M.isl.e.some(e => ((x - e[0]) / (e[2] + 80)) ** 2 + ((y - e[1]) / (e[3] + 80)) ** 2 < 1)) continue;
    const s = 14 + hash(i, 13) * 26,
      e = [0, 0, s, s * 0.7],
      g = new THREE.Group();
    g.add(underside(e, s * 1.6, { top: '#9a8a6a', bottom: '#5a5068', wall: rock }));
    const t = new THREE.Mesh(new THREE.CircleGeometry(1, 16), std('#7aa85a'));
    t.rotation.x = -Math.PI / 2;
    t.scale.set(s * 1.02, s * 0.72, 1);
    g.add(t);
    g.position.set(x, -60 - hash(i, 14) * 220, y);
    group.add(g);
    bits.push([g, g.position.y, i]);
  }
  /* the clouds' own glow fades at night, so the sea below goes dark under the moon */
  function update(night) {
    sea.material.emissiveIntensity = 0.3 * (1 - night) + 0.03;
    bridgeM.emissiveIntensity = 0.35 * (1 - night) + 0.08;
    cloudT.offset.set((T * 0.004) % 1, (T * 0.002) % 1);
    for (const [g, y, i] of bits) g.position.y = y + Math.sin(T * 0.6 + i) * 6;
  }
  return {
    group,
    update,
    ...L,
    props: [],
    smoke: [],
    env: {
      fogDay: new THREE.Color('#8fc0ee'),
      fogNight: new THREE.Color('#0e1830'),
      ground: new THREE.Color('#9ab0c8'),
    },
    hide: new Set(),
  };
}
