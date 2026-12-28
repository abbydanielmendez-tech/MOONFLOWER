# escenas.py: lo que rodea a cada personaje en su propio mundo. Son objetos originales, hechos para este sitio:
# ninguno copia logotipos ni escenarios de otras marcas. Se reutilizan entre mundos cambiándoles el tinte.
from valle import *

NOCTURNO, CIRUELA, PETROLEO = c('#4b3a63'), c('#6a5080'), c('#35506b')
PAJA, ARENA, TEJA_ = c('#d9b26a'), c('#ecd3a3'), c('#c4654a')
HOJA_T = [c('#6d8454'), c('#8fa56c'), c('#54703f'), c('#a9b88a')]


def ramaje(ramas, A, B, vuelta=9):
    """Tronco y ramas de cabos gruesos torcidos, sin hojas."""
    L = []
    for pts, r0, r1 in ramas:
        P = curva(pts, 46)
        s = np.linspace(0, 1, 46)
        t, N, Q = marcos(P)
        rr = r0 + (r1 - r0) * s ** .8
        cab = 5 if r0 > .04 else 3
        for k in range(cab):
            f = s * (5 if r0 > .04 else 8) + k * TAU / cab
            L.append((P + (N * np.cos(f)[:, None] + Q * np.sin(f)[:, None]) * rr[:, None] * .56, rr * .56, mezcla(A, B, RNG.uniform(0, 1)).reshape(3)))
    hebras(L, seg=14, vuelta=vuelta, rel=.14)


def lazo_(pos, e, col, rot=(0, 0, 0)):
    """Moño tejido de dos orejas y dos puntas."""
    t = T(pos=pos, rot=rot, esc=e)
    for s in (-1, 1):
        lamina(lambda u, v, s=s: t(np.stack([s * (.04 + v * .5), -.12 * np.sin(np.pi * v) - .02 + .04 * np.sin(u * np.pi), (u - .5) * (.1 + .36 * np.sin(np.pi * (.12 + .75 * v)))], 1)), 7, 8, col, doble=True)
        lamina(lambda u, v, s=s: t(np.stack([s * (.03 + v * .3) + (u - .5) * .16, -.03 - .05 * v, -.05 - v * .52], 1)), 4, 9, col * .9, doble=True)
    bola(t(np.array([[0, -.07, 0]]))[0], .1 * e, col * .85, .95, material('lana'), (1, .8, 1.1))


def cerca():
    """Cerquita de jardín con un moño."""
    CR = c('#f7efe4')
    L = []
    for i, x in enumerate(np.linspace(-.72, .72, 9)):
        h = .36 + .025 * (i % 2)
        L.append((np.array([(x, 0, -.02), (x, 0, h * .5), (x, 0, h - .05), (x, 0, h)]), np.array([.038, .038, .034, .006]), CR * RNG.uniform(.93, 1.03)))
    hebras(L, seg=14, vuelta=3, rel=.12)
    hebras([(np.array([(-.8, .03, z), (0, .035, z), (.8, .03, z)]), .021, CR * .95) for z in (.12, .25)], seg=10, vuelta=4)
    lazo_((0, -.05, .27), .2, c('#d8332f'))


def arbol_seco():
    """Árbol sin hojas, de ramas enroscadas, con musgo colgante."""
    semilla(17)
    ramaje([([(.02, 0, -.03), (-.05, 0, .16), (.05, -.02, .36), (-.01, 0, .56)], .088, .05), ([(-.01, 0, .54), (-.16, -.02, .66), (-.3, -.03, .64), (-.4, 0, .74), (-.35, 0, .82), (-.29, 0, .78)], .046, .01),
            ([(.0, 0, .54), (.08, 0, .7), (.03, 0, .86), (.12, 0, .98), (.19, 0, .93)], .044, .009), ([(.03, -.02, .42), (.2, -.03, .53), (.34, -.03, .5), (.46, 0, .6), (.44, 0, .7), (.37, 0, .68)], .042, .01),
            ([(-.13, 0, .64), (-.16, 0, .8), (-.25, 0, .92)], .026, .007), ([(.2, -.02, .53), (.27, 0, .68), (.24, 0, .8)], .026, .007), ([(.07, 0, .02), (.17, -.06, -.02)], .045, .012), ([(-.03, 0, .03), (-.15, -.06, -.02)], .045, .012)], NOCTURNO, CIRUELA)
    L = []
    for _ in range(46):
        x, z = ((RNG.uniform(-.38, -.08), RNG.uniform(.62, .7)) if RNG.uniform() < .5 else (RNG.uniform(.12, .46), RNG.uniform(.5, .58)))
        l = RNG.uniform(.05, .17)
        L.append((curva([(x, -.03, z), (x + .01, -.04, z - l * .5), (x + RNG.normal(0, .015), -.03, z - l)], 9), .0055 * np.linspace(1, .4, 9), [c('#7f6f95'), c('#8d8a6e'), CIRUELA][RNG.integers(3)]))
    hebras(L, seg=6, cabos=2)


def tendedero():
    """Trapitos remendados al sol y una tira de bombillos."""
    semilla(9)
    madera([(np.array([(s * .86, 0, -.02), (s * .845, 0, .4), (s * .87, 0, .8)]), .028) for s in (-1, 1)] + [(np.array([(s * .87 - .07, 0, .72), (s * .87 + .07, 0, .73)]), .018) for s in (-1, 1)], 12)
    cu = lambda x: .69 + .1 * (x / .86) ** 2
    xs = np.linspace(-.86, .86, 50)
    hebra(np.stack([xs, 0 * xs, cu(xs)], 1), .0085, c('#efe2cc'), vuelta=6)
    TR = [(c('#d9c49a'), c('#7d5a4a')), (c('#efe3cd'), c('#d8332f')), (c('#8a6d8f'), c('#d9c49a')), (c('#d9c49a'), c('#3b2f3f')), (c('#a9b88a'), c('#efe3cd'))]
    for i, (x, an, l) in enumerate(((-.62, .26, .3), (-.3, .24, .4), (.03, .28, .33), (.36, .23, .42), (.64, .22, .28))):
        A, B = TR[i]
        f = lambda u, v, x=x, an=an, l=l, i=i: np.stack([x + (u - .5) * an * (1 + .05 * v), .035 * np.sin(u * 7 + i) * v - .012, cu(x + (u - .5) * an) - .004 - v * l - .02 * np.sin(u * 5 + i * 2) * v], 1)
        parche = lambda P, u, v, A=A, B=B, i=i: mezcla(np.broadcast_to(A, P.shape), B, (np.abs(u - (.34 + .3 * (i % 2))) < .17) & (np.abs(v - (.62 - .12 * (i % 3))) < .13))
        lamina(f, round(an / .0205), round(l / .0195), parche, doble=True)
        Q = []
        cu_, cv_ = .34 + .3 * (i % 2), .62 - .12 * (i % 3)
        for k in range(12):                 # puntadas del remiendo
            a = TAU * k / 12
            q = np.array([[cu_ + .2 * np.clip(1.4 * math.cos(a), -1, 1), cv_ + .16 * np.clip(1.4 * math.sin(a), -1, 1)]])
            p = f(q[:, 0], q[:, 1])[0] - [0, .02, 0]
            Q.append((np.linspace(p - [.011 * math.cos(a), 0, -.011 * math.sin(a)], p + [.011 * math.cos(a), -.002, -.011 * math.sin(a)], 5), .0042, c('#4a3340')))
        hebras(Q, seg=6, cabos=1, rel=0)
        for s in (-.36, .36):               # prensas
            bola((x + s * an, -.022, cu(x + s * an) + .006), .015, PALO2, .7, material('lana'), (.6, .8, 1.6))
    z2 = lambda x: .86 - .07 * np.cos(x / .86 * np.pi * 1.5) ** 2
    hebra(np.stack([xs, .05 + 0 * xs, z2(xs)], 1), .006, NOCTURNO, vuelta=6)
    LZ = material('bombillo', .5, 0, luz=1.5, fibra=0)
    for x in np.linspace(-.74, .74, 9):
        bola((x, .045, z2(x) - .035), .023, c('#ffd98a'), .4, LZ, (1, 1, 1.25))
        bola((x, .045, z2(x) - .008), .012, NOCTURNO, .8, material('lana'))


