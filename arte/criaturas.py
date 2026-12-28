# criaturas.py: habitantes originales del valle y del rincón lila, inspirados en la fauna de Costa Rica.
# Son diseños propios de este mundo. Frente = -Y, arriba = Z, apoyados en z = 0.
from taller import *

TEAL, AGUA_, LIMA, RIO = c('#2f8f93'), c('#8fd0cf'), c('#b9d98a'), c('#5f86a8')
NUTRIA, NUTRIA2 = c('#8a5f45'), c('#e7cfae')
BRASA, BRASA2, CENIZA = c('#d9562b'), c('#f2a03c'), c('#5a4a52')
NOCHE, UVA, LAVANDA, ROSA2 = c('#3a2750'), c('#6b4a92'), c('#c3a6e0'), c('#f0b9cf')


def liso(col):
    return lambda P, u, v: np.broadcast_to(col, P.shape)


def boca(y, z, a=.03, col=c('#4a2f33'), r=.0055):
    bordado([[(-a, y + .004, z + a * .35), (-a * .5, y - .003, z - a * .1), (0, y - .002, z + a * .22)], [(0, y - .002, z + a * .22), (a * .5, y - .003, z - a * .1), (a, y + .004, z + a * .35)]], r, col)


def bufanda(z, r, w, col, col2, esc=(1, 1, 1), punta=.2, lado=1):
    """Bufanda tejida: un aro y una punta que cae."""
    a = np.linspace(0, TAU, 60)
    for q in (0, 1):
        revol([(.03, 0), (.036, .5), (.03, 1)], w, lambda P, u, v: mezcla(np.broadcast_to(col, P.shape), col2, np.floor(v * 7) % 2 == 0),
              lambda p, q=q: np.stack([(r + p[:, 0]) * np.cos(p[:, 2] * np.pi + q * np.pi) * esc[0], (r + p[:, 0]) * np.sin(p[:, 2] * np.pi + q * np.pi) * esc[1], z + p[:, 1]], 1), h=w * .9 / (np.pi * r))
    lamina(lambda u, v: np.stack([lado * (r * .45 + (u - .5) * .085 + .03 * v), -r * esc[1] - .035 - .025 * np.sin(v * 2.6), z - v * punta], 1), 5, max(6, round(punta / (w * .9))),
           lambda P, u, v: mezcla(np.broadcast_to(col, P.shape), col2, np.floor(v * 6) % 2 == 0))


def mechon(pos, r, col=c('#fffafa'), n=900):
    """Copo de lana cardada: rizos sueltos sobre una bola, como las nubes."""
    pos = np.asarray(pos, float)
    bola(pos, r * .9, col, .95, material('lana'))
    L = []
    for _ in range(n):
        d = RNG.normal(size=3)
        d /= np.linalg.norm(d)
        e = np.cross(d, [0, 0, 1.])
        e /= np.linalg.norm(e) + 1e-6
        f, m = np.cross(d, e), r * RNG.uniform(.14, .28)
        a = np.linspace(0, TAU * 1.1, 9) + RNG.uniform(0, TAU)
        L.append((pos + d * r * RNG.uniform(.9, 1.06) + (np.cos(a)[:, None] * e + np.sin(a)[:, None] * f) * m, r * .062, col * RNG.uniform(.92, 1.0)))
    hebras(L, seg=5, cabos=2)


