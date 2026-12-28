# moonlight.py: la tejedora. Sale en partes (cuerpo, cabeza, brazos) para que el sitio la anime.
from personajes import *

PIEL, CIRUELA, VESTIDO, CAPA = c('#e2b48f'), c('#5d3a66'), c('#c3a6d6'), c('#a4637f')


def petalo(largo, ancho, curva_=.2, punta=1.0, onda=0, base=.35, red=.72):
    """Pétalo u hoja: v del centro a la punta, u a lo ancho."""
    def f(u, v):
        forma = np.sin(np.pi * np.clip(base * .5 + v * (1 - base * .5) * .985, 0, 1) ** punta) ** red
        x = (u - .5) * ancho * np.maximum(forma, .04)
        return np.stack([x, .02 + v * largo, curva_ * largo * np.sin(v * 2.4) * .6 - 1.6 * curva_ * x ** 2 / ancho + onda * np.sin(u * 9 + v * 11)], 1)
    return f


def flor(n, largo, ancho, w, col, centro, r_centro, t=None, curva_=.18, punta=1.0, capas=1, onda=0, h_centro=.5, giro0=0, base=.35, pelo=1.0, solo=None, red=.72):
    """Flor de cara a +Z local: n pétalos tejidos y un botón al centro."""
    for k in range(capas):
        for i in range(n):
            if solo is not None and i >= solo:
                continue
            a = 360 / n * (i + .5 * k) + giro0
            e = 1 - .14 * k
            lamina(petalo(largo * e, ancho * e, curva_, punta, onda, base, red), max(4, round(ancho / w)), max(4, round(largo / w)),
                   (lambda P, u, v: mezcla(np.asarray(col) * .72, col, suave(0, .5, v))) if not callable(col) else col,
                   cadena_f(T(pos=(0, r_centro * .45, .012 * k)), T(rot=(0, 0, a)), t), pelo=pelo)
    revol([(r_centro, -.1 * r_centro), (r_centro * .92, r_centro * h_centro * .6), (r_centro * .5, r_centro * h_centro), (.001, r_centro * h_centro * 1.08)], w * .85, centro, t, pelo=pelo)


_lamina = lamina


def lamina(f, nu, nv, col, d=None, **kw):
    return _lamina((lambda u, v: d(f(u, v))) if d else f, nu, nv, col, **kw)


def cadena_f(*fs):
    return cadena(*fs)


def trenza(pts, r, col, n=70):
    P = curva(pts, n)
    t, N, B = marcos(P)
    s = np.linspace(0, 1, n)
    e = (r * (1 - .35 * s))[:, None]
    L = []
    for k in range(3):
        f = s * 26 + k * TAU / 3
        for j in range(3):
            d = (j - 1) * .3
            L.append((P + N * np.sin(2 * f)[:, None] * e * .45 + B * (np.sin(f)[:, None] + d) * e * .8, r * .3, col * RNG.uniform(.85, 1.12)))
    hebras(L, cabos=2)


def cabeza():
    w, R, z = .0235, .2, .86
    revol([(r, q + z) for r, q in esfera(R, .97)], w, lambda P, u, v: rubor(np.broadcast_to(PIEL, P.shape), P, [(-.12, -.15, .805), (.12, -.15, .805)], .06, c('#e07c80'), .7))
    for s in (-1, 1):
        A = [(s * (.048 + .07 * k), 0, .85 - .032 * math.sin(math.pi * k)) for k in np.linspace(0, 1, 7)]
        sup = lambda x, z_, e=1.055: (x, -math.sqrt(max((R * e) ** 2 - x * x - ((z_ - z) / .97) ** 2, 0)), z_)
        bordado([[sup(p[0], p[2]) for p in A]], .0088, CIRUELA * .4)
        bordado([[sup(A[k][0], A[k][2]), sup(A[k][0] + s * .016, A[k][2] - .024, 1.07)] for k in (4, 5, 6)], .0055, CIRUELA * .4)
    bordado([[sup(x, .785 - .014 * (1 - (x / .03) ** 2)) for x in np.linspace(-.03, .03, 6)]], .0075, c('#b8525f'))
    bordado([[sup(-.01, .82), sup(.01, .82)]], .008, PIEL * .72)
    # pelo: casco de hebras desde la raya, flequillo y dos trenzas
    L = []
    for i, a in enumerate(np.linspace(-1, 1, 74)):
        for s in (-1, 1):
            y0 = .19 - .345 * (a + 1) / 2
            th = np.linspace(.04, 1.62 + .28 * (a < .55), 13)
            y = y0 * (1 - .0 * th)
            r = np.sqrt(np.maximum((R * 1.075) ** 2 - y ** 2, .0004))
            P = np.stack([s * r * np.sin(th), np.full(13, y) + .02 * np.sin(th * 2), z + .01 + r * np.cos(th) * 1.0], 1)
            if a > .45:   # el frente se abre como cortina para dejar ver la cara
                ab = suave(.45, 1, a)
                P[:, 1] -= .02 * ab
                P = P[:13 - int(2 * ab)]
            L.append((P + RNG.normal(0, .0025, P.shape), .0098, CIRUELA * RNG.uniform(.8, 1.3)))
    hebras(L, cabos=2, vuelta=6)
    for s in (-1, 1):
        trenza([(s * .195, -.03, .84), (s * .235, -.08, .74), (s * .215, -.15, .6), (s * .19, -.2, .45), (s * .18, -.215, .33)], .042, CIRUELA * 1.12)
        hebra(curva([(s * .18 + .03 * math.cos(a), -.215 + .03 * math.sin(a), .355) for a in np.linspace(0, TAU, 12)], 24), .0085, ORO)
        P = [(np.array([(s * .18, -.215, .35), (s * .18 + dx, -.215 + dy, .3), (s * .18 + dx * 1.5, -.215 + dy * 1.5, .265)]), .006, CIRUELA * RNG.uniform(.9, 1.3)) for dx, dy in RNG.normal(0, .012, (22, 2))]
        hebras(P, cabos=2)
    # la flor y la luna de la marca, prendidas al pelo
    flor(6, .062, .066, .015, MALVA, ORO, .024, T(pos=(.125, -.165, .985), rot=(62, 0, 28)), red=.4)
    m = T(pos=(-.13, -.17, .975), rot=(68, 0, -30))
    a = np.linspace(-2.3, 2.3, 30) + 2.6
    hebra(m(np.stack([.042 * np.cos(a), .042 * np.sin(a), 0 * a], 1)), .0135 * np.sin(np.linspace(.12, np.pi - .12, 30)), c('#e8d6a0'))