def hojas_grandes():
    """Mata de hojas anchas, de las que tapan cuando llueve."""
    semilla(3)
    for i, (rx, rz, l, a, z) in enumerate(((32, 0, .74, .3, .04), (44, 46, .66, .28, .03), (44, -48, .68, .28, .03), (66, 84, .52, .24, .02), (66, -86, .54, .24, .02), (74, 24, .4, .2, .02), (74, -28, .42, .2, .02), (24, 24, .6, .25, .06))):
        col = HOJA_T[i % 3] * (1.12 if i in (0, 5, 6) else 1)
        lamina(petalo(l, a, .34, .9), max(6, round(a / .019)), round(l / .021), lambda P, u, v, col=col: mezcla(np.broadcast_to(col, P.shape), col * 1.45 + .03, (np.abs(u - .5) < .07) | ((np.abs(((v * 7 + np.abs(u - .5) * 3) % 1) - .5) < .1) & (np.abs(u - .5) < .42))), T(pos=(0, 0, z), rot=(rx, 0, rz)))
    for i in range(9):                      # brotes enroscados
        a = RNG.uniform(-1, 1)
        s = np.linspace(0, 1, 26)
        r = .035 * (1 - s) + .006
        P = np.stack([a * .3 + a * .12 * s + r * np.sin(s * 11) * (s > .4), -.1 - .02 * s, .16 * np.minimum(s * 2, 1) + r * np.cos(s * 11) * (s > .4)], 1)
        hebra(P, .0085 * np.linspace(1, .6, 26), HOJA_T[3], vuelta=6)


def tienda():
    """Tienda de campaña remendada, con la entrada abierta."""
    semilla(12)
    A, B = c('#8d8078'), c('#a89a8c')
    p = T(rot=(0, 0, 0))
    for s in (-1, 1):                       # paños de adelante, recogidos hacia los lados
        lamina(lambda u, v, s=s: p(np.stack([s * (.025 + v * (.13 + .40 * u)), -.34 * v * (1 - .35 * u) - .03 * np.sin(v * 9 + u * 4) * v, .8 * (1 - v)], 1)), 15, 33, lambda P, u, v: mezcla(mezcla(np.broadcast_to(A, P.shape), B, np.floor(u * 3) % 2), c('#a63a32'), (v > .9) | ((np.abs(u - .6) < .16) & (np.abs(v - .66) < .08))), doble=True)
        lamina(lambda u, v, s=s: np.stack([s * (.02 + v * .53), -.22 * v + u * .5 * v, .8 * (1 - v)], 1), 12, 30, A * .86, doble=True, fina=False)
        hebra(curva([(s * .3, -.33, .02), (s * .33, -.35, .3), (s * .13, -.2, .47)], 12), .012, c('#a63a32'))
        hebra(np.array([(s * .045, 0, .75), (s * .4, -.02, .34), (s * .68, -.04, 0)]), .006, PAJA)
    lamina(lambda u, v: np.stack([(u - .5) * 1.0 * v, .12 + 0 * u, .79 * (1 - v)], 1), 20, 26, c('#3b3036'), fina=False, pelo=0)
    madera([(np.array([(s * .56, -.24, -.01), (s * .03, 0, .77), (-s * .07, .02, .93)]), .019) for s in (-1, 1)], 10)
    lamina(lambda u, v: np.stack([.02 + u * .22, .02 + .02 * np.sin(u * 6), .97 + (v - .5) * .12 * (1 - u)], 1), 9, 6, c('#c23a32'), doble=True)
    hebra(np.array([(.02, .01, .8), (.02, .01, 1.05)]), .009, PALO)


def palmera():
    semilla(6)
    pts = [(-.12, 0, -.03), (-.08, 0, .22), (.02, 0, .5), (.13, 0, .74)]
    P = curva(pts)
    L_ = np.linalg.norm(np.diff(P, axis=0), axis=1).sum()
    revol([(.075, 0), (.058, .12), (.05, .5), (.042, L_)], .024, lambda P, u, v: mezcla(np.broadcast_to(c('#a77f57'), P.shape), c('#c8a273'), np.floor(v * 15) % 2 == 0), cadena(T(esc=(1, 1, 1 / L_)), por_curva(pts)))
    cx = np.array([.13, 0, .75])
    L = []
    for i, (an, l, cae) in enumerate(((6, .5, .5), (38, .47, .22), (78, .4, .05), (112, .42, .08), (146, .5, .28), (176, .5, .55), (-14, .38, .72), (196, .4, .75), (60, .3, .02), (128, .32, .02))):
        a = math.radians(an)
        y = -.12 if i in (6, 7) else (.1 if i in (8, 9) else -.03)
        R = curva([cx, cx + [math.cos(a) * l * .5, y * .5, math.sin(a) * l * .5 + .05], cx + [math.cos(a) * l, y, math.sin(a) * l - cae * .4]], 40)
        L.append((R, .0095 * np.linspace(1, .5, 40), c('#7a8f4a')))
        t = np.gradient(R, axis=0)
        t /= np.linalg.norm(t, axis=1)[:, None]
        for k in range(5, 40, 1):
            for s in (-1, 1):
                q = .15 * math.sin(math.pi * (.12 + .82 * k / 40)) * RNG.uniform(.85, 1.1)
                n = np.array([-t[k][2], 0, t[k][0]]) * s
                e = R[k] + t[k] * q * .6 + n * q * .75 + [0, -.02, -.05 * q / .15]
                L.append((curva([R[k], R[k] + (e - R[k]) * .55 + n * .008, e], 7), .0082 * np.array([.8, 1.1, 1.2, 1.1, .9, .6, .25]), HOJA_T[(i + k) % 3] * RNG.uniform(.92, 1.15)))
    hebras(L, seg=7, cabos=2)
    for x, y, z in ((-.03, -.05, -.02), (.05, -.06, -.045), (.0, -.08, -.075)):
        revol(esfera(.043, 1.05, 9), .017, tinte([c('#8a5f3f'), c('#6f4a32')], 4), T(pos=cx + [x, y, z]))


