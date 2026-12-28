# elena.py: Doña Elena, la mamá de Moonlight, tejiendo en el corredor de la casa. También el catálogo del taller, la cumbre
# donde nace el río y un pececito para el lago. Ella sale en partes (cuerpo, cabeza, brazos), igual que Moonlight, para animarla.
from escenas import *

PIEL_E, PIEL_S = c('#b67c55'), c('#8f5a3b')
CABELLO, CANA = c('#38241e'), c('#8f7d72')
BLUSA, FALDA, CHAL, BARRO, MOSTAZA = c('#c9694b'), c('#3f5f7d'), c('#3e8078'), c('#b5613f'), c('#d99a35')
CARNET = c('#6d3f28')
CUADROS_ = [c('#f3e6cf'), MOSTAZA, BARRO, c('#3e8078'), c('#a4637f'), c('#7d9a62')]


def curvas(P):
    return curva(P, 30)


def mecedora():
    """La silla de siempre: respaldo de barrotes, brazos y dos patines curvos."""
    M, M2 = c('#8c5a3c'), c('#a26c48')
    L = []
    for s in (-1, 1):
        L += [(curvas([(s * .29, .12, .03), (s * .285, .15, .4), (s * .275, .2, .78), (s * .262, .23, .985)]), .021, M), (np.array([(s * .3, -.27, .03), (s * .3, -.275, .25), (s * .3, -.28, .475)]), .02, M),
              (curvas([(s * .288, .17, .475), (s * .315, -.05, .495), (s * .32, -.3, .487), (s * .315, -.35, .47)]), .025, M2),
              (curvas([(s * .3, -.46, .055), (s * .3, -.25, .012), (s * .3, 0, 0), (s * .3, .25, .012), (s * .3, .44, .06)]), .023, M2)]
    for x in np.linspace(-.19, .19, 6):
        L.append((curvas([(x, .13, .36), (x, .17, .62), (x * .98, .215, .95)]), .0115, M2))
    L += [(curvas([(-.275, .23, .97), (-.14, .235, 1.03), (0, .235, 1.055), (.14, .235, 1.03), (.275, .23, .97)]), .031, M), (curvas([(-.27, .19, .7), (0, .2, .715), (.27, .19, .7)]), .014, M),
          (np.array([(-.3, -.27, .33), (0, -.275, .33), (.3, -.27, .33)]), .019, M)]
    hebras(L, seg=12, vuelta=5, rel=.1)
    for s in (-1, 1):
        bola((s * .262, .23, 1.005), .031, M2, .7), bola((s * .315, -.355, .468), .027, M2, .95), bola((s * .3, -.465, .056), .025, M2, .95)


def cuadritos(P, u, v):
    """Manta de cuadritos de la abuela: cada uno, de afuera hacia adentro, cambia de color."""
    nx, ny = 5, 5
    fx, fy = u * nx, v * ny
    i, j = np.floor(fx).astype(int), np.floor(fy).astype(int)
    d = np.maximum(np.abs(fx - i - .5), np.abs(fy - j - .5))
    k = (i * 2 + j * 3) % 5
    pal = np.array(CUADROS_)
    centro, medio = pal[1 + (k + 2) % 5], pal[1 + k]
    out = np.where((d < .17)[:, None], centro, np.where((d < .36)[:, None], medio, pal[0]))
    return out * RNG.uniform(.94, 1.06, (len(P), 1))


def cuerpo_e():
    mecedora()
    w = .0235
    revol([(.2, .33), (.215, .39), (.2, .47), (.17, .56), (.142, .63), (.122, .675), (.06, .695), (.001, .7)], w, lambda P, u, v: mezcla(np.broadcast_to(BLUSA, P.shape), BLUSA * .82, (np.floor(v * 22) % 4) == 0), T(esc=(1.02, .86, 1)))
    for s in (-1, 1):
        miembro([(s * .09, .04, .37), (s * .115, -.16, .368), (s * .118, -.3, .335), (s * .112, -.315, .18), (s * .105, -.315, .1)], .1, .064, w, lambda P, u, v: np.broadcast_to(FALDA, P.shape))
        miembro([(s * .105, -.315, .12), (s * .105, -.32, .06)], .043, .043, .02, PIEL_E)
        miembro([(s * .105, -.32, .035), (s * .115, -.43, .022)], .052, .056, .021, c('#7a4632'))
        hebra(curvas([(s * .06, -.37, .06), (s * .108, -.385, .092), (s * .156, -.365, .06)]), .0095, c('#5f3424'))
    # la manta que está tejiendo, sobre las rodillas y hasta casi el suelo
    def manta(u, v):
        x = (u - .5) * (.5 + .1 * v)
        baja = np.clip((v - .46) / .54, 0, 1)
        y = -.13 - .285 * np.clip(v / .46, 0, 1) - .035 * np.sin(baja * np.pi * .5) - .018 * np.cos(u * 21) * baja
        z = .492 - .03 * np.clip(v / .46, 0, 1) ** 2 - .018 * (np.abs(u - .5) * 2) ** 2 - baja * (.265 + .02 * np.cos(u * 12)) - .014 * np.sin(u * np.pi * 2) ** 2
        return np.stack([x, y, z], 1)
    lamina(manta, 36, 34, cuadritos, doble=True)
    borde = np.linspace(0, 1, 46)
    hebra(manta(borde, np.ones(46)), .0125, CREMA)
    for u in np.linspace(.03, .97, 14):
        p = manta(np.array([u]), np.array([1.]))[0]
        hebras([(np.array([p, p + [RNG.normal(0, .006), -.004, -.03], p + [RNG.normal(0, .01), -.004, -.058]]), .0045, CREMA) for _ in range(4)], cabos=2)
    # chal con ondas, prendido con una flor
    def chal(u, v):
        a = (u * 1.78 + .11) * np.pi
        r = .118 + .17 * v ** .8 + .008 * np.sin(u * 60) * suave(.8, 1, v)
        return np.stack([-r * np.cos(a), r * -np.sin(a) * .9 + .02, .7 - .2 * v ** 1.15 - .012 * np.abs(np.sin(u * 30)) * suave(.8, 1, v)], 1)
    lamina(chal, 56, 9, lambda P, u, v: mezcla(np.broadcast_to(CHAL, P.shape), CREMA, (v > .86) | ((v > .5) & (v < .6))))


