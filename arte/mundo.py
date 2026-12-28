# mundo.py: el paisaje. Las franjas (montes, colinas, prado, tela, agua) se repiten sin costura.
from moonlight import *

VERDE, SALVIA, MUSGO, VERDON = c('#8fa56c'), c('#a9b88a'), c('#6d8454'), c('#54703f')
CORTEZA, CORTEZA2 = c('#7d5a4a'), c('#9a7360')
ROSAS = [c('#f2c0c9'), c('#e89fb1'), c('#f9dfe0'), c('#d98aa1'), c('#f6cfd1')]
P0 = 3.0  # ancho de una franja, en altos de pantalla


def ruido(x, y, sem, per=P0, oct=3):
    """Ruido suave y periódico en x."""
    r = np.random.default_rng(sem)
    out = 0
    for o in range(oct):
        for _ in range(4):
            k = r.integers(1, 3 + 3 * o)
            out = out + math.pow(.6, o) * np.sin(TAU * k * x / per + r.uniform(0, TAU) + y * r.uniform(-5, 5) * (o + 1))
    return out / 5


def manto(alto, fondo, w, col, y0=0, base=-.5, vuelta=1.12, fina=True, pelo=1.0, margen=.12):
    """Ladera tejida que sube, corona y cae por detrás. alto(x) = altura de la cresta."""
    a0, a1 = -P0 * (.5 + margen), P0 * (.5 + margen)

    def f(u, v):
        x = a0 + (a1 - a0) * u
        g = np.sin(v * np.pi / 2 * vuelta)
        z = base + (alto(x) - base) * g + .012 * ruido(x, v * 3, 5)
        return np.stack([x, y0 + v * fondo, z], 1)
    nu = round((a1 - a0) / w)
    # el número de puntadas por periodo debe ser entero para que la franja cierre
    nu = round(nu / (1 + 2 * margen)) * (1 + 2 * margen)
    return lamina(f, int(round(nu)), int(round(1.15 * (np.hypot(alto(0) - base, fondo)) / (w * .9))), col, fina=fina, pelo=pelo)


def tinte(cols, sem, esc=1.0, fino=.35):
    cols = np.array(cols)

    def f(P, u, v):
        n = ruido(P[:, 0], P[:, 1] * esc + P[:, 2] * esc, sem) * 1.6 + RNG.normal(0, fino, len(P)) + .5
        i = np.clip(n * (len(cols) - 1), 0, len(cols) - 1.001)
        k = i.astype(int)
        return mezcla(cols[k], cols[k + 1], suave(.2, .8, i - k))
    return f


def pastito(alto, y0, n, l, cols, disp=.03):
    L = []
    for x in RNG.uniform(-P0 * .56, P0 * .56, n):
        z, d = alto(np.array([x]))[0], RNG.normal(0, .35)
        h = l * RNG.uniform(.5, 1.2)
        b = np.array([x, y0 + RNG.uniform(-disp, disp), z - .02])
        L.append((curva([b, b + [d * h * .3, -.01, h * .6], b + [d * h * .8, -.02, h]], 9), .0045 * RNG.uniform(.8, 1.3), cols[RNG.integers(len(cols))]))
    hebras(L, seg=6, cabos=2)


def pomarbol(pos, r, col, tronco=True):
    """Árbol lejano: un pompón sobre una hebra."""
    if tronco:
        hebra(np.linspace(np.array(pos) - [0, 0, r * 1.9], pos, 6), r * .13, CORTEZA)
    bola(np.asarray(pos, float), r * .55, col * .7, .95, material('lana'))
    pompon(np.asarray(pos, float), r * .9, col, 3400, .017)


# ---------- franjas ----------
def f_montes():
    h1 = lambda x: .28 + .27 * np.abs(np.sin(TAU * (x / P0) * 1.5 + .4)) ** 1.6 + .05 * np.sin(TAU * x / P0 * 4 + 1)
    h2 = lambda x: .12 + .18 * np.abs(np.sin(TAU * (x / P0) + 1.9)) ** 1.4 + .04 * np.sin(TAU * x / P0 * 3 + 2)
    A, B, N = c('#a893bd'), c('#c2a6c4'), c('#f0e2df')
    manto(h1, .5, .021, lambda P, u, v: mezcla(tinte([A, B], 3)(P, u, v), N, suave(.40, .46, P[:, 2] + .03 * ruido(P[:, 0], P[:, 2] * 9, 8))), y0=.8, fina=False, pelo=.4)
    manto(h2, .5, .021, tinte([c('#9c8fb0'), c('#a79bb0'), c('#9aa694')], 9), y0=.2, fina=False, pelo=.4)


