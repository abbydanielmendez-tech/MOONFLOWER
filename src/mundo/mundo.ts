/** Une todo: cámara que sigue al desplazamiento, hora del día, vida de cada pieza y lo que se puede tocar. */
import { Motor, ATLAS, type RGB } from './motor';
import { luzDe, nocheDe, nombreDe } from './luz';
import { PIEZAS_MUNDO, TITULO, PARADAS, PARADAS_ANGOSTAS, PASOS, HILO, SUBIDA_ANGOSTA, ARRANQUE_ANGOSTO, ZONA, RIOS, MATICES, recorrido, type Pieza } from './escena';
import { MUNDOS, PIEZAS_MUNDOS, LUGARES, alPaisaje, matizMundo } from '../datos/mundos';
import { suelo, sueloCam, bordePrado, bordeOtraOrilla, LAGO } from './terreno';

const HABITADAS = [ZONA.agua, ZONA.bosquecito, ZONA.brasa, ZONA.chispa, ZONA.lila];

export interface Ganchos { listo(): void; avance(p: number): void; cuadro(s: number, hora: number, noche: number): void }
interface Viva extends Pieza { i: number; ang: number; vel: number; sobre: number; fase: number; X: number; Y: number; E: number; P: number; /** altura del suelo donde está plantada */ G: number; /** hasta dónde llega hacia los lados */ W: number; lider?: Viva }
interface Foco { x: number; y: number; r: number; k: number; col: RGB }
interface Suelto { x: number; y: number; z: number; f: number; r: number; hoja: boolean }

const TOTAL = PARADAS[PARADAS.length - 1].s;
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TINTES = [...MATICES.map((q) => ({ ...q, a: 0.85, b: 2.0 })), ...MUNDOS.map((w) => { const q = matizMundo(w); return { ...q, a: 0.45 * q.r, b: 1.35 * q.r }; })];
/** Color del suelo, ya mezclado, cada décima del camino. */
const T0 = -8, TN = 780, TABLA = new Float32Array(TN * 3).fill(1);
for (let i = 0; i < TN; i++) {
  const x = T0 + i / 10, peso = TINTES.map((q) => 1 - suave(q.a, q.b, Math.abs(q.x - x))), junto = Math.max(1, peso.reduce((a, b) => a + b, 0));
  for (let e = 0; e < 3; e++) TABLA[i * 3 + e] = 1 + TINTES.reduce((a, q, k) => a + (peso[k] / junto) * (q.suelo[e] - 1), 0) * 0.8;
}
const tinteSuelo = (x: number, a: Float32Array, k: number) => { const q = Math.min(TN - 2, Math.max(0, (x - T0) * 10)), i = Math.floor(q), u = q - i; for (let e = 0; e < 3; e++) a[k + e] = TABLA[i * 3 + e] * (1 - u) + TABLA[i * 3 + 3 + e] * u; };
/** La luna y la historia flotan sobre el último llano. */
const G_LUNA = suelo(ZONA.luna);
const vuelta = (d: number) => ((d + 0.5) % 1 + 1) % 1 - 0.5;

