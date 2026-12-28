# valle.py: escenarios del valle y del rincón lila, el capullo (empaque propio de Moonflower) y las tarjetas del paisaje.
from criaturas import *

PALO, PALO2 = c('#a9764f'), c('#c39468')
# color de cada hábitat: afuera, franja, forro
TONOS = {'agua': (c('#3f9a9c'), c('#c9ebe6'), c('#eaf6ee')), 'bosque': (c('#7d9a5b'), c('#e9b3bf'), c('#f6f0dc')), 'brasa': (c('#c4553a'), c('#f0b04a'), c('#fbe9cf')),
         'chispa': (c('#5f4483'), c('#f2c14e'), c('#fff1cb')), 'lila': (c('#a487cf'), c('#3f2a58'), c('#fbeaf4'))}


def madera(lista, seg=10):
    hebras([(np.asarray(p, float), r, (PALO, PALO2)[i % 2] * RNG.uniform(.92, 1.06)) for i, (p, r) in enumerate(lista)], seg=seg, vuelta=4, rel=.1)


def lunita(t, r, w, col=ORO, lado=1):
    """Medialuna cosida: dos arcos que se juntan en las puntas."""
    def f(u, v):
        a = np.radians(42 + 276 * u)
        p0 = np.stack([np.cos(a), np.sin(a)], 1)
        q = np.array([.42, 0])
        b = np.arctan2(p0[:, 1], p0[:, 0] - q[0])
        p1 = np.stack([q[0] + .8 * np.cos(b), .8 * np.sin(b)], 1)
        p = (p0 + (p1 - p0) * v[:, None]) * r
        g = np.linalg.norm(p0 - p1, axis=1) * r
        return t(np.stack([p[:, 0] * lado, p[:, 1], .4 * g * np.sin(np.pi * v)], 1))
    lamina(f, max(12, round(4.4 * r / w)), 3, col)


# ---------- escenarios ----------
def risco():
    """Peña con cauce al centro: el sitio hace caer el agua por ahí."""
    semilla(21)
    lamina(lambda u, v: np.stack([(u - .5) * .36, .1 - .03 * np.sin(np.pi * u) * 0 + .16 * v, .02 + v * .86], 1), 12, 30, lambda P, u, v: mezcla(np.broadcast_to(c('#4f7f8c'), P.shape), c('#77a9b0'), np.abs(np.sin(u * 11)) * .6), fina=False)
    GR = [c('#9b93a3'), c('#b1a6b0'), c('#887f92'), c('#a69a9c')]
    bl = [(-.36, .02, 0, .21, .85), (-.3, .1, .26, .19, .9), (-.27, .14, .5, .17, .85), (-.25, .18, .72, .13, .8), (.37, .02, 0, .22, .85), (.31, .1, .28, .19, .85), (.29, .14, .52, .165, .85), (.26, .18, .73, .125, .8),
          (-.56, .08, 0, .17, .8), (-.5, .14, .22, .15, .8), (.58, .08, 0, .17, .8), (.5, .14, .24, .15, .8), (-.42, .18, .44, .13, .8), (.44, .2, .46, .13, .8), (0, .28, .74, .17, .7)]
    for i, (x, y, z, r, e) in enumerate(bl):
        cima = z > .4
        musgo_ = tinte([MUSGO, VERDE, SALVIA], 60 + i, 2, .3)
        gr = GR[i % 4]
        revol([(q, k + r * e * .9) for q, k in esfera(r, e)], .029, lambda P, u, v, gr=gr, cima=cima, m=musgo_: mezcla(np.broadcast_to(gr, P.shape), m(P, u, v), suave(.6, .82, v) * (1 if cima else .8)), T(pos=(x, y, z), rot=(0, 0, 40 * i), esc=(1.12, .85, 1)), fina=False)
    for x, y, z, k in ((-.3, .02, .47, 0), (.33, .02, .5, 1), (-.52, -.06, .3, 2), (.55, -.06, .34, 0), (-.22, .08, .9, 3), (.28, .08, .9, 2)):
        margarita((x, y - .04, z), .035, [BLANCO, ROSAS[0], LILA, ORO][k])
    L = []
    for _ in range(90):                     # helechitos que cuelgan junto al agua
        s = RNG.choice([-1, 1])
        x, z = s * RNG.uniform(.15, .5), RNG.uniform(.34, .92)
        d = RNG.normal(0, .05)
        L.append((curva([(x, .0, z), (x + d - s * .02, -.06, z + .025), (x + d * 1.8 - s * .035, -.09, z - RNG.uniform(.04, .11))], 10), .0065 * np.linspace(1, .5, 10), [MUSGO, VERDE, SALVIA, VERDON][RNG.integers(4)]))
    hebras(L, seg=7, cabos=2)