def f_colinas():
    h1 = lambda x: .24 + .10 * np.sin(TAU * x / P0 + .6) + .05 * np.sin(TAU * x / P0 * 2 + 2)
    h2 = lambda x: .06 + .11 * np.sin(TAU * x / P0 + 3.4) + .04 * np.sin(TAU * x / P0 * 3)
    manto(h1, .6, .021, tinte([c('#98a689'), c('#aeb896'), c('#b9b79c')], 21), y0=.9, fina=False, pelo=.5)
    for x, k in ((-1.25, 0), (-1.08, 1), (-.4, 2), (.25, 0), (.36, 3), (.52, 1), (1.12, 2)):
        r = RNG.uniform(.045, .075)
        pomarbol((x, 1.5, h1(np.array([x]))[0] + r * 1.5), r, [ROSAS[0], SALVIA, ROSAS[1], MUSGO][k])
    manto(h2, .6, .021, tinte([SALVIA, VERDE, c('#b6b98c')], 22), y0=.1, fina=False, pelo=.5)
    for x, k in ((-.82, 1), (-.7, 0), (.02, 3), (.78, 2), (.92, 0), (1.35, 1)):
        r = RNG.uniform(.06, .095)
        pomarbol((x, .7, h2(np.array([x]))[0] + r * 1.5), r, [ROSAS[0], VERDE, ROSAS[1], MUSGO][k])


def f_prado():
    h = lambda x: .02 + .022 * np.sin(TAU * x / P0 + 1) + .014 * np.sin(TAU * x / P0 * 3)
    manto(h, .55, .03, tinte([MUSGO, VERDE, VERDE, SALVIA], 31, 1.2, .3), y0=-.05, base=-.62)
    pastito(h, .42, 420, .06, [VERDE, SALVIA, MUSGO])
    L = []
    for i in range(46):
        x, v = RNG.uniform(-1.5, 1.5), RNG.uniform(.12, .8)
        for dx in (-P0, 0, P0):
            if abs(x + dx) < 1.75:
                L.append((x + dx, v, i))
    for x, v, i in L:
        z = -.62 + (h(np.array([x]))[0] + .62) * math.sin(v * math.pi / 2 * 1.12) + .02
        semilla(400 + i)
        margarita((x, -.05 + v * .55 - .02, z), .021 * RNG.uniform(.8, 1.25), [BLANCO, BLANCO, ROSAS[0], LILA][i % 4])


def margarita(pos, r, col, mira=None):
    t = T(pos=pos, rot=mira or (RNG.uniform(48, 78), 0, RNG.uniform(-25, 25)))
    L = []
    for k in range(7):
        a = TAU * k / 7
        u = np.array([math.cos(a), math.sin(a), 0])
        n = np.array([-u[1], u[0], 0])
        s = np.linspace(0, 1, 9)
        L.append((t(np.array([u * (.35 + 1.1 * math.sin(math.pi * q)) * r + n * r * .3 * math.cos(math.pi * q) + [0, 0, r * .25 * math.sin(math.pi * q)] for q in s])), r * .27, col))
    hebras(L, seg=6, cabos=2)
    bola(t(np.array([[0, 0, r * .16]]))[0], r * .42, ORO, .9, material('lana', fibra=1.0))


def f_tela():
    """Cobija del cielo: se repite en los dos ejes y el sitio le pone el color de la hora."""
    n = 26
    w = 1 / n
    lamina(lambda u, v: np.stack([(u * 1.4 - .7), .0 * u, (v * 1.4 - .7)], 1), round(n * 1.4), round(n * 1.4 / .9285714), (.62, .62, .62), pelo=.35)


def f_agua():
    """Agua de hilo satinado: hileras de cordón ondulado."""
    n, L = 22, []
    for i in range(-3, n + 3):
        z = i / n
        x = np.linspace(-.7, .7, 90)
        j = i % n
        a = .010 * np.sin(TAU * x * 2 + j * 1.7) + .006 * np.sin(TAU * x * 3 + j * 2.9)
        L.append((np.stack([x, .012 * np.cos(TAU * x * 2 + j * 1.1), z - .5 + a + .5 / n], 1), .78 / n, np.array([.62, .62, .62]) * (1 + .16 * math.sin(j * 2.4))))
    hebras(L, material('seda', .34, .2, fibra=.6), seg=12, vuelta=2.6)


