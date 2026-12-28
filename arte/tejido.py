# tejido.py: teje superficies puntada por puntada y calcula cada pieza con la luz separada.
# Cada pieza sale en dos imágenes: el color bajo el cielo y un mapa con tres luces
# (sol alto, sol bajo, luna o lámpara). El sitio las mezcla para cualquier hora del día.
import bpy, json, math, os, sys, time
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, 'salida')
os.makedirs(SALIDA, exist_ok=True)
RNG = np.random.default_rng(7)
TAU = math.tau


def semilla(n):
    global RNG
    RNG = np.random.default_rng(n)


def c(h):
    """Color hexadecimal a lineal."""
    v = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)


def mezcla(a, b, t):
    t = np.clip(np.asarray(t, float), 0, 1)[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- transformaciones: funciones de puntos (N,3) a puntos (N,3) ----------
def giro(rx=0, ry=0, rz=0):
    rx, ry, rz = np.radians([rx, ry, rz])
    X = np.array([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]])
    Y = np.array([[math.cos(ry), 0, math.sin(ry)], [0, 1, 0], [-math.sin(ry), 0, math.cos(ry)]])
    Z = np.array([[math.cos(rz), -math.sin(rz), 0], [math.sin(rz), math.cos(rz), 0], [0, 0, 1]])
    return Z @ Y @ X


def T(pos=(0, 0, 0), rot=(0, 0, 0), esc=1):
    R, e, p = giro(*rot), np.asarray(esc, float), np.asarray(pos, float)
    return lambda q: (q * e) @ R.T + p


def cadena(*fs):
    fs = [f for f in fs if f]

    def g(p):
        for f in fs:
            p = f(p)
        return p
    return g