def puente():
    """Puentecito de cordón torcido, con flores en las barandas."""
    semilla(4)
    arco = lambda x, h=.21: h * (1 - (x / .68) ** 2)
    xs = np.linspace(-.68, .68, 40)
    L = []
    for y in (-.15, .15):
        for dz, r in ((0, .021), (-.045, .017)):
            L.append((np.stack([xs, y + 0 * xs, arco(xs) + .03 + dz], 1), r))
    for x in np.linspace(-.66, .66, 27):
        L.append((np.array([(x, -.17, arco(x) + .058), (x, 0, arco(x) + .06), (x, .17, arco(x) + .058)]), .023))
    madera(L)
    for x in np.linspace(-.66, .66, 27):
        bola((x, -.171, arco(x) + .058), .0215, PALO2, .9, material('lana'), (1, .5, 1))
    B = []
    for y in (-.165, .165):
        B.append((np.stack([xs * .97, y + 0 * xs, arco(xs, .2) + .25], 1), .0145))
        for x in np.linspace(-.64, .64, 7):
            B.append((np.array([(x, y, arco(x) + .04), (x, y, arco(x) + .17), (x, y, arco(x) + .29)]), .019))
    madera(B)
    for x in np.linspace(-.64, .64, 7):
        for y in (-.165, .165):
            bola((x, y, arco(x) + .305), .027, MALVA, .95, material('lana'))
    H = []
    for x in np.linspace(-.6, .6, 34):      # enredadera
        z = arco(x, .2) + .25 + .02 * math.sin(x * 30)
        H.append((curva([(x - .03, -.18, z), (x, -.195, z + .02), (x + .03, -.18, z)], 8), .007, [MUSGO, VERDE][RNG.integers(2)]))
        if RNG.uniform() < .55:
            margarita((x, -.2, z + RNG.uniform(-.03, .02)), .024, [BLANCO, ROSAS[0], LILA, ROSAS[1]][RNG.integers(4)], (84, 0, 0))
    hebras(H, seg=7, cabos=2)


def casita_rio():
    """Refugio del valle: una casita con techo de pétalos y ventana encendida."""
    MURO, TEJA = c('#f0dfc4'), c('#cf7f6a')
    revol([(.24, 0), (.262, .04), (.268, .18), (.25, .34), (.22, .42)], .03, lambda P, u, v: mezcla(np.broadcast_to(MURO, P.shape), c('#b9a48c'), v < .13), T(esc=(1.08, .92, 1)))
    for k, (r, z, n) in enumerate(((.37, .36, 15), (.3, .46, 13), (.21, .56, 10), (.12, .655, 7))):
        for i in range(n):
            a = 360 / n * (i + .5 * (k % 2))
            lamina(petalo(.2, .17, -.12, 1.1), 6, 7, (TEJA, c('#e09a80'), c('#bd6a5c'))[(i + k) % 3], cadena(T(pos=(0, -.02, 0)), T(rot=(-38, 0, 0)), T(pos=(0, r - .16, z + .06)), T(rot=(0, 0, a))))
    revol([(.26, .4), (.15, .58), (.001, .75)], .03, TEJA * .8, fina=False)
    lamina(petalo(.12, .09, .3, .8), 5, 7, VERDE, T(pos=(0, 0, .74), rot=(60, 0, -40)))
    hebra(curva([(0, 0, .72), (.01, 0, .79), (.04, 0, .83)], 12), .012, MUSGO)
    # puerta redonda y ventana
    yf = -.245
    t = T(pos=(-.06, yf, .15), rot=(90, 0, 0))
    revol([(.082, 0), (.074, .018), (.001, .024)], .02, lambda P, u, v: mezcla(np.broadcast_to(c('#6f8f7a'), P.shape), c('#86a892'), np.floor(v * 5) % 2), t)
    a = np.linspace(0, TAU, 40)
    hebra(t(np.stack([.09 * np.cos(a), .09 * np.sin(a), .012 + 0 * a], 1)), .014, PALO)
    bola((-.015, yf - .035, .15), .011, ORO, .4)
    luz_ = material('ventana', luz=.55, fibra=.4)
    lamina(lambda u, v: np.stack([.12 + (u - .5) * .1, yf + .022 + .05 * u - .035, .2 + (v - .5) * .11], 1), 5, 6, c('#ffd98a'), mat=luz_)
    for p, q in (((.065, .145), (.065, .255)), ((.175, .145), (.175, .255)), ((.065, .145), (.175, .145)), ((.065, .255), (.175, .255)), ((.12, .145), (.12, .255)), ((.065, .2), (.175, .2))):
        y = lambda x: yf - .022 + .05 * ((x - .07) / .1)
        hebra(np.linspace((p[0], y(p[0]), p[1]), (q[0], y(q[0]), q[1]), 8), .008, PALO)
    for i, x in enumerate((.075, .105, .135, .165)):
        margarita((x, yf - .05 + .04 * i / 3, .135), .021, [ROSAS[0], BLANCO, ROSAS[1], LILA][i], (80, 0, 20))
    for i, (x, y) in enumerate(((-.1, -.36), (-.05, -.42), (.0, -.37))):
        revol([(q, z + .02) for q, z in esfera(.045, .5, 6)], .02, c('#b1a6b0'), T(pos=(x, y, 0), esc=(1.2, 1, 1)), fina=False)