# ---------- piezas sueltas ----------
def nube(sem):
    semilla(sem)
    L, n = [], 7
    for i in range(n):
        x = (i - (n - 1) / 2) * .135
        r = .19 * (1 - .55 * (abs(i - (n - 1) / 2) / (n / 2)) ** 1.4) * RNG.uniform(.82, 1.12)
        q = np.array([x + RNG.normal(0, .03), RNG.uniform(-.05, .05), r * .75 + RNG.uniform(-.02, .05)])
        bola(q, r * .93, c('#f6eeee'), .95, material('lana'))
        for _ in range(int(9000 * r * r * 4)):
            d = RNG.normal(size=3)
            d /= np.linalg.norm(d)
            if d[1] > .35:
                continue
            e, g = np.cross(d, [0, 0, 1.]), RNG.uniform(0, TAU)
            e /= np.linalg.norm(e) + 1e-6
            f = np.cross(d, e)
            m = r * RNG.uniform(.1, .2)
            a = np.linspace(0, TAU * 1.15, 9) + g
            L.append((q + d * r * RNG.uniform(.93, 1.05) + (np.cos(a)[:, None] * e + np.sin(a)[:, None] * f) * m + d * (np.sin(a * .5 - g) * m * .8)[:, None], r * .042, c('#f6eeee') * RNG.uniform(.9, 1.02)))
    hebras(L, seg=5, cabos=2)


def luna():
    """La luna de la marca: creciente lila, flor malva, honguito y destellos."""
    R, d, r2 = .5, .19, .415

    def f(u, v):
        a = (u - .5) * 2 * 2.2 + math.radians(205)
        p0 = np.stack([R * np.cos(a), R * np.sin(a)], 1)
        ctr = np.array([d * math.cos(math.radians(25)), d * math.sin(math.radians(25))])
        # el borde interior es otro círculo corrido hacia la abertura
        ab = np.arctan2(p0[:, 1] - ctr[1], p0[:, 0] - ctr[0])
        p1 = np.stack([ctr[0] + r2 * np.cos(ab), ctr[1] + r2 * np.sin(ab)], 1)
        g = np.linalg.norm(p0 - p1, axis=1)
        p = p0 + (p1 - p0) * v[:, None]
        z = .62 * g * np.sin(np.pi * np.clip(v, 0, 1)) ** .6
        return np.stack([p[:, 0], -z, p[:, 1]], 1)
    lamina(f, 104, 13, tinte([c('#a986c2'), c('#c4a5d8'), c('#b795cc')], 4, 1, .3))
    for k in (0.0, 1.0):
        u = np.linspace(0, 1, 160)
        hebra(f(u, np.full(160, k)) + [0, -.012, 0], .0125, c('#5a3560'), vuelta=9)
    t = T(pos=(.02, -.14, -.02), rot=(90, 0, 0))
    flor(7, .165, .185, .0235, MALVA, ORO, .068, t, curva_=.14, red=.4, base=.3)
    # honguito en la punta de abajo, como en el logo
    m = T(pos=(.40, -.05, -.30), rot=(0, 14, 0))
    revol([(.018, 0), (.022, .03), (.016, .075)], .013, CREMA, m)
    revol([(.004, .06), (.05, .062), (.055, .08), (.036, .112), (.001, .125)], .0135, lambda P, u, v: mezcla(np.broadcast_to(c('#8c5aa0'), P.shape), CREMA, (np.sin(u * TAU * 4) > .72) & (v > .4) & (v < .75)), m)


def destello():
    L = [([(0, 0, -.5), (.02, -.03, -.12), (.0, -.05, 0), (.02, -.03, .12), (0, 0, .5)], None), ([(-.36, 0, 0), (-.1, -.03, .02), (0, -.05, 0), (.1, -.03, .02), (.36, 0, 0)], None)]
    s = np.linspace(0, 1, 40)
    hebras([(curva(p, 40), .012 + .085 * np.sin(np.pi * s) ** 3, c('#f2dd8a')) for p, _ in L], seg=12, vuelta=8)


def sol():
    revol([(.5, -.06), (.49, .02), (.36, .1), (.18, .135), (.001, .145)], .036, lambda P, u, v: mezcla(np.broadcast_to(c('#f3b35c'), P.shape), c('#f8dc92'), (np.floor(v * 9) % 2) == 0), T(rot=(90, 0, 0)))
    for i in range(22):
        a = 360 / 22 * i
        lamina(petalo(.13, .115, .1, 1, 0, .8), 4, 4, c('#f0a35a'), cadena(T(pos=(0, .485, -.02)), T(rot=(0, 0, a)), T(rot=(90, 0, 0))))


