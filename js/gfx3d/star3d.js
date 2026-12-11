/* ---------- The Hollow Star in 3D: crystal isles in the shape of a five-pointed star, floating in a starry void.
   Their bridges are slabs of glowing glass; the dream bridges are ghosts that turn solid while you dream
   (RU.dream). Tall blue shards stand on the points, lanterns burn at Lantern's Rest, and the Heart glows in the
   vault at the centre. Crystal hangs under every isle. ---------- */
import * as THREE from './three.js';
import { paintGround, topDisc, underside, dome, wallTex, Kit, hash } from './terrain3d.js';

export function buildStar3d(M) {
  const group = new THREE.Group(),
    L = { lamps: [], glows: [], fires: [] },
    kit = new Kit(group, L);
  const { tex, out } = paintGround(M, buildStar);
  const topM = new THREE.MeshLambertMaterial({
    map: tex,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: tex,
    emissiveIntensity: 0.18,
  });
  const rock = wallTex('rock', '#3a3a7a', '#1a1840', '#5a5aa0');
  const hang = [];
  for (const e of M.isl.e) {
    group.add(topDisc(M, e, topM));
    group.add(underside(e, 90 + e[2] * 0.55, { top: '#5a5aa0', bottom: '#120e30', wall: rock, crag: 0.18 }));
    /* crystal hanging under the isle */
    for (let k = 0; k < 7; k++) {
      const a = hash(e[0], k) * Math.PI * 2,
        r = 0.35 + hash(k, e[1]) * 0.45;
      hang.push([
        e[0] + Math.cos(a) * e[2] * r,
        -40 - hash(k, 9) * 50,
        e[1] + Math.sin(a) * e[3] * r,
        6,
        30 + hash(k, 3) * 30,
        k % 2 ? '#8ab0f0' : '#c8a6ff',
      ]);
    }
  }
  kit.crystals(hang);
  /* the bridges: glass slabs that glow, with lights along the middle */
  const glass = new THREE.MeshLambertMaterial({
    color: '#a0aae6',
    emissive: new THREE.Color('#5a6ad0'),
    emissiveIntensity: 0.7,
    transparent: true,
    opacity: 0.88,
  });
  const dream = new THREE.MeshLambertMaterial({
    color: '#d8c0ff',
    emissive: new THREE.Color('#a070ff'),
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });
  const dots = [];
  for (const s of M.isl.b) {
    const dx = s[2] - s[0],
      dy = s[3] - s[1],
      l = Math.hypot(dx, dy),
      isDream = s[5] === 'dream';
    kit.add(
      new THREE.BoxGeometry(l + 10, 3, s[4] - 6),
      isDream ? dream : glass,
      (s[0] + s[2]) / 2,
      -1.6,
      (s[1] + s[3]) / 2,
      -Math.atan2(dy, dx),
      false
    );
    if (!isDream)
      for (let t = 0.05; t < 1; t += 18 / l)
        dots.push([s[0] + dx * t, 0.4, s[1] + dy * t, 2.2, 1.2, '#bfe6ff']);
  }
  kit.crystals(dots);
  /* the shards on the points: tall blue crystals that light the ground around them */
  M.shards.forEach(([x, y], i) => {
    kit.crystals([
      [x, 32, y, 11, 34, '#8ab0f0', i],
      [x + 9, 16, y + 4, 6, 18, '#c8dcff', i + 1],
      [x - 8, 12, y + 2, 5, 13, '#6a90e0', i + 2],
    ]);
    L.lamps.push({ x, h: 40, y: y + 14, col: '#a0c8ff', dist: 240, base: 1800, always: 1 });
    L.glows.push([x, 34, y, '160,200,255', 30, 0.4]);
  });
  /* the lanterns of Lantern's Rest */
  for (const [x, y] of out.lanterns) {
    kit.add(
      new THREE.CylinderGeometry(1.4, 1.8, 28, 6),
      new THREE.MeshLambertMaterial({ color: '#8a8ab0' }),
      x,
      14,
      y
    );
    kit.crystals([[x, 31, y, 4, 4, '#ffe8b0']]);
    L.lamps.push({ x, h: 34, y: y + 10, col: '#ffdc96', dist: 220, base: 1600, always: 1 });
    L.glows.push([x, 31, y, '255,220,150', 20, 0.55]);
  }
  /* the Heart in the vault */
  const v = M.isl.e[10];
  L.lamps.push({ x: v[0], h: 30, y: v[1], col: '#ffd890', dist: 380, base: 2400, always: 1 });
  L.glows.push([v[0], 10, v[1], '255,220,150', 80, 0.3]);
  const sky = dome({ top: '#05040f', mid: '#160e38', low: '#2a1e58', stars: 1400 });
  group.add(sky);
  return {
    group,
    update() {
      const on = !!RU.dream;
      dream.opacity += ((on ? 0.85 : 0.16) - dream.opacity) * 0.08;
      dream.emissiveIntensity = on ? 1.1 : 0.5 + 0.2 * Math.sin(T * 3);
    },
    ...L,
    dome: sky,
    props: [],
    smoke: [],
    env: {
      light: {
        sun: '#b8c0ff',
        sunI: 1.5,
        sky: '#6a5ab0',
        ground: '#2a2060',
        hemiI: 1.0,
        fog: '#0c0a24',
        near: 1500,
        far: 4500,
      },
    },
    hide: new Set(),
  };
}