def casita_lila():
    """Torrecitas del rincón lila: techos de noche, remates rosa y ventanas de luna."""
    MURO, TECHO, FILO = c('#cdb3e4'), c('#4a3264'), c('#f0b9cf')
    luz_ = material('ventana', luz=.6, fibra=.4)
    for x, y, r, h, ht in ((0, .06, .19, .52, .4), (-.27, -.02, .135, .32, .3), (.26, -.03, .12, .4, .28)):
        revol([(r * .96, 0), (r * 1.04, .04), (r, h * .5), (r * .95, h)], .0275, lambda P, u, v, h=h: mezcla(mezcla(np.broadcast_to(MURO, P.shape), c('#b497d2'), np.floor(v * h / .055) % 4 == 0), c('#8d72ad'), v < .1), T(pos=(x, y, 0)))
        revol([(r * 1.36, h - .03), (r * 1.3, h + .01), (r * .8, h + ht * .36), (r * .4, h + ht * .68), (.001, h + ht)], .0275, lambda P, u, v: mezcla(np.broadcast_to(TECHO, P.shape), c('#6b4a92'), (np.floor(v * 9) % 3) == 0), T(pos=(x, y, 0)))
        n = round(r * 88)
        L = []
        for i in range(n):                  # puntilla
            a = TAU * i / n
            s = np.linspace(0, np.pi, 9)
            L.append((np.stack([x + r * 1.38 * np.cos(a + s / n * 1.9), y + r * 1.38 * np.sin(a + s / n * 1.9), h - .03 - .036 * np.sin(s)], 1), .0085, FILO))
        hebras(L, seg=7, cabos=2)
        lunita(T(pos=(x, y - .01, h + ht + .05), rot=(90, 0, 0)), .05, .017)
        zv, yv = h * .66, y - r - .004
        revol([(.038, 0), (.034, .012), (.001, .017)], .015, c('#ffe2a0'), T(pos=(x, yv, zv), rot=(90, 0, 0), esc=(1, 1, 1.3)), mat=luz_)
        a = np.linspace(0, TAU, 30)
        hebra(np.stack([x + .044 * np.cos(a), yv - .008 + 0 * a, zv + .044 * np.sin(a)], 1), .0095, TECHO)
    t = T(pos=(0, -.137, .13), rot=(90, 0, 0))
    lamina(lambda u, v: np.stack([(u - .5) * .15, -.139 - .02 * np.sin(np.pi * u), .005 + v * .21], 1), 8, 11, lambda P, u, v: mezcla(np.broadcast_to(c('#8d3f6b'), P.shape), c('#a4557f'), np.floor(u * 4) % 2), borde=lambda u, v: v < .62 + .38 * np.sqrt(np.maximum(1 - (2 * u - 1) ** 2, 0)))
    s = np.linspace(0, np.pi, 24)
    hebra(np.vstack([[(.08, -.142, .01)], np.stack([.08 * np.cos(s), -.15 + 0 * s, .13 + .092 * np.sin(s)], 1), [(-.08, -.142, .01)]]), .013, FILO)
    semilla(14)
    for i in range(26):                     # flores trepadoras
        s_ = RNG.choice([-1, 1])
        x = s_ * RNG.uniform(.12, .38)
        margarita((x, -.17 - .03 * RNG.uniform(), RNG.uniform(.03, .16) + .3 * max(0, .22 - abs(abs(x) - .14))), .027, [ROSA2, LAVANDA, c('#fbeaf4'), MALVA][i % 4], (82, 0, x * 60))


