"""Bundle the game into one self-contained HTML file (handy for sharing as a single attachment).
Run from the game folder:  python3 tools/build_single.py   ->  writes emberfall-single.html"""
import re,base64,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
css=(root/'css/game.css').read_text()
html=html.replace('<link rel="stylesheet" href="css/game.css">','<style>\n'+css+'\n</style>')
icon='data:image/png;base64,'+base64.b64encode((root/'icons/icon-192.png').read_bytes()).decode()
html=html.replace('<link rel="manifest" href="manifest.webmanifest">','').replace('href="icons/icon-192.png"','href="'+icon+'"')
def inline(m):
    src=(root/m.group(1)).read_text().replace('</script','<\\/script')
    return '<script>/* '+m.group(1)+' */\n'+src+'\n</script>'
html=re.sub(r'<script src="([^"]+)"></script>',inline,html)
(root/'emberfall-single.html').write_text(html)
print('wrote emberfall-single.html',len(html)//1024,'KB')
