# personajes.py: los personajes reales de Moonflower, tejidos con tejido.py.
# Frente = -Y, arriba = Z, apoyados en z = 0. Uso: python personajes.py [nombre ...]
from tejido import *

NEGRO, CREMA, BLANCO = c('#1d1a1e'), c('#f1e6d2'), c('#f3efe8')
ROJO, MOST, ROSA, MALVA, LILA, ORO = c('#a92531'), c('#d68f2c'), c('#e58f95'), c('#a4637f'), c('#b795cc'), c('#e3b93f')


def rubor(k, P, centros, r, col, f=.6):
    for q in centros:
        d = np.linalg.norm(P - np.asarray(q), axis=1)
        k = mezcla(k, col, f * (1 - suave(r * .4, r, d)))
    return k


def miembro(pts, r0, r1, w, col, ant=None, **kw):
    """Brazo o pata: r0 es el arranque (primer punto) y r1 la punta redonda."""
    L = np.linalg.norm(np.diff(curva(pts), axis=0), axis=1).sum()
    perfil = [(.001, 0), (r1 * .72, r1 * .22), (r1, r1 * .85), ((r0 + r1) / 2, L * .6), (r0, L * .9), (r0 * .8, L)]
    return revol(perfil, w, col, cadena(T(esc=(1, 1, 1 / L)), por_curva(pts[::-1])), **kw)


def bordado(lista, r, col, **kw):
    return hebras([(curva(p, 14), r, col) for p in lista], cabos=2, vuelta=7, **kw)


def pompon(pos, r, col=BLANCO, n=2600, g=.035):
    """Bola de lana cortada: puro pelo."""
    d = RNG.normal(size=(n, 3))
    d /= np.linalg.norm(d, axis=1)[:, None]
    j = d + RNG.normal(0, .28, (n, 3))
    P = np.stack([d * .15, (d * .4 + j * .3), (d * .5 + j * .55) * RNG.uniform(.8, 1.1, (n, 1))], 1) * r + pos
    hebras([(p, r * g, col * k) for p, k in zip(P, RNG.uniform(.85, 1.05, n))], seg=4, cabos=1, rel=0)


def gorro(pos, r, w, rot=(0, 0, 0), lado=1):
    """Gorrito navideño de las bolitas reales: cono caído, ribete blanco y pompón."""
    t = T(pos, rot)
    pts = [(0, 0, 0), (.02 * lado, 0, r * .75), (lado * r * .5, 0, r * 1.35), (lado * r * 1.25, -.01, r * 1.15)]
    L = np.linalg.norm(np.diff(curva(pts), axis=0), axis=1).sum()
    revol([(r, 0), (r * .93, L * .2), (r * .62, L * .55), (r * .3, L * .85), (.02, L)], w, ROJO, cadena(T(esc=(1, 1, 1 / L)), por_curva(pts), t))
    a = np.linspace(0, TAU, 60)
    for q in (0, 1):
        revol([(r * .17, 0), (r * .19, .5), (r * .17, 1)], w * 1.1, BLANCO, cadena(
            lambda p: np.stack([(r * 1.02 + p[:, 0]) * np.cos(p[:, 2] * np.pi + q * np.pi), (r * 1.02 + p[:, 0]) * np.sin(p[:, 2] * np.pi + q * np.pi), p[:, 1]], 1), t),
            h=w * .9 / (np.pi * r), pelo=2.2)
    pompon(t(np.array([[lado * r * 1.42, -.01, r * 1.02]]))[0], r * .42)


