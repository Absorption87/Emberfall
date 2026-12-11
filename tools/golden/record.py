"""Golden-master recording of Emberfall: a long scripted playthrough that is fully repeatable.
It records the game state and a screenshot at about 420 checkpoints (every class, every quest, every land
and world seed, bosses, the siege, crafting, saving and loading, the phone layout).

Use it to check that a change behaves the same, or to see exactly what a change altered:
  1. in the game folder:   python3 -m http.server 8000
  2. before your change:   python3 tools/golden/record.py before
  3. after your change:    python3 tools/golden/record.py after
  4. compare:              python3 tools/golden/compare.py before after
Needs Python with Playwright (pip install playwright; playwright install chromium).
Options: --port 8000, --chrome /path/to/chrome (defaults to Playwright's Chromium)."""
import asyncio, json, sys, os, re, argparse
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('--port', default='8000'); ap.add_argument('--chrome', default=None)
A = ap.parse_args()
PORT, OUT = A.port, A.out
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(os.path.dirname(HERE))
os.makedirs(OUT, exist_ok=True)
INIT = open(os.path.join(HERE, 'gm_init.js')).read()
def table_names():
    html = open(os.path.join(GAME, 'index.html')).read(); names = []
    for f in re.findall(r'<script src="([^"]+)"', html):
        for m in re.finditer(r'(?m)^(?:const|let|var)\s+([A-Z][A-Z0-9_]*)\s*=', open(os.path.join(GAME, f)).read()):
            if m.group(1) not in names: names.append(m.group(1))
    return names
NAMES = table_names()
SKIPDATA = {'GLOWC', 'NM', 'OV', 'SHC', 'ENTS', 'E', 'IC', 'AC', 'RU', 'SG', 'TE', 'SNAP'}

DIGEST = r"""(()=>{window.__skipKeys={navC:1,wc:1,mm:1,_cache:1};
 const g=n=>{try{return eval(n)}catch(e){return '<missing>'}};
 const o={T:g('T'),map:g('MAP')&&MAP.id,pl:g('pl'),qs:g('qs'),
  mobs:(g('mobs')||[]).map(m=>[m.id||m.k,m.k,m.x,m.y,m.hp,m.dead,m.lvl]),
  npcs:(g('npcs')||[]).map(n=>[n.id,n.x,n.y]),nodes:(g('nodes')||[]).map(n=>[n.k,n.x,n.y,n.dead]),
  parts:(g('parts')||[]).length,fts:(g('fts')||[]).map(f=>f.s),RU:g('RU'),dayT:g('dayT'),WX:g('WX'),SG:g('SG'),cam:g('cam'),cut:!!g('cut'),
  text:document.body.innerText.replace(/\s+/g,' ').slice(0,6000)};
 return JSON.stringify(__ser(o))})()"""

def datadigest_js():
    names = [n for n in NAMES if n not in SKIPDATA]
    return "(()=>{window.__skipKeys={navC:1,wc:1,mm:1};const o={};for(const n of %s){try{o[n]=__ser(eval(n))}catch(e){o[n]='<missing>'}}return JSON.stringify(o)})()" % json.dumps(names)