def campanilla():
    """Farolitos de flor: de día son campanillas; de noche, lámparas."""
    LZ = material('lana-farol', luz=.75)
    tallo([(0, 0, 0), (-.03, 0, .3), (.02, 0, .56), (.17, -.02, .66), (.27, -.03, .6)], .013, VERDON)
    tallo([(-.02, 0, .36), (-.1, -.01, .5), (-.21, -.02, .5)], .011, VERDON), tallo([(.0, 0, .5), (.03, -.03, .6), (-.06, -.05, .68)], .01, VERDON)
    hoja((-.02, 0, .1), .24, .1, (62, 0, 60), MUSGO), hoja((-.02, 0, .16), .22, .1, (62, 0, -58), VERDE), hoja((0, 0, .02), .2, .09, (60, 0, 30), VERDON)
    for (x, y, z), e in (((.275, -.03, .6), 1), ((-.215, -.02, .495), .85), ((-.065, -.05, .68), .7)):
        t = T(pos=(x, y, z), rot=(8, 0, 20 * x), esc=e)
        revol([(.001, 0), (.04, -.006), (.07, -.05), (.074, -.11), (.09, -.15), (.108, -.17)], .0185, lambda P, u, v: mezcla(np.broadcast_to(c('#f3b93f'), P.shape), c('#fff0bf'), suave(.4, 1, v)), t, mat=LZ, signo=-1)
        for i in range(6):
            lamina(petalo(.05, .06, .3, 1.2), 4, 3, c('#fff0bf'), cadena(T(rot=(-50, 0, 0)), T(pos=(0, .095, -.165)), T(rot=(0, 0, 60 * i)), t), mat=LZ)
        bola(t(np.array([[0, 0, -.165]]))[0], .03 * e, c('#fff3c9'), .6, material('chispa-f', .6, 0, luz=2.2, fibra=0))
        revol([(.001, .02), (.034, .012), (.05, -.02), (.03, -.03)], .015, MUSGO, t)


def fogata():
    """Fogón de hilo: piedras, leña y llamas que no queman."""
    semilla(8)
    for i in range(11):
        a = TAU * i / 11
        r = RNG.uniform(.062, .08)
        revol([(q, z + r * .6) for q, z in esfera(r, .75, 7)], .022, [c('#8b7f8c'), c('#6f6473'), c('#a3949a')][i % 3], T(pos=(.27 * math.cos(a), .2 * math.sin(a), 0), esc=(1.15, 1, 1)), fina=False)
    madera([(np.array([(-.19, .05, .05), (.0, 0, .12), (.13, -.03, .2)]), .034), (np.array([(.2, .04, .05), (.02, .02, .13), (-.1, 0, .21)]), .032), (np.array([(.02, -.17, .04), (0, -.02, .13), (-.02, .06, .19)]), .03)], 12)
    LL = material('lana-llama', luz=1.0)
    for x, y, h, r, col, inc in ((0, .03, .5, .115, c('#e2572b'), 0), (-.085, .0, .34, .08, c('#ee7a2f'), -12), (.09, -.01, .36, .082, c('#ee7a2f'), 13), (.0, -.05, .33, .08, c('#f9b13c'), -4), (.035, -.09, .2, .05, c('#ffe08a'), 6)):
        revol([(.001, 0), (r * .8, h * .06), (r, h * .24), (r * .72, h * .5), (r * .32, h * .78), (.001, h)], .023, lambda P, u, v, col=col: mezcla(np.broadcast_to(col, P.shape), col * 1.0 + np.array([.05, .12, .02]), v), cadena(lambda p, h=h: p + np.stack([.035 * np.sin(p[:, 2] / h * 5), 0 * p[:, 0], 0 * p[:, 0]], 1), T(pos=(x, y, .08), rot=(0, inc, 0))), mat=LL)


def juncos():
    semilla(5)
    for i, (x, h, d) in enumerate(((-.13, .5, -.05), (-.05, .62, .02), (.03, .44, .05), (.1, .56, .08), (.17, .4, .1))):
        P = curva([(x, 0, 0), (x + d * .4, 0, h * .6), (x + d, 0, h)], 24)
        hebra(P, .0085, MUSGO, vuelta=6)
        if i != 2:
            revol([(.001, 0), (.024, .012), (.027, .06), (.024, .115), (.001, .128)], .015, c('#8a5a3f'), T(pos=P[-1] - [0, 0, .06], rot=(0, d * 90, 0)))
    L = []
    for i in range(34):
        x, d, h = RNG.normal(.02, .1), RNG.normal(0, .3), RNG.uniform(.2, .44)
        L.append((curva([(x, -.02, -.02), (x + d * h * .3, -.03, h * .6), (x + d * h, -.05, h)], 12), .0075 * np.linspace(1, .4, 12), [MUSGO, VERDE, SALVIA, VERDON][i % 4]))
    hebras(L, seg=8, cabos=2)


