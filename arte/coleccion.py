# coleccion.py: las piezas reales que Moonflower ha publicado, y los escenarios donde se muestran.
from taller import *

MADERA, DORADO = c('#d9ab74'), c('#d8a536')
ORO_M = lambda: material('dorado', .28, 0, metal=1, fibra=0)
MAD_M = lambda: material('cuenta', .5, 0, fibra=.2)


def cuenta(pos, r, col, w=None, eje=None):
    revol([(q, z) for q, z in esfera(r, 1.02, 7)], w or r * .34, col, T(pos=pos, rot=eje or (RNG.uniform(-20, 20), 0, 0)), fina=False, pelo=.6)


def sarta(pts, tejidas, madera, r, r2):
    """Cuentas tejidas y de madera a lo largo de una curva."""
    P = curva(pts, 400)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    hebra(P[::4], r2 * .25, CREMA)
    d, i = r, 0
    while d < s[-1] - r * .5:
        q = lambda x: np.array([np.interp(x, s, P[:, k]) for k in range(3)])
        cuenta(q(d), r, tejidas[i % len(tejidas)])
        d += r + r2
        for _ in range(madera):
            if d < s[-1]:
                bola(q(d), r2, MADERA, mat=MAD_M(), esc=(1, 1, .85))
            d += r2 * 1.8
        d += r - r2 * .8
        i += 1


def cruz(pos, h):
    x, y, z = pos
    m = ORO_M()
    hebra(np.linspace((x, y, z), (x, y, z - h), 8), h * .06, DORADO, cabos=1, rel=0, mat=m)
    hebra(np.linspace((x - h * .3, y, z - h * .32), (x + h * .3, y, z - h * .32), 8), h * .06, DORADO, cabos=1, rel=0, mat=m)
    for q in ((x, y, z - h), (x - h * .3, y, z - h * .32), (x + h * .3, y, z - h * .32)):
        bola(q, h * .095, DORADO, mat=m)
    hebra(np.linspace((x, y - h * .07, z - h * .2), (x, y - h * .07, z - h * .62), 6), h * .045, DORADO, cabos=1, rel=0, mat=m)


def manto(perfil, col, w, abre=.3, pos=(0, 0, 0), borde=None, perlas=0, esc=(1, 1, 1)):
    P = curva(perfil, 160)
    s = np.linspace(0, 1, 160)

    def f(u, v):
        r, z = np.interp(v, s, P[:, 0]), np.interp(v, s, P[:, 1])
        ab = abre * suave(0, .22, v)
        a = np.pi / 2 + (u - .5) * TAU * (1 - ab)
        return np.stack([r * np.cos(a), r * np.sin(a), z], 1) * esc + pos
    L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum()
    n = round(TAU * P[:, 0].max() * .85 / w)
    k = col if borde is None else (lambda Q, u, v: mezcla(np.broadcast_to(col, Q.shape), borde, np.abs(u - .5) > .5 - 1.4 / n))
    lamina(f, n, round(L / w), k, doble=True)
    if perlas:
        for lado in (.004, .996):
            for v in np.linspace(.12, .98, perlas):
                bola(f(np.array([lado]), np.array([v]))[0] + [0, -.006, 0], .0085, BLANCO, .3)


def virgen(t, h, manto_c, vestido, manos=True):
    """Virgencita del denario: de z=0 (ruedo) a z=h."""
    e = h
    g = cadena(T(esc=e), t)
    q = lambda p: g(np.array([p], float))[0]
    antes = len(PELOS)
    revol([(.001, .02), (.26, .03), (.27, .12), (.2, .4), (.16, .55), (.001, .62)], .045 * e, vestido, g, h=.043)
    revol([(r, z + .74) for r, z in esfera(.175, 1)], .042 * e, lambda P, u, v: np.broadcast_to(c('#e0a988'), P.shape), g, h=.04)
    P = curva([(.001, .985), (.13, .95), (.22, .8), (.235, .66), (.25, .5), (.33, .2), (.34, .06)], 100)
    s = np.linspace(0, 1, 100)

    def f(u, v):
        a = np.pi / 2 + (u - .5) * TAU * (1 - .36 * suave(0, .25, v))
        r, z = np.interp(v, s, P[:, 0]), np.interp(v, s, P[:, 1])
        return g(np.stack([r * np.cos(a), r * np.sin(a), z], 1))
    lamina(f, 34, 24, manto_c, doble=True)
    if manos:
        for x in (-.05, .05):
            revol([(r, z) for r, z in esfera(.055, 1.7, 7)], .036 * e, c('#e0a988'), cadena(T(pos=(x, -.26, .47), rot=(-14, 0, -x * 300)), g), h=.036)
    return q