def flor_sakura(r=1.0):
    """Florcita de cinco pétalos: la que se repite miles de veces en la copa."""
    L = []
    for k in range(5):
        a = TAU * k / 5
        u, n = np.array([math.cos(a), math.sin(a), 0]), np.array([-math.sin(a), math.cos(a), 0])
        for e in (1.0, .55):
            s = np.linspace(0, np.pi, 9)
            L.append((np.array([u * (.16 + .84 * math.sin(q) ** .8 * e) + n * .36 * e * math.cos(q) * 1.05 + [0, 0, .26 * math.sin(q) * e] for q in s]) * r, .125 * r, (1, 1, 1)))
    o = hebras(L, material_copa(), seg=6, cabos=2)
    return o


def material_copa():
    m = MATS.get('copa')
    if m:
        return m
    m = material('lana-copa', .95, .5)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    inf, rmp = nt.nodes.new('ShaderNodeObjectInfo'), nt.nodes.new('ShaderNodeValToRGB')
    rmp.color_ramp.interpolation = 'CONSTANT'
    el = rmp.color_ramp.elements
    while len(el) < 5:
        el.new(.5)
    for e, p, k in zip(el, (0, .3, .52, .72, .84), ROSAS):
        e.position, e.color = p, (*k, 1)
    nt.links.new(inf.outputs['Random'], rmp.inputs[0])
    nt.links.new(rmp.outputs[0], b.inputs['Base Color'])
    MATS['copa'] = m
    return m


def sakura(sem=1, ramas=None, copa=None, n=3600, r=.021, base=.075, colgantes=16):
    semilla(sem)
    L = []
    for pts, r0, r1 in ramas:
        P = curva(pts, 46)
        s = np.linspace(0, 1, 46)
        t, N, B = marcos(P)
        rr = (r0 + (r1 - r0) * s ** .8)
        cab = 5 if r0 > .04 else 3
        for k in range(cab):      # tronco de cabos gruesos torcidos
            f = s * (5 if r0 > .04 else 8) + k * TAU / cab
            L.append((P + (N * np.cos(f)[:, None] + B * np.sin(f)[:, None]) * rr[:, None] * .56, rr * .56, mezcla(CORTEZA, CORTEZA2, RNG.uniform(0, 1)).reshape(3)))
    hebras(L, seg=14, vuelta=9, rel=.14)
    f0 = flor_sakura(1)
    M = []
    ctr = np.array([q[:3] for q in copa])
    pes = np.array([q[3] ** 2 for q in copa])
    for i in RNG.choice(len(copa), n, p=pes / pes.sum()):
        d = RNG.normal(size=3)
        d /= np.linalg.norm(d)
        if d[1] > .55:
            d[1] *= -1
        q = ctr[i] + d * copa[i][3] * np.array([1, .8, .78]) * RNG.uniform(.82, 1.04)
        # las flores miran hacia afuera
        th, ph = math.degrees(math.acos(np.clip(d[2], -1, 1))), math.degrees(math.atan2(d[1], d[0]))
        M.append(matriz(q, (0, 0, RNG.uniform(0, 72)), r * RNG.uniform(.72, 1.2)))
        M[-1][:3, :3] = giro(0, th, 0) @ M[-1][:3, :3]
        M[-1][:3, :3] = giro(0, 0, ph) @ M[-1][:3, :3]
    for q in copa:                # relleno para que no se vea el aire
        bola(np.array(q[:3]), q[3] * .8, c('#e3a3b0'), .95, material('lana'), (1, .8, .78))
    H = []
    for _ in range(colgantes):
        i = RNG.integers(len(copa))
        a = RNG.uniform(np.pi, TAU)
        p = ctr[i] + [math.cos(a) * copa[i][3] * .8, -copa[i][3] * .5, -copa[i][3] * .5]
        l = RNG.uniform(.08, .26)
        H.append((np.linspace(p, p - [0, 0, l], 8), .0025, ROSAS[1]))
        for k in range(int(l / .028)):
            M.append(matriz(p - [0, RNG.uniform(-.01, .01), k * .028 + .01], (RNG.uniform(40, 110), 0, RNG.uniform(0, 360)), r * RNG.uniform(.5, .85)))
    hebras(H, seg=5, cabos=2)
    repetir(f0, M)
    f0.hide_render = True