# ---------- agua ----------
def rana():
    """Rocío, ranita de vidrio: panza clara donde se le ve el corazón bordado."""
    w = .028
    revol([(.001, .02), (.15, .03), (.225, .1), (.23, .2), (.19, .3), (.12, .37), (.001, .39)], w,
          lambda P, u, v: rubor(mezcla(np.broadcast_to(LIMA, P.shape), c('#eef3d6'), (P[:, 1] + .62 * np.abs(P[:, 0]) < -.05) & (P[:, 2] < .33)), P, [(0, 0, -9)], .1, LIMA))

    def cara(P, u, v):
        k = mezcla(np.broadcast_to(LIMA, P.shape), c('#d9eab0'), P[:, 2] < .45)
        k = mezcla(k, c('#f0e07a'), (np.sin(P[:, 0] * 41 + 1) * np.sin(P[:, 1] * 37) * np.sin(P[:, 2] * 43) > .42) & (P[:, 2] > .56))
        return rubor(k, P, [(-.2, -.17, .47), (.2, -.17, .47)], .07, ROSA, .75)
    revol([(r, z * .8 + .49) for r, z in esfera(.265, .92)], w, cara, T(esc=(1.12, .92, 1)))
    for s in (-1, 1):
        revol([(q, z) for q, z in esfera(.095, 1, 7)], w * .85, LIMA, T(pos=(s * .165, -.04, .67)))
        bola((s * .172, -.095, .69), .066, c('#f2c64a'), .18)
        ojo((s * .176, -.128, .692), .044, (s * .2, -1, .1))
        miembro([(s * .15, -.02, .2), (s * .235, -.12, .13), (s * .2, -.2, .05)], .042, .05, w * .9, LIMA)
        miembro([(s * .16, .03, .1), (s * .3, -.02, .12), (s * .33, -.1, .045)], .07, .055, w * .9, LIMA)
        for d in (-.045, 0, .045):
            bola((s * .33 + d, -.155 - .012 * (d == 0), .03), .027, c('#e9f0b4'), .95, material('lana'))
            bola((s * .2 + d * .85, -.245 - .01 * (d == 0), .032), .023, c('#e9f0b4'), .95, material('lana'))
    bordado([[(-.1, -.236, .45), (-.05, -.258, .425), (0, -.262, .42), (.05, -.258, .425), (.1, -.236, .45)]], .0065, c('#5b7a3c'))
    # el corazón, a la vista
    t = np.linspace(0, TAU, 40)
    for k in (1, .62, .28):
        X = .0042 * k * 16 * np.sin(t) ** 3 * .95
        Z = .0042 * k * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)) * .95
        hebra(np.stack([X, -.232 - .02 * (1 - k) - .06 * (Z + .02) * 0 + .25 * X ** 2, .205 + Z], 1), .0115, c('#d8486b'), vuelta=7)


def nutria():
    """Remanso, la nutria de río que guarda la piedra más bonita."""
    w = .029
    revol([(.001, .02), (.16, .03), (.215, .1), (.21, .24), (.17, .4), (.13, .5), (.1, .54)], w,
          lambda P, u, v: mezcla(np.broadcast_to(NUTRIA, P.shape), NUTRIA2, (P[:, 1] + .75 * np.abs(P[:, 0]) < -.06) & (P[:, 2] < .47)), T(esc=(1, .92, 1)))

    def cara(P, u, v):
        k = mezcla(np.broadcast_to(NUTRIA, P.shape), NUTRIA2, (P[:, 1] < -.05) & (P[:, 2] < .635 - .5 * np.abs(P[:, 0])))
        return rubor(k, P, [(-.17, -.17, .62), (.17, -.17, .62)], .06, ROSA, .7)
    revol([(r, z + .665) for r, z in esfera(.22, .86)], w, cara, T(esc=(1.12, .97, 1)))
    revol([(.001, -.05), (.07, -.04), (.105, 0), (.08, .045), (.001, .06)], w * .85, NUTRIA2, cadena(T(esc=(1.15, .7, .9)), T(pos=(0, -.2, .615))), pelo=.8)
    revol([(.001, 0), (.034, .01), (.036, .03), (.001, .048)], w * .62, c('#3c2a2b'), cadena(T(esc=(1.25, .8, .9)), T(pos=(0, -.272, .628))), pelo=.4)
    for s in (-1, 1):
        revol([(q, z) for q, z in esfera(.055, .9, 6)], w * .75, NUTRIA, cadena(T(esc=(1, .6, 1)), T(pos=(s * .19, -.0, .815))))
        ojo((s * .105, -.2, .695), .029, (s * .4, -1, .1))
        bordado([[(s * .07, -.268, .605 - i * .017), (s * .15, -.25, .605 - i * .026), (s * .215, -.2, .61 - i * .034)] for i in range(3)], .0042, c('#5a4038'))
        miembro([(s * .15, -.04, .4), (s * .2, -.15, .31), (s * .075, -.235, .275)], .05, .05, w * .9, NUTRIA)
        miembro([(s * .12, -.04, .1), (s * .15, -.14, .07), (s * .155, -.22, .055)], .07, .062, w * .9, NUTRIA)
    boca(-.272, .578, .032)
    miembro([(.08, .14, .09), (.27, .16, .06), (.42, .04, .09), (.45, -.06, .16)], .085, .035, w, NUTRIA)
    revol([(q, z) for q, z in esfera(.082, .72, 8)], .02, lambda P, u, v: mezcla(np.broadcast_to(c('#a9b9c9'), P.shape), c('#f3f0ea'), np.abs(np.sin(v * 9 + 1)) > .86), T(pos=(0, -.265, .3)))
    bufanda(.505, .125, .026, TEAL, AGUA_, (1.05, 1, 1), .19, 1)