def curva(pts, n=64):
    """Curva suave (Catmull-Rom) por los puntos, pareja en longitud."""
    p = np.asarray(pts, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        t = np.linspace(0, 1, 24, endpoint=False)[:, None]
        a, b, d, e = q[i - 1], q[i], q[i + 1], q[i + 2]
        out.append(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t ** 2 + (3 * b - a - 3 * d + e) * t ** 3))
    out = np.vstack(out + [p[-1:]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]
    u = np.linspace(0, s[-1], n)
    return np.stack([np.interp(u, s, out[:, k]) for k in range(out.shape[1])], 1)


def marcos(P, arriba=(0, -1, 0.01)):
    """Marcos paralelos a lo largo de una curva."""
    t = np.gradient(P, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
    a = np.asarray(arriba, float)
    n = a - t[0] * (a @ t[0])
    n /= np.linalg.norm(n) + 1e-9
    N = [n]
    for i in range(1, len(P)):
        n = n - t[i] * (n @ t[i])
        n /= np.linalg.norm(n) + 1e-9
        N.append(n)
    N = np.array(N)
    return t, N, np.cross(t, N)


def por_curva(pts, n=80, arriba=(0, -1, 0.01)):
    """Dobla una pieza vertical (z de 0 a 1) para que siga una curva."""
    P = curva(pts, n)
    t, N, B = marcos(P, arriba)
    s = np.linspace(0, 1, n)

    def f(q):
        z = np.clip(q[:, 2], 0, 1)
        g = lambda M: np.stack([np.interp(z, s, M[:, k]) for k in range(3)], 1)
        return g(P) + g(N) * q[:, :1] + g(B) * q[:, 1:2] + g(t) * (q[:, 2:3] - z[:, None])
    return f


# ---------- mallas ----------
MATS = {}


def material(nombre='lana', rug=.92, brillo=.35, luz=None, metal=0, fibra=1.0):
    clave = (nombre, rug, brillo, str(luz), metal, fibra)
    if clave in MATS:
        return MATS[clave]
    m = bpy.data.materials.new(nombre)
    if not m.node_tree:
        m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    a = nt.nodes.new('ShaderNodeAttribute')
    a.attribute_name = 'col'
    src = a.outputs['Color']
    if fibra:
        geo = nt.nodes.new('ShaderNodeTexCoord')
        ns = nt.nodes.new('ShaderNodeTexNoise')
        ns.inputs['Scale'].default_value = 90 * fibra
        ns.inputs['Detail'].default_value = 2
        nt.links.new(geo.outputs['Object'], ns.inputs['Vector'])
        mr = nt.nodes.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = .3, .7
        mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = .72, 1.22
        nt.links.new(ns.outputs[0], mr.inputs['Value'])
        mul = nt.nodes.new('ShaderNodeVectorMath')
        mul.operation = 'SCALE'
        nt.links.new(src, mul.inputs[0])
        nt.links.new(mr.outputs[0], mul.inputs['Scale'])
        src = mul.outputs[0]
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = .35
        bp.inputs['Distance'].default_value = .01
        nt.links.new(ns.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], b.inputs['Normal'])
    nt.links.new(src, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rug
    b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = brillo
    b.inputs['Sheen Roughness'].default_value = .5
    if nombre.startswith('lana'):
        b.inputs['Specular IOR Level'].default_value = .15
    if luz:
        nt.links.new(src, b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = luz
    MATS[clave] = m
    return m


def malla(V, F, col, mat=None, nombre='pieza', liso=True):
    me = bpy.data.meshes.new(nombre)
    V = np.asarray(V, np.float32)
    F = np.asarray(F, np.int32)
    k = F.shape[1]
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.ravel())
    me.loops.add(F.size)
    me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32))
    if liso:
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    me.update(calc_edges=True)
    col = np.broadcast_to(np.asarray(col, float), (len(V), 3))
    at = me.attributes.new('col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[col, np.ones(len(V))].astype(np.float32).ravel())
    me.materials.append(mat or material())
    o = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def _tubo(P, R, seg=10, cabos=3, vuelta=5.0, rel=.17, arriba=(0, -1, .01), tapa=True):
    """Vértices y caras de una hebra torcida."""
    n = len(P)
    t, N, B = marcos(P, arriba)
    R = np.broadcast_to(R, (n,))
    th = np.linspace(0, TAU, seg, endpoint=False)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    fase = vuelta * L / (R.max() * 6 + 1e-9)
    r = R[:, None] * (1 - rel + rel * 2 * np.abs(np.cos(cabos * th[None] / 2 + fase[:, None])) ** .8)
    V = P[:, None] + (np.cos(th)[None, :, None] * N[:, None] + np.sin(th)[None, :, None] * B[:, None]) * r[..., None]
    i, j = np.meshgrid(np.arange(n - 1), np.arange(seg), indexing='ij')
    k = (j + 1) % seg
    F = np.stack([i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j], -1).reshape(-1, 4)
    return V.reshape(-1, 3), F


def hebra(P, r, col, cabos=3, vuelta=5.0, seg=10, rel=.17, mat=None, arriba=(0, -1, .01)):
    V, F = _tubo(np.asarray(P, float), r, seg, cabos, vuelta, rel, arriba)
    return malla(V, F, col, mat, 'hebra')


def hebras(lista, mat=None, seg=8, cabos=3, vuelta=5.0, rel=.17):
    """Muchas hebras en una sola malla: [(puntos, radio, color)]."""
    Vs, Fs, Cs, b = [], [], [], 0
    for P, r, col in lista:
        V, F = _tubo(np.asarray(P, float), r, seg, cabos, vuelta, rel)
        Vs.append(V), Fs.append(F + b), Cs.append(np.broadcast_to(col, (len(V), 3)))
        b += len(V)
    return malla(np.vstack(Vs), np.vstack(Fs), np.vstack(Cs), mat, 'hebras')


# ---------- la puntada ----------
def _puntada(seg=8, largo=9, R=.27):
    s = np.linspace(0, 1, largo)
    Vs, Fs, b = [], [], 0
    for lado in (-1, 1):
        P = np.stack([lado * (.05 + .42 * s ** .75), -.66 + 1.3 * s, .34 * np.sin(np.pi * s) ** .8 - .12], 1)
        r = R * (.5 + .5 * np.sin(np.pi * np.clip(s * .92 + .04, 0, 1)) ** .7)
        V, F = _tubo(P, r, seg, 2, 3.2 * lado, .13, (0, 0, 1))
        Vs.append(V), Fs.append(F + b)
        b += len(V)
    return np.vstack(Vs), np.vstack(Fs)


FINA, GRUESA = _puntada(10, 11), _puntada(6, 7)
PELOS = []


def _coser(O, X, Y, Z, col, fina=True, pelo=1.0, mat=None):
    """Pone una puntada en cada punto O con sus ejes X (fila), Y (arriba), Z (afuera)."""
    pv, pf = FINA if fina else GRUESA
    n, m = len(O), len(pv)
    j = 1 + RNG.normal(0, .05, (n, 1))
    d = RNG.normal(0, .03, (n, 3))
    O = O + X * d[:, :1] + Y * d[:, 1:2] + Z * d[:, 2:]
    V = (O[:, None] + pv[None, :, :1] * (X * j)[:, None] + pv[None, :, 1:2] * Y[:, None]
         + pv[None, :, 2:] * (Z * j)[:, None]).reshape(-1, 3)
    F = (pf[None] + (np.arange(n) * m)[:, None, None]).reshape(-1, 4)
    col = np.broadcast_to(col, (n, 3)) * (1 + RNG.normal(0, .055, (n, 1)))
    C = np.repeat(np.clip(col, 0, 1), m, 0)
    o = malla(V, F, C, mat, 'tejido')
    if pelo:
        PELOS.append((O, X, Y, Z, col, pelo))
    return o


def _marco(f, u, v, eu, ev):
    X = f(u + eu, v) - f(u - eu, v)
    Y = f(u, v + ev) - f(u, v - ev)
    Z = np.cross(X, Y)
    Z /= np.linalg.norm(Z, axis=1)[:, None] + 1e-12
    return X, Y, Z


def _fondo(f, nu, nv, col, hundir, cerrado, mat=None, borde=None):
    u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(.002, .998, nv + 1))
    u, v = u.ravel(), v.ravel()
    p = f(u, v)
    _, _, Z = _marco(f, u, v, .003, .002)
    p = p - Z * hundir
    i, j = np.meshgrid(np.arange(nv), np.arange(nu), indexing='ij')
    a = i * (nu + 1) + j
    F = np.stack([a, a + 1, a + nu + 2, a + nu + 1], -1).reshape(-1, 4)
    if borde is not None:
        F = F[borde(u, v)[F].all(1)]
    k = col(p, u, v) if callable(col) else col
    malla(p, F, np.asarray(k) * .62, mat, 'fondo')


