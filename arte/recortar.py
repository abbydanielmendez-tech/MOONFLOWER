"""Recorta de su foto a cada muñeco tejido por Moonflower y lo deja listo para vivir en su mundo.

    python recortar.py            todos los de fotos/recortes.json
    python recortar.py kuromi     solo ese

Para un personaje nuevo: poner la foto en fotos/<id>.png y su contorno, dibujado a mano alzada y en pixeles de la foto,
en fotos/recortes.json. No hace falta que el contorno sea exacto: el borde fino lo busca el programa siguiendo las fibras.
El muñeco no se redibuja: cada puntada es la de la foto. Lo único que se agrega es de dónde le llega la luz.

Necesita numpy, Pillow y opencv-python-headless (solo para esto; el sitio no los usa).
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
FOTOS, SALIDA = os.path.join(AQUI, 'fotos'), os.path.join(AQUI, 'salida')
K = 2  # se trabaja al doble, para que la orilla quede suave
CIELO, ALTO = np.array([.72, .80, .88]), np.array([.92, .84, .68])  # la luz del día del sitio (src/mundo/luz.ts)

lin = lambda x: np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055)
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
desenfoca = lambda x, s: cv2.GaussianBlur(x, (0, 0), s, borderType=cv2.BORDER_REPLICATE)


def guiado(I, p, r, eps):
    """Filtro guiado en color: lleva la máscara a los bordes verdaderos de la imagen."""
    caja = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1), borderType=cv2.BORDER_REFLECT)
    mI, mp = caja(I), caja(p)
    cov = np.stack([caja(I[..., k] * p) - mI[..., k] * mp for k in range(3)], -1)
    S = np.empty(I.shape[:2] + (3, 3), I.dtype)
    for i in range(3):
        for j in range(3):
            S[..., i, j] = caja(I[..., i] * I[..., j]) - mI[..., i] * mI[..., j] + (eps if i == j else 0)
    a = np.linalg.solve(S, cov[..., None])[..., 0]
    b = mp - (a * mI).sum(-1)
    return (caja(a) * I).sum(-1) + caja(b)


def recortar(n, d):
    foto = cv2.imread(os.path.join(FOTOS, n + '.png'))
    h, w = foto.shape[:2]
    banda = d.get('banda', 9)
    m = np.zeros((h, w), np.uint8)
    for p in d['contornos']:
        cv2.fillPoly(m, [np.round(np.array(p)).astype(np.int32)], 1)
    for p in d.get('huecos', []):
        cv2.fillPoly(m, [np.round(np.array(p)).astype(np.int32)], 0)
    aro = np.zeros_like(m)
    if 'aro' in d:                          # argolla: se conoce su forma, no hay que adivinarla
        x, y, r1, r0 = d['aro']
        cv2.circle(aro, (round(x), round(y)), round(r1), 1, -1), cv2.circle(aro, (round(x), round(y)), round(r0), 0, -1)
        m |= aro
    disco = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    dentro, fuera = cv2.erode(m, disco(banda)), cv2.dilate(m, disco(banda))
    g = np.where(m > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    g[dentro > 0], g[fuera == 0] = cv2.GC_FGD, cv2.GC_BGD
    for p in d.get('huecos', []):
        cv2.fillPoly(g, [np.round(np.array(p)).astype(np.int32)], cv2.GC_BGD)
    if d.get('mezclilla'):                  # la tela azul que asoma entre los brazos nunca es del muñeco
        v = cv2.GaussianBlur(foto, (0, 0), 1).astype(int)
        g[(v[..., 0] - v[..., 2] > 16) & (v.sum(-1) > 90) & (v.sum(-1) < 440) & (cv2.erode(m, disco(banda + 9)) == 0)] = cv2.GC_BGD
    for p in d.get('fijo', []):
        cv2.fillPoly(g, [np.round(np.array(p)).astype(np.int32)], cv2.GC_FGD)
    cv2.setRNGSeed(7)
    cv2.grabCut(cv2.bilateralFilter(foto, 5, 24, 5), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    f = ((g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)).astype(np.uint8)
    f = cv2.morphologyEx(cv2.morphologyEx(f, cv2.MORPH_OPEN, disco(1)), cv2.MORPH_CLOSE, disco(2))
    k, et, est, _ = cv2.connectedComponentsWithStats(f)
    for i in range(1, k):
        if est[i, cv2.CC_STAT_AREA] < 160:
            f[et == i] = 0
    f |= aro
    # ---- orilla con sus fibras, al doble de tamaño ----
    G = cv2.resize(foto, None, fx=K, fy=K, interpolation=cv2.INTER_LANCZOS4)
    G = cv2.fastNlMeansDenoisingColored(G, None, 2.2, 3, 5, 11)      # quita el grano de la compresión, no la puntada
    I = G[..., ::-1].astype(np.float32) / 255
    F = cv2.resize(f.astype(np.float32), None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC).clip(0, 1)
    A = guiado(I.astype(np.float64), desenfoca(F, 1.1).astype(np.float64), d.get('radio', 5), 2.5e-4)
    A = suave(.30, .86, A)
    lejos = cv2.distanceTransform((F < .5).astype(np.uint8), cv2.DIST_L2, 5)
    hondo = cv2.distanceTransform((F >= .5).astype(np.uint8), cv2.DIST_L2, 5)
    A = np.where(hondo > 9, 1, A * suave(9, 3, lejos))
    A[A < .03] = 0
    # el color de la orilla se trae de adentro, para no arrastrar nada del fondo
    P = (suave(1.5, 5, hondo) + 1e-5)[..., None]
    C, falta = I * P, P.copy()
    for s in (2, 4, 9, 20):
        c, q = desenfoca((I * P).astype(np.float32), s), desenfoca(P[..., 0].astype(np.float32), s)[..., None]
        k_ = np.clip(1 - falta, 0, 1)
        C, falta = C + (c / np.maximum(q, 1e-4) * k_ * np.clip(q * 6, 0, 1)), falta + k_ * np.clip(q * 6, 0, 1)
    C = C / np.maximum(falta, 1e-4)
    C = np.where(A[..., None] > .995, I, C * (1 - .25) + .25 * np.minimum(I, C * 1.15))
    # ---- volumen: el muñeco se infla desde su silueta y las puntadas ponen el relieve fino ----
    lum = desenfoca((C @ np.array([.2126, .7152, .0722])).astype(np.float32), .8)
    llena = cv2.morphologyEx((A > .5).astype(np.uint8), cv2.MORPH_CLOSE, disco(5))
    D = cv2.distanceTransform(cv2.copyMakeBorder(llena, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0), cv2.DIST_L2, 5)[1:-1, 1:-1]
    R = d.get('grueso', .16) * h * K
    H = np.sqrt(np.clip(1 - (1 - np.clip(D / R, 0, 1)) ** 2, 0, 1)) * R
    H = desenfoca(H.astype(np.float32), 7)
    fino = desenfoca(lum - desenfoca(lum, 7), .7) * 26
    gx, gy = cv2.Sobel(H + fino, cv2.CV_32F, 1, 0, ksize=3, scale=1 / 8), cv2.Sobel(H + fino, cv2.CV_32F, 0, 1, ksize=3, scale=1 / 8)
    N = np.dstack([-gx, gy, np.ones_like(gx)])                       # x a la derecha, y hacia arriba, z hacia quien mira
    N /= np.linalg.norm(N, axis=2, keepdims=True)
    luz = lambda v: np.maximum(N @ (np.array(v) / np.linalg.norm(v)), 0)
    # la foto ya trae su propia sombra: de día se toca poco; al atardecer y de noche la luz entra de lado
    dia = .74 + .42 * luz((-.35, .75, .6))
    bajo = .10 + 1.05 * luz((-.86, .16, .42)) ** 1.25
    luna = .30 + .95 * luz((.6, .5, .5)) ** 1.2
    # ---- color sin la luz del día: al encenderla en el sitio, el muñeco se ve como en su foto ----
    y = lin(C) * np.array(d.get('luz', (1, 1, 1)))
    y = np.clip(y * d.get('exp', 1), 0, .985)
    x = (-(1.25 - y) + np.sqrt((1.25 - y) ** 2 + 1.25 * y)) / .625
    col = np.clip(x / (CIELO + ALTO * .98), 0, 1)
    ys, xs = np.where(A > .03)
    y0, y1, x0, x1 = max(ys.min() - 4, 0), min(ys.max() + 5, h * K), max(xs.min() - 4, 0), min(xs.max() + 5, w * K)
    if d.get('al_ras'):                     # lo que la foto corta abajo se queda cortado: lo tapa el suelo
        y1 = h * K
    q = lambda v: (np.clip(v, 0, 1) * 255 + .5).astype(np.uint8)
    rgba, a = np.dstack([q(srgb(col)), q(A)])[y0:y1, x0:x1], A[y0:y1, x0:x1]
    Image.fromarray(rgba, 'RGBA').save(os.path.join(SALIDA, f'm-{n}.png'))
    relieve = np.clip(H / R, 0, 1)
    M = [np.sqrt(np.clip(v, 0, 8) / 8) for v in (dia, bajo, luna)]
    M = [np.where(a > .01, v[y0:y1, x0:x1], .35) for v in M] + [relieve[y0:y1, x0:x1]]
    Image.fromarray(q(np.vstack(M)), 'L').save(os.path.join(SALIDA, f'm-{n}.luz.png'))
    H_, W_ = rgba.shape[:2]
    # el ancla va entre los pies: el centro de lo que toca el suelo
    pie = a[int(H_ * .93):].sum(0)
    ax = float((pie * np.arange(W_)).sum() / pie.sum() / W_) if 'ancla' not in d else d['ancla'][0]
    json.dump({'w': W_, 'h': H_, 'ax': round(ax, 4), 'ay': d['ancla'][1] if 'ancla' in d else .985, 'u': H_, 'r': 1}, open(os.path.join(SALIDA, f'm-{n}.json'), 'w'))
    return W_, H_


if __name__ == '__main__':
    todos = json.load(open(os.path.join(FOTOS, 'recortes.json'), encoding='utf8'))
    for n in sys.argv[1:] or todos:
        print(n, *recortar(n, todos[n]), flush=True)