def cabeza_e():
    w, R, z = .0235, .2, .86
    revol([(r, q + z) for r, q in esfera(R, .97)], w, lambda P, u, v: rubor(np.broadcast_to(PIEL_E, P.shape), P, [(-.125, -.15, .8), (.125, -.15, .8)], .062, c('#cf6650'), .7))
    sup = lambda x, z_, e=1.055: (x, -math.sqrt(max((R * e) ** 2 - x * x - ((z_ - z) / .97) ** 2, 0)), z_)
    OSC = c('#1e1412')
    for s in (-1, 1):
        # ojos cafés, abiertos y serenos, con sus líneas de sonreír
        p = np.array(sup(s * .077, .848, 1.02))
        revol([(q, k) for q, k in esfera(.0195, 1.18, 10)], .0085, OSC, T(pos=tuple(p)), pelo=.2)
        bola(p + [-.006, -.019, .009], .0052, c('#fff6ea'), .25)
        bordado([[sup(s * (.045 + .064 * k), .87 + .015 * math.sin(math.pi * k), 1.07) for k in np.linspace(0, 1, 6)]], .006, OSC)
        bordado([[sup(s * (.04 + .078 * k), .925 + .014 * math.sin(math.pi * (k * .8 + .1)), 1.07) for k in np.linspace(0, 1, 6)]], .0088, CABELLO * 1.3)
        bordado([[sup(s * .147, .85 - q, 1.045), sup(s * .163, .853 - q * 1.7, 1.04)] for q in (0, .014)], .0028, PIEL_S)
    bola(sup(0, .822, 1.035), .0165, PIEL_E * .9, .95, material('lana'), (1.1, .8, .9))
    bordado([[sup(x, .781 - .031 * (1 - (x / .062) ** 2)) for x in np.linspace(-.062, .062, 10)]], .0082, c('#8e3a34'))
    for s in (-1, 1):
        bordado([[sup(s * .07, .792), sup(s * .074, .778)]], .0035, PIEL_S)
    # lentes redondos, de aro fino
    MG = material('aro-lentes', .22, 0, metal=.35, fibra=.0)
    a = np.linspace(0, TAU, 44)
    for s in (-1, 1):
        ctr = np.array([s * .079, -.226, .847])
        X = np.stack([.06 * np.cos(a), .02 * np.maximum(s * np.cos(a), 0), .055 * np.sin(a)], 1)
        hebra(X + ctr, .0062, CARNET, cabos=1, rel=0, mat=MG)
        hebra(curvas([(s * .137, -.204, .855), (s * .19, -.12, .872), (s * .212, -.02, .868)]), .0055, CARNET, cabos=1, rel=0, mat=MG)
    hebra(curvas([(-.02, -.228, .855), (0, -.238, .866), (.02, -.228, .855)]), .0058, CARNET, cabos=1, rel=0, mat=MG)
    # cabello colocho: cientos de resortes de hilo, sueltos y redondos, con unas pocas canas
    def casco(u, v):
        a, b = (u - .5) * np.pi * 1.24, v * np.pi * .66                 # de oreja a oreja por detras, y del remolino a la nuca
        q = R * 1.04
        return np.stack([q * np.sin(a) * np.sin(b), .02 + q * np.cos(a) * np.sin(b), z + .012 + q * np.cos(b)], 1)
    lamina(casco, 34, 20, CABELLO, fina=False)
    # raices repartidas parejo por la cabeza (espiral aurea) y una fila mas en la linea de la frente
    N = 250
    D = [np.array([math.sin(math.acos(1 - 1.42 * (i + .5) / N)) * math.sin(i * 2.39996), -math.sin(math.acos(1 - 1.42 * (i + .5) / N)) * math.cos(i * 2.39996), 1 - 1.42 * (i + .5) / N]) for i in range(N)]
    D += [np.array([math.sin(b) * .72, -math.cos(b) * .72, .69]) for b in np.linspace(-1.25, 1.25, 17)]
    L = []
    for i, d in enumerate(D):
        orilla = i >= N
        # la cara queda despejada: ahi solo nacen los colochos de la frente
        if not orilla and ((d[1] < -.2 and d[2] < .7 and abs(d[0]) < .87) or (d[2] < -.05 and d[1] < .12 and abs(d[0]) < .85)):
            continue
        frente = orilla or d[1] < -.25
        lado = math.copysign(1, d[0] + .03)
        raiz = np.array([0, .014, z + .016]) + d * R * 1.07
        largo = RNG.uniform(.05, .068) if orilla else RNG.uniform(.07, .1) if frente else RNG.uniform(.13, .17) + .06 * max(0, -d[2] + .25)
        va = np.array([d[0] + lado * (.95 if frente else .2), d[1] * (.3 if frente else .75), 0]) * RNG.uniform(.45, .7)
        vu = largo / .034
        n = int(vu * 15) + 8
        s_ = np.linspace(0, 1, n)
        eje = raiz + np.outer(s_, va * largo) + np.outer(np.sin(s_ * np.pi * .5), d * (.03 + .03 * (i % 3))) - np.outer(s_ ** 1.25 * largo * (.6 if frente else 1.0), [0, 0, 1])
        r = (.0215 if orilla else RNG.uniform(.024, .03)) * np.interp(s_, [0, .12, .8, 1], [.5, 1, .95, .45])
        a = s_ * TAU * vu * (1 if i % 2 else -1) + RNG.uniform(0, TAU)
        cana = RNG.uniform() < (.16 if abs(d[0]) > .55 and not orilla else .03)
        # el resorte se inclina un poco: asi cada vuelta se lee como un colocho y no como una raya
        P = eje + np.stack([r * np.cos(a), r * np.sin(a), .42 * r * np.sin(a + (0 if i % 2 else np.pi))], 1)
        L.append((P, .0105 * np.interp(s_, [0, .1, .85, 1], [.7, 1, 1, .6]), CANA if cana else CABELLO * RNG.uniform(.8, 1.7)))
    hebras(L, seg=7, cabos=2, vuelta=4, rel=.16)
    # diadema mostaza con una flor, hermana de la que lleva Moonlight
    b = np.linspace(-1.62, 1.62, 40)
    for k in (-1, 0, 1):
        hebra(np.stack([np.sin(b) * .238, np.full(40, -.045 + .017 * k), z + .018 + np.cos(b) * .238], 1), .0115, MOSTAZA * (1 + .08 * k), vuelta=8)
    flor(6, .056, .06, .0145, BLUSA, ORO, .022, T(pos=(-.165, -.175, 1.035), rot=(66, 0, -32)), red=.4)
    lamina(petalo(.075, .045, .3, .8), 4, 7, VERDE, T(pos=(-.215, -.165, 1.0), rot=(60, 0, 60)))


