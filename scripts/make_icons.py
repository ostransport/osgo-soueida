# Génère les icônes des 3 applis (web + Android) à partir de icons/icon.svg — lancé à la main, résultats commités
import re, subprocess, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(f'{R}/icons/icon.svg').read()
inner = re.search(r'<rect[^>]*/>(.*)</svg>', src, re.S).group(1)
APPS = {'go': ('url(#lava)', '#ffffff'), 'driver': ('#0a1128', '#7df9ff'), 'store': ('#0f5a3a', '#ffffff'), 'fleet': ('#1d3fbf', '#ffffff')}
def png(svg, out, size):
    p = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), '-o', out], input=svg.encode(), check=True)
LAVA = '<defs><linearGradient id="lava" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c2ff"/><stop offset="1" stop-color="#00f5d4"/></linearGradient></defs>'
for app, (bg, fg) in APPS.items():
    body = (LAVA if 'url(' in bg else '') + inner.replace('#ffffff', fg)
    full = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="{bg}"/>{body}</svg>'
    mask = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 640 640"><rect x="-64" y="-64" width="640" height="640" fill="{bg}"/>{body}</svg>'
    fgnd = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-136 -136 784 784">{body}</svg>'
    open(f'{R}/icons/{app}.svg', 'w').write(full)
    png(full, f'{R}/icons/{app}-192.png', 192); png(full, f'{R}/icons/{app}-512.png', 512); png(mask, f'{R}/icons/{app}-maskable-512.png', 512)
    res = f'{R}/app-android/flavors/{app}/res'
    for d, (s, f) in {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216), 'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}.items():
        os.makedirs(f'{res}/mipmap-{d}', exist_ok=True)
        png(full, f'{res}/mipmap-{d}/ic_launcher.png', s)
        circ = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="256" fill="{bg}"/><g transform="translate(256 256) scale(.86) translate(-256 -256)">{body}</g></svg>'
        png(circ, f'{res}/mipmap-{d}/ic_launcher_round.png', s)
        png(fgnd, f'{res}/mipmap-{d}/ic_launcher_foreground.png', f)
    os.makedirs(f'{res}/values', exist_ok=True)
    open(f'{res}/values/ic_launcher_background.xml', 'w').write(f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">{"#00a8e8" if "url(" in bg else bg}</color>\n</resources>\n')
print('ok')
