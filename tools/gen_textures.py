"""Buat tekstur detail sendiri (tanpa aset pihak lain) lalu tulis src/tex.part.js. Jalankan: python3 tools/gen_textures.py"""
import numpy as np, io, base64, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = 256
rng = np.random.default_rng(7)
fx = np.fft.fftfreq(N)[:, None] * N; fy = np.fft.fftfreq(N)[None, :] * N
def noise(lo, hi, ax=1.0, ay=1.0):
    """derau yang menyambung di tepi: saring pita frekuensi"""
    f = np.sqrt((fx * ax) ** 2 + (fy * ay) ** 2)
    m = np.exp(-((f - (lo + hi) / 2) / ((hi - lo) / 2 + 1e-6)) ** 2)
    s = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * m).real
    return (s - s.mean()) / (s.std() + 1e-9)
def norm(a, mean=.5, amp=.2):
    a = (a - a.mean()) / (a.std() + 1e-9)
    return np.clip(mean + a * amp, 0, 1)
grass = norm(noise(40, 110, 1, .35) * .9 + noise(14, 40) * .7 + noise(2, 8) * .9, .5, .17)
r1 = noise(3, 14); r2 = noise(10, 40)
rock = norm(-np.abs(r1) * 1.6 + np.abs(r2) * .5 + noise(40, 120) * .35 + noise(1, 4) * .6, .5, .2)
yy = np.arange(N)[:, None] / N * 2 * np.pi
sand = norm(np.sin(yy * 9 + noise(1, 4) * 1.6) * .55 + noise(60, 127) * .9 + noise(3, 9) * .5, .5, .13)
bark = norm(-np.abs(noise(6, 26, 1, .12)) * 1.5 + noise(30, 90, 1, .3) * .5 + noise(1, 4) * .4, .5, .2)
leaf = norm(np.abs(noise(8, 22)) * 1.2 + noise(30, 80) * .6 + noise(2, 6) * .5, .5, .17)
wood = norm(np.sin((np.arange(N)[None, :] / N * 2 * np.pi) * 6 + noise(1, 5, .2, 1) * 2.2) * .6 + noise(30, 100, .15, 1) * .7, .5, .14)
hgt = noise(5, 18) * .7 + noise(18, 60) * .45 + noise(60, 120) * .2
dx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)); dy = (np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0))
k = 1.1; nz = 1 / np.sqrt(1 + (dx * k) ** 2 + (dy * k) ** 2)
nrm = np.stack([-dx * k * nz * .5 + .5, -dy * k * nz * .5 + .5, nz * .5 + .5], -1)
def uri(a, q=72):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
out = '// dibuat oleh tools/gen_textures.py, jangan diubah tangan\nconst TEXD={' + ','.join("%s:'%s'" % (n, uri(a)) for n, a in
    [('grass', grass), ('rock', rock), ('sand', sand), ('bark', bark), ('leaf', leaf), ('wood', wood), ('nrm', nrm)]) + '};\n'
open(os.path.join(R, 'src', 'tex.part.js'), 'w').write(out)
Image.fromarray((np.concatenate([grass, rock, sand, bark, leaf, wood], 1) * 255).astype(np.uint8)).save('/tmp/tex_preview.png')
Image.fromarray((nrm * 255).astype(np.uint8)).save('/tmp/nrm_preview.png')
print(len(out))
