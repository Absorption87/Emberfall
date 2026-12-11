/* ---------- The dungeons in 3D: Hollowroot Crypt, Beneath the Well (its maze is generated per world seed) and
   the Ember Sanctum. Each is the painted floor with tall built walls raised around it (brick or stone blocks on their
   faces), wall torches where the 2D painter puts them, and its own furniture. ---------- */
import * as THREE from './three.js';
import { std } from './util3d.js';
import { paintGround, field, caveHeights, wallTex, heightMesh, Kit, hash } from './terrain3d.js';

/* the shared part: floor and walls, a backdrop under the edges, the lists a land returns */
function dungeon(M, build, { cell = 8, wall = 92, rise = 9, tex, light }) {
  const group = new THREE.Group(),
    L = { lamps: [], glows: [], fires: [] };
  const { tex: gt, out } = paintGround(M, build);
  const F = field(M, cell);
  const hAt = caveHeights(F, { wall, rise, rough: 0, steep: 0.45 });
  group.add(
    heightMesh(M, F, hAt, gt, {
      wall: tex,
      emissive: 0.06,
      /* wall tops dark, so the rooms read as the lit places */
      shade: h => {
        const t = Math.max(0, Math.min(1, h / wall));
        return [1 - 0.35 * t * t, 1 - 0.35 * t * t, 1 - 0.3 * t * t];
      },
    })
  );
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(M.w + 6000, M.h + 6000), std('#060508'));
  beyond.rotation.x = -Math.PI / 2;
  beyond.position.set(M.w / 2, -20, M.h / 2);
  group.add(beyond);
  const kit = new Kit(group, L);
  for (const [x, y] of out.torches || []) kit.wallTorch(F, x, y);
  return {
    group,
    kit,
    out,
    F,
    land: {
      group,
      update() {},
      ...L,
      props: [],
      smoke: [],
      env: { dark: true, light },
      hide: new Set(),
    },
  };
}

export function buildCrypt3d(M) {
  const D = dungeon(M, buildCrypt, {
    tex: wallTex('brick', '#3c3644', '#2e2936', '#4a4452'),
    light: { sun: '#8a80b8', sky: '#5a4a78', ground: '#181418', fog: '#06050a' },
  });
  const { kit, out, group } = D;
  /* the columns of the halls */
  for (const [x, y, r] of M.sol.c) kit.pillar(x, y + 4, r, 58, '#5a5462', '#4a4452');
  /* stone tombs, each with a lid and a carved line */
  for (const [x, y, w, h] of M.sol.r) {
    kit.add(new THREE.BoxGeometry(w, 20, h - 2), std('#4a4048'), x + w / 2, 10, y + h / 2);
    kit.add(new THREE.BoxGeometry(w + 4, 4, h + 2), std('#5e5462'), x + w / 2, 22, y + h / 2);
    kit.add(new THREE.BoxGeometry(2, 1, h - 6), std('#3a3040'), x + w / 2, 24.5, y + h / 2);
  }
  /* bones and skulls on the floor */
  const bone = std('#d8d0c0');
  out.bones.forEach(([x, y, skull], i) => {
    if (skull) {
      kit.add(new THREE.SphereGeometry(4.5, 8, 6), bone, x, 4, y, 0, false);
      kit.add(new THREE.BoxGeometry(5, 2, 3), bone, x, 1.2, y + 3, 0, false);
    } else {
      const b = kit.add(new THREE.CylinderGeometry(1.1, 1.1, 13, 5), bone, x, 1.2, y, 0, false);
      b.rotation.set(Math.PI / 2, 0, hash(i, 7) * 3);
    }
  });
  /* the iron railing in the Gravewarden's hall */
  for (let y = 470; y <= 560; y += 15)
    kit.add(new THREE.CylinderGeometry(1.2, 1.2, 30, 5), std('#2a2630'), 1503, 15, y);
  kit.add(new THREE.BoxGeometry(3, 3, 92), std('#2a2630'), 1503, 28, 515);
  /* banners on the hall's north wall */
  const banner = std('#6a2a3a', { side: THREE.DoubleSide }),
    trim = std('#c9a26b');
  for (let i = 0; i < 5; i++) {
    const x = 1310 + i * 60;
    kit.add(new THREE.BoxGeometry(22, 46, 1), banner, x, 62, 334, 0, false);
    kit.add(new THREE.BoxGeometry(26, 3, 2), trim, x, 86, 334, 0, false);
    kit.add(new THREE.ConeGeometry(11, 10, 3), banner, x, 34, 334, 0, false).rotation.z = Math.PI;
  }
  return D.land;
}

