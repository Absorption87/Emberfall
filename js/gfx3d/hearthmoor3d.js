/* ---------- Hearthmoor and the Ashen Hollow in 3D: the painted ground plus simple 3D buildings, trees,
   lamps, fences and stones, all placed from the same data the 2D painter uses (js/world/lands/over.js). ---------- */
import * as THREE from './three.js';
import { std, paintTex } from './util3d.js';
import { makeWater, depthTex } from './water3d.js';

/* a timber-framed wall: plaster, beams, windows and an optional door. Returns the colour map and a glow map (lit windows). */
function facade({ w, h, plaster, beam, wins, door }) {
  const k = 4; // texture pixels per world unit
  const paint = glowOnly => (c, W, H) => {
    c.fillStyle = glowOnly ? '#000' : plaster;
    c.fillRect(0, 0, W, H);
    if (!glowOnly) {
      c.strokeStyle = beam;
      c.lineWidth = 3 * k;
      c.strokeRect(0, 0, W, H);
      c.beginPath();
      c.moveTo(0, H * 0.48);
      c.lineTo(W, H * 0.48);
      for (const fx of [0.3, 0.7]) {
        c.moveTo(W * fx, 0);
        c.lineTo(W * fx, H);
      }
      c.stroke();
    }
    for (const [fx, fy] of wins) {
      c.fillStyle = glowOnly ? '#fff' : '#ffd66b';
      c.fillRect(W * fx - 7 * k, H * fy - 7 * k, 14 * k, 13 * k);
      if (!glowOnly) {
        c.fillStyle = beam;
        c.fillRect(W * fx - 1 * k, H * fy - 7 * k, 2 * k, 13 * k);
      }
    }
    if (door && !glowOnly) {
      c.fillStyle = '#5a3a22';
      c.fillRect(W * door - 9 * k, H - 28 * k, 18 * k, 28 * k);
      c.fillStyle = '#c9a26b';
      c.fillRect(W * door + 4 * k, H - 15 * k, 2 * k, 2 * k);
    }
  };
  return { map: paintTex(w * k, h * k, paint(false)), glow: paintTex(w * k, h * k, paint(true)) };
}

/* roof tiles: two staggered rows of tiles in one repeating texture, in the roof's own colour.
   The roof prism takes "world" texture coordinates, so the texture repeats every 12 by 14 units. */
const TILES = {};
function tileTex(col) {
  if (TILES[col]) return TILES[col];
  const t = paintTex(
    64,
    64,
    (c, W, H) => {
      c.fillStyle = col;
      c.fillRect(0, 0, W, H);
      for (let row = 0; row < 2; row++)
        for (let k = 0; k < 2; k++) {
          const x = row * 32,
            y = row ? 0 : -32;
          c.fillStyle = `rgba(${(row + k) % 2 ? '255,255,255,.07' : '0,0,0,.08'})`;
          c.fillRect(x, y + k * 64 + 16, 32, 64);
        }
      c.fillStyle = 'rgba(0,0,0,.32)';
      for (const x of [0, 32]) c.fillRect(x, 0, 5, H);
      c.fillStyle = 'rgba(255,255,255,.12)';
      for (const x of [5, 37]) c.fillRect(x, 0, 2, H);
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.fillRect(0, 0, 32, 3);
      c.fillRect(32, 32, 32, 3);
    },
    true
  );
  t.repeat.set(1 / 12, 1 / 14);
  return (TILES[col] = t);
}
/* a triangular roof prism along x: width (x), depth (z), rise (y) */
function roofGeo(w, d, rise) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0);
  s.lineTo(d / 2, 0);
  s.lineTo(0, rise);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.rotateY(Math.PI / 2); // extrude along x
  g.translate(-w / 2, 0, 0);
  return g;
}

