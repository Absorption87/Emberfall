/* ---------- Rendering a frame: camera, land, shadows, entities in depth order, lights, labels, overlays, the minimap. ---------- */
/* camera: damped follow with a little look-ahead in the direction of travel */
const camS = { lx: 0, ly: 0, t: 0, map: null, px: null, py: null };
function camFollow(fx, fy, vw, vh) {
  const now = performance.now(),
    dt = Math.min(0.05, Math.max(0, (now - (camS.t || now)) / 1000));
  camS.t = now;
  const same = camS.map === MAP.id;
  if (
    pl &&
    SET.motion &&
    same &&
    camS.px != null &&
    Math.hypot(pl.x - camS.px, pl.y - camS.py) < 60 &&
    dt > 0
  ) {
    const vx = (pl.x - camS.px) / dt,
      vy = (pl.y - camS.py) / dt,
      k = Math.min(1, dt * 2.2);
    camS.lx += (clamp(vx * 0.3, -80, 80) - camS.lx) * k;
    camS.ly += (clamp(vy * 0.22, -50, 50) - camS.ly) * k;
  } else if (!pl || !same) {
    camS.lx = camS.ly = 0;
  }
  if (pl) {
    camS.px = pl.x;
    camS.py = pl.y;
  }
  fx += camS.lx;
  fy += camS.ly;
  let tx = clamp(fx - vw / 2, WX0, WX0 + Math.max(0, WW - vw)),
    ty = clamp(fy - vh / 2, WY0, WY0 + Math.max(0, WH - vh));
  if (vw > WW) tx = WX0 - (vw - WW) / 2;
  if (vh > WH) ty = WY0 - (vh - WH) / 2;
  if (!pl || !same || !SET.motion || Math.hypot(tx - cam.x, ty - cam.y) > 400) {
    cam.x = tx;
    cam.y = ty;
  } else {
    const k = 1 - Math.exp(-dt * 10);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }
  camS.map = MAP.id;
}
/* screen overlays: vignette, low-health pulse, hurt flash, colour grade and dusk light are
   plain page layers above the canvas, so the browser blends them instead of the canvas
   repainting four full-screen gradients every frame. Values only touch the page when they change. */
const GRADE = {
  deep: ['30,90,120', 0.16],
  crypt: ['70,60,120', 0.14],
  sanc: ['90,70,150', 0.12],
  cinder: ['200,70,20', 0.16],
  star: ['110,70,200', 0.14],
  sea: ['20,120,140', 0.08],
  sky: ['255,225,170', 0.08],
  descent: ['60,70,110', 0.16],
  road: ['90,120,150', 0.1],
  capital: ['90,115,140', 0.07],
};
const OV = {};
const ovSet = (id, prop, v) => {
  const el = OV[id] || (OV[id] = document.getElementById(id));
  if (!el) return;
  const k = '_' + prop;
  if (el[k] !== v) {
    el[k] = v;
    if (prop === 'className') el.className = v;
    else el.style[prop] = v;
  }
};
function overlayTick() {
  ovSet(
    'ovig',
    'className',
    pl && !pl.dead && pl.hp < pl.maxhp * 0.3 ? 'low' : MAP.id === 'sky' ? 'sky' : ''
  );
  const g = GRADE[MAP.id] || (MAP.secret ? ['80,80,110', 0.12] : null);
  ovSet('ovg', 'background', g ? `rgba(${g[0]},${(g[1] * 2.2).toFixed(3)})` : 'transparent');
  ovSet('ovg', 'opacity', g ? '1' : '0');
  let w = 0;
  if (outdoors() && !MAP.dark) {
    const p = (dayT % 600) / 600;
    w = Math.max(0, 1 - Math.abs(p - 0.5) / 0.07) + 0.8 * Math.max(0, 1 - Math.abs(p - 0.93) / 0.06);
  }
  ovSet('odusk', 'opacity', (Math.round(w * 50) / 50).toFixed(2));
  let h = 0;
  if (pl && !pl.dead) {
    const d = T - (pl.hurtT ?? -9);
    if (d >= 0 && d < 0.45) h = (1 - d / 0.45) * (0.35 + 0.65 * (pl.hurtA || 0));
  }
  ovSet('ohurt', 'opacity', (Math.round(h * 40) / 40).toFixed(3));
}
/* In the mines the lamp's darkness and the land's vignette are drawn as one gradient (drawRulesSky). */
const deepShade = () => MAP.id === 'deep' && pl && pl.light != null && pl.light < 100;
/* lightAdd: an additive glow in screen space (lamps, light wells, fires at night).
   Uses the cached glow textures, so it is cheap enough to call for every visible light. */