def flor_luna():
    """La flor de luna, la que le da nombre a la casa: blanca, abre de noche."""
    tallo([(0, 0, 0), (.05, 0, .16), (-.03, 0, .34), (.03, 0, .52)], .012, VERDON)
    hebra(np.stack([.02 + .032 * np.cos(np.linspace(0, TAU * 2.2, 40)), -.01 + .02 * np.sin(np.linspace(0, TAU * 2.2, 40)), np.linspace(.24, .4, 40)], 1), .006, MUSGO)
    for z, r, e in ((.1, 58, 1), (.2, -56, .9), (.34, 60, .75)):
        for q in (-1, 1):                  # hojas de corazón
            lamina(petalo(.18 * e, .11 * e, .25, .75), 6, 9, [VERDE, MUSGO][q > 0], T(pos=(.01, -.01, z), rot=(64, 0, r + q * 14)))
    for (x, y, z), e, inc in (((.03, -.03, .56), 1, 62), ((-.13, -.02, .4), .62, 66)):
        t = T(pos=(x, y, z), rot=(inc, 0, -12 * np.sign(x)), esc=e)
        col = lambda P, u, v: mezcla(np.broadcast_to(c('#fdfaf4'), P.shape), c('#d8dcc0'), (np.abs(((u * 5) % 1) - .5) < .07) * suave(.1, .5, v))
        revol([(.016, -.1), (.02, -.04), (.05, .0), (.115, .032), (.165, .036), (.172, .028)], .0185, col, cadena(lambda p: p * np.stack([1 + .05 * np.cos(np.arctan2(p[:, 1], p[:, 0]) * 5)] * 2 + [np.ones(len(p))], 1), t), signo=-1)
        for k in range(5):
            a = TAU * k / 5
            bola(t(np.array([[.014 * math.cos(a), .014 * math.sin(a), .03]]))[0], .008 * e, ORO, .6)
    P = curva([(-.02, 0, .3), (-.1, 0, .33), (-.13, -.01, .39)], 12)
    hebra(P, .008, MUSGO)


def glicinia():
    """El árbol del rincón lila: racimos de flores que cuelgan como lámparas."""
    global ROSAS
    import mundo
    guard = list(mundo.ROSAS)
    mundo.ROSAS[:] = [c('#c7a8e6'), c('#a884d4'), c('#e9d3f4'), c('#8462b4'), c('#f0c2dd')]
    ramas = [([(.0, 0, -.03), (-.05, 0, .18), (.05, -.02, .4), (.0, 0, .58)], .08, .05), ([(.0, 0, .55), (-.18, -.02, .7), (-.42, -.03, .72)], .045, .014), ([(.01, 0, .56), (.16, 0, .72), (.42, -.02, .74)], .042, .013),
             ([(.0, 0, .5), (-.03, 0, .7), (.02, 0, .86)], .035, .012), ([(.05, 0, .02), (.14, -.05, -.02)], .04, .012), ([(-.03, 0, .03), (-.13, -.06, -.02)], .04, .012)]
    copa = [(-.42, 0, .78, .15), (-.24, -.05, .87, .17), (-.02, -.04, .93, .18), (.2, -.05, .88, .17), (.42, -.02, .79, .15), (.1, -.1, .8, .13), (-.12, -.1, .78, .13), (-.56, 0, .7, .1), (.56, 0, .7, .1)]
    try:
        sakura(31, ramas, copa, n=2300, colgantes=1)
        f0 = flor_sakura(1)
        M, H = [], []
        for _ in range(46):                 # racimos
            x = RNG.uniform(-.6, .6)
            p = np.array([x, RNG.uniform(-.17, .02), .74 - .1 * abs(x) + RNG.uniform(-.04, .03)])
            l = RNG.uniform(.14, .34) * (1 - .25 * abs(x))
            if abs(x) < .14:
                l *= .45
            H.append((np.linspace(p, p - [0, 0, l], 8), .003, MUSGO))
            for k in range(int(l / .0125)):
                q = k * .0125 / l
                g = .034 * (1 - q) ** .7 + .006
                a = RNG.uniform(0, TAU)
                M.append(matriz(p + [g * math.cos(a), g * math.sin(a), -k * .0125], (RNG.uniform(50, 110), 0, RNG.uniform(0, 360)), .0165 * (1.05 - .5 * q)))
        hebras(H, seg=5, cabos=2)
        repetir(f0, M)
        f0.hide_render = True
    finally:
        mundo.ROSAS[:] = guard


def cojin():
    """Asiento de Véspera: cojín de noche con puntilla y botón de luna."""
    revol([(.001, .0), (.26, .01), (.31, .07), (.27, .14), (.12, .165), (.001, .155)], .029, lambda P, u, v: np.array([NOCHE, UVA])[(np.floor(u * 16) % 2).astype(int)], T(esc=(1.05, .8, 1)))
    L = []
    for i in range(38):
        a, s = TAU * i / 38, np.linspace(0, np.pi, 9)
        r = .325 + .035 * np.sin(s)
        L.append((np.stack([1.05 * r * np.cos(a + s / 38 * 1.9), .8 * r * np.sin(a + s / 38 * 1.9), .072 + 0 * s], 1), .0095, ROSA2))
    hebras(L, seg=7, cabos=2)
    for s in (-1, 1):
        lunita(T(pos=(s * .17, -.232, .075), rot=(76, 0, s * 32)), .034, .013)