def sakura_a():
    ramas = [([(.02, 0, -.03), (-.03, 0, .16), (.03, -.02, .34), (.0, 0, .52)], .078, .05), ([(.0, 0, .48), (-.13, -.02, .62), (-.3, -.03, .72)], .045, .016),
             ([(.01, 0, .5), (.1, 0, .66), (.12, -.02, .84)], .042, .014), ([(.03, -.02, .4), (.2, -.03, .52), (.36, -.03, .62)], .038, .012), ([(-.1, 0, .58), (-.14, 0, .74), (-.1, 0, .88)], .026, .01),
             ([(.07, 0, .02), (.13, -.05, -.02)], .04, .012), ([(-.03, 0, .03), (-.12, -.06, -.02)], .04, .012)]
    copa = [(-.36, -.02, .78, .17), (-.2, -.06, .9, .19), (0, -.04, .98, .2), (.2, -.05, .9, .18), (.4, -.02, .7, .16), (-.06, -.1, .8, .16), (.12, -.1, .76, .13), (.3, 0, .84, .14), (-.3, -.08, .68, .12), (-.48, 0, .68, .11), (.5, 0, .62, .1)]
    sakura(11, ramas, copa)


def sakura_b():
    """Sakura inclinada: su rama larga cruza el cuadro."""
    ramas = [([(-.22, 0, -.03), (-.24, 0, .2), (-.14, -.02, .42), (-.02, 0, .58)], .085, .05), ([(-.04, 0, .56), (.18, -.02, .7), (.46, -.04, .74), (.7, -.05, .7)], .045, .012),
             ([(-.1, 0, .46), (-.26, 0, .62), (-.36, 0, .78)], .042, .014), ([(-.0, 0, .58), (.04, 0, .76), (.1, 0, .9)], .036, .012), ([(-.18, 0, .02), (-.08, -.05, -.02)], .04, .01), ([(-.26, 0, .02), (-.36, -.05, -.02)], .04, .01)]
    copa = [(-.4, 0, .84, .17), (-.22, -.05, .94, .18), (.0, -.05, .98, .18), (.16, -.06, .9, .16), (.36, -.06, .84, .15), (.55, -.05, .78, .13), (.72, -.05, .72, .1), (-.1, -.1, .82, .14), (-.5, 0, .7, .11), (.26, -.08, .74, .09)]
    sakura(23, ramas, copa, n=3300, colgantes=26)


def pino():
    """Conífera del bosque: conos tejidos con ondas."""
    revol([(.055, -.02), (.05, .1), (.045, .22)], .026, CORTEZA)
    for k, (z, r, h) in enumerate(((.14, .27, .34), (.34, .215, .3), (.53, .155, .3))):
        revol([(r * .3, z + .02), (r * .96, z), (r, z + .02), (r * .6, z + h * .5), (.001, z + h)], .029, tinte([VERDON, MUSGO, VERDE], 40 + k, 2, .3),
              lambda p, r=r: p * np.stack([1 + .06 * np.sin(np.arctan2(p[:, 1], p[:, 0]) * 9) * (np.hypot(p[:, 0], p[:, 1]) / r)] * 2 + [np.ones(len(p))], 1))


def arbol_redondo():
    ramas = [([(0, 0, -.02), (.02, 0, .2), (-.01, 0, .46)], .06, .035)]
    P = curva(ramas[0][0], 40)
    hebras([(P + np.stack([np.cos(np.linspace(0, 5, 40) + k * TAU / 4), np.sin(np.linspace(0, 5, 40) + k * TAU / 4), 0 * P[:, 0]], 1) * .032, .034, CORTEZA * (1 + .1 * k)) for k in range(4)], seg=12, vuelta=8)
    for x, y, z, r in ((0, 0, .68, .24), (-.17, -.04, .56, .16), (.18, -.04, .58, .17), (.03, -.12, .52, .13)):
        revol([(q, k + z) for q, k in esfera(r, .92)], .03, tinte([MUSGO, VERDE, SALVIA], int(r * 99), 2, .3), T(pos=(x, y, 0)))


def hongo(col, h=.34, r=.17):
    revol([(.055, 0), (.07, .04), (.052, h * .5), (.045, h * .8)], .02, CREMA)
    revol([(.05, h * .74), (r * .8, h * .7), (r, h * .78), (r * .82, h * 1.05), (r * .4, h * 1.24), (.001, h * 1.3)], .0225,
          lambda P, u, v: mezcla(np.broadcast_to(col, P.shape), CREMA, ((np.sin(u * TAU * 5 + np.floor(v * 5) * 2) > .62) & (v > .36) & (np.floor(v * 10) % 2 == 0)) | (v < .2)))


def tocon():
    revol([(.3, 0), (.27, .05), (.24, .16), (.235, .25), (.225, .265)], .03, tinte([CORTEZA, CORTEZA2], 5, 3, .25))
    revol([(.232, .262), (.15, .275), (.001, .278)], .026, lambda P, u, v: mezcla(np.broadcast_to(c('#d9b88f'), P.shape), c('#b48a64'), (np.floor(v * 9) % 2) == 0))


