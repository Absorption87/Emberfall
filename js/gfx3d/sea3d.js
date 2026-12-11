/* ---------- The Saltglass Reach in 3D: a ring of isles in a lagoon. The isles are the painted ground, flat
   where you can walk and shelving down into the water; the sea is the shared water shader over a seabed
   that falls away from every shore. Bridges are plank decks on posts, the sandbars rise out of the water at
   low tide and the low bridge sinks at high tide (the game's MAP.tide), and there are palms, sea rocks, the
   wreck, the lighthouse (whose lamp and sweeping beam come on once you light it) and Gullet's Maw.
   Everything is placed from the same data the 2D painter uses (data/lands/sea.js). ---------- */
import * as THREE from './three.js';
import { std, paintTex } from './util3d.js';
import { makeWater, depthTex } from './water3d.js';

const CELL = 12,
  SEA = -3, // the water's surface; the isles' walkable tops are at 0
  DEEP = 36; // how far below the surface the depth map counts as "deepest"

/* several non-indexed geometries joined into one (for a palm's fronds) */
function joinGeo(list) {
  const parts = list.map(g => (g.index ? g.toNonIndexed() : g)),
    out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) {
    const size = parts[0].attributes[k].itemSize,
      arr = new Float32Array(parts.reduce((n, g) => n + g.attributes[k].array.length, 0));
    let o = 0;
    for (const g of parts) {
      arr.set(g.attributes[k].array, o);
      o += g.attributes[k].array.length;
    }
    out.setAttribute(k, new THREE.BufferAttribute(arr, size));
  }
  return out;
}