def volcan_lejano():
    """Un volcán dormido, con su hilito de lava."""
    semilla(7)
    CZ = [c('#7a6670'), c('#8f7a7c'), c('#6b5a68')]
    revol([(.78, 0), (.62, .12), (.4, .34), (.24, .56), (.17, .66), (.12, .67), (.08, .6)], .03, lambda P, u, v: mezcla(tinte(CZ, 5, 1.5, .3)(P, u, v), c('#8fa56c'), suave(.3, .12, P[:, 2] + .05 * np.sin(u * 40))), lambda p: p * np.stack([1 + .05 * np.sin(np.arctan2(p[:, 1], p[:, 0]) * 7)] * 2 + [np.ones(len(p))], 1), fina=False)
    LV = material('lana-lava', luz=1.1)
    revol([(.001, .6), (.1, .61)], .022, c('#ff9a3c'), mat=LV)
    for x0, l, r in ((-.04, .34, .024), (.05, .44, .028), (.005, .24, .02)):
        z = np.linspace(.67, .67 - l, 30)
        ra = np.interp(z, [.12, .34, .56, .66, .68], [.62, .4, .24, .17, .13]) * 1.03 + .012
        x = x0 + .035 * np.sin((z - .67) * 18 + x0 * 40) * (1 + (.67 - z) * 2)
        hebra(np.stack([x, -np.sqrt(np.maximum(ra ** 2 - x ** 2, 0)), z], 1), r * np.linspace(1, .6, 30), c('#ff7a30'), mat=LV)


def nido():
    """Nido de lana con tres huevos moteados."""
    semilla(19)
    L = []
    for _ in range(210):
        a0, da, z = RNG.uniform(0, TAU), RNG.uniform(.5, 1.3), RNG.uniform(0, .15)
        r = .23 + z * .55 + RNG.normal(0, .02)
        a = np.linspace(a0, a0 + da, 14)
        L.append((np.stack([(r + .015 * np.sin(a * 9)) * np.cos(a), .74 * r * np.sin(a), z + .012 * np.sin(a * 7 + a0) + .012], 1), RNG.uniform(.007, .0125), [PAJA, c('#b98a4e'), c('#8d6a44'), c('#e3c68c')][RNG.integers(4)]))
    hebras(L, seg=7, cabos=2)
    for x, y, r, rot, A, B in ((-.1, -.02, .1, 12, c('#f3e2bf'), c('#e29a3f')), (.1, -.03, .105, -10, c('#cfe0c4'), c('#6d8454')), (.0, .06, .1, 0, c('#f5d6cf'), c('#cf7f6a'))):
        revol([(q, k * (1.25 if k > 0 else 1)) for q, k in esfera(r, 1, 11)], .0195, lambda P, u, v, A=A, B=B: mezcla(np.broadcast_to(A, P.shape), B, np.sin(u * TAU * 4 + np.floor(v * 8) * 2.4) * np.sin(v * 25) > .62), T(pos=(x, y, .16), rot=(0, rot, 0)))


def nube_rayo():
    """Nube de tormenta en hilo, con chispas que cuelgan como un móvil."""
    semilla(5)
    for x, y, z, r in ((-.32, 0, .5, .13), (-.14, -.03, .57, .18), (.09, -.02, .6, .19), (.3, 0, .52, .14), (-.02, -.08, .47, .15), (.18, -.08, .46, .13), (-.2, -.06, .46, .12)):
        mechon((x, y, z), r, [c('#8f86ad'), c('#a79fc0'), c('#7d7399')][RNG.integers(3)], int(5200 * r))
    LZ = material('lana-rayo', luz=1.6)
    for x, l, e in ((-.22, .17, .8), (.04, .27, 1.1), (.27, .14, .75)):
        hebra(np.linspace((x, -.04, .42), (x, -.04, .42 - l), 6), .0045, c('#efe2cc'))
        Q = np.array([(.35, 1), (-.28, .42), (.05, .42), (-.3, -.35), (.38, .3), (.06, .3), (.35, 1)]) * .1 * e
        q0 = np.array([x, -.05, .42 - l - .09 * e])
        P = np.vstack([np.linspace(Q[i], Q[i + 1], 9)[:-1] for i in range(6)] + [Q[:1]])
        hebra(np.stack([q0[0] + P[:, 0], q0[1] + 0 * P[:, 0], q0[2] + P[:, 1]], 1), .0125 * e, c('#ffd23f'), mat=LZ)
        for k in np.linspace(.12, .88, 7):
            for a, b in ((0, 4), (1, 3)):
                p = (Q[a] + (Q[(a + 1) % 6] - Q[a]) * k) * .8
            m = Q.mean(0)
            hebra(np.stack([q0[0] + np.linspace(p[0], m[0], 6), q0[1] + .004 + np.zeros(6), q0[2] + np.linspace(p[1], m[1], 6)], 1), .011 * e, c('#ffc21f'), mat=LZ)


def bambu():
    semilla(2)
    for i, (x, y, h, r, inc) in enumerate(((-.2, .03, 1.02, .03, -3), (-.08, -.02, 1.12, .036, 1), (.06, .04, .94, .028, 4), (.16, -.03, 1.06, .033, 2), (.27, .02, .82, .025, 7))):
        n = 6
        pf = []
        for k in range(n):
            z0, z1 = h * k / n, h * (k + 1) / n
            pf += [(r * 1.16, z0 + .004), (r * .93, z0 + .03), (r * .92, z1 - .03), (r * 1.1, z1 - .004)]
        revol(pf, .0175, lambda P, u, v, i=i: mezcla(np.broadcast_to([c('#7f9a52'), c('#93ab5f'), c('#6f8c4b')][i % 3], P.shape), c('#d5d79a'), np.abs(((v * n) % 1) - .02) < .06), T(pos=(x, y, -.02), rot=(0, inc, 0)))
        for k in range(2, n + 1):
            for _ in range(3):
                s, a = RNG.choice([-1, 1]), RNG.uniform(40, 110)
                hoja((x + math.sin(math.radians(inc)) * h * k / n, y - .03, h * k / n - .02), RNG.uniform(.13, .22), .042, (90 - RNG.uniform(-25, 50), s * a, 0), HOJA_T[RNG.integers(4)] * 1.05, .2)


