# taller.py: el taller de Moonlight dentro del tronco de la gran sakura, las piezas de la mesa y el título.
from mundo import *

MIEL, MIEL2 = c('#c99a72'), c('#b9835f')
OVILLOS = [c('#c98aa0'), c('#b795cc'), c('#e3b44b'), c('#93a878'), c('#efe2cb'), c('#7fb3cf'), c('#a4637f'), c('#dd9a7c')]


def ovillo(pos, r, col, cola=None):
    pos = np.asarray(pos, float)
    L = []
    for k in range(5):
        e = giro(RNG.uniform(0, 180), RNG.uniform(0, 180), RNG.uniform(0, 180))
        for i in np.linspace(-.8, .8, 9):
            a = np.linspace(0, TAU, 34)
            q = math.sqrt(1 - i * i)
            L.append((pos + np.stack([np.cos(a) * q, np.sin(a) * q, i + 0 * a], 1) @ e.T * r * (.9 + .03 * k), r * .085, col * RNG.uniform(.88, 1.1)))
    if cola is not None:
        L.append((curva(cola, 40), r * .07, col))
    hebras(L, seg=8, vuelta=7)
    bola(pos, r * .86, col * .6, .95, material('lana'))


def fondo_taller():
    AB, AH = 1.06, 1.06                                     # media boca y alto del arco
    boca = lambda x, z, e=0: (np.abs(x) / (AB + e)) ** 3.2 + (np.maximum(z, 0) / (AH + e)) ** 3.2 < 1
    vx, vz, vr = .58, .60, .18
    pared = lambda P, u, v: mezcla(mezcla(np.broadcast_to(MIEL, P.shape), MIEL2, (np.floor(P[:, 0] / .13) % 2) * .8), c('#8f5f49'), 1 - suave(-.02, .1, P[:, 2]))
    lamina(lambda u, v: np.stack([(u - .5) * 2.5, .62 - .0 * u, -.04 + v * 1.36], 1), 96, 58, pared, fina=False, pelo=.5,
           borde=lambda u, v: np.hypot((u - .5) * 2.5 - vx, -.04 + v * 1.36 - vz) > vr)
    a = np.linspace(0, TAU, 90)
    for r, g, k in ((vr + .012, .026, CREMA), (vr + .05, .02, MALVA)):
        hebra(np.stack([vx + r * np.cos(a), .585 + 0 * a, vz + r * np.sin(a)], 1), g, k, vuelta=8)
    hebra(np.array([(vx, .6, vz - vr), (vx, .6, vz), (vx, .6, vz + vr)]), .012, CREMA)
    hebra(np.array([(vx - vr, .6, vz), (vx, .6, vz), (vx + vr, .6, vz)]), .012, CREMA)
    # piso y alfombra
    lamina(lambda u, v: np.stack([(u - .5) * 2.6, .64 - v * 1.7, -.0 * u - .01], 1), 90, 62, lambda P, u, v: mezcla(np.broadcast_to(c('#9b6b52'), P.shape), c('#b07f62'), np.floor(v * 7) % 2), fina=False, pelo=.4)
    revol([(.62, .0), (.6, .018), (.001, .026)], .036, lambda P, u, v: np.array([LILA, CREMA, MALVA, CREMA])[(np.floor(v * 9) % 4).astype(int)], T(pos=(0, .1, 0), esc=(1, .62, 1)), fina=False)
    # repisas con ovillos, plantas y banderines
    for x0, x1, z in ((-.86, -.34, .62), (-.9, -.46, .36)):
        hebras([(np.array([(x0, y, z), ((x0 + x1) / 2, y, z), (x1, y, z)]), .017, CORTEZA2 * k) for y, k in ((.42, 1), (.46, .9), (.5, 1.05), (.54, .95))], seg=10)
        x, i = x0 + .07, 0
        while x < x1 - .04:
            r = RNG.uniform(.045, .062)
            ovillo((x, .47, z + r + .012), r, OVILLOS[(i * 3 + int(z * 10)) % 8])
            x += r * 2.15
            i += 1
        ovillo(((x0 + x1) / 2 - .08, .47, z + .15), .045, OVILLOS[(i * 5 + 2) % 8])
    L = []
    for x in np.linspace(-.34, .3, 9):
        z = .92 - .10 * (1 - ((x + .02) / .32) ** 2)
        lamina(lambda u, v, x=x, z=z: np.stack([x + (u - .5) * .062 * (1 - v), .57 + 0 * u, z - v * .075], 1), 5, 6, [MALVA, CREMA, LILA, SALVIA][int(round((x + .34) / .08)) % 4])
    hebra(curva([(-.38, .57, .95), (-.02, .56, .82), (.34, .57, .95)], 40), .006, CREMA)
    revol([(.05, 0), (.062, .03), (.066, .1), (.06, .11)], .02, c('#d98f7a'), T(pos=(.86, .3, 0), esc=1.5))
    for k in range(11):
        an = RNG.uniform(0, TAU)
        d = np.array([math.cos(an), math.sin(an) * .6, 0])
        lamina(petalo(RNG.uniform(.16, .28), .07, .3, .8), 4, 9, [MUSGO, VERDE, SALVIA][k % 3], T(pos=np.array([.86, .3, .15]) + d * .02, rot=(RNG.uniform(20, 50), 0, math.degrees(an) - 90)))
    # la boca del tronco: corteza de cordones gruesos
    L = []
    for i, x in enumerate(np.arange(-1.62, 1.63, .058)):
        zs = np.linspace(-.12, 1.36, 40)
        P = np.stack([x + .02 * np.sin(zs * 5 + i), -.4 + .06 * np.abs(x) ** 2 * 0 + .02 * np.sin(i * 2.1) + 0 * zs, zs], 1)
        ok = ~boca(P[:, 0], P[:, 2])
        if ok.sum() > 3:
            L.append((P[ok], .041, mezcla(CORTEZA * .85, CORTEZA2, RNG.uniform(0, 1)).reshape(3)))
    hebras(L, seg=12, vuelta=8)
    t = np.linspace(0, np.pi, 160)
    sup = lambda e: np.stack([(AB + e) * np.sign(np.cos(t)) * np.abs(np.cos(t)) ** (2 / 3.2), 0 * t - .44, (AH + e) * np.sin(t) ** (2 / 3.2) - .04], 1)
    for k in range(3):
        f = np.linspace(0, 60, 160) + k * TAU / 3
        hebra(sup(.0) + np.stack([np.cos(f), np.sin(f), np.sin(f + 1)], 1) * .022, .026, CORTEZA2 * (1 + .1 * k), vuelta=8)
    G = sup(.045) + [0, -.03, 0]
    hebra(G + np.stack([np.sin(t * 31), 0 * t, np.cos(t * 31)], 1) * .02, .008, MUSGO)
    for i in range(3, 157, 5):
        semilla(700 + i)
        margarita(G[i] + RNG.normal(0, .016, 3) * [1, 0, 1] - [0, .02, 0], .021, [ROSAS[0], BLANCO, ROSAS[1], LILA][i % 4], (84, 0, RNG.uniform(-30, 30)))