/* a building on footprint (x0,y0)-(x0+w,y0+d) in world units, front wall facing south (the camera) */
function building(
  group,
  { x0, y0, w, d, wallH, plaster, beam, roof, roofRise, wins, door, chimney },
  windowMats,
  smoke
) {
  const f = facade({ w, h: wallH, plaster, beam, wins, door });
  const side = std(plaster);
  const front = std('#ffffff', {
    map: f.map,
    emissiveMap: f.glow,
    emissive: new THREE.Color('#ffd27a'),
    emissiveIntensity: 0,
    flatShading: false,
  });
  windowMats.push(front);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), [side, side, side, side, front, side]);
  body.position.set(x0 + w / 2, wallH / 2, y0 + d / 2);
  /* the roof: tiled slopes, plaster gable ends, a dark ridge beam */
  const r = new THREE.Mesh(roofGeo(w + 16, d + 16, roofRise), [
    side,
    std('#ffffff', { map: tileTex(roof), flatShading: true }),
  ]);
  r.position.set(x0 + w / 2, wallH, y0 + d / 2);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 20, 4, 4), std(beam));
  ridge.position.set(x0 + w / 2, wallH + roofRise + 0.5, y0 + d / 2);
  group.add(body, r, ridge);
  if (chimney) {
    const cx = x0 + w / 2 + chimney,
      cz = y0 + d * 0.35,
      top = wallH + roofRise * 0.55 + 19;
    const c = new THREE.Mesh(new THREE.BoxGeometry(11, 26, 11), std('#6f5f52'));
    c.position.set(cx, top - 13, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 14), std('#4a3f38'));
    cap.position.set(cx, top + 1, cz);
    c.castShadow = true;
    group.add(c, cap);
    smoke.push([cx, top + 4, cz]);
  }
  for (const m of [body, r]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }
  return body;
}

