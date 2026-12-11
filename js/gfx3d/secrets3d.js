/* ---------- The ten secret places in 3D. They share one 2D painter (buildSecret, by theme) and one shape: a
   single oval floor. Five are enclosed (the Fern Grotto, Smugglers' Grotto, the Drowned Gallery, the Old Dwarf
   Forge, the Ashborn Vault): walls rise round the floor. Five are open: the Lonely Mesa and Gull Stack stand on
   cliffs high above a desert and the sea, Maren's Roof is a rooftop over the sleeping village, the Cloud Dream
   floats in a violet sky, and the Sunken Shrine lies on the floor of the pond, under the water. ---------- */
import * as THREE from './three.js';
import { std, paintTex, glowTex } from './util3d.js';
import { makeWater, depthTex } from './water3d.js';
import {
  paintGround,
  field,
  caveHeights,
  wallTex,
  heightMesh,
  topDisc,
  underside,
  dome,
  Kit,
  hash,
} from './terrain3d.js';

const POOL = [720, 560, 170, 70]; // the water in Smugglers' Grotto and the Drowned Gallery
const inPool = (x, y, pad = 0) =>
  ((x - POOL[0]) / (POOL[2] + pad)) ** 2 + ((y - POOL[1]) / (POOL[3] + pad)) ** 2 < 1;

/* the face of the wall nearest the floor, south of a point inside the rock */
function faceOf(F, x, y) {
  let fy = y;
  for (let k = 0; k < 20 && !F.walk(x, fy); k++) fy += 4;
  return fy - 4;
}

const CAVES = {
  grotto: {
    wall: ['rock', '#2a3a26', '#1a2618', '#3a5034'],
    glow: '#9fe8a0',
    rgb: '150,255,160',
    light: { sun: '#a0e0b0', sky: '#4a7a5a', ground: '#101a10', fog: '#050a06' },
  },
  seacave: {
    wall: ['rock', '#2e363c', '#1c2228', '#46505a'],
    glow: '#9fe8ff',
    rgb: '150,220,255',
    light: { sun: '#a0c8e0', sky: '#4a6a7a', ground: '#0e1418', fog: '#04080a' },
  },
  drowned: {
    wall: ['rock', '#2e363c', '#1c2228', '#46505a'],
    glow: '#9fe8ff',
    rgb: '150,220,255',
    light: { sun: '#a0c8e0', sky: '#3a5a7a', ground: '#0e1418', fog: '#04080a' },
  },
  forge: {
    wall: ['rock', '#3d3027', '#2a201a', '#5a4939'],
    light: { sun: '#e0a070', sky: '#6a4a3a', ground: '#1a0e08', fog: '#070403' },
  },
  ashvault: {
    wall: ['brick', '#3c3644', '#2e2936', '#4a4452'],
    brick: true,
    light: { sun: '#c09090', sky: '#5a3a48', ground: '#180e10', fog: '#06040a' },
  },
};