function lightAdd(x, y, r, rgb, a) {
  if (!(r > 0) || !(a > 0) || x < -r || y < -r || x > cw + r || y > ch + r) return;
  const o = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, r, rgb, a);
  ctx.globalCompositeOperation = o;
}
/* soft contact shadows: one cached blob, offset toward a single light direction */
const SUN = { dx: 2.5, dy: 1.2 };
const SHC = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(0,0,0,.5)');
  r.addColorStop(0.55, 'rgba(0,0,0,.34)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return c;
})();
function softShadow(c, x, y, rx, ry, lift) {
  const k = 1 / (1 + (lift || 0) / 40),
    a = c.globalAlpha;
  rx *= 1.3 * k;
  ry *= 1.3 * k;
  c.globalAlpha = a * k * (1 - 0.45 * nightF()) * (MAP.dark ? 0.8 : 1);
  c.drawImage(SHC, x - rx + SUN.dx * (1 + (lift || 0) / 20), y - ry + SUN.dy, rx * 2, ry * 2);
  c.globalAlpha = a;
}
/* hit reactions: brief squash, flash and a nudge away from the hero */
function hitSq(e) {
  if (e.hitT == null) return 0;
  const h = T - e.hitT;
  return h >= 0 && h < 0.16 ? 1 - h / 0.16 : 0;
}
function drawPortal(n) {
  const lock = ((n.need && !fl()[n.need]) || !landBuilt(n.to)),
    rgb = lock ? '140,140,150' : n.rgb;
  glow(ctx, n.x, n.y - 8, 50, rgb, lock ? 0.25 : 0.5);
  ctx.save();
  ctx.translate(n.x, n.y - 4);
  ctx.scale(1, 0.45);
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(${rgb},${0.85 - i * 0.2})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 28 - i * 8, T * (2 + i) * (lock ? 0.2 : 1) + i, T * (2 + i) * (lock ? 0.2 : 1) + i + 4.2);
    ctx.stroke();
  }
  ctx.restore();
}
function drawFish(n) {
  if (n.dead) return;
  for (let i = 0; i < 3; i++) {
    const r = ((T * 14 + i * 9) % 27) + 4;
    ctx.strokeStyle = `rgba(255,255,255,${0.6 - r / 45})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(n.x, n.y, r, r * 0.45, 0, 0, 7);
    ctx.stroke();
  }
  ell(ctx, n.x + Math.sin(T * 1.5) * 6, n.y + Math.cos(T * 1.2) * 2, 7, 2.5, 'rgba(0,0,0,.25)');
}
const ENTS = []; /* reused each frame for depth sorting */
/* is an entity on screen (with a margin)? */
const inView = (e, m = 90) =>
  e.x > cam.x - m && e.x < cam.x + cw / sc + m && e.y > cam.y - m && e.y < cam.y + ch / sc + m * 2;
function render() {
  const vw = cw / sc,
    vh = ch / sc;
  let fxp, fyp;
  if (PHOTO) {
    fxp = PHOTO.x;
    fyp = PHOTO.y;
  } else if (pl) {
    fxp = pl.x;
    fyp = pl.y - 20 + (ch > cw ? (ch * 0.07) / sc : 0);
  } else {
    fxp = 900 + Math.sin(T * 0.07) * 620;
    fyp = 900 + Math.sin(T * 0.05) * 260;
  }
  camFollow(fxp, fyp, vw, vh);
  const sk = SET.motion ? shake : 0,
    sx = sk > 0 ? rnd(-1, 1) * sk * 14 : 0,
    sy = sk > 0 ? rnd(-1, 1) * sk * 14 : 0;
  /* The land image is opaque, so the screen only needs clearing when it doesn't cover the view (small lands, screen shake). */
  if (sk > 0 || cam.x < WX0 || cam.y < WY0 || cam.x + vw > WX0 + WW + 0.5 || cam.y + vh > WY0 + WH + 0.5) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = MAP.id === 'sky' ? '#a9cdee' : MAP.id === 'sea' ? '#0e3a5a' : '#0b0a0f';
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.setTransform(dpr * sc, 0, 0, dpr * sc, (-cam.x * sc + sx) * dpr, (-cam.y * sc + sy) * dpr);
  const x0 = Math.max(WX0, cam.x - 2),
    y0 = Math.max(WY0, cam.y - 2),
    sw = Math.min(vw + 4, WX0 + WW - x0),
    sh = Math.min(vh + 4, WY0 + WH - y0);
  if (sw > 0 && sh > 0) ctx.drawImage(wc, x0 - WX0, y0 - WY0, sw, sh, x0, y0, sw, sh);
  for (const n of npcs) if (n.k === 'portal' && inView(n)) drawPortal(n);
  for (const n of nodes) if (n.k === 'fish' && inView(n)) drawFish(n);
  drawRulesGround();
  if (pl && allDone() && !pl.fl.maren && MAP.id === 'over')
    glow(ctx, 400, 902, 30 + 4 * Math.sin(T * 2), '255,150,70', 0.35);
  for (const g of tgs) {
    const p = g.t / g.dur;
    if (SET.cb) {
      drawTgCB(g, p);
      continue;
    }
    ctx.fillStyle = 'rgba(220,50,30,.2)';
    ctx.beginPath();
    ctx.ellipse(g.x, g.y, g.r, g.r * 0.62, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,90,50,.35)';
    ctx.beginPath();
    ctx.ellipse(g.x, g.y, g.r * p, g.r * 0.62 * p, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,120,80,${0.6 + 0.4 * Math.sin(T * 20)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(g.x, g.y, g.r, g.r * 0.62, 0, 0, 7);
    ctx.stroke();
  }
  for (const m of mobs)
    if (m.sub > 0 && !m.dead) {
      for (let i = 0; i < 3; i++) {
        const r = ((T * 30 + i * 20) % 60) + 10;
        ctx.strokeStyle = `rgba(200,240,255,${0.6 - r / 120})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(m.dx || m.x, m.dy || m.y, r, r * 0.45, 0, 0, 7);
        ctx.stroke();
      }
    }
  if (pl && pl.moveTo) {
    ctx.strokeStyle = 'rgba(140,255,140,.7)';
    ctx.lineWidth = 2;
    const m = pl.moveTo;
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, 9, 4, 0, 0, 7);
    ctx.stroke();
    if (pl.path && pl.path.length > 1) {
      ctx.fillStyle = 'rgba(200,255,200,.35)';
      for (const p of pl.path.slice(0, -1)) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 2.5, 0, 7);
        ctx.fill();
      }
    }
  }
  const drawRing = (t, col, dash) => {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    if (dash) {
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -T * 20;
    }
    ctx.beginPath();
    ctx.ellipse(t.x, t.y + 1, (t.sz || 12) * (t.s > 1 ? 1.2 : 1) + 8, ((t.sz || 12) + 8) * 0.45, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
  };
  if (pl && pl.target && !(pl.target.sub > 0))
    drawRing(pl.target, pl.target.npc || pl.target.node ? '#f2e14e' : pl.target.dead ? '#888' : '#ff4a3a', 1);
  if (hover && hover !== (pl && pl.target) && hover.k !== 'well') drawRing(hover, 'rgba(255,255,255,.45)');
  for (const f of fx) {
    const p = f.t / f.dur;
    if (f.k === 'ring') {
      ctx.strokeStyle = f.col;
      ctx.globalAlpha = 1 - p;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.r * (0.3 + 0.7 * p), f.r * 0.6 * (0.3 + 0.7 * p), 0, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (f.k === 'rain') {
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4,
          r = ((i % 5) / 5) * f.r,
          x = f.x + Math.cos(a) * r,
          y = f.y + Math.sin(a) * r * 0.6,
          fall = (1 - p) * 70;
        line(ctx, x, y - fall - 16, x, y - fall, '#f3e6c8', 2);
      }
    } else if (f.k === 'beam') {
      const g = ctx.createLinearGradient(0, f.y - 160, 0, f.y);
      g.addColorStop(0, 'rgba(255,240,180,0)');
      g.addColorStop(1, `rgba(255,240,180,${0.75 * (1 - p)})`);
      ctx.fillStyle = g;
      ctx.fillRect(f.x - 14, f.y - 160, 28, 162);
    } else if (f.k === 'meteor') {
      const y = f.y - 260 * (1 - p),
        x = f.x + 140 * (1 - p);
      glow(ctx, x, y, 34, '255,140,60', 0.8);
      circ(ctx, x, y, 9, '#ffd890');
      line(ctx, x, y, x + 60, y - 90, 'rgba(255,170,90,.5)', 6);
    }
  }
  const ents = ENTS;
  ents.length = 0;
  for (const n of npcs) if (n.k !== 'portal' && n.k !== 'well' && inView(n) && visNpc(n)) ents.push(n);
  for (const n of nodes) if (n.k !== 'fish' && !n.dead && inView(n)) ents.push(n);
  for (const m of mobs) if (inView(m) && !(m.sub > 0) && !fogHide(m)) ents.push(m);
  for (const t of totems) ents.push(t);
  if (pl && !(PHOTO && !PHOTO.hero)) ents.push(pl);
  if (sheep) ents.push(sheep);
  if (hire && hire.map === MAP.id) ents.push(hire);
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) {
    const k = e === pl ? pl.cls : e.spr || e.k,
      s = e.s || 1;
    if (e.dead) {
      ctx.save();
      ctx.globalAlpha = e === pl ? 0.7 : Math.min(0.6, (e.respawn || 1) / 4);
      ctx.translate(e.x, e.y - 4);
      ctx.rotate((e.f || 1) * 1.45);
      sprite(ctx, k, 0, 0, e.f || 1, 0, s * 0.95, T, e);
      ctx.restore();
      continue;
    }
    if (e.root > 0) {
      ctx.fillStyle = 'rgba(190,240,255,.55)';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.sz + 8, (e.sz + 8) * 0.45, 0, 0, 7);
      ctx.fill();
    }
    if (!['way', 'herb', 'ore', 'page', 'shrine', 'beacon'].includes(k))
      softShadow(
        ctx,
        e.x,
        e.y,
        (e.sz || 12) * s * 0.95,
        (e.sz || 12) * s * 0.38,
        e === pl ? pl.lift || 0 : 0
      );
    ctx.save();
    if (e.rise > 0) ctx.globalAlpha = 1 - e.rise;
    if (hidMob(e)) ctx.globalAlpha = 0.14;
    if (e === pl && pl.ambush > 0) ctx.globalAlpha = 0.55;
    const hq = hitSq(e),
      lx =
        (e.lunge ? e.f * e.lunge * 30 : 0) + (hq && pl && e !== pl ? Math.sign(e.x - pl.x || 1) * 5 * hq : 0);
    if (hq) {
      ctx.translate(e.x, e.y);
      ctx.scale(1 + 0.1 * hq, 1 - 0.12 * hq);
      ctx.translate(-e.x, -e.y);
    }
    const drawE = () => {
      if (e === pl) drawHero(ctx, k, e.x + lx, e.y - (pl.lift || 0), e.f || 1, e.ph || 0);
      else
        sprite(
          ctx,
          k,
          e.x + lx,
          e.y - (e.dance > T ? Math.abs(Math.sin(T * 12)) * 7 : 0),
          e.f || 1,
          e.ph || 0,
          s,
          T,
          e
        );
    };
    drawE();
    if (hq > 0.35) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= (hq - 0.35) * (e === pl ? 0.6 : 1.1);
      drawE();
    }
    ctx.restore();
    if (e === pl) {
      if (pl.shield) {
        ctx.fillStyle = 'rgba(255,225,140,.18)';
        ctx.strokeStyle = 'rgba(255,235,170,.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(pl.x, pl.y - 22, 22, 30, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
      if (pl.dr > 0) {
        ctx.strokeStyle = 'rgba(170,210,255,.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(pl.x, pl.y - 20, 20, 28, 0, 0, 7);
        ctx.stroke();
      }
      if (pl.guard > 0) glow(ctx, pl.x, pl.y - 50, 14, '255,240,180', 0.6);
      if (pl.evade > 0) {
        ctx.globalAlpha = 0.35;
        sprite(ctx, k, pl.x - pl.f * 6, pl.y, pl.f, pl.ph, 1, T);
        ctx.globalAlpha = 1;
      }
      if (pl.cls === 'rogue' && pl.cp) {
        for (let i = 0; i < 5; i++)
          circ(ctx, pl.x - 16 + i * 8, pl.y - 56, 3, i < pl.cp ? '#ffcf5a' : 'rgba(0,0,0,.45)');
      }
    }
    if (e.slow > 0 && !e.root) {
      ctx.strokeStyle = 'rgba(150,220,255,.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.sz + 5, (e.sz + 5) * 0.45, 0, 0, 7);
      ctx.stroke();
    }
    if (e.stun > 0) {
      for (let i = 0; i < 3; i++) {
        const a = T * 5 + i * 2.09;
        circ(ctx, e.x + Math.cos(a) * 10 * s, e.y - (hd(e) + 4) * s + Math.sin(a) * 3, 2.2, '#ffe27a');
      }
    }
  }
  for (const tm of totems)
    if (tm.kind === 'tide') {
      ctx.strokeStyle = 'rgba(140,220,255,.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(tm.x, tm.y, 170, 170 * 0.55, 0, 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  for (const p of projs) {
    if (p.arrow) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a || 0);
      line(ctx, -14, 0, 0, 0, '#c9a26b', 2);
      poly(ctx, [2, 0, -4, -3, -4, 3], p.col);
      line(ctx, -14, 0, -18, -3, '#e0533d', 1.5);
      line(ctx, -14, 0, -18, 3, '#e0533d', 1.5);
      ctx.restore();
    } else {
      const c = p.col;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.sz * 3);
      g.addColorStop(0, c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - p.sz * 3, p.y - p.sz * 3, p.sz * 6, p.sz * 6);
      ctx.restore();
      circ(ctx, p.x, p.y, p.sz * 0.6, '#fff8e0');
    }
  }
  for (const f of fx) {
    const p = f.t / f.dur;
    if (f.k === 'slash') {
      ctx.strokeStyle = `rgba(255,250,230,${1 - p})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(f.x - f.f * 6, f.y, 18, -1.6 + p * 1.6, -0.2 + p * 1.6);
      ctx.stroke();
    } else if (f.k === 'spin') {
      ctx.strokeStyle = `rgba(255,240,220,${1 - p})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, 70, 30, 0, p * 12, p * 12 + 3.5);
      ctx.stroke();
    } else if (f.k === 'knives') {
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628,
          r = 20 + p * 80;
        line(
          ctx,
          f.x + Math.cos(a) * r,
          f.y + Math.sin(a) * r * 0.6,
          f.x + Math.cos(a) * (r + 10),
          f.y + Math.sin(a) * (r + 10) * 0.6,
          `rgba(230,235,245,${1 - p})`,
          2
        );
      }
    } else if (f.k === 'bolt') {
      zig(ctx, f.x1, f.y1, f.x2, f.y2, f.col, 2.5, 7);
      zig(ctx, f.x1, f.y1, f.x2, f.y2, 'rgba(255,255,255,.7)', 1, 5);
    }
  }
  drawGulls(ctx);
  drawAmbience(ctx, vw, vh);
  steamWorld(ctx, vw, vh); // the Burnt South's vents and drifting steam (js/gfx/steam.js)
  drawSiege(ctx);
  for (const f of fx)
    if (f.k === 'glowpt') {
      const p = f.t / f.dur;
      glow(ctx, f.x, f.y - 10, 40 + 40 * p, f.rgb, 0.6 * (1 - p));
    }
  for (const p of parts) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz);
  }
  ctx.globalAlpha = 1;
  while (amb.length < 28)
    amb.push({
      x: cam.x + Math.random() * vw,
      y: cam.y + Math.random() * vh,
      t: Math.random() * 6,
      v: rnd(0.5, 1.5),
    });
  for (const a of amb) {
    a.t += 0.016;
    const z = zoneAt(a.x, a.y).a;
    if (a.x < cam.x - 40 || a.x > cam.x + vw + 40 || a.y < cam.y - 40 || a.y > cam.y + vh + 40 || a.t > 8) {
      a.x = cam.x + Math.random() * vw;
      a.y = cam.y + Math.random() * vh;
      a.t = 0;
    }
    if (blightMote(a.x, a.y)) {
      /* the Greenmarch's spores (js/gfx/blight.js): slow, rising, violet */
      const al = Math.max(0, Math.sin(a.t * a.v * 1.7));
      a.x += Math.sin(a.t * a.v) * 0.3;
      a.y -= 0.22 * a.v;
      glow(ctx, a.x, a.y, 7, '190,120,230', al * 0.5);
      circ(ctx, a.x, a.y, 1.5, `rgba(220,170,255,${al})`);
      continue;
    }
    if (!z) continue;
    const al = Math.max(0, Math.sin(a.t * a.v * 1.7));
    if (z === 'wind') {
      a.x += 2.2 * a.v;
      line(ctx, a.x, a.y, a.x - 30 * a.v, a.y, `rgba(255,255,255,${al * 0.5})`, 1.5);
      continue;
    }
    if (z === 'spark') {
      circ(ctx, a.x, a.y, 1.4, `rgba(255,255,255,${al * 0.8})`);
      continue;
    }
    const rise = z === 'ash' || z === 'ember' || z === 'spore';
    a.x += Math.sin(a.t * a.v) * 0.4;
    a.y += rise ? -0.35 * a.v : Math.cos(a.t * a.v * 1.3) * 0.3;
    const rgb = z === 'ff' ? '230,255,140' : z === 'spore' ? '140,230,255' : '255,140,60';
    glow(ctx, a.x, a.y, 6, rgb, al * 0.45);
    circ(ctx, a.x, a.y, 1.2, `rgba(${rgb},${al})`);
  }
  drawRulesTop();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const scr = (x, y, h = 0) => [(x - cam.x) * sc + sx, (y - h - cam.y) * sc + sy];
  if (sightOn()) drawSight(scr);
  else if (MAP.dark && !deepShade()) {
    const [px, py] = pl ? scr(pl.x, pl.y - 20) : [cw / 2, ch / 2];
    const g = ctx.createRadialGradient(px, py, 120 * sc, px, py, Math.max(cw, ch) * 0.7);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.6)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
  }
  drawSky(ctx, sx, sy);
  drawRulesSky(ctx, sx, sy);
  blightTint(ctx);
  steamDraw(ctx, sx, sy); // the Burnt South's steam (js/gfx/steam.js)
  drawFog(scr); // fog of war (js/gfx/fog.js), over everything in the land, under the labels
  if (!PHOTO || PHOTO.lab) drawWorldText(scr);
  overlayTick();
}
/* names, quest marks, health bars and floating numbers, in screen space.
   scr(x, y, h) gives the screen position of ground point (x, y) raised by h; the 2D and 3D views each pass their own. */
