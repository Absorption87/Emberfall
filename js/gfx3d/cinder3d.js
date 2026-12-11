/* ---------- Cinderreach in 3D: black rock isles and one spiral road standing out of a sea of lava. The lava rolls
   and glows on its own and lights the rock from below; cooled crust paths lie across it with fire in their cracks.
   Obsidian spires, dead trees, smoking vents, cairns along the road, the Rift Camp's tents and fire, and the
   caldera's heat at the centre. There is no day or night here: the light is the lava's. ---------- */
import * as THREE from './three.js';
import { std, paintTex } from './util3d.js';
import { paintGround, field, isleHeights, wallTex, heightMesh, lava, Kit, hash } from './terrain3d.js';

export function buildCinder3d(M) {
  const group = new THREE.Group(),
    L = { lamps: [], glows: [], fires: [] },
    kit = new Kit(group, L);
  const { tex, out } = paintGround(M, buildCinder);
  const F = field(M, 12, { e: M.isl.e, b: M.isl.b.filter(s => s[5] !== 'crust') });
  const hAt = isleHeights(F, { drop: 26, rise: 14, rough: 10 });
  group.add(
    heightMesh(M, F, hAt, tex, {
      wall: wallTex('rock', '#2a201c', '#1a1210', '#3e3028'),
      /* the rock warms toward the lava */
      shade: h => {
        const t = Math.max(0, Math.min(1, -h / 22));
        return [1 + 0.4 * t, 1 - 0.2 * t, 1 - 0.4 * t];
      },
    })
  );
  const PAD = 1200,
    lv = lava(-PAD, -PAD, M.w + PAD * 2, M.h + PAD * 2, -14);
  group.add(lv);

  /* cooled crust paths: dark slabs with fire in the cracks */
  const crack = glowOnly =>
    paintTex(
      128,
      128,
      (c, W, H) => {
        c.fillStyle = glowOnly ? '#000' : '#2a1410';
        c.fillRect(0, 0, W, H);
        if (!glowOnly)
          for (let i = 0; i < 40; i++) {
            c.fillStyle = hash(i, 1) < 0.5 ? '#3a2418' : '#1e0e0a';
            c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 10 + hash(i, 4) * 20, 6 + hash(i, 5) * 12);
          }
        c.strokeStyle = glowOnly ? '#ff7a20' : '#ff8a3d';
        c.lineWidth = 2;
        for (let i = 0; i < 9; i++) {
          let x = hash(i, 6) * W,
            y = hash(i, 7) * H;
          c.beginPath();
          c.moveTo(x, y);
          for (let k = 0; k < 5; k++)
            c.lineTo((x += (hash(i, k + 8) - 0.5) * 40), (y += (hash(k, i + 8) - 0.5) * 40));
          c.stroke();
        }
      },
      true
    );
  const crustM = std('#ffffff', {
    map: crack(false),
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: crack(true),
    emissiveIntensity: 1.2,
  });
  for (const s of M.isl.b)
    if (s[5] === 'crust') {
      const dx = s[2] - s[0],
        dy = s[3] - s[1],
        l = Math.hypot(dx, dy);
      const g = new THREE.BoxGeometry(l + s[4], 4, s[4]),
        uv = g.attributes.uv;
      for (let k = 0; k < uv.count; k++)
        uv.setXY(k, (uv.getX(k) * (l + s[4])) / 64, (uv.getY(k) * s[4]) / 64);
      kit.add(g, crustM, (s[0] + s[2]) / 2, -3, (s[1] + s[3]) / 2, -Math.atan2(dy, dx));
    }

  /* obsidian spires: two leaning black shards with a violet seam */
  const obs = std('#1e1626'),
    obs2 = std('#3a2a4a'),
    seam = new THREE.MeshBasicMaterial({ color: '#c8a0ff' });
  SPIRES.forEach(([x, y], i) => {
    const a = kit.add(new THREE.ConeGeometry(16, 84, 5), obs, x, 40, y - 2, i);
    a.rotation.z = 0.06;
    const b = kit.add(new THREE.ConeGeometry(9, 50, 4), obs2, x + 10, 24, y + 4, i * 2);
    b.rotation.z = -0.2;
    kit.add(new THREE.BoxGeometry(1.2, 40, 1.2), seam, x + 2, 46, y + 6, 0, false);
  });
  /* dead trees: bare black branches */
  {
    const BR = [
      [0, 0, 0, 24, 3],
      [0.55, 0.3, 14, 14, 2],
      [-0.6, -0.4, 17, 12, 2],
      [0.35, 2.2, 10, 10, 1.4],
    ];
    const br = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.6, 1, 1, 5),
      std('#1a1210'),
      out.trees.length * BR.length
    );
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3();
    out.trees.forEach(([x, y], i) =>
      BR.forEach(([tilt, yaw, h, len, wd], j) => {
        q.setFromEuler(e.set(0, yaw + i, tilt));
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
        v.set(x, h, y).addScaledVector(up, len / 2);
        br.setMatrixAt(i * BR.length + j, m4.compose(v, q, sc.set(wd, len, wd)));
      })
    );
    br.castShadow = true;
    group.add(br);
  }
  /* vents: a dark crater with fire showing through, smoke, and a little light */
  const smoke = [];
  const ventFire = new THREE.MeshBasicMaterial({ color: '#ff7a2a' });
  out.vents.forEach(([x, y], i) => {
    kit.add(new THREE.TorusGeometry(8, 3, 5, 10), std('#1a100c'), x, 1, y).rotation.x = Math.PI / 2;
    const d = kit.add(new THREE.CircleGeometry(6, 10), ventFire, x, 0.8, y, 0, false);
    d.rotation.x = -Math.PI / 2;
    L.lamps.push({ x, h: 16, y: y + 4, col: '#ff7a30', dist: 160, base: 900, always: 1 });
    L.glows.push([x, 6, y, '255,140,60', 14, 0.5]);
    if (i % 2 === 0) smoke.push([x, 6, y]);
  });
  /* cairns along the road */
  const cairnM = std('#5a4a40');
  out.cairns.forEach(([x, y], i) => {
    kit.add(new THREE.DodecahedronGeometry(5, 0), cairnM, x, 4, y, i);
    kit.add(new THREE.DodecahedronGeometry(3.6, 0), std('#6a5a50'), x, 10, y, i * 2);
  });
  /* the Rift Camp: crates on the planks, three tents with pennants, and a fire */
  ['#7a5a3a', '#6a4a2a', '#8a6a45', '#6a4a2a'].forEach((c, i) =>
    kit.add(new THREE.BoxGeometry(17, 17, 17), std(c), 163 + i * 22, 9, 1210)
  );
  for (const [x, y] of [
    [360, 1340],
    [120, 1320],
    [240, 1420],
  ]) {
    kit.add(new THREE.ConeGeometry(31, 38, 4), std('#8a7a5a'), x, 19, y - 6, Math.PI / 4);
    kit.add(new THREE.CylinderGeometry(0.9, 0.9, 12, 4), std('#3a2a1a'), x, 42, y - 6);
    kit.add(
      new THREE.BoxGeometry(12, 6, 0.8),
      std('#3a6a8a', { side: THREE.DoubleSide }),
      x + 6,
      45,
      y - 6,
      0,
      false
    );
  }
  L.fires.push([250, 2, 1300, 0.8]);
  L.lamps.push({ x: 250, h: 26, y: 1306, col: '#ff9a4a', dist: 300, base: 2600, always: 1 });
  /* the caldera's heat */
  const c = M.isl.e[8];
  L.lamps.push({ x: c[0], h: 30, y: c[1], col: '#ffb070', dist: 420, base: 3000, always: 1 });
  L.glows.push([c[0], 4, c[1], '255,200,120', 90, 0.35]);
  smoke.push([250, 16, 1300]);
  return {
    group,
    update() {
      lv.update(T);
    },
    ...L,
    smoke,
    smokeCol: '#3a2a26',
    props: [],
    env: {
      light: {
        sun: '#ffa070',
        sunI: 1.3,
        sky: '#8a3418',
        ground: '#ff6a20',
        hemiI: 1.05,
        fog: '#3a1208',
        near: 900,
        far: 2600,
      },
    },
    hide: new Set(),
  };
}