def brazo_ei():
    """Brazo que sostiene el tejido con su aguja."""
    miembro([(.15, -.04, .6), (.245, -.13, .51), (.165, -.27, .49)], .06, .056, .0235, BLUSA)
    miembro([(.19, -.245, .492), (.105, -.335, .5)], .037, .044, .021, PIEL_E)
    a, b_ = np.array([.2, -.37, .45]), np.array([-.03, -.405, .575])
    hebra(np.linspace(a, b_, 16), .0068, c('#d8b98a'), cabos=1, rel=0, mat=material('madera', .4, 0, fibra=.2))
    bola(a, .0145, BARRO, .4)
    lamina(lambda u, v: np.stack([-.005 + (u - .5) * .17 + .012 * np.sin(v * 5), -.402 - .014 * np.sin(v * 4 + u * 2), .555 - .046 * (u - .5) * 2 - v * .135], 1), 13, 11, lambda P, u, v: np.array([MOSTAZA, CREMA, CHAL, CREMA])[(np.floor(v * 8) % 4).astype(int)], doble=True)
    hebra(curvas([(-.08, -.4, .585), (-.13, -.42, .5), (-.1, -.43, .4), (-.16, -.44, .28)]), .0062, MOSTAZA)


def brazo_ed():
    """Brazo de la otra aguja: es el que se mueve."""
    miembro([(-.15, -.04, .6), (-.25, -.13, .505), (-.17, -.27, .49)], .06, .056, .0235, BLUSA)
    miembro([(-.195, -.245, .492), (-.115, -.335, .5)], .037, .044, .021, PIEL_E)
    a, b_ = np.array([-.215, -.37, .45]), np.array([.03, -.415, .585])
    hebra(np.linspace(a, b_, 16), .0068, c('#d8b98a'), cabos=1, rel=0, mat=material('madera', .4, 0, fibra=.2))
    bola(a, .0145, BARRO, .4)


