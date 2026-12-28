# Prolonga la corteza del taller hasta el arco, donde la pared tejida asomaba en escalones. Se corre una vez, después de taller.py taller.
# Guarda el render original en salida/originales y siempre parte de él.
import os, shutil
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
D = 'salida/'; O = D + 'originales/'; os.makedirs(O, exist_ok=True)
for n in ('taller.png', 'taller.luz.png'):
    if not os.path.exists(O + n): shutil.copy2(D + n, O + n)
im = np.array(Image.open(O + 'taller.png').convert('RGBA')); H, W = im.shape[:2]
luz_im = Image.open(O + 'taller.luz.png'); luz = np.array(luz_im); F = luz.shape[0] // H
assert luz.shape[0] == F * H and luz.shape[1] == W, (luz.shape, im.shape)
# centro del arco (x, y) en píxeles del render
P = np.array([(150, 345), (250, 300), (330, 255), (450, 225), (560, 195), (700, 180), (900, 180), (1050, 180), (1200, 190), (1300, 210), (1400, 250), (1480, 300), (1560, 345)], float) * 1.2033 + [300, 0]
r, g, b = (im[..., k].astype(int) for k in range(3))
mx = np.maximum(im[..., :3].max(2), 1).astype(float); sat = (mx - im[..., :3].min(2)) / mx; tono = g / np.maximum(r, 1)
# medido en el render: pared sat 0,49 y g/r 0,70; corteza sat 0,38 y g/r 0,74; centro de flor sat 0,70 y g/r 0,81
filtra = lambda m, t: np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(t))) > 0
pared = filtra((sat > .425) & (tono < .765) & (b < g), 5)
planta = filtra((g > r + 4) | ((sat > .55) & (tono > .77)) | (b > g + 6) | (im[..., :3].min(2) > 112), 3)
llena = np.zeros((H, W), bool); inicio = np.zeros(W, int)
for x in range(int(P[0, 0]), int(P[-1, 0])):
    arco = int(np.interp(x, P[:, 0], P[:, 1])); tope = max(0, arco - int(np.interp(x, [840, 1000, 1700, 1850], [135, 88, 88, 135])))  # alto máximo de la franja, mayor donde el arco cae
    ys = np.nonzero(pared[tope:arco, x])[0] + tope
    if len(ys) < 2: continue
    inicio[x] = ys[0]; llena[ys[0]:ys[-1] + 1, x] = True
# el escalón es recto: se toma el inicio más alto de cada vecindad para no dejar restos
for x in np.nonzero(inicio)[0]:
    v = inicio[max(0, x - 6):x + 7]; y0 = v[v > 0].min() - 4; llena[y0:inicio[x], x] = True; inicio[x] = min(inicio[x], y0) if y0 > 0 else inicio[x]
borde = np.array(Image.fromarray((planta * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3))) > 0
llena &= ~borde
print('pixeles retocados', int(llena.sum()), 'columnas', int((inicio > 0).sum()))
a = np.array(Image.fromarray((llena * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1))).astype(float)[..., None] / 255
ys, xs = np.nonzero(a[..., 0] > 0)
ini = np.interp(xs, np.nonzero(inicio)[0], inicio[inicio > 0]).astype(int)
fuente = np.clip(ini - 3 - np.abs(ys - ini), 0, H - 1)       # espejo vertical: las tablas son verticales y casan solas
k = a[ys, xs]
sal = im.astype(float); sal[ys, xs, :3] = sal[ys, xs, :3] * (1 - k) + im[fuente, xs, :3] * k
lz = luz.astype(float); sombra = 1 - 0.3 * np.clip((ys - ini) / 45, 0, 1)
for f in range(F):
    v = luz[fuente + f * H, xs].astype(float); s = sombra if luz.ndim == 2 else sombra[:, None]; kk = k[:, 0] if luz.ndim == 2 else k
    n = v * s
    if luz.ndim == 3 and luz.shape[2] == 4: n[:, 3] = v[:, 3]
    lz[ys + f * H, xs] = lz[ys + f * H, xs] * (1 - kk) + n * kk
Image.fromarray(sal.round().astype('uint8')).save(D + 'taller.png'); Image.fromarray(lz.round().astype(luz.dtype)).save(D + 'taller.luz.png')