def denario_1():
    """Denario de la Virgen: manto celeste, cuentas celestes y blancas, rosarito dorado."""
    CEL = c('#8cc3e6')
    sarta([(.0, 0, .56), (-.16, 0, .72), (-.21, 0, .95), (-.12, 0, 1.16), (0, 0, 1.22), (.12, 0, 1.16), (.21, 0, .95), (.16, 0, .72), (.01, 0, .56)], [CEL, BLANCO], 2, .043, .017)
    virgen(T(pos=(0, 0, .02)), .54, CEL, BLANCO, False)
    revol([(r, z) for r, z in esfera(.05, 1.1, 7)], .02, BLANCO, T(pos=(0, -.135, .3)))
    for a in np.linspace(-1.1, 4.25, 19):
        bola((.0 + .085 * math.cos(a), -.17, .23 + .085 * math.sin(a)), .0135, DORADO, mat=ORO_M())
    cruz((.03, -.185, .2), .15)


def denario_2():
    """Denario de la Virgen, versión 2: manto turquesa, cuentas turquesa y lavanda, crucifijo dorado."""
    TUR, LAV = c('#5fc4b8'), c('#e4e1f3')
    sarta([(.0, 0, .72), (-.1, 0, .86), (-.13, 0, 1.06), (-.08, 0, 1.28), (0, 0, 1.36), (.08, 0, 1.28), (.13, 0, 1.06), (.1, 0, .86), (.01, 0, .72)], [TUR, LAV], 2, .043, .017)
    virgen(T(pos=(0, 0, .25)), .45, TUR, BLANCO)
    for i in range(5):
        bola((0, 0, .235 - i * .03), .0165, MADERA, mat=MAD_M())
    cruz((0, 0, .09), .2)


def rosario_paloma():
    """Rosario de palomita: cuentas rosadas y de madera."""
    sarta([(.0, 0, .47), (-.13, 0, .62), (-.19, 0, .85), (-.12, 0, 1.08), (0, 0, 1.15), (.12, 0, 1.08), (.19, 0, .85), (.13, 0, .62), (.01, 0, .47)], [c('#eb9aa3')], 4, .036, .0155)
    antes = set(bpy.context.scene.collection.objects)
    n0 = len(PELOS)
    paloma(.55)
    e, dz = .52, .1
    for o in set(bpy.context.scene.collection.objects) - antes:
        if o.type == 'MESH':
            o.scale, o.location = (e, e, e), (0, 0, dz)
    PELOS[n0:] = [(O * e + [0, 0, dz], X * e, Y * e, Z * e, k, p) for O, X, Y, Z, k, p in PELOS[n0:]]
    for i in range(3):
        bola((0, -.02, .135 - i * .03), .0155, MADERA, mat=MAD_M())
    cuenta((0, -.02, .025), .034, c('#eb9aa3'))