# ---------- el corredor de la casa ----------
def corredor():
    """Corredor de casa de campo costarricense: pared clara con zócalo azul, tejas, baranda, veranera y helechos colgados."""
    semilla(31)
    MURO, ZOC, MAD, MAD2 = c('#f3e7d2'), c('#4f86a6'), c('#8c5a3c'), c('#a26c48')
    lamina(lambda u, v: np.stack([(u - .5) * 1.9, .34 + 0 * u, .02 + v * 1.02], 1), 74, 40, lambda P, u, v: mezcla(mezcla(np.broadcast_to(MURO, P.shape), ZOC, P[:, 2] < .235), CREMA * .82, (P[:, 2] >= .235) & (P[:, 2] < .262)), fina=False, pelo=.6)
    # piso de ladrillo tejido
    lamina(lambda u, v: np.stack([(u - .5) * 2.06, .36 - v * .84, .05 + 0 * u], 1), 78, 32, lambda P, u, v: mezcla(np.broadcast_to(BARRO, P.shape), c('#cf8260'), (np.floor(P[:, 0] / .13) + np.floor(P[:, 1] / .13)) % 2), fina=False, pelo=.4)
    hebras([(np.array([(-1.03, -.485, z), (0, -.49, z), (1.03, -.485, z)]), .026, c('#9c8f97') * k) for z, k in ((.028, 1), (-.012, .85))], seg=12, vuelta=9)
    # puerta entreabierta y ventana encendida
    lamina(lambda u, v: np.stack([-.5 + (u - .5) * .33, .315 + 0 * u, .055 + v * .69], 1), 14, 27, lambda P, u, v: mezcla(np.broadcast_to(c('#3e8078'), P.shape), c('#33695f'), (np.floor(u * 4) % 2)), fina=False)
    madera([(np.array([(-.68, .3, .05), (-.68, .3, .4), (-.68, .3, .77)]), .02), (np.array([(-.32, .3, .05), (-.32, .3, .4), (-.32, .3, .77)]), .02), (np.array([(-.7, .3, .77), (-.5, .3, .775), (-.3, .3, .77)]), .022)])
    bola((-.375, .285, .4), .016, ORO, .35)
    luz_ = material('ventana', luz=.55, fibra=.4)
    lamina(lambda u, v: np.stack([.46 + (u - .5) * .42, .322 + 0 * u, .43 + v * .33], 1), 17, 14, c('#ffd98a'), mat=luz_)
    for s in (-1, 1):
        lamina(lambda u, v, s=s: np.stack([.46 + s * (.205 - u * (.13 + .05 * (1 - v))), .308 - .008 * np.sin(u * 14), .43 + v * .33], 1), 6, 14, lambda P, u, v: mezcla(np.broadcast_to(CREMA, P.shape), c('#d98f7a'), (np.floor(v * 9) % 4) == 0), doble=True)
    madera([(np.array(p), .017) for p in ([(.24, .3, .42), (.24, .3, .6), (.24, .3, .775)], [(.68, .3, .42), (.68, .3, .6), (.68, .3, .775)], [(.22, .3, .775), (.46, .3, .778), (.7, .3, .775)], [(.46, .3, .43), (.46, .3, .6), (.46, .3, .77)], [(.24, .3, .6), (.46, .3, .6), (.68, .3, .6)])])
    lamina(lambda u, v: np.stack([.46 + (u - .5) * .5, .24 - .06 * v * 0 + 0 * u, .36 + v * .06], 1), 20, 4, MAD2, fina=False)
    for i, x in enumerate(np.linspace(.25, .67, 8)):
        margarita((x, .22, .435 + .012 * (i % 2)), .03, [BLUSA, BLANCO, MOSTAZA, ROSAS[1]][i % 4], (78, 0, RNG.uniform(-20, 20)))
    # postes y baranda
    for x in (-.98, .98):
        revol([(.034, .05), (.034, .16), (.024, .19), (.03, .5), (.024, .8), (.036, .84), (.036, .93)], .02, MAD, T(pos=(x, -.38, 0)), fina=False)
    for x0, x1 in ((-.98, -.56), (.56, .98)):
        hebras([(np.array([(x0, -.38, z), ((x0 + x1) / 2, -.38, z), (x1, -.38, z)]), r, MAD2) for z, r in ((.36, .019), (.11, .014))], seg=12, vuelta=6, rel=.1)
        hebras([(np.array([(x, -.38, .1), (x, -.38, .23), (x, -.38, .36)]), .011, MAD) for x in np.linspace(x0, x1, 7)[1:-1]] , seg=10, vuelta=4, rel=.1)
        q = x0 if x0 < 0 else x1
    revol([(.03, .05), (.03, .39), (.02, .42)], .02, MAD, T(pos=(-.56, -.38, 0)), fina=False), revol([(.03, .05), (.03, .39), (.02, .42)], .02, MAD, T(pos=(.56, -.38, 0)), fina=False)
    # viga y techo de tejas
    hebras([(np.array([(-1.06, -.38, .945), (0, -.38, .95), (1.06, -.38, .945)]), .03, MAD)], seg=14, vuelta=7, rel=.1)
    for k in range(6):
        y, z, n = .3 - k * .148, 1.3 - k * .062, 17
        for i in range(n + (k % 2)):
            x = (i - (n - 1 + (k % 2)) / 2) * .134
            lamina(petalo(.23, .155, -.16, 1.1), 6, 8, np.array([BARRO, c('#cf8260'), c('#a5502f'), c('#bd6a4a')][(i * 2 + k * 3) % 4]) * RNG.uniform(.92, 1.08), cadena(T(rot=(-22, 0, 0)), T(rot=(0, 0, 180)), T(pos=(x, y, z))))
    lamina(lambda u, v: np.stack([(u - .5) * 2.24, .32 - v * .84, 1.285 - v * .35], 1), 60, 24, BARRO * .72, fina=False)
    hebras([(np.array([(-1.15, .3, 1.325), (0, .3, 1.335), (1.15, .3, 1.325)]), .036, c('#a5502f'))], seg=12, vuelta=9)
    # helechos colgados
    for x, z in ((-.2, .72), (.2, .75)):
        hebras([(np.array([(x, -.36, .94), (x + d, -.36, z + .11), (x + d * 2, -.36, z + .05)]), .0045, CREMA) for d in (-.03, .03)], cabos=2)
        revol([(.001, z - .04), (.05, z - .03), (.07, z + .02), (.068, z + .055)], .018, lambda P, u, v: mezcla(np.broadcast_to(CREMA, P.shape), MOSTAZA, np.floor(v * 6) % 2), T(pos=(x, -.36, 0)))
        for i in range(16):
            a = RNG.uniform(0, TAU)
            lamina(petalo(RNG.uniform(.13, .2), .034, -.55, .8), 3, 9, [VERDE, MUSGO, VERDON][i % 3], T(pos=(x + .03 * math.cos(a), -.36 + .03 * math.sin(a), z + .055), rot=(RNG.uniform(-8, 38), 0, math.degrees(a) - 90)))
    # veranera: sube por el poste derecho y se derrama sobre las tejas
    VR = [c('#c9417f'), c('#d9609a'), c('#b53471'), c('#e58ab4')]
    eje = curva([(.98, -.42, .06), (1.03, -.43, .4), (.95, -.44, .75), (.93, -.5, .98), (.7, -.56, 1.0), (.42, -.57, .985), (.2, -.57, .965)], 120)
    hebra(eje, np.linspace(.019, .008, 120), CORTEZA)
    for i in range(170):
        s_ = RNG.uniform(.2, 1) ** .8
        p = eje[int(s_ * 119)] + RNG.normal(0, 1, 3) * [.062, .028, .05]
        e = RNG.uniform(.75, 1.15)
        if RNG.uniform() < .3:
            lamina(petalo(.062 * e, .04 * e, .3, .8), 4, 5, [VERDE, MUSGO, SALVIA][i % 3], T(pos=tuple(p + [0, .01, 0]), rot=(RNG.uniform(40, 100), 0, RNG.uniform(-180, 180))))
        else:
            col = VR[RNG.integers(4)]
            t = T(pos=tuple(p), rot=(RNG.uniform(50, 105), 0, RNG.uniform(-50, 50)))
            for k in range(3):
                lamina(petalo(.045 * e, .042 * e, .35, .9), 4, 4, col, cadena(T(rot=(0, 0, 120 * k + RNG.uniform(0, 60))), t))
            bola(t(np.array([[0, 0, .012]]))[0], .0055, c('#fbeec2'), .6)