def piedras():
    for x, y, r, k in ((-.1, 0, .13, '#a9a0a6'), (.1, -.05, .1, '#c0b4b2'), (.02, -.12, .06, '#978f99')):
        revol([(q, z + r * .5) for q, z in esfera(r, .7)], .024, c(k), T(pos=(x, y, 0), esc=(1.15, 1, 1)))


def arbusto():
    semilla(9)
    for x, z, r in ((-.17, .1, .13), (0, .14, .16), (.17, .1, .13)):
        revol([(q, k + z) for q, k in esfera(r, .9)], .025, tinte([VERDON, MUSGO, VERDE], int(r * 100), 3, .3), T(pos=(x, 0, 0)))
    for i in range(20):
        x, q = RNG.uniform(-.25, .25), RNG.uniform(-.7, .75)
        k, z0, r0 = min(((abs(x - a), b, e) for a, b, e in ((-.17, .1, .13), (0, .14, .16), (.17, .1, .13))))
        margarita((x, -math.sqrt(max(r0 ** 2 - k * k - (q * r0) ** 2, 0)) - .018, z0 + q * r0), .021, [ROSAS[0], ROSAS[2], LILA][i % 3], (80, 0, x * 80))


# flores altas: base en el origen; el viento las dobla en el sitio
def tallo(pts, r=.011, col=MUSGO):
    hebra(curva(pts, 40), r, col, vuelta=6)


def hoja(pos, largo, ancho, rot, col=VERDE, cv=.35):
    lamina(petalo(largo, ancho, cv, .8), max(4, round(ancho / .02)), round(largo / .021), lambda P, u, v: mezcla(np.broadcast_to(col, P.shape), col * .75, np.abs(u - .5) < .09), T(pos, rot))


def girasol():
    tallo([(0, 0, 0), (.015, 0, .22), (0, -.01, .47)], .014, VERDON)
    hoja((0, 0, .14), .2, .12, (62, 0, -58), MUSGO), hoja((.005, 0, .22), .2, .12, (62, 0, 58), MUSGO)
    t = T(pos=(0, -.03, .56), rot=(78, 0, 0))
    AM = c('#f0a81f')
    flor(15, .115, .062, .015, lambda P, u, v: mezcla(np.broadcast_to(AM, P.shape), c('#d97f10'), 1 - suave(0, .4, v)), c('#4b2a1a'), .1, t, curva_=.12, capas=2, h_centro=.42, onda=.004)


def cala():
    tallo([(0, 0, 0), (-.015, 0, .22), (.0, 0, .42)], .016, VERDE)
    hoja((0, 0, .03), .3, .11, (76, 0, -24), c('#7f9d55')), hoja((0, .01, .05), .24, .1, (74, 0, 34), c('#7f9d55'))

    def f(u, v):
        a = (u - .5) * TAU * 1.04          # 0 = atrás, los bordes se cruzan al frente
        r = .013 + .1 * v ** 1.5
        alto_ = ((1 + np.cos(a)) / 2) ** 1.6
        p = np.stack([-r * np.sin(a) * 1.08, r * np.cos(a) * .85 + .03 * v ** 2 * alto_, .13 * v + .13 * v ** 1.6 * alto_], 1)
        return T(pos=(0, 0, .4), rot=(16, 0, 0))(p)
    lamina(f, 32, 15, lambda P, u, v: mezcla(np.broadcast_to(c('#f9f6f0'), P.shape), c('#dfe3bd'), 1 - suave(0, .25, v)), doble=True)
    revol([(.001, 0), (.014, .02), (.017, .08), (.013, .13), (.001, .15)], .012, ORO, T(pos=(0, -.012, .47), rot=(6, 0, 0)))


def lirio(col=None):
    col = col if col is not None else c('#d94f8c')
    tallo([(0, 0, 0), (.02, 0, .2), (.005, 0, .43)], .012, MUSGO)
    for z, r in ((.1, -62), (.17, 55), (.25, -48), (.31, 60)):
        hoja((.01, 0, z), .16, .045, (58, 0, r), VERDE)
    lirio_cabeza(T(pos=(0, -.02, .47), rot=(58, 0, 0)), col)


def lirio_cabeza(t, col):
    for k in range(6):
        lamina(petalo(.2, .085 if k % 2 else .1, .42, .9), 5, 13, lambda P, u, v: mezcla(mezcla(np.broadcast_to(col, P.shape), c('#f6d9e4'), np.abs(u - .5) < .1), c('#f3e6b0'), 1 - suave(0, .22, v)), cadena(T(rot=(24, 0, 60 * k)), t))
    hebras([(t(curva([(0, 0, 0), (.02 * math.cos(a), .02 * math.sin(a), .07), (.055 * math.cos(a), .055 * math.sin(a), .13)], 12)), .004, ORO) for a in np.linspace(0, TAU, 7)[:-1]], cabos=2)