def exhibidor():
    """Mueblecito de madera con las tarjetas de la colección."""
    madera([(np.array([(s * .36, y0, 0), (s * .35, (y0 + .06) / 2, .36), (s * .33, .05, .72)]), .022) for s in (-1, 1) for y0 in (-.12, .2)] + [(np.array([(-.37, y, z), (0, y, z), (.37, y, z)]), .017) for z, y in ((.1, -.12), (.1, -.07), (.1, -.02), (.4, -.05), (.4, 0), (.4, .04), (.72, .05))])
    orden_ = ['agua', 'brasa', 'lila', 'bosque', 'chispa']
    for i, k in enumerate(orden_):
        x, z, y = ((-.22, .125, -.1), (0, .125, -.1), (.22, .125, -.1), (-.125, .425, -.02), (.125, .425, -.02))[i]
        naipe(T(pos=(x, y, z), rot=(-11, 0, 0)), TONOS[k], .82)
    H = curva([(-.36, .03, .74), (-.12, .0, .8), (.12, .0, .8), (.36, .03, .74)], 30)
    hebra(H, .008, MUSGO)
    for i, q in enumerate(H[2:-2:3]):
        margarita((q[0], q[1] - .02, q[2]), .027, [ROSAS[0], BLANCO, LILA, ORO][i % 4], (80, 0, 0))


def naipe(t, tono, e=1.0):
    """Tarjeta tejida vista por detrás: marco de cordón, medialuna y destello."""
    A, B, C_ = tono
    an, al = .2 * e, .285 * e
    w = .0165 * e + .002
    lamina(lambda u, v: t(np.stack([(u - .5) * an, 0 * u, v * al], 1)), round(an / w), round(al / w), lambda P, u, v: mezcla(np.broadcast_to(A, P.shape), B, (np.minimum(np.minimum(u, 1 - u) * an, np.minimum(v, 1 - v) * al) < w * 1.9)), doble=True)
    m = .012 * e
    Q = [(-an / 2 + m, 0, 0), (an / 2 - m, 0, 0), (an / 2, 0, m), (an / 2, 0, al - m), (an / 2 - m, 0, al), (-an / 2 + m, 0, al), (-an / 2, 0, al - m), (-an / 2, 0, m), (-an / 2 + m, 0, 0)]
    hebra(t(np.array([np.array(Q[i]) * (1 - k) + np.array(Q[i + 1]) * k for i in range(8) for k in np.linspace(0, 1, 7, endpoint=False)] + [Q[0]])), .0095 * e, C_, vuelta=7)
    lunita(cadena(T(rot=(90, 0, 0)), T(pos=(-.004, -.012, al * .52)), t), .056 * e, .0155 * e)
    q = t(np.array([[.028 * e, -.014, al * .56]]))[0]
    hebras([(np.linspace(q - d, q + d, 9), .0065 * e * np.sin(np.linspace(.2, np.pi - .2, 9)), ORO) for d in (np.array([0, 0, .024 * e]), np.array([.018 * e, 0, 0]))], seg=6, cabos=1, rel=0)


def carta(tono):
    """Una tarjeta de pie sobre su taquito de madera."""
    madera([(np.array([(-.1, y, .02), (0, y, .022), (.1, y, .02)]), .02) for y in (-.03, .0, .03)])
    naipe(T(pos=(0, 0, .035), rot=(-9, 0, 0)), tono)


def mariposa(A, B):
    for s in (-1, 1):
        for sup in (0, 1):
            def f(u, v, s=s, sup=sup):
                e = v * (.5 if sup else .38)
                an = (.5 if sup else .4) * np.sin(np.pi * (v * .76 + .1)) ** .8 + .02
                return np.stack([s * (.02 + e * .95), -.01 * v, (.03 + e * .7 - (u - .4) * an) if sup else (-.03 - e * .7 - (u - .5) * an)], 1)
            lamina(f, 7, 8, lambda P, u, v, sup=sup: mezcla(np.broadcast_to(A if sup else B, P.shape), CREMA if sup else A, (v > .84) | (np.hypot(u - .5, v - .6) < .15)), pelo=.5)
    hebra(np.array([(0, -.03, -.2), (0, -.035, 0), (0, -.03, .17)]), np.array([.02, .036, .03]), c('#4a2f3a'))
    for s in (-1, 1):
        hebra(curva([(0, -.03, .17), (s * .05, -.03, .3), (s * .12, -.03, .35)], 12), .009, c('#4a2f3a'))