def cuerpo():
    w = .0245
    def vest(P, u, v):
        k = np.broadcast_to(VESTIDO, P.shape)
        k = mezcla(k, CREMA, (v < .07) | ((v > .13) & (v < .165)))
        return mezcla(k, MALVA, (v > .2) & (v < .235))
    revol([(.33, .02), (.325, .06), (.29, .17), (.22, .32), (.155, .47), (.125, .58), (.12, .66), (.06, .69), (.001, .695)], w, vest, T(esc=(1, .92, 1)))
    # falda sobre las rodillas y botitas al frente
    for s in (-1, 1):
        miembro([(s * .1, -.16, .17), (s * .115, -.3, .12), (s * .12, -.335, .0)], .085, .07, w, lambda P, u, v: mezcla(np.broadcast_to(CREMA, P.shape), c('#7b4a5e'), P[:, 2] < .075))
        miembro([(s * .12, -.33, .015), (s * .125, -.41, -.02)], .062, .066, w, c('#7b4a5e'))
    # capa corta con ondas
    def capa(u, v):
        a = (u * 1.72 + .14) * np.pi - np.pi / 2 + 0
        r = .12 + .165 * v ** .8 + .008 * np.sin(u * 60) * suave(.8, 1, v)
        return np.stack([r * np.sin(a + np.pi * .5 + .0) * -1 * -1, r * -np.cos(a + np.pi * .5) * .92 * -1 * -1, .695 - .235 * v ** 1.15 - .012 * np.abs(np.sin(u * 30)) * suave(.8, 1, v)], 1)
    lamina(capa, 58, 11, lambda P, u, v: mezcla(np.broadcast_to(CAPA, P.shape), CREMA, v > .88))


def brazo_i():
    """Brazo que sostiene la flor a medio tejer."""
    miembro([(.15, -.04, .6), (.235, -.14, .5), (.14, -.285, .45)], .058, .055, .0235, VESTIDO)
    miembro([(.165, -.265, .455), (.095, -.33, .455)], .036, .042, .021, PIEL)
    flor(6, .085, .092, .0185, MALVA, ORO, .034, T(pos=(.03, -.375, .485), rot=(74, 0, 4)), solo=4, red=.4)


def brazo_d():
    """Brazo de la aguja: es el que se mueve."""
    miembro([(-.15, -.04, .6), (-.245, -.14, .49), (-.165, -.28, .46)], .058, .055, .0235, VESTIDO)
    miembro([(-.185, -.26, .465), (-.115, -.335, .47)], .036, .042, .021, PIEL)
    a, b = np.array([-.2, -.375, .435]), np.array([.0, -.4, .515])
    hebra(np.linspace(a, a + (b - a) * .52, 12), .011, c('#b98a5a'), cabos=1, rel=0, mat=material('madera', .45, 0, fibra=.3))
    P = np.vstack([np.linspace(a + (b - a) * .5, b, 12), b + np.array([[.012, 0, 0], [.014, 0, -.012], [.004, 0, -.014]])])
    hebra(P, .0058, c('#d9a94a'), cabos=1, rel=0, mat=material('oro', .25, 0, metal=1, fibra=0))


PARTES = {'ml-cuerpo': (cuerpo, (0, 0, .3)), 'ml-cabeza': (cabeza, (0, 0, .68)), 'ml-brazo-i': (brazo_i, (.15, -.04, .6)), 'ml-brazo-d': (brazo_d, (-.15, -.04, .6))}

if __name__ == '__main__':
    pr = '--prueba' in sys.argv
    if '--junta' in sys.argv:
        limpiar(), semilla(3)
        for f, _ in PARTES.values():
            f()
        pelusa(), camara((0, 0, .5), 1.3, .8)
        calcular('ml-junta', 620, .8, 32, prueba=True)
    else:
        for n, (f, piv) in PARTES.items():
            limpiar(), semilla(3)
            f(), pelusa(), camara((0, 0, .5), 1.3, .8)
            calcular(n, 760, .8, 24 if pr else 38, pivote=piv)
