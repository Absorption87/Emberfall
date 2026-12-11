/* ---------- The settings panel and key rebinding. ---------- */
/* settings panel */
function renderSet() {
  if (E.set.hidden) return;
  const tog = (k, on, label, sub) =>
    `<div class="li"><span><b>${label}</b><small>${sub}</small></span><button class="btn sm ${on ? '' : 'alt'}" data-set="${k}">${on ? 'On' : 'Off'}</button></div>`;
  const seg = (k, opts, cur) =>
    `<div class="seg">${opts.map(([v, l]) => `<button class="btn sm ${String(cur) === String(v) ? '' : 'alt'}" data-seg="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  let h = `<div class="sh"><h3>Settings</h3><button class="x" data-act="close" aria-label="Close">×</button></div>`;
  h += `<div class="ph">Sound</div><label class="sl">Effects <input type="range" min="0" max="1" step=".05" value="${SET.sfx}" data-rng="sfx"></label><label class="sl">Music <input type="range" min="0" max="1" step=".05" value="${SET.music}" data-rng="music"></label>`;
  h += `<div class="ph">Gameplay</div><p class="rw">Difficulty</p>${seg(
    'diff',
    [
      ['story', 'Story'],
      ['normal', 'Normal'],
      ['hard', 'Hard'],
    ],
    SET.diff
  )}<p class="rw">Story: enemies have less health and hit softer. Hard: they hit harder and you earn 20% more experience.</p>`;
  h += `<div class="list">${tog('ride', SET.ride, 'Auto-ride', 'Hop on your mount automatically when travelling out of combat.')}</div>`;
  h += `<p class="rw">Festivals</p>${seg(
    'fest',
    [
      ['auto', 'In season'],
      ['on', 'Always'],
      ['off', 'Off'],
    ],
    SET.fest || 'auto'
  )}<p class="rw">Winterfest dresses Hearthmoor from the 1st of December to the 6th of January, by your own calendar.</p>`;
  h += `<div class="ph">Display and controls</div><p class="rw">Controls</p>${seg(
    'layout',
    [
      ['auto', 'Automatic'],
      ['desk', 'Mouse and keys'],
      ['touch', 'Touch'],
    ],
    SET.layout
  )}`;
  h += `<p class="rw">Text size</p>${seg(
    'ts',
    [
      [1, '100%'],
      [1.15, '115%'],
      [1.3, '130%'],
    ],
    SET.ts
  )}<p class="rw">Zoom</p>${seg(
    'zoom',
    [
      [0.8, 'Far'],
      [1, 'Normal'],
      [1.2, 'Close'],
    ],
    SET.zoom
  )}`;
  h += `<div class="list">${tog('motion', !SET.motion, 'Reduce motion', 'No screen shake, fewer particles, calmer weather.')}${tog('v3d', SET.v3d, '3D view (experimental)', 'An early 3D version of every land, kept for future work. Rough in places. Needs the internet the first time.')}${tog('cb', SET.cb, 'Colour-blind danger zones', 'Danger circles turn yellow and striped instead of red.')}${tog('fps', SET.fps, 'Show frame rate', 'Frames per second, the slowest recent frame, and where the time goes.')}</div>`;
  if (SET.v3d)
    h += `<p class="rw">3D camera angle</p>${seg(
      'v3angle',
      [
        ['low', 'Low'],
        ['mid', 'Middle'],
        ['high', 'High'],
      ],
      SET.v3angle
    )}<p class="rw">3D miniature blur</p>${seg(
      'v3blur',
      [
        ['off', 'Off'],
        ['soft', 'Soft'],
        ['strong', 'Strong'],
      ],
      SET.v3blur
    )}<p class="rw">3D quality</p>${seg(
      'v3q',
      [
        ['high', 'High'],
        ['balanced', 'Balanced'],
        ['fast', 'Fast'],
      ],
      SET.v3q
    )}<p class="rw">Balanced suits most computers. Fast turns off shadows and blur and draws fewer pixels. In 3D, the mouse wheel zooms in and out.</p>`;
  if (!isTouch()) {
    h +=
      `<div class="ph">Keys<span><button class="btn sm alt" data-x2="resetkeys">Reset</button></span></div><p class="rw">Click a key, then press the new one. Arrow keys always move. A game controller works too.</p><div class="keymap">` +
      Object.keys(KEYS_DEF)
        .map(
          k =>
            `<span>${KEY_NAMES[k]}</span><button class="btn sm alt" data-key="${k}">${rebind === k ? 'Press a key…' : keyLabel(SET.keys[k])}</button>`
        )
        .join('') +
      '</div>';
  }
  if (pl) {
    h += `<div class="ph">World seed</div><p class="rw"><b>${pl.seed | 0}: ${SEED_NAME[pl.seed | 0]}</b>. ${
      pl.seed
        ? `Mirrored here: ${
            SEED_LANDS.filter(id => MAPS[id].mir)
              .map(
                id =>
                  MAPS[id].zones[0] &&
                  {
                    deep: 'Glimmerdeep',
                    sea: 'the Saltglass Reach',
                    sky: 'Skyreach',
                    cinder: 'Cinderreach',
                    star: 'the Hollow Star',
                  }[id]
              )
              .join(', ') || 'nothing'
          }. Enemies, puzzles, patrols and secret caches are shuffled.`
        : 'The original, hand-made world.'
    } New Game+ rolls a new seed. Share the number with friends to compare runs.</p>`;
    h += `<div class="ph">Save</div><p class="rw">Your game saves automatically to slot ${slot} in this browser. To move it to another device, copy this save code and paste it into Load a save code there.</p><textarea id="codeOut" readonly rows="3">${toCode(serial())}</textarea><div class="row"><button class="btn sm" data-x2="copy">Copy save code</button><button class="btn sm alt" data-x2="title">Save and quit to title</button></div>`;
    if (pl.fl.star)
      h += `<div class="ph">New Game+</div><p class="rw">Start the story again with your level, gear, professions, talents and curios. Enemies are stronger, and the world gets a new seed.</p><p class="rw">World seed for the new run</p><select id="ngSeed"><option value="0">A new random seed</option>${SEED_NAME.map((n, i) => (i ? `<option value="${i}">${i}: ${n}${i === pl.seed ? ' (current)' : ''}</option>` : '')).join('')}</select><div class="row"><button class="btn" data-x2="ng">Begin New Game+ ${(pl.ng || 0) + 1}</button></div>`;
  }
  h += `<div class="ph">Load a save code</div><textarea id="codeIn" rows="3" placeholder="Paste a save code here"></textarea><div class="row"><button class="btn sm alt" data-x2="import">Load into slot ${slot}</button></div>`;
  E.set.innerHTML = h;
}
let rebind = null;
function setAct(el) {
  const d = el.dataset;
  if (d.set) {
    if (d.set === 'motion') SET.motion = SET.motion ? 0 : 1;
    else SET[d.set] = SET[d.set] ? 0 : 1;
    saveSet();
    applySet();
    renderSet();
    return;
  }
  if (d.seg) {
    let v = d.v;
    if (d.seg === 'ts' || d.seg === 'zoom') v = +v;
    SET[d.seg] = v;
    saveSet();
    applySet();
    if (d.seg === 'diff') rescaleAll();
    if (d.seg === 'fest' && pl) villageSync();
    if (d.seg === 'layout' || d.seg === 'zoom') {
      resize();
      if (pl) buildBar();
    }
    renderSet();
    return;
  }
  if (d.key) {
    rebind = d.key;
    renderSet();
    return;
  }
  const x = d.x2;
  if (x === 'resetkeys') {
    SET.keys = Object.assign({}, KEYS_DEF);
    saveSet();
    renderSet();
  } else if (x === 'copy') {
    const t = $('#codeOut');
    try {
      navigator.clipboard.writeText(t.value).then(
        () => err('Save code copied'),
        () => {
          t.select();
          err('Select and copy the code');
        }
      );
    } catch (_) {
      t.select();
    }
  } else if (x === 'title') quitToTitle();
  else if (x === 'ng') {
    if (confirmBox('Begin New Game+? Your quest progress resets.')) beginNG();
  } else if (x === 'import') {
    try {
      const sv = fromCode($('#codeIn').value);
      if (!sv || !sv.cls || !CL[sv.cls]) throw 0;
      localStorage.setItem(slotKey(slot), JSON.stringify(sv));
      closePanels();
      E.hud.hidden = true;
      newChar(sv.cls, sv);
      log('Save code loaded.', 'q');
    } catch (_) {
      err("That save code didn't work");
    }
  }
}
let ngArm = -99;
function confirmBox() {
  if (T - ngArm < 4) return true;
  ngArm = T;
  err('Press again to confirm');
  return false;
}