def tulipan():
    tallo([(0, 0, 0), (-.012, 0, .2), (.0, 0, .37)], .014, VERDON)
    hoja((0, 0, .01), .33, .085, (80, 0, -14), MUSGO, .2), hoja((0, 0, .01), .27, .08, (78, 0, 20), MUSGO, .25)
    AM = c('#e8cb52')
    revol([(.02, .35), (.075, .375), (.092, .43), (.078, .5), (.045, .55)], .019, AM)
    for a in (0, 120, 240):
        lamina(petalo(.2, .13, .3, .9), 6, 9, AM * .96, cadena(T(rot=(74, 0, 0), pos=(0, -.03, 0)), T(rot=(0, 0, a + 20)), T(pos=(0, 0, .36))))


def flor_malva():
    tallo([(0, 0, 0), (.014, 0, .16), (0, 0, .33)], .011, MUSGO)
    hoja((0, 0, .08), .15, .075, (62, 0, -52)), hoja((0, 0, .14), .14, .07, (62, 0, 54))
    flor(7, .1, .108, .0165, MALVA, ORO, .042, T(pos=(0, -.02, .39), rot=(70, 0, 0)), red=.4)


def margarita_alta():
    tallo([(0, 0, 0), (-.01, 0, .12), (0, 0, .27)], .008, VERDE)
    hoja((0, 0, .05), .1, .045, (60, 0, 48))
    flor(10, .062, .036, .0125, BLANCO, ORO, .026, T(pos=(0, -.015, .31), rot=(68, 0, 0)))


def mata():
    semilla(2)
    L = []
    for i in range(64):
        x, d, h = RNG.normal(0, .06), RNG.normal(0, .55), RNG.uniform(.1, .26)
        L.append((curva([(x, 0, -.02), (x + d * h * .35, -.01, h * .62), (x + d * h * .95, -.03, h)], 12), .0062 * np.linspace(1, .5, 12), [MUSGO, VERDE, SALVIA, VERDON][i % 4]))
    hebras(L, seg=8, cabos=2)


def helecho():
    for k in range(9):
        a = math.radians(-72 + 18 * k)
        P = curva([(0, 0, 0), (math.sin(a) * .13, -.03, .17 * math.cos(a) + .05), (math.sin(a) * .3, -.08, .2 * math.cos(a) + .05)], 26)
        hebra(P, .006, MUSGO)
        L = []
        for i in range(3, 25, 1):
            for s in (-1, 1):
                l = .055 * math.sin(math.pi * i / 26) + .008
                t = P[i] - P[i - 1]
                n = np.array([-t[2], 0, t[0]]) / (np.linalg.norm(t) + 1e-9)
                L.append((np.linspace(P[i], P[i] + s * n * l + t * 1.5, 5), .0068 * np.linspace(1, .5, 5), VERDE if k % 2 else MUSGO))
        hebras(L, seg=7, cabos=2)


def nenufar():
    lamina(lambda u, v: np.stack([.2 * v * np.cos((u * .9 + .3) * TAU), .2 * v * np.sin((u * .9 + .3) * TAU), .012 * np.sin(v * 3)], 1), 34, 8, tinte([MUSGO, VERDE], 3, 3), pelo=.6)
    flor(8, .1, .06, .015, c('#f0c9d3'), ORO, .026, T(pos=(0, 0, .02)), curva_=.6)
    flor(6, .07, .05, .015, c('#f7e2e4'), ORO, .026, T(pos=(0, 0, .035)), curva_=.95)


def petalo_suelto():
    lamina(petalo(.9, .8, .3, .85), 9, 9, lambda P, u, v: mezcla(np.broadcast_to(ROSAS[2], P.shape), ROSAS[1], 1 - suave(0, .6, v)), T(pos=(0, 0, -.46), rot=(82, 0, 0)))


def hoja_suelta():
    lamina(petalo(.95, .5, .25, .8), 7, 12, lambda P, u, v: mezcla(np.broadcast_to(SALVIA, P.shape), MUSGO, np.abs(u - .5) < .1), T(pos=(0, 0, -.48), rot=(82, 0, 0)))