export function buildSecret3d(M) {
  const th = M.theme,
    group = new THREE.Group(),
    L = { lamps: [], glows: [], fires: [] },
    kit = new Kit(group, L);
  const { tex, out } = paintGround(M, buildSecret);
  const land = { group, update() {}, ...L, props: [], smoke: [], hide: new Set() };
  const e = M.isl.e[0];
  const C = CAVES[th];
  if (C) {
    /* an enclosed place: walls round the floor; the two grottos with water have a basin in the rock */
    const F = field(M, 8);
    const base = caveHeights(
      F,
      C.brick ? { wall: 96, rise: 9, rough: 0, steep: 0.45 } : { wall: 90, rise: 22, rough: 30 }
    );
    const hAt = (i, j) => {
      const x = i * F.cell,
        y = j * F.cell;
      if ((th === 'seacave' || th === 'drowned') && inPool(x, y, 10)) return inPool(x, y) ? -14 : -4;
      return base(i, j);
    };
    group.add(
      heightMesh(M, F, hAt, tex, {
        wall: wallTex(...C.wall),
        emissive: 0.07,
        shade: h => {
          const t = Math.max(0, Math.min(1, h / 90));
          return [1 - 0.5 * t, 1 - 0.5 * t, 1 - 0.45 * t];
        },
      })
    );
    land.env = { dark: true, light: C.light };
    if (th === 'seacave' || th === 'drowned')
      group.add(
        makeWater({
          x0: POOL[0] - POOL[2] - 20,
          y0: POOL[1] - POOL[3] - 20,
          w: POOL[2] * 2 + 40,
          h: POOL[3] * 2 + 40,
          level: -3,
          depth: depthTex(
            POOL[0] - POOL[2] - 20,
            POOL[1] - POOL[3] - 20,
            POOL[2] * 2 + 40,
            POOL[3] * 2 + 40,
            6,
            (x, y) => {
              const r = ((x - POOL[0]) / (POOL[2] + 12)) ** 2 + ((y - POOL[1]) / (POOL[3] + 12)) ** 2;
              return r < 1 ? 0.05 + 0.9 * (1 - r) : 0;
            }
          ),
          shallow: '#2a8aa0',
          deep: '#06222e',
        })
      );
    /* glow-worms and glimmering lichen on the walls */
    if (C.glow) {
      const dots = [];
      out.glows.forEach(([x, y], i) => {
        const fy = faceOf(F, x, y),
          h = 18 + hash(i, 3) * 44;
        for (let k = 0; k < 4; k++)
          dots.push([x + (hash(i, k) - 0.5) * 16, h + (hash(k, i) - 0.5) * 12, fy - 2, 1.4, 1.4, C.glow]);
        L.glows.push([x, h, fy, C.rgb, 10, 0.4]);
        if (i % 3 === 0) L.lamps.push({ x, h, y: fy + 12, col: C.glow, dist: 130, base: 500, always: 1 });
      });
      kit.crystals(dots);
    }
    for (const [x, y] of out.torches) kit.wallTorch(F, x, y);
    if (th === 'grotto') {
      /* ferns: six curling fronds each */
      const blade = new THREE.PlaneGeometry(4, 20, 1, 5);
      const p = blade.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const y = p.getY(k) + 10;
        p.setXYZ(k, p.getX(k) * (1 - y / 26), y, (y / 20) ** 2 * 9);
      }
      blade.computeVertexNormals();
      const im = new THREE.InstancedMesh(
        blade,
        std('#3a8a3a', { side: THREE.DoubleSide }),
        out.ferns.length * 6
      );
      const m4 = new THREE.Matrix4(),
        q = new THREE.Quaternion(),
        eu = new THREE.Euler(),
        v = new THREE.Vector3(),
        sc = new THREE.Vector3(),
        c = new THREE.Color();
      out.ferns.forEach(([x, y], i) => {
        for (let k = 0; k < 6; k++) {
          q.setFromEuler(eu.set(0, (k / 6) * Math.PI * 2 + i, 0));
          const s = 0.8 + hash(i, k) * 0.5;
          im.setMatrixAt(i * 6 + k, m4.compose(v.set(x, 0, y), q, sc.set(s, s, s)));
          im.setColorAt(i * 6 + k, c.set(k % 2 ? '#4a9a4a' : '#3a8a3a'));
        }
        if (i % 2) L.glows.push([x, 8, y, '150,255,160', 9, 0.3]);
      });
      im.castShadow = true;
      group.add(im);
    }
    if (th === 'seacave') {
      kit.crate(600, 330, 20, 0.2);
      kit.crate(626, 350, 20, -0.3);
      kit.barrel(573, 311, 9, 22);
      /* a smugglers' rowboat moored in the pool */
      const s = new THREE.Shape();
      s.moveTo(-34, 0);
      s.quadraticCurveTo(-26, -13, 0, -13);
      s.quadraticCurveTo(26, -13, 34, 0);
      s.quadraticCurveTo(26, 13, 0, 13);
      s.quadraticCurveTo(-26, 13, -34, 0);
      const boat = kit.add(
        new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false }),
        [std('#5a3d22'), std('#7a5a3a')],
        640,
        -5,
        530
      );
      boat.rotation.set(-Math.PI / 2, 0, 0.3);
    }
    if (th === 'drowned')
      for (const [x, y, tilt] of [
        [640, 540, 0],
        [760, 575, 0.4],
        [820, 540, -0.2],
      ]) {
        const p = kit.add(new THREE.CylinderGeometry(9, 10, 50, 10), std('#6a7884'), x, 12, y);
        p.rotation.z = tilt;
      }
    if (th === 'forge') {
      kit.crystals(
        out.ore.map(([x, y, rgb], i) => {
          const fy = faceOf(F, x, y);
          return [x, 22 + hash(i, 2) * 30, fy - 2, 2.4, 7, `rgb(${rgb})`];
        })
      );
      for (const [x, y] of [
        [330, 300],
        [600, 470],
      ]) {
        kit.add(new THREE.BoxGeometry(12, 52, 12), std('#6a4a2a'), x, 26, y);
        kit.add(new THREE.BoxGeometry(34, 8, 16), std('#4a3020'), x, 54, y);
      }
      /* the old forge: a stone hearth with glowing coals, and the anvil */
      kit.add(new THREE.BoxGeometry(90, 30, 46), std('#3a3030'), 465, 15, 272);
      kit.add(
        new THREE.BoxGeometry(50, 3, 20),
        new THREE.MeshBasicMaterial({ color: '#ff8a3d' }),
        465,
        31,
        262,
        0,
        false
      );
      kit.add(new THREE.BoxGeometry(16, 40, 16), std('#2a2424'), 500, 50, 262);
      L.fires.push([465, 31, 264, 0.7]);
      L.lamps.push({ x: 465, h: 50, y: 290, col: '#ff8a3a', dist: 320, base: 2600, always: 1 });
      land.smoke.push([500, 74, 262]);
      kit.add(new THREE.BoxGeometry(30, 12, 14), std('#4a4a50'), 542, 6, 408);
      kit.add(new THREE.BoxGeometry(40, 7, 16), std('#5a5a62'), 542, 15.5, 408);
      kit.add(new THREE.ConeGeometry(4, 12, 6), std('#5a5a62'), 566, 15.5, 408).rotation.z = Math.PI / 2;
      kit.mineLamp(700, 300);
      kit.mineLamp(250, 420);
      land.smokeCol = '#3a3330';
    }
    if (th === 'ashvault') {
      /* two sealed doors of red iron in the north wall, each with an ember set in it, and two braziers */
      for (const x of [345, 585]) {
        kit.add(new THREE.BoxGeometry(30, 62, 6), std('#6a2020'), x, 31, 300);
        kit.add(new THREE.ConeGeometry(17, 12, 3), std('#6a2020'), x, 66, 300, 0);
        kit.add(
          new THREE.SphereGeometry(5, 10, 8),
          new THREE.MeshBasicMaterial({ color: '#ff8a3d' }),
          x,
          40,
          304,
          0,
          false
        );
        L.glows.push([x, 40, 304, '255,140,60', 12, 0.6]);
      }
      kit.brazier(300, 450);
      kit.brazier(640, 450);
    }
    const beyond = new THREE.Mesh(new THREE.PlaneGeometry(M.w + 6000, M.h + 6000), std('#060508'));
    beyond.rotation.x = -Math.PI / 2;
    beyond.position.set(M.w / 2, -24, M.h / 2);
    group.add(beyond);
    return land;
  }

  /* ---- the open places ---- */
  const top = topDisc(
    M,
    e,
    new THREE.MeshLambertMaterial({
      map: tex,
      ...(th === 'cloudrift'
        ? { emissive: new THREE.Color('#ffffff'), emissiveMap: tex, emissiveIntensity: 0.25 }
        : {}),
    })
  );
  group.add(top);
  if (th === 'mesa' || th === 'stack') {
    const drop = th === 'mesa' ? 320 : 260,
      W =
        th === 'mesa'
          ? wallTex('strata', '#b8845a', '#8a5a3a', '#d8a878')
          : wallTex('strata', '#7a7a70', '#55554e', '#9a9a8a');
    group.add(
      underside(e, drop + 40, {
        kind: 'column',
        top: '#ffffff',
        bottom: th === 'mesa' ? '#c0a080' : '#9aa0a0',
        wall: W,
        crag: 0.06,
      })
    );
    if (th === 'mesa') {
      /* the desert far below, rippled by the wind, with smaller mesas standing in it */
      const dunes = paintTex(
        256,
        256,
        (c, Wd, H) => {
          c.fillStyle = '#d8a878';
          c.fillRect(0, 0, Wd, H);
          c.strokeStyle = 'rgba(140,90,50,.25)';
          c.lineWidth = 2;
          for (let y = 0; y < H; y += 10) {
            c.beginPath();
            for (let x = 0; x <= Wd; x += 8) c.lineTo(x, y + Math.sin((x + y * 3) * 0.05) * 4);
            c.stroke();
          }
        },
        true
      );
      dunes.repeat.set(30, 30);
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(9000, 9000),
        new THREE.MeshLambertMaterial({ map: dunes })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(450, -drop, 370);
      group.add(floor);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.4,
          r = 700 + hash(i, 1) * 900,
          s = 50 + hash(i, 2) * 90,
          tall = 120 + hash(i, 3) * 160,
          g = underside([0, 0, s, s * 0.8], tall, {
            kind: 'column',
            top: '#ffffff',
            bottom: '#c0a080',
            wall: W,
          });
        g.position.set(450 + Math.cos(a) * r, -drop + tall, 370 + Math.sin(a) * r * 0.8);
        const cap = new THREE.Mesh(new THREE.CircleGeometry(1, 20), std('#c8945a'));
        cap.rotation.x = -Math.PI / 2;
        cap.scale.set(s * 1.02, s * 0.82, 1);
        cap.position.set(g.position.x, g.position.y + 0.5, g.position.z);
        group.add(g, cap);
      }
      for (let i = 0; i < 10; i++) {
        const a = hash(i, 5) * Math.PI * 2,
          r = hash(i, 6) * 0.8;
        kit.add(
          new THREE.DodecahedronGeometry(5 + hash(i, 7) * 7, 0),
          std('#a8784a'),
          e[0] + Math.cos(a) * e[2] * r,
          3,
          e[1] + Math.sin(a) * e[3] * r,
          i
        );
      }
      land.env = {
        light: {
          sun: '#ffe0b0',
          sunI: 2.4,
          sky: '#f0c890',
          ground: '#c88a5a',
          hemiI: 1.0,
          fog: '#e8c49a',
          near: 1200,
          far: 3600,
        },
      };
    } else {
      /* the sea far below: shallow and foaming at the foot of the stack */
      const PAD = 2600;
      group.add(
        makeWater({
          x0: -PAD,
          y0: -PAD,
          w: M.w + PAD * 2,
          h: M.h + PAD * 2,
          level: -drop,
          depth: depthTex(-PAD, -PAD, M.w + PAD * 2, M.h + PAD * 2, 20, (x, y) => {
            const r = Math.hypot((x - e[0]) / (e[2] * 1.06), (y - e[1]) / (e[3] * 1.06));
            return r < 1 ? 0 : 0.03 + Math.min(0.97, (r - 1) * 1.6);
          }),
          shallow: '#5ac8d0',
          deep: '#0b3d5e',
          scale: 0.02,
          foam: 0.08,
        })
      );
      const bed = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), std('#0b3d5e'));
      bed.rotation.x = -Math.PI / 2;
      bed.position.set(450, -drop - 40, 370);
      group.add(bed);
      /* gull nests on the top, with eggs */
      for (let i = 0; i < 5; i++) {
        const x = 560 + i * 30,
          y = 250 + (i % 2) * 20;
        kit.add(new THREE.TorusGeometry(8, 3, 5, 12), std('#8a7050'), x, 2, y).rotation.x = Math.PI / 2;
        for (let k = 0; k < 2 + (i % 2); k++)
          kit.add(new THREE.SphereGeometry(2.6, 8, 6), std('#f0ece0'), x - 3 + k * 3, 2.5, y + (k % 2) * 2);
      }
      land.gulls = [[e[0], e[1], 260, 90]];
      land.env = {
        light: {
          sun: '#fff4e0',
          sunI: 2.4,
          sky: '#a8d0f0',
          ground: '#5a8aa0',
          hemiI: 1.0,
          fog: '#a8cce8',
          near: 1200,
          far: 3600,
        },
      };
    }
    return land;
  }
  if (th === 'roof') {
    /* a rooftop: the walls of the house drop away to the village street, where windows and lamps glow */
    group.add(
      underside(e, 300, {
        kind: 'column',
        top: '#ffffff',
        bottom: '#8a7a6a',
        wall: wallTex('plaster', '#d9c59a', '#5a3a22', '#2a2230'),
        crag: 0.02,
      })
    );
    kit.add(new THREE.BoxGeometry(40, 46, 26), std('#6a5a50'), 640, 23, 290);
    kit.add(new THREE.BoxGeometry(48, 6, 32), std('#4a3a30'), 640, 49, 290);
    land.smoke.push([640, 54, 290]);
    const street = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), std('#16141e'));
    street.rotation.x = -Math.PI / 2;
    street.position.set(450, -300, 370);
    group.add(street);
    for (let i = 0; i < 40; i++) {
      const a = hash(i, 1) * Math.PI * 2,
        r = 420 + hash(i, 2) * 1400;
      L.glows.push([
        450 + Math.cos(a) * r,
        -300 + 20 + hash(i, 3) * 40,
        370 + Math.sin(a) * r * 0.8,
        i % 4 ? '255,200,110' : '255,230,170',
        10 + hash(i, 4) * 10,
        0.6,
      ]);
    }
    const sky = dome({
      top: '#04050f',
      mid: '#0a0c22',
      low: '#1a1838',
      stars: 1200,
      neb: ['60,80,160', '90,90,160'],
      moon: [0.22, 0.32],
    });
    group.add(sky);
    land.dome = sky;
    land.env = {
      light: {
        night: 1,
        sun: '#a0b0f0',
        sunI: 1.5,
        sky: '#3a4478',
        ground: '#1a1828',
        hemiI: 1.2,
        fog: '#0a0c22',
        near: 900,
        far: 3200,
      },
    };
    return land;
  }
  if (th === 'cloudrift') {
    /* a cloud: soft puffs round its edge and heaped beneath, and smaller clouds drifting nearby */
    const puffs = [];
    const heap = (cx, cy, rx, ry, n, y0) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + hash(i, cx) * 0.3,
          r = 0.85 + hash(i, 2) * 0.2;
        puffs.push([
          cx + Math.cos(a) * rx * r,
          y0 - 6 - hash(i, 3) * 10,
          cy + Math.sin(a) * ry * r,
          26 + hash(i, 4) * 26,
        ]);
      }
      for (let i = 0; i < n / 2; i++) {
        const a = hash(i, 5) * Math.PI * 2,
          r = hash(i, 6) * 0.7;
        puffs.push([
          cx + Math.cos(a) * rx * r,
          y0 - 30 - hash(i, 7) * 40,
          cy + Math.sin(a) * ry * r,
          40 + hash(i, 8) * 40,
        ]);
      }
    };
    heap(e[0], e[1], e[2], e[3], 34, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2,
        r = 520 + hash(i, 9) * 500;
      heap(
        e[0] + Math.cos(a) * r,
        e[1] + Math.sin(a) * r * 0.8,
        70 + hash(i, 10) * 60,
        40 + hash(i, 11) * 30,
        9,
        -80 - hash(i, 12) * 160
      );
    }
    const im = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 12, 8),
      new THREE.MeshLambertMaterial({
        color: '#f0e8ff',
        emissive: new THREE.Color('#b8a0e8'),
        emissiveIntensity: 0.45,
      }),
      puffs.length
    );
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3();
    puffs.forEach(([x, h, y, r], i) =>
      im.setMatrixAt(i, m4.compose(v.set(x, h, y), q, sc.set(r, r * 0.6, r)))
    );
    group.add(im);
    const sky = dome({
      top: '#120c30',
      mid: '#3a2870',
      low: '#5a3a8a',
      stars: 1000,
      neb: ['200,150,255', '255,170,220', '140,120,255'],
    });
    group.add(sky);
    land.dome = sky;
    land.env = {
      light: {
        sun: '#e8d8ff',
        sunI: 1.3,
        sky: '#9a7ad0',
        ground: '#3a2a60',
        hemiI: 1.1,
        fog: '#2a1858',
        near: 1200,
        far: 4000,
      },
    };
    return land;
  }
  if (th === 'pond') {
    /* under the pond: a sandy rise on the bed, four old pillars with weed on them, light falling through the water */
    group.add(underside(e, 70, { kind: 'mound', top: '#c9b48a', bottom: '#2a5a5a', crag: 0.05 }));
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), std('#174a52'));
    bed.rotation.x = -Math.PI / 2;
    bed.position.set(450, -70, 370);
    group.add(bed);
    const weeds = [];
    for (const [x, y] of [
      [300, 260],
      [600, 260],
      [300, 480],
      [600, 480],
    ]) {
      kit.pillar(x, y, 10, 44, '#8a9a9a', '#6a7a7a');
      for (let k = 0; k < 3; k++)
        weeds.push(
          kit.add(
            new THREE.BoxGeometry(2, 30 + k * 6, 2),
            std('#4a8a6a'),
            x - 8 + k * 8,
            16 + k * 3,
            y + 10,
            0,
            false
          )
        );
    }
    /* shafts of light from the surface: tall soft additive panels that slowly breathe */
    const rayT = paintTex(32, 128, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(255,255,255,.9)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    });
    const rays = [];
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(40 + hash(i, 1) * 50, 520),
        new THREE.MeshBasicMaterial({
          map: rayT,
          color: '#bff8f0',
          transparent: true,
          opacity: 0.12,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      m.position.set(200 + hash(i, 2) * 500, 220, 200 + hash(i, 3) * 340);
      m.rotation.set(0, hash(i, 4) * 2, 0.25);
      group.add(m);
      rays.push(m);
    }
    /* bubbles rising */
    const bub = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 8, 6),
      new THREE.MeshBasicMaterial({
        map: glowTex(),
        color: '#dffcff',
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
      40
    );
    group.add(bub);
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3();
    land.update = () => {
      rays.forEach((r, i) => (r.material.opacity = 0.08 + 0.06 * Math.sin(T * 0.7 + i * 1.3)));
      weeds.forEach((w, i) => (w.rotation.z = Math.sin(T * 1.2 + i) * 0.18));
      for (let i = 0; i < 40; i++) {
        const t = (T * 0.08 + hash(i, 9)) % 1,
          s = 1.5 + hash(i, 10) * 2.5;
        bub.setMatrixAt(
          i,
          m4.compose(
            v.set(150 + hash(i, 11) * 600 + Math.sin(T * 2 + i) * 4, -60 + t * 320, 180 + hash(i, 12) * 380),
            q,
            sc.set(s, s, s)
          )
        );
      }
      bub.instanceMatrix.needsUpdate = true;
    };
    land.env = {
      light: {
        sun: '#9ff0e8',
        sunI: 1.2,
        sky: '#3a9aa8',
        ground: '#0e3a4a',
        hemiI: 1.0,
        fog: '#0e4a5a',
        near: 350,
        far: 1500,
      },
    };
    return land;
  }
  return land;
}