def farol_piedra():
    """Farol de piedra tejida, con una lucecita adentro."""
    PI, PI2 = c('#a69fa8'), c('#8b8592')
    cu = lambda q=4: (lambda p: p * (1 / np.maximum(np.abs(np.cos((np.arctan2(p[:, 1], p[:, 0]) + np.pi / 4) % (TAU / q) - np.pi / q)), .7))[:, None] ** np.array([.8, .8, 0]))
    g = lambda col: tinte([col, col * .88, mezcla(col, MUSGO, .25)], 8, 3, .4)
    revol([(.2, 0), (.21, .03), (.19, .075), (.09, .09)], .024, g(PI2), cadena(cu(), T(rot=(0, 0, 18))), fina=False)
    revol([(.075, .08), (.062, .2), (.07, .33)], .022, g(PI), fina=False)
    revol([(.08, .32), (.155, .35), (.165, .385), (.12, .4)], .023, g(PI2), cadena(cu(), T(rot=(0, 0, 18))), fina=False)
    LZ = material('ventana-p', luz=1.1, fibra=.4)
    revol([(.085, .39), (.088, .46), (.085, .53)], .02, c('#ffd98a'), mat=LZ)
    for a in (18, 108, 198, 288):
        t = T(rot=(0, 0, a))
        hebra(t(np.array([(.105, .0, .385), (.105, 0, .46), (.105, 0, .54)])), .02, PI2, vuelta=4)
    revol([(.1, .53), (.24, .55), (.245, .575), (.15, .64), (.06, .69), (.05, .71)], .024, lambda P, u, v: mezcla(g(PI)(P, u, v), MUSGO, suave(.2, .5, np.sin(u * 17) * np.sin(v * 9)) * .7), cadena(cu(), T(rot=(0, 0, 18))), fina=False)
    revol([(.045, .7), (.055, .73), (.03, .775), (.001, .8)], .02, g(PI2), fina=False)


def nota():
    """Dos notas unidas, de lana blanca: el sitio las tiñe."""
    BL = c('#fbf4f4')
    for x, z in ((-.17, .12), (.2, .17)):
        revol(esfera(.1, .78, 11), .021, BL, T(pos=(x, 0, z), rot=(0, -20, 0)))
        hebra(np.array([(x + .085, 0, z + .02), (x + .088, 0, z + .3), (x + .09, 0, z + .54)]), .017, BL, vuelta=4)
    for dz, r in ((0, .036), (-.075, .03)):
        hebra(curva([(-.09, 0, .655 + dz), (.1, 0, .69 + dz), (.295, 0, .71 + dz)], 20), r, BL, vuelta=4, seg=14)


def arbol_fruta():
    """El palo de mamón chino, cargado."""
    semilla(28)
    ramaje([([(.02, 0, -.03), (-.03, 0, .16), (.02, -.02, .34), (.0, 0, .5)], .07, .05), ([(.0, 0, .46), (-.16, -.02, .58), (-.3, -.03, .64)], .042, .014), ([(.01, 0, .48), (.15, 0, .6), (.3, -.02, .66)], .04, .014)], CORTEZA, CORTEZA2)
    CO = ((0, .02, .82, .24), (-.24, 0, .7, .19), (.25, 0, .71, .19), (-.1, -.1, .66, .16), (.13, -.1, .66, .16))
    for k, (x, y, z, r) in enumerate(CO):
        bola((x, y, z), r * .84, VERDON * .8, .95, material('lana'))
    H = []
    for _ in range(430):
        x, y, z, r = CO[RNG.choice(5, p=np.array([.3, .2, .2, .15, .15]))]
        d = RNG.normal(size=3)
        d /= np.linalg.norm(d)
        d[1] = -abs(d[1])
        H.append((np.array([x, y, z]) + d * r * RNG.uniform(.82, 1), d))
    for p, d in H:
        lamina(petalo(.105, .05, .3, .8), 4, 6, HOJA_T[RNG.integers(3)] * RNG.uniform(.92, 1.2), T(pos=p, rot=(RNG.uniform(20, 75), 0, math.degrees(math.atan2(d[1], d[0])) - 90 + RNG.uniform(-40, 40))), fina=False, pelo=0, fondo=False)
    for x, y, z in ((-.33, -.17, .56), (-.27, -.2, .5), (-.21, -.19, .56), (.02, -.27, .55), (.08, -.28, .49), (.13, -.27, .56), (.33, -.18, .58), (.38, -.17, .52), (-.12, -.25, .8), (-.06, -.26, .75), (.2, -.24, .82), (.26, -.22, .77)):
        hebra(np.linspace((x, y + .03, z + .1), (x, y, z), 5), .005, MUSGO)
        bola((x, y, z), .031, c('#8d1420'), .95, material('lana'))
        pompon(np.array([x, y, z]), .05, [c('#c81e2c'), c('#a81322'), c('#dd3a35')][RNG.integers(3)], 420, .05)


def canasta_fruta():
    """Canasta de la cosecha."""
    semilla(4)
    revol([(.001, 0), (.2, .005), (.235, .05), (.27, .2), (.285, .22)], .027, lambda P, u, v: mezcla(np.broadcast_to(PAJA, P.shape), c('#b98a4e'), (np.floor(u * 22) + np.floor(v * 11)) % 2 == 0), T(esc=(1, .8, 1)))
    a = np.linspace(0, np.pi, 40)
    hebra(np.stack([.28 * np.cos(a), 0 * a, .2 + .3 * np.sin(a)], 1), .017, c('#b98a4e'), vuelta=6)
    for x, y, z in ((-.15, -.08, .24), (0, -.13, .25), (.15, -.08, .24), (-.08, .03, .28), (.09, .03, .28), (.0, -.05, .33), (-.19, .05, .24), (.2, .05, .24), (.42, -.1, .055), (.36, -.22, .05)):
        bola((x, y, z), .045, c('#8d1420'), .95, material('lana'))
        pompon(np.array([x, y, z]), .073, [c('#c81e2c'), c('#a81322'), c('#dd3a35')][RNG.integers(3)], 800, .036)
    hoja((.42, -.1, .1), .13, .06, (50, 0, -50), VERDE), hoja((-.1, -.14, .3), .13, .06, (40, 0, 40), MUSGO)