def mesita():
    """Mesita con tapete, café recién chorreado y un florero."""
    M = c('#8c5a3c')
    hebras([(curvas([(.04 * math.cos(a), .04 * math.sin(a), .36), (.07 * math.cos(a), .07 * math.sin(a), .2), (.17 * math.cos(a), .15 * math.sin(a), .0)]), .019, M) for a in (.6, 2.55, 4.7)], seg=12, vuelta=5, rel=.1)
    revol([(.2, .36), (.215, .375), (.2, .39), (.001, .392)], .026, c('#a26c48'), fina=False)
    lamina(lambda u, v: np.stack([(.05 + .19 * v + .018 * np.sin(u * TAU * 9) * v) * np.cos(u * TAU), (.05 + .19 * v + .018 * np.sin(u * TAU * 9) * v) * np.sin(u * TAU), .398 - .07 * suave(.78, 1, v)], 1), 60, 9, lambda P, u, v: mezcla(np.broadcast_to(CREMA, P.shape), c('#d98f7a'), (v > .55) & (v < .68)), doble=True)
    revol([(.001, .4), (.05, .402), (.064, .412), (.05, .408), (.001, .408)], .014, BLANCO, T(pos=(-.075, -.07, 0)))
    revol([(.001, .41), (.03, .412), (.042, .44), (.045, .485), (.04, .487), (.036, .465), (.001, .463)], .0125, lambda P, u, v: mezcla(mezcla(np.broadcast_to(c('#5f9aa8'), P.shape), CREMA, (v > .34) & (v < .44)), c('#4a2a1c'), v > .83), T(pos=(-.075, -.07, 0)))
    hebra(curvas([(-.118, -.075, .475), (-.146, -.08, .462), (-.142, -.08, .432), (-.114, -.075, .43)]), .0072, c('#5f9aa8'))
    revol([(.001, .4), (.034, .402), (.046, .44), (.026, .5), (.032, .53)], .014, MOSTAZA, T(pos=(.09, .02, 0)))
    for k, (dx, h, col) in enumerate(((-.05, .72, BLUSA), (.02, .77, BLANCO), (.07, .7, ROSAS[1]))):
        hebra(curvas([(.09, .02, .5), (.09 + dx * .5, .01, (h + .5) / 2), (.09 + dx, 0, h)]), .006, MUSGO)
        margarita((.09 + dx, -.012, h), .042, col, (74, 0, 10 * (k - 1)))
        lamina(petalo(.075, .035, .3, .8), 4, 6, VERDE, T(pos=(.09 + dx * .5, .0, .6), rot=(55, 0, 60 * (1 - k))))