def orilla():
    """Borde festoneado del lago, visto en perspectiva."""
    a = np.linspace(0, TAU, 400)
    P = np.stack([np.cos(a), np.sin(a), 0 * a], 1)
    for k, col in ((1.0, c('#d9c8a8')), (1.035, SALVIA)):
        hebra(P * k + [0, 0, .004 * k], .022, col, vuelta=7)
    for i in range(74):
        q = TAU * i / 74
        s = np.linspace(0, np.pi, 11)
        hebra(np.stack([(1.05 + .05 * np.sin(s)) * np.cos(q + .042 * np.cos(s)), (1.05 + .05 * np.sin(s)) * np.sin(q + .042 * np.cos(s)), 0 * s + .008], 1), .011, VERDE)


R1 = dict(recorte=False)
PIEZAS = {
    # nombre: (función, alto, aspecto, centro, píxeles, inclinación, muestras, opciones de calcular)
    'montes': (f_montes, .9, P0 / .9, (0, 0, .3), 460, 4, 32, R1), 'colinas': (f_colinas, .92, P0 / .92, (0, 0, .27), 620, 7, 32, R1),
    'prado': (f_prado, .72, P0 / .72, (0, 0, -.2), 700, 16, 48, R1), 'tela': (f_tela, 1, 1, (0, 0, 0), 640, 0, 32, R1), 'agua': (f_agua, 1, 1, (0, 0, 0), 640, 0, 32, R1),
    'nube-1': (lambda: nube(3), .62, 2.4, (0, 0, .18), 260, 0, 32, {}), 'nube-2': (lambda: nube(8), .62, 2.4, (0, 0, .18), 260, 0, 32, {}),
    'luna': (luna, 1.16, 1, (0, 0, 0), 760, 0, 56, {}), 'sol': (sol, 1.3, 1, (0, 0, 0), 380, 0, 32, {}), 'destello': (destello, 1.1, .8, (0, 0, 0), 120, 0, 32, {}),
    'sakura-a': (sakura_a, 1.34, 1.02, (0, 0, .6), 1120, 6, 44, {}), 'sakura-b': (sakura_b, 1.34, 1.16, (.1, 0, .6), 1120, 6, 44, {}),
    'pino': (pino, .98, .7, (0, 0, .42), 760, 6, 40, {}), 'arbol': (arbol_redondo, 1.08, .8, (0, 0, .46), 720, 6, 40, {}),
    'hongo-rojo': (lambda: hongo(c('#b0343c')), .56, .8, (0, 0, .22), 300, 8, 40, {}), 'hongo-lila': (lambda: hongo(c('#8c5aa0'), .42, .13), .66, .6, (0, 0, .27), 320, 8, 40, {}),
    'tocon': (tocon, .5, 1.5, (0, 0, .13), 300, 14, 40, {}), 'piedras': (piedras, .4, 1.5, (0, 0, .08), 200, 10, 32, {}), 'arbusto': (arbusto, .48, 1.6, (0, 0, .14), 330, 8, 40, {}),
    'girasol': (girasol, .84, .72, (0, 0, .36), 560, 6, 44, {}), 'cala': (cala, .82, .72, (0, 0, .36), 520, 6, 44, {}), 'lirio': (lirio, .82, .8, (0, 0, .34), 520, 6, 44, {}),
    'lirio-blanco': (lambda: lirio(c('#f4eee9')), .82, .8, (0, 0, .34), 520, 6, 44, {}), 'tulipan': (tulipan, .72, .7, (0, 0, .3), 460, 6, 44, {}),
    'flor-malva': (flor_malva, .62, .7, (0, 0, .26), 400, 6, 44, {}), 'margarita': (margarita_alta, .48, .7, (0, 0, .2), 300, 6, 40, {}),
    'mata': (mata, .36, 1.5, (0, 0, .13), 220, 6, 40, {}), 'helecho': (helecho, .4, 1.9, (0, 0, .13), 280, 8, 40, {}), 'nenufar': (nenufar, .3, 1.6, (0, 0, .03), 200, 26, 40, {}),
    'petalo': (petalo_suelto, 1.1, 1, (0, 0, 0), 96, 0, 32, {}), 'hoja': (hoja_suelta, 1.1, 1, (0, 0, 0), 96, 0, 32, {}),
    'orilla': (orilla, .66, 2.24 / .66, (0, 0, 0), 420, 15, 40, {}),
}

if __name__ == '__main__':
    pr = '--prueba' in sys.argv
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or PIEZAS:
        f, alto, asp, ctr, px, inc, mu, op = PIEZAS[n]
        limpiar(), semilla(5)
        try:
            f(), pelusa()
            camara(ctr, alto, asp, inc)
            calcular(n, px * (.5 if pr else 1), asp, 12 if pr else round(mu * .62), prueba=pr, **op)
        except Exception as e:
            import traceback
            print('FALLA', n, repr(e), traceback.format_exc()[-400:], flush=True)
