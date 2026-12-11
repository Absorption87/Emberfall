/* ---------- Messages to the player: the chat log, errors, banners, toasts, yells. ---------- */
function log(h, cls = 'sys') {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = h;
  E.chat.appendChild(d);
  while (E.chat.children.length > 30) E.chat.firstChild.remove();
}
let errT = 0;
function err(m) {
  E.err.textContent = m;
  E.err.classList.add('on');
  clearTimeout(errT);
  errT = setTimeout(() => E.err.classList.remove('on'), 900);
}
function banner(t, s) {
  E.bt.textContent = t;
  E.bs.textContent = s || '';
  E.bn.classList.remove('on');
  void E.bn.offsetWidth;
  E.bn.classList.add('on');
}
const rc = it => RAR[it.r || 1].c;
const link = it => `<span style="color:${rc(it)}">[${esc(dispName(it))}]</span>`;
const dispName = it => it.n + (it.rein ? ` +${it.rein}` : '');
function yell(who, m) {
  log(`<b>${who} yells:</b> ${m}`, 'yell');
}
let toastT = 0;
function toast(t, s) {
  const el = $('#toast');
  el.innerHTML = `<b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}`;
  el.hidden = false;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => (el.hidden = true), 4200);
}