def mesa():
    lamina(lambda u, v: np.stack([(u - .5) * 1.6, .16 - .36 * v, .36 + 0 * u], 1), 60, 14, lambda P, u, v: mezcla(np.broadcast_to(MIEL, P.shape), MIEL2, np.floor(v * 4) % 2), fina=False)
    hebras([(np.array([(-.82, y, z), (0, y, z), (.82, y, z)]), .021, CORTEZA2) for y, z in ((-.205, .352), (-.2, .318))], seg=12)
    for x in (-.74, .74):
        hebras([(np.array([(x + dx, -.14 + dy, -.02), (x + dx * .7, -.14 + dy, .16), (x + dx, -.14 + dy, .34)]), .028, CORTEZA2 * k) for dx, dy, k in ((-.022, 0, 1), (.022, 0, .9), (0, -.025, 1.08))], seg=12, vuelta=9)
    # camino de mesa con ondas
    onda = lambda u, v: v < .93 - .1 * np.abs(np.sin(u * np.pi * 9))
    lamina(lambda u, v: np.stack([(u - .5) * .92, np.where(v < .3, .12 - v * 1.27, -.262 - .006 * np.sin(u * 40)), np.where(v < .3, .402, .402 - (v - .3) * .34)], 1), 54, 26,
           lambda P, u, v: np.where((np.floor(v * 13) % 4 == 3)[:, None], LILA, CREMA), borde=onda)
    for i in range(9):
        margarita(((i - 4) * .102, -.285, .255), .018, [MALVA, LILA][i % 2], (88, 0, 0))


