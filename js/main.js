/* ---------- Start-up and the main loop. Loads last, so everything it starts is already defined. ---------- */
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  cw = innerWidth;
  ch = innerHeight;
  cv.width = Math.round(cw * dpr);
  cv.height = Math.round(ch * dpr);
  const phone = Math.min(cw, ch) < 620;
  sc =
    (phone ? clamp(Math.min(cw, ch) / 470, 0.62, 1.1) : clamp(Math.min(cw / 980, ch / 660), 0.68, 1.3)) *
    zoomF *
    SET.zoom;
  const r = E.mm.getBoundingClientRect();
  E.mm.width = Math.max(60, Math.round((r.width || 120) * dpr));
  E.mm.height = Math.round(E.mm.width * 0.75);
  layoutPad();
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 250));
let last = performance.now(),
  fr = 0;
function loop(now) {
  try {
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (hitStop > 0) {
      hitStop -= dt;
      dt *= 0.12;
    }
    T += dt;
    pathBudget = 3;
    pollPad();
    if (cut) drawCut(dt);
    else if (!PHOTO) {
      if (pl) updPl(dt);
      for (const m of mobs) updMob(m, dt);
      updFx(dt);
      updSystems(dt);
      updWorld(dt);
    }
    if (!(R3 && R3.frame())) render();
    perfHud(now);
    fr++;
    if (pl) {
      if (fr % 3 === 0) drawMM();
      if (fr % 4 === 0) hudTick();
      const z = zoneAt(pl.x, pl.y);
      if (z !== curZone && !cut) {
        curZone = z;
        banner(z.n, z.l);
        txt(E.zn, z.n);
      }
      if (qtDirty) {
        qtDirty = 0;
        renderQT();
        if (pl.talk && !E.dlg.hidden) renderDlg();
        renderProf();
      }
      if (bagDirty) {
        bagDirty = 0;
        renderBags();
      }
      if (T - lastSave > 6) {
        lastSave = T;
        save();
      }
    }
  } catch (e) {
    console.error(e);
  }
  requestAnimationFrame(loop);
}
function start(data) {
  for (const M of Object.values(MAPS)) {
    M.nodes0 = M.nodes;
    M.prep(M);
    bucketSol(M);
    buildNav(M);
    spawnMap(M);
    genNodes(M);
  }
  travel('over');
  applySet();
  setupStart();
  resize();
  if (/[?&]sim\b/.test(location.search)) {
    const t = document.createElement('script');
    t.src = 'tools/balance.js';
    t.onload = () => {
      SET.sfx = 0;
      SET.music = 0;
      audioVol();
      runBalance();
      runBosses();
      console.log('Balance check finished. Reload without ?sim to play.');
    };
    document.body.appendChild(t);
  }
  if (SET.v3d || /[?&]3d\b/.test(location.search)) view3d(true);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
    navigator.serviceWorker.register('sw.js').catch(() => {});
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() =>
      document.querySelectorAll('[data-por]').forEach(c => portrait(c, c.dataset.por))
    );
  requestAnimationFrame(t => {
    last = t;
    loop(t);
  });
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