# ---------- bosque ----------
def perezoso():
    """Musgo, el perezoso: le crecen flores en la espalda mientras se decide."""
    w, PELO, CLARO = .031, c('#9c8468'), c('#ecdcc0')
    revol([(.001, .02), (.18, .03), (.25, .11), (.25, .24), (.2, .38), (.14, .47)], w, lambda P, u, v: mezcla(mezcla(np.broadcast_to(PELO, P.shape), c('#c7b08e'), (P[:, 1] + .7 * np.abs(P[:, 0]) < -.07)), c('#7f9a55'), suave(.02, .16, P[:, 1]) * .85), pelo=1.6)

    def cara(P, u, v):
        k = np.broadcast_to(PELO, P.shape)
        k = mezcla(k, CLARO, (P[:, 1] < -.03) & ((P[:, 0] / .2) ** 2 + ((P[:, 2] - .585) / .15) ** 2 < 1))
        for s in (-1, 1):       # antifaz inclinado
            x, z = P[:, 0] * s - .115, P[:, 2] - .6
            k = mezcla(k, c('#6a4f42'), ((x * .9 + z * .45) / .085) ** 2 + ((z * .9 - x * .45) / .042) ** 2 < 1)
        k = mezcla(k, c('#86a05c'), suave(.76, .84, P[:, 2]) * .9)
        return rubor(k, P, [(-.16, -.17, .53), (.16, -.17, .53)], .055, ROSA, .8)
    revol([(r, z + .62) for r, z in esfera(.235, .88)], w, cara, T(esc=(1.1, .95, 1)), pelo=1.4)
    revol([(.001, 0), (.034, .01), (.038, .03), (.001, .052)], w * .6, c('#4b3633'), cadena(T(esc=(1.3, .8, 1)), T(pos=(0, -.244, .565))), pelo=.4)
    bordado([[(-.07, -.226, .528), (-.035, -.24, .508), (0, -.243, .502), (.035, -.24, .508), (.07, -.226, .528)]], .006, c('#5a3f3a'))
    for s in (-1, 1):
        ojo((s * .108, -.212, .605), .027, (s * .4, -1, 0))
        pts = [(s * .18, -.02, .38), (s * .3, -.1, .3), (s * .27, -.22, .2)] if s < 0 else [(s * .18, -.02, .38), (s * .32, -.06, .45), (s * .38, -.1, .62)]
        miembro(pts, .06, .058, w * .92, PELO, pelo=1.6)
        q = np.array(pts[-1])
        d = np.array([0, -.03, -.075]) if s < 0 else np.array([.02 * s, -.02, .085])
        hebras([(curva([q + [e, 0, 0], q + [e * 1.15, -.02, 0] + d * .6, q + [e * 1.1, -.035, 0] + d], 10), .0125 * np.linspace(1, .55, 10), c('#e8dcc2')) for e in (-.032, 0, .032)], cabos=2)
        miembro([(s * .14, -.06, .11), (s * .2, -.17, .09), (s * .21, -.25, .075)], .08, .072, w * .92, PELO, pelo=1.4)
    # jardín en la espalda y la cabeza
    for i, (x, y, z) in enumerate([(-.1, -.02, .835), (.02, -.05, .845), (.115, .0, .82), (-.24, .04, .42), (.235, .06, .3), (-.21, .1, .6)]):
        margarita((x, y - .02, z), .034, [ROSAS[0], BLANCO, LILA, ORO, ROSAS[1], BLANCO][i], (62, 0, x * 130))
    for x, r in ((-.045, -30), (.07, 25)):
        hoja((x, -.03, .83), .09, .045, (40, 0, r), MUSGO)


