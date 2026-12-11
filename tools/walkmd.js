/* Writes WALKTHROUGH.md from data/walkthrough.js (chapters marked later:1 belong to Saga 2 and are left out).
   Run from the repo root: node tools/walkmd.js "Acts 1 to 3" */
const fs = require('fs');
const acts = process.argv[2] || 'Acts 1 to 3';
const WALK = new Function(fs.readFileSync('data/walkthrough.js', 'utf8') + '\nreturn WALK;')();
let o = `# Emberfall Sagas walkthrough: ${acts}\n\nA guide to ${acts} of Emberfall Sagas, chapter by chapter. The same guide is in the game: open the menu and choose **Walkthrough**. Chapters marked *spoiler* give away a surprise.\n\nDirections here are for the original world (seed 0). If your world seed mirrors a land, swap east and west for that land; the in-game walkthrough does this for you.\n`;
for (const c of WALK) {
  if (c.later) continue;
  o += `\n## ${c.t}${c.lv ? ` (${c.lv})` : ''}${c.s ? ' *spoiler*' : ''}\n`;
  let prevBullet = false;
  for (const l of c.l) {
    const b = l.startsWith('- ');
    o += (b && prevBullet ? '' : '\n') + l + '\n';
    prevBullet = b;
  }
}
fs.writeFileSync('WALKTHROUGH.md', o);