def maria_jose():
    PI = c('#d9b792')
    # José
    x, w = -.24, .0245
    CAFE, BEIGE = c('#4a2b1f'), c('#d3bd98')
    t = T(pos=(x, 0, 0))
    revol([(.001, .0), (.17, .008), (.185, .08), (.15, .34), (.125, .5), (.135, .6), (.08, .68)], w, lambda P, u, v: mezcla(np.broadcast_to(CAFE, P.shape), BEIGE, (np.abs(P[:, 0] - x) < .035 + .03 * (P[:, 2] > .42)) & (P[:, 1] < 0) & ((P[:, 2] < .4) | (P[:, 2] > .43))), t)
    revol([(r, z + .8) for r, z in esfera(.135, 1.02)], w, lambda P, u, v: mezcla(np.broadcast_to(PI, P.shape), CAFE, (P[:, 2] < .775 - .5 * np.abs(P[:, 0] - x) * -1.1 - .03) | (P[:, 2] > .9)), t)
    manto([(.001, .968), (.09, .95), (.158, .86), (.166, .74), (.17, .6), (.172, .42)], BEIGE, w, .36, (x, .012, 0), CAFE)
    for s in (-1, 1):
        miembro([(x + s * .12, 0, .58), (x + s * .2, -.05, .48), (x + s * .19, -.14, .42)], .05, .05, w, CAFE)
        miembro([(x + s * .195, -.125, .43), (x + s * .185, -.19, .42)], .036, .042, w * .9, PI)
        ojo((x + s * .048, -.132, .83), .0115, (s * .3, -1, 0))
    # María
    x, AZ = .2, c('#1e3352')
    t = T(pos=(x, 0, 0))
    revol([(.001, .0), (.16, .008), (.172, .08), (.14, .32), (.108, .47), (.118, .56), (.07, .63)], w, lambda P, u, v: mezcla(np.broadcast_to(BLANCO, P.shape), DORADO, (P[:, 2] > .42) & (P[:, 2] < .445)), t)
    revol([(r, z + .745) for r, z in esfera(.13, 1.02)], w, lambda P, u, v: rubor(np.broadcast_to(PI, P.shape), P, [(x - .07, -.1, .715), (x + .07, -.1, .715)], .04, ROSA, .4), t)
    manto([(.001, .905), (.09, .888), (.153, .8), (.165, .68), (.178, .5), (.215, .25), (.24, .02)], AZ, w, .34, (x, .012, 0), None, 26)
    for s in (-1, 1):
        revol([(r, z) for r, z in esfera(.03, 1.7, 7)], w * .8, PI, T(pos=(x + s * .024, -.155, .5), rot=(-12, 0, 0)))
        ojo((x + s * .046, -.127, .765), .0105, (s * .3, -1, 0))


def lazo(pos, e, col):
    m = material('raso', .32, .3, fibra=0)
    x, y, z = pos
    for s in (-1, 1):
        lamina_lisa(lambda u, v, s=s: np.stack([x + s * e * (.02 + .5 * np.sin(np.pi * v) * (1 + 0 * u)), y - .02 - e * .16 * np.sin(TAU * v) + 0 * u, z + e * ((u - .5) * .3 * (.5 + np.sin(np.pi * v)) + .16 * np.sin(np.pi * v))], 1), 6, 26, col, m)
        lamina_lisa(lambda u, v, s=s: np.stack([x + s * e * (.1 * v + .34 * v ** 1.4 + (u - .5) * .2), y - .03 - .02 * np.sin(v * 7) + 0 * u, z - e * 1.05 * v + e * .05 * np.sin(u * 3)], 1), 5, 18, col, m)
    bola((x, y - .035, z), e * .1, col, mat=m)


def lamina_lisa(f, nu, nv, col, mat):
    u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1))
    p = f(u.ravel(), v.ravel())
    i, j = np.meshgrid(np.arange(nv), np.arange(nu), indexing='ij')
    a = i * (nu + 1) + j
    malla(p, np.stack([a, a + 1, a + nu + 2, a + nu + 1], -1).reshape(-1, 4), col(p, u.ravel(), v.ravel()) if callable(col) else col, mat, 'liso')


def ramo_lirios():
    m = material('papel', .7, .2, fibra=0)
    for k, (col, ab, dy, h) in enumerate(((c('#f0bcc4'), .36, .05, .74), (c('#fbe6e4'), .33, -.03, .62))):
        lamina_lisa(lambda u, v, ab=ab, dy=dy, h=h, k=k: np.stack([
            (.035 + ab * v ** 1.15) * np.sin((u - .5) * (2.6 + 1.2 * (1 - k))) * (1 + .04 * np.sin(u * 38)),
            dy + (1 if k == 0 else -1) * (.03 + ab * .62 * v) * np.cos((u - .5) * 2.6) + .016 * np.sin(u * 44) * v,
            .2 + h * v - .07 * v * np.abs(np.sin(u * 11 + k))], 1), 90, 20, col, m)
    lamina_lisa(lambda u, v: np.stack([(u - .5) * (.09 + .26 * v), -.02 + .03 * np.sin(u * 30) * v, .22 - .24 * v], 1), 40, 10, c('#f0bcc4'), m)
    F, B = c('#de4a92'), c('#f8f3ee')
    for x, y, z, rx, rz, col in ((-.15, -.1, .8, 62, -22, F), (.14, -.12, .84, 60, 20, F), (0, -.2, .68, 68, 0, B), (.0, -.02, .98, 46, 4, F), (.25, -.04, .7, 62, 42, B)):
        lirio_cabeza(T(pos=(x, y, z), rot=(rx, 0, rz)), col)
    for x, z, r in ((-.28, .78, -40), (.32, .88, 38), (-.1, 1.0, -14)):
        hoja((x * .6, 0, z - .16), .24, .06, (80, 0, r * -1.0), VERDE)
    lazo((0, -.09, .23), .22, c('#f9f4f2'))