def cusuco():
    """Ovillo, el cusuco: su caparazón es una bola de hilo de verdad."""
    w, PIEL = .028, c('#d8a98f')
    semilla(12)
    ctr, R = np.array([0, .1, .3]), .28
    for k in range(6):
        e = giro(RNG.uniform(-30, 30), RNG.uniform(-25, 25) + 90, RNG.uniform(0, 60) * (k % 2))
        L = []
        for i in np.linspace(-.86, .86, 11):
            a = np.linspace(0, TAU, 44)
            q = math.sqrt(1 - i * i)
            L.append((ctr + np.stack([np.cos(a) * q, np.sin(a) * q, i + 0 * a], 1) @ e.T * R * (.9 + .024 * k), R * .062, [c('#8f5f9a'), c('#b48ac2'), c('#e2c9e2'), c('#a673b2')][k % 4] * RNG.uniform(.92, 1.06)))
        hebras(L, seg=9, vuelta=7)
    bola(ctr, R * .88, c('#5d3a68'), .95, material('lana'))
    hebra(curva([(.2, .02, .12), (.34, -.08, .05), (.46, -.14, .018), (.55, -.06, .018), (.5, .02, .018)], 50), .0165, c('#b48ac2'), vuelta=8)
    # cabeza alargada, orejas de hoja
    revol([(.001, 0), (.045, .012), (.06, .05), (.085, .12), (.135, .22), (.15, .3), (.12, .37), (.001, .4)], w, lambda P, u, v: rubor(np.broadcast_to(PIEL, P.shape), P, [(-.12, -.27, .25), (.12, -.27, .25)], .05, ROSA, .8), cadena(T(esc=(1.08, .92, 1)), T(rot=(-68, 0, 0)), T(pos=(0, -.44, .17))))
    revol([(q, z) for q, z in esfera(.034, .9, 6)], w * .6, c('#6b3d3a'), T(pos=(0, -.452, .18)), pelo=.4)
    for s in (-1, 1):
        ojo((s * .098, -.285, .325), .029, (s * .7, -1, .25))
        lamina(petalo(.19, .1, .5, .8), 5, 9, lambda P, u, v: mezcla(np.broadcast_to(PIEL, P.shape), c('#f0c9b4'), np.abs(u - .5) < .22), T(pos=(s * .075, -.14, .4), rot=(64, s * 10, -s * 28)), doble=True)
        miembro([(s * .12, -.12, .14), (s * .16, -.2, .07), (s * .165, -.27, .04)], .05, .046, w * .9, PIEL)
        miembro([(s * .16, .12, .1), (s * .2, .05, .06), (s * .21, -.02, .042)], .055, .05, w * .9, PIEL)
    boca(-.43, .118, .022)
    P = curva([(.1, .02, .5), (.2, .0, .66), (.27, -.01, .77)], 24)
    hebra(P, .0135, c('#e0b27a'), cabos=1, rel=0, mat=material('cuenta', .5, 0, fibra=.2))
    hebra(curva([(.27, -.01, .77), (.283, -.012, .795), (.27, -.014, .81), (.252, -.014, .8)], 14), .011, c('#e0b27a'), cabos=1, rel=0, mat=material('cuenta', .5, 0, fibra=.2))


# ---------- brasa ----------
def volcan():
    """Turri, el volcancito: ronca nubes de lana."""
    w = .032

    def monte(P, u, v):
        an, z = np.arctan2(P[:, 1], P[:, 0]), P[:, 2]
        k = mezcla(np.broadcast_to(c('#7f9a5a'), P.shape), c('#8b6f6a'), suave(.16, .27, z + .03 * np.sin(an * 5)))
        k = mezcla(k, CENIZA, suave(.42, .52, z + .02 * np.sin(an * 6)))
        lava = np.abs(((an + np.pi * .5) * 1.15 + np.pi) % 1.28 - .64) < .15 + .12 * suave(.45, .66, z)
        k = mezcla(k, mezcla(BRASA, BRASA2, suave(.4, .66, z)), lava & (z > .455 + .07 * np.sin(an * 3 + 1)))
        return rubor(k, P, [(-.2, -.24, .25), (.2, -.24, .25)], .07, ROSA, .85)
    revol([(.001, .015), (.3, .02), (.345, .07), (.325, .19), (.265, .36), (.195, .52), (.155, .62), (.15, .665), (.12, .675), (.1, .64), (.001, .6)], w, monte)
    a = np.linspace(0, TAU, 60)
    hebra(np.stack([.138 * np.cos(a), .138 * np.sin(a), .672 + .008 * np.sin(a * 5)], 1), .019, BRASA2, vuelta=8, mat=material('lana-brasa', luz=.5))
    for s in (-1, 1):       # ojos dormidos, cejas de ceniza, patitas
        bordado([[(s * .15, -.262, .33), (s * .112, -.288, .308), (s * .07, -.292, .33)]], .0105, c('#2a1c22'))
        bordado([[(s * .17, -.245, .378), (s * .115, -.262, .408)]], .012, c('#3d3038'))
        miembro([(s * .14, -.2, .07), (s * .15, -.29, .05), (s * .155, -.345, .04)], .062, .058, w * .85, c('#8b6f6a'))
        miembro([(s * .27, -.02, .3), (s * .36, -.09, .25), (s * .375, -.15, .2)], .042, .045, w * .85, c('#8b6f6a'))
    boca(-.312, .262, .026)
    semilla(6)
    for x, z, r in ((0, .755, .085), (.075, .85, .07), (.03, .945, .05)):
        mechon((x, 0, z), r)
    for i, x in enumerate((-.25, -.1, .17, .28)):
        margarita((x, -math.sqrt(max(.345 ** 2 - x * x, 0)) - .012, .1), .026, [BLANCO, ORO, ROSAS[0], BLANCO][i], (84, 0, x * 130))