def calabaza():
    """Calabaza con vela adentro."""
    A, B = c('#e0762f'), c('#c25a22')
    surco = lambda p: p * np.stack([1 - .1 * np.abs(np.cos(np.arctan2(p[:, 1], p[:, 0]) * 4.5)) ** 6] * 2 + [np.ones(len(p))], 1)
    revol([(.001, .02), (.15, .0), (.25, .07), (.27, .18), (.22, .31), (.1, .355), (.001, .33)], .0235, lambda P, u, v: mezcla(np.broadcast_to(A, P.shape), B, np.abs(np.cos((u * TAU) * 4.5)) ** 5), surco)
    hebra(curva([(0, 0, .32), (.01, 0, .4), (.07, -.01, .45)], 20), np.linspace(.034, .02, 20), VERDON, vuelta=5)
    q = np.linspace(0, 1, 50)
    r = .045 * (1 - q) + .008
    hebra(np.stack([.03 + .13 * np.minimum(q * 1.6, 1) + r * np.sin(q * 15) * (q > .5), -.1 - .05 * q, .34 + .07 * np.sin(np.minimum(q * 1.6, 1) * 1.6) + r * np.cos(q * 15) * (q > .5)], 1), .0075, MUSGO)
    hoja((.05, -.05, .35), .15, .11, (66, 0, 60), VERDE), hoja((-.03, -.04, .35), .14, .1, (66, 0, -50), MUSGO)
    LZ = material('lana-vela', luz=1.5)
    R_ = lambda x, z: -.272 * math.sqrt(max(1 - (x / .28) ** 2 - ((z - .18) / .26) ** 2 * .5, .05)) - .004
    for s in (-1, 1):
        q = [(s * .1 - .038, .2), (s * .1 + .038, .2), (s * .1, .265)]
        for k in np.linspace(0, .85, 5):
            m = np.mean(q, 0)
            w = [np.array(v) + (m - v) * k for v in q]
            hebra(np.array([(p[0], R_(p[0], p[1]), p[1]) for i in range(3) for p in np.linspace(w[i], w[(i + 1) % 3], 6)]), .0085, c('#ffcf5a'), mat=LZ)
    for dz in (0, .013, .026, .039):          # sonrisa con dos dientes
        w = .135 - dz * .5
        for a, b in ((-w, -.052), (-.028, .028), (.052, w)) if dz > .02 else ((-w, w),):
            xs = np.linspace(a, b, 20)
            z = .085 + dz + 2.1 * xs ** 2 * (1 - dz * 6)
            hebra(np.stack([xs, [R_(u, v) for u, v in zip(xs, z)], z], 1), .0085, c('#ffcf5a'), mat=LZ)


def torre():
    """Torre de cuento con enredadera."""
    semilla(15)
    MU, TE = c('#e9dccb'), c('#8a6bb0')
    revol([(.19, 0), (.175, .05), (.15, .3), (.145, .62), (.16, .66)], .026, lambda P, u, v: mezcla(np.broadcast_to(MU, P.shape), c('#cbb7a4'), (np.floor(v * 13) + np.floor(u * 9 + .5 * (np.floor(v * 13) % 2))) % 5 == 0))
    revol([(.15, .65), (.225, .7), (.23, .74), (.215, .92), (.2, .94)], .026, MU)
    revol([(.29, .92), (.27, .96), (.16, 1.16), (.08, 1.36), (.001, 1.52)], .027, lambda P, u, v: mezcla(np.broadcast_to(TE, P.shape), c('#a98bd1'), np.floor(v * 12) % 3 == 0), signo=1)
    hebra(np.array([(0, 0, 1.5), (0, 0, 1.63)]), .008, ORO)
    lamina(lambda u, v: np.stack([u * .17, .015 * np.sin(u * 7), 1.6 + (v - .5) * .09 * (1 - u)], 1), 8, 5, c('#e89fb1'), doble=True)
    LZ = material('ventana', luz=.8, fibra=.4)
    for x, z, y, e in ((0, .83, -.222, 1.15), (.055, .4, -.138, .7)):
        revol([(.045 * e, 0), (.04 * e, .012), (.001, .017)], .016, c('#ffd98a'), T(pos=(x, y, z), rot=(90, 0, 0), esc=(1, 1.45, 1)), mat=LZ)
        a = np.linspace(0, TAU, 40)
        hebra(np.stack([x + .052 * e * np.cos(a), y - .008 + 0 * a, z + .075 * e * np.sin(a)], 1), .011, c('#a9764f'))
    H = []
    for k in range(3):
        s = np.linspace(0, 1, 50)
        a = -1.9 + k * .9 + 1.1 * np.sin(s * 5 + k)
        z = s * (.62 + .1 * k)
        r = np.interp(z, [0, .3, .66, .75], [.19, .16, .165, .235]) + .012
        P = np.stack([r * np.cos(a), r * np.sin(a), z], 1)
        H.append((P, .0095, MUSGO))
        for i in range(3, 50, 2):
            hoja(P[i] + [0, -.008, 0], .06, .042, (70, 0, RNG.uniform(-90, 90)), HOJA_T[RNG.integers(4)])
            if i % 6 == 3:
                margarita(P[i] - [0, .02, 0], .02, [ROSAS[0], BLANCO, LILA][RNG.integers(3)], (86, 0, 0))
    hebras(H, seg=8, cabos=2)


def farolillo():
    """Farolito de papel tejido, de los que se sueltan al cielo."""
    LZ = material('lana-farolillo', luz=1.15)
    revol([(.12, 0), (.15, .08), (.165, .22), (.13, .34), (.05, .385), (.001, .39)], .021, lambda P, u, v: mezcla(np.broadcast_to(c('#ffb45a'), P.shape), c('#fff0bf'), suave(.55, .1, v)), mat=LZ)
    a = np.linspace(0, TAU, 40)
    hebra(np.stack([.123 * np.cos(a), .123 * np.sin(a), 0 * a], 1), .012, c('#b9683a'))
    for k in range(6):
        b = TAU * k / 6 + .3
        z = np.linspace(0, .37, 16)
        r = np.interp(z, [0, .08, .22, .34, .39], [.12, .15, .165, .13, .02]) + .006
        hebra(np.stack([r * math.cos(b), r * math.sin(b), z], 1), .005, c('#e08a42'), mat=LZ)
    margarita((0, -.17, .19), .035, c('#fff6e4'), (90, 0, 0))


