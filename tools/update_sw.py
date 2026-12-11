"""Refresh the offline cache list in sw.js from index.html, and bump its version.
Run from the game folder after adding, removing or changing files:  python3 tools/update_sw.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text()
files = ['./', 'index.html', 'manifest.webmanifest', 'css/game.css', 'icons/icon-192.png', 'icons/icon-512.png'] + re.findall(r'<script src="([^"]+)"', html) + sorted(f'js/gfx3d/{p.name}' for p in (root / 'js/gfx3d').glob('*.js'))
for f in files[1:]:
    assert (root / f).exists(), f'missing file: {f}'
sw = (root / 'sw.js').read_text()
v = int(re.search(r"VERSION='emberfall-sagas-v(\d+)'", sw).group(1)) + 1
sw = re.sub(r"VERSION='emberfall-sagas-v\d+'", f"VERSION='emberfall-sagas-v{v}'", sw)
sw = re.sub(r'const FILES=\[[^\]]*\];', 'const FILES=' + '[' + ', '.join(f'"{f}"' for f in files) + '];', sw)
(root / 'sw.js').write_text(sw)
print(f'sw.js: version emberfall-sagas-v{v}, {len(files)} files')