export function buildHearthmoor(M) {
  const group = new THREE.Group();
  const windowMats = [];
  const lamps = [];
  const glows = [];
  const smoke = [];

  /* ground: the 2D painter, without buildings and props, as a texture. The land generator is seeded, so its state is restored afterwards. */
  const keepS = S;
  const gc = document.createElement('canvas');
  gc.width = M.w;
  gc.height = M.h;
  const gx = gc.getContext('2d');
  gx.translate(-(M.x0 || 0), -(M.y0 || 0)); // the land reaches into negative y since it grew north
  buildOver(gx, M, { ground: true });
  S = keepS;
  const gt = new THREE.CanvasTexture(gc);
  gt.colorSpace = THREE.SRGBColorSpace;
  gt.anisotropy = 8;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(M.w, M.h),
    new THREE.MeshLambertMaterial({ map: gt })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((M.x0 || 0) + M.w / 2, 0, (M.y0 || 0) + M.h / 2);
  ground.receiveShadow = true;
  const beyond = new THREE.Mesh(
    new THREE.PlaneGeometry(M.w + 6000, M.h + 6000),
    std('#1c2a1a', { flatShading: false })
  );
  beyond.rotation.x = -Math.PI / 2;
  beyond.position.set((M.x0 || 0) + M.w / 2, -1, (M.y0 || 0) + M.h / 2);
  group.add(ground, beyond);
  /* the pond: deepest in the middle, where Old Pell fishes */
  {
    const [cx, cy, rx, ry] = [170, 690, 90, 53];
    group.add(
      makeWater({
        x0: cx - rx - 4,
        y0: cy - ry - 4,
        w: rx * 2 + 8,
        h: ry * 2 + 8,
        level: 0.8,
        depth: depthTex(cx - rx - 4, cy - ry - 4, rx * 2 + 8, ry * 2 + 8, 4, (x, y) => {
          const r = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
          return r < 1 ? 0.05 + 0.9 * (1 - r) : 0;
        }),
        shallow: '#5ab8c0',
        deep: '#17465e',
        flow: [0.01, 0.005],
        scale: 0.08,
      })
    );
  }

  /* houses: footprint matches their 2D collision box */
  /* each house gets its own roof: red clay, slate, old shingle, deep red, mossy */
  const ROOFS = ['#9a3f2f', '#5d6270', '#7a5638', '#8a3440', '#56704a', '#a0522d'];
  HOUSES.forEach(([x, y], i) =>
    building(
      group,
      {
        x0: x - 50,
        y0: y - 56,
        w: 100,
        d: 52,
        wallH: 46,
        plaster: '#d9c59a',
        beam: '#6a4a30',
        roof: ROOFS[i % ROOFS.length],
        roofRise: 34,
        wins: [
          [0.15, 0.3],
          [0.85, 0.3],
        ],
        door: 0.5,
        chimney: i % 3 === 1 ? -28 : 25,
      },
      windowMats,
      smoke
    )
  );
  /* the inn and the bank */
  building(
    group,
    {
      x0: 182,
      y0: 380,
      w: 136,
      d: 56,
      wallH: 54,
      plaster: '#c9a87a',
      beam: '#5a3a22',
      roof: '#6a3a2a',
      roofRise: 40,
      wins: [
        [0.15, 0.3],
        [0.4, 0.3],
        [0.68, 0.3],
        [0.9, 0.3],
      ],
      door: 0.5,
      chimney: 40,
    },
    windowMats,
    smoke
  );
  building(
    group,
    {
      x0: 497,
      y0: 370,
      w: 106,
      d: 58,
      wallH: 50,
      plaster: '#a8a8b0',
      beam: '#8a8a96',
      roof: '#5a5a66',
      roofRise: 30,
      wins: [],
      door: 0.5,
    },
    windowMats,
    smoke
  );
  for (const x of [509, 534, 559, 584]) {
    const c = new THREE.Mesh(
      new THREE.CylinderGeometry(4, 4.5, 50, 10),
      std('#e2e2ea', { flatShading: false })
    );
    c.position.set(x, 25, 432);
    c.castShadow = true;
    group.add(c);
  }
  /* market stalls: counter, posts, striped awning */
  const stripes = col =>
    paintTex(64, 16, (c, W, H) => {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? col : '#efe6d0';
        c.fillRect((i * W) / 8, 0, W / 8, H);
      }
    });
  for (const [x, col] of [
    [360, '#c0503a'],
    [450, '#3a7ac0'],
  ]) {
    const counter = new THREE.Mesh(new THREE.BoxGeometry(52, 16, 18), std('#6a4a2a'));
    counter.position.set(x, 8, 385);
    const awn = new THREE.Mesh(
      new THREE.BoxGeometry(60, 2, 26),
      std('#ffffff', { map: stripes(col), flatShading: false })
    );
    awn.position.set(x, 36, 388);
    awn.rotation.x = 0.28;
    group.add(counter, awn);
    for (const dx of [-26, 26]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(3, 36, 3), std('#5a3d22'));
      p.position.set(x + dx, 18, 398);
      group.add(p);
    }
    ['#ff8a3a', '#7fd06a', '#ffd86b'].forEach((c, i) => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), std(c));
      f.position.set(x - 14 + i * 14, 19, 390);
      group.add(f);
    });
    for (const m of [counter, awn]) m.castShadow = m.receiveShadow = true;
  }
  /* the well */
  {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(22, 24, 14, 16, 1, true),
      std('#7a7468', { side: THREE.DoubleSide })
    );
    ring.position.set(400, 7, 905);
    const water = new THREE.Mesh(new THREE.CircleGeometry(20, 16), std('#22303a', { flatShading: false }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(400, 8, 905);
    const roof = new THREE.Mesh(roofGeo(58, 34, 18), std('#9a3f2f'));
    roof.position.set(400, 44, 905);
    group.add(ring, water, roof);
    for (const dx of [-20, 20]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(4, 44, 4), std('#5a3d22'));
      p.position.set(400 + dx, 22, 905);
      p.castShadow = true;
      group.add(p);
    }
    ring.castShadow = roof.castShadow = true;
  }
  /* the forge */
  {
    const f = new THREE.Mesh(new THREE.BoxGeometry(32, 18, 18), std('#4a4048'));
    f.position.set(544, 9, 839);
    const coals = new THREE.Mesh(
      new THREE.BoxGeometry(22, 2, 10),
      std('#ff8c3c', { emissive: new THREE.Color('#ff6a20'), emissiveIntensity: 2 })
    );
    coals.position.set(544, 18.5, 839);
    f.castShadow = true;
    group.add(f, coals);
    lamps.push({ x: 544, h: 30, y: 845, col: '#ff8a3a', dist: 160, base: 900, always: 0.35 });
  }
  /* street lamps */
  const postMat = std('#3a3530');
  const lanternMat = std('#ffe2a0', { emissive: new THREE.Color('#ffc870'), emissiveIntensity: 0.4 });
  for (const [x, y] of TOWN_LIGHTS) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 36, 6), postMat);
    p.position.set(x, 18, y);
    p.castShadow = true;
    const lan = new THREE.Mesh(new THREE.BoxGeometry(7, 9, 7), lanternMat);
    lan.position.set(x, 38, y);
    group.add(p, lan);
    lamps.push({ x, h: 44, y: y + 6, col: '#ffc070', dist: 240, base: 2600 });
    glows.push([x, 38, y, '255,200,110', 22]);
  }
  /* the long fence east of the village, with a gate gap */
  {
    const ys = [];
    for (let y = 240; y < 1600; y += 26) if (!(y > 815 && y < 950)) ys.push(y);
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 18, 5), std('#6a4a30'), ys.length);
    const m4 = new THREE.Matrix4();
    ys.forEach((y, i) => posts.setMatrixAt(i, m4.makeTranslation(612, 9, y)));
    posts.castShadow = true;
    group.add(posts);
    for (const [a, b] of [
      [240, 815],
      [950, 1600],
    ])
      for (const h of [7, 14]) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, b - a), std('#8a6a45'));
        r.position.set(612, h, (a + b) / 2);
        r.castShadow = true;
        group.add(r);
      }
  }
  /* paddock fence */
  {
    const m = std('#6a4a30');
    for (let x = 80; x <= 230; x += 25)
      for (const y of [240, 320]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(4, 16, 4), m);
        p.position.set(x, 8, y);
        p.castShadow = true;
        group.add(p);
      }
    for (const [x, y, w, d] of [
      [155, 240, 150, 2],
      [155, 320, 150, 2],
      [80, 280, 2, 80],
      [230, 280, 2, 80],
    ]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d), std('#8a6a45'));
      r.position.set(x, 11, y);
      group.add(r);
    }
  }
  /* graves */
  for (let i = 0; i < GRAVES.length; i++) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(14, 20, 5), std('#8a8a92'));
    g.position.set(120 + i * 36, 10, 1440 + (i % 2) * 28 - 2);
    g.castShadow = true;
    group.add(g);
  }
  /* the standing stones and their altar, east in the Hollow */
  for (const [x, y] of STONES) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(18, 47, 12), std('#5e5868'));
    s.position.set(x, 23, y - 4);
    s.rotation.set((x % 7) * 0.02, x * 0.01, ((y % 5) - 2) * 0.03);
    s.castShadow = s.receiveShadow = true;
    group.add(s);
  }
  {
    const a = new THREE.Mesh(new THREE.BoxGeometry(60, 12, 26), std('#3a3344'));
    a.position.set(2235, 6, 898);
    a.castShadow = a.receiveShadow = true;
    group.add(a);
    lamps.push({ x: 2235, h: 40, y: 900, col: '#b070ff', dist: 320, base: 1800, always: 0.6 });
  }
  /* the windmill: a stone tower, a cone cap and four sails that turn */
  let sails = null;
  const picks = [];
  {
    const n = M.npcs.find(o => o.k === 'mill');
    if (n) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(15, 23, 66, 8), std('#cfc3a8'));
      tower.position.set(n.x, 33, n.y - 6);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(21, 26, 8), std('#8a4a32'));
      cap.position.set(n.x, 79, n.y - 6);
      const door = new THREE.Mesh(new THREE.BoxGeometry(12, 20, 3), std('#5a3a22'));
      door.position.set(n.x, 10, n.y + 15);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 10, 8), std('#4a3322'));
      hub.rotation.x = Math.PI / 2;
      hub.position.set(n.x, 68, n.y + 17);
      sails = new THREE.Group();
      sails.position.set(n.x, 68, n.y + 22);
      const spar = std('#6a4a30'),
        cloth = std('#f2ead8', { side: THREE.DoubleSide });
      for (let k = 0; k < 4; k++) {
        const arm = new THREE.Group();
        const s1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 54, 2.5), spar);
        s1.position.y = 27;
        const sail = new THREE.Mesh(new THREE.BoxGeometry(13, 40, 0.8), cloth);
        sail.position.set(8, 32, 0);
        arm.add(s1, sail);
        arm.rotation.z = (k * Math.PI) / 2;
        sails.add(arm);
      }
      for (const m of [tower, cap, door, hub]) m.castShadow = m.receiveShadow = true;
      sails.traverse(o => o.isMesh && (o.castShadow = true));
      group.add(tower, cap, door, hub, sails);
      for (const o of [tower, cap, sails]) picks.push([o, n.id]);
    }
  }
  /* trees: a trunk and three or four leafy lumps each; dead trees in the Hollow are bare branches */
  {
    const live = M.trees.filter(t => !t[3]),
      dead = M.trees.filter(t => t[3]);
    const trunk = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(3, 4.5, 24, 6),
      std('#4a3322'),
      live.length
    );
    const LUMPS = [
      [-10, 30, 2, 15],
      [10, 32, -3, 14],
      [0, 44, 0, 17],
      [-4, 52, 3, 10],
    ];
    const leaf = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 0),
      std('#ffffff'),
      live.length * LUMPS.length
    );
    const greens = ['#1f4a26', '#245a2c', '#2f6e35', '#3b8040'].map(c => new THREE.Color(c));
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3();
    live.forEach(([x, y, s], i) => {
      trunk.setMatrixAt(i, m4.compose(v.set(x, 12 * s, y), q.identity(), sc.set(s, s, s)));
      LUMPS.forEach(([dx, h, dz, r], j) => {
        e.set((i + j) * 0.7, (i * 3 + j) * 0.9, 0);
        m4.compose(
          v.set(x + dx * s, h * s, y + dz * s),
          q.setFromEuler(e),
          sc.set(r * s, r * s * 0.9, r * s)
        );
        leaf.setMatrixAt(i * LUMPS.length + j, m4);
        leaf.setColorAt(i * LUMPS.length + j, greens[(i + j) % greens.length]);
      });
    });
    trunk.castShadow = leaf.castShadow = true;
    leaf.receiveShadow = true;
    group.add(trunk, leaf);
    const BR = [
      [0, 0, 0, 30, 3],
      [0.6, 0.3, 18, 16, 2],
      [-0.7, -0.4, 22, 14, 2],
      [0.4, 2.2, 12, 12, 1.5],
    ];
    const branch = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.6, 1, 1, 5),
      std('#2b2530'),
      dead.length * BR.length
    );
    dead.forEach(([x, y, s], i) => {
      BR.forEach(([tilt, yaw, h, len, wd], j) => {
        e.set(0, yaw + i, tilt);
        q.setFromEuler(e);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
        v.set(x, h * s, y).addScaledVector(up, (len * s) / 2);
        m4.compose(v, q, sc.set(wd * s, len * s, wd * s));
        branch.setMatrixAt(i * BR.length + j, m4);
      });
    });
    branch.castShadow = true;
    group.add(branch);
  }
  group.traverse(o => {
    if (o.isMesh && o !== ground && o !== beyond && o.receiveShadow === false) o.receiveShadow = true;
  });

  /* night: windows and lanterns come on (the lamps' light itself comes from the view's light pool) */
  function update(night) {
    if (sails) sails.rotation.z = -T * 0.7;
    for (const m of windowMats) m.emissiveIntensity = 0.1 + 0.75 * night;
    lanternMat.emissiveIntensity = 0.3 + 0.9 * night;
  }
  /* things drawn as cards like the characters, but that never move: the paddock's ponies */
  const props = [
    { x: 140, y: 300, k: 'pony', f: 1 },
    { x: 200, y: 288, k: 'pony', f: -1 },
  ];
  return {
    group,
    update,
    glows,
    props,
    lamps,
    smoke,
    fires: [[544, 19.5, 839, 0.45]],
    water: 0.8,
    picks,
    hide: new Set(['mill']),
  };
}