def revol(perfil, w, col, deform=None, h=None, fina=True, pelo=1.0, abierto=False, mat=None, signo=1):
    """Teje en redondo, como un amigurumi: perfil = [(radio, z)] de abajo hacia arriba."""
    h = h or w * .92
    P = curva(perfil, 200)
    P[:, 0] = np.maximum(P[:, 0], 1e-4)
    L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum()
    s = np.linspace(0, 1, 200)
    d = deform or (lambda q: q)

    def f(u, v):
        v = np.clip(v, 0, 1)
        r, z = np.interp(v, s, P[:, 0]), np.interp(v, s, P[:, 1])
        return d(np.stack([r * np.cos(u * TAU), r * np.sin(u * TAU), z], 1))
    filas = max(2, round(L / h))
    U, V, N = [], [], []
    for i in range(filas):
        v = (i + .5) / filas
        r = np.interp(v, s, P[:, 0])
        n = max(5, round(TAU * r / w))
        U.append(((np.arange(n) + .5 * (i % 2) + i * .13) / n) % 1), V.append(np.full(n, v)), N.append(np.full(n, n))
    U, V, N = np.hstack(U), np.hstack(V), np.hstack(N)
    O = f(U, V)
    X, Y, Z = _marco(f, U, V, .004, .25 / filas)
    X = X / .008 / N[:, None]
    Y = Y * 2
    Z = Z * signo
    k = col(O, U, V) if callable(col) else np.asarray(col)
    _fondo(f, 48, max(12, min(filas * 2, 80)), col, w * .16 * signo, True, mat)
    return _coser(O, X, Y, Z * w, k, fina, pelo, mat)


