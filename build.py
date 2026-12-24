"""Rakit public/index.html dari berkas di src/ dan fonts/. Jalankan: python3 build.py"""
import base64, os
R = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(R, p), encoding='utf8').read()
h, g, a = rd('src/head.html'), rd('src/game.js'), rd('src/audio.part.js')
g = g.replace('/*TEX*/', rd('src/tex.part.js')).replace('/*PESTA*/', rd('src/pesta.part.js')).replace('/*AWAN*/', rd('src/awan.part.js')).replace('/*KOPDES*/', rd('src/kopdes.part.js')).replace('/*STUMBLE*/', rd('src/stumble.part.js')).replace('/*BULAN*/', rd('src/bulan.part.js')).replace('/*SKIN*/', rd('src/skin.part.js'))
g = g.replace('/*TEX*/', rd('src/tex.part.js')).replace('/*PESTA*/', rd('src/pesta.part.js')).replace('/*AWAN*/', rd('src/awan.part.js')).replace('/*KOPDES*/', rd('src/kopdes.part.js')).replace('/*STUMBLE*/', rd('src/stumble.part.js')).replace('/*VR*/', rd('src/vr.part.js')).replace('/*CERITA*/', rd('src/seru.part.js') + '\n' + rd('src/taman.part.js') + '\n' + rd('src/detektif.part.js') + '\n' + rd('src/tangkas.part.js') + '\n' + rd('src/bantu.part.js') + '\n' + rd('src/cerita.part.js')).replace('/*HIAS*/', rd('src/hias.part.js')).replace('/*SKIN*/', rd('src/skin.part.js'))
assert '/*AUDIO*/' in g and '/*FONTS*/' in h
def ff(name, path, w):
    d = base64.b64encode(open(os.path.join(R, 'fonts', path), 'rb').read()).decode()
    return "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (name, w, d)
fonts = ff('Fredoka', 'fredoka-latin-600-normal.woff2', '500 700') + '\n' + ff('Baloo 2', 'baloo-2-latin-800-normal.woff2', '700 800')
out = h.replace('/*FONTS*/', fonts) + g.replace('/*AUDIO*/', a) + '\n</script>\n</body>\n</html>\n'
open(os.path.join(R, 'public', 'index.html'), 'w', encoding='utf8').write(out)
os.makedirs(os.path.join(R, '.build'), exist_ok=True)
open(os.path.join(R, '.build', 'game.built.js'), 'w', encoding='utf8').write(g.replace('/*AUDIO*/', a))
print('built', len(out))