function drawWorldText(scr) {
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  const label = (txtS, x, y, col, f = 13) => {
    ctx.font = `700 ${f}px 'Alegreya Sans',sans-serif`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,.85)';
    ctx.strokeText(txtS, x, y);
    ctx.fillStyle = col;
    ctx.fillText(txtS, x, y);
  };
  for (const n of npcs) {
    if (n.k === 'well' || n.k === 'chicken' || !visNpc(n) || !inView(n) || unseen(n) || !fogKnown(n)) continue;
    const [x, y] = scr(n.x, n.y, hd(n) * ((n.pal && n.pal.sc) || 1) + 8);
    if (n.k === 'page' && n !== hover && !(pl && dist(pl, n) < 170)) continue;
    if ((n.k === 'grave' || n.k === 'mill') && n !== hover && !(pl && dist(pl, n) < 90)) continue;
    {
      const keep = !pl || n === hover || n.k === 'portal' || n.k === 'way' || npcMark(n.id);
      ctx.globalAlpha = keep ? 1 : clamp(1 - (dist(pl, n) - 200) / 120, 0, 1);
    }
    label(
      n.n,
      x,
      y,
      n.k === 'portal'
        ? ((n.need && !fl()[n.need]) || !landBuilt(n.to))
          ? '#b0b0b8'
          : '#9fe8ff'
        : n.k === 'way' || n.k === 'shrine' || n.k === 'beacon'
          ? '#9fe8ff'
          : n.k === 'page'
            ? '#ffe08a'
            : n.k === 'echo' || n.k === 'aspect'
              ? `rgb(${n.rgb})`
              : n.k === 'trapped'
                ? '#ffcf5a'
                : n.k === 'cache'
                  ? '#ffd86b'
                  : n.k === 'crevice' ||
                      n.k === 'ledge' ||
                      n.k === 'lightwell' ||
                      n.k === 'spring' ||
                      n.k === 'mech'
                    ? '#9fe8ff'
                    : n.k === 'pz' || n.k === 'goal'
                      ? '#ffcf5a'
                      : '#8dff8a'
    );
    ctx.globalAlpha = 1;
    if (n.k === 'trapped') {
      ctx.font = "800 15px 'Alegreya Sans',sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#2a0a05';
      const hy = y - 16 + Math.sin(T * 6) * 3;
      ctx.strokeText('Help!', x, hy);
      ctx.fillStyle = '#ffcf5a';
      ctx.fillText('Help!', x, hy);
    }
    if (n.id === 'peddler') {
      ctx.font = '800 22px Cinzel,serif';
      ctx.fillStyle = '#ffd86b';
      ctx.fillText('✦', x, y - 14 + Math.sin(T * 3) * 3);
    }
    if (n.id === 'hask' && pl && pl.tut && pl.tut.i != null) {
      ctx.font = '800 28px Cinzel,serif';
      ctx.fillStyle = '#f2c14e';
      ctx.fillText('!', x, y - 16 + Math.sin(T * 3) * 3);
    }
    if (pl && n.k !== 'portal') {
      const mk = npcMark(n.id);
      if (mk) {
        ctx.font = '800 28px Cinzel,serif';
        const by = y - 16 + Math.sin(T * 3) * 3;
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#2a1a05';
        ctx.strokeText(mk, x, by);
        ctx.fillStyle = '#f2c14e';
        ctx.fillText(mk, x, by);
      }
    }
  }
  if (hover && hover.node) {
    const [x, y] = scr(hover.x, hover.y, hd(hover) + 8);
    label(hover.n, x, y, (pl.prof[GSKILL[hover.k]] || -1) >= hover.req ? '#9fe8ff' : '#ff8a7a');
  }
  if (pl)
    for (const m of mobs) {
      if (m.dead || m.sub > 0 || !inView(m) || unseen(m)) continue;
      const tgt = m === pl.target;
      if (!(tgt || m === hover || m.state === 'chase' || m.elite || m.rare)) continue;
      const [x, y] = scr(m.x, m.y, hd(m) * m.s + 8);
      const w = m.elite ? 90 : m.rare ? 70 : 54;
      ctx.fillStyle = 'rgba(0,0,0,.75)';
      ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 8);
      ctx.fillStyle = m.state === 'return' ? '#888' : '#d9402f';
      ctx.fillRect(x - w / 2, y, (w * m.hp) / m.maxhp, 6);
      if (tgt || m === hover || m.elite || m.rare)
        label(
          `${m.n}  ${m.lvl}${m.elite ? '+' : m.rare ? ' rare' : ''}`,
          x,
          y - 5,
          m.rare ? '#d8e0f0' : lvlCol(m.lvl, m.pw)
        );
    }
  if (pl) drawHireText(scr, label);
  for (const f of fts) {
    if (sightOn() && !seenPt(f.x, f.y, 20)) continue;
    const [x, y] = scr(f.x, f.y, f.h || 0);
    const p = f.t / 1.2,
      e = 1 - (1 - Math.min(1, p / 0.85)) ** 3,
      ps = p < 0.12 ? 1 + (1 - p / 0.12) * (f.big ? 0.7 : 0.45) : 1;
    ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
    ctx.font = `800 ${f.big ? 24 : 16}px 'Alegreya Sans',sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0,0,0,.85)';
    ctx.save();
    ctx.translate(x + (f.dx || 0) * e * sc, y - e * 48);
    ctx.scale(ps, ps);
    ctx.strokeText(f.s, 0, 0);
    ctx.fillStyle = f.col;
    ctx.fillText(f.s, 0, 0);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
/* a level's colour by how far its power is from the hero's (p, when known, is the classic power: data/acts.js) */
const lvlCol = (l, p) => {
  const d = (p != null ? p : PW[l] || l) - PLV();
  return d >= 3 ? '#ff4a3a' : d >= 1 ? '#ff9a3a' : d >= -1 ? '#f2e14e' : d >= -3 ? '#6fe06a' : '#a3a3a3';
};
function drawMM() {
  const w = E.mm.width,
    h = E.mm.height;
  mmc.setTransform(1, 0, 0, 1, 0, 0);
  mmc.fillStyle = '#000';
  mmc.fillRect(0, 0, w, h);
  mmc.drawImage(mmBase, 0, 0, w, h);
  fogMini(mmc, w, h);
  const kx = w / WW,
    ky = h / WH,
    u = dpr;
  mmc.translate(-WX0 * kx, -WY0 * ky); // marks below are placed in world coordinates
  mmc.strokeStyle = 'rgba(255,255,255,.55)';
  mmc.lineWidth = u;
  mmc.strokeRect(cam.x * kx, cam.y * ky, (cw / sc) * kx, (ch / sc) * ky);
  for (const m of mobs)
    if (!m.dead && !hidMob(m) && !unseen(m)) {
      mmc.fillStyle = m.elite ? '#d79cff' : m.rare ? '#e8eef8' : m.state === 'chase' ? '#ff7058' : '#c0392b';
      const r = (m.elite ? 3 : m.rare ? 2.4 : 1.6) * u;
      mmc.fillRect(m.x * kx - r, m.y * ky - r, r * 2, r * 2);
    }
  for (const n of nodes)
    if (!n.dead && pl && pl.prof[GSKILL[n.k]] != null && fogKnown(n)) {
      mmc.fillStyle = n.col;
      mmc.fillRect(n.x * kx - u, n.y * ky - u, 2 * u, 2 * u);
    }
  for (const n of npcs) {
    if (n.k === 'well' || n.k === 'chicken' || n.k === 'page' || !visNpc(n) || !fogKnown(n)) continue;
    if (n.k === 'grave' || n.k === 'mill') continue;
    const mk = pl && (npcMark(n.id) || (n.id === 'peddler' && 'p'));
    mmc.fillStyle = mk ? '#ffd24a' : n.k === 'portal' || n.k === 'way' ? '#9fe8ff' : '#8dff8a';
    mmc.beginPath();
    mmc.arc(n.x * kx, n.y * ky, (mk ? 3.4 : 2.4) * u, 0, 7);
    mmc.fill();
  }
  if (pl) {
    mmc.save();
    mmc.translate(pl.x * kx, pl.y * ky);
    mmc.scale(pl.f, 1);
    mmc.fillStyle = '#fff';
    mmc.beginPath();
    mmc.moveTo(5 * u, 0);
    mmc.lineTo(-4 * u, -4 * u);
    mmc.lineTo(-2 * u, 0);
    mmc.lineTo(-4 * u, 4 * u);
    mmc.closePath();
    mmc.fill();
    mmc.restore();
  }
}
/* drawing: the hero with curios and mount, gulls, colour-blind danger zones */
const oc = document.createElement('canvas'),
  ox = oc.getContext('2d');
function drawHero(c, k, x, y, f, ph) {
  const L = pl.look || {},
    s = L.size || 1;
  let yy = y;
  if (pl.bubble > 0) {
    yy -= 10 + Math.sin(T * 4) * 4;
  }
  if (pl.riding) {
    const mk = pl.mount >= 2 ? 'strider' : 'pony';
    if (pl.mount === 3) {
      glow(c, x, y - 14, 34, '191,224,255', 0.45);
      if (Math.random() < 0.5)
        parts.push({
          x: x - f * 14 + rnd(-6, 6),
          y: y - 6,
          vx: rnd(-8, 8),
          vy: rnd(-20, -6),
          life: 0.6,
          t: 0,
          col: pick(['#bfe0ff', '#ffffff', '#fff8d0']),
          sz: 2,
        });
    }
    sprite(c, mk, x, y, f, ph, 1.05, T, {});
    if (pl.mount === 2 && Math.random() < 0.4)
      parts.push({
        x: x - f * 14 + rnd(-4, 4),
        y: y - 2,
        vx: rnd(-8, 8),
        vy: rnd(-30, -10),
        life: 0.5,
        t: 0,
        col: pick(['#ff8a3d', '#ffd27a']),
        sz: 2.5,
      });
    yy -= 17;
    ph = 0;
  }
  if (L.tint) {
    const Z = dpr * sc,
      W = 110,
      H = 130;
    oc.width = Math.ceil(W * Z);
    oc.height = Math.ceil(H * Z);
    ox.setTransform(Z, 0, 0, Z, 0, 0);
    sprite(ox, k, W / 2, H - 12, f, ph, s, T);
    ox.globalCompositeOperation = 'source-atop';
    ox.globalAlpha = 0.42;
    ox.fillStyle = L.tint;
    ox.fillRect(0, 0, W, H);
    ox.globalCompositeOperation = 'source-over';
    ox.globalAlpha = 1;
    c.drawImage(oc, x - W / 2, yy - H + 12, W, H);
  } else sprite(c, k, x, yy, f, ph, s, T);
  if (L.hat) {
    const top = yy - ((HEAD[k] || 46) - ({ sorcerer: 13, druid: 6, warlock: 8 }[k] || 0)) * s + 2,
      b = Math.abs(Math.sin(ph)) * -1.4;
    c.save();
    c.translate(x, top + b);
    c.scale(f, 1);
    if (L.hat === 'crown') {
      poly(c, [-8, 0, 8, 0, 9, -9, 4, -4, 0, -11, -4, -4, -9, -9], '#f2d36b');
      line(c, -8, 0, 8, 0, '#b8902a', 2);
      circ(c, 0, -11, 1.6, '#e0533d');
    } else if (L.hat === 'tall') {
      rrect(c, -7, -30, 14, 30, 2, '#2a2230');
      ell(c, 0, 0, 12, 3, '#2a2230');
      c.fillStyle = '#e0533d';
      c.fillRect(-7, -7, 14, 4);
    } else if (L.hat === 'wing') {
      ell(c, 0, -4, 8, 6, '#c0c8d8');
      ell(c, -1, -6, 5, 3, '#e0e8f4');
      for (const d of [-1, 1])
        poly(c, [d * 7, -6, d * 18, -16, d * 16, -8, d * 20, -10, d * 9, -2], '#f4f8ff');
    } else if (L.hat === 'miner') {
      ell(c, 0, -3, 10, 7, '#e8c030');
      rrect(c, -11, -1, 22, 3, 1, '#c9a020');
      circ(c, 0, -5, 3, '#fff6c0');
      glow(c, 0, -5, 14, '255,240,170', 0.5);
    } else if (L.hat === 'helm') {
      circ(c, 0, -4, 11, '#c9a040');
      circ(c, 0, -4, 9, '#b08a30');
      circ(c, -3, -3, 4.5, '#9fe8ff');
      circ(c, -4, -4, 1.6, 'rgba(255,255,255,.8)');
      for (const a2 of [0, 1.57, 3.14]) circ(c, Math.cos(a2) * 9, -4 + Math.sin(a2) * 9, 1.3, '#7a5a20');
    } else if (L.hat === 'halo') {
      c.save();
      c.globalAlpha = 0.85 + 0.15 * Math.sin(T * 3);
      c.strokeStyle = '#fff3c0';
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(0, -16 + Math.sin(T * 2) * 1.5, 10, 3.5, 0, 0, 7);
      c.stroke();
      c.restore();
      glow(c, 0, -16, 16, '255,240,180', 0.5);
    } else if (L.hat === 'embercrown') {
      rrect(c, -9, -6, 18, 5, 1, '#2a2a2e');
      for (const x of [-8, -3, 3, 8]) poly(c, [x - 2, -6, x, -12, x + 2, -6], '#3a3a40');
      circ(c, 0, -4, 2.2, '#ff8a3d');
      glow(c, 0, -4, 10, '255,140,60', 0.6);
    } else if (L.hat === 'wintercap') {
      poly(c, [-11, -2, 11, -2, 4, -16, 14, -12, 8, -20, -6, -16], '#c0302a');
      rrect(c, -12, -4, 24, 5, 2, '#f8fbff');
      circ(c, 14, -12, 3.5, '#f8fbff');
    } else if (L.hat === 'antlers') {
      for (const s of [-1, 1]) {
        line(c, s * 5, -6, s * 12, -20, '#8a5a32', 2.5);
        line(c, s * 9, -14, s * 15, -14, '#8a5a32', 2);
        line(c, s * 11, -18, s * 9, -24, '#8a5a32', 2);
        circ(c, s * 15, -14, 1.8, '#f2c14e');
      }
      rrect(c, -9, -6, 18, 3, 1.5, '#5a3d24');
    } else if (L.hat === 'beret') {
      ell(c, 2, -4, 11, 5, '#6a2a4a');
      ell(c, 3, -6, 9, 4, '#8a3a5a');
      circ(c, 4, -10, 1.6, '#6a2a4a');
    } else if (L.hat === 'tricorn') {
      poly(c, [-13, -1, 13, -1, 10, -9, 0, -5, -10, -9], '#2a2228');
      rrect(c, -7, -12, 14, 8, 3, '#3a3038');
      line(c, -12, -2, 12, -2, '#c9a040', 1.5);
    } else if (L.hat === 'hood') {
      c.fillStyle = '#4a4a3a';
      c.beginPath();
      c.ellipse(0, 2, 12, 15, 0, Math.PI, 0);
      c.fill();
      poly(c, [-4, -13, -10, -20, 0, -14], '#4a4a3a');
      line(c, -11, 2, 11, 2, '#3a3a2a', 2);
    } else if (L.hat === 'lanterncap') {
      ell(c, 0, -2, 11, 6, '#2f5a4a');
      rrect(c, -12, -1, 24, 3, 1, '#244a3a');
      line(c, 0, -7, 0, -12, '#2a1a10', 1.5);
      rrect(c, -4, -19, 8, 9, 2, '#3a2a1a');
      rrect(c, -2.5, -17, 5, 5, 1, '#ffd890');
      glow(c, 0, -15, 14, '255,210,120', 0.6);
    } else if (L.hat === 'garland') {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i * Math.PI) / 6;
        circ(c, Math.cos(a) * 9, Math.sin(a) * 3 - 1, 2.6, ['#ff8ab0', '#ffe08a', '#fff', '#c9a6ff'][i % 4]);
      }
    }
    c.restore();
  }
  if (pl.bubble > 0) {
    c.save();
    c.globalAlpha = 0.55;
    c.strokeStyle = '#bfe8ff';
    c.lineWidth = 2;
    c.fillStyle = 'rgba(190,232,255,.18)';
    c.beginPath();
    c.ellipse(x, yy - 24 * s, 28 * s, 34 * s, 0, 0, 7);
    c.fill();
    c.stroke();
    c.globalAlpha = 0.8;
    circ(c, x - 10 * s, yy - 40 * s, 4, 'rgba(255,255,255,.8)');
    c.restore();
  }
  if (L.pet && pl.pet) {
    const p = pl.pet;
    if (L.pet === 'firefly') {
      const fy = p.y + Math.sin(T * 3) * 5;
      glow(c, p.x, fy, 16, '230,255,140', 0.7);
      circ(c, p.x, fy, 2.4, '#f4ffb0');
    } else if (L.pet === 'phoenix') {
      const fy = p.y - 20 + Math.sin(T * 2.6) * 5,
        w = Math.sin(T * 9) * 5;
      glow(c, p.x, fy, 22, '255,150,60', 0.6);
      poly(c, [p.x - 2, fy, p.x - 12, fy - 6 - w, p.x - 6, fy + 2], '#ff8a3d');
      poly(c, [p.x + 2, fy, p.x + 12, fy - 6 - w, p.x + 6, fy + 2], '#ff8a3d');
      ell(c, p.x, fy, 5, 4, '#ffb050');
      circ(c, p.x - 3, fy - 3, 3, '#ffcf5a');
      poly(c, [p.x - 6, fy - 3, p.x - 9, fy - 2, p.x - 6, fy - 1], '#ffe08a');
      poly(c, [p.x + 4, fy + 2, p.x + 12, fy + 8, p.x + 6, fy + 3], '#e8582a');
      if (Math.random() < 0.3)
        parts.push({
          x: p.x + rnd(-4, 4),
          y: fy + 4,
          vx: rnd(-6, 6),
          vy: rnd(4, 14),
          life: 0.5,
          t: 0,
          col: '#ffb050',
          sz: 2,
        });
    } else if (L.pet === 'salamander') {
      const cy = p.y,
        sw = Math.sin(T * 8) * 2;
      ell(c, p.x, cy + 1, 10, 2.5, 'rgba(0,0,0,.3)');
      ell(c, p.x, cy - 3, 9, 3.5, '#3a1a10');
      for (let i = 0; i < 4; i++) circ(c, p.x - 6 + i * 4, cy - 4, 1.3, '#ff8a3d');
      circ(c, p.x - 10, cy - 4, 3, '#3a1a10');
      line(c, p.x + 8, cy - 3, p.x + 15, cy - 4 + sw, '#3a1a10', 2.5);
      glow(c, p.x, cy - 4, 14, '255,140,60', 0.4);
    } else if (L.pet === 'wish') {
      const fy = p.y - 18 + Math.sin(T * 2.2) * 4;
      glow(c, p.x, fy, 20, '255,240,180', 0.7);
      poly(
        c,
        [
          p.x,
          fy - 7,
          p.x + 2,
          fy - 2,
          p.x + 7,
          fy,
          p.x + 2,
          fy + 2,
          p.x,
          fy + 7,
          p.x - 2,
          fy + 2,
          p.x - 7,
          fy,
          p.x - 2,
          fy - 2,
        ],
        '#fff8d0'
      );
      circ(c, p.x - 1.5, fy - 0.5, 0.7, '#5a4a2a');
      circ(c, p.x + 1.5, fy - 0.5, 0.7, '#5a4a2a');
    } else if (L.pet === 'moth') {
      const fy = p.y + Math.sin(T * 3) * 5,
        w = Math.abs(Math.sin(T * 14)) * 5 + 2;
      glow(c, p.x, fy, 16, '200,150,255', 0.6);
      ell(c, p.x - w * 0.7, fy, w, 3.5, '#c9a0ff');
      ell(c, p.x + w * 0.7, fy, w, 3.5, '#c9a0ff');
      ell(c, p.x, fy, 1.6, 4, '#5a3a7a');
    } else if (L.pet === 'gull') {
      const cy = p.y,
        b = Math.abs(Math.sin(T * 8)) * 1.5;
      ell(c, p.x, cy + 1, 8, 2.5, 'rgba(0,0,0,.3)');
      ell(c, p.x, cy - 6 - b, 8, 5, '#f4f0e6');
      ell(c, p.x + 2, cy - 7 - b, 5, 3, '#a0a8b0');
      circ(c, p.x - 6, cy - 11 - b, 3.4, '#f4f0e6');
      poly(c, [p.x - 9, cy - 11 - b, p.x - 14, cy - 10 - b, p.x - 9, cy - 9 - b], '#f4a040');
      circ(c, p.x - 7, cy - 12 - b, 0.9, '#111');
    } else {
      const cy = p.y,
        sw = Math.sin(T * 10) * 2;
      ell(c, p.x, cy + 1, 8, 2.5, 'rgba(0,0,0,.3)');
      ell(c, p.x, cy - 4, 7, 4.5, '#d9533d');
      for (const d of [-1, 1]) {
        line(c, p.x + d * 6, cy - 3, p.x + d * 9, cy + sw * d, '#b8402e', 1.5);
        circ(c, p.x + d * 8, cy - 8, 2.2, '#e0634d');
      }
      circ(c, p.x - 2, cy - 8, 1, '#111');
      circ(c, p.x + 2, cy - 8, 1, '#111');
    }
  }
}
function drawGulls(c) {
  for (const f of fx) {
    if (f.k !== 'gull' || f.t < 0) continue;
    const p = f.t / f.dur,
      gx = f.x + f.sx * 160 * (1 - p),
      gy = f.y - 26 - 150 * (1 - p) * (1 - p),
      w = Math.sin(T * 18) * 5;
    c.strokeStyle = '#f4f0e6';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(gx - 10, gy - w);
    c.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    c.quadraticCurveTo(gx + 4, gy - 6, gx + 10, gy - w);
    c.stroke();
    circ(c, gx, gy, 1.8, '#f4a040');
  }
}
function drawTgCB(g, p) {
  const c = ctx;
  c.save();
  c.fillStyle = 'rgba(255,220,40,.22)';
  c.beginPath();
  c.ellipse(g.x, g.y, g.r, g.r * 0.62, 0, 0, 7);
  c.fill();
  c.clip();
  c.strokeStyle = 'rgba(30,30,30,.35)';
  c.lineWidth = 4;
  c.beginPath();
  for (let i = -g.r * 2; i < g.r * 2; i += 12) {
    c.moveTo(g.x + i, g.y - g.r);
    c.lineTo(g.x + i + g.r, g.y + g.r);
  }
  c.stroke();
  c.restore();
  c.fillStyle = 'rgba(255,235,80,.45)';
  c.beginPath();
  c.ellipse(g.x, g.y, g.r * p, g.r * 0.62 * p, 0, 0, 7);
  c.fill();
  c.strokeStyle = '#ffe640';
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(g.x, g.y, g.r, g.r * 0.62, 0, 0, 7);
  c.stroke();
}
/* the 3D view (js/gfx3d/) loads on demand: Settings > 3D view, or ?3d in the address. It draws every
   land; for any it can't, elsewhere R3.frame() returns false and the 2D view draws as usual. */
let r3Loading = null;
function view3d(on) {
  if (!on) {
    if (R3) R3.stop();
    return;
  }
  if (R3) {
    R3.start();
    return;
  }
  if (r3Loading) return;
  r3Loading = import(new URL('js/gfx3d/view3d.js', document.baseURI).href)
    .then(m => {
      R3 = m.create();
      R3.start();
    })
    .catch(e => {
      r3Loading = null;
      SET.v3d = 0;
      saveSet();
      err('The 3D view could not load. It needs an internet connection the first time.');
      console.error(e);
    });
}