def pizote():
    """Tizón, el pizote: cola de anillos y un poncho para las noches del volcán."""
    w, PEL, OSC = .029, c('#b5673a'), c('#4a2c2a')
    revol([(.001, .02), (.15, .03), (.2, .1), (.19, .24), (.15, .38), (.11, .46)], w, lambda P, u, v: mezcla(np.broadcast_to(PEL, P.shape), c('#f0cfa0'), (P[:, 1] + .8 * np.abs(P[:, 0]) < -.07)))
    # poncho a franjas
    franj = [BRASA, BRASA2, CREMA, c('#8e2f3a'), BRASA, BRASA2, c('#8e2f3a')]

    def poncho(u, v):
        a = (u - .5) * TAU
        r = .115 + .19 * v
        return np.stack([r * np.sin(a) * 1.05, -r * np.cos(a) * .95, .5 - .25 * v - .05 * v * np.cos(a * 4)], 1)
    lamina(poncho, 44, 10, lambda P, u, v: np.array(franj)[np.clip((v * 7).astype(int), 0, 6)], doble=True)

    def cara(P, u, v):
        k = np.broadcast_to(PEL, P.shape)
        for s in (-1, 1):
            k = mezcla(k, OSC, ((P[:, 0] * s - .1) / .075) ** 2 + ((P[:, 2] - .645) / .05) ** 2 < 1)
        k = mezcla(k, CREMA, (np.abs(P[:, 0]) < .035) & (P[:, 1] < 0) & (P[:, 2] > .64))
        return rubor(k, P, [(-.17, -.13, .57), (.17, -.13, .57)], .055, ROSA, .8)
    revol([(r, z + .62) for r, z in esfera(.2, .92)], w, cara, T(esc=(1.1, .95, 1)))
    revol([(.001, 0), (.038, .008), (.046, .06), (.06, .15), (.092, .25)], w * .85, lambda P, u, v: mezcla(np.broadcast_to(CREMA, P.shape), PEL, suave(.5, .85, v)), cadena(T(rot=(-52, 0, 0)), T(pos=(0, -.345, .475))))
    revol([(q, z) for q, z in esfera(.037, .85, 6)], w * .6, c('#2c1c1e'), T(pos=(0, -.36, .475)), pelo=.4)
    for s in (-1, 1):
        revol([(q, z) for q, z in esfera(.06, .95, 6)], w * .75, lambda P, u, v: mezcla(np.broadcast_to(OSC, P.shape), CREMA, P[:, 1] < -.03), cadena(T(esc=(1, .55, 1)), T(pos=(s * .165, -.01, .785))))
        ojo((s * .102, -.178, .65), .029, (s * .45, -1, .1))
        miembro([(s * .11, -.05, .1), (s * .14, -.14, .07), (s * .145, -.21, .05)], .065, .055, w * .9, OSC)
        miembro([(s * .16, -.09, .32), (s * .2, -.17, .26), (s * .17, -.22, .2)], .04, .042, w * .9, OSC)
    # cola larga, de pie, con anillos
    pts = [(.1, .12, .08), (.32, .14, .1), (.43, .08, .34), (.36, .05, .62), (.45, .03, .82), (.5, .02, .8)]
    miembro(pts, .06, .05, w, lambda P, u, v: mezcla(np.broadcast_to(PEL, P.shape), OSC, np.floor(v * 11) % 2 == 0), pelo=1.4)