def coral():
    """Corales, una concha y una estrella."""
    semilla(13)
    L = []

    def rama(p, a, l, r, n, col):
        q = np.array(p) + [math.sin(a) * l, RNG.uniform(-.03, .03), math.cos(a) * l]
        L.append((curva([p, (np.array(p) + q) / 2 + [RNG.normal(0, .012), 0, 0], q], 12), np.linspace(r, r * .78, 12), col * RNG.uniform(.93, 1.07)))
        if n:
            for s in (-1, 1):
                rama(q, a + s * RNG.uniform(.3, .62), l * RNG.uniform(.66, .85), r * .78, n - 1, col)
        else:
            bola(q, r * .9, col * 1.15, .95, material('lana'))
    rama((-.2, 0, 0), -.12, .2, .035, 3, c('#ec7f78')), rama((.12, .05, 0), .2, .15, .028, 3, c('#f2a6c0')), rama((-.02, .08, 0), .02, .24, .026, 3, c('#b48ad0'))
    hebras(L, seg=10, vuelta=5)
    for i in range(9):                      # concha
        a = math.radians(-62 + 15.5 * i)
        lamina(petalo(.17, .05, .5, 1.1), 4, 9, [c('#fbe3d6'), c('#f5c9bd')][i % 2], cadena(T(rot=(0, 0, math.degrees(a))), T(pos=(.33, -.14, .02), rot=(72, 0, 0))))
    for k in range(5):
        lamina(petalo(.105, .062, .5, .75), 5, 6, c('#f0b04a'), cadena(T(rot=(0, 0, 72 * k)), T(rot=(64, 0, 0)), T(pos=(-.02, -.18, .085))))
    for i in range(16):                     # algas
        x = RNG.uniform(-.42, .42)
        h = RNG.uniform(.14, .34)
        z = np.linspace(0, h, 16)
        L2 = np.stack([x + .02 * np.sin(z * 26 + i), .1 + 0 * z, z], 1)
        hebra(L2, .012 * np.linspace(1, .4, 16), [c('#3f9a7c'), c('#5fb39a')][i % 2], vuelta=6)


def palacio():
    """Palacio de cúpulas, a lo lejos."""
    MU, CU = c('#f3dcb8'), c('#3fa3ad')
    LZ = material('ventana', luz=.9, fibra=.4)
    for x, y, r, h, k in ((0, .08, .21, .4, 1.25), (-.36, 0, .12, .5, .85), (.36, 0, .12, .5, .85), (-.19, -.1, .115, .24, .8), (.19, -.1, .115, .24, .8)):
        revol([(r, 0), (r * .97, h * .5), (r * .98, h), (r * 1.12, h + .015), (r * 1.1, h + .045)], .025, lambda P, u, v: mezcla(np.broadcast_to(MU, P.shape), c('#e0a56a'), (v > .86) | (np.abs(v - .5) < .025)), T(pos=(x, y, 0)))
        R = r * k
        revol([(R * .78, h + .04), (R * 1.08, h + R * .5), (R * .98, h + R * 1.05), (R * .5, h + R * 1.62), (R * .12, h + R * 2.0), (.001, h + R * 2.15)], .0235, lambda P, u, v: mezcla(np.broadcast_to(CU, P.shape), c('#8fd0cf'), np.floor(u * 12) % 2 == 0), T(pos=(x, y, 0)))
        bola((x, y, h + R * 2.22), .019, ORO, .3, metal=.6)
        lunita(T(pos=(x, y, h + R * 2.22 + .05), rot=(90, 0, 0)), .028, .011)
        w = r * .3
        zv = h * .5 if r < .2 else h * .36
        lamina(lambda u, v, x=x, y=y, r=r, w=w, zv=zv: np.stack([x + (u - .5) * 2 * w, y - np.sqrt(np.maximum(r ** 2 - ((u - .5) * 2 * w) ** 2, 0)) - .012, zv - w * 1.3 + v * w * 3.2], 1), 7, 11, c('#ffd98a'), mat=LZ, borde=lambda u, v: v < .55 + .45 * (1 - np.abs(2 * u - 1)) ** .7)


def tabla():
    """Tabla de surf clavada en la arena, con un collar de flores."""
    lamina(lambda u, v: np.stack([(u - .5) * .3 * np.sin(np.pi * np.clip(.13 + v * .85, 0, 1)) ** .55, -.035 * np.sin(np.pi * u) + .05 * v ** 3, -.06 + v * 1.02], 1), 15, 50, lambda P, u, v: mezcla(mezcla(mezcla(np.broadcast_to(c('#f8ecd4'), P.shape), c('#4f9fc0'), np.abs(v - .3 - .06 * np.cos(u * 6)) < .045), c('#ef8fae'), np.abs(v - .41 - .06 * np.cos(u * 6)) < .035), c('#e9b84a'), np.abs(v - .5 - .06 * np.cos(u * 6)) < .02), doble=True)
    s = np.linspace(0, 1, 40)
    P = np.stack([(s - .5) * .32, -.05 - .03 * np.sin(np.pi * s), .77 - .17 * np.sin(np.pi * s)], 1)
    hebra(P, .007, MUSGO)
    for i, q in enumerate(P[1:-1:3]):
        margarita(q - [0, .015, 0], .034, [c('#ef6f8e'), c('#fbe3ec'), c('#f7a35c')][i % 3], (86, 0, 0))


def hibisco():
    """Mata de hibisco en flor."""
    semilla(16)
    for x, h, d in ((-.14, .34, -.05), (0, .46, .02), (.14, .38, .06)):
        tallo([(x * .4, 0, 0), (x, 0, h * .6), (x + d, -.01, h)], .012, VERDON)
    for i in range(15):
        a = RNG.uniform(-1, 1)
        hoja((a * .17, -.02, RNG.uniform(.03, .34)), RNG.uniform(.15, .22), .1, (58, 0, -a * 95 + RNG.uniform(-20, 20)), HOJA_T[i % 3])
    for (x, y, z), e, col in (((-.19, -.09, .36), 1, c('#ec5f7f')), ((.03, -.1, .5), 1.12, c('#f5899f')), ((.21, -.08, .4), .95, c('#f7a35c'))):
        t = T(pos=(x, y, z), rot=(68, 0, -30 * x * 4), esc=e)
        for k in range(5):
            lamina(petalo(.13, .125, .25, .7, .006), 7, 8, lambda P, u, v, col=col: mezcla(np.broadcast_to(col, P.shape), c('#8d1f3f'), suave(.32, .08, v)), cadena(T(rot=(14, 0, 72 * k)), t))
        P = t(curva([(0, 0, .01), (.01, -.02, .08), (.03, -.05, .13)], 14))
        hebra(P, .0085 * e, c('#f7d06a'))
        for q in P[-6:]:
            bola(q + RNG.normal(0, .008, 3), .0075, ORO, .7)