def canasta():
    revol([(.15, 0), (.19, .05), (.205, .13), (.2, .16)], .03, tinte([MIEL, MIEL2], 3, 3, .3))
    a = np.linspace(0, TAU, 60)
    for k in range(3):
        f = a * 9 + k * TAU / 3
        hebra(np.stack([(.205 + .012 * np.cos(f)) * np.cos(a), (.205 + .012 * np.cos(f)) * np.sin(a), .165 + .012 * np.sin(f)], 1), .013, MIEL2)
    for i, (x, y, z, r) in enumerate(((-.1, -.05, .2, .085), (.08, -.08, .2, .09), (.0, .06, .24, .1), (-.02, -.06, .29, .07), (.13, .05, .25, .075), (-.14, .06, .24, .07))):
        ovillo((x, y, z), r, OVILLOS[[0, 2, 1, 5, 3, 7][i]], [(x + r * .6, y - r * .7, z), (.2, -.19, .12), (.24, -.22, .01), (.34, -.2, .012)] if i == 1 else None)


def frasco():
    revol([(.001, 0), (.07, .004), (.078, .03), (.075, .14), (.082, .16)], .0195, lambda P, u, v: mezcla(np.broadcast_to(MALVA, P.shape), CREMA, (np.floor(v * 9) % 3) == 2))
    for i, (x, y, l, k) in enumerate(((-.04, 0, .2, '#d9a94a'), (0, .02, .25, '#c9c3cc'), (.035, -.01, .21, '#b98a5a'), (-.015, -.03, .17, '#b795cc'), (.05, .03, .24, '#d9a94a'))):
        a, b = np.array([x * .6, y, .1]), np.array([x * 1.9, y, .13 + l])
        m = material('oro' + k, .28, 0, metal=0 if i in (2, 3) else 1, fibra=0)
        P = np.vstack([np.linspace(a, b, 14), b + np.array([[-.008, 0, .008], [-.018, 0, .004], [-.018, 0, -.008]])])
        hebra(P, .0068, c(k), cabos=1, rel=0, mat=m)


def a_medias():
    """Un pingüinito empezado: el cuerpo abierto, el relleno a la vista y la hebra colgando."""
    w, AZUL = .0265, c('#78aecd')
    revol([(.001, .0), (.13, .005), (.2, .06), (.225, .17), (.205, .3), (.185, .36)], w, lambda P, u, v: mezcla(np.broadcast_to(AZUL, P.shape), CREMA, (P[:, 1] + .5 * np.abs(P[:, 0]) < 0) & (P[:, 2] > .055)))
    bola((0, 0, .33), .165, c('#f7f3ec'), .95, material('lana'), (1, 1, .7))
    L = []
    for _ in range(620):
        d = RNG.normal(size=3)
        d /= np.linalg.norm(d)
        e = np.cross(d, [0, .3, 1.])
        e /= np.linalg.norm(e)
        a = np.linspace(0, 6.6, 9) + RNG.uniform(0, 6)
        L.append((np.array([0, 0, .33]) + d * [.172, .172, .125] + (np.cos(a)[:, None] * e + np.sin(a)[:, None] * np.cross(d, e)) * .03, .0075, c('#faf6ef')))
    hebras(L, seg=5, cabos=2)
    hebra(curva([(.18, -.02, .36), (.25, -.08, .4), (.31, -.12, .24), (.27, -.16, .05), (.36, -.2, .012), (.44, -.16, .012)], 60), .011, AZUL)
    miembro([(-.17, -.0, .29), (-.26, -.03, .2), (-.3, -.05, .1)], .05, .06, w, AZUL)