def lamina(f, nu, nv, col, fina=True, pelo=1.0, mat=None, fondo=True, borde=None, doble=False):
    """Teje un paño: f(u,v) con u a lo largo de la fila."""
    i, j = np.meshgrid(np.arange(nv), np.arange(nu), indexing='ij')
    u, v = ((j + .5 + .0 * (i % 2)) / nu).ravel(), ((i + .5) / nv).ravel()
    O = f(u, v)
    X, Y, Z = _marco(f, u, v, .3 / nu, .3 / nv)
    X, Y = X / .6, Y / .6
    w = np.linalg.norm(X, axis=1)
    k = col(O, u, v) if callable(col) else np.broadcast_to(col, (len(O), 3))
    ok = w > 1e-4
    if borde is not None:
        ok &= borde(u, v)
    if fondo:
        _fondo(f, min(nu, 120), min(nv, 120), col, np.median(w) * .1, False, mat, borde)
    if doble:
        lamina(lambda a, b: f(1 - a, b), nu, nv, (lambda P, a, b: col(P, 1 - a, b)) if callable(col) else col, fina, pelo, mat, False, borde and (lambda a, b: borde(1 - a, b)))
    return _coser(O[ok], X[ok], Y[ok], Z[ok] * w[ok][:, None], k[ok], fina, pelo, mat)


def esfera(r=1, sz=1, n=9, corte=(0, 1)):
    a = np.linspace(-90 + 180 * corte[0], -90 + 180 * corte[1], n)
    return [(r * math.cos(math.radians(k)), r * sz * math.sin(math.radians(k))) for k in a]


def bola(pos, r, col, rug=.12, mat=None, esc=(1, 1, 1), metal=0):
    """Esfera lisa: ojos de seguridad, cuentas de madera, dorados."""
    u, v = np.meshgrid(np.linspace(0, TAU, 33), np.linspace(0, np.pi, 17))
    V = np.stack([np.sin(v) * np.cos(u), np.sin(v) * np.sin(u), np.cos(v)], -1).reshape(-1, 3) * r * np.asarray(esc) + pos
    i, j = np.meshgrid(np.arange(16), np.arange(32), indexing='ij')
    a = i * 33 + j
    F = np.stack([a, a + 33, a + 34, a + 1], -1).reshape(-1, 4)
    return malla(V, F, col, mat or material('liso', rug, 0, metal=metal, fibra=0), 'bola')


def ojo(pos, r, dir=(0, -1, 0)):
    pos, d = np.asarray(pos, float), np.asarray(dir, float)
    d /= np.linalg.norm(d)
    bola(pos, r, c('#0b0809'), .1)
    q = d * .86 + np.array([-.34, 0, .42])
    bola(pos + q / np.linalg.norm(q) * r * .9, r * .2, (1, 1, 1), .4, material('chispa', .4, 0, luz=1.1, fibra=0))


