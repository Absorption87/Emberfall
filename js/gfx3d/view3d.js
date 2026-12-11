/* ---------- The 3D view: every land in an "HD-2D" style.
   It reads the same game state the 2D view reads and changes nothing in the game. The main loop asks
   R3.frame() first; it returns false in lands it can't draw yet, and the 2D view draws those.
   Pointer input asks R3.toWorld() to turn a click into a world position. Names, health bars and
   floating numbers are drawn by the 2D view's own drawWorldText on the 2D canvas, laid over the 3D one.

   Each land module returns { group, update, lamps, glows, props, smoke, hide, env }:
   lamps are data ({x, h, y, col, dist, base, always, k}), and this view lights the nearest few of them
   from a small pool of real lights; env.dark marks an underground land, lit by lamps and the hero alone. ---------- */
import * as THREE from './three.js';
import { buildHearthmoor } from './hearthmoor3d.js';
import { buildDeep3d } from './deep3d.js';
import { buildSea3d } from './sea3d.js';
import { buildCrypt3d, buildDescent3d, buildSanc3d } from './dungeons3d.js';
import { buildSky3d } from './sky3d.js';
import { buildCinder3d } from './cinder3d.js';
import { buildStar3d } from './star3d.js';
import { buildSecret3d } from './secrets3d.js';
import { setWater } from './water3d.js';
import { Actors } from './actors3d.js';
import { Fx3D } from './fx3d.js';
import { Post } from './post3d.js';
import { CUT } from './util3d.js';

const LANDS = {
  over: buildHearthmoor,
  deep: buildDeep3d,
  sea: buildSea3d,
  sky: buildSky3d,
  cinder: buildCinder3d,
  star: buildStar3d,
  crypt: buildCrypt3d,
  descent: buildDescent3d,
  sanc: buildSanc3d,
};
for (const id of [
  'grotto',
  'mesa',
  'seacave',
  'stack',
  'pond',
  'drowned',
  'ashvault',
  'forge',
  'roof',
  'cloudrift',
])
  LANDS[id] = buildSecret3d;
const ANGLE = { low: 0.46, mid: 0.62, high: 0.86 }; // how far the camera looks down, in radians
const BLUR = { off: 0, soft: 3.5, strong: 7 }; // the tilt-shift blur's reach, in pixels
const DIST = 980; // camera distance at normal zoom, in world units
const EDGE = 70; // how far past a land's left or right edge the view may reach, in world units
const POOL = 5; // real lights made for the lamps; the quality level decides how many are switched on
/* quality levels (Settings > 3D quality): shadow map size (0: no shadows), edge smoothing samples, lamp lights,
   most pixels per screen point, and whether the miniature blur is allowed */
const QUALITY = {
  high: { shadow: 1536, msaa: 2, lights: 5, px: 1.5, blur: true },
  balanced: { shadow: 1024, msaa: 0, lights: 4, px: 1.25, blur: true },
  fast: { shadow: 0, msaa: 0, lights: 2, px: 1, blur: false },
};
const SNAP = 96; // the sun's shadows are redrawn only when the view's centre crosses a grid line this far apart
const DAY = {
  sun: new THREE.Color('#fff0d4'),
  sky: new THREE.Color('#d4e4ff'),
  fog: new THREE.Color('#8ea596'),
};
const NIGHT = {
  sun: new THREE.Color('#7f98ff'),
  sky: new THREE.Color('#33416e'),
  fog: new THREE.Color('#0d1424'),
};
const DUSK = new THREE.Color('#ffa868');
const HOLLOW = { sky: new THREE.Color('#6a5aa0'), moon: new THREE.Color('#a8a0ff') };
const DARK = {
  sun: new THREE.Color('#6a78a8'),
  sky: new THREE.Color('#5a6488'),
  ground: new THREE.Color('#1a1410'),
  fog: new THREE.Color('#060508'),
};
const GRASS = new THREE.Color('#4a5a3a');
const WHITE = new THREE.Color('#ffffff');

