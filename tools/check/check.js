// Emberfall code checks. Run from tools/check:  npm install  then  npm run check
//  1. undefined names: anything used that no script declares (catches typos and lost definitions)
//  2. unused names: top-level functions and constants nothing refers to (dead code)
//  3. replaced functions: a script assigning to another script's function (use listen/emit instead)
// The game is plain scripts sharing one global scope, loaded in the order of index.html.
const { Linter } = require('eslint'), acorn = require('acorn'), walk = require('acorn-walk'), globals = require('globals');
const fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2] || '../..');
const order = [...fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const OPTIONAL = new Set(['runBalance', 'runBosses']); // dev tools from tools/balance.js, loaded only with ?sim
const src = {}, ast = {}, declared = {}, home = {};
for (const f of order) {
  src[f] = fs.readFileSync(path.join(dir, f), 'utf8');
  ast[f] = acorn.parse(src[f], { ecmaVersion: 'latest', locations: true });
  const add = (id, st) => {
    if (id.type === 'Identifier') { declared[id.name] = 'writable'; home[id.name] = home[id.name] || { f, line: st.loc.start.line, fn: st.type === 'FunctionDeclaration' }; }
    else if (id.type === 'ArrayPattern') id.elements.forEach(e => e && add(e, st));
    else if (id.type === 'ObjectPattern') id.properties.forEach(p => add(p.value || p.argument, st));
  };
  for (const st of ast[f].body) {
    if (st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration') add(st.id, st);
    else if (st.type === 'VariableDeclaration') st.declarations.forEach(d => add(d.id, st));
  }
}
let problems = 0;
const linter = new Linter();
console.log('1. undefined names');
for (const f of order) {
  const msgs = linter.verify(src[f], { languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...globals.browser, ...declared } }, rules: { 'no-undef': 'error' } });
  for (const m of msgs) { const n = (m.message.match(/'(.+?)'/) || [])[1]; if (OPTIONAL.has(n)) continue; problems++; console.log(`   ${f}:${m.line}  ${m.message}`); }
}
console.log('2. unused top-level names');
const refs = {};
for (const f of order) {
  const own = new Set();
  for (const st of ast[f].body) {
    if (st.type === 'FunctionDeclaration') own.add(st.id);
    if (st.type === 'VariableDeclaration') st.declarations.forEach(d => own.add(d.id));
  }
  walk.full(ast[f], n => { if (n.type === 'Identifier' && !own.has(n)) refs[n.name] = (refs[n.name] || 0) + 1; });
}
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (const [n, h] of Object.entries(home)) if (!refs[n] && !html.includes(n)) { problems++; console.log(`   ${h.f}:${h.line}  ${n}`); }
console.log('3. functions replaced by another script');
for (const f of order) for (const st of ast[f].body) {
  const e = st.type === 'ExpressionStatement' && st.expression;
  if (e && e.type === 'AssignmentExpression' && e.left.type === 'Identifier' && home[e.left.name] && home[e.left.name].fn && home[e.left.name].f !== f) {
    problems++; console.log(`   ${f}:${st.loc.start.line}  ${e.left.name} (defined in ${home[e.left.name].f})`);
  }
}
console.log(problems ? `\n${problems} problem(s)` : '\nall clear');
process.exitCode = problems ? 1 : 0;