# ---------- chispa ----------
def candelilla():
    """Candela, la candelilla: lleva su propia lámpara."""
    w, CASCO = .029, c('#5b3a6e')
    LUZ = material('lana-luz', luz=1.5)
    revol([(.001, .05), (.09, .06), (.14, .12), (.15, .2), (.12, .28), (.09, .32)], w, lambda P, u, v: np.array([c('#ffd96a'), c('#ffc23f')])[(np.floor(v * 7) % 2).astype(int)], T(pos=(0, .02, 0)), mat=LUZ)
    revol([(.11, .28), (.15, .33), (.15, .42), (.11, .5), (.08, .53)], w, CASCO)

    def cara(P, u, v):
        k = mezcla(np.broadcast_to(CASCO, P.shape), c('#f6e3cf'), (P[:, 1] < -.02) & ((P[:, 0] / .205) ** 2 + ((P[:, 2] - .675) / .15) ** 2 < 1))
        return rubor(k, P, [(-.15, -.16, .62), (.15, -.16, .62)], .055, ROSA, .85)
    revol([(r, z + .7) for r, z in esfera(.225, .92)], w, cara, T(esc=(1.08, .95, 1)))
    for s in (-1, 1):
        ojo((s * .1, -.203, .69), .035, (s * .4, -1, .05))
        P = curva([(s * .08, -.02, .88), (s * .12, -.04, 1.0), (s * .2, -.06, 1.06)], 22)
        hebra(P, .0085, CASCO, vuelta=7)
        revol([(q, z) for q, z in esfera(.036, 1, 6)], w * .6, c('#ffd96a'), T(pos=P[-1]), mat=LUZ, pelo=.6)

        def ala(u, v, s=s, k=1.0, z0=.47, sube=.62):
            e = v * .5 * k
            an = .25 * k * np.sin(np.pi * (v * .78 + .14)) ** .8 + .02
            return np.stack([s * (.07 + e * .92), .1 + .04 * np.sin(v * 2.8), z0 + e * sube - (u - .3) * an], 1)
        vena = lambda P, u, v: mezcla(np.broadcast_to(c('#d9c7ec'), P.shape), c('#fbf6ff'), (np.abs(u - .5) < .07) | (np.abs(np.abs(u - .5) - .44) < .07) | (v > .93))
        lamina(ala, 10, 19, vena, doble=True)
        lamina(lambda u, v, ala=ala: ala(u, v, k=.74, z0=.4, sube=-.2), 8, 14, vena, doble=True)
        miembro([(s * .11, -.05, .44), (s * .19, -.13, .4), (s * .17, -.2, .44)], .026, .03, w * .8, CASCO)
        miembro([(s * .07, -.05, .1), (s * .085, -.11, .05), (s * .09, -.15, .03)], .03, .036, w * .8, CASCO)
    boca(-.222, .622, .028)
    bufanda(.505, .1, .024, c('#f2b93c'), c('#fff0c2'), (1.05, 1, 1), .14, -1)


def colibri():
    """Centella, el colibrí: nunca se le ha visto terminar una siesta."""
    w = .025
    TURQ, VIO, MAG = c('#1f9e8f'), c('#5a4bb0'), c('#d23c86')

    def cuerpo(P, u, v):
        k = mezcla(TURQ, VIO, suave(-.02, .14, P[:, 1]))
        k = mezcla(k, c('#eef0e4'), (P[:, 1] + .7 * np.abs(P[:, 0]) < -.045) & (P[:, 2] < .4))
        return mezcla(k, MAG, (P[:, 1] + .45 * np.abs(P[:, 0]) < -.02) & (P[:, 2] > .37))
    revol([(.001, .1), (.07, .115), (.13, .18), (.155, .28), (.135, .39), (.1, .47)], w, cuerpo)
    revol([(r, z + .59) for r, z in esfera(.17, .95)], w, lambda P, u, v: rubor(mezcla(mezcla(TURQ, VIO, suave(.62, .74, P[:, 2])), MAG, (P[:, 2] < .5) & (P[:, 1] < -.02)), P, [(-.13, -.11, .555), (.13, -.11, .555)], .045, ROSA, .85), T(esc=(1.04, .97, 1)))
    hebra(curva([(-.02, -.155, .575), (-.13, -.25, .585), (-.31, -.29, .555)], 26), .0155 * np.linspace(1.15, .45, 26), c('#3a2f3e'), vuelta=6)
    for s in (-1, 1):
        bola((s * .088, -.128, .615), .037, BLANCO, .8, material('lana'))
        ojo((s * .092, -.146, .617), .028, (s * .55, -1, .05))

        def ala(u, v, s=s):
            e = v * .52
            an = .19 * np.sin(np.pi * (v * .8 + .18)) ** .75 + .025
            return np.stack([s * (.1 + e * .82), .03 + .03 * np.sin(v * 3) + .016 * np.cos(u * 16), .42 + e * .62 - u * an * (1 + .5 * v)], 1)
        lamina(ala, 10, 21, lambda P, u, v: mezcla(mezcla(TURQ, VIO, suave(.2, .8, v)), c('#f3c84a'), (np.abs(u - .06) < .07)), borde=lambda u, v: u < 1 - .24 * (np.abs(np.sin(v * 13)) < .4), doble=True)
        miembro([(s * .045, -.02, .13), (s * .05, -.05, .07), (s * .055, -.09, .035)], .018, .026, w * .75, c('#3a2f3e'))
    for k in (-1, 0, 1):
        lamina(lambda u, v, k=k: np.stack([(u - .5) * (.05 + .05 * v) + k * (.02 + .11 * v), .09 + .2 * v, .17 - .1 * v], 1), 4, 12, lambda P, u, v: mezcla(np.broadcast_to(VIO, P.shape), c('#f3c84a'), v > .86), doble=True)
    # copete en zigzag de hilo dorado
    hebra(np.array([(-.075, -.03, .735), (-.045, -.04, .8), (-.02, -.04, .755), (.01, -.04, .845), (.035, -.04, .765), (.07, -.03, .81), (.085, -.02, .735)]), .011, c('#f3c84a'), vuelta=6, mat=material('lana-luz', luz=.35))