def maceta():
    """Maceta de barro rebosante de chinas."""
    semilla(12)
    revol([(.001, 0), (.09, .004), (.115, .06), (.135, .15), (.15, .17), (.15, .2), (.13, .2), (.12, .18), (.001, .175)], .023, lambda P, u, v: mezcla(np.broadcast_to(BARRO, P.shape), CREMA, (v > .3) & (v < .36)))
    for i in range(34):
        a, r = RNG.uniform(0, TAU), RNG.uniform(0, .13)
        lamina(petalo(RNG.uniform(.09, .16), .06, .3, .8), 4, 7, [VERDE, MUSGO, SALVIA, VERDON][i % 4], T(pos=(r * math.cos(a), r * math.sin(a), .18), rot=(RNG.uniform(20, 80), 0, math.degrees(a) - 90)))
    for i in range(17):
        a, r = i * 2.4, .035 * math.sqrt(i) + .01
        p = (r * math.cos(a) * 1.15, r * math.sin(a) - .04, .36 - r * .75 + RNG.uniform(0, .02))
        hebra(curvas([(p[0] * .3, p[1] * .3, .2), (p[0] * .8, p[1] * .8, .28), p]), .005, MUSGO)
        margarita(p, .042, [BLUSA, ROSAS[1], c('#e9896a'), ROSAS[0]][i % 4], (62 + RNG.uniform(-14, 14), 0, RNG.uniform(-40, 40)))


# ---------- el catálogo del taller ----------
def lunita_plana(t, r, w, col=ORO):
    a = np.linspace(-2.3, 2.3, 34) + 2.7
    hebra(t(np.stack([r * np.cos(a), r * np.sin(a), 0 * a], 1)), w * np.sin(np.linspace(.1, np.pi - .1, 34)), col)


def catalogo():
    """Folleto de tela abierto sobre su atril, con muestritas prendidas en cada página."""
    M, M2, TAPA = c('#8c5a3c'), c('#a26c48'), c('#7b4a6e')
    hebras([(np.array([(s * .27, -.06, 0), (s * .2, .02, .42), (s * .12, .1, .9)]), .021, M) for s in (-1, 1)] + [(np.array([(0, .34, 0), (0, .2, .5), (0, .11, .88)]), .019, M), (np.array([(-.36, -.07, .355), (0, -.075, .35), (.36, -.07, .355)]), .026, M2), (np.array([(-.13, .1, .87), (0, .1, .88), (.13, .1, .87)]), .018, M2)], seg=12, vuelta=6, rel=.1)
    t = T(pos=(0, -.035, .385), rot=(75, 0, 0))                      # plano de las páginas: x a lo ancho, y hacia arriba
    for s in (-1, 1):
        hoja_ = lambda u, v, s=s, m=0, h=0: t(np.stack([s * (.006 + u * (.345 + m)), -m + v * (.47 + 2 * m), h + .035 * np.sin(np.minimum(u * 1.25, 1) * np.pi) ** .8 * .9 + .012 * (1 - u)], 1))
        lamina(lambda u, v, f=hoja_: f(u, v, m=.018, h=-.024), 19, 26, TAPA, doble=True)
        for q in (-.012, -.005, .002):
            lamina(lambda u, v, f=hoja_, q=q: f(u * (1 - .4 * abs(q)), v, h=q), 24, 32, c('#f7eedc') * (1 + q * 3), pelo=.35, doble=True)
        # muestritas: cada una con su marco de color y algo prendido
        for i, (px, py) in enumerate(((.095, .34), (.255, .34), (.095, .135), (.255, .135))):
            k = i + (0 if s < 0 else 4)
            px = px if s > 0 else .35 - px
            zc = .035 * math.sin(min(px / .345 * 1.25, 1) * math.pi) ** .8 * .9 + .018
            col = [c('#e9b7bd'), c('#b9cfc0'), c('#f0d08c'), c('#c3a6d6'), c('#a9cbd6'), c('#efc1a0'), c('#d6d99a'), c('#d9a3b5')][k]
            lamina(lambda u, v, px=px, py=py, zc=zc, s=s: t(np.stack([s * px + (u - .5) * .128, py + (v - .5) * .155, zc + 0 * u], 1)), 8, 9, col, doble=True)
            q = T(pos=tuple(t(np.array([[s * px, py + .008, zc + .012]]))[0]), rot=(75, 0, 0))
            if k in (0, 5):
                flor(6, .034, .037, .0095, [MALVA, BLUSA][k > 0], ORO, .014, q, red=.4)
            elif k in (1, 6):
                lunita_plana(q, .032, .011, ORO)
            elif k in (2, 7):
                a = np.linspace(0, TAU, 40)
                hebra(q(np.stack([.0021 * 16 * np.sin(a) ** 3, .0021 * (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a)), 0 * a], 1)), .0065, c('#c23a45'))
            else:
                ovillo(q(np.array([[0, 0, .012]]))[0], .03, [c('#5f9aa8'), MOSTAZA][k > 3])
            hebras([(t(np.array([[s * px + x0, py - .092 - y0, zc], [s * px + x0 + .03, py - .093 - y0, zc + .002], [s * px + x0 + l, py - .092 - y0, zc]])), .0032, c('#a58a9b')) for x0, y0, l in ((-.045, 0, .09),)], cabos=2)
    hebra(t(np.stack([np.zeros(20), np.linspace(-.01, .48, 20), np.full(20, .012)], 1)), .0095, ORO)
    hebra(curvas([tuple(t(np.array([[.02, .47, .02]]))[0]), (.035, -.06, .6), (.05, -.12, .4), (.045, -.13, .22)]), .0085, c('#c23a45'))
    for d in RNG.normal(0, .008, (12, 2)):
        hebra(np.array([(.045, -.13, .23), (.045 + d[0], -.13 + d[1], .2), (.045 + 1.7 * d[0], -.13 + d[1], .165)]), .0038, c('#c23a45'), cabos=2)