export function buildDescent3d(M) {
  const D = dungeon(M, buildDescent, {
    cell: 8,
    wall: 84,
    tex: wallTex('block', '#3a2e24', '#2a201a', '#4a3a2e'),
    light: { sun: '#c09070', sky: '#6a5040', ground: '#1a1008', fog: '#070403' },
  });
  /* fallen stones in the corners of the maze */
  const { kit, F } = D;
  let n = 0;
  for (let j = 2; j < F.NY - 2 && n < 40; j += 5)
    for (let i = 2; i < F.NX - 2 && n < 40; i += 5) {
      const k = F.at(i, j);
      if (F.cov[k] > 0.5 && F.dist[F.at(i, j - 2)] > 0 && hash(i, j) < 0.25) {
        const s = 4 + hash(j, i) * 6;
        kit.add(
          new THREE.DodecahedronGeometry(s, 0),
          std('#4a3a2e'),
          i * F.cell,
          s * 0.6,
          j * F.cell,
          hash(i, j) * 3
        );
        n++;
      }
    }
  return D.land;
}

export function buildSanc3d(M) {
  const D = dungeon(M, buildSanc, {
    cell: 10,
    wall: 130,
    rise: 12,
    tex: wallTex('brick', '#3a2834', '#2a1c26', '#4a3442'),
    light: { sun: '#ff9a6a', sunI: 0.5, sky: '#6a3a40', ground: '#2a0e08', fog: '#08040a' },
  });
  const { kit, group } = D;
  /* the four pillars, each with a coloured gem that glows */
  const cols = ['#c48cff', '#9fe8ff', '#5ab0b0', '#ffd86b'],
    rgbs = ['196,140,255', '159,232,255', '90,176,176', '255,216,107'];
  M.pil.forEach(([x, y], i) => {
    kit.add(new THREE.BoxGeometry(26, 50, 22), std('#4a3e50'), x, 25, y - 4);
    kit.add(new THREE.ConeGeometry(15, 16, 4), std('#4a3e50'), x, 58, y - 4, Math.PI / 4);
    kit.add(
      new THREE.SphereGeometry(5, 10, 8),
      new THREE.MeshBasicMaterial({ color: cols[i] }),
      x,
      30,
      y + 8,
      0,
      false
    );
    D.land.lamps.push({ x, h: 30, y: y + 20, col: cols[i], dist: 140, base: 700, always: 1 });
    D.land.glows.push([x, 30, y + 8, rgbs[i], 16]);
  });
  /* the ember heart of the floor: a low warm light and a ring of standing stones */
  D.land.lamps.push({ x: 650, h: 20, y: 570, col: '#ff7a30', dist: 340, base: 2400, always: 1 });
  D.land.glows.push([650, 6, 560, '255,110,40', 60]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      x = 650 + Math.cos(a) * 140,
      y = 560 + Math.sin(a) * 110;
    kit.add(new THREE.BoxGeometry(8, 14 + (i % 3) * 4, 6), std('#2a1c26'), x, 8, y, -a);
  }
  /* chains hanging from the dark above the walls */
  const chain = std('#2a2430');
  for (let i = 0; i < 6; i++) {
    const a = 0.3 + i * 0.5,
      x = 650 + Math.cos(-a) * 380,
      y = 560 + Math.sin(-a) * 330;
    kit.add(new THREE.CylinderGeometry(1, 1, 60, 4), chain, x, 100, y, 0, false);
  }
  return D.land;
}