# ---------- pingüinito ----------
def pinguino(gesto=0):
    w, AZUL = .0265, c('#78aecd')
    revol([(.001, .07), (.13, .075), (.2, .13), (.225, .24), (.2, .38), (.15, .5), (.115, .57), (.1, .6)], w,
          lambda P, u, v: mezcla(np.broadcast_to(AZUL, P.shape), CREMA, (P[:, 1] + .5 * np.abs(P[:, 0]) < .0) & (P[:, 2] > .125)))

    def cara(P, u, v):
        k = np.broadcast_to(CREMA, P.shape)
        k = mezcla(k, AZUL, ((P[:, 1] < 0) & (P[:, 2] > .815 + 1.1 * np.abs(P[:, 0]))) | (P[:, 1] > .05))
        return rubor(k, P, [(-.125, -.14, .675), (.125, -.14, .675)], .06, c('#e79a94'))
    revol([(r, z + .73) for r, z in esfera(.205, .98)], w, cara)
    revol([(.224, .835), (.226, .885), (.212, .95), (.165, 1.01), (.09, 1.045), (.001, 1.055)], w, lambda P, u, v: mezcla(np.broadcast_to(ROJO, P.shape), MOST, v < .28), T(pos=(0, .02, .01), rot=(-7, 0, 0)))
    for s in (-1, 1):
        def oreja(u, v, s=s):
            a = (u - .5) * 1.25 * (1 - .45 * v ** 3) * s
            return np.stack([s * (.223 + .018 * np.sin(v * 3)) * np.cos(a), .03 + .215 * np.sin(a), .86 - v * .27], 1)
        lamina(oreja, 9, 10, ROJO)
        ojo((s * .093, -.178, .765), .029, (s * .45, -1, .1))
        g = gesto if s < 0 else 0
        miembro([(s * .12, -.005, .52), (s * (.215 + .03 * g), -.03, .44 + .12 * g), (s * (.285 + .06 * g), -.05, .34 + .32 * g)], .05, .06, w, AZUL)
        miembro([(s * .1, .0, .17), (s * .118, -.02, .11), (s * .128, -.05, .055)], .075, .07, w, AZUL)
    revol([(.001, 0), (.052, .012), (.05, .04), (.032, .068), (.001, .08)], w * .85, MOST, cadena(T(esc=(1.2, .82, 1)), T(rot=(96, 0, 0), pos=(0, -.188, .715))))


# ---------- gatitos ----------
def gatito(base, manchas, con_gorro=True, lado=1, bigote=c('#4a3a36')):
    w, R, z = .034, .33, .315
    pica = lambda P: RNG.uniform(size=len(P)) < 0

    def piel(P, u, v):
        k = np.broadcast_to(base, P.shape)
        if manchas is not None:
            for q, r in (((.12, -.2, .56), .15), ((-.24, -.02, .5), .13), ((.3, .05, .3), .13)):
                k = mezcla(k, manchas, np.linalg.norm(P - np.array(q), axis=1) < r)
        return rubor(k, P, [(-.2, -.24, .22), (.2, -.24, .22)], .09, ROSA, .75)
    revol([(r, q + z) for r, q in esfera(R, .92)], w, piel, T(esc=(1.06, .95, 1)))
    for s in (-1, 1):
        t = T(pos=(s * .215, -.02, .5), rot=(8, s * 24, 0))
        revol([(.105, 0), (.085, .05), (.05, .11), (.001, .16)], w * .9, manchas if (manchas is not None and s > 0) else base, cadena(T(esc=(1, .5, 1)), t))
        revol([(.062, .0), (.045, .05), (.001, .1)], w * .8, ROSA, cadena(T(esc=(1, .3, 1)), T(pos=(0, -.045, .015)), t), pelo=.5)
        ojo((s * .155, -.262, .3), .047, (s * .45, -1, .05))
        bordado([[(s * (.2 + .0 * i), -.268, .235 - i * .032), (s * .27, -.235, .24 - i * .042), (s * .325, -.17, .25 - i * .055)] for i in range(3)], .0055, bigote)
    bordado([[(-.028, -.318, .262), (0, -.33, .258), (.028, -.318, .262)], [(-.02, -.322, .25), (0, -.332, .246), (.02, -.322, .25)], [(-.01, -.326, .238), (.01, -.326, .238)]], .009, c('#e07f8d'))
    bordado([[(0, -.327, .235), (-.02, -.327, .212), (-.05, -.318, .215)], [(0, -.327, .235), (.02, -.327, .212), (.05, -.318, .215)]], .0055, bigote)
    if con_gorro:
        gorro((-.03 * lado, .02, .565), .185, .031, (-6, -13 * lado, 0), lado)


# ---------- perritos ----------
def perrito(base, lado=1, con_gorro=True):
    w, R, z = .034, .33, .315
    CEJA = c('#cf8527')
    revol([(r, q + z) for r, q in esfera(R, .92)], w, lambda P, u, v: rubor(np.broadcast_to(base, P.shape), P, [(-.225, -.22, .24), (.225, -.22, .24)], .08, MALVA, .75), T(esc=(1.06, .95, 1)))
    revol([(.001, -.09), (.1, -.075), (.15, -.02), (.135, .05), (.08, .1), (.001, .115)], w * .92, CEJA, cadena(T(esc=(1.12, .72, .95)), T(pos=(0, -.275, .185), rot=(6, 0, 0))))
    revol([(.001, 0), (.04, .012), (.05, .035), (.03, .06), (.001, .068)], w * .62, NEGRO, cadena(T(esc=(1.15, .7, 1)), T(pos=(0, -.388, .2), rot=(8, 0, 0))), pelo=.5)
    bordado([[(0, -.392, .2), (0, -.392, .165)], [(0, -.39, .165), (-.03, -.385, .145), (-.062, -.368, .152)], [(0, -.39, .165), (.03, -.385, .145), (.062, -.368, .152)]], .007, NEGRO)
    for s in (-1, 1):
        ojo((s * .15, -.272, .325), .052, (s * .42, -1, .05))
        bordado([[(s * .105, -.285, .42), (s * .135, -.27, .445), (s * .17, -.25, .445)], [(s * .108, -.29, .408), (s * .138, -.276, .432), (s * .172, -.255, .432)]], .011, CEJA)

        def oreja(u, v, s=s):
            e = 1 - .62 * v ** 1.6
            q = .5 + (u - .5) * e
            return np.stack([s * (.13 + .21 * q + .07 * v), .02 - .06 * q - .2 * np.sin(v * 1.7) + .05 * v, .615 - .13 * q - .2 * v ** 1.3 + .05 * np.sin(v * 3)], 1)
        lamina(oreja, 8, 8, base * .92)
    if con_gorro:
        gorro((-.02 * lado, .02, .57), .18, .031, (-6, -12 * lado, 0), lado)