def pelusa(densidad=15, largo=.4, grosor=.011):
    """Fibras sueltas sobre todo lo tejido: lo que hace que la lana parezca lana."""
    if not PELOS:
        return
    Os, Cs, Rs = [], [], []
    for O, X, Y, Z, col, k in PELOS:
        n = int(len(O) * densidad * k)
        i = RNG.integers(0, len(O), n)
        a, b = RNG.uniform(-.5, .5, (2, n, 1))
        w = np.linalg.norm(Z[i], axis=1)[:, None]
        p0 = O[i] + X[i] * a + Y[i] * b + Z[i] * .16
        d1 = Z[i] / w * RNG.uniform(.25, 1, (n, 1)) + RNG.normal(0, .55, (n, 3))
        d2 = d1 + RNG.normal(0, .95, (n, 3))
        l = w * largo * RNG.uniform(.3, 1.2, (n, 1))
        Os.append(np.stack([p0, p0 + d1 * l * .5, p0 + (d1 + d2) * l * .5], 1))
        Cs.append(np.broadcast_to(col, (len(O), 3))[i]), Rs.append(np.repeat(w * grosor, 3, 1) * [1, .8, .25])
    P, C, R = np.vstack(Os), np.vstack(Cs), np.vstack(Rs)
    hc = bpy.data.hair_curves.new('pelusa')
    hc.add_curves([3] * len(P))
    hc.points.foreach_set('position', P.astype(np.float32).ravel())
    hc.points.foreach_set('radius', R.astype(np.float32).ravel())
    at = hc.attributes.new('col', 'FLOAT_COLOR', 'CURVE')
    at.data.foreach_set('color', np.c_[np.clip(C * 1.25, 0, 1), np.ones(len(C))].astype(np.float32).ravel())
    hc.materials.append(material('fibra', 1, 0, fibra=0))
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('pelusa', hc))
    PELOS.clear()


def repetir(obj, mats):
    """Copias enlazadas de una malla: mats = matrices 4x4."""
    from mathutils import Matrix
    col = bpy.context.scene.collection
    for M in mats:
        o = bpy.data.objects.new('copia', obj.data)
        o.matrix_world = Matrix(M.tolist())
        col.objects.link(o)


def matriz(pos, rot=(0, 0, 0), esc=1):
    M = np.eye(4)
    M[:3, :3] = giro(*rot) * esc
    M[:3, 3] = pos
    return M


# ---------- escena, luz y cálculo ----------
def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(), PELOS.clear()
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    cy = s.cycles
    cy.device, cy.use_adaptive_sampling, cy.adaptive_threshold = 'CPU', True, .045
    cy.use_denoising, cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = True, 4, 2, 2
    cy.caustics_reflective = cy.caustics_refractive = False
    s.render.film_transparent = True
    s.render.threads_mode, s.render.threads = 'FIXED', int(os.environ.get('HILOS', 5))
    s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Raw'
    s.render.image_settings.file_format = 'OPEN_EXR'
    s.render.image_settings.color_depth = '16'
    s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('cielo')
    s.world = w
    if not w.node_tree:
        w.use_nodes = True
    nt = w.node_tree
    bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    tc, sep, rmp = (nt.nodes.new(x) for x in ('ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeMapRange'))
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], rmp.inputs['Value'])
    rmp.inputs['From Min'].default_value, rmp.inputs['From Max'].default_value = -.4, .9
    rmp.inputs['To Min'].default_value, rmp.inputs['To Max'].default_value = .25, 1.15
    nt.links.new(rmp.outputs[0], bg.inputs['Color'])
    s['bg'] = 1


LUCES = {'alto': ((48, 0, -38), 3.4, 4), 'bajo': ((80, 0, -72), 3.4, 2.5), 'luna': ((-52, 0, 150), 3.2, 6)}