def tapa():
    """La tapa del catálogo vista de frente: tela ciruela, luna, flor y un parche claro donde va el nombre."""
    TAPA, B = c('#7b4a6e'), c('#e9d3a0')
    lamina(lambda u, v: np.stack([(u - .5) * .74, 0 * u, v * 1.0], 1), 40, 52, lambda P, u, v: TAPA * (1 + .1 * np.sin(np.floor(v * 52) * 1.7)[:, None]), doble=False)
    P = [(-.33, .04), (.33, .04), (.33, .96), (-.33, .96), (-.33, .04)]
    for (x0, z0), (x1, z1) in zip(P[:-1], P[1:]):
        n = int(round(math.hypot(x1 - x0, z1 - z0) / .034))
        hebras([(np.array([(x0 + (x1 - x0) * (i + .16) / n, -.02, z0 + (z1 - z0) * (i + .16) / n), (x0 + (x1 - x0) * (i + .5) / n, -.03, z0 + (z1 - z0) * (i + .5) / n), (x0 + (x1 - x0) * (i + .84) / n, -.02, z0 + (z1 - z0) * (i + .84) / n)]), .0052, B) for i in range(n)], cabos=2)
    t = T(pos=(0, -.03, .7), rot=(90, 0, 0))
    a = np.linspace(-2.25, 2.25, 60) + 2.75
    for k in range(4):
        r = .15 - .012 * k
        hebra(t(np.stack([r * np.cos(a), r * np.sin(a), .004 * k + 0 * a], 1)), (.022 - .002 * k) * np.sin(np.linspace(.1, np.pi - .1, 60)), B * (1 - .04 * k), vuelta=9)
    flor(6, .085, .092, .017, MALVA * 1.15, ORO, .034, T(pos=(.055, -.045, .69), rot=(90, 0, 8)), red=.4)
    for x, z, r in ((-.05, .86, .012), (.17, .84, .01), (.2, .6, .011)):
        for q in range(2):
            d = np.array([math.cos(q * np.pi / 2), 0, math.sin(q * np.pi / 2)]) * r * 2
            hebra(np.array([(x, -.028, z) - d, (x, -.034, z), (x, -.028, z) + d]), r * .45, B, cabos=2)
    lamina(lambda u, v: np.stack([(u - .5) * .54, -.022 + 0 * u, .15 + v * .25], 1), 34, 16, c('#f6ecd8'), pelo=.5)
    for z in (.158, .392):
        hebras([(np.array([(x, -.034, z), (x + .009, -.038, z), (x + .018, -.034, z)]), .004, MALVA) for x in np.arange(-.255, .24, .031)], cabos=2)
    for x in (-.258, .258):
        hebras([(np.array([(x, -.034, z), (x, -.038, z + .009), (x, -.034, z + .018)]), .004, MALVA) for z in np.arange(.17, .37, .031)], cabos=2)


