/* ---------- Characters as standing cards, in the "HD-2D" style: each nearby villager, creature, node and the hero
   is painted with its own 2D sprite into a cell of one big atlas, and a card in the 3D world shows that cell.

   How a cell is made (draw): the sprite is painted at high resolution (CELL px) into a scratch canvas, copied
   into the atlas, and only that cell is sent to the graphics card. Glows it asks for are recorded, not painted:
   fx3d.js draws them as soft halos (painted into the cell, a big glow would end in a hard edge).
   The card's shader adds the HD-2D finish from the sprite's own shape, by looking at neighbouring pixels: a dark
   outline round the silhouette, and a rim of light along its top-left edges (the side the sun lights), tinted by
   the view each frame (warm by day, cool at night and underground). Doing that on the graphics card instead of
   the canvas makes a redraw about ten times cheaper.

   Redraws are scheduled: a moving, fighting or turning character near the hero is redrawn about 20 times a second,
   an idle or distant one about 6 times, and no more than BUDGET cells are painted in one frame. Between redraws the cards still move,
   breathe, turn and lunge every frame. Each character gets a soft round shadow on the ground (cards cast no sun
   shadow, which lets the view redraw the sun's shadows only when it moves). ---------- */
import * as THREE from './three.js';

const CELL = 192,
  COLS = 16,
  ROWS = 8,
  FOOT = 176, // where the feet sit in a cell, in pixels from its top
  FAST = 1 / 20,
  SLOW = 1 / 6,
  BUDGET = 8;

const canvas = (w, h = w) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

