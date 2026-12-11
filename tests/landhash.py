# Fingerprints the drawing commands of every land's 2D painter (seed 0, fixed randomness). Run before and after a change to a
# painter and compare the two JSON files: equal fingerprints mean the 2D game paints exactly as before.
# Usage (with the game served on :8765): python3 tests/landhash.py out.json
import asyncio,sys,json
from playwright.async_api import async_playwright
OUT=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':1280,'height':800},service_workers='block');pg=await ctx.new_page()
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("localStorage.clear()");await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(1200)
        await pg.click('[data-slot="1"]');await pg.wait_for_timeout(200);await pg.click('[data-cls="knight"]');await pg.wait_for_timeout(800)
        await pg.evaluate("endCut();skipTut();SET.sfx=0;SET.music=0")
        r=await pg.evaluate("""(()=>{const out={};applySeed(0);pl.seed=0;pl.fl.vanish=1;try{genDescent()}catch(e){}
          for(const id of Object.keys(MAPS)){const M=MAPS[id];travel(id);const c=document.createElement('canvas');c.width=M.w;c.height=M.h;
            const L0=JSON.stringify(M.lights||null);let h=2166136261>>>0;const mix=s=>{for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0};
            const real=c.getContext('2d'),fmt=x=>typeof x==='number'?x.toFixed(3):typeof x==='object'?'o':String(x);
            const P=new Proxy(real,{get(t,k){const v=t[k];if(typeof v==='function')return(...a)=>{mix(String(k)+'('+a.map(fmt).join(','));const r=v.apply(t,a);if(r&&r.addColorStop){const ac=r.addColorStop.bind(r);r.addColorStop=(o,cl)=>{mix('stop'+o+cl);ac(o,cl)}}return r};return v},set(t,k,v){mix(String(k)+'='+fmt(v));t[k]=v;return true}});
            const mr=Math.random;let q=12345;Math.random=()=>(q=Math.imul(q,48271)%2147483647&2147483647)/2147483647;M.build(P,M);Math.random=mr;
            out[id]=[h,JSON.stringify(M.lights||null).length,S]}
          travel('over');return out})()""")
        json.dump(r,open(OUT,'w'),indent=0);print(len(r),'lands')
        await b.close()
asyncio.run(main())