def flores_sueltas():
    antes = set(bpy.context.scene.collection.objects)
    for f, x, r, y in ((girasol, .0, 0, .05), (cala, -.17, 15, 0), (tulipan, .18, -16, -.02)):
        n0 = len(PELOS)
        f()
        M = giro(0, -r, 0)
        for o in set(bpy.context.scene.collection.objects) - antes:
            o.rotation_euler, o.location = (0, math.radians(-r), 0), (x * .25, y, 0)
        PELOS[n0:] = [(O @ M.T + [x * .25, y, 0], X @ M.T, Y @ M.T, Z @ M.T, k, p) for O, X, Y, Z, k, p in PELOS[n0:]]
        antes = set(bpy.context.scene.collection.objects)
    lazo((0, -.06, .1), .16, LILA)


# ---------- bolitas del arbolito ----------
def argolla(z, col=c('#e6a07a')):
    a = np.linspace(0, TAU, 24)
    hebra(np.stack([.028 * np.cos(a), 0 * a, z + .024 + .028 * np.sin(a)], 1), .008, col)


def carita(R, z, sep=.4, e=.115, bigotes=False, nariz=None):
    y = lambda x, q, k=1.03: -math.sqrt(max((R * k) ** 2 - x * x - (q * .98) ** 2, 0))
    for s in (-1, 1):
        ojo((s * R * sep, y(R * sep, 0) + .008, z), R * e, (s * .4, -1, 0))
        if bigotes:
            bordado([[(s * R * .62, y(R * .62, -R * .2), z - R * (.2 + .13 * i)), (s * R * .95, y(R * .9, 0, 1.12), z - R * (.17 + .2 * i))] for i in range(2)], .004, NEGRO)
    bordado([[(x * R, y(x * R, -R * .3, 1.05), z - R * (.2 + .1 * (1 - (x / .16) ** 2))) for x in np.linspace(-.16, .16, 7)]], .0065, NEGRO)
    if nariz is not None:
        cuenta((0, y(0, 0) - .012, z - R * .06), R * .16, nariz, .017)