export function create() {
  return new View3D();
}

class View3D {
  constructor() {
    this.active = false;
    this.el = document.createElement('canvas');
    this.el.id = 'cv3d';
    cv.parentNode.insertBefore(this.el, cv); // under the 2D canvas, which keeps the labels and the pointer
    const r = (this.r = new THREE.WebGLRenderer({ canvas: this.el, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false; // drawn only when needed (see frame)
    r.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(DAY.fog.clone(), 1100, 3000);
    this.scene.background = this.scene.fog.color;
    this.camera = new THREE.PerspectiveCamera(30, 1, 20, 8000);
    this.hemi = new THREE.HemisphereLight(DAY.sky.clone(), GRASS.clone(), 1.1);
    this.sun = new THREE.DirectionalLight(DAY.sun.clone(), 2.6);
    const sh = this.sun.shadow;
    sh.mapSize.set(1536, 1536);
    Object.assign(sh.camera, { left: -760, right: 760, top: 760, bottom: -760, near: 10, far: 3200 });
    sh.bias = -0.0004;
    sh.normalBias = 0.8;
    this.sun.castShadow = true;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    /* the lamp pool, and the hero's own lantern */
    this.pool = [];
    for (let i = 0; i < POOL; i++) {
      const l = new THREE.PointLight('#ffffff', 0, 200, 2);
      this.pool.push(l);
      this.scene.add(l);
    }
    this.lantern = new THREE.PointLight('#ffd9a0', 0, 300, 1); // a gentler falloff than the lamps: it fills the view
    this.scene.add(this.lantern);
    this.actors = new Actors(this.scene, r);
    this.rimC = new THREE.Color();
    this.fx = new Fx3D(this.scene);
    this.post = new Post(r);
    this.lands = {};
    this.ray = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.size = '';
    this.v = new THREE.Vector3();
    this.hol = 0;
    this.tx = this.ty = 0;
    this.pxH = 1;
    /* screen position of ground point (x, y) raised by h, for drawWorldText and the 2D effects */
    this.scr = (x, y, h = 0) => {
      const v = this.v.set(x, h, y).project(this.camera);
      if (v.z > 1) return [-9999, -9999];
      return [((v.x + 1) / 2) * cw, ((1 - v.y) / 2) * ch];
    };
    /* zoom: the game's zoom times the 3D view's own, which the mouse wheel moves smoothly */
    let z = 1;
    try {
      z = +localStorage.getItem('efs-zoom3') || 1;
    } catch (_) {}
    this.zoom = this.zoomT = Math.max(0.55, Math.min(1.8, z));
    cv.addEventListener(
      'wheel',
      e => {
        if (!this.drawing) return;
        e.preventDefault();
        this.zoomT = Math.max(0.55, Math.min(1.8, this.zoomT * Math.exp(-e.deltaY * 0.0012)));
        try {
          localStorage.setItem('efs-zoom3', this.zoomT.toFixed(2));
        } catch (_) {}
      },
      { passive: false }
    );
    this.groundLayer();
  }
  start() {
    this.active = true;
  }
  stop() {
    this.active = false;
    this.drawing = false;
    this.el.style.display = 'none';
  }
  /* each land is built once per world seed (seeds move bridges and props); an older build is thrown away */
  land() {
    const id = MAP.id,
      key = `${id}|${(pl && pl.seed) | 0}${id === 'descent' ? '|' + JSON.stringify(MAP.isl).length : ''}`;
    if (!this.lands[key]) {
      for (const k in this.lands)
        if (k.split('|')[0] === id) {
          this.scene.remove(this.lands[k].group);
          delete this.lands[k];
        }
      this.lands[key] = LANDS[id](MAP);
      this.scene.add(this.lands[key].group);
    }
    for (const k in this.lands) this.lands[k].group.visible = k === key;
    this.curKey = key;
    return (this.cur = this.lands[key]);
  }
  /* is e within the part of the land the camera can see (plus a margin)? */
  near(e, pad = 0) {
    return Math.abs(e.x - this.tx) < 720 + pad && e.y > this.ty - 980 - pad && e.y < this.ty + 440 + pad;
  }
  frame() {
    if (!this.active || !MAP || !LANDS[MAP.id]) {
      this.el.style.display = 'none';
      this.drawing = false;
      return false;
    }
    this.drawing = true;
    this.el.style.display = '';
    this.el.classList.toggle('dead', cv.classList.contains('dead'));
    const L = this.land(),
      env = L.env || {};
    this.quality();
    this.adapt();
    const pr = dpr * this.scale,
      key = `${cw}x${ch}@${pr}`;
    if (key !== this.size) {
      this.size = key;
      this.r.setPixelRatio(pr);
      this.r.setSize(cw, ch, false);
      this.post.setSize(Math.round(cw * pr), Math.round(ch * pr));
      this.camera.aspect = cw / ch;
      this.camera.updateProjectionMatrix();
    }
    this.pxH = ch * pr;
    this.post.mat.uniforms.uBlur.value = this.Q.blur ? (BLUR[SET.v3blur] ?? BLUR.soft) : 0;
    /* the same follow camera as the 2D view, so the look-ahead and the minimap's view box stay right */
    const vw = cw / sc,
      vh = ch / sc;
    if (pl) camFollow(pl.x, pl.y - 20, vw, vh);
    else camFollow(900 + Math.sin(T * 0.07) * 620, 900 + Math.sin(T * 0.05) * 260, vw, vh);
    this.zoom += (this.zoomT - this.zoom) * 0.2;
    const pitch = ANGLE[SET.v3angle] || ANGLE.mid,
      D = DIST / (zoomF * SET.zoom * this.zoom);
    /* left and right: the lens sees less ground across at the hero's depth than the flat view does, so the flat
       camera's clamp (which stops the moment the land's edge meets the screen's) leaves the last few hundred units
       of every land off screen. Follow the hero further out instead, until a strip past the edge shows. */
    const hw = D * Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.aspect,
      fx = pl ? pl.x + camS.lx : cam.x + vw / 2,
      lo = WX0 + hw - EDGE,
      hi = WX0 + WW - hw + EDGE,
      want = lo > hi ? WX0 + WW / 2 : clamp(fx, lo, hi),
      now = performance.now(),
      dt = Math.min(0.05, Math.max(0, (now - (this.cxT || now)) / 1000));
    this.cxT = now;
    if (this.cxMap !== MAP.id || this.cx == null || !SET.motion || Math.abs(want - this.cx) > 400) this.cx = want;
    else this.cx += (want - this.cx) * (1 - Math.exp(-dt * 10));
    this.cxMap = MAP.id;
    const tx = (this.tx = this.cx),
      ty = (this.ty = cam.y + vh / 2 + 20);
    this.camera.position.set(tx, Math.sin(pitch) * D, ty + Math.cos(pitch) * D);
    this.camera.lookAt(tx, 0, ty);
    if (SET.motion && shake > 0) {
      this.camera.position.x += rnd(-1, 1) * shake * 14;
      this.camera.position.y += rnd(-1, 1) * shake * 14;
    }
    this.camera.updateMatrixWorld();
    /* the sun follows the view in steps: its shadows only need drawing again when it moves (or the land changes).
       Nothing that moves casts a sun shadow (characters have their own soft ground shadows), so this is exact. */
    const sx = Math.round(tx / SNAP) * SNAP,
      sy = Math.round(ty / SNAP) * SNAP,
      sk = `${sx},${sy},${this.curKey}`;
    if (sk !== this.shadowKey) {
      this.shadowKey = sk;
      this.sun.position.set(sx - 520, 820, sy + 420);
      this.sun.target.position.set(sx, 0, sy);
      this.sun.target.updateMatrixWorld();
      this.r.shadowMap.needsUpdate = true;
    }
    this.light(env, tx, ty);
    this.lamps(L);
    setWater(
      T,
      this.sun,
      this.hemi,
      this.v.copy(this.sun.position).sub(this.sun.target.position).normalize()
    );
    L.update(this.night, tx, ty, this.camera);
    if (L.dome) L.dome.position.copy(this.camera.position);
    /* see-through: whatever stands between the camera and the hero opens around them */
    CUT.r.value = pl && !pl.dead ? 62 / Math.max(0.8, this.zoom) : 0;
    if (pl) CUT.at.value.set(pl.x, 26, pl.y);
    /* the sprites' rim light takes the colour of this land's sun, a little whiter; fainter at night and underground */
    this.rimC.copy(this.sun.color).lerp(WHITE, 0.4);
    this.actors.U.uRim.value.copy(this.rimC);
    this.actors.U.uRimA.value = env.dark ? 0.22 : 0.45 * (1 - this.night) + 0.22 * this.night;
    this.actors.blobs.material.opacity = env.dark ? 0.6 : 0.8 - 0.3 * this.night;
    const t0 = performance.now();
    this.actors.update(tx, ty, pitch * 0.4, this.extras(L), L.hide);
    const t1 = performance.now();
    this.actors.mat.emissiveIntensity = env.dark ? 0.12 : 0.42 * (1 - this.night) + 0.2;
    this.fx.frame(this, L, this.camera);
    this.drawGroundLayer();
    const t2 = performance.now();
    this.post.render(this.scene, this.camera);
    const t3 = performance.now();
    /* the 2D canvas on top: clear it, then the flat effects, names and numbers, then weather */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    this.flat();
    drawWorldText(this.scr);
    if (typeof SG !== 'undefined' && SG.on && SG.fires && MAP === MAPS.over) {
      ctx.fillStyle = 'rgba(150,40,10,.14)';
      ctx.fillRect(0, 0, cw, ch);
    }
    if (MAP.id !== 'deep') drawRulesSky(ctx, 0, 0); // heat, dream and gust tints are screen-wide; the deep's darkness is the lantern
    drawWeather(ctx);
    overlayTick();
    /* for the frame-rate display: milliseconds spent on characters, effects, sending the scene, and the 2D overlay */
    this.stats = {
      chars: t1 - t0,
      fx: t2 - t1,
      draw: t3 - t2,
      over: performance.now() - t3,
      scale: dpr * this.scale,
      q: this.q,
    };
    return true;
  }
  /* characters that aren't in the game's entity lists: a land's still props, and stealth sentries */
  extras(L) {
    const out = L.props.slice();
    if (STL && STL.K.map === MAP.id) {
      const k = STL.K.map === 'deep' ? 'shardling' : 'harpy';
      for (const s of STL.s) {
        const a = s._3d || (s._3d = {});
        Object.assign(a, { x: s.x, y: s.y, k: (MT[k] && MT[k].spr) || k, f: s.dx >= 0 ? 1 : -1, ph: s.ph });
        out.push(a);
      }
    }
    return out;
  }
  /* the quality level from Settings: switch lamp lights, shadows and edge smoothing to match */
  quality() {
    const q = QUALITY[SET.v3q] ? SET.v3q : 'balanced';
    if (q === this.q) return;
    this.q = q;
    const Q = (this.Q = QUALITY[q]);
    this.pool.forEach((l, i) => (l.visible = i < Q.lights));
    const sh = Q.shadow > 0;
    if (sh !== this.r.shadowMap.enabled || (sh && this.sun.shadow.mapSize.x !== Q.shadow)) {
      this.r.shadowMap.enabled = sh;
      this.sun.castShadow = sh;
      if (sh) {
        this.sun.shadow.mapSize.set(Q.shadow, Q.shadow);
        if (this.sun.shadow.map) {
          this.sun.shadow.map.dispose();
          this.sun.shadow.map = null;
        }
      }
      this.scene.traverse(o => o.material && [].concat(o.material).forEach(m => (m.needsUpdate = true)));
    }
    this.post.setSamples(Q.msaa);
    this.shadowKey = '';
    this.scale = undefined; // start the render scale again from this level's best
    this.size = '';
  }
  /* render scale: at most Q.px pixels per screen point. It steps down when frames have been slow (under 50 a
     second) for two seconds running, and back up only after five smooth seconds, never straight back to a level
     it just left: each change rebuilds the off-screen buffers, which is itself a hitch, so it must not flip-flop. */
  adapt() {
    const now = performance.now(),
      top = Math.min(1, this.Q.px / dpr);
    if (this.scale === undefined) {
      this.scale = top;
      this.t0 = now;
      this.frames = 0;
      this.slow = this.fast = 0;
      this.ban = 0;
    }
    this.frames++;
    if (now - this.t0 < 1000) return;
    const ms = (now - this.t0) / this.frames;
    this.t0 = now;
    this.frames = 0;
    this.slow = ms > 20 ? this.slow + 1 : 0;
    this.fast = ms < 17.5 ? this.fast + 1 : 0;
    let s = this.scale;
    if (this.slow >= 2 && s > 0.5) {
      this.ban = now + 30000; // don't climb back to this level for half a minute
      this.banAt = s;
      s = Math.max(0.5, s - 0.15);
    } else if (this.fast >= 5 && s < top && !(now < this.ban && s + 0.1 >= this.banAt))
      s = Math.min(top, s + 0.1);
    if (s !== this.scale) {
      this.scale = Math.round(s * 100) / 100;
      this.slow = this.fast = 0;
    }
  }
  /* time of day: sun to moon, a warm sun at dusk and dawn, moonlight over the Hollow at night.
     Underground there is no sky: a faint cool fill, black fog, and lamps. */
  light(env, tx, ty) {
    const fog = this.scene.fog,
      P = env.light;
    /* underground, or a land with its own fixed light (no day and night): colours from env.light */
    if (env.dark || (P && !outdoors())) {
      const p = P || {};
      this.night = env.dark ? 1 : (p.night ?? 0);
      this.sun.color.set(p.sun || DARK.sun);
      this.sun.intensity = p.sunI ?? (env.dark ? 0.7 : 2.2);
      this.hemi.color.set(p.sky || DARK.sky);
      this.hemi.groundColor.set(p.ground || DARK.ground);
      this.hemi.intensity = p.hemiI ?? (env.dark ? 0.6 : 1);
      fog.color.set(p.fog || DARK.fog);
      fog.near = p.near ?? (env.dark ? 750 : 1100);
      fog.far = p.far ?? (env.dark ? 2300 : 3200);
      return;
    }
    fog.near = 1100;
    fog.far = 3000;
    this.hemi.groundColor.copy(env.ground || GRASS);
    const n = (this.night = nightF());
    const z = zoneAt(tx, ty).n,
      inH = z === 'Ashen Hollow' || z === "Grimmaw's Barrow" ? 1 : 0;
    this.hol += (inH - this.hol) * 0.03;
    const hn = this.hol * n;
    const p = (dayT % 600) / 600,
      w = Math.max(0, 1 - Math.abs(p - 0.5) / 0.07) + 0.8 * Math.max(0, 1 - Math.abs(p - 0.93) / 0.06);
    this.sun.color
      .copy(DAY.sun)
      .lerp(NIGHT.sun, n)
      .lerp(DUSK, Math.min(1, w) * 0.6)
      .lerp(HOLLOW.moon, hn * 0.6);
    this.sun.intensity = 2.6 * (1 - n) + 0.8 * n + 0.6 * hn;
    this.hemi.color
      .copy(DAY.sky)
      .lerp(NIGHT.sky, n)
      .lerp(HOLLOW.sky, hn * 0.7);
    this.hemi.intensity = 1.1 * (1 - n) + 0.6 * n + 0.5 * hn;
    fog.color.copy(env.fogDay || DAY.fog).lerp(env.fogNight || NIGHT.fog, n);
  }
  /* give the pool's lights to the lit lamps nearest the view's centre; the hero carries a lantern at night,
     and underground the lantern's reach is the game's Light meter */
  lamps(L) {
    const n = this.night,
      tx = this.tx,
      ty = this.ty - 200,
      list = L.lamps.slice();
    if (typeof SG !== 'undefined' && SG.on && SG.fires && MAP === MAPS.over)
      for (const f of SG.fires)
        if (f.on) list.push({ x: f.x, h: 40, y: f.y, col: '#ff7a30', dist: 320, base: 3200, always: 1 });
    const lit = [];
    for (const l of list) {
      const k = typeof l.k === 'function' ? l.k() : (l.k ?? 1),
        on = l.base * Math.max(l.always || 0, n) * k;
      if (on > 0) lit.push({ l, on, d: Math.hypot(l.x - tx, l.y - ty) });
    }
    lit.sort((a, b) => a.d - b.d);
    this.pool.forEach((p, i) => {
      const o = lit[i];
      p.intensity = o && o.d < 1100 ? o.on : 0;
      if (o) {
        p.position.set(o.l.x, o.l.h, o.l.y);
        p.color.set(o.l.col);
        p.distance = o.l.dist;
      }
    });
    const lt = this.lantern;
    if (!pl || pl.dead) {
      lt.intensity = 0;
      return;
    }
    lt.position.set(pl.x, 46, pl.y + 14);
    if (L.env && L.env.dark) {
      const f = MAP.id === 'deep' && pl.light != null ? pl.light / 100 : 1,
        flick = f < 0.25 ? 1 + Math.sin(T * 23) * Math.sin(T * 7.3) * 0.25 : 1;
      lt.distance = (170 + f * 520) * flick;
      lt.intensity = (60 + 300 * f) * flick;
    } else {
      lt.distance = 320;
      lt.intensity = 110 * n;
    }
  }
  /* The ground layer: the game's own 2D drawings of quest and boss markings on the ground (defend zones,
     run rings, stealth cones, boss pillars), drawn into a texture that lies on the 3D ground.
     They are drawn on the 2D canvas first (it is cleared for the frame straight after), then copied. */
  groundLayer() {
    this.gl = document.createElement('canvas');
    this.gl.width = 900;
    this.gl.height = 800;
    this.glT = new THREE.CanvasTexture(this.gl);
    this.glT.colorSpace = THREE.SRGBColorSpace;
    this.glM = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 1600),
      new THREE.MeshBasicMaterial({
        map: this.glT,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    this.glM.rotation.x = -Math.PI / 2;
    this.glM.renderOrder = 1;
    this.glM.visible = false;
    this.scene.add(this.glM);
  }
  drawGroundLayer() {
    const any =
      (DEF && MAP.id === DEF.K.map) ||
      (RUN && MAP.id === RUN.K.map) ||
      STL ||
      (ESC && ESC.go) ||
      Object.keys(PZS).length ||
      mobs.some(m => m.mech && !m.dead);
    this.glM.visible = !!any;
    if (!any) return;
    const W = Math.min(900, cv.width),
      H = Math.min(800, cv.height),
      k = Math.min(W / 1800, H / 1600),
      x0 = this.tx - 900,
      y0 = this.ty - 1080;
    ctx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    ctx.clearRect(x0, y0, 1800, 1600);
    drawMechGround();
    drawQkGround();
    drawMechTop();
    drawQkTop(true);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = this.gl.getContext('2d');
    g.clearRect(0, 0, 900, 800);
    g.drawImage(cv, 0, 0, 1800 * k, 1600 * k, 0, 0, 900, 800);
    this.glT.needsUpdate = true;
    this.glM.position.set(x0 + 900, 0.7, y0 + 800);
  }
  /* world units to pixels at a point, for sizing the flat effects */
  px(x, y, h = 0) {
    const a = this.scr(x, y, h),
      b = this.scr(x + 20, y, h);
    return Math.abs(b[0] - a[0]) / 20;
  }
  /* the effects that read better flat, drawn on the 2D canvas at their 3D positions */
  flat() {
    const s = this.scr;
    for (const f of fx) {
      const p = f.t / f.dur;
      if (f.k === 'bolt') {
        const [a1, b1] = s(f.x1, f.y1, 24),
          [a2, b2] = s(f.x2, f.y2, 24);
        zig(ctx, a1, b1, a2, b2, f.col, 2.5, 7);
        zig(ctx, a1, b1, a2, b2, 'rgba(255,255,255,.7)', 1, 5);
      } else if (f.k === 'rain') {
        const k = this.px(f.x, f.y);
        for (let i = 0; i < 14; i++) {
          const a = i * 2.4,
            r = ((i % 5) / 5) * f.r,
            [x, y] = s(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, (1 - p) * 70);
          line(ctx, x, y - 16 * k, x, y, '#f3e6c8', 2);
        }
      }
    }
    /* gulls (a curio's flock): small wings rising away */
    for (const f of fx) {
      if (f.k !== 'gull' || f.t < 0) continue;
      const p = f.t / f.dur,
        [gx, gy] = s(f.x + f.sx * 160 * (1 - p), f.y, 26 + 150 * (1 - p) * (1 - p)),
        w = Math.sin(T * 18) * 5;
      ctx.strokeStyle = '#f4f0e6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(gx - 10, gy - w);
      ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 10, gy - w);
      ctx.stroke();
      circ(ctx, gx, gy, 1.8, '#f4a040');
    }
    /* gulls circling a land's sea stack */
    for (const [gx0, gy0, r, h] of (this.cur && this.cur.gulls) || [])
      for (let i = 0; i < 4; i++) {
        const a = T * (0.35 + i * 0.07) + i * 1.7,
          [gx, gy] = s(gx0 + Math.cos(a) * r, gy0 + Math.sin(a) * r * 0.7, h + i * 18),
          w = Math.sin(T * 9 + i) * 4;
        ctx.strokeStyle = '#f4f0e6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx - 9, gy - w);
        ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
        ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 9, gy - w);
        ctx.stroke();
      }
    /* the escort's health bar over their head, and the dashed way to their next stop */
    if (ESC && ESC.go) {
      const n = ESC.n,
        [x, y] = s(n.x, n.y, hd(n) + 22);
      rrect(ctx, x - 20, y, 40, 5, 2, 'rgba(0,0,0,.6)');
      rrect(ctx, x - 19, y + 1, (38 * Math.max(0, ESC.hp)) / 100, 3, 1, '#7dff8a');
      const w = ESC.K.path[ESC.i];
      if (w) {
        const [a, b] = s(n.x, n.y),
          [c, d] = s(w[0], w[1]);
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.setLineDash([4, 6]);
        line(ctx, a, b, c, d, '#8dff8a', 2);
        ctx.restore();
      }
    }
    /* the number of the next ring in a race */
    if (RUN && MAP.id === RUN.K.map) {
      const w = RUN.K.rings[RUN.i];
      if (w) {
        const [x, y] = s(w[0], w[1], 24);
        ctx.font = '800 16px Cinzel,serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#000';
        ctx.fillStyle = '#9fe8ff';
        ctx.strokeText(String(RUN.i + 1), x, y);
        ctx.fillText(String(RUN.i + 1), x, y);
      }
    }
    for (const e of this.actors.shown) {
      if (!(e.stun > 0) || e.dead) continue;
      const sz = e.s || 1;
      for (let i = 0; i < 3; i++) {
        const a = T * 5 + i * 2.09,
          [x, y] = s(e.x + Math.cos(a) * 10 * sz, e.y + Math.sin(a) * 3, (hd(e) + 4) * sz);
        circ(ctx, x, y, 2.2, '#ffe27a');
      }
    }
    if (!pl || pl.dead) return;
    /* the glider over a gliding hero */
    if (pl.glide) {
      const k = this.px(pl.x, pl.y, pl.lift + 58),
        [x, y] = s(pl.x, pl.y, (pl.lift || 0) + 58);
      poly(ctx, [x - 34 * k, y + 8 * k, x, y - 6 * k, x + 34 * k, y + 8 * k, x, y + 2 * k], '#e8d8b0');
      line(ctx, x - 34 * k, y + 8 * k, x + 34 * k, y + 8 * k, '#8a6a3a', 2);
      line(ctx, x, y + 2 * k, x, y + 30 * k, '#6a5030', 1.5);
    }
    const k = this.px(pl.x, pl.y, 22),
      [hx, hy] = s(pl.x, pl.y, 22);
    if (pl.shield) {
      ctx.fillStyle = 'rgba(255,225,140,.18)';
      ctx.strokeStyle = 'rgba(255,235,170,.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(hx, hy, 22 * k, 30 * k, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    if (pl.dr > 0) {
      ctx.strokeStyle = 'rgba(170,210,255,.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(hx, hy, 20 * k, 28 * k, 0, 0, 7);
      ctx.stroke();
    }
    if (pl.guard > 0) {
      const [gx, gy] = s(pl.x, pl.y, 50);
      glow(ctx, gx, gy, 14 * k, '255,240,180', 0.6);
    }
    if (pl.cls === 'rogue' && pl.cp) {
      const [cx, cy] = s(pl.x, pl.y, 56);
      for (let i = 0; i < 5; i++)
        circ(ctx, cx + (-16 + i * 8) * k, cy, 3, i < pl.cp ? '#ffcf5a' : 'rgba(0,0,0,.45)');
    }
  }
  /* a click on a character's card picks that character; anywhere else is a place on the ground */
  toWorld(ev) {
    const r = this.el.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((ev.clientX - r.left) / r.width) * 2 - 1,
      -((ev.clientY - r.top) / r.height) * 2 + 1
    );
    this.ray.setFromCamera(ndc, this.camera);
    const cards = this.actors.cards.filter(c => c.mesh.visible && c.e && c.e !== pl);
    for (const hit of this.ray.intersectObjects(
      cards.map(c => c.mesh),
      false
    )) {
      const cd = cards.find(c => c.mesh === hit.object);
      if (cd && this.actors.solidAt(cd, hit.uv)) {
        const e = cd.e,
          s = (e.s || 1) * ((e.pal && e.pal.sc) || 1);
        return { x: e.x, y: e.y - hd(e) * s * 0.45 };
      }
    }
    /* buildings the land builds itself in place of a character's card (the windmill, the lighthouse) */
    const L = this.cur;
    if (L && L.picks && L.picks.length) {
      const hit = this.ray.intersectObjects(
        L.picks.map(p => p[0]),
        true
      )[0];
      if (hit) {
        const pk = L.picks.find(p => p[0] === hit.object || p[0].getObjectById(hit.object.id)),
          n = pk && npcs.find(o => o.id === pk[1]);
        if (n) return { x: n.x, y: n.y - hd(n) * 0.45 };
      }
    }
    const p = new THREE.Vector3();
    if (this.ray.ray.intersectPlane(this.groundPlane, p)) return { x: p.x, y: p.z };
    return { x: pl ? pl.x : 0, y: pl ? pl.y : 0 };
  }
}