# ---------- la montaña y el agua ----------
def cumbre():
    """Montañas de lana con nieve: detrás nace el río."""
    semilla(23)
    LA, LB, VE, NI = c('#8a7fa6'), c('#a99bc0'), c('#8fa07c'), c('#f6f1ea')

    def pico(x0, y0, h, r, sem, w=.03):
        def d(p):
            a = np.arctan2(p[:, 1], p[:, 0])
            k = 1 + .1 * np.sin(a * 3 + sem) + .07 * np.sin(a * 5 + sem * 2 + p[:, 2] * 5) + .045 * np.sin(a * 9 + p[:, 2] * 11 + sem)
            return np.stack([p[:, 0] * k + x0 + .05 * np.sin(p[:, 2] * 4 + sem), p[:, 1] * k * .6 + y0, p[:, 2]], 1)

        def col(P, u, v):
            q = P[:, 2] / h
            k = mezcla(np.broadcast_to(LA, P.shape), LB, .5 + .5 * np.sin(u * 23 + v * 9 + sem))
            k = mezcla(k, VE, suave(.42, .1, q + .05 * np.sin(u * 40)))
            return mezcla(k, NI, suave(-.02, .03, q - .66 - .07 * np.sin(u * 31 + sem) - .05 * np.sin(u * 13)))
        revol([(r, 0), (r * .84, h * .16), (r * .6, h * .4), (r * .36, h * .66), (r * .17, h * .87), (r * .05, h * .985), (.001, h)], w, col, d, fina=False)
    pico(-.12, .3, 1.12, .82, .4), pico(.62, .15, .78, .62, 2.1), pico(-.78, .1, .66, .56, 3.9)
    for i in range(26):
        x = RNG.uniform(-1.15, 1.1)
        pomarbol((x, -.42 + RNG.uniform(-.1, .1), .05 + RNG.uniform(0, .07)), RNG.uniform(.035, .06), [VERDON, MUSGO, VERDE][i % 3] * .9)


def pez():
    """Pececito de hilo."""
    A, B = c('#e58a4f'), c('#fbe3bd')
    revol([(.001, -.2), (.06, -.17), (.115, -.06), (.12, .04), (.085, .14), (.04, .2), (.03, .23)], .019, lambda P, u, v: mezcla(np.broadcast_to(A, P.shape), B, (np.floor(v * 9) % 3) == 1), cadena(T(esc=(.55, 1, 1)), T(rot=(0, 0, 90)), T(rot=(0, 90, 0))))
    for s in (-1, 1):
        lamina(petalo(.17, .13, .2, .8), 6, 7, A * 1.05, T(pos=(.21, 0, .0), rot=(90, 90 - s * 32, 0)), doble=True)
    lamina(petalo(.11, .13, .1, .9), 6, 5, B, T(pos=(.0, 0, .1), rot=(90, 12, 0)), doble=True)
    lamina(petalo(.09, .07, .3, .9), 4, 5, B, T(pos=(-.02, -.075, -.02), rot=(100, 100, 0)), doble=True)
    ojo((-.125, -.058, .03), .0165)


PARTES_E = {'el-cuerpo': (cuerpo_e, (0, 0, .3)), 'el-cabeza': (cabeza_e, (0, 0, .68)), 'el-brazo-i': (brazo_ei, (.15, -.04, .6)), 'el-brazo-d': (brazo_ed, (-.15, -.04, .6))}
OTRAS = {
    'corredor': (corredor, 1.5, 1.62, (0, 0, .64), 860, 8, 40, LAMP(((.46, -.1, .62), .06, 5), ((0, -.42, .8), .07, 5), ((-.5, -.2, .6), .06, 2))), 'mesita': (mesita, .9, .62, (0, 0, .38), 460, 12, 44, {}), 'maceta': (maceta, .56, .95, (0, 0, .22), 340, 12, 44, {}),
    'catalogo': (catalogo, 1.06, .84, (0, .0, .46), 760, 9, 48, LAMP(((-.3, -.9, 1.2), .1, 14))), 'catalogo-tapa': (tapa, 1.02, .75, (0, 0, .5), 900, 0, 48, {}),
    'cumbre': (cumbre, 1.36, 1.95, (0, 0, .55), 620, 6, 36, {}), 'pez': (pez, .44, 1.75, (.075, 0, .02), 220, 4, 40, {}),
}

if __name__ == '__main__':
    pr = '--prueba' in sys.argv
    if '--junta' in sys.argv:
        limpiar(), semilla(3)
        for f, _ in PARTES_E.values():
            semilla(3), f()
        pelusa(), camara((0, 0, .53), 1.3, .8)
        calcular('el-junta', 760, .8, 30, prueba=True)
        sys.exit()
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or [*PARTES_E, *OTRAS]:
        try:
            limpiar(), semilla(3)
            if n in PARTES_E:
                f, piv = PARTES_E[n]
                f(), pelusa(), camara((0, 0, .53), 1.3, .8)
                calcular(n, 820 * (.5 if pr else 1), .8, 10 if pr else 30, pivote=piv, prueba=pr)
            else:
                f, alto, asp, ctr, px, inc, mu, op = OTRAS[n]
                f(), pelusa(), camara(ctr, alto, asp, inc)
                calcular(n, px * (.5 if pr else 1), asp, 8 if pr else round(mu * .6), prueba=pr, **op)
        except Exception as e:
            import traceback
            print('FALLA', n, repr(e), traceback.format_exc()[-900:], flush=True)