def rosal():
    """Rosal nocturno: rosas rosadas y lilas con sus moños."""
    semilla(24)
    for a in np.linspace(-1, 1, 7):
        tallo([(a * .1, 0, 0), (a * .26, .0, .2), (a * .34 + .03 * math.sin(a * 9), 0, .4 - .1 * abs(a))], .013, c('#4d3f55'))
    for i in range(60):
        a, z = RNG.uniform(-1, 1), RNG.uniform(.04, .5)
        x = a * (.36 - .25 * max(z - .3, 0))
        hoja((x, RNG.uniform(-.12, .05), z), RNG.uniform(.09, .14), .075, (RNG.uniform(35, 80), 0, -a * 80 + RNG.uniform(-50, 50)), [c('#5a5470'), c('#6d8454'), c('#4d5a55')][i % 3])
    for i, (x, y, z, e) in enumerate(((-.27, -.14, .3, 1), (-.09, -.17, .42, 1.1), (.13, -.17, .33, 1.15), (.29, -.12, .43, .9), (-.17, -.18, .14, .95), (.05, -.2, .16, .85), (.29, -.15, .17, .9), (.03, -.08, .55, .9), (-.3, -.08, .48, .8))):
        col = [c('#ef9ab8'), c('#b48ad0'), c('#f7cfdc'), c('#5b3f78')][i % 4]
        t = T(pos=(x, y, z), rot=(62, 0, -70 * x), esc=e)
        for q, (n, r, inc, l) in enumerate(((5, .05, 26, .075), (4, .032, 48, .062), (3, .016, 68, .05))):
            for k in range(n):
                lamina(petalo(l, l * 1.15, .5, .7), 5, 5, col * (1 - .1 * q), cadena(T(rot=(inc, 0, 0)), T(pos=(0, r * .35, .012 * q)), T(rot=(0, 0, 360 / n * k + 30 * q)), t))
        s = np.linspace(0, 1, 26)
        hebra(t(np.stack([.018 * (1 - s) * np.cos(s * 13), .018 * (1 - s) * np.sin(s * 13), .05 + .02 * s], 1)), .009 * e, col * .85)
    lazo_((-.2, -.2, .02 + .22), .13, c('#2f2436'), (0, 8, 0)), lazo_((.2, -.21, .27), .12, c('#ef9ab8'), (0, -8, 0))


def barco():
    """Velerito de lana."""
    CA, CA2 = c('#a9693f'), c('#c98a58')
    casco = lambda p: np.stack([p[:, 0] * (1.9 + .55 * np.clip(p[:, 2] / .25, 0, 1)), p[:, 1] * .8, p[:, 2] + .18 * (p[:, 0] / .2) ** 2 * np.clip(p[:, 2] / .25, 0, 1) * .5], 1)
    revol([(.001, 0), (.12, .015), (.18, .09), (.205, .2), (.2, .25)], .026, lambda P, u, v: mezcla(np.broadcast_to(CA, P.shape), mezcla(np.broadcast_to(CA2, P.shape), c('#f3e4c8'), v > .84), np.floor(v * 7) % 2 == 0), casco)
    revol([(.19, .21), (.001, .2)], .028, c('#d9b07c'), casco, fina=False)
    madera([(np.array([(.02, 0, .15), (.02, 0, .7), (.02, 0, 1.14)]), .02), (np.array([(-.27, 0, .98), (.02, 0, 1.0), (.31, 0, .98)]), .013), (np.array([(-.31, 0, .4), (.02, 0, .38), (.35, 0, .4)]), .013)], 10)
    lamina(lambda u, v: np.stack([.02 + (u - .5) * (.56 + .1 * v), -.03 - .15 * np.sin(np.pi * (.1 + .85 * v)) * np.sin(np.pi * u) ** .6, .97 - v * .56], 1), 30, 30, lambda P, u, v: mezcla(np.broadcast_to(c('#f8efdd'), P.shape), c('#d8493f'), np.floor(v * 5) % 2 == 1), doble=True)
    lamina(lambda u, v: np.stack([.04 + v * .46, -.02 - .04 * np.sin(np.pi * v), .9 - .52 * v + (u - .5) * .34 * v * 0 - u * (.5 * (1 - v))], 1), 14, 18, c('#f2e2c4'), doble=True)
    lamina(lambda u, v: np.stack([.02 - u * .2, .012 * np.sin(u * 8), 1.1 + (v - .5) * .09 * (1 - .5 * u)], 1), 9, 5, c('#e9b84a'), doble=True)
    hebras([(np.linspace((.02, 0, 1.08), (s * .42, 0, .31), 10), .005, PAJA) for s in (-1, 1)], seg=6, cabos=2)


def cofre():
    """Cofre abierto con ovillos dorados."""
    semilla(11)
    A, B = c('#8a5836'), c('#a8713f')
    caja = lambda z0, z1, col: revol([(.2, z0), (.215, (z0 + z1) / 2), (.21, z1)], .025, col, lambda p: np.stack([np.sign(p[:, 0]) * np.abs(p[:, 0] / .2) ** .45 * .29, np.sign(p[:, 1]) * np.abs(p[:, 1] / .2) ** .45 * .17, p[:, 2]], 1))
    caja(0, .2, lambda P, u, v: mezcla(np.broadcast_to(A, P.shape), B, np.floor(v * 4) % 2 == 0))
    lamina(lambda u, v: np.stack([(u - .5) * .6, .17 + .1 * np.cos(v * np.pi) * -1 + .02, .24 + .17 * np.sin(v * np.pi) + .12 * v], 1), 24, 15, lambda P, u, v: mezcla(np.broadcast_to(A * .8, P.shape), B, np.floor(v * 4) % 2 == 0), doble=True)
    for x in (-.2, .2):
        hebra(np.array([(x, -.185, .01), (x, -.195, .1), (x, -.185, .2)]), .017, ORO, vuelta=5)
    hebra(np.stack([np.linspace(-.3, .3, 30), -.18 + 0 * np.linspace(0, 1, 30), .205 + 0 * np.linspace(0, 1, 30)], 1), .015, ORO, vuelta=5)
    bola((0, -.205, .16), .035, ORO, .35, metal=.6)
    for i in range(34):
        x, y = RNG.uniform(-.24, .24), RNG.uniform(-.13, .12)
        z = .22 + .08 * (1 - (x / .26) ** 2) * RNG.uniform(.4, 1)
        if i % 4 == 0:
            ovillo((x, y, z + .02), .05, [c('#d8493f'), c('#4f9fc0'), c('#f0b9cf')][i % 3])
        else:
            bola((x, y, z), RNG.uniform(.026, .036), c('#f2c14e'), .3, metal=.55, esc=(1, 1, .6))
    for x, y in ((-.38, -.16), (.36, -.2), (.44, -.1), (-.3, -.25)):
        bola((x, y, .02), .032, c('#f2c14e'), .3, metal=.55, esc=(1, 1, .5))