export function buildSea3d(M) {
  const group = new THREE.Group(),
    lamps = [],
    glows = [],
    picks = [];

  /* ground: the 2D painter without its props or whitecaps; its seeded generator is restored */
  const keepS = S,
    out = {};
  const gc = document.createElement('canvas');
  gc.width = M.w;
  gc.height = M.h;
  buildSea(gc.getContext('2d'), M, { ground: true, out });
  S = keepS;
  const gt = new THREE.CanvasTexture(gc);
  gt.colorSpace = THREE.SRGBColorSpace;
  gt.anisotropy = 8;

  /* where the isles are: their shapes drawn small, one pixel per grid cell, then the distance from them */
  const NX = Math.ceil(M.w / CELL),
    NY = Math.ceil(M.h / CELL),
    W1 = NX + 1;
  const mc = document.createElement('canvas');
  mc.width = W1;
  mc.height = NY + 1;
  const m = mc.getContext('2d');
  m.translate(0.5, 0.5);
  m.scale(1 / CELL, 1 / CELL);
  m.beginPath();
  for (const e of M.isl.e) {
    m.moveTo(e[0] + e[2], e[1]);
    m.ellipse(e[0], e[1], e[2], e[3], 0, 0, Math.PI * 2);
  }
  m.fillStyle = '#fff';
  m.fill('nonzero');
  const px = m.getImageData(0, 0, W1, NY + 1).data,
    cov = new Float32Array(W1 * (NY + 1)),
    dist = new Float32Array(cov.length);
  for (let i = 0; i < cov.length; i++) {
    cov[i] = px[i * 4 + 3] / 255;
    dist[i] = cov[i] > 0.5 ? 0 : 1e6;
  }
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
  /* the seabed: just under the surface at the shore, falling to the deep lagoon */
  const hAt = (i, j) => {
    const k = j * W1 + i;
    if (cov[k] > 0.5) return 0;
    const d = dist[k] * CELL;
    return -(1 - cov[k]) * (2.5 + 0.3 * d + 26 * Math.min(1, Math.max(0, (d - 30) / 130)) ** 1.5);
  };
  const geo = new THREE.PlaneGeometry(NX * CELL, NY * CELL, NX, NY);
  geo.rotateX(-Math.PI / 2);
  geo.translate((NX * CELL) / 2, 0, (NY * CELL) / 2);
  const pos = geo.attributes.position,
    uv = geo.attributes.uv;
  for (let k = 0; k < pos.count; k++) {
    const i = k % W1,
      j = (k / W1) | 0;
    pos.setY(k, hAt(i, j));
    uv.setXY(k, (i * CELL) / M.w, 1 - (j * CELL) / M.h);
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: gt }));
  ground.receiveShadow = true;
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(M.w + 6000, M.h + 6000), std('#0e3a5a'));
  beyond.rotation.x = -Math.PI / 2;
  beyond.position.set(M.w / 2, -40, M.h / 2);
  group.add(ground, beyond);
  /* the sea, over the map and well past its edges, so the camera never sees where it stops */
  const PAD = 900,
    depthAt = (x, y) => {
      if (x < 0 || y < 0 || x > M.w || y > M.h) return 1;
      const i = Math.round(x / CELL),
        j = Math.round(y / CELL);
      return (SEA - hAt(Math.min(NX, i), Math.min(NY, j))) / DEEP;
    };
  group.add(
    makeWater({
      x0: -PAD,
      y0: -PAD,
      w: M.w + PAD * 2,
      h: M.h + PAD * 2,
      level: SEA,
      depth: depthTex(-PAD, -PAD, M.w + PAD * 2, M.h + PAD * 2, CELL, (x, y) => {
        const d = depthAt(x, y);
        return d > 0 ? 0.03 + 0.97 * d : 0;
      }),
      shallow: '#4fc8c8',
      deep: '#0b3d5e',
      flow: [0.04, 0.02],
      scale: 0.035,
      foam: 0.16,
      clear: 0.4,
    })
  );

  /* bridges: a plank deck on posts with a rope rail. The low bridge is its own group, so the tide can sink it. */
  const plank = paintTex(
    64,
    64,
    (c, W, H) => {
      c.fillStyle = '#9a7a52';
      c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(60,40,20,.5)';
      for (let x = 0; x < W; x += 16) c.fillRect(x, 0, 2, H);
      c.fillStyle = 'rgba(255,240,210,.08)';
      for (let x = 4; x < W; x += 16) c.fillRect(x, 0, 5, H);
    },
    true
  );
  plank.repeat.set(1 / 32, 1 / 64);
  const deckM = std('#ffffff', { map: plank }),
    postM = std('#5a3d22'),
    ropeM = std('#c9b48a');
  const lowBridges = [];
  for (const s of M.isl.b) {
    const g = new THREE.Group(),
      dx = s[2] - s[0],
      dy = s[3] - s[1],
      l = Math.hypot(dx, dy),
      yaw = -Math.atan2(dy, dx),
      wd = s[4];
    const deckGeo = new THREE.BoxGeometry(l + 20, 3, wd - 6);
    /* planks run across the deck: texture coordinates in world units along its length */
    const duv = deckGeo.attributes.uv;
    for (let k = 0; k < duv.count; k++) duv.setXY(k, duv.getX(k) * (l + 20), duv.getY(k) * wd);
    const deck = new THREE.Mesh(deckGeo, deckM);
    deck.position.set((s[0] + s[2]) / 2, -0.9, (s[1] + s[3]) / 2);
    deck.rotation.y = yaw;
    deck.castShadow = deck.receiveShadow = true;
    g.add(deck);
    const nx = -dy / l,
      ny = dx / l;
    for (const sg of [-1, 1]) {
      let prev = null;
      for (let t = 0; t <= 1.001; t += 0.2) {
        const x = s[0] + dx * t + (nx * sg * wd) / 2,
          y = s[1] + dy * t + (ny * sg * wd) / 2;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3, 30, 6), postM);
        p.position.set(x, -10, y);
        p.castShadow = true;
        g.add(p);
        if (prev) {
          const r = new THREE.Mesh(
            new THREE.BoxGeometry(Math.hypot(x - prev[0], y - prev[1]), 1.2, 1.2),
            ropeM
          );
          r.position.set((x + prev[0]) / 2, 3.5, (y + prev[1]) / 2);
          r.rotation.y = yaw;
          g.add(r);
        }
        prev = [x, y];
      }
    }
    group.add(g);
    if (s[5] === 'low') lowBridges.push(g);
  }
  /* sandbars: long low humps of wet sand */
  const sandM = std('#d4bb86', { flatShading: false }),
    bars = new THREE.Group();
  for (const s of M.sand || []) {
    const dx = s[2] - s[0],
      dy = s[3] - s[1],
      l = Math.hypot(dx, dy),
      r = s[4] / 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(l, 6, s[4]), sandM);
    b.position.set((s[0] + s[2]) / 2, -3, (s[1] + s[3]) / 2);
    b.rotation.y = -Math.atan2(dy, dx);
    bars.add(b);
    for (const [x, y] of [
      [s[0], s[1]],
      [s[2], s[3]],
    ]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 6, 16), sandM);
      c.position.set(x, -3, y);
      bars.add(c);
    }
  }
  bars.traverse(o => o.isMesh && (o.receiveShadow = true));
  group.add(bars);

  /* palms: a curved trunk and a crown of drooping fronds, the same template turned and sized for each */
  {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(8, 22, 0),
      new THREE.Vector3(4, 44, 0)
    );
    const trunkGeo = new THREE.TubeGeometry(curve, 8, 2.6, 6, false);
    const fronds = [];
    for (let i = 0; i < 7; i++) {
      /* a frond: 28 long, 7 wide at the crown, narrowing to a point, rising a little then drooping */
      const f = new THREE.PlaneGeometry(28, 7, 6, 1);
      const p = f.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k) + 14,
          u = x / 28,
          w = p.getY(k);
        p.setXYZ(k, x, 5 * u - 15 * u * u, w * (1 - 0.85 * u));
      }
      f.rotateY(i * 0.9 + (i % 2) * 0.3);
      f.translate(4, 44, 0);
      fronds.push(f);
    }
    const crownGeo = joinGeo(fronds);
    crownGeo.computeVertexNormals();
    const n = M.palms.length;
    const trunks = new THREE.InstancedMesh(trunkGeo, std('#8a6a45'), n),
      crowns = new THREE.InstancedMesh(crownGeo, std('#ffffff', { side: THREE.DoubleSide }), n),
      nuts = new THREE.InstancedMesh(new THREE.SphereGeometry(2.6, 6, 5), std('#6a4a2a'), n * 2);
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      e = new THREE.Euler(),
      greens = ['#3f8a3a', '#4fa84a', '#468f3c'].map(c => new THREE.Color(c));
    M.palms.forEach(([x, y], i) => {
      const k = 0.9 + ((i * 37) % 10) / 40,
        yaw = (i * 2.4) % (Math.PI * 2);
      q.setFromEuler(e.set(0, yaw, 0));
      m4.compose(v.set(x, 0, y), q, sc.set(k, k, k));
      trunks.setMatrixAt(i, m4);
      crowns.setMatrixAt(i, m4);
      crowns.setColorAt(i, greens[i % 3]);
      for (let j = 0; j < 2; j++) {
        const lx = 3 + j * 3.5,
          lz = j ? 2 : -2;
        v.set(lx, 41, lz)
          .applyQuaternion(q)
          .multiplyScalar(k)
          .add(new THREE.Vector3(x, 0, y));
        nuts.setMatrixAt(i * 2 + j, m4.compose(v, q, sc.set(k, k, k)));
      }
    });
    for (const o of [trunks, crowns, nuts]) o.castShadow = o.receiveShadow = true;
    group.add(trunks, crowns, nuts);
  }
  /* rocks standing out of the water */
  {
    const r = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), std('#5d6a72'), out.rocks.length);
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      e = new THREE.Euler();
    out.rocks.forEach(([x, y, rx, ry], i) => {
      r.setMatrixAt(
        i,
        m4.compose(
          v.set(x, SEA - 2, y),
          q.setFromEuler(e.set(i, i * 1.7, i * 0.3)),
          sc.set(rx, ry * 1.6, ry * 1.3)
        )
      );
    });
    r.castShadow = r.receiveShadow = true;
    group.add(r);
  }
  /* the wreck on the southern isle: a beached hull, keeled over, with its broken mast and a rag of sail */
  {
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-70, -17);
    hullShape.lineTo(46, -20);
    hullShape.quadraticCurveTo(66, -12, 72, 0);
    hullShape.quadraticCurveTo(66, 12, 46, 20);
    hullShape.lineTo(-70, 17);
    hullShape.closePath();
    const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 15, bevelEnabled: false }), [
      std('#7a5a3a'),
      std('#5a3d22'),
    ]);
    hull.rotation.x = -Math.PI / 2; // the outline lies flat, the extrusion rises
    const ship = new THREE.Group();
    ship.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 62, 6), std('#4a3020'));
    mast.position.set(8, 30, 0);
    mast.rotation.z = -0.35;
    const sail = new THREE.Mesh(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(26, -14, 4),
        new THREE.Vector3(4, -26, 2),
      ]),
      std('#e6dcc8', { side: THREE.DoubleSide })
    );
    sail.geometry.computeVertexNormals();
    sail.position.set(16, 56, 0);
    ship.add(mast, sail);
    /* the stern is stove in: bare ribs curve up out of the hull */
    const ribM = std('#5a3d22');
    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(17 - i, 1.6, 4, 10, Math.PI), ribM);
      rib.rotation.y = Math.PI / 2;
      rib.position.set(-62 + i * 10, 12, 0);
      ship.add(rib);
    }
    ship.position.set(1205, -6, 1512);
    ship.rotation.set(0, 0.2, 0.12);
    ship.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true));
    group.add(ship);
  }
  /* the lighthouse, standing in for the Old Beacon's card; lit once you have relit it */
  let beacon = null;
  {
    const n = M.npcs.find(o => o.k === 'beacon');
    if (n) {
      const bands = paintTex(32, 64, (c, W, H) => {
        c.fillStyle = '#efe8dc';
        c.fillRect(0, 0, W, H);
        c.fillStyle = '#c0503a';
        c.fillRect(0, H * 0.2, W, H * 0.12);
        c.fillRect(0, H * 0.52, W, H * 0.12);
      });
      const lh = new THREE.Group();
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(10, 15, 70, 14),
        std('#ffffff', { map: bands })
      );
      tower.position.y = 35;
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 4, 14), std('#5a4a3a'));
      deck.position.y = 72;
      const lampM = std('#ffe8a0', { emissive: new THREE.Color('#ffd070'), emissiveIntensity: 0 });
      const room = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 12, 10), lampM);
      room.position.y = 80;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(11, 12, 10), std('#3a3440'));
      cap.position.y = 92;
      lh.add(tower, deck, room, cap);
      lh.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true));
      lh.position.set(n.x, 0, n.y - 4);
      group.add(lh);
      picks.push([lh, n.id]);
      /* the beam: a long faint cone that sweeps round at night */
      const beamGeo = new THREE.ConeGeometry(26, 520, 16, 1, true);
      beamGeo.translate(0, -260, 0);
      beamGeo.rotateZ(Math.PI / 2);
      const beam = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          color: '#ffe6a8',
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      beam.position.set(n.x, 80, n.y - 4);
      group.add(beam);
      const lit = () => !!(pl && pl.fl.beacon);
      lamps.push({
        x: n.x,
        h: 84,
        y: n.y + 10,
        col: '#ffd890',
        dist: 360,
        base: 3000,
        always: 0.5,
        k: () => (lit() ? 1 : 0),
      });
      glows.push([n.x, 80, n.y - 4, '255,220,120', 30, () => (lit() ? 0.75 : 0)]);
      beacon = { lampM, beam, lit };
    }
  }
  /* Gullet's Maw: a ring of bone teeth round the black rock */
  {
    const t = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 6), std('#e8e0d0'), out.teeth.length);
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      e = new THREE.Euler(),
      c = M.isl.e[8];
    out.teeth.forEach(([x, y, h], i) => {
      const a = Math.atan2(y - c[1], x - c[0]);
      /* each tooth leans outward a little, away from the middle */
      q.setFromEuler(e.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25));
      t.setMatrixAt(i, m4.compose(v.set(x, h * 0.65, y), q, sc.set(5, h * 1.3, 5)));
    });
    t.castShadow = t.receiveShadow = true;
    group.add(t);
  }
  /* Nell's camp: a lean-to of driftwood planks */
  {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(32, 2, 18), std('#8a6a45'));
    roof.position.set(345, 11, 846);
    roof.rotation.x = -0.6;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 26, 5), std('#6a4a2a'));
    pole.position.set(342, 12, 838);
    pole.rotation.z = 0.7;
    for (const o of [roof, pole]) o.castShadow = o.receiveShadow = true;
    group.add(roof, pole);
  }

  /* each frame: the tide moves the sandbars and the low bridge; the lighthouse lamp and beam */
  let tideY = M.tide === 'high' ? 1 : 0;
  function update(night) {
    tideY += ((M.tide === 'high' ? 1 : 0) - tideY) * 0.04;
    bars.position.y = -0.5 - tideY * 9; // low tide: just above the water; high tide: under it
    for (const g of lowBridges) g.position.y = -tideY * 6;
    if (beacon) {
      const on = beacon.lit();
      beacon.lampM.emissiveIntensity = on ? 1.4 : 0;
      beacon.beam.rotation.y = T * 0.6;
      beacon.beam.material.opacity = on ? 0.05 + 0.12 * night : 0;
    }
  }
  return {
    group,
    update,
    glows,
    lamps,
    props: [],
    picks,
    water: SEA,
    env: {
      fogDay: new THREE.Color('#9cc8d8'),
      fogNight: new THREE.Color('#081a30'),
      ground: new THREE.Color('#3a6a7a'),
    },
    hide: new Set(['beacon']),
  };
}