async def boot(b, cls='knight', vp=(1280, 800), touch=False):
    ctx = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=touch, is_mobile=touch, device_scale_factor=1)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('PE ' + str(e)[:300]))
    pg.on('console', lambda m: errs.append('C ' + m.text[:300]) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(f'http://localhost:{PORT}/index.html', wait_until='load')
    await pg.evaluate("__step(5)")
    return ctx, pg, errs

class Run:
    def __init__(s, pg, errs, tag):
        s.pg, s.errs, s.tag, s.n, s.res = pg, errs, tag, 0, {}
    async def cp(s, name, js=None, frames=30, shot=False):
        pg = s.pg
        if js:
            try:
                r = await pg.evaluate(js)
            except Exception as e:
                r = 'EXC ' + str(e).split('\n')[0][:300]
            if r is not None: s.res[f'{s.tag}/{s.n:03d}_{name}/ret'] = r
        if frames: await pg.evaluate(f"__step({frames})")
        d = await pg.evaluate(DIGEST)
        key = f'{s.tag}/{s.n:03d}_{name}'
        s.res[key] = d
        if shot:
            await pg.screenshot(path=f'{OUT}/{s.tag}_{s.n:03d}_{name}.png', animations='disabled')
        s.n += 1

NEWCHAR = """(()=>{localStorage.clear();return 1})()"""

async def start_char(pg, cls):
    await pg.evaluate("__step(10)")
    await pg.click('[data-slot="1"]'); await pg.evaluate("__step(5)")
    await pg.click(f'[data-cls="{cls}"]'); await pg.evaluate("__step(5)")

async def main_run(b):
    out = {}
    # ---------- A: data tables at load, title, character creation, intro ----------
    ctx, pg, errs = await boot(b)
    out['data'] = await pg.evaluate(datadigest_js())
    R = Run(pg, errs, 'A')
    await R.cp('title', None, 90, True)
    await start_char(pg, 'knight')
    await R.cp('intro', None, 120, True)
    await R.cp('endcut', "endCut()", 60, True)
    await R.cp('tut', "SET.sfx=0;SET.music=0", 240, True)
    await R.cp('skiptut', "skipTut()", 30)
    # talk to every villager in town, collecting dialog text
    await R.cp('talkall', """(()=>{const t=[];for(const n of [...npcs]){if(['ground','portal'].includes(n.k))continue;pl.x=n.x;pl.y=n.y+20;try{openTalk(n);t.push(n.id+':'+E.dlg.innerText.replace(/\\s+/g,' ').slice(0,400))}catch(e){t.push(n.id+' ERR '+e.message)}closePanels()}return t})()""", 10)
    # first fight in Ashen Hollow with auto-attack and abilities
    await R.cp('fight0', "travel('over');pl.x=1400;pl.y=700;const m=mobs.filter(m=>!m.dead).sort((a,b)=>dist(a,pl)-dist(b,pl))[0];pl.target=m;engage(m);pl.auto=true", 240, True)
    for i in range(6):
        await R.cp(f'abil{i}', f"useAb({i % 4});pl.hp=Math.max(pl.hp,pl.maxhp*.5)", 90)
    await R.cp('loot', "for(const n of [...npcs])if(n.k==='ground'){pl.x=n.x;pl.y=n.y;pickUp(n)}", 30)
    await R.cp('sell', "sellJunk&&sellJunk()", 5)
    # every quest, in order: accept, complete (exercises all quest hooks, couriers, hand-offs)
    await R.cp('lvl5', "pl.lvl=5;stats();pl.hp=pl.maxhp", 10)
    for k in range(0, 200, 8):
        await R.cp(f'quests{k}', f"""(()=>{{const out=[];for(const q of QUESTS.slice({k},{k+8})){{try{{if(!qs[q.id])accept(q);if(cut)endCut();complete(q);if(cut)endCut();out.push(q.id)}}catch(e){{out.push(q.id+' ERR '+e.message)}}}}closePanels();return out}})()""", 20)
        if not await pg.evaluate(f"QUESTS.length>{k+8}"): break
    await R.cp('afterquests', "closePanels();if(cut)endCut();pl.hp=pl.maxhp", 30, True)
    # talents, including the combo column
    await R.cp('talents', "(()=>{pl.lvl=30;stats();const out=[];for(let i=0;i<TIERS.length;i++){try{pickTal(TIER_LV[i]||i,TIERS[i].length>3?3:0);out.push(i)}catch(e){out.push('ERR '+e.message)}}stats();return out})()", 5)
    await R.cp('talpanel', "openPanel(E.tal,renderTal)", 5, True)
    await R.cp('closetal', "closePanels()", 2)
    # professions: learn all, craft every recipe once with the needed materials
    await R.cp('profs', """(()=>{const out=[];for(const p in PROFS){learn(p);pl.prof[p]=300}for(const p in RECIPES)RECIPES[p].forEach((r,i)=>{try{for(const m in r[2])give(stack(m,r[2][m]));(pl.perks=pl.perks||{});craft(p,i,1);out.push(r[0])}catch(e){out.push('ERR '+r[0]+' '+e.message)}});return out.length})()""", 10)
    await R.cp('profpanel', "openPanel(E.prof||$('#prof'),renderProf)", 5, True)
    await R.cp('useitems', """(()=>{closePanels();const out=[];for(const it of [...pl.inv]){if(!it)continue;const I=ITEMS[it.n];if(I&&I.t==='cons'){try{useItem(it);out.push(it.n)}catch(e){out.push('ERR '+it.n)}}}return out})()""", 30)
    await R.cp('bag', "toggleBags()", 5, True)
    await R.cp('closebag', "toggleBags();closePanels()", 2)
    # every land in the original world (seed 0), with time passing and some fighting
    for land in ['over', 'crypt', 'deep', 'sea', 'sky', 'cinder', 'sanc', 'star']:
        await R.cp(f'land_{land}', f"travel('{land}');pl.hp=pl.maxhp", 120, True)
        await R.cp(f'live_{land}', "const m=mobs.filter(m=>!m.dead).sort((a,b)=>dist(a,pl)-dist(b,pl))[0];if(m){pl.x=m.x-50;pl.y=m.y;pl.target=m;engage(m);pl.auto=true}", 600)
        await R.cp(f'rest_{land}', "pl.hp=pl.maxhp;for(let i=0;i<4;i++)useAb(i)", 300, land in ('deep', 'cinder', 'star'))
    # land tools on every tool spot
    await R.cp('tools', """(()=>{const out=[];pl.tools=pl.tools||{};for(const k of Object.keys(TOOLS))pl.tools[k]=1;try{toolsSync()}catch(e){}for(const id of Object.keys(MAPS)){if(MAPS[id].secret)continue;travel(id);for(const n of [...npcs])if(['lightwell','spring','crevice','ledge','cache','dive','seal','rift'].includes(n.k)){try{pl.x=n.x;pl.y=n.y+16;useTool(n);__step(20);out.push(id+':'+n.id+':'+MAP.id);if(MAP.id!==id)travel(id)}catch(e){out.push('ERR '+n.id+' '+e.message)}closePanels();if(cut)endCut()}}return out})()""", 10)
    await R.cp('secrets', """(()=>{const out=[];for(const id of Object.keys(MAPS))if(MAPS[id].secret){travel(id);__step(30);out.push(id+':'+npcs.length+':'+mobs.length)}return out})()""", 10)
    # bosses: stand next to each elite and let the fight run
    for land in ['over', 'deep', 'sea', 'sky', 'cinder', 'star']:
        await R.cp(f'boss_{land}', f"""(()=>{{travel('{land}');const b=mobs.filter(m=>(m.boss||m.elite)&&!m.dead).sort((a,b)=>b.lvl-a.lvl)[0];if(!b)return 'none';pl.x=b.x-60;pl.y=b.y;pl.hp=pl.maxhp;pl.target=b;engage(b);pl.auto=true;return b.k}})()""", 400)
        await R.cp(f'boss2_{land}', "pl.hp=pl.maxhp;for(let i=0;i<4;i++)useAb(i)", 400, True)
    # siege of Hearthmoor
    await R.cp('siege', "(()=>{travel('over');pl.hp=pl.maxhp;try{startSiege()}catch(e){return 'ERR '+e.message}})()", 600, True)
    await R.cp('siege2', "pl.hp=pl.maxhp", 900)
    # the descent beneath the well
    await R.cp('descent', "pl.fl.vanish=1;try{genDescent()}catch(e){};travel('descent');pl.hp=pl.maxhp", 120, True)
    await R.cp('memories', """(()=>{const out=[];for(const n of [...npcs])if(n.k==='memory'||/mem/.test(n.id)){pl.x=n.x;pl.y=n.y+16;try{readMemory(n);out.push(n.id)}catch(e){out.push('ERR '+e.message)}__step(20);if(cut)endCut();closePanels()}return out})()""", 30)
    # every seed: each reshaped land
    for s in range(1, 9):
        await R.cp(f'seed{s}', f"""(()=>{{applySeed({s});pl.seed={s};const out=[];for(const id of SEED_LANDS){{travel(id);__step(10);out.push(id+':'+MAP.fg.g.length+':'+mobs.length+':'+npcs.length)}}return out}})()""", 30, s in (3, 7))
    await R.cp('seed0', "applySeed(0);pl.seed=0;travel('over')", 30)
    # New Game+, saving and loading
    await R.cp('ngplus', "(()=>{if(pl.dead)release();pl.hp=pl.maxhp;try{beginNG()}catch(e){return 'ERR '+e.message};if(cut)endCut()})()", 120, True)
    await R.cp('save', "if(pl.dead)release();pl.hp=pl.maxhp;closePanels();save();quitToTitle()", 60, True)
    await pg.click('[data-slot="1"]')
    await R.cp('load', None, 120, True)
    # panels
    for p, f in [('cur', 'renderCur'), ('book', 'renderBook'), ('ach', 'renderAch'), ('set', 'renderSet'), ('lore', 'renderLore'), ('walk', 'renderWalk')]:
        await R.cp(f'panel_{p}', f"closePanels();openPanel(E.{p},{f})", 5, True)
    await R.cp('end', "closePanels()", 5)
    out.update(R.res); out['errs_A'] = errs
    await ctx.close()

    # ---------- B: every class fights at levels 6 and 24 ----------
    ctx, pg, errs = await boot(b)
    classes = await pg.evaluate("Object.keys(CL)")
    await ctx.close()
    for cls in classes:
        ctx, pg, errs = await boot(b)
        R = Run(pg, errs, 'B_' + cls)
        await start_char(pg, cls)
        await R.cp('made', "endCut();skipTut();SET.sfx=0;SET.music=0", 30)
        await R.cp('f6', "pl.lvl=6;stats();pl.hp=pl.maxhp;pl.x=1400;pl.y=700;const m=mobs.filter(m=>!m.dead).sort((a,b)=>dist(a,pl)-dist(b,pl))[0];pl.target=m;engage(m);pl.auto=true", 60)
        for i in range(8):
            await R.cp(f'a{i}', f"useAb({i % 6});pl.hp=Math.max(pl.hp,pl.maxhp*.4)", 45)
        await R.cp('l24', "pl.lvl=24;stats();for(let i=0;i<TIERS.length;i++)try{pickTal(TIER_LV[i]||i,TIERS[i].length>3?3:(i%3))}catch(e){};stats();travel('sea');pl.hp=pl.maxhp;const m=mobs.filter(m=>!m.dead).sort((a,b)=>dist(a,pl)-dist(b,pl))[0];if(m){pl.x=m.x-50;pl.y=m.y;pl.target=m;engage(m);pl.auto=true}", 60, True)
        for i in range(10):
            await R.cp(f'c{i}', f"useAb({i % 6});pl.hp=Math.max(pl.hp,pl.maxhp*.4)", 40)
        out.update(R.res); out['errs_B_' + cls] = errs
        await ctx.close()

    # ---------- C: phone layout ----------
    ctx, pg, errs = await boot(b, vp=(390, 844), touch=True)
    R = Run(pg, errs, 'C')
    await R.cp('title', None, 30, True)
    await start_char(pg, 'ranger')
    await R.cp('game', "endCut();skipTut();SET.sfx=0", 60, True)
    await R.cp('bag', "toggleBags()", 5, True)
    await R.cp('menu', "closePanels();try{openMenu()}catch(e){}", 5, True)
    out.update(R.res); out['errs_C'] = errs
    await ctx.close()
    return out

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': A.chrome} if A.chrome else {}), args=['--font-render-hinting=none', '--disable-lcd-text'])
        out = await main_run(b)
        await b.close()
    json.dump(out, open(f'{OUT}/digest.json', 'w'), indent=0)
    n = sum(1 for k in out if not k.startswith('errs'))
    errs = {k: v for k, v in out.items() if k.startswith('errs') and v}
    print('checkpoints', n, 'errors', json.dumps(errs)[:1500])

asyncio.run(main())