# ---------- rincón lila ----------
def polilla():
    """Véspera, la polilla de luna: la única que se sabe el camino de noche."""
    w = .029

    def ala(sup, s):
        def f(u, v):
            # v del hombro a la punta; u recorre el ancho
            e = v * (.52 if sup else .36)
            an = (.36 if sup else .27) * np.sin(np.pi * (v * .74 + .16)) ** .8 + .03
            x = s * (.07 + e * (.93 if sup else .8))
            z = (.52 + e * .72 - u * an) if sup else (.4 - e * .55 - (u - .45) * an)
            return np.stack([x, (.09 if sup else .13) + .05 * np.sin(v * 2.6) + .012 * np.cos(u * 9), z], 1)
        return f

    def dib(sup):
        def k(P, u, v):
            q = mezcla(mezcla(UVA, LAVANDA, suave(.05, .5, v)), ROSA2, suave(.55, .95, v))
            q = mezcla(q, c('#fbeefa'), (u < .07) | (v > .94))
            d1 = np.hypot((u - .5) * .36, (v - .6) * .6)
            d2 = np.hypot((u - .4) * .36, (v - .655) * .6)
            return mezcla(mezcla(q, NOCHE, d1 < .112), c('#f7dc8c'), (d1 < .085) & (d2 > .062)) if sup else mezcla(q, NOCHE, np.abs(v - .78) < .06)
        return k
    for s in (-1, 1):
        lamina(ala(False, s), 13, 15, dib(False), doble=True)
        lamina(ala(True, s), 17, 21, dib(True), doble=True)
    revol([(.001, .03), (.08, .04), (.125, .1), (.13, .2), (.11, .32), (.09, .42)], w, lambda P, u, v: np.array([UVA, LAVANDA])[(np.floor(v * 7) % 2).astype(int)])
    semilla(3)
    for a in np.linspace(0, TAU, 12)[:-1]:           # cuello de lana suelta
        mechon((.1 * math.cos(a), .08 * math.sin(a) - .01, .452), .055, c('#fff7fd'), 420)

    def cara(P, u, v):
        return rubor(mezcla(np.broadcast_to(c('#fbeff6'), P.shape), LAVANDA, suave(.74, .8, P[:, 2] + .3 * np.abs(P[:, 0]) - .06)), P, [(-.15, -.15, .585), (.15, -.15, .585)], .055, c('#ee8fb5'), .85)
    revol([(r, z + .64) for r, z in esfera(.205, .92)], w, cara, T(esc=(1.1, .96, 1)))
    for s in (-1, 1):
        ojo((s * .1, -.183, .65), .036, (s * .4, -1, .05))
        bordado([[(s * .135, -.18, .69), (s * .16, -.165, .705)], [(s * .14, -.172, .675), (s * .172, -.155, .682)]], .0045, NOCHE)
        P = curva([(s * .07, -.03, .81), (s * .1, -.05, .93), (s * .2, -.07, 1.0)], 24)
        hebra(P, .008, UVA, vuelta=7)
        L = []
        for i in range(5, 24):                       # antenas de pluma
            for q in (-1, 1):
                t = P[i] - P[i - 1]
                n = np.array([-t[2], 0, t[0]]) / (np.linalg.norm(t) + 1e-9)
                L.append((np.linspace(P[i], P[i] + q * n * (.05 * math.sin(math.pi * (i - 4) / 21) + .006) + t * 2, 5), .0052, LAVANDA))
        hebras(L, seg=6, cabos=2)
        miembro([(s * .1, -.05, .36), (s * .14, -.14, .33), (s * .07, -.19, .33)], .026, .032, w * .8, c('#fbeff6'))
        miembro([(s * .06, -.05, .08), (s * .075, -.11, .05), (s * .08, -.15, .035)], .032, .04, w * .8, UVA)
    boca(-.2, .592, .026)
    flor(6, .05, .045, .0125, MALVA, ORO, .02, T(pos=(-.115, -.1, .805), rot=(62, 0, -26)))