export function abrirMundo(lienzo: HTMLCanvasElement, toques: Map<number, HTMLElement>, pasos: HTMLElement[], g: Ganchos) {
  const chico = Math.min(innerWidth, innerHeight) < 600;
  const m = new Motor(lienzo, chico);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const piezas: Viva[] = [...PIEZAS_MUNDO, ...PIEZAS_MUNDOS].map((p, i) => ({ ...p, i, ang: 0, vel: 0, sobre: 0, fase: (i * 2.399) % 6.283, X: 0, Y: 0, E: 0, P: 1, G: 0, W: 0 }));
  for (const p of piezas) if (p.guia) p.lider = piezas.find((q) => q.clave === p.guia);
  const piso = (p: Viva, x: number) => p.g ?? suelo(x);
  const orden = [...piezas].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  const letras = TITULO.map(() => ({ ang: 0, vel: 0 }));
  let ruta = recorrido(PARADAS), angosto = false;
  let calidad = Math.min(devicePixelRatio || 1, chico ? 1.6 : 1.5);
  let s = scrollY / unidad(), t = 0, antes = 0, listo = false, tListo = 0, pausa = false, sucio = 2, encima = -1;
  let porMedir = false, hilo = 0, fija = 0.25, mezclaFija = 0, pide: number | null = null;
  const raton = { x: 0, y: 0.5, vx: 0, dentro: 0, cx: 0, cy: 0, ux: 9, uy: 9 };
  const trazo: { x: number; y: number; l: number }[] = [];

  function unidad() { const r = document.getElementById('recorrido')!; return Math.max(1, (r.offsetHeight - innerHeight) / TOTAL); }
  let U = unidad();

  function medir() {
    m.medir(calidad); U = unidad();
    const a = m.asp < 0.82;
    if (a !== angosto || !trazo.length) { angosto = a; ruta = recorrido(a ? PARADAS_ANGOSTAS : PARADAS); }
    for (const p of piezas) { const o = angosto ? p.m : undefined; p.X = o?.x ?? p.x; p.Y = o?.y ?? p.y; p.E = o?.no ? 0 : o?.e ?? p.e; p.P = o?.p ?? p.p ?? 1; }
    estrecho = 1 - Math.min(1, Math.max(0, (m.asp - 0.46) / 1.14));
    // con el texto debajo del muñeco (la misma medida que en visita.css) la cámara lo sube justo por encima de las letras
    apilado = matchMedia('(max-aspect-ratio: 11/10) and (min-height: 640px), (max-aspect-ratio: 82/100)').matches;
    if (apilado) { estrecho = Math.max(estrecho, 0.75); const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), titulo = Math.min(3.6, Math.max(2.1, (0.092 * innerWidth) / rem)); sube = Math.min(0.36, Math.max(0.18, (rem * (19.2 + 1.1 * titulo)) / innerHeight - 0.14)); } else sube = 0.27 * estrecho;
    // en el teléfono cada rincón se encoge un poco alrededor de su muñeco, para que quepa entero al pasar
    if (angosto) for (const p of piezas) if (p.mundo !== undefined && !p.m) { const L = LUGARES[MUNDOS[p.mundo].id], q = 0.84, x0 = 0.2 * L.k, y0 = L.y ?? 0.12; p.X = x0 + (p.x - x0) * q; p.Y = y0 + (p.y - y0) * q; p.E = p.e * q; }
    // en ventanas poco anchas los habitantes, sus capullos y sus tarjetas se acercan al centro de su zona
    const junta = angosto ? 0 : 1 - Math.min(1, m.asp / 1.74);
    if (junta) for (const p of piezas) if (/^[hqn]:/.test(p.id ?? '')) {
      const w = p.c + p.X, z = HABITADAS.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
      p.X -= (w - z) * junta;
    }
    for (const p of piezas) { const a = ATLAS[p.t]; p.G = piso(p, p.c + p.X); p.W = p.agua ? p.agua[0] : a ? a.t * a.a * p.E * 0.62 + 0.12 : 0.4; }
    armarHilo(); armarRio(); sucio = 3; visto = 1e9;
  }

  // ---- la visita a un personaje: la cámara se arrima a su rincón sin salir del paisaje ----
  let estrecho = 0, apilado = false, sube = 0, acerca = 0, quiereCerca = false;
  const aLoAncho = (x: number) => (x - 0.2 * estrecho) * (1 - 0.4 * estrecho);
  interface Vista { x: number; y: number; z: number; h: number }
  let visita: { i: number; desde: Vista | null; t: number } | null = null, vista: Vista | null = null;
  /** mez: 0 en el camino, 1 frente al personaje. Es un resorte sin rebote: se puede ir y volver a media marcha. */
  let mez = 0, velMez = 0;
  const VUELO = 1.9, pasoVuelo = (u: number) => { const q = Math.min(1, Math.max(0, u)); return q < 0.5 ? 8 * q ** 4 : 1 - (-2 * q + 2) ** 4 / 2; };
  /** Dónde se para la cámara para ver bien al personaje i: lo pone en el mismo lugar de la pantalla en que se compuso. */
  function frente(i: number): Vista {
    const w = MUNDOS[i], L = LUGARES[w.id], yo = piezas.filter((p) => p.mundo === i && p.t.startsWith('m-') && !p.eco);
    let x0 = 1e9, x1 = -1e9, alto = 0; for (const p of yo) { const a = ATLAS[p.t], an = (a.t * a.a * p.E) / 2; x0 = Math.min(x0, p.X - an); x1 = Math.max(x1, p.X + an); alto = Math.max(alto, p.Y - yo[0].Y + a.t * p.E); }
    const centro = angosto || apilado, z = Math.min((0.96 * (1 - 0.22 * estrecho)) / L.k, (m.asp * (centro ? 0.9 : 0.5)) / (x1 - x0), (centro ? 0.92 - sube - 0.12 : 0.7) / alto), sx = centro ? 0 : aLoAncho(w.yo.length > 1 ? 0.3 : 0.24), sy = w.yo[0].y + sube;
    const q = yo[0], base = q.G + q.Y;
    return { x: L.c + (x0 + x1) / 2 - sx / z, y: base - 0.42 - (sy - 0.42) / z, z, h: ruta.en(ruta.hacia(L.c + q.X, L.g !== undefined)).h };
  }
  function mirar(dt: number, calma: boolean): Vista {
    const v = ruta.en(s), aqui: Vista = { x: v.x, y: sueloCam(v.x) + v.y, z: v.z, h: v.h }, meta = visita ? 1 : 0;
    if (calma) { mez = meta; velMez = 0; } else { const w = visita ? 4.6 : 5.4, f = -2 * w * velMez - w * w * (mez - meta); velMez += f * dt; mez += velMez * dt; if (Math.abs(mez - meta) < 4e-4 && Math.abs(velMez) < 2e-3) { mez = meta; velMez = 0; } }
    acerca += ((quiereCerca ? 1 : 0) - acerca) * (calma ? 1 : 1 - Math.exp(-dt * 3.4));
    if (visita) {
      const b = frente(visita.i), a = visita.desde ?? b, u = visita.desde && !calma ? pasoVuelo((t - visita.t) / VUELO) : 1, lejos = Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / 5);
      // entre vecinos la cámara se aleja un poco a medio vuelo, para que se vea el camino que los une
      vista = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z * (b.z / a.z) ** u * (1 - 0.34 * Math.sin(Math.PI * u) * (0.4 + 0.6 * lejos)), h: a.h + vuelta(b.h - a.h) * u };
    }
    if (!vista || !mez) { if (!visita) vista = null; return aqui; }
    const ancho = 1 - estrecho, zz = vista.z * (1 + 0.07 * acerca), q = { x: vista.x - (0.2 * acerca * ancho) / zz, y: vista.y - ((apilado ? 0.48 - sube : 0.21 * estrecho) * acerca) / zz };
    return { x: aqui.x + (q.x - aqui.x) * mez, y: aqui.y + (q.y - aqui.y) * mez, z: aqui.z * (zz / aqui.z) ** mez, h: aqui.h + vuelta(vista.h - aqui.h) * mez };
  }

  // ---- hilo: curva suave por los puntos, con vueltas ----
  const angosta = () => Math.min(1, m.asp / 1.3), pasoX = (k: number) => (angosto ? SUBIDA_ANGOSTA[k + 1][0] : PASOS[k][0] * angosta());
  function armarHilo() {
    const k = angosta(), P: [number, number][] = [];
    const puntos: typeof HILO = angosto ? [...ARRANQUE_ANGOSTO, ...HILO.filter((q) => q[0] > 0.2 && q[0] < ZONA.luna - 0.3), ...SUBIDA_ANGOSTA.map(([x, y]) => [ZONA.luna + x, y] as const)] : HILO;
    for (const q of puntos) {
      const x = !angosto && q[1] > 1.2 && q[1] < 2.5 && q[0] > ZONA.luna - 0.4 ? ZONA.luna + (q[0] - ZONA.luna) * k : q[0], y = q[1];
      if (q[2]) for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 - (i / 8) * Math.PI * 2; P.push([x - Math.cos(a) * q[2] + (i / 8 - 0.5) * 0.06, y + Math.sin(a) * q[2]]); }
      else P.push([x, y]);
    }
    const pts: [number, number][] = [];
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], n = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.022));
      for (let j = 0; j < n; j++) { const u = j / n, f = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u); pts.push([f(0), f(1)]); }
    }
    // el hilo va tendido sobre el terreno: sube y baja con él
    for (const p of pts) p[1] += p[0] > ZONA.luna - 1 ? G_LUNA : suelo(p[0]);
    trazo.length = 0; let l = 0;
    const D = new Float32Array(pts.length * 14);
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (i) l += Math.hypot(p[0] - a[0], p[1] - a[1]);
      trazo.push({ x: p[0], y: p[1], l });
      for (const [k2, lado] of [[0, -1], [1, 1]] as const) D.set([p[0], p[1], -(b[1] - a[1]) / h, (b[0] - a[0]) / h, lado, l, 1], (i * 2 + k2) * 7);
    });
    m.ponerHilo(D, l);
  }
  function largoHilo() {
    const c = m.cam, off = c.y - sueloCam(c.x), alla = c.x + m.asp * 0.34; let l = 0;
    if (c.x < ZONA.luna - 0.6 || off < 0.2) { let a = 0, b = trazo.length - 1; if (trazo[b].x <= alla) return trazo[b].l; while (b - a > 1) { const k = (a + b) >> 1; if (trazo[k].x <= alla) a = k; else b = k; } return trazo[a].l; }
    for (const p of trazo) { if (p.y > c.y + 0.66 && p.x > ZONA.luna - 0.6) break; l = p.l; }
    return l;
  }

  function punta(l: number) { let a = 0, b = trazo.length - 1; while (b - a > 1) { const k = (a + b) >> 1; if (trazo[k].l < l) a = k; else b = k; } const p = trazo[a], q = trazo[b], u = Math.min(1, Math.max(0, (l - p.l) / (q.l - p.l || 1))); return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, l }; }

  // ---- río: una cinta por cada tramo del cauce ----
  function armarRio() {
    m.ponerRios(RIOS.map(({ q: R, de = -99, a: hasta = 99 }) => {
      const D: number[] = [];
      for (let i = 0; i < R.length - 1; i++) {
        const [a, b, c, d] = [R[Math.max(0, i - 1)], R[i], R[i + 1], R[Math.min(R.length - 1, i + 2)]], n = Math.ceil((c[0] - b[0]) / 0.02);
        for (let j = 0; j < n; j++) {
          const u = j / n, [x, y, h] = [0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u)), hw = Math.max(0.001, h * (angosto ? 0.86 : 1));
          if (x >= de - 0.002 && x <= hasta + 0.022) D.push(x, y - hw, -1, hw, x, y + hw, 1, hw);
        }
      }
      return new Float32Array(D);
    }));
  }

  // ---- pétalos, hojas y luciérnagas ----
  const azar = Math.random;
  const vuelan: Suelto[] = Array.from({ length: chico ? 26 : 54 }, (_, i) => ({ x: (azar() - 0.5) * 3, y: azar() * 1.2, z: 0.6 + azar() * 0.9, f: azar() * 6.28, r: azar() * 6.28, hoja: i % 3 === 0 }));
  // cada luciérnaga vive cerca de algo: una flor, un árbol, la orilla del agua o un personaje
  const semilla = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const querencias = PIEZAS_MUNDO.filter((p) => !p.p && !p.grupo && !p.guia && p.c !== ZONA.taller && /^(flor|marg|liri|cala|tuli|gira|mata|sakura|pino|arbol|hongo|h-|p-|juncos|glicinia|campanilla|nenufar)/.test(p.t));
  const luces = querencias.flatMap((p, i) => Array.from({ length: chico ? 1 : /^(sakura|glicinia|h-|nenufar|pino)/.test(p.t) ? 2 : 1 }, (_, k) => {
    const q = i * 3 + k, alto = /^(sakura|glicinia|pino|arbol)/.test(p.t) ? 0.25 + semilla(q) * 0.42 : 0.07 + semilla(q) * 0.2, c = p.c + p.x;
    const x = c + (semilla(q + 0.3) - 0.5) * 0.44; return { x, y: suelo(x) + p.y + alto, z: 0.72 + semilla(q + 0.6) * 0.55, f: semilla(q + 0.9) * 6.28, r: 0.35 + semilla(q + 0.2) * 0.5, tono: Math.abs(c - ZONA.lila) < 1.7 && semilla(q + 0.4) > 0.45 ? 2 : 0 };
  }));
  const mariposas = querencias.filter((p) => /^(flor|marg|liri|cala|tuli|gira)/.test(p.t)).filter((_, i) => (chico ? i % 3 === 0 : i % 3 !== 0)).map((p, i) => ({ x: p.c + p.x, y: suelo(p.c + p.x) + p.y + 0.2 + semilla(i + 50) * 0.16, f: semilla(i + 70) * 6.28, lila: i % 2 === 0, e: 0.05 + semilla(i + 90) * 0.016 }));
  const farolitos = piezas.filter((p) => p.luz === 'turno' || (p.luz === 'noche' && p.t === 'campanilla'));
  const DV = new Float32Array(64 * 8);
  const saltos = piezas.filter((p) => p.caida && !p.p), fogata = piezas.find((p) => p.t === 'fogata')!, brasas = Array.from({ length: chico ? 9 : 16 }, (_, i) => ({ f: i / 16, v: 0.5 + semilla(i + 5) * 0.6, x: semilla(i + 21) - 0.5 }));
  const D1 = new Float32Array(vuelan.length * 8), D2 = new Float32Array(vuelan.length * 8), D3 = new Float32Array(190 * 8), D4 = new Float32Array(16 * 8), D5 = new Float32Array(16 * 8);
  /** Las campanillas se encienden por turnos, como si se fueran pasando la luz. */
  const turnoDe = (p: Viva) => 0.42 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.75 - p.c * 2.6), 3);
  const flama = () => 0.86 + Math.sin(t * 9.1) * 0.05 + Math.sin(t * 13.7 + 1) * 0.04 + Math.sin(t * 5.3 + 2) * 0.05;
  let camAntes = 0, camYAntes = 0, rafaga = 0;

  // ---- qué se pide y cuándo ----
  const base = ['tela', 'montes', 'colinas', 'prado', 'petalo', 'sakura-a', 'sakura-b', 'orilla', 'agua', 'tocon', 'ml-cuerpo', 'ml-cabeza', 'ml-brazo-i', 'ml-brazo-d', 'p-pinguino', 'sol', 'luna', 'ovillo', 'arbusto', 'destello', ...new Set(TITULO)];
  let hechas = 0;
  const cargar = Promise.all(base.map((n) => m.pedir(n).then(() => g.avance(++hechas / base.length))));
  // si el sistema reinicia la gráfica, se vuelve a pedir todo lo de base (el navegador ya lo tiene guardado)
  lienzo.addEventListener('webglcontextrestored', () => { for (const n of base) m.pedir(n); });
  let turno = 0;
  const fijas = new Set([...base, 'hoja', 'mariposa-miel', 'mariposa-lila']), alcance = chico ? 3.4 : 5.6, tope = (chico ? 46 : 118) * 1048576;
  // lo que se dibuja sale de una lista corta, solo lo que está cerca: se rehace al avanzar unos pasos
  let activas: Viva[] = [], visto = 1e9, vistoZ = 1;
  function cercanas(c: Motor['cam']) {
    if (Math.abs(c.x - visto) < 0.22 && Math.abs(c.z - vistoZ) < 0.12) return; visto = c.x; vistoZ = c.z;
    activas = orden.filter((p) => p.E && (p.rio !== undefined || Math.abs(p.X + (p.c - c.x) * p.P) * (1 + (c.z - 1) * p.P) < m.asp / 2 + (p.W + 0.42) * Math.max(1, c.z)));
  }
  const lejania = (p: Viva, x: number, y: number) => Math.abs(p.X + (p.c - x) * p.P) + (p.P >= 0.6 ? Math.abs(p.G - y) * 0.8 : 0);
  function pedirCerca() {
    if (!listo || ++turno % 6) return;
    if (turno % 60 === 0) m.soltar(fijas, tope); if (turno % 12 === 0) m.mejorar();
    let n = 0; const x = m.cam.x + rumbo * 0.9, y = m.cam.y - (m.cam.y < sueloCam(m.cam.x) - 0.6 ? 0 : 0.2), falta = new Map<string, number>();
    for (const p of piezas) if (p.t && p.E && !m.lista(p.t)) { const d = lejania(p, x, y); if (d < alcance && d < (falta.get(p.t) ?? 1e9)) falta.set(p.t, d); }
    for (const [k] of [...falta].sort((a, b) => a[1] - b[1])) { if (n++ > (chico ? 5 : 9)) break; void m.pedir(k); }
    for (const k of ['hoja', 'mariposa-miel', 'mariposa-lila']) if (!m.lista(k)) void m.pedir(k);
  }

  // ---- un cuadro ----
  const lentos: number[] = []; let quietud = 0, par = 0, rumbo = 0;
  let esperan: (() => void)[] = [];
  let probando: { med: number; antes: number } | null = null, insistir = true;
  function cuadro(ms: number) {
    requestAnimationFrame(cuadro);
    // en el teléfono, cuando nadie mueve nada, la mitad de los cuadros alcanza: el paisaje sigue vivo y la batería descansa
    if (chico && listo && ++quietud > 100 && !mez && ++par & 1) return;
    const dt = Math.min(0.05, (ms - antes) / 1000 || 0.016), real = ms - antes; antes = ms;
    // al abrir nada se ve todavía: se suben todas las que quepan en 14 ms. Después, de a una para no trabar el paseo,
    // salvo en equipos que ya van a pocos cuadros, donde de a una el paisaje tardaría segundos en llegar
    const tope14 = performance.now() + 14;
    for (let k = !listo ? 16 : real > 90 ? 3 : 1; k-- && performance.now() < tope14;) m.subirUna();
    if (document.hidden || m.perdido || pausa || !m.lista('tela')) return;
    // se cambia de tamaño justo antes de dibujar: al hacerlo el lienzo queda en blanco
    if (porMedir) { porMedir = false; m.medir(calidad); }
    const calma = quieto.matches;
    const meta = scrollY / U; if (calma && Math.abs(meta - s) < 1e-4 && !sucio && listo && !visita === !mez && mezclaFija === (pide === null ? 0 : 1)) { pedirCerca(); if (turno % 40) return; }
    if (sucio) sucio--;
    if (!calma) t += dt;
    m.tiempo = t;
    if (Math.abs(meta - s) > 2e-3) quietud = 0; rumbo += (Math.max(-1, Math.min(1, (meta - s) * 4)) - rumbo) * (1 - Math.exp(-dt * 3));
    s += (meta - s) * (calma ? 1 : 1 - Math.exp(-dt * 5.2)); if (Math.abs(meta - s) < 1e-4) s = meta;
    const v = mirar(dt, calma);
    raton.cx += ((calma ? 0 : raton.x / m.asp) - raton.cx) * (1 - Math.exp(-dt * 2.4)); raton.cy += ((calma ? 0 : raton.y - 0.5) - raton.cy) * (1 - Math.exp(-dt * 2.4));
    m.cam.x = v.x + (raton.cx * 0.05) / v.z; m.cam.y = v.y + (raton.cy * 0.018) / v.z; m.cam.z = v.z;

    // hora: la del recorrido o la que la persona fijó, siempre por el camino corto
    const paso = calma ? 1 : 1 - Math.exp(-dt * 1.5);
    if (pide !== null) { fija = mezclaFija < 0.01 ? pide : fija + vuelta(pide - fija) * paso; }
    mezclaFija += ((pide === null ? 0 : 1) - mezclaFija) * paso; if (Math.abs(mezclaFija - (pide === null ? 0 : 1)) < 0.004) mezclaFija = pide === null ? 0 : 1;
    const hora = v.h + vuelta(fija - v.h) * mezclaFija, noche = nocheDe(hora), L = luzDe(hora);
    // off: cuánto se apartó la cámara del suelo. Hacia arriba está la luna; hacia abajo, el arrecife.
    const c = m.cam, g0 = sueloCam(c.x), off = c.y - g0, lejos = Math.abs(c.x - LAGO.x), lago = (1 - suave(1.2, 2.8, lejos)), hondo = lejos < 3 ? suave(0.3, 1.05, -off) : 0;
    const dentro = 1 - suave(0.55, 1.35, Math.abs(c.x - ZONA.taller)), alto = c.x > ZONA.luna - 2 ? suave(0.35, 1.3, off) : 0;
    m.altura = Math.max(0, off) + g0 * 0.1;
    const kx = Math.min(1, m.asp / 1.6);
    L.sol = [L.sol[0] * kx, L.sol[1] + 0.03 * lago - off * 0.12 - g0 * 0.03];
    // sobre el rincón lila la luna se corre al centro, para verse entera y repetirse en el estanque
    if (L.esLuna) L.sol[0] -= 0.66 * kx * (1 - suave(0.9, 2.2, Math.abs(c.x - ZONA.lila)));
    const lunaFin = m.asp < 0.82 ? { x: 0, y: 3.3 } : { x: 0.4, y: 3.16 };
    const arriba = c.x > ZONA.luna - 2 ? suave(1.4, 2.3, off) : 0;
    if (arriba) { L.sol = [L.sol[0] + (lunaFin.x + ZONA.luna - c.x - L.sol[0]) * arriba, L.sol[1] + (lunaFin.y - off - L.sol[1]) * arriba]; L.brilloSol = L.brilloSol.map((x) => x * (1 + arriba * 0.6)) as RGB; }

    // cada rincón tiñe un poco el suelo y el cielo
    const aire = [1, 1, 1] as RGB, peso = TINTES.map((q) => 1 - suave(q.a, q.b, Math.abs(q.x - c.x))), junto = Math.max(1, peso.reduce((a, b) => a + b, 0));
    TINTES.forEach((q, k) => { if (peso[k]) for (let e = 0; e < 3; e++) aire[e] += (peso[k] / junto) * (q.cielo[e] - 1); });
    const tono = new Float32Array(3); tinteSuelo(c.x, tono, 0); m.matiz = [...tono].map((x) => 1 + (x - 1) * 0.45) as RGB;
    for (const k of ['cenit', 'medio', 'horizonte', 'niebla'] as const) L[k] = L[k].map((x, e) => x * aire[e]) as RGB;
    // bajo el agua todo toma un poco el color del lago
    if (hondo) for (const k of ['cielo', 'alto', 'bajo'] as const) L[k] = L[k].map((x, e) => x * (1 + ([0.66, 1.06, 1.16][e] - 1) * hondo)) as RGB;
    const valle = suave(9.8, 12.4, c.x) * (1 - suave(24.5, 27, c.x)), cima = suave(26.4, 28.6, c.x) * (1 - suave(38.6, 41, c.x));
    const tormenta = visita?.i === iRayo ? mez : 0;
    if (tormenta && !calma) { const k = relampago() * tormenta; for (const e of ['cielo', 'cenit', 'medio', 'horizonte'] as const) L[e] = L[e].map((x, i) => x + [0.2, 0.18, 0.24][i] * k) as RGB; }
    cercanas(c);

    // luces cercanas: se juntan todas las que alcanzan la pantalla y se quedan las siete que más alumbran, además del cursor
    m.focos.fill(0); m.focosC.fill(0); focos.length = 0;
    const foco = (dx: number, y: number, r: number, k: number, col: RGB) => { if (k < 0.012) return; const [x, Y] = enPantalla(dx, y); if (Math.abs(x) < m.asp / 2 + r * c.z * 1.4 && Y > -0.6 && Y < 1.6) focos.push({ x, y: Y, r: r * c.z, k, col }); };
    for (const p of activas) if (p.t === 'lampara') foco(p.c + p.X - c.x + p.ang * 0.3, p.G + p.Y - 0.95 * p.E, 0.46, (0.12 + noche * 0.88) * (1.05 + Math.sin(t * 5 + p.fase) * 0.03), [1.25, 0.78, 0.4]);
    // en la colección cada escena tiene además su propia lucecita, para que las piezas se vean bien de noche
    for (const z of [ZONA.flores, ZONA.arbolito, ZONA.fe, ZONA.nacimiento]) if (Math.abs(z - c.x) < 1.2) foco(z - c.x + 0.05, suelo(z) + 0.42, 0.5, noche * 0.72 * (1 - suave(0.7, 1.2, Math.abs(z - c.x))), [1, 0.82, 0.62]);
    for (const q of MATICES) { const d = Math.abs(q.lx - c.x); if (d < 1.9) foco(q.lx - c.x, suelo(q.lx) + q.ly, q.dia ? 0.62 : 0.66, (q.dia + (1 - q.dia) * noche) * (1 - suave(1.1, 1.9, d)) * (q.dia ? flama() * 1.05 : 0.8), q.luz); }
    // cada personaje trae sus propias lámparas
    MUNDOS.forEach((w, i) => { const Lu = LUGARES[w.id], dx = Lu.c - c.x, k = (1 - suave(1.1, 1.9, Math.abs(dx))) * (Lu.g !== undefined ? hondo : 1 - hondo); if (k > 0.02) { const G = Lu.g ?? suelo(Lu.c); for (const q of w.luces) foco(dx + q.x * Lu.k, G + alPaisaje(Lu, q.y), q.r * Lu.k * 1.1, q.k * k * ((q.dia ?? 0) + (1 - (q.dia ?? 0)) * noche) * (q.fuego ? flama() * 1.05 : 1) * (0.72 + 0.28 * (visita?.i === i ? mez : 0)), q.col); } });
    if (arriba) { const lx = lunaFin.x + ZONA.luna - c.x; foco(lx, G_LUNA + lunaFin.y - 0.06, angosto ? 0.22 : 0.34, 0.95 * arriba, [1, 0.8, 0.62]); foco(lx - 0.1, G_LUNA + lunaFin.y, 0.7, 0.35 * arriba, [0.7, 0.62, 1]); }
    const ponerFoco = (i: number, x: number, y: number, r: number, k: number, col: RGB) => { m.focos.set([x, y, r, k], i * 4); m.focosC.set(col, i * 3); };
    ponerFoco(0, raton.x, raton.y, 0.3, raton.dentro * noche * 0.55 * (1 - dentro * 0.5), [1, 0.72, 0.42]);
    focos.sort((a, b) => b.k * b.r - a.k * a.r); let nf = 1; for (const q of focos) { if (nf > 7) break; ponerFoco(nf++, q.x, q.y, q.r, q.k, q.col); }

    m.empezar(L); m.cielo();
    // sol y luna, tejidos
    const cielo = (n: string, x: number, y: number, e: number, alfa: number, k: number) => { if (alfa > 0.01) m.pieza({ tex: n, x, y, alto: ATLAS[n].t * e, alfa, tinte: [k, k * 0.96, k * 0.88], giro: n === 'sol' ? t * 0.02 : Math.sin(t * 0.4) * 0.03 }); };
    if (!L.esLuna) cielo('sol', L.sol[0], L.sol[1], 0.17, (1 - alto) * (1 - hondo), 1.9); else cielo('luna', L.sol[0], L.sol[1], 0.19, (1 - alto) * (1 - hondo), 1.5 + noche * 0.9);
    // adentro nada se muestra hasta tener las paredes y la mesa: así nadie queda flotando en el prado
    const conTaller = m.lista('taller') && m.lista('mesa');
    // cada pieza: dónde queda en pantalla y qué está haciendo
    const dibujar = (p: Viva, sombra: boolean) => {
      if (!p.E || (p.c === ZONA.taller && p.t !== 'taller' && !conTaller)) return;
      const P = p.P, z = 1 + (c.z - 1) * P; let y = p.Y, e = p.E, est = p.est ?? 1, espejo = p.d;
      const rel = p.X + (p.c - c.x) * P;
      let giro = p.giro ?? 0, viento = 0, dx = 0, dy = 0, ancho = 1;
      const jefe = p.lider ?? p, w = t + jefe.fase, ang = jefe.ang, sobre = jefe.sobre;
      // cada quien tiene sus ratos: unos se mueven mientras otros descansan
      const rato = 0.22 + 0.78 * suave(-0.35, 0.6, Math.sin(t * 0.21 + p.fase * 3.1 + p.c * 1.3));
      let alfa: number | undefined; if (p.seva) { alfa = 1 - suave(0.02, 0.5, -off); if (alfa < 0.01) return; }
      if (p.v) viento = p.v * rato * (Math.sin(w * 1.1) * 0.035 + Math.sin(w * 2.3) * 0.012 + rafaga * 0.05) + ang;
      if (p.vida === 'saltito') { const q = (w * 0.42) % 1, h = q < 0.16 ? Math.sin((q / 0.16) * Math.PI) : 0; dy += h * 0.022; est *= 1 + h * 0.05 - (q > 0.16 && q < 0.22 ? 0.05 * Math.sin(((q - 0.16) / 0.06) * Math.PI) : 0) + Math.sin(w * 2) * 0.006; giro += ang * 0.4; }
      if (p.vida === 'rueda') { giro += Math.sin(w * 0.9) * 0.035 * rato + ang * 0.5; est *= 1 + Math.sin(w * 1.8) * 0.009; }
      if (p.vida === 'respira') { const q = Math.sin(t * 1.05); est *= 1 + q * 0.014; giro += Math.sin(w * 0.5) * 0.008 + ang * 0.3; }
      if (p.vida === 'zumba') { dy += Math.sin(w * 0.9) * 0.02 + Math.sin(w * 11) * 0.0018; dx += Math.sin(w * 0.37) * 0.05 * rato; giro += Math.sin(w * 0.37 + 1.2) * 0.09 * rato + ang * 0.3; est *= 1 + Math.sin(w * 17) * 0.012; }
      if (p.vida === 'humo') { const q = (t * 0.1 + (p.d ? 0.5 : 0)) % 1; dy += q * 0.26; dx += Math.sin(q * 5 + p.fase) * 0.035 * q; e *= 0.5 + q * 1.5; alfa = Math.sin(Math.PI * Math.min(1, q * 1.02)) * 0.7; }
      if (p.vida === 'vuela') { dy += Math.sin(w * 1.1) * 0.022; dx += Math.sin(w * 0.55) * 0.03; giro += Math.sin(w * 1.1 + 1) * 0.07; est *= 1 + Math.sin(w * 6.5) * 0.02; }
      if (p.vida === 'cuelga') giro += Math.sin(w * 0.9) * 0.03 + ang * 0.8;
      if (p.vida === 'sube') { const nota = p.t === 'nota', q = (t * (nota ? 0.075 : 0.026) + p.fase / 6.283) % 1; dy += (q - 0.25) * (nota ? 0.5 : 1.05); dx += Math.sin(w * 0.5) * 0.03 + Math.sin(q * 9 + p.fase) * 0.012; giro += Math.sin(w * (nota ? 1.3 : 0.7)) * (nota ? 0.2 : 0.06); alfa = suave(0, 0.14, q) * (1 - suave(0.84, 1, q)); }
      // los peces van y vienen; de vez en cuando, uno salta fuera del agua
      if (p.vida === 'nada') { const q = w * (0.2 + 0.05 * Math.sin(p.fase)); dx += Math.sin(q) * 0.26; dy += Math.sin(w * 0.7) * 0.018; espejo = Math.cos(q) < 0; e *= 1 - 0.0; giro += Math.sin(w * 3.1) * 0.05; est *= 1; const v2 = Math.abs(Math.cos(q)); ancho = 0.35 + 0.65 * suave(0, 0.3, v2); }
      if (p.vida === 'salta') { const T = 8.5, n = Math.floor((t + p.fase) / T), q = ((t + p.fase) % T) / 1.05; if (q > 1 || calma) return; const lado = n % 2 ? 1 : -1; dx += (semilla(n * 1.7) - 0.5) * 1.1 + (q - 0.5) * 0.3 * lado; dy += Math.sin(Math.PI * q) * 0.2 - 0.02; giro += Math.cos(Math.PI * q) * 0.95 * lado; espejo = lado < 0; alfa = suave(0, 0.08, q) * (1 - suave(0.92, 1, q)); if (salpica !== n + (q > 0.8 ? 0.5 : 0)) { salpica = n + (q > 0.8 ? 0.5 : 0); if (q < 0.2 || q > 0.8) { const [ox, oy] = enPantalla(rel + dx, p.G + p.Y); onda(ox, oy, 1.1); } } }
      if (p.vida === 'flota') dy += Math.sin((p.c === ZONA.luna && p.z! < 8 && p.z! >= 5 ? t : w) * 0.6) * (p.c === ZONA.luna ? 0.012 : 0.004);
      if (p.grupo) { if (p.t === 'ml-brazo-d') giro += Math.sin(t * 3.4) * 0.1 + Math.sin(t * 6.8) * 0.03; if (p.t === 'ml-brazo-i') giro += Math.sin(t * 3.4 + 0.9) * 0.035; if (p.t === 'ml-cabeza') giro += Math.sin(t * 0.55) * 0.035;
        // Doña Elena: la mecedora va y viene y, sobre ese vaivén, las manos tejen
        if (p.grupo === 'elena') {
          const q = ATLAS[p.t], a = Math.sin(t * 0.95) * 0.026, vx = ((q.px ?? q.x) - q.x) * q.a * q.t * e, vy = ((q.py ?? q.y) - q.y) * q.t * e; dx += vx * Math.cos(a) - vy * Math.sin(a) - vx; dy += vx * Math.sin(a) + vy * Math.cos(a) - vy; giro += a;
          if (p.t === 'el-cabeza') giro += Math.sin(t * 0.42) * 0.03 - 0.01; if (p.t === 'el-brazo-d') giro += Math.sin(t * 3.1) * 0.07 + Math.sin(t * 6.2) * 0.02; if (p.t === 'el-brazo-i') giro += Math.sin(t * 3.1 + 1.1) * 0.045;
        } }
      if (sobre > 0.002) { e *= 1 + sobre * 0.07; if (p.vida !== 'cuelga') dy += Math.abs(Math.sin(t * 5)) * 0.014 * sobre; giro += Math.sin(t * 5) * 0.045 * sobre; }
      // lo cercano pisa el terreno; lo muy lejano solo siente la altura
      y += P >= 0.6 ? (P === 1 ? p.G : piso(p, c.x + rel)) - c.y - off * 0.4 * (P - 1) : horizonte(P);
      const x = (rel + dx) * z, yy = (y + dy - 0.42) * z + 0.42;
      if (p.agua) { const k = (p.E / p.e) * z; if (!sombra) m.agua(x, yy, p.agua[0] * k, p.agua[1] * k, p.mar, p.mar ? 1 : 0); return; }
      if (p.rio !== undefined) { if (!sombra && off < 1.2 && off > -1.2) m.dibujarRio(p.rio); return; }
      if (p.caida) { const k = p.E * z; if (!sombra && m.lista('risco')) m.caida(x, yy + p.caida[1] * k * 1.02, p.caida[0] * k, p.caida[1] * k, p.p ? 0.42 : 0); return; }
      const a = ATLAS[p.t]; if (!a) return;
      // los muñecos de verdad traen relieve: se asoman hacia el cursor y, sin cursor, respiran de lado
      let mira: [number, number] | undefined;
      if (a.r && !sombra) { const q = p.mundo !== undefined ? 1 : 0.6; mira = [(Math.max(-1, Math.min(1, (raton.x - x) * 1.2)) * 0.017 * raton.dentro + Math.sin(w * 0.55) * 0.006) * q, (Math.max(-1, Math.min(1, (raton.y - yy - e * 0.55) * 1.4)) * 0.01 * raton.dentro + Math.sin(w * 0.42 + 1) * 0.0025) * q]; if (calma) mira = undefined; }
      const propia = p.luz === 'fuego' ? flama() * 1.1 : p.luz ? Math.max(0.001, noche * (p.luz === 'turno' ? turnoDe(p) * 1.25 : 0.95)) : undefined;
      const nocheLam = 0.95 + Math.sin(t * 5 + 1) * 0.02;
      m.pieza({ tex: p.t, x, y: yy, alto: a.t * e * z, giro, viento, estira: est, espejo, ancho, niebla: p.f, borroso: p.b, pivote: !!p.grupo, lampara: p.lam ? (p.t === 'lampara' ? 0.25 + noche * 0.8 : nocheLam) : propia, tinte: p.tin, follaje: p.otono, corola: p.corola, alfa, mira }, sombra ? p.s! * (1 - alto) : 0);
    };
    let iz = 0;
    // lo lejano baja cuando uno sube y sube cuando uno baja: así se siente la altura
    const horizonte = (P: number) => -off * (0.6 + 0.4 * P) - g0 * 0.19 * (1 - P), seco = hondo < 1;
    if (seco) {
      m.franja('montes', 0.27 + lago * 0.05 + valle * 0.1 + horizonte(0.1), 0.62 + valle * 0.2, 0.1, 0.42, 0.3, 0.1);
      while (iz < activas.length && (activas[iz].z ?? 0) < -4) dibujar(activas[iz++], false);
      m.franja('colinas', 0.27 + lago * 0.05 + valle * 0.06 + cima * 0.02 + horizonte(0.26), 0.6, 0.26, 0.2, 0, 0.35);
    }

    const hastaZ = (z: number) => { while (iz < activas.length && (activas[iz].z ?? 0) < z) dibujar(activas[iz++], false); };
    if (seco) hastaZ(-1); else while (iz < activas.length && (activas[iz].z ?? 0) < -1) iz++;
    if (lejos < 3.2 && hondo < 0.8) m.cinta(bordeOtraOrilla, tinteSuelo, 0.5, { niebla: 0.06, corre: 0.4, ola: 0.05, bruma: 0.3 });
    if (alto < 1) {
      m.cinta(bordePrado, tinteSuelo, 0.68, { bruma: 0.26 });
      if (lejos < 3.2 && off < -0.01) m.mar(LAGO.x, LAGO.nivel + LAGO.y, LAGO.rx, LAGO.ry);
      if (lago > 0.01) hastaZ(5);
      for (const p of activas) if (p.s && p.P === 1) dibujar(p, true);
    }
    // el título, de pie entre los sakuras y el lago, para que el agua también lo refleje
    hastaZ(3.5); titulo(c, dt);
    hastaZ(34.5);
    // el hilo y, en la punta, el ovillo que rueda delante
    if (listo) {
      hilo += (largoHilo() * suave(0.3, 2.8, t - tListo + (calma ? 9 : 0)) - hilo) * (calma ? 1 : 1 - Math.exp(-dt * 7));
      m.dibujarHilo(hilo);
      const p = punta(hilo), queda = trazo[trazo.length - 1].l - hilo, r = 0.036 * suave(0.02, 0.16, queda) * suave(0.03, 0.2, hilo);
      const [ox, oy] = enPantalla(p.x - c.x, p.y + r * 0.7);
      if (r > 0.002) m.pieza({ tex: 'ovillo', x: ox, y: oy, alto: ATLAS.ovillo ? ATLAS.ovillo.t * r * 2 * c.z : 0, giro: -p.l / 0.036 });
    }
    // estrellas de la historia, sobre el hilo
    if (c.x > ZONA.luna - 2) PASOS.forEach(([, y], k) => { const d = off + 0.62 - y; if (d > 0 && y - off > -0.3) m.pieza({ tex: 'destello', x: ZONA.luna + pasoX(k) - c.x, y: y - off, alto: 0.11 * suave(0, 0.16, d) * (1 + Math.sin(t * 1.6 + k) * 0.05), giro: Math.sin(t * 0.7 + k) * 0.12, tinte: [3.4, 3, 2.3] }); });
    hastaZ(1e9);
    sueltos(c, dt, noche, dentro, alto, calma, 1 - Math.min(1, Math.abs(vuelta(hora - 0.25)) / 0.17), hondo);
    ambiente(c, noche, calma, hondo);
    colocar(c, dentro, off, hondo);
    resortes(dt, c);
    pedirCerca();
    const nombre = nombreDe(hora); if (lienzo.dataset.hora !== nombre) lienzo.dataset.hora = nombre;
    g.cuadro(s, hora, noche);
    if (esperan.length) { const ya = esperan; esperan = []; ya.forEach((f) => f()); }
    // si el equipo no llega, baja la resolución antes que la fluidez
    if (listo && t - tListo > 4 && real < 200) { lentos.push(real); if (lentos.length > 90) {
      const med = lentos.sort((a, b) => a - b)[45]; lentos.length = 0;
      // si bajar la nitidez no ayudó, el freno no es la gráfica: se devuelve la nitidez y no se insiste
      if (probando) { if (med > probando.med * 0.88) { calidad = probando.antes; porMedir = true; insistir = false; } probando = null; }
      else if (insistir && med > 24 && calidad > 0.8) { probando = { med, antes: calidad }; calidad = Math.max(0.8, calidad * 0.8); porMedir = true; }
    } }
  }

  function titulo(c: Motor['cam'], dt: number) {
    const x0 = -c.x * 0.8; if (Math.abs(x0) > 2.4 || c.z > 1.3) return;
    const lineas = m.asp < 1.05 ? [[0, 4], [4, 10]] : [[0, 10]], sep = -0.03, ancho = (n: string) => (ATLAS[n] ? ATLAS[n].a * ATLAS[n].t : 1);
    lineas.forEach(([a, b], f) => {
      const total = TITULO.slice(a, b).reduce((q, n) => q + ancho(n) + sep, -sep), e = lineas.length > 1 ? Math.min(0.12, (m.asp * 0.92) / total) : Math.min(0.15, (m.asp * 0.79) / total);
      let x = x0 - (total * e) / 2; const y = (lineas.length > 1 ? 0.775 - f * e * 1.22 : 0.665) - c.y;
      for (let k = a; k < b; k++) {
        const n = TITULO[k], w = ancho(n), q = letras[k], cx = x + (w * e) / 2; x += (w + sep) * e;
        const o = listo ? Math.min(1.1, Math.max(0, (t - tListo - 0.35 - k * 0.13) / 1.25)) : 0, d = Math.hypot(raton.x - cx, raton.y - y - e * 0.5);
        if (d < e * 0.75) q.vel += raton.vx * 16 * dt; q.vel += (-q.ang * 70 - q.vel * 4.5) * dt; q.ang += q.vel * dt;
        if (o > 0 || quieto.matches) m.pieza({ tex: n, x: cx, y: y + Math.sin(t * 0.8 + k * 0.7) * 0.0025, alto: ATLAS[n].t * e, giro: Math.max(-0.4, Math.min(0.4, q.ang)), orden: quieto.matches ? 1.1 : o, tinte: [1.18, 1.14, 1.12] });
      }
    });
  }

  function sueltos(c: Motor['cam'], dt: number, noche: number, dentro: number, alto: number, calma: boolean, tarde: number, hondo: number) {
    const W = m.asp + 0.5, dc = c.x - camAntes, dy = c.y - camYAntes; camAntes = c.x; camYAntes = c.y;
    rafaga += ((Math.sin(t * 0.23) + Math.sin(t * 0.61 + 2)) * 0.5 + raton.vx * 0.12 - rafaga) * (1 - Math.exp(-dt * 0.8));
    const bosque = Math.max(suave(14.6, 16, c.x) * (1 - suave(24.4, 25.4, c.x)), suave(30.4, 31.2, c.x) * (1 - suave(31.8, 32.8, c.x)), suave(38, 39, c.x) * (1 - suave(40.2, 41, c.x))), cumbre = suave(26, 27, c.x) * (1 - suave(40.6, 42, c.x)), enlaza = (x: number) => ((x + W / 2) % W + W) % W - W / 2;
    let a = 0, b = 0;
    if (!calma && hondo < 1) for (const q of vuelan) {
      q.f += dt; q.y -= (0.045 + 0.03 * q.z) * dt + dy * q.z; q.x += (0.02 + rafaga * 0.07 + Math.sin(q.f * 0.9) * 0.05) * dt - dc * q.z;
      const d = Math.hypot(q.x - raton.x, q.y - raton.y); if (d < 0.14) { q.x += raton.vx * 0.5 * dt * (1 - d / 0.14); q.y += 0.12 * dt * raton.dentro; }
      if (q.y < -0.08) { q.y = 1.1; q.x = (azar() - 0.5) * W; } if (q.y > 1.15) q.y = -0.05; q.x = enlaza(q.x);
      const al = (q.hoja ? bosque : (1 - bosque * 0.8) * (1 - cumbre * 0.75)) * (1 - hondo) * (1 - dentro) * (1 - alto * 0.75) * (q.hoja ? 1 : suave(q.z * 0.9 - 0.5, q.z * 0.9 - 0.2, 0.42 + Math.max(0, tarde) * 0.6 + alto)); if (al < 0.02) continue;
      const D = q.hoja ? D2 : D1, k = (q.hoja ? b++ : a++) * 8;
      D[k] = q.x; D[k + 1] = q.y; D[k + 2] = 0.026 * q.z; D[k + 3] = q.r + Math.sin(q.f * 1.3) * 0.9; D[k + 4] = Math.cos(q.f * 1.7) * 0.85 + 0.15; D[k + 5] = al; D[k + 6] = 0.4;
    }
    m.sueltos('petalo', D1, a); m.sueltos('hoja', D2, b);
    if (hondo >= 1) return;
    // de día, mariposas que van y vienen de una flor a otra y a ratos se posan
    const claro = (1 - noche) * (1 - dentro) * (1 - alto) * (1 - hondo);
    if (claro > 0.02 && !calma) {
      let u = 0, v = 0;
      for (const q of mariposas) {
        const w = t * 0.32 + q.f, vuela = suave(-0.35, 0.25, Math.sin(w * 0.8)), dx0 = q.x - c.x; if (Math.abs(dx0) > m.asp / 2 + 0.4) continue; const [x, y] = enPantalla(dx0 + (Math.sin(w) * 0.2 + Math.sin(w * 2.3 + 1) * 0.06) * vuela, q.y + (Math.sin(w * 1.7) * 0.05 + Math.sin(w * 4.1) * 0.02 + 0.05) * vuela);
        if (Math.abs(x) > m.asp / 2 + 0.1 || (q.lila ? u : v) > 15) continue;
        const D = q.lila ? D5 : D4, k = (q.lila ? u++ : v++) * 8, ala = Math.abs(Math.sin(t * (vuela > 0.3 ? 9.5 : 1.5) + q.f * 5));
        D.set([x, y, q.e * 0.78 * c.z, Math.cos(w) * 0.35 + 0.1, 0.22 + ala * 0.78, claro, 0.1, 0], k);
      }
      m.sueltos('mariposa-miel', D4, v); m.sueltos('mariposa-lila', D5, u);
    }
    let k = 0; const punto = (x: number, y: number, r: number, al: number, halo: number, tono: number) => { if (k < D3.length - 8 && al > 0.01) { const [X, Y] = enPantalla(x, y); D3.set([X, Y, r * c.z, 0, 1, al, halo, tono], k); k += 8; } };
    // chispitas del fogón: suben, se mecen y se apagan
    if (!calma && Math.abs(fogata.c - c.x) < m.asp / 2 + 0.3) for (const q of brasas) { const u = (t * 0.16 * q.v + q.f) % 1; punto(fogata.c - c.x + q.x * 0.1 + Math.sin(u * 7 + q.f * 20) * 0.03 * (1 + u), fogata.G + fogata.Y + 0.1 + u * 0.4, 0.022 * (1 - u * 0.5), Math.sin(Math.PI * Math.sqrt(u)) * (0.55 + noche * 0.45) * (1 - alto), 0, 1); }
    // rocío de la cascada: vapor que sube despacio y gotas que saltan
    for (const salto of saltos) if (salto.E && Math.abs(salto.c + salto.X - c.x) < m.asp / 2 + 0.3) for (let i = 0; i < 12; i++) {
      const u = (t * (i < 5 ? 0.09 : 0.7) + semilla(i + 3)) % 1, lado = semilla(i + 9) - 0.5, x = salto.c + salto.X - c.x, y = salto.G + salto.Y;
      if (i < 5) punto(x + (i - 2) * 0.09 * salto.E * (1 + u), y + 0.01 + u * 0.12, 0.17 + u * 0.13, Math.sin(Math.PI * u) * 0.24, 1, 3);
      else punto(x + lado * (0.28 + u * 0.2) * salto.E, y + 0.01 + (u - u * u) * 0.22, 0.016, (1 - u) * 0.8, 0, 3);
    }
    const n = noche * (1 - dentro) * (1 - alto) * (1 - hondo);
    if (n > 0.02) {
      let f = 1; while (f < 8 && m.focos[f * 4 + 3] > 0) f++;
      for (const q of luces) {
        const w = t * q.r + q.f, x = q.x + Math.sin(w * 0.61) * 0.075 + Math.sin(w * 1.37 + 2) * 0.03 - c.x; if (Math.abs(x) * c.z > m.asp / 2 + 0.06) continue;
        // destello de luciérnaga: prende rápido, se apaga despacio y descansa
        const y = q.y + Math.sin(w * 0.83 + 1) * 0.045 + Math.sin(w * 1.9) * 0.014, u = (t * 0.2 * (0.7 + q.r) + q.f) % 1, al = n * (0.1 + 0.9 * suave(0, 0.09, u) * (1 - suave(0.2, 0.62, u)));
        punto(x, y, 0.046 * q.z, al, 0, q.tono);
        if (f < 8 && al > n * 0.4) { const [X, Y] = enPantalla(x, y); m.focos.set([X, Y, 0.13 * c.z, al * 0.6], f * 4); m.focosC.set(q.tono ? [0.8, 0.6, 1.1] : [1, 0.75, 0.32], f * 3); f++; }
      }
      for (const p of activas) if (p.t === 'lampara') punto(p.c + p.X - c.x, p.G + p.Y - 0.96 * p.E, 0.62, n * 0.42, 1, 0);
      for (const p of farolitos) { const x = p.X + p.c - c.x; if (p.E && Math.abs(x) < m.asp / 2 + 0.3) punto(x + (p.d ? -0.1 : 0.1) * p.E, p.G + p.Y + 0.44 * p.E, 0.42 * p.E, n * 0.34 * (p.luz === 'turno' ? turnoDe(p) : 0.8), 1, p.tin ? 2 : 0); }
    }
    if (k) m.sueltos('petalo', D3, k / 8, true);
  }

  // ---- lo que flota en cada rincón: brillos, burbujas, pétalos, hojas. De paso se adivina; de visita se llena ----
  const iRayo = MUNDOS.findIndex((w) => w.rayo), focos: Foco[] = []; let salpica = -1;
  /** De distancia a la cámara y altura real, a la pantalla. */
  const enPantalla = (dx: number, y: number): [number, number] => { const c = m.cam; return [dx * c.z, (y - c.y - 0.42) * c.z + 0.42]; };
  /** Un resplandor suave cada tanto, nunca un destello seco. */
  const relampago = () => { const q = t % 6.8; return q < 0.16 ? q / 0.16 : Math.exp(-(q - 0.16) * 3.2); };
  const aparta = (x: number, y: number): [number, number] => { const dx = x - raton.x, dy = y - raton.y, d = Math.hypot(dx, dy); if (d > 0.18 || !raton.dentro) return [x, y]; const k = ((1 - d / 0.18) ** 2 * 0.07) / (d || 1); return [x + dx * k, y + dy * k]; };
  function ambiente(c: Motor['cam'], noche: number, calma: boolean, hondo: number) {
    let k = 0; const punto = (x: number, y: number, r: number, al: number, halo: number, tono: number) => { if (k < D3.length - 8 && al > 0.01 && Math.abs(x) < m.asp / 2 + r && y > -r && y < 1 + r) { D3.set([x, y, r, 0, 1, al, halo, tono], k); k += 8; } };
    MUNDOS.forEach((w, i) => {
      const Lu = LUGARES[w.id], dx = Lu.c - c.x, visitada = visita?.i === i ? mez : 0, aqui = (1 - suave(0.8, 1.7, Math.abs(dx))) * (Lu.g !== undefined ? hondo : 1 - hondo) * (0.62 + 0.38 * visitada); if (aqui < 0.02) return;
      const G = Lu.g ?? suelo(Lu.c), K = Lu.k * c.z, W = 2.1, rayo = w.rayo ? relampago() : 0, cuantos = (chico ? 0.6 : 1) * (0.55 + 0.45 * visitada), pon = (x: number, y: number) => enPantalla(dx + x * Lu.k, G + alPaisaje(Lu, y));
      for (const q of w.luces) if (q.halo) { const [x, y] = pon(q.x, q.y); punto(x, y, q.r * 1.5 * K, q.halo * aqui * ((q.dia ?? 0) + (1 - (q.dia ?? 0)) * noche) * (q.fuego ? flama() : 1) * 0.55, 1, q.tono ?? 0); }
      w.brillos?.forEach((q, b) => {
        const n = Math.ceil(q.n * cuantos), claro = (q.halo ? 0.75 : 0.45) + (q.halo ? 0.25 : 0.55) * noche;
        for (let j = 0; j < n; j++) {
          const s1 = semilla(j * 3 + b * 71 + i * 13), s2 = semilla(j * 3.7 + b * 31 + 5), s3 = semilla(j * 5.1 + b * 17 + 9), z = 0.75 + s3 * 0.55, an = q.ancho ?? W; let x = (q.ancho ? q.x ?? 0 : 0.1) + (s1 - 0.5) * an, y = q.y ?? 0.12, al = (q.al ?? 0.8) * claro * aqui, r = q.r * z * K;
          if (q.modo === 'sube') { const u = (t * (q.v ?? 0.09) * (0.6 + s2 * 0.8) + s3 * 7.3) % 1; y += u * (0.98 - (q.y ?? 0.12)); x += Math.sin(u * 9 + s1 * 20) * 0.025 * (0.4 + u); al *= suave(0, 0.12, u) * (1 - suave(0.7, 1, u)); r *= 0.75 + u * 0.4; }
          else if (q.modo === 'flota') { y += s2 * (q.halo ? 0.3 : 0.72) + Math.sin(t * (0.25 + s1 * 0.3) + s3 * 20) * 0.045; x += Math.sin(t * (0.18 + s2 * 0.2) + s1 * 20) * 0.07; if (!q.halo) { const u = (t * 0.16 * (0.7 + s2) + s1) % 1; al *= 0.16 + 0.84 * suave(0, 0.12, u) * (1 - suave(0.3, 0.75, u)); } }
          else { const v = t * 0.55 * (0.6 + s2) + s3 * 9, ciclo = Math.floor(v), u = v - ciclo, a = semilla(ciclo * 7.7 + j) * 6.28, d = (0.02 + 0.1 * u) * (q.ancho ? 1 : 2); x += (semilla(ciclo * 3.1 + j * 2) - 0.5) * an * 0.6 + Math.cos(a) * d; y += (semilla(ciclo * 5.3 + j) - 0.3) * 0.34 + Math.sin(a) * d; al *= suave(0, 0.05, u) * (1 - suave(0.06, 0.42, u)) * (1 + rayo); r *= 1 - u * 0.5; }
          let [X, Y] = pon(x, y); [X, Y] = aparta(X, Y); punto(X, Y, r, Math.min(1, al), q.halo ? 1 : 0, q.tono);
        }
      });
      if (!calma) for (const q of w.vuelos ?? []) {
        const n = Math.min(60, Math.ceil(q.n * cuantos)), b = q.t.length * 7 + q.n; let f = 0;
        for (let j = 0; j < n; j++) {
          const s1 = semilla(j * 2.3 + b), s2 = semilla(j * 4.1 + b + 3), s3 = semilla(j * 6.7 + b + 8), z = 0.7 + s3 * 0.75; let x = 0.1 + (s1 - 0.5) * W, y: number, al = aqui * (1 - suave(0.7, 1, Math.abs(s1 - 0.5) * 2)), giro = s2 * 6.28, an = 1;
          if (q.modo === 'deriva' && q.t !== 'petalo' && q.t !== 'hoja') { const v = t * 0.3 + s2 * 6.28, va = suave(-0.4, 0.2, Math.sin(v * 0.8)); x += Math.sin(v) * 0.22; y = 0.22 + s2 * 0.34 + (Math.sin(v * 1.7) * 0.06 + Math.sin(v * 4.1) * 0.02) * va; giro = Math.cos(v) * 0.35; an = 0.22 + Math.abs(Math.sin(t * 9 + s1 * 20)) * 0.78; al *= 1 - noche * 0.35; }
          else { const u = (t * (q.v ?? 0.055) * (0.6 + z * 0.5) + s2 * 5.7) % 1; y = q.modo === 'sube' ? 0.02 + u * 1.08 : q.modo === 'cae' ? 1.1 - u * 1.05 : 0.2 + s2 * 0.6 + Math.sin(u * 6.28) * 0.06; if (q.modo === 'deriva') { x = 0.1 + (((s1 + u) % 1) - 0.5) * W; al = aqui * (1 - suave(0.7, 1, Math.abs(((s1 + u) % 1) - 0.5) * 2)); } x += Math.sin(t * 0.7 + s1 * 20) * 0.05 + (q.modo === 'cae' ? (0.5 - u) * 0.16 : 0); giro += Math.sin(t * 1.3 + s1 * 9) * 0.9; an = Math.cos(t * 1.7 + s3 * 9) * 0.85 + 0.15; al *= suave(0, 0.06, u) * (1 - suave(0.9, 1, u)); }
          let [X, Y] = pon(x, y); [X, Y] = aparta(X, Y); if (Math.abs(X) > m.asp / 2 + 0.1 || Y < -0.1 || Y > 1.1) continue;
          DV.set([X, Y, q.e * z * K, giro, an, al, 0.3, 0], f++ * 8);
        }
        m.sueltos(q.t, DV, f, false, q.tin);
      }
    });
    if (k) m.sueltos('petalo', D3, k / 8, true);
  }

  // ---- botones y textos que viven en el paisaje ----
  const puesto = new WeakMap<HTMLElement, string>();
  /** Un rótulo que quedó atrás no debe seguir ocupando una capa en la gráfica: si no, se acumulan al caminar. */
  const soltarCapa = (el: HTMLElement) => { if (puesto.has(el)) { puesto.delete(el); el.style.transform = ''; } };
  function colocar(c: Motor['cam'], dentro: number, off: number, hondo: number) {
    const W = m.cssW, H = m.cssH, poner = (el: HTMLElement, x: number, y: number) => { const q = `translate3d(${((x / m.asp + 0.5) * W).toFixed(1)}px,${((1 - y) * H).toFixed(1)}px,0)`; if (puesto.get(el) !== q) { puesto.set(el, q); el.style.transform = q; } };
    for (const [i, el] of toques) {
      const p = piezas[i], a = ATLAS[p.t]; if (!a) continue;
      const rel = p.X + (p.c - c.x) * p.P; if (Math.abs(rel) > m.asp / 2 + 0.6) { if (el.dataset.cerca !== 'false') el.dataset.cerca = 'false'; soltarCapa(el); continue; }
      const z = 1 + (c.z - 1) * p.P, h = a.t * p.E * z, w = h * a.a, x = rel * z + (0.5 - (p.d ? 1 - a.x : a.x)) * w, y = (p.Y + (p.P === 1 ? p.G : piso(p, c.x + rel)) - c.y - off * 0.4 * (p.P - 1) - 0.42) * z + 0.42 + (0.5 - a.y) * h;
      const cerca = p.E > 0 && m.lista(p.t) && Math.abs(x) < m.asp / 2 - Math.min(0.03, w * 0.2) && y > -0.05 && y < 1.05 && !visita && (p.c !== ZONA.taller || dentro > 0.6) && (p.g !== undefined ? hondo > 0.6 : hondo < 0.4);
      if (cerca) { poner(el, x, y); const q = `${(w * H).toFixed(0)}/${(h * H).toFixed(0)}`; if (el.dataset.medida !== q) { el.dataset.medida = q; el.style.setProperty('--w', `${(w * H).toFixed(0)}px`); el.style.setProperty('--h', `${(h * H).toFixed(0)}px`); } }
      if (el.dataset.cerca !== String(cerca)) el.dataset.cerca = String(cerca); if (!cerca) soltarCapa(el);
    }
    pasos.forEach((el, k) => { const y = PASOS[k][1] - off; const v = c.x > ZONA.luna - 1.5 && !visita && y > 0.12 && y < 0.8; if (v || el.dataset.visible === 'true') poner(el, ZONA.luna + pasoX(k) - c.x, y); if (el.dataset.visible !== String(v)) el.dataset.visible = String(v); });
  }

  // ---- flores y colgantes que reaccionan al cursor ----
  function resortes(dt: number, c: Motor['cam']) {
    raton.vx *= Math.exp(-dt * 7);
    for (const p of activas) {
      if (!p.v && !p.vida && !p.id) continue;
      const x = (p.X + (p.c - c.x) * p.P) * c.z;
      const h = (ATLAS[p.t]?.t ?? 0) * p.E, y = (p.Y + p.G + h * (p.vida === 'cuelga' ? -0.5 : 0.6) - c.y - 0.42) * c.z + 0.42, d = Math.hypot(raton.x - x, (raton.y - y) * 0.7), r = 0.09 + h * 0.3;
      if (d < r && !quieto.matches) p.vel += raton.vx * (1 - d / r) * 26 * dt;
      p.vel += (-p.ang * 46 - p.vel * 3.6) * dt; p.ang = Math.max(-0.5, Math.min(0.5, p.ang + p.vel * dt));
      p.sobre += ((encima === p.i ? 1 : 0) - p.sobre) * (1 - Math.exp(-dt * 9));
    }
    for (let k = 0; k < 5; k++) m.ondas[k * 4 + 2] += dt;
  }

  let siguiente = 0;
  function onda(x: number, y: number, k: number) { m.ondas.set([x, y, 0, k], siguiente * 4); siguiente = (siguiente + 1) % 5; }
  addEventListener('pointermove', (e) => {
    const r = lienzo.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width - 0.5) * m.asp, y = 1 - (e.clientY - r.top) / r.height;
    raton.vx = Math.max(-3, Math.min(3, raton.vx + (x - raton.x) * 9)); raton.x = x; raton.y = y; raton.dentro = 1; quietud = 0;
    if (Math.hypot(x - raton.ux, y - raton.uy) > 0.07 && y < 0.52) { raton.ux = x; raton.uy = y; onda(x, y, 0.55); }
  }, { passive: true });
  addEventListener('pointerdown', (e) => { const r = lienzo.getBoundingClientRect(); onda(((e.clientX - r.left) / r.width - 0.5) * m.asp, 1 - (e.clientY - r.top) / r.height, 1.3); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { raton.dentro = 0; });
  addEventListener('resize', medir);
  let gota = 0; setInterval(() => { if (!document.hidden && !quieto.matches && !pausa && [ZONA.lago, ZONA.agua, ZONA.lila, ZONA.jardin].some((z) => Math.abs(m.cam.x - z) < 1.3)) onda((azar() - 0.5) * m.asp * 0.9, 0.08 + azar() * 0.3, 0.7 + (gota++ % 2) * 0.3); }, 1700);

  medir(); requestAnimationFrame(cuadro);
  // si la conexión es muy lenta, se entra con lo que haya: lo demás aparece al llegar
  Promise.race([cargar, new Promise((r) => setTimeout(r, 14000))]).then(() => { listo = true; tListo = t; sucio = 30; g.listo(); });

  return {
    motor: m,
    /** Avisa cuando el paisaje ya se dibujó de verdad (o a los 3 s, para no dejar a nadie esperando). */
    dibujado: () => new Promise<void>((r) => { esperan.push(r); setTimeout(r, 3000); }),
    /** Fija una hora (0 día, .25 atardecer, .5 noche) o la devuelve al recorrido con null. */
    fijarHora(h: number | null) { pide = h; sucio = 90; },
    encima(i: number) { encima = i; sucio = 20; },
    pausar(v: boolean) { pausa = v; antes = performance.now(); sucio = 5; },
    /** Posición de desplazamiento, en píxeles, para tener enfrente una pieza. */
    alturaDe(i: number) { const p = piezas[i], w = p.eco && p.id?.startsWith('m:') ? piezas.find((q) => q.id === p.id && !q.eco) ?? p : p; return ruta.hacia(w.c + w.X, w.g !== undefined) * U; },
    altura: (v: number) => v * U,
    get s() { return s; },
    /** Hacia dónde avanza la cámara, en altos de pantalla, por cada alto de desplazamiento. */
    marcha() { const a = ruta.en(s - 0.05), b = ruta.en(s + 0.05); return { x: (b.x - a.x) * 10, y: (sueloCam(b.x) + b.y - sueloCam(a.x) - a.y) * 10 }; },
    /** Lleva el paisaje pegado al dedo o al cursor: sin el retraso suave de la rueda. */
    llevar(px: number) { const q = Math.min(ruta.fin * U, Math.max(0, px)); scrollTo({ top: q, behavior: 'instant' as ScrollBehavior }); s = q / U; quietud = 0; },
    /** Se arrima al personaje i. Con vuelo va desde el vecino; sin él, desde donde esté la cámara. null = de vuelta al camino. */
    visitar(i: number | null, vuelo = false) { quiereCerca = false; if (i === null) visita = null; else visita = { i, desde: vuelo && vista && mez > 0.5 ? { ...vista } : null, t }; sucio = 60; },
    /** Se planta frente al personaje i sin recorrido: detrás de un velo o con movimiento reducido. */
    plantar(i: number) { quiereCerca = false; visita = { i, desde: null, t }; mez = 1; velMez = 0; acerca = 0; sucio = 60; },
    get enVisita() { return mez; },
    /** Qué tan lejos queda un personaje de otro, en altos de pantalla. */
    distancia(i: number, j: number) { const a = LUGARES[MUNDOS[i].id], b = LUGARES[MUNDOS[j].id]; return Math.hypot(a.c - b.c, (a.g ?? suelo(a.c)) - (b.g ?? suelo(b.c))); },
    /** Arrima la cámara al muñeco (con su ficha abierta) o la devuelve. */
    arrimar(v: boolean) { quiereCerca = v; sucio = 40; },
    vuelo: VUELO * 1000,
    /** Espera a que el rincón i tenga lo suyo cargado. */
    async prepararMundo(i: number) { await Promise.race([Promise.all([...new Set(PIEZAS_MUNDOS.filter((p) => p.t && p.mundo === i).map((p) => p.t))].map((n) => m.pedir(n))), new Promise((r) => setTimeout(r, 3200))]); },
    saltar(px: number) { scrollTo({ top: px, behavior: 'instant' as ScrollBehavior }); s = px / U; sucio = 10; },
    /** Espera a que lo que se ve en ese punto ya esté cargado. */
    async preparar(px: number) { const v = ruta.en(px / U), y = sueloCam(v.x) + v.y; await Promise.race([Promise.all([...new Set(piezas.filter((p) => p.t && p.E && lejania(p, v.x, y) < 1.3).map((p) => p.t))].map((n) => m.pedir(n))), new Promise((r) => setTimeout(r, 2200))]); },
  };
}
export type Mundo = ReturnType<typeof abrirMundo>;