# ---------- palomita ----------
def paloma(ala=0.0):
    w = .027
    revol([(.001, 0), (.09, .02), (.155, .1), (.17, .2), (.135, .32), (.1, .42), (.125, .5), (.128, .56), (.09, .63), (.001, .665)], w, lambda P, u, v: rubor(np.broadcast_to(BLANCO, P.shape), P, [(-.085, -.1, .505), (.085, -.1, .505)], .04, ROSA, .5),
          cadena(T(pos=(0, 0, .1)), lambda p: p + np.stack([0 * p[:, 0], -.09 * suave(.25, .7, p[:, 2]), 0 * p[:, 0]], 1)))
    for s in (-1, 1):
        def alita(u, v, s=s):
            # u a lo ancho (plumas), v del hombro a la punta
            e = v * .46
            an = (.2 * np.sin(np.pi * (v * .82 + .16)) ** .7 + .03)
            z = .40 + e * (.42 + .75 * ala) - (u * an * (1.1 + .25 * np.sin(u * 0 + v * 9) * 0)) - .05 * v ** 2
            return np.stack([s * (.085 + e * (1 - .35 * ala)), -.03 + .05 * np.sin(v * 3) + .02 * np.cos(u * 14), z], 1)
        lamina(alita, 9, 17, BLANCO, borde=lambda u, v: u < 1 - .22 * (np.abs(np.sin(v * 13)) < .35))
        ojo((s * .068, -.196, .675), .023, (s * .6, -1, .1))
        miembro([(s * .05, -.03, .12), (s * .055, -.06, .06), (s * .06, -.1, .03)], .02, .03, w * .75, ORO)
    lamina(lambda u, v: np.stack([(u - .5) * (.1 + .3 * v), .1 + .2 * v, .17 - .05 * v + .02 * np.cos(u * 18)], 1), 12, 9, BLANCO)
    revol([(.027, 0), (.018, .03), (.001, .062)], w * .6, ORO, T(pos=(0, -.212, .645), rot=(100, 0, 0)), pelo=.4)
    for x, z in ((-.05, .33), (.055, .27), (-.01, .2)):
        y = -.03 - math.sqrt(max(.165 ** 2 - x * x, 0)) - .012
        bordado([[(x + .028 * math.cos(a), y, z + .028 * math.sin(a)), (x, y - .006, z), (x - .028 * math.cos(a), y, z - .028 * math.sin(a))] for a in (0, 1.05, 2.1)], .006, ORO)


PERSONAJES = {
    # nombre: (función, alto del cuadro, aspecto, centro z, pixeles)
    'p-pinguino': (pinguino, 1.14, .74, .5, 520),
    'p-gatito-crema': (lambda: gatito(c('#f2e8d8'), c('#e2ad45'), lado=1), 1.06, 1.0, .46, 460),
    'p-gatito-arena': (lambda: gatito(c('#a98f76'), None, lado=-1), 1.06, 1.0, .46, 460),
    'p-perrito-chocolate': (lambda: perrito(c('#4a2a20'), lado=1), 1.06, 1.05, .46, 460),
    'p-perrito-carbon': (lambda: perrito(c('#2a272d'), lado=-1), 1.06, 1.05, .46, 460),
    'p-paloma': (paloma, 1.0, 1.35, .42, 440),
}

if __name__ == '__main__':
    pruebas = '--prueba' in sys.argv
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or PERSONAJES:
        f, alto, asp, cz, px = PERSONAJES[n]
        limpiar(), semilla(5)
        f(), pelusa()
        camara((0, 0, cz), alto, asp)
        calcular(n, px * (.7 if pruebas else 1), asp, 24 if pruebas else 34, prueba=pruebas)