def cuaderno():
    G = c('#8d5b78')
    lamina(lambda u, v: np.stack([(u - .5) * .3, -.0 + 0 * u, v * .36], 1), 15, 19, G)
    malla([(-.14, .012, .01), (.155, .012, .01), (.155, .05, .01), (-.14, .05, .01), (-.14, .012, .35), (.155, .012, .35), (.155, .05, .35), (-.14, .05, .35)],
          [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)], c('#f6efdd'), liso=False)
    lamina(lambda u, v: np.stack([(.5 - u) * .3, .062 + 0 * u, v * .36], 1), 15, 19, G)
    a = np.linspace(-2.2, 2.2, 40) + 2.7
    hebra(np.stack([.0 + .06 * np.cos(a), 0 * a - .025, .2 + .06 * np.sin(a)], 1), .02 * np.sin(np.linspace(.1, np.pi - .1, 40)), c('#efd98f'))
    hebra(curva([(.12, -.02, .36), (.125, -.03, .2), (.13, -.03, .0), (.17, -.04, -.03)], 30), .006, ORO)


def lampara():
    hebra(np.array([(0, 0, .3), (0, 0, .55), (0, 0, .95)]), .007, CREMA)
    revol([(.17, .02), (.2, .035), (.19, .1), (.13, .2), (.05, .265), (.001, .285)], .024, lambda P, u, v: mezcla(np.broadcast_to(c('#b8637a'), P.shape), CREMA, (v < .16) | ((np.sin(u * TAU * 5 + np.floor(v * 6) * 2.4) > .7) & (v > .3) & (v < .85) & (np.floor(v * 12) % 2 == 0))))
    bola((0, 0, .04), .058, c('#ffe0a6'), .4, material('foco', .4, 0, luz=2.4, fibra=0))


# ---------- título ----------
LETRAS = {
    'M': ([[(0, 0), (0, .55), (.035, .92), (.13, .95), (.25, .68), (.43, .28), (.61, .68), (.73, .95), (.825, .92), (.86, .55), (.86, 0)]], .86),
    'O': ([[(.4 + .4 * math.sin(a), .5 + .5 * math.cos(a)) for a in np.linspace(0, TAU * 1.0, 17)]], .8),
    'N': ([[(0, 0), (0, .55), (.03, .93), (.12, .95), (.24, .74), (.47, .26), (.59, .05), (.68, .07), (.71, .45), (.71, 1)]], .7),
    'F': ([[(0, 0), (0, .5), (0, .92), (.1, 1), (.3, 1), (.56, .99)], [(.02, .53), (.2, .54), (.45, .53)]], .52),
    'L': ([[(0, 1), (0, .5), (0, .1), (.1, .01), (.3, 0), (.54, .02)]], .52),
    'W': ([[(0, 1), (.08, .55), (.19, .08), (.28, .07), (.37, .42), (.435, .66), (.525, .66), (.59, .42), (.68, .07), (.77, .08), (.88, .55), (.96, 1)]], .96),
    'E': ([[(.54, .99), (.3, 1), (.1, 1), (0, .9), (0, .5), (0, .1), (.1, 0), (.3, 0), (.56, .01)], [(.02, .52), (.2, .53), (.44, .52)]], .54),
    'R': ([[(0, 0), (0, .5), (0, .92), (.1, 1), (.32, 1), (.5, .92), (.53, .75), (.48, .58), (.32, .49), (.05, .48)], [(.26, .47), (.38, .28), (.56, 0)]], .55),
}


