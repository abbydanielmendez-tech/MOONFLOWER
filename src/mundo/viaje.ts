/** Arrimarse al rincón de un personaje, pasar al del vecino y volver al camino. El paisaje es del lienzo; aquí se lleva el paso. */
import type { Mundo } from './mundo';
import { MUNDOS } from '../datos/mundos';

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
const cuadros = (n: number): Promise<void> => new Promise((r) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); });

export function prepararVisita(g: { mundo(): Mundo | null; toque(id: string): HTMLElement | undefined }) {
  const raiz = document.documentElement, quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const d = document.querySelector<HTMLDialogElement>('#visita')!, q = <T extends HTMLElement>(s: string, r: ParentNode = d) => r.querySelector<T>(s)!;
  const lugares = [...d.querySelectorAll<HTMLElement>('.lugar')], cuentas = [...d.querySelectorAll<HTMLButtonElement>('.cuentas button')];
  const iris = q('.iris'), ant = q<HTMLButtonElement>('.ant'), sig = q<HTMLButtonElement>('.sig'), aviso = q('.aviso'), reloj = document.querySelector<HTMLElement>('.reloj')!, sitioReloj = document.createComment('reloj');
  let actual = -1, turno = 0, entrada = -1, altura = 0, saliendo = false;
  const n = MUNDOS.length, calma = () => quieto.matches || !g.mundo();

  /** El aro de madera: se cierra y se abre cuando el siguiente personaje queda lejos en el mapa. */
  async function aro(e: 'abre' | 'cierra', p: { x: number; y: number }, i: number) {
    iris.style.setProperty('--cx', `${p.x}px`); iris.style.setProperty('--cy', `${p.y}px`);
    iris.style.setProperty('--tela-iris', lugares[i].style.getPropertyValue('--tela-mundo'));
    delete iris.dataset.e; void iris.offsetWidth; iris.dataset.e = e;
    await Promise.race([Promise.all(iris.getAnimations().map((a) => a.finished.catch(() => {}))), espera(1300)]);
  }
  const alMuneco = () => (innerWidth / innerHeight < 0.82 ? { x: innerWidth / 2, y: innerHeight * 0.42 } : { x: innerWidth / 2 + innerHeight * 0.2, y: innerHeight * 0.6 });
  /** Con el aro cerrado se cambia de sitio en el mapa y se abre ya frente al personaje. */
  async function saltarA(i: number, m: Mundo, mio: number) {
    await Promise.all([aro('cierra', alMuneco(), i), m.prepararMundo(i)]); if (mio !== turno) return;
    m.saltar(m.alturaDe(indice(i))); m.plantar(i); await cuadros(3); const fin = aro('abre', alMuneco(), i); await espera(420); if (mio !== turno) return;
    mostrar(i); delete d.dataset.llega; await fin; if (mio === turno) delete iris.dataset.e;
  }
  const indice = (i: number) => Number(g.toque('m:' + MUNDOS[i].id)?.dataset.i);

  function esconder() { cerrarFicha(true); for (const l of lugares) if (l.dataset.visible) { delete l.dataset.visible; setTimeout(() => { if (!l.dataset.visible) l.hidden = true; }, 420); } }
  function mostrar(i: number) {
    const l = lugares[i]; for (const o of lugares) if (o !== l) o.hidden = true; l.hidden = false; void l.offsetWidth; l.dataset.visible = 'true';
    if (!d.contains(document.activeElement) || document.activeElement!.closest('[hidden]')) d.focus({ preventScroll: true });
    aviso.textContent = `${MUNDOS[i].nombre}. ${MUNDOS[i].lugar}.`;
  }
  function marcar(i: number) {
    actual = i; cuentas.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    // al apagarse un botón con el foco puesto, el foco pasa al otro
    const foco = document.activeElement; ant.disabled = i === 0; sig.disabled = i === n - 1; if (foco === ant && ant.disabled) sig.focus(); if (foco === sig && sig.disabled) ant.focus();
    q('strong', ant).textContent = MUNDOS[i - 1]?.nombre ?? ''; q('strong', sig).textContent = MUNDOS[i + 1]?.nombre ?? '';
    history.replaceState(history.state, '', `#mundo-${MUNDOS[i].id}`);
    for (const im of lugares[i].querySelectorAll<HTMLImageElement>('.muneco[data-src]')) if (!im.src && raiz.classList.contains('plano')) im.src = im.dataset.src!;
  }

  async function abrir(id: string, desde: 'paisaje' | 'enlace') {
    const i = MUNDOS.findIndex((w) => w.id === id), m = g.mundo(); if (i < 0 || d.open) return;
    const mio = ++turno; entrada = i; altura = scrollY; saliendo = false;
    if (desde === 'paisaje') history.pushState({ mundo: true }, '', `#mundo-${id}`);
    reloj.before(sitioReloj); d.dataset.llega = '1'; iris.after(reloj); d.showModal(); d.focus({ preventScroll: true }); marcar(i); raiz.dataset.mundo = '1';
    if (!m) { mostrar(i); delete d.dataset.llega; return; }
    const px = m.alturaDe(indice(i));
    if (desde === 'enlace' || calma()) { entrada = -1; await m.prepararMundo(i); if (mio !== turno) return; m.saltar(px); m.plantar(i); await cuadros(2); mostrar(i); delete d.dataset.llega; return; }
    // si se le tocó de lejos (en una loma, entre los árboles), primero se viaja hasta su casa
    if (Math.abs(px - altura) > innerHeight * 2.4) { entrada = -1; return saltarA(i, m, mio); }
    void m.prepararMundo(i); m.visitar(i); await espera(620); if (mio !== turno) return; mostrar(i); delete d.dataset.llega;
  }

  /** Al vecino se llega caminando por el paisaje; más lejos, por el aro. */
  async function ir(i: number) {
    if (i < 0 || i >= n || i === actual || saliendo) return;
    const m = g.mundo(), mio = ++turno, antes = actual; esconder(); marcar(i); delete iris.dataset.e;
    if (!m) return mostrar(i);
    if (calma()) { await m.prepararMundo(i); if (mio !== turno) return; m.plantar(i); return mostrar(i); }
    if (m.distancia(antes, i) < 5.6 && m.enVisita > 0.5) { m.visitar(i, true); void m.prepararMundo(i); await espera(m.vuelo * 0.66); if (mio === turno) mostrar(i); return; }
    await saltarA(i, m, mio);
  }

  async function salir(yaCerrado = false) {
    if ((!d.open && !yaCerrado) || saliendo || actual < 0) return; saliendo = true; turno++; const m = g.mundo(), i = actual, t = g.toque('m:' + MUNDOS[i].id); esconder(); d.dataset.llega = '1'; delete iris.dataset.e;
    // la cámara se retira ahí mismo, y el camino sigue desde donde vive este personaje
    if (m) { if (i !== entrada) m.saltar(m.alturaDe(indice(i))); m.visitar(null); if (!calma()) await espera(300); }
    delete raiz.dataset.mundo; sitioReloj.replaceWith(reloj); delete d.dataset.llega; for (const l of lugares) l.hidden = true; if (d.open) d.close(); saliendo = false; actual = -1; t?.focus({ preventScroll: true });
  }
  const volver = () => (history.state?.mundo ? history.back() : (history.replaceState(null, '', location.pathname), void salir()));
  // atrás, adelante o un enlace pegado: la dirección manda
  addEventListener('popstate', () => {
    const id = /^#mundo-(.+)/.exec(location.hash)?.[1], i = MUNDOS.findIndex((w) => w.id === id);
    if (d.open) void (i < 0 ? salir() : ir(i)); else if (i >= 0) void abrir(id!, 'enlace');
  });

  // ---- la ficha de la pieza ----
  function abrirFicha() { const l = lugares[actual], f = q('.pieza', l); for (const im of f.querySelectorAll<HTMLImageElement>('img[data-foto]')) if (!im.src) im.src = im.dataset.foto!; f.hidden = false; q('.hoja', f).scrollTop = 0; l.dataset.ficha = 'true'; q('.ver', l).setAttribute('aria-expanded', 'true'); g.mundo()?.arrimar(true); q('.cerrar', f).focus({ preventScroll: true }); }
  function cerrarFicha(callado = false) {
    const l = lugares.find((x) => x.dataset.ficha); if (!l) return; const f = q('.pieza', l), v = q('.ver', l); delete l.dataset.ficha; v.setAttribute('aria-expanded', 'false'); g.mundo()?.arrimar(false);
    f.dataset.sale = '1'; setTimeout(() => { delete f.dataset.sale; f.hidden = true; }, quieto.matches ? 0 : 220); if (!callado) v.focus({ preventScroll: true });
  }

  d.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button'); if (!b) return;
    if (b === ant) void ir(actual - 1); else if (b === sig) void ir(actual + 1); else if (b.matches('.volver')) volver(); else if (b.matches('.ver')) abrirFicha(); else if (b.matches('.cerrar')) cerrarFicha(); else if (b.dataset.ir) void ir(Number(b.dataset.ir));
  });
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (lugares.some((l) => l.dataset.ficha)) cerrarFicha(); else volver(); });
  // el navegador puede cerrar un diálogo con Escape sin esperar a nadie: igual hay que volver al camino
  d.addEventListener('close', () => { if (actual < 0 || saliendo) return; void salir(true); if (/^#mundo-/.test(location.hash)) volver(); });
  document.addEventListener('keydown', (e) => {
    if (!d.open) return; const en = e.target as Element, ficha = en.closest('.hoja'); if (en.matches('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); void ir(actual + (e.key === 'ArrowRight' ? 1 : -1)); }
    else if (!ficha && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) e.preventDefault();
    else if (e.key === ' ' && !en.matches('button, a')) e.preventDefault();
  });
  // la rueda también avanza: un gesto, un mundo
  let junta = 0, ultima = 0, libre = 0;
  d.addEventListener('wheel', (e) => {
    if (e.ctrlKey || (e.target as Element).closest('.hoja')) return; e.preventDefault();
    const ya = performance.now(); if (ya - ultima > 220) junta = 0; ultima = ya; if (ya < libre) return;
    junta += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(junta) > 90 && !d.dataset.llega) { libre = ya + 1500; void ir(actual + Math.sign(junta)); junta = 0; }
  }, { passive: false });
  let x0 = 0, y0 = 0, dedo = false;
  d.addEventListener('pointerdown', (e) => { dedo = e.pointerType === 'touch' && !(e.target as Element).closest('.pieza, .reloj'); x0 = e.clientX; y0 = e.clientY; });
  d.addEventListener('pointerup', (e) => { if (!dedo) return; dedo = false; const dx = e.clientX - x0; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.4) void ir(actual - Math.sign(dx)); });
  d.addEventListener('pointercancel', () => { dedo = false; });

  return { abrir, get abierta() { return d.open; } };
}
