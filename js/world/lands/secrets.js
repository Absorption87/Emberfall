/* ---------- Builds the small secret places; each has a theme. ---------- */
/* ---------- SECRET PLACES ---------- */
function prepSecret(M) {
  M.sol = { c: [], r: [], e: [] };
  M.lights = [];
}
/* opt.ground: only the ground, for the 3D view, which builds the props itself; opt.out collects where they go */
function buildSecret(w, M, opt = {}) {
  const props = !opt.ground,
    out = opt.out || {};
  out.ferns = [];
  out.glows = [];
  out.torches = [];
  out.ore = [];
  out.lamps = [];
  S = 913 + M.id.length;
  M.lights = [];
  const th = M.theme,
    e = M.isl.e[0];
  if (th === 'grotto' || th === 'seacave' || th === 'drowned') {
    rockBase(
      w,
      M,
      th === 'grotto' ? '#1e2a1e' : '#1c2228',
      th === 'grotto' ? 'rgba(60,90,50,.3)' : 'rgba(60,80,90,.3)'
    );
    if (th !== 'grotto') {
      w.fillStyle = '#0c2a34';
      w.beginPath();
      w.ellipse(720, 560, 170, 70, 0, 0, 7);
      w.fill();
      for (let i = 0; i < 30; i++)
        line(
          w,
          600 + R() * 240,
          520 + R() * 80,
          610 + R() * 240,
          522 + R() * 80,
          'rgba(150,230,255,.25)',
          1.5
        );
    }
    carve(w, M, {
      rim: '#0e120e',
      face: th === 'grotto' ? '#2a3a26' : '#2e363c',
      floor: th === 'grotto' ? '#3a5034' : '#46505a',
      grit:
        th === 'grotto' ? ['#5a9a4a', '#2a3a26', '#9fe8a0'] : ['#6a7884', '#2a3238', 'rgba(150,230,255,.3)'],
    });
    if (th === 'grotto')
      for (const [x, y] of inPts(M, 30, 10)) {
        out.ferns.push([x, y]);
        if (!props) continue;
        line(w, x, y, x - 6, y - 14, '#3a8a3a', 2);
        line(w, x, y, x + 6, y - 14, '#4a9a4a', 2);
        glow(w, x, y - 8, 14, '150,255,160', 0.25);
      }
    for (const [x, y] of wallPts(M, 30)) {
      out.glows.push([x, y]);
      M.lights.push([x, y, 40]);
      if (!props) continue;
      glow(w, x, y, 12, th === 'grotto' ? '150,255,160' : '150,220,255', 0.3);
      circ(w, x, y, 2, th === 'grotto' ? '#9fe8a0' : '#9fe8ff');
    }
    if (th === 'seacave' && props) {
      crate(w, 600, 330);
      crate(w, 626, 350);
      rrect(w, 560, 300, 26, 22, 3, '#6a4a2a');
    }
    return;
  }
  if (th === 'forge') {
    rockBase(w, M, '#2a231e', 'rgba(80,66,54,.3)');
    carve(w, M, {
      rim: '#15110d',
      face: '#3d3027',
      floor: '#5a4939',
      grit: ['#6e5b48', '#4a3c30', 'rgba(255,140,60,.3)'],
    });
    oreVeins(w, M, 30, out.ore);
    if (!props) {
      M.lights.push([465, 262, 120], [709, 276, 90], [259, 396, 90]);
      return;
    }
    minePost(w, 330, 300);
    minePost(w, 600, 470);
    rrect(w, 420, 250, 90, 50, 6, '#3a3030');
    glow(w, 465, 262, 60, '255,120,40', 0.6);
    rrect(w, 440, 250, 50, 14, 3, '#ff8a3d');
    M.lights.push([465, 262, 120]);
    rrect(w, 520, 400, 44, 16, 3, '#4a4a50');
    rrect(w, 532, 390, 20, 12, 2, '#5a5a62');
    mineLamp(w, M, 700, 300);
    mineLamp(w, M, 250, 420);
    return;
  }
  if (th === 'ashvault') {
    brickBase(w, M, '#141218', '#1f1c24');
    carve(w, M, {
      rim: '#0a090d',
      face: '#3c3644',
      floor: '#3f3a46',
      tiles: 32,
      tileHi: 'rgba(255,255,255,.03)',
      tileLine: 'rgba(0,0,0,.35)',
      grit: ['#2a2630', 'rgba(255,140,60,.3)'],
    });
    for (const [x, y] of wallPts(M, 10)) {
      out.torches.push([x, y]);
      props ? torch(w, M, x, y) : M.lights.push([x, y - 14, 80]);
    }
    if (!props) {
      M.lights.push([300, 426, 80], [640, 426, 80]);
      return;
    }
    for (const x of [330, 570]) {
      rrect(w, x, 240, 30, 60, 2, '#6a2020');
      poly(w, [x, 300, x + 15, 290, x + 30, 300], '#6a2020');
      circ(w, x + 15, 262, 7, '#ff8a3d');
    }
    for (const [x, y] of [
      [300, 450],
      [640, 450],
    ]) {
      rrect(w, x - 12, y - 20, 24, 20, 3, '#3a3040');
      glow(w, x, y - 24, 30, '255,140,60', 0.6);
      M.lights.push([x, y - 24, 80]);
    }
    return;
  }
  if (th === 'pond') {
    const g = w.createLinearGradient(0, 0, 0, M.h);
    g.addColorStop(0, '#2a7a8a');
    g.addColorStop(1, '#0e3a4a');
    w.fillStyle = g;
    w.fillRect(0, 0, M.w, M.h);
    ell(w, e[0], e[1], e[2] + 10, e[3] + 10, 'rgba(0,0,0,.25)');
    ell(w, e[0], e[1], e[2], e[3], '#c9b48a');
    ell(w, e[0] - 20, e[1] - 14, e[2] * 0.6, e[3] * 0.5, '#d8c49a');
    if (props)
      for (const [x, y] of [
        [300, 260],
        [600, 260],
        [300, 480],
        [600, 480],
      ]) {
        rrect(w, x - 10, y - 44, 20, 44, 3, '#8a9a9a');
        rrect(w, x - 13, y - 48, 26, 6, 2, '#6a7a7a');
        line(w, x - 6, y - 30, x + 4, y - 36, '#4a8a6a', 2);
      }
    for (let i = 0; i < 80; i++) {
      const x = R() * M.w,
        y = R() * M.h;
      w.strokeStyle = 'rgba(200,255,255,.15)';
      w.lineWidth = 2;
      w.beginPath();
      w.arc(x, y, rs(8, 20), 0, rs(1, 3));
      w.stroke();
    }
    for (let i = 0; i < 30; i++) {
      const x = R() * M.w;
      line(w, x, 0, x + rs(-60, 60), M.h, 'rgba(255,255,255,.04)', rs(10, 30));
    }
    return;
  }
  if (th === 'roof') {
    const g = w.createLinearGradient(0, 0, 0, M.h);
    g.addColorStop(0, '#0a0c22');
    g.addColorStop(1, '#1a1838');
    w.fillStyle = g;
    w.fillRect(0, 0, M.w, M.h);
    for (let i = 0; i < 300; i++)
      circ(w, R() * M.w, R() * M.h, rs(0.5, 1.6), `rgba(255,255,255,${rs(0.3, 0.9)})`);
    for (const [x, y, r] of [
      [160, 120, 4],
      [220, 90, 3],
      [300, 140, 3.5],
      [380, 100, 5],
    ])
      glow(w, x, y, r * 6, '255,240,200', 0.6);
    w.save();
    ell(w, e[0], e[1] + 30, e[2] + 10, e[3] + 20, '#2a1a18');
    w.beginPath();
    w.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7);
    w.clip();
    w.fillStyle = '#5a3a30';
    w.fillRect(0, 0, M.w, M.h);
    for (let y = e[1] - e[3]; y < e[1] + e[3]; y += 14)
      for (let x = e[0] - e[2] + ((y / 14) % 2) * 10; x < e[0] + e[2]; x += 20) {
        rrect(w, x, y, 18, 12, 3, R() < 0.5 ? '#6a4a3e' : '#5e4236');
      }
    w.restore();
    if (!props) return;
    rrect(w, 620, 250, 40, 60, 3, '#6a5a50');
    rrect(w, 616, 244, 48, 10, 2, '#4a3a30');
    return;
  }
  if (th === 'cloudrift') {
    const g = w.createRadialGradient(450, 350, 50, 450, 350, 600);
    g.addColorStop(0, '#5a3a8a');
    g.addColorStop(1, '#120c30');
    w.fillStyle = g;
    w.fillRect(0, 0, M.w, M.h);
    for (let i = 0; i < 300; i++)
      circ(w, R() * M.w, R() * M.h, rs(0.5, 1.6), `rgba(255,255,255,${rs(0.3, 0.9)})`);
    for (let i = 0; i < 40; i++) {
      const a = R() * 6.28,
        r = R(),
        x = e[0] + Math.cos(a) * e[2] * r,
        y = e[1] + Math.sin(a) * e[3] * r;
      ell(w, x, y, rs(40, 80), rs(20, 40), 'rgba(230,220,255,.5)');
    }
    ell(w, e[0], e[1], e[2], e[3], 'rgba(240,235,255,.55)');
    return;
  }
  const bg = { mesa: '#c7a07a', stack: '#2a6a9a' }[th];
  w.fillStyle = bg;
  w.fillRect(0, 0, M.w, M.h);
  const g = w.createLinearGradient(0, 0, 0, M.h);
  g.addColorStop(0, th === 'mesa' ? '#f0c890' : '#86bff2');
  g.addColorStop(1, th === 'mesa' ? '#c88a5a' : '#2a6a9a');
  w.fillStyle = g;
  w.fillRect(0, 0, M.w, M.h);
  if (th === 'stack')
    for (let i = 0; i < 200; i++) {
      const x = R() * M.w,
        y = R() * M.h;
      line(w, x, y, x + rs(10, 30), y, 'rgba(200,240,255,.25)', 1.5);
    }
  const top = { mesa: '#a8784a', stack: '#7a7a70' }[th],
    hi = { mesa: '#c8945a', stack: '#9a9a8a' }[th];
  ell(w, e[0], e[1] + 30, e[2] + 10, e[3] + 20, 'rgba(0,0,0,.4)');
  ell(w, e[0], e[1], e[2], e[3], top);
  ell(w, e[0] - 30, e[1] - 20, e[2] * 0.6, e[3] * 0.5, hi);
  for (const [x, y] of inPts(M, 200, 0))
    circ(w, x, y, rs(1, 2.4), th === 'stack' ? '#ffffff' : 'rgba(0,0,0,.25)');
  if (th === 'stack' && props)
    for (let i = 0; i < 5; i++) ell(w, 560 + i * 30, 250 + (i % 2) * 20, 8, 4, '#f0f0f0');
}