def bolita(cual):
    R, w, z = .17, .0225, .17
    rub = lambda col: (lambda P, u, v: rubor(np.broadcast_to(col, P.shape), P, [(-.1, -.125, z - .035), (.1, -.125, z - .035)], .05, ROSA, .75))
    ball = lambda col: revol([(r, q + z) for r, q in esfera(R, .95)], w, col if callable(col) else rub(col))

    def orejas(col, dentro, h=.085):
        for s in (-1, 1):
            t = T(pos=(s * .1, 0, z + .105), rot=(6, s * 26, 0))
            revol([(.055, 0), (.04, h * .4), (.001, h)], w * .85, col, cadena(T(esc=(1, .55, 1)), t))
            revol([(.03, 0), (.001, h * .6)], w * .7, dentro, cadena(T(esc=(1, .3, 1)), T(pos=(0, -.028, .012)), t), pelo=.4)

    def acebo(x, zz):
        for r in (-50, 50):
            hoja((x, -.1, zz), .07, .04, (70, 0, r), VERDON)
        for d in (-.012, .012, 0):
            bola((x + d, -.125, zz + .008 * (d == 0)), .012, ROJO, .5)
    top = z + R * .93
    if cual == 'reno':
        CA = c('#b9713d')
        ball(CA), carita(R, z + .01, nariz=c('#c8232f'))
        for s in (-1, 1):
            hebras([(curva([(s * .06, 0, z + .13), (s * .09, 0, z + .2), (s * .12, 0, z + .26)], 12), .0125, c('#5b3524')), (curva([(s * .085, 0, z + .19), (s * .13, 0, z + .2)], 8), .0105, c('#5b3524')), (curva([(s * .1, 0, z + .215), (s * .075, 0, z + .26)], 8), .0095, c('#5b3524'))])
            revol([(.001, 0), (.026, .02), (.02, .05), (.001, .06)], .016, CA, T(pos=(s * .13, 0, z + .09), rot=(0, s * 62, 0)))
    elif cual == 'santa':
        ball(lambda P, u, v: rubor(mezcla(np.broadcast_to(BLANCO, P.shape), c('#f0c4a5'), np.abs(P[:, 2] - z - .035) < .055), P, [(-.1, -.125, z), (.1, -.125, z)], .045, ROSA, .8))
        carita(R, z + .035, nariz=c('#f0b595')), gorro((0, 0, z + .1), .135, w * .95, (-4, 0, 0))
        top = z + .27
    elif cual == 'nieve':
        ball(BLANCO), carita(R, z + .01, nariz=c('#e8872e'))
        revol([(.13, 0), (.14, .008), (.09, .016), (.085, .03), (.085, .1), (.07, .112), (.001, .114)], w * .85, lambda P, u, v: mezcla(np.broadcast_to(NEGRO * 1.5, P.shape), ROJO, (P[:, 2] > z + .155) & (P[:, 2] < z + .185)), T(pos=(0, 0, z + .125)))
        acebo(.06, z + .16)
        top = z + .235
    elif cual == 'gato-rojo':
        ball(c('#b5202b')), orejas(c('#b5202b'), ROSA), carita(R, z, bigotes=True), gorro((-.03, 0, z + .125), .085, w * .85, (-4, -14, 0))
        top = z + .23
    elif cual == 'arbolito':
        t = T()
        revol([(.001, .0), (.15, .012), (.165, .05), (.12, .16), (.07, .26), (.001, .345)], w, c('#3f8a45'), t)
        for i in range(16):
            v, a = RNG.uniform(.12, .85), RNG.uniform(np.pi, TAU)
            r = .17 * (1 - v * .92) + .012
            bola((r * math.cos(a), r * math.sin(a), .04 + v * .28), .0125, [ROJO, ORO, BLANCO][i % 3], .5)
        for s in (-1, 1):
            ojo((s * .05, -.14, .11), .0175, (s * .4, -1, .1))
        bordado([[(x, -.158, .085 - .012 * (1 - (x / .022) ** 2)) for x in np.linspace(-.022, .022, 6)]], .0055, NEGRO)
        flor(5, .05, .035, .014, ORO, ORO, .018, T(pos=(0, -.01, .35), rot=(90, 0, 0)))
        top = .36
    elif cual == 'gato-verde':
        G = c('#a5b86a')
        ball(G), orejas(G, c('#8c9d55')), carita(R, z, bigotes=True), acebo(.09, z + .12)
    elif cual == 'osito':
        ball(BLANCO), orejas(BLANCO, ROSA, .07), carita(R, z + .015), acebo(-.09, z + .12)
        a = np.linspace(0, TAU, 60)
        revol([(.03, 0), (.03, .5), (.03, 1)], w * .85, lambda P, u, v: mezcla(np.broadcast_to(ROJO, P.shape), BLANCO, np.floor(v * 16) % 2), cadena(lambda p: np.stack([(.145 + p[:, 0]) * np.cos(p[:, 2] * TAU), (.145 + p[:, 0]) * np.sin(p[:, 2] * TAU), .055 + p[:, 1]], 1)), h=.022)
        miembro([(.1, -.12, .05), (.12, -.14, -.05)], .028, .03, w * .85, lambda P, u, v: mezcla(np.broadcast_to(ROJO, P.shape), BLANCO, np.floor(v * 5) % 2))
    else:
        ball(c('#b5202b')), carita(R, z + .01)
        revol([(.045, 0), (.045, .035), (.001, .042)], w * .8, ORO, T(pos=(0, 0, z + R * .9)))
        for x, q in ((-.09, .08), (.1, .06), (.0, .115), (-.1, -.09), (.09, -.1)):
            y = -math.sqrt(max((R * 1.05) ** 2 - x * x - q * q, 0))
            bordado([[(x + .018 * math.cos(b), y, z + q + .018 * math.sin(b)), (x - .018 * math.cos(b), y, z + q - .018 * math.sin(b))] for b in (0, 1.05, 2.1)], .004, BLANCO)
        top = z + .195
    argolla(top)