# ---------- el capullo: empaque propio, un botón de flor de luna que se abre ----------
def capullo(tono, abre=0.0, capa=None):
    """abre va de 0 (cerrado, con lazo) a 1 (flor abierta). capa: 'atras', 'frente' o None para todo."""
    A, B, F_ = tono
    N, w = 6, .0195
    q = np.linspace(0, 1, 60)
    # cada pétalo es un arco: se guarda el ángulo de su tangente y se integra
    cer = curva([(.165, .165), (.2, .24), (.2, .325), (.15, .415), (.085, .48), (.045, .535), (.026, .61)], 60)
    L_ = np.linalg.norm(np.diff(cer, axis=0), axis=1).sum()
    d_ = np.gradient(cer, axis=0)
    an = np.arctan2(d_[:, 1], d_[:, 0]) * (1 - abre) + np.radians(47 - 92 * q ** 1.3) * abre
    paso = L_ / 59
    R_, Z_ = .165 + np.r_[0, np.cumsum(np.cos(an[:-1]) * paso)], .165 + np.r_[0, np.cumsum(np.sin(an[:-1]) * paso)]

    def petalo_(k, dentro):
        a0 = TAU * (k + .5) / N - np.pi / 2

        def f(u, v):
            r, z = np.interp(v, q, R_), np.interp(v, q, Z_)
            W = .25 * np.sin(np.pi * np.clip(.24 + .745 * v, 0, 1)) ** .62
            x = (u - .5) * W
            giro_ = 1.25 * v ** 1.5 * (1 - abre)                  # el botón se enrosca al cerrarse
            rr = np.maximum(r, .012) + .012 * (k % 2) * (1 - abre)
            b = a0 + giro_ + np.clip(x / np.maximum(rr, .05), -1.5, 1.5) * (1 - abre) + abre * np.arctan2(x, np.maximum(rr, .05))
            h = rr * (1 - abre) + abre * np.hypot(rr, x)
            return np.stack([h * np.cos(b), h * np.sin(b), z + abre * (.9 * x ** 2 / .12 * .35)], 1)
        nu, nv = 11, 22
        if dentro:
            lamina(lambda u, v: f(1 - u, v), nu, nv, lambda P, u, v: mezcla(mezcla(np.broadcast_to(F_, P.shape), B, (np.abs(u - .5) < .06) & (v < .8)), B, (np.abs(u - .5) > .42) * .5), fondo=False)
        else:
            lamina(f, nu, nv, lambda P, u, v: mezcla(mezcla(np.broadcast_to(A, P.shape), A * 1.16, suave(.1, .9, v)), B, (np.abs(u - .5) > .43) | (v > .95)))
    for k in range(N):
        atras = math.sin(TAU * (k + .5) / N - np.pi / 2) > .3
        if capa and (capa == 'atras') != atras:
            continue
        petalo_(k, False)
        if abre > .04:
            petalo_(k, True)
    if capa != 'frente':                    # el fondo de la copa, por dentro
        revol([(.16, .16), (.13, .1), (.001, .09)], .024, F_ * .9, fina=False, signo=-1)
    if capa == 'atras':
        return
    revol([(.001, .0), (.1, .003), (.145, .045), (.17, .11), (.172, .175)], w, lambda P, u, v: mezcla(np.broadcast_to(A * .9, P.shape), B, ((v > .82) | ((v > .3) & (v < .37)))))
    a = np.linspace(0, TAU, 60)
    # la etiqueta redonda con la medialuna de la casa
    t = T(pos=(0, -.166, .095), rot=(78, 0, 0))
    revol([(.056, 0), (.052, .012), (.001, .017)], .0145, F_, t)
    lunita(cadena(T(pos=(-.004, 0, .017)), t), .032, .0115)
    # el lazo: ciñe el botón y cae a la copa cuando se abre
    k = float(suave(0, .3, abre))
    zl = .44 * (1 - k) + .185 * k
    rl = (float(np.interp(zl, Z_, R_)) + .022 if k < .55 else .19) if k < 1 else .19
    CR = c('#fff4e4')
    hebra(np.stack([rl * np.cos(a), rl * np.sin(a), zl + .004 * np.sin(a * 3)], 1), .0115, CR, vuelta=7)
    y = -rl - .012
    for s in (-1, 1):
        hebra(curva([(0, y, zl), (s * .06, y - .02, zl + .045), (s * .1, y - .015, zl + .01), (s * .055, y - .02, zl - .02), (0, y, zl)], 30), .0095, CR, vuelta=7)
        hebra(curva([(0, y, zl), (s * .035, y - .015, zl - .05), (s * .055, y - .012, zl - .11)], 18), .0088, CR, vuelta=7)
    bola((0, y - .012, zl), .024, MADERA_, .5, material('cuenta', .5, 0, fibra=.2), (1, .6, 1))


MADERA_ = c('#d9ab74')


