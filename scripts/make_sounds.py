# Sons des nouvelles courses (créations originales, synthèse) — lancé à la main, résultats commités
import numpy as np, wave, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 22050
def note(f, dur, kind):
    t = np.arange(int(SR * dur)) / SR
    if kind == 'bell':   p = [(1, 1, 3.2), (2.0, .45, 5), (3.01, .25, 7), (4.2, .12, 9)]
    elif kind == 'mar':  p = [(1, 1, 9), (4.0, .35, 22), (10, .08, 40)]
    elif kind == 'beep': p = [(1, 1, 0)]
    else:                p = [(1, 1, 2.2), (2.76, .5, 3.5), (5.4, .2, 6)]
    y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-d * t) for m, a, d in p)
    if kind == 'beep': y *= np.minimum(1, np.minimum(t / .01, (dur - t) / .02))
    return y * np.minimum(1, t / .004)
def render(name, seq, total, kind):
    out = np.zeros(int(SR * total))
    for at, f, dur in seq:
        n = note(f, dur, kind); i = int(at * SR); out[i:i + len(n)] += n[:len(out) - i]
    out = out / np.max(np.abs(out)) * .85
    with wave.open(f'{R}/sounds/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
N = lambda s: 440 * 2 ** ((s - 69) / 12)
# Speed : arpège montant « en route » puis réponse plus haute
render('speed', [(0, N(84), 1.2), (.14, N(88), 1.2), (.28, N(91), 1.2), (.42, N(96), 1.6), (.95, N(91), 1), (1.09, N(96), 1.2), (1.23, N(100), 1.6)], 2.9, 'bell')
# Marimba : petite mélodie joyeuse
render('marimba', [(0, N(79), .5), (.16, N(76), .5), (.32, N(84), .5), (.48, N(79), .5), (.64, N(88), .8), (.96, N(84), .5), (1.12, N(91), 1)], 2.2, 'mar')
# Cloche : ding-dong
render('cloche', [(0, N(88), 1.8), (.55, N(84), 2.2)], 2.8, 'tube')
# Court : 3 bips
render('court', [(0, 990, .16), (.22, 990, .16), (.44, 1320, .2)], .7, 'beep')
print('ok')