def carreta():
    """Carreta típica costarricense: ruedas de mandala tejido y cajón para las flores."""
    lamina(lambda u, v: np.stack([(u - .5) * 1.12, -.2 + 0 * u, .3 + v * .24], 1), 42, 9, lambda P, u, v: np.where((np.abs(v - .5) < .17)[:, None], np.where((np.floor(u * 16) % 2 == 0)[:, None], ORO, CREMA), c('#b8434a')))
    hebras([(np.array([(-.6, -.215, z), (0, -.215, z), (.6, -.215, z)]), .02, CORTEZA2) for z in (.29, .55)] + [(np.array([(-.62, .1, z), (0, .1, z), (.62, .1, z)]), .02, CORTEZA) for z in (.29, .57)], seg=12)
    hebras([(curva([(.56, -.05, .32), (.8, -.06, .3), (1.02, -.06, .2), (1.14, -.06, .1)], 20), .024, CORTEZA2)], seg=12)
    t = T(pos=(-.12, -.27, .27), rot=(90, 0, 0))
    AN = [c('#d9553f'), ORO, c('#3f8f8a'), CREMA, c('#b8434a'), LILA]
    revol([(.27, 0), (.265, .03), (.001, .045)], .0265, lambda P, u, v: np.array(AN)[np.clip((v * 5.2).astype(int), 0, 4)] * (1 - .25 * ((np.floor(u * 16) % 2 == 0) & (v > .22) & (v < .78)))[:, None], t)
    a = np.linspace(0, TAU, 90)
    hebra(t(np.stack([.28 * np.cos(a), .28 * np.sin(a), 0 * a + .02], 1)), .024, CORTEZA, vuelta=8)
    flor(8, .12, .085, .02, c('#d9553f'), ORO, .045, cadena(T(pos=(0, 0, .05)), t), red=.45)
    for k in range(8):
        margarita(t(np.array([[.205 * math.cos(k * TAU / 8 + .39), .205 * math.sin(k * TAU / 8 + .39), .045]]))[0], .021, BLANCO, (90, 0, 0))


def portal():
    """Portalito de ramas con techo de hilo, para María y José."""
    L = []
    for x in (-.66, .66):
        for d in (-.03, .03, 0):
            L.append((curva([(x + d, .05 - abs(d), -.02), (x * .98 + d, .05 - abs(d), .5), (x * .96 + d, .05 - abs(d), .98)], 26), .034, mezcla(CORTEZA, CORTEZA2, RNG.uniform()).reshape(3)))
    hebras(L, seg=12, vuelta=9)
    lamina(lambda u, v: np.stack([(u - .5) * 1.36, .3 + 0 * u, v * 1.02], 1), 44, 32, lambda P, u, v: mezcla(np.broadcast_to(c('#8b5d48'), P.shape), c('#a87559'), np.floor(u * 9) % 2), fina=False,
           borde=lambda u, v: (np.abs(u - .5) * 1.36 / .66) ** 2 + (v * 1.02 / 1.05) ** 4 < 1.25)
    L = []
    for i in range(520):
        x = RNG.uniform(-.8, .8)
        z = 1.34 - .42 * abs(x) / .8 - RNG.uniform(0, .2)
        L.append((curva([(x, -.1 - RNG.uniform(0, .05), z), (x * 1.06, -.15, z - .07), (x * 1.1, -.15, z - .15 - RNG.uniform(0, .05))], 7), .0085, [c('#d8b46a'), c('#e6c98a'), c('#c59a52')][i % 3]))
    hebras(L, seg=6, cabos=2)
    flor(5, .15, .1, .02, ORO, c('#f3dc8c'), .045, T(pos=(0, -.2, 1.36), rot=(88, 0, 0)))


H = dict(recorte=True)
PIEZAS_C = {
    'c-lirios': (ramo_lirios, 1.36, .82, (0, 0, .58), 760, 7, 48, H), 'c-flores': (flores_sueltas, .84, .95, (0, 0, .36), 600, 6, 48, H),
    'c-denario-1': (denario_1, 1.36, .62, (0, 0, .62), 700, 4, 48, dict(ancla=(0, 0, 1.24))), 'c-denario-2': (denario_2, 1.58, .5, (0, 0, .64), 760, 4, 48, dict(ancla=(0, 0, 1.38))),
    'c-rosario': (rosario_paloma, 1.32, .72, (0, 0, .58), 700, 4, 48, dict(ancla=(0, 0, 1.17))), 'c-maria-jose': (maria_jose, 1.1, 1.05, (0, 0, .47), 660, 7, 48, H),
    'carreta': (carreta, .72, 2.6, (.24, 0, .27), 480, 7, 44, H), 'portal': (portal, 1.62, 1.2, (0, 0, .73), 900, 5, 40, H),
}
for k in ('reno', 'santa', 'nieve', 'gato-rojo', 'arbolito', 'gato-verde', 'osito', 'bolita'):
    PIEZAS_C['b-' + k] = ((lambda k=k: bolita(k)), .62, .85, (0, 0, .22), 330, 4, 44, dict(ancla=(0, 0, .42)))