def abrir(nombre, tono, n=12, px=400):
    """Dos hojas de cuadros: lo que queda detrás del personaje y lo que queda delante."""
    from tejido import _leer
    col, t0 = 4, time.time()
    for capa in ('atras', 'frente'):
        hoja_ = Image.new('RGBA', (px * col, px * math.ceil(n / col)))
        for i in range(n):
            k = i / (n - 1)
            limpiar(), semilla(5)
            capullo(tono, k * k * (3 - 2 * k), capa), pelusa(9)
            s = bpy.context.scene
            next(x for x in s.world.node_tree.nodes if x.type == 'BACKGROUND').inputs['Strength'].default_value = .66
            for rot, e, ang, cl in ((58, 0, -42), 2.5, 9, (1, .93, .84)), ((62, 0, 120), 1.3, 14, (.83, .78, 1)):
                l = bpy.data.lights.new('sol', 'SUN')
                l.energy, l.angle, l.color = e, math.radians(ang), cl
                o = bpy.data.objects.new('sol', l)
                o.rotation_euler = [math.radians(g) for g in rot]
                s.collection.objects.link(o)
            camara((0, 0, .29), 1.36, 1, 15)
            s.render.resolution_x = s.render.resolution_y = px
            s.cycles.samples = 24
            r = os.path.join(SALIDA, f'_{nombre}_{os.getpid()}.exr')
            s.render.filepath = r
            bpy.ops.render.render(write_still=True)
            a = _leer(r)
            x = a[..., :3] / np.maximum(a[..., 3:], 1e-3)
            x = x * (1 + x / 4) / (1 + x) * 1.3
            hoja_.paste(Image.fromarray((np.dstack([srgb(x), np.clip(a[..., 3], 0, 1)]) * 255 + .5).astype(np.uint8), 'RGBA'), (px * (i % col), px * (i // col)))
        os.remove(r)
        hoja_.save(os.path.join(SALIDA, f'v-{nombre}-{capa}.png'))
    print(f'v-{nombre} en {time.time() - t0:.0f}s', flush=True)


LAMP = lambda *l: dict(lampara=[*l])
PIEZAS_V = {
    # nombre: (función, alto, aspecto, centro, píxeles, inclinación, muestras, opciones)
    'risco': (risco, 1.2, 1.45, (0, 0, .47), 900, 7, 44, {}), 'puente': (puente, .72, 2.3, (0, 0, .24), 480, 12, 44, {}),
    'casita-rio': (casita_rio, 1.02, .95, (0, 0, .4), 640, 9, 48, LAMP(((.13, -.62, .3), .05, 5), ((-.3, -.9, .7), .2, 14))),
    'casita-lila': (casita_lila, 1.24, .92, (0, 0, .48), 760, 7, 48, LAMP(((0, -.75, .45), .06, 8), ((-.6, -.8, .9), .2, 12))),
    'campanilla': (campanilla, .92, .9, (.03, 0, .38), 560, 6, 48, LAMP(((.27, -.1, .36), .04, 2.2), ((-.21, -.1, .3), .04, 1.6), ((-.06, -.14, .52), .03, 1.1))),
    'fogata': (fogata, .82, 1.0, (0, 0, .27), 460, 10, 44, LAMP(((0, -.12, .3), .08, 7))),
    'juncos': (juncos, .78, .8, (.02, 0, .32), 420, 6, 40, {}), 'flor-luna': (flor_luna, .86, .8, (0, 0, .36), 540, 6, 44, {}),
    'glicinia': (glicinia, 1.3, 1.12, (0, 0, .55), 1060, 6, 44, {}), 'cojin': (cojin, .4, 2.0, (0, 0, .08), 280, 14, 44, {}),
    'exhibidor': (exhibidor, .98, .98, (0, 0, .41), 640, 8, 48, {}),
    'mariposa-miel': (lambda: mariposa(c('#e9a13b'), c('#d9764a')), 1.1, 1.1, (0, 0, 0), 120, 0, 32, {}), 'mariposa-lila': (lambda: mariposa(c('#a98bd1'), c('#e58fb0')), 1.1, 1.1, (0, 0, 0), 120, 0, 32, {}),
}
for k_, t_ in TONOS.items():
    PIEZAS_V['carta-' + k_] = ((lambda t_=t_: carta(t_)), .42, .8, (0, 0, .16), 300, 7, 44, {})
    PIEZAS_V['cap-' + k_] = ((lambda t_=t_: capullo(t_)), .7, .75, (0, 0, .28), 420, 8, 44, {})

if __name__ == '__main__':
    pr = '--prueba' in sys.argv
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or PIEZAS_V:
        try:
            if n.startswith('v-cap-'):
                abrir(n[2:], TONOS[n[6:]], *((5, 200) if pr else ()))
                continue
            f, alto, asp, ctr, px, inc, mu, op = PIEZAS_V[n]
            limpiar(), semilla(5)
            f(), pelusa()
            camara(ctr, alto, asp, inc)
            calcular(n, px * (.5 if pr else 1), asp, 10 if pr else round(mu * .62), prueba=pr, **op)
        except Exception as e:
            import traceback
            print('FALLA', n, repr(e), traceback.format_exc()[-600:], flush=True)