def letra(k, orden=False):
    w, r, HUESO = .037, .088, c('#fbf3e2')
    trazos, an = LETRAS[k[0]]
    largos = [np.linalg.norm(np.diff(curva([(x, 0, z) for x, z in t]), axis=0), axis=1).sum() for t in trazos]
    tot, antes = sum(largos), 0
    m = material('orden', fibra=0) if orden else None
    for t, L in zip(trazos, largos):
        P3 = [(x - an / 2, 0, z) for x, z in t]
        o = lambda v, a=antes, L=L: np.repeat((.02 + .96 * (a + L * np.clip(v, 0, 1)) / tot)[:, None], 3, 1)
        cerrada = k[0] == 'O'
        perfil = [(r, 0), (r, L * .5), (r, L)] if cerrada else [(.001, -.03), (r * .8, .0), (r, r * .8), (r, L * .5), (r, L - r * .8), (r * .8, L), (.001, L + .03)]
        if k == 'O-luna' and not orden:
            perfil = [(r * (.62 + .75 * (1 - math.cos(a)) / 2), L * a / TAU) for a in np.linspace(0, TAU, 13)]
        elif k == 'O-luna':
            perfil = [(r * (.62 + .75 * (1 - math.cos(a)) / 2), L * a / TAU) for a in np.linspace(0, TAU, 13)]
        hueso = LILA * 1.1 if k == 'O-luna' else MALVA if k == 'O-flor' else HUESO
        if k == 'O-flor':
            break
        revol(perfil, w, (lambda P, u, v, o=o: o(v)) if orden else hueso, cadena(T(esc=(1, 1, 1 / L)), por_curva(P3, 160)), mat=m)
        for s in (-1, 1):
            Q = curva(P3, 90)
            tg, N, B = marcos(Q)
            f = np.linspace(0, 1, 90)
            rr = np.interp(f * L, [q[1] for q in perfil], [q[0] for q in perfil]) if k == 'O-luna' else r
            hebra(Q + B * s * (np.broadcast_to(rr, 90)[:, None] + .012) + [0, .045, 0], .02, np.repeat(o(f), 10, 0) if orden else CIRUELA, mat=m, vuelta=7)
        antes += L
    if k == 'O-flor':
        t = T(pos=(0, 0, .5), rot=(90, 0, 0))
        g = lambda i: (lambda P, u, v: np.full((len(P), 3), .02 + .8 * i / 8))
        for i in range(8):
            lamina(petalo(.33, .31, .16, 1, 0, .3, .4), 9, 10, g(i) if orden else (lambda P, u, v: mezcla(np.broadcast_to(MALVA * .8, P.shape), c('#b97491'), suave(.0, .6, v))),
                   cadena(T(pos=(0, .15, .02 * (i % 2))), T(rot=(0, 0, -45 * i)), t), mat=m)
        revol([(.185, -.02), (.18, .05), (.1, .1), (.001, .11)], w, (lambda P, u, v: np.repeat((.84 + .14 * v)[:, None], 3, 1)) if orden else ORO, t, mat=m)


PIEZAS_T = {
    'taller': (fondo_taller, 1.3, 2.9 / 1.3, (0, 0, .55), 1240, 5, 48, dict(recorte=False, lampara=[((0, -.15, .82), .12, 26), ((-.6, 0, .9), .1, 7)])),
    'mesa': (mesa, .5, 1.75 / .5, (0, 0, .17), 480, 9, 44, dict(lampara=[((0, -.5, 1.0), .12, 26)])),
    'canasta': (canasta, .46, 1.4, (.04, 0, .16), 340, 9, 48, dict(lampara=[((-.4, -.5, .8), .1, 20)])),
    'frasco': (frasco, .5, .7, (0, 0, .2), 330, 7, 48, dict(lampara=[((-.4, -.5, .8), .1, 20)])),
    'a-medias': (a_medias, .62, 1.4, (.04, 0, .25), 400, 8, 48, dict(lampara=[((.5, -.5, .9), .1, 22)])),
    'cuaderno': (cuaderno, .5, .9, (0, 0, .17), 330, 7, 48, dict(lampara=[((.4, -.5, .8), .1, 20)])),
    # el ovillo que rueda delante y va dejando el hilo por todo el mundo
    'ovillo': ((lambda: ovillo((0, 0, .5), .5, c('#c4365f'))), 1.12, 1, (0, 0, .5), 210, 0, 44, dict(ancla=(0, 0, .5))),
    'lampara': (lampara, 1.06, .5, (0, 0, .45), 620, -4, 48, dict(lampara=[((0, 0, -.02), .05, 2.4)], ancla=(0, 0, .95))),
}
for k in ('M', 'O', 'O-luna', 'O-flor', 'N', 'F', 'L', 'W', 'E', 'R'):
    PIEZAS_T['l-' + k] = ((lambda k=k: letra(k)), 1.42, .95, (0, 0, .5), 520, 0, 44, dict(orden=(lambda k=k: letra(k, True))))

if __name__ == '__main__':
    PIEZAS.clear(), PIEZAS.update(PIEZAS_T)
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
            print('FALLA', n, repr(e), traceback.format_exc()[-500:], flush=True)