# ---------- vueltas completas para la ficha de cada pieza ----------
def vuelta(nombre, f, alto, cz, n=20, px=460):
    limpiar(), semilla(5)
    f(), pelusa()
    s = bpy.context.scene
    s.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .62
    for rot, e, ang, col in ((58, 0, -42), 2.5, 9, (1, .93, .84)), ((62, 0, 120), 1.3, 14, (.83, .78, 1)):
        l = bpy.data.lights.new('sol', 'SUN')
        l.energy, l.angle, l.color = e, math.radians(ang), col
        o = bpy.data.objects.new('sol', l)
        o.rotation_euler = [math.radians(k) for k in rot]
        s.collection.objects.link(o)
        o['fija'] = 1
    cam = camara((0, 0, cz), alto, 1, 9)
    luces = [(o, o.rotation_euler.z) for o in s.collection.objects if o.type == 'LIGHT']
    s.render.resolution_x = s.render.resolution_y = px
    s.cycles.samples = 28
    col = 5
    hoja_ = Image.new('RGBA', (px * col, px * math.ceil(n / col)))
    t0 = time.time()
    for i in range(n):
        g = TAU * i / n
        d = np.array([math.sin(g) * math.cos(.157), -math.cos(g) * math.cos(.157), math.sin(.157)])
        cam.location, cam.rotation_euler = np.array([0, 0, cz]) + d * 60, (math.pi / 2 - .157, 0, g)
        for o, z in luces:
            o.rotation_euler.z = z + g
        r = os.path.join(SALIDA, f'_{nombre}_{os.getpid()}.exr')
        s.render.filepath = r
        bpy.ops.render.render(write_still=True)
        a = _leer_exr(r)
        x = a[..., :3] / np.maximum(a[..., 3:], 1e-3)
        x = x * (1 + x / 4) / (1 + x) * 1.3
        im = Image.fromarray((np.dstack([srgb(x), np.clip(a[..., 3], 0, 1)]) * 255 + .5).astype(np.uint8), 'RGBA')
        hoja_.paste(im, (px * (i % col), px * (i // col)))
    os.remove(r)
    hoja_.save(os.path.join(SALIDA, f'v-{nombre}.png'))
    print(f'v-{nombre} en {time.time() - t0:.0f}s', flush=True)


from tejido import _leer as _leer_exr

VUELTAS = {
    'pinguino': (pinguino, 1.16, .52), 'gatito-crema': (PERSONAJES['p-gatito-crema'][0], 1.1, .46), 'gatito-arena': (PERSONAJES['p-gatito-arena'][0], 1.1, .46),
    'perrito-chocolate': (PERSONAJES['p-perrito-chocolate'][0], 1.12, .46), 'perrito-carbon': (PERSONAJES['p-perrito-carbon'][0], 1.12, .46), 'paloma': (paloma, 1.32, .42),
    'lirios': (ramo_lirios, 1.36, .58), 'flores': (flores_sueltas, .84, .36), 'denario-1': (denario_1, 1.4, .62), 'denario-2': (denario_2, 1.62, .64),
    'rosario': (rosario_paloma, 1.32, .58), 'maria-jose': (maria_jose, 1.14, .47),
}

if __name__ == '__main__':
    PIEZAS.clear(), PIEZAS.update(PIEZAS_C)
    pr = '--prueba' in sys.argv
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or PIEZAS:
        try:
            if n.startswith('v-'):
                f, alto, cz = VUELTAS[n[2:]]
                vuelta(n[2:], f, alto, cz)
                continue
            f, alto, asp, ctr, px, inc, mu, op = PIEZAS[n]
            limpiar(), semilla(5)
            f(), pelusa()
            camara(ctr, alto, asp, inc)
            calcular(n, px * (.5 if pr else 1), asp, 12 if pr else round(mu * .62), prueba=pr, **op)
        except Exception as e:
            import traceback
            print('FALLA', n, repr(e), traceback.format_exc()[-500:], flush=True)