def aro_():
    """Bastidor de bordar: el marco por el que se asoma cada mundo."""
    a = np.linspace(0, TAU, 160)
    for r, y, g, col in ((.47, 0, .021, PALO), (.436, -.012, .019, PALO2)):
        malla_ = np.stack([r * np.cos(a), y + 0 * a, .5 + r * np.sin(a)], 1)
        hebra(malla_, g, col, cabos=2, vuelta=1.2, rel=.03, seg=14, mat=material('madera', .55, .1, fibra=.25))
    for s in (-1, 1):
        bola((s * .028, -.005, .995), .026, PALO2, .5, material('madera', .55, .1, fibra=.25), (.7, 1, 1.2))
    hebra(np.array([(-.075, -.005, 1.0), (0, -.005, 1.0), (.075, -.005, 1.0)]), .009, ORO, cabos=1, rel=0, mat=material('oro', .35, 0, metal=.8, fibra=0))
    bola((.085, -.005, 1.0), .019, ORO, .35, metal=.8)
    s = np.linspace(0, 1, 60)
    hebra(np.stack([.035 * np.sin(s * TAU), -.012 + 0 * s, 1.075 - .055 * np.cos(s * TAU)], 1), .009, c('#a8293f'), vuelta=6)


def aro_tela():
    """La tela del bastidor, casi blanca para que cada mundo la tiña."""
    revol([(.001, 0), (.2, -.003), (.445, 0)], .0205, lambda P, u, v: mezcla(np.broadcast_to(c('#f6f1ea'), P.shape), c('#ddd4cb'), np.floor(v * 20) % 4 == 0), T(pos=(0, .012, .5), rot=(90, 0, 0)))


def cuerda():
    """Cordón rojo para colgar los bastidores más bajos."""
    z = np.linspace(-1.02, .02, 60)
    hebra(np.stack([.004 * np.sin(z * 9), 0 * z, z], 1), .013, c('#a8293f'), vuelta=6, cabos=2, seg=14)


PIEZAS_E = {
    # nombre: (función, alto, aspecto, centro, píxeles, inclinación, muestras, opciones)
    'cerca': (cerca, .56, 3.2, (0, 0, .19), 300, 8, 40, {}), 'arbol-seco': (arbol_seco, 1.2, 1.0, (0, 0, .49), 820, 6, 40, {}),
    'tendedero': (tendedero, 1.05, 1.85, (0, 0, .44), 560, 5, 44, LAMP(*[((x, -.12, .78), .05, 2) for x in (-.6, -.2, .2, .6)])),
    'hojas-grandes': (hojas_grandes, .86, 1.7, (0, 0, .33), 560, 10, 40, {}), 'tienda': (tienda, 1.2, 1.3, (0, 0, .5), 640, 8, 44, LAMP(((0, -.12, .3), .08, 5))),
    'palmera': (palmera, 1.36, 1.0, (.1, 0, .5), 860, 4, 40, {}), 'volcan-lejano': (volcan_lejano, .82, 2.2, (0, 0, .32), 480, 6, 40, LAMP(((0, -.35, .8), .08, 8))),
    'nido': (nido, .5, 1.45, (0, 0, .17), 320, 16, 40, {}), 'nube-rayo': (nube_rayo, .92, 1.15, (0, 0, .4), 520, 0, 40, LAMP(((-.22, -.3, .2), .05, 2), ((.04, -.3, .1), .05, 3), ((.27, -.3, .25), .05, 2))),
    'bambu': (bambu, 1.34, .85, (.04, 0, .55), 820, 4, 40, {}), 'farol-piedra': (farol_piedra, .92, .8, (0, 0, .39), 520, 9, 44, LAMP(((0, -.24, .47), .04, 4), ((-.2, -.5, .5), .1, 5))),
    'nota': (nota, .84, .9, (.03, 0, .38), 260, 0, 36, {}), 'arbol-fruta': (arbol_fruta, 1.26, 1.0, (0, 0, .5), 760, 6, 40, {}), 'canasta-fruta': (canasta_fruta, .62, 1.5, (.06, 0, .22), 340, 14, 40, {}),
    'calabaza': (calabaza, .62, 1.08, (.02, 0, .235), 380, 8, 44, LAMP(((0, -.45, .2), .05, 4))), 'torre': (torre, 1.82, .5, (0, 0, .8), 980, 3, 40, LAMP(((0, -.45, .83), .05, 5), ((.05, -.4, .4), .05, 3))),
    'farolillo': (farolillo, .52, .9, (0, 0, .19), 240, -4, 40, LAMP(((0, -.05, .06), .05, 3))), 'coral': (coral, .82, 1.35, (0, 0, .32), 480, 9, 40, {}),
    'palacio': (palacio, 1.18, 1.05, (0, 0, .5), 640, 5, 44, LAMP(((0, -.6, .3), .1, 8))), 'tabla': (tabla, 1.12, .42, (0, 0, .45), 640, 5, 40, {}),
    'hibisco': (hibisco, .76, 1.05, (0, 0, .3), 460, 8, 40, {}), 'rosal': (rosal, .78, 1.25, (0, 0, .31), 520, 9, 44, {}),
    'barco': (barco, 1.34, 1.0, (0, 0, .57), 700, 5, 40, {}), 'cofre': (cofre, .66, 1.6, (.02, 0, .24), 400, 14, 44, {}),
    'cuerda': (cuerda, 1.0, .06, (0, 0, -.5), 420, 0, 30, {}),
    'aro': (aro_, 1.2, .9, (0, 0, .56), 620, 0, 44, {}), 'aro-tela': (aro_tela, 1.2, .9, (0, 0, .56), 520, 0, 30, {}),
}

if __name__ == '__main__':
    pr = '--prueba' in sys.argv
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or PIEZAS_E:
        try:
            f, alto, asp, ctr, px, inc, mu, op = PIEZAS_E[n]
            limpiar(), semilla(5)
            f(), pelusa()
            camara(ctr, alto, asp, inc)
            calcular(n, px * (.5 if pr else 1), asp, 8 if pr else round(mu * .6), prueba=pr, **op)
        except Exception as e:
            import traceback
            print('FALLA', n, repr(e), traceback.format_exc()[-600:], flush=True)