export class Actors {
  constructor(scene, renderer) {
    this.scene = scene;
    this.r = renderer;
    /* the atlas texture; the canvas only gives it its size (cells are sent to the graphics card one by one) */
    this.canvas = canvas(CELL * COLS, CELL * ROWS);
    /* willReadFrequently keeps these canvases in ordinary memory: handing one to the graphics card is then a plain
       copy, not a slow round trip from a canvas that lives on the graphics card itself */
    this.c = this.canvas.getContext('2d', { willReadFrequently: true });
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.generateMipmaps = false;
    this.tex.minFilter = THREE.LinearFilter;
    /* the scratch canvas a sprite is painted into */
    this.a = canvas(CELL);
    this.ac = this.a.getContext('2d', { willReadFrequently: true });
    this.mat = new THREE.MeshLambertMaterial({
      map: this.tex,
      alphaTest: 0.5, // hard edges: sprite glows are not in the cells (they are drawn as halos)
      side: THREE.DoubleSide,
      emissiveMap: this.tex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.5,
    });
    /* outline and rim, from the alpha of neighbouring texels */
    this.U = {
      uAtlas: { value: new THREE.Vector2(CELL * COLS, CELL * ROWS) },
      uLine: { value: new THREE.Color('#140e1a') },
      uRim: { value: new THREE.Color('#ffecc8') },
      uRimA: { value: 0.4 },
    };
    this.mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.U);
      sh.fragmentShader =
        'uniform vec2 uAtlas; uniform vec3 uLine, uRim; uniform float uRimA;\n' +
        sh.fragmentShader.replace(
          '#include <map_fragment>',
          `vec4 tc = texture2D(map, vMapUv);
          vec2 px = 2.6 / uAtlas;
          float na = max(max(texture2D(map, vMapUv + vec2(px.x, 0.0)).a, texture2D(map, vMapUv - vec2(px.x, 0.0)).a),
                         max(texture2D(map, vMapUv + vec2(0.0, px.y)).a, texture2D(map, vMapUv - vec2(0.0, px.y)).a));
          na = max(na, max(max(texture2D(map, vMapUv + px * 0.7).a, texture2D(map, vMapUv - px * 0.7).a),
                           max(texture2D(map, vMapUv + vec2(px.x, -px.y) * 0.7).a, texture2D(map, vMapUv + vec2(-px.x, px.y) * 0.7).a)));
          if (tc.a < 0.5) {
            if (na >= 0.5) tc = vec4(uLine, 0.9);
          } else if (texture2D(map, vMapUv + vec2(-px.x, px.y)).a < 0.5) {
            tc.rgb = mix(tc.rgb, uRim, uRimA);
          }
          diffuseColor *= tc;`
        );
    };
    this.depth = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.tex,
      alphaTest: 0.5,
    });
    /* the 2D glow() stamps a cached glow image (GLOWC); while a sprite is painted, those stamps are recorded instead */
    this.rec = null;
    const di = this.ac.drawImage.bind(this.ac);
    this.ac.drawImage = (img, ...a) => {
      if (this.rec && a.length === 4) {
        let rgb = img.__rgb;
        if (rgb === undefined)
          for (const [key, v] of GLOWC)
            if (v === img) {
              rgb = img.__rgb = key;
              break;
            }
        if (rgb) {
          const [x, y, w] = a,
            m = this.ac.getTransform(),
            cx = x + w / 2,
            cy = y + w / 2;
          this.rec.push([
            m.a * cx + m.c * cy + m.e,
            m.b * cx + m.d * cy + m.f,
            (w / 2) * Math.hypot(m.a, m.b),
            rgb,
            this.ac.globalAlpha,
          ]);
          return;
        }
      }
      return di(img, ...a);
    };
    /* soft round shadows on the ground, one draw for all of them */
    const shT = canvas(64),
      sg = shT.getContext('2d'),
      grad = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(0,0,0,.62)');
    grad.addColorStop(0.55, 'rgba(0,0,0,.4)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 64, 64);
    const sgeo = new THREE.PlaneGeometry(1, 1);
    sgeo.rotateX(-Math.PI / 2);
    this.blobs = new THREE.InstancedMesh(
      sgeo,
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shT),
        transparent: true,
        depthWrite: false,
        color: '#000000',
        opacity: 0.8,
      }),
      COLS * ROWS
    );
    this.blobs.frustumCulled = false;
    this.blobs.renderOrder = 1;
    scene.add(this.blobs);
    this.m4 = new THREE.Matrix4();
    this.cards = []; // one per cell
    this.cellOf = new Map(); // entity -> cell index
    this.shown = [];
  }
  card(i) {
    if (this.cards[i]) return this.cards[i];
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0, 0.5, 0); // pivot at the feet
    /* normals lean up toward the sky, so cards take light like the ground around them */
    const nr = g.attributes.normal;
    for (let k = 0; k < nr.count; k++) nr.setXYZ(k, 0, 0.75, 0.66);
    const col = i % COLS,
      row = (i / COLS) | 0,
      u0 = col / COLS,
      u1 = (col + 1) / COLS,
      v1 = 1 - row / ROWS,
      v0 = 1 - (row + 1) / ROWS;
    const uv = g.attributes.uv;
    uv.setXY(0, u0, v1);
    uv.setXY(1, u1, v1);
    uv.setXY(2, u0, v0);
    uv.setXY(3, u1, v0);
    const m = new THREE.Mesh(g, this.mat);
    m.customDepthMaterial = this.depth;
    m.castShadow = false; // the soft ground shadow stands in, so the sun's shadows never need redrawing for them
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.visible = false;
    this.scene.add(m);
    return (this.cards[i] = { mesh: m, e: null, A: 1, col, row, next: 0 });
  }
  /* which things get a card: the same as the 2D view, inside the area the camera sees
     (it looks north, so it sees much further north than south) */
  list(cx, cy, extra, hide) {
    const near = e => Math.abs(e.x - cx) < 780 && e.y > cy - 950 && e.y < cy + 430;
    const L = extra.filter(near);
    for (const n of npcs)
      if (n.k !== 'portal' && n.k !== 'well' && !hide.has(n.k) && visNpc(n) && near(n)) L.push(n);
    for (const n of nodes) if (n.k !== 'fish' && !n.dead && near(n)) L.push(n);
    for (const m of mobs) if (!(m.sub > 0) && near(m)) L.push(m);
    for (const t of totems) if (near(t)) L.push(t);
    if (pl) L.push(pl);
    if (sheep) L.push(sheep);
    if (L.length > COLS * ROWS) {
      L.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
      L.length = COLS * ROWS;
    }
    return L;
  }
  /* paint one character into its cell (steps 1 to 3 above) */
  draw(e, cd) {
    const k = e === pl ? pl.cls : e.spr || e.k,
      s = e.s || 1,
      h = (e === pl ? 46 : hd(e) * s * ((e.pal && e.pal.sc) || 1)) + 30,
      A = Math.max(0.55, Math.min(3.2, (FOOT - 12) / h));
    /* the sprite, its glows recorded */
    const G = (this.rec = []);
    try {
      this.paint(e, this.ac, k, s, A);
    } finally {
      this.rec = null;
    }
    cd.glows = G.map(([px, py, r, rgb, a]) => [(px - CELL / 2) / A, (FOOT - py) / A, r / A, rgb, a]);
    cd.A = A;
    /* up to the graphics card, straight from the scratch canvas */
    this.upload(cd);
  }
  paint(e, c, k, s, A) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, CELL, CELL);
    c.translate(CELL / 2, FOOT);
    c.scale(A, A);
    if (e.dead) {
      c.globalAlpha = e === pl ? 0.7 : Math.min(0.6, (e.respawn || 1) / 4);
      c.translate(0, -4);
      c.rotate((e.f || 1) * 1.45);
      sprite(c, k, 0, 0, e.f || 1, 0, s * 0.95, T, e);
    } else {
      if (e.rise > 0) c.globalAlpha = 1 - e.rise;
      if (hidMob(e)) c.globalAlpha = 0.14;
      if (e === pl && pl.ambush > 0) c.globalAlpha = 0.55;
      const hq = hitSq(e);
      if (hq) c.scale(1 + 0.1 * hq, 1 - 0.12 * hq);
      const paint = () =>
        e === pl
          ? drawHero(c, k, 0, 0, e.f || 1, e.ph || 0) // lift raises the card itself (update)
          : sprite(c, k, 0, e.dance > T ? -Math.abs(Math.sin(T * 12)) * 7 : 0, e.f || 1, e.ph || 0, s, T, e);
      paint();
      if (hq > 0.35) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha *= (hq - 0.35) * (e === pl ? 0.6 : 1.1);
        paint();
      }
    }
    c.restore();
  }
  /* send one finished cell to the graphics card (the atlas texture is flipped, so rows count from the bottom) */
  upload(cd) {
    const p = this.r.properties.get(this.tex);
    if (!p.__webglTexture || this.tex.version !== p.__version) {
      this.tex.needsUpdate = true; // not on the graphics card yet: the (empty) atlas goes up once,
      cd.next = 0; // and this cell is painted again next frame
      return;
    }
    const gl = this.r.getContext();
    this.r.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      cd.col * CELL,
      (ROWS - 1 - cd.row) * CELL,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      this.a
    );
  }
  update(cx, cy, tilt, extra = [], hide = new Set()) {
    const L = (this.shown = this.list(cx, cy, extra, hide)),
      keep = new Set(L),
      now = performance.now() / 1000;
    /* free the cells of things that left the view */
    for (const [e, i] of this.cellOf)
      if (!keep.has(e)) {
        this.cellOf.delete(e);
        const cd = this.cards[i];
        cd.e = null;
        cd.mesh.visible = false;
      }
    const used = new Set(this.cellOf.values());
    let free = 0,
      budget = BUDGET,
      nb = 0;
    /* nearest first, so if the budget runs out it is the far ones that wait */
    L.sort((a, b) => Math.abs(a.x - cx) + Math.abs(a.y - cy) - Math.abs(b.x - cx) - Math.abs(b.y - cy));
    for (const e of L) {
      let i = this.cellOf.get(e),
        fresh = false;
      if (i === undefined) {
        while (used.has(free)) free++;
        i = free;
        used.add(i);
        this.cellOf.set(e, i);
        fresh = true;
      }
      const cd = this.card(i);
      if (cd.e !== e) {
        cd.e = e;
        fresh = true;
        cd.turnT = -9;
      }
      const f = e.f || 1,
        moving = cd.lx !== e.x || cd.ly !== e.y || hitSq(e) > 0 || e.dead || e.rise > 0 || e === pl;
      if (cd.f !== undefined && cd.f !== f) {
        cd.turnT = now; // a quick flip when it turns round
        cd.next = 0;
      }
      cd.f = f;
      cd.lx = e.x;
      cd.ly = e.y;
      if (fresh || (now >= cd.next && budget > 0)) {
        this.draw(e, cd);
        budget--;
        cd.next =
          now +
          (moving && Math.abs(e.x - cx) + Math.abs(e.y - cy) < 600 ? FAST : SLOW) *
            (0.9 + 0.2 * Math.random());
      }
      /* the card: sized to its cell, standing on its feet, leaning back a little; flips when turning, breathes when idle */
      const m = cd.mesh,
        size = CELL / cd.A,
        turn = Math.min(1, (now - cd.turnT) / 0.14),
        breathe = moving ? 0 : 0.012 * Math.sin(now * 2.4 + i * 1.7),
        lunge = e.lunge ? f * e.lunge * 30 : 0,
        lift = e === pl ? pl.lift || 0 : 0;
      m.visible = true;
      m.scale.set(size * (0.12 + 0.88 * turn), size * (1 + breathe), 1);
      m.position.set(e.x + lunge, -(CELL - FOOT) / cd.A + lift, e.y);
      m.rotation.x = -tilt;
      /* the ground shadow: as wide as the body, smaller and fainter the higher it is lifted */
      if (
        !e.dead &&
        !['way', 'herb', 'ore', 'page', 'shrine', 'beacon'].includes(e === pl ? '' : e.spr || e.k)
      ) {
        const r = ((e.sz || 12) * (e.s || 1) * 1.15 + 4) / (1 + lift / 50);
        this.m4.makeScale(r * 2, 1, r * 1.3);
        this.m4.setPosition(e.x + lunge, 0.45, e.y + 1);
        this.blobs.setMatrixAt(nb++, this.m4);
      }
    }
    this.blobs.count = nb;
    this.blobs.instanceMatrix.needsUpdate = true;
  }
  /* is there a drawn pixel (not empty space) where a ray met this card? Clicks are rare, so the character is
     painted again into the scratch canvas and that one pixel read back, rather than keeping a copy of every cell. */
  solidAt(cd, uv) {
    const e = cd.e,
      px = Math.floor((uv.x * COLS - cd.col) * CELL),
      py = Math.floor(((1 - uv.y) * ROWS - cd.row) * CELL);
    try {
      this.rec = [];
      this.paint(e, this.ac, e === pl ? pl.cls : e.spr || e.k, e.s || 1, cd.A);
      return this.ac.getImageData(px, py, 1, 1).data[3] > 60;
    } catch (_) {
      return true;
    } finally {
      this.rec = null;
    }
  }
}