def murcielago():
    """Algodón, el murcielaguito blanco que duerme bajo una hoja."""
    w, B = .028, c('#f7f2ec')
    AM = c('#eab23f')
    revol([(.001, .02), (.13, .03), (.185, .1), (.185, .2), (.14, .31), (.1, .36)], w, B, pelo=2.2)
    revol([(r, z + .5) for r, z in esfera(.2, .9)], w, lambda P, u, v: rubor(np.broadcast_to(B, P.shape), P, [(-.15, -.14, .45), (.15, -.14, .45)], .055, c('#ee8fb5'), .8), T(esc=(1.12, .96, 1)), pelo=2)
    revol([(.001, 0), (.038, .01), (.044, .035), (.001, .06)], w * .65, AM, cadena(T(esc=(1.15, .8, 1)), T(pos=(0, -.212, .475))), pelo=.4)
    lamina(petalo(.075, .05, .2, .9), 4, 5, AM, T(pos=(0, -.225, .505), rot=(78, 0, 0)))
    boca(-.208, .437, .026)
    for s in (-1, 1):
        ojo((s * .102, -.182, .515), .03, (s * .4, -1, .05))
        lamina(petalo(.2, .17, .55, .75), 8, 9, lambda P, u, v: mezcla(np.broadcast_to(B, P.shape), AM, np.abs(u - .5) < .27), T(pos=(s * .11, -.02, .62), rot=(70, s * 12, -s * 30)), doble=True)

        def ala(u, v, s=s):
            # ala doblada como un abrigo, con tres varillas
            x = s * (.15 + .25 * np.sin(v * 1.75) * (1 - .1 * u))
            return np.stack([x, -.02 - .1 * v + .02 * np.cos(v * 14), .33 - .25 * u - .03 * np.sin(v * 9) * u + .06 * v * (1 - u)], 1)
        lamina(ala, 12, 14, lambda P, u, v: mezcla(np.broadcast_to(c('#e9d6e8'), P.shape), AM, np.abs(np.sin(v * 9.4)) > .93), doble=True)
        miembro([(s * .06, -.06, .06), (s * .075, -.13, .045), (s * .08, -.165, .035)], .032, .036, w * .8, AM)
    # la hoja que le hace de techo
    def techo(u, v):
        an = .27 * np.sin(np.pi * np.clip(v * .97 + .02, 0, 1) ** .85) ** .75 + .012
        q = u - .5
        return np.stack([-.46 + .94 * v, .02 - q * an * 1.0, .97 + .075 * np.sin(np.pi * v) - .13 * v ** 3 - q * an * .82 - np.abs(q) * an * .3], 1)
    lamina(techo, 14, 34, lambda P, u, v: mezcla(np.broadcast_to(MUSGO, P.shape), c('#c3d19a'), (np.abs(u - .5) < .045) | (np.abs(np.sin((v - np.abs(u - .5) * .3) * 25)) > .965)), doble=True)
    tallo([(-.455, .02, .97), (-.5, .05, .7), (-.43, .08, .35), (-.44, .09, .0)], .014, MUSGO)


CRIATURAS = {
    # nombre: (función, alto del cuadro, aspecto, centro z, pixeles)
    'h-rocio': (rana, 1.0, 1.05, .37, 480), 'h-remanso': (nutria, 1.08, 1.0, .43, 500),
    'h-musgo': (perezoso, 1.1, .95, .43, 500), 'h-ovillo': (cusuco, 1.04, 1.2, .39, 490),
    'h-turri': (volcan, 1.22, .86, .5, 520), 'h-tizon': (pizote, 1.1, 1.05, .43, 500),
    'h-candela': (candelilla, 1.32, 1.05, .53, 540), 'h-centella': (colibri, 1.12, 1.15, .46, 480),
    'h-vespera': (polilla, 1.26, 1.18, .54, 560), 'h-algodon': (murcielago, 1.3, .95, .54, 560),
}

if __name__ == '__main__':
    pr = '--prueba' in sys.argv
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or CRIATURAS:
        try:
            limpiar(), semilla(5)
            if n.startswith('v-'):
                from coleccion import vuelta
                f, alto, asp, cz, px = CRIATURAS['h-' + n[2:]]
                vuelta(n[2:], f, max(alto, alto * asp) * 1.03, cz)
                continue
            f, alto, asp, cz, px = CRIATURAS[n]
            f(), pelusa()
            camara((0, 0, cz), alto, asp)
            calcular(n, px * (.62 if pr else 1), asp, 10 if pr else 34, prueba=pr)
        except Exception as e:
            import traceback
            print('FALLA', n, repr(e), traceback.format_exc()[-500:], flush=True)