def _luces(cual, lampara=None):
    s = bpy.context.scene
    for o in [o for o in s.collection.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    bg = next(n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Strength'].default_value = 1 if cual == 'cielo' else 0
    if cual in ('cielo', 'nada'):
        return
    if cual == 'luna' and lampara:
        for pos, r, e in lampara:
            l = bpy.data.lights.new('lampara', 'POINT')
            l.energy, l.shadow_soft_size = e, r
            o = bpy.data.objects.new('lampara', l)
            o.location = pos
            s.collection.objects.link(o)
        return
    rot, e, ang = LUCES[cual]
    l = bpy.data.lights.new(cual, 'SUN')
    l.energy, l.angle = e, math.radians(ang)
    o = bpy.data.objects.new(cual, l)
    # rot = (altura desde el cenit, _, acimut): la luz viene de la izquierda y del frente
    o.rotation_euler = [math.radians(k) for k in rot]
    s.collection.objects.link(o)


def camara(centro=(0, 0, .5), alto=1.2, aspecto=1, inclina=9, giro_z=0):
    s = bpy.context.scene
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = alto * max(aspecto, 1) if aspecto >= 1 else alto
    cam.clip_end = 500
    o = bpy.data.objects.new('cam', cam)
    a, g = math.radians(inclina), math.radians(giro_z)
    d = np.array([math.sin(g) * math.cos(a), -math.cos(g) * math.cos(a), math.sin(a)])
    o.location = np.asarray(centro) + d * 60
    o.rotation_euler = (math.pi / 2 - a, 0, g)
    s.collection.objects.link(o)
    s.camera = o
    return o


def _leer(ruta):
    im = bpy.data.images.load(ruta, check_existing=False)
    im.colorspace_settings.name = 'Non-Color'
    w, h = im.size
    a = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return a.reshape(h, w, 4)[::-1]


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)


def calcular(nombre, px, aspecto=1, muestras=48, lampara=None, recorte=True, ancla=(0, 0, 0), exp=.86, extra=None, prueba=False, pivote=None, orden=None):
    """Calcula las cuatro luces y guarda color + mapa de luz + medidas. px = alto en pixeles."""
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    t0 = time.time()
    s = bpy.context.scene
    W, H = int(round(px * aspecto)), int(px)
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W, H, 100
    s.cycles.samples = muestras
    pas = {}
    for k in ('cielo', 'alto', 'bajo', 'luna'):
        _luces(k, lampara)
        r = os.path.join(SALIDA, f'_{nombre}_{os.getpid()}_{k}.exr')
        s.render.filepath = r
        bpy.ops.render.render(write_still=True)
        pas[k] = _leer(r)
        os.remove(r)
    A = np.clip(pas['cielo'][..., 3], 0, 1)
    a = np.maximum(A, 1e-3)[..., None]
    col = pas['cielo'][..., :3] / a
    lum = lambda x: x @ np.array([.2126, .7152, .0722])
    base = lum(col) + .004
    mapa = [np.sqrt(np.clip(lum(pas[k][..., :3] / a) / base / 8, 0, 1)) for k in ('alto', 'bajo', 'luna')]
    if orden:
        for o in [o for o in s.collection.objects if o.type not in ('CAMERA',)]:
            bpy.data.objects.remove(o)
        orden(), PELOS.clear()
        for m in bpy.data.materials:
            b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            for l in [l for l in m.node_tree.links if l.to_node == b]:
                m.node_tree.links.remove(l)
            b.inputs['Base Color'].default_value = (0, 0, 0, 1)
            b.inputs['Sheen Weight'].default_value = b.inputs['Specular IOR Level'].default_value = 0
            at = next(n for n in m.node_tree.nodes if n.type == 'ATTRIBUTE')
            m.node_tree.links.new(at.outputs['Color'], b.inputs['Emission Color'])
            b.inputs['Emission Strength'].default_value = 1
        _luces('nada')
        s.cycles.samples, s.cycles.use_denoising = 8, False
        r = os.path.join(SALIDA, f'_{nombre}_{os.getpid()}_o.exr')
        s.render.filepath = r
        bpy.ops.render.render(write_still=True)
        o_ = _leer(r)
        os.remove(r)
        mapa.append(np.clip(o_[..., 0] / np.maximum(o_[..., 3], 1e-3), 0, 1))
    v = world_to_camera_view(s, s.camera, Vector(ancla))
    ax, ay = v.x * W, (1 - v.y) * H
    y0, y1, x0, x1 = 0, H, 0, W
    if recorte:
        ys, xs = np.where(A > .02)
        y0, y1, x0, x1 = max(ys.min() - 3, 0), min(ys.max() + 4, H), max(xs.min() - 3, 0), min(xs.max() + 4, W)
    q = lambda x: (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)
    rgba = np.dstack([q(srgb(col * exp)), q(A)])[y0:y1, x0:x1]
    # bajo lo transparente se deja el promedio del borde, para que el filtrado no oscurezca la orilla
    m = rgba[..., 3] < 6
    if m.any() and (~m).any():
        rgba[m, :3] = rgba[(rgba[..., 3] > 6) & (rgba[..., 3] < 250), :3].mean(0) if ((rgba[..., 3] > 6) & (rgba[..., 3] < 250)).any() else 128
    Image.fromarray(rgba, 'RGBA').save(os.path.join(SALIDA, f'{nombre}.png'))
    luz = np.vstack([q(k[y0:y1, x0:x1] * np.where(m, 0, 1) + np.where(m, .35, 0)) for k in mapa])
    Image.fromarray(luz, 'L').save(os.path.join(SALIDA, f'{nombre}.luz.png'))
    w, h = x1 - x0, y1 - y0
    w, h = int(w), int(h)
    meta = {'w': w, 'h': h, 'ax': round(float(ax - x0) / w, 4), 'ay': round(float(ay - y0) / h, 4), 'u': round(px / float(s.camera.data.ortho_scale / max(aspecto, 1)), 2), **(extra or {})}
    if pivote is not None:
        p = world_to_camera_view(s, s.camera, Vector(pivote))
        meta |= {'px': round((p.x * W - float(x0)) / w, 4), 'py': round(((1 - p.y) * H - float(y0)) / h, 4)}
    json.dump(meta, open(os.path.join(SALIDA, f'{nombre}.json'), 'w'))
    if prueba:
        hora(nombre)
    print(f'{nombre}: {w}x{h} en {time.time() - t0:.0f}s', flush=True)
    return meta


def hora(nombre):
    """Hoja de prueba: la pieza de día, al atardecer y de noche, como la mezcla el sitio."""
    im = np.asarray(Image.open(os.path.join(SALIDA, f'{nombre}.png')).convert('RGBA')) / 255.
    lz = np.asarray(Image.open(os.path.join(SALIDA, f'{nombre}.luz.png'))) / 255.
    h = im.shape[0]
    lin = np.where(im[..., :3] <= .04045, im[..., :3] / 12.92, ((im[..., :3] + .055) / 1.055) ** 2.4)
    L = [(lz[i * h:(i + 1) * h] ** 2 * 8)[..., None] for i in range(3)]
    horas = [((.62, .70, .80), (.62, .56, .46), (0, 0, 0), (0, 0, 0), (.80, .87, .90)),
             ((.42, .34, .46), (0, 0, 0), (1.0, .52, .28), (0, 0, 0), (.95, .72, .66)),
             ((.12, .13, .27), (0, 0, 0), (0, 0, 0), (.20, .24, .42), (.10, .11, .24))]
    out = []
    for cielo, alto, bajo, luna, fondo in horas:
        x = lin * (np.array(cielo) + L[0] * alto + L[1] * bajo + L[2] * luna)
        x = x * (1 + x / 4) / (1 + x) * 1.25
        out.append(srgb(x * im[..., 3:] + np.array(fondo) * (1 - im[..., 3:])))
    Image.fromarray((np.hstack(out) * 255).astype(np.uint8)).save(os.path.join(SALIDA, f'{nombre}.prueba.jpg'), quality=88)
