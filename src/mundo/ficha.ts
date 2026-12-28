/** La presentación de cada personaje o pieza: su rincón, la pieza que se puede girar y cómo pedirla. */
import { RAIZ } from '../datos/raiz';
import { PERSONAJES, PIEZAS, pedir, type Ficha } from '../datos/piezas';
import { HABITANTES, type Habitante } from '../datos/habitantes';

const CUADROS = 20, COL = 5, LADO = 460;
// hojas del capullo: 12 cuadros de 400 en 4 columnas, una para los pétalos de atrás y otra para los de adelante
const CAP = { n: 12, col: 4, lado: 400 };
const esHab = (f: Ficha): f is Habitante => 'habitat' in f;
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function prepararFicha(g: { abrir(): void; cerrar(): void }) {
  const d = document.querySelector<HTMLDialogElement>('#ficha')!, q = <T extends Element>(s: string) => d.querySelector<T>(s)!;
  const lienzo = q<HTMLCanvasElement>('.giro'), c = lienzo.getContext('2d')!, nicho = q<HTMLElement>('.nicho'), rango = q<HTMLInputElement>('.hilo-giro input');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let lista: Ficha[] = PERSONAJES, i = 0, vuelta: HTMLImageElement | null = null, quieta: HTMLImageElement | null = null, cuadro = 0, vel = 0, raf = 0, antes = 0, agarrado = false, tocado = false, px = 0;

  // ---- el capullo: abre va de 0 (cerrado con su lazo) a 1 (flor abierta con el habitante sentado encima) ----
  let capullo: [HTMLImageElement, HTMLImageElement] | null = null, abre = 0, quiere = 0, tCap = 0;
  const botonCap = q<HTMLButtonElement>('.boton-capullo'), cambia = q<HTMLButtonElement>('.cambia'), sitio = q<HTMLElement>('.sitio-carta');
  const pintarCapullo = () => {
    const [atras, frente] = capullo!, k = Math.round(suave(0.12, 0.72, abre) * (CAP.n - 1)), abierto = suave(0.1, 0.75, abre), sube = suave(0.42, 1, abre);
    const S = LADO * (1.62 - 0.5 * abierto), x = (LADO - S) / 2 + (abre > 0 && abre < 0.14 ? Math.sin(abre * 160) * 5 : 0), y = LADO * 0.985 - 0.713 * S;
    const capa = (im: HTMLImageElement) => c.drawImage(im, (k % CAP.col) * CAP.lado, Math.floor(k / CAP.col) * CAP.lado, CAP.lado, CAP.lado, x, y, S, S);
    capa(atras);
    if (sube > 0.01) {
      const e = 0.3 + 0.52 * sube + Math.sin(Math.PI * sube) * 0.05, L = LADO * e, base = LADO * 0.985 - (0.15 / 1.36) * S - Math.sin(Math.PI * sube) * LADO * 0.05, n = ((Math.round(cuadro) % CUADROS) + CUADROS) % CUADROS;
      c.globalAlpha = suave(0, 0.25, sube);
      if (vuelta) c.drawImage(vuelta, (n % COL) * LADO, Math.floor(n / COL) * LADO, LADO, LADO, (LADO - L) / 2, base - L * 0.965, L, L);
      else if (quieta) { const h = L * 0.9, w = (h * quieta.width) / quieta.height; c.drawImage(quieta, (LADO - w) / 2, base - h, w, h); }
      c.globalAlpha = 1;
    }
    capa(frente);
  };
  const ponerBoton = () => { botonCap.textContent = quiere ? 'Guardar en el capullo' : 'Abrir el capullo'; nicho.dataset.abierto = String(!!quiere); };
  const abrirCapullo = (v: boolean) => { quiere = v ? 1 : 0; if (quieto.matches) abre = quiere; tCap = v ? 0.25 : 0; ponerBoton(); pintar(); };
  botonCap.addEventListener('click', () => abrirCapullo(!quiere));

  // ---- la tarjeta: se inclina con la mano y se le puede dar vuelta ----
  const ladoCarta = (el: HTMLElement) => {
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--ry', `${((x - 0.5) * 22).toFixed(1)}deg`); el.style.setProperty('--rx', `${((0.5 - y) * 18).toFixed(1)}deg`); el.style.setProperty('--mx', `${(x * 100).toFixed(0)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(0)}%`); });
    el.addEventListener('pointerleave', () => { for (const v of ['--rx', '--ry', '--mx', '--my']) el.style.removeProperty(v); });
  };
  const verCarta = (v: boolean) => {
    const f = lista[i]; if (!esHab(f)) return;
    nicho.dataset.vista = v ? 'carta' : 'capullo'; cambia.textContent = v ? `Ver a ${f.nombre}` : 'Ver su tarjeta';
    if (!v) { sitio.replaceChildren(); return; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'voltea'; b.setAttribute('aria-pressed', 'false');
    const copia = document.querySelector<HTMLElement>(`#album [data-carta='${f.id}']`)!.cloneNode(true) as HTMLElement; for (const im of copia.querySelectorAll('img')) if (im.dataset.src) im.src = im.dataset.src;
    b.append(copia); b.setAttribute('aria-label', `Tarjeta de ${f.nombre}. ${f.corta} Toca para darle vuelta.`); ladoCarta(b);
    b.addEventListener('click', () => { const d2 = b.dataset.dorso !== 'true'; b.dataset.dorso = String(d2); b.setAttribute('aria-pressed', String(d2)); });
    sitio.replaceChildren(b);
  };
  cambia.addEventListener('click', () => { verCarta(nicho.dataset.vista !== 'carta'); if (nicho.dataset.vista === 'capullo' && !quiere) abrirCapullo(true); });

  const pintar = () => {
    c.clearRect(0, 0, LADO, LADO);
    if (capullo) { pintarCapullo(); if (vuelta && (document.activeElement !== rango || !tocado)) rango.value = String(((Math.round(cuadro) % CUADROS) + CUADROS) % CUADROS); return; }
    if (!vuelta) {
      // mientras llega la vuelta completa, la pieza quieta
      if (quieta) { const e = Math.min(LADO / quieta.width, LADO / quieta.height) * 0.86; c.drawImage(quieta, (LADO - quieta.width * e) / 2, LADO * 0.95 - quieta.height * e, quieta.width * e, quieta.height * e); }
      return;
    }
    const n = ((Math.round(cuadro) % CUADROS) + CUADROS) % CUADROS;
    c.drawImage(vuelta, (n % COL) * LADO, Math.floor(n / COL) * LADO, LADO, LADO, 0, 0, LADO, LADO);
    if (document.activeElement !== rango || !tocado) rango.value = String(n);
  };
  const andar = (ms: number) => {
    raf = d.open ? requestAnimationFrame(andar) : 0; const dt = Math.min(0.05, (ms - antes) / 1000); antes = ms;
    if (capullo && abre !== quiere) { if (tCap > 0) tCap -= dt; else { abre = quiere ? Math.min(1, abre + dt / 2.1) : Math.max(0, abre - dt / 1.3); pintar(); } }
    if (agarrado || quieto.matches || (capullo && abre < 0.98)) return;
    vel += ((tocado ? 0 : 3.2) - vel) * (1 - Math.exp(-dt * (tocado ? 3 : 1.2))); if (Math.abs(vel) < 0.02) return;
    const a = Math.round(cuadro); cuadro += vel * dt; if (Math.round(cuadro) !== a) pintar();
  };
  const poner = (f: Ficha, cerrado = false, carta = false) => {
    const t = (s: string, x: string) => { q<HTMLElement>(s).textContent = x; };
    t('.tipo', f.tipo); t('#f-nombre', f.nombre); t('.frase', f.frase); t('.historia', f.historia); t('.precio', f.precio ?? 'Por consultar'); t('.disp', f.disponibilidad);
    q<HTMLAnchorElement>('.boton').href = pedir(f.mensaje); const ver = q<HTMLAnchorElement>('.cuento .suave'); ver.href = f.foto ?? ''; ver.hidden = !f.foto;
    nicho.style.setProperty('--alto', f.ambiente.cielo[0]); nicho.style.setProperty('--bajo', f.ambiente.cielo[1]); nicho.style.setProperty('--suelo', f.ambiente.suelo);
    q('.ambiente').innerHTML = f.ambiente.cosas.map((o) => `<img src="${RAIZ}mundo/dia/${o.t}.webp" alt="" style="left:${o.x}%;bottom:${o.y}%;height:${o.h}%;z-index:${o.z ?? 0}">`).join('');
    q('.racimo').innerHTML = (f.grupo ?? []).map((n, k) => `<img src="${RAIZ}mundo/dia/${n}.webp" alt="" style="--k:${k}">`).join('');
    nicho.dataset.grupo = String(!!f.grupo); vuelta = quieta = capullo = null; cuadro = 0; vel = 0; tocado = false; pintar();
    nicho.dataset.lista = 'false'; const hab = esHab(f) ? f : null; d.dataset.habitat = hab?.habitat ?? ''; cambia.hidden = botonCap.hidden = !hab; q<HTMLElement>('.fila-vive').hidden = !hab; t('.vive', hab?.vive ?? ''); q<HTMLElement>('.muestra').hidden = !hab;
    if (hab) {
      abre = 0; quiere = 0; verCarta(carta); ponerBoton();
      const par = ['atras', 'frente'].map((x) => { const im = new Image(); im.src = `${RAIZ}mundo/vueltas/cap-${hab.habitat}-${x}.webp`; return im; }) as [HTMLImageElement, HTMLImageElement];
      Promise.all(par.map((x) => x.decode())).then(() => { if (lista[i] !== f) return; capullo = par; nicho.dataset.lista = 'true'; if (!cerrado) abrirCapullo(true); pintar(); }).catch(() => {});
    } else { nicho.dataset.vista = ''; sitio.replaceChildren(); }
    if (!f.grupo) { const im = new Image(); im.src = `${RAIZ}mundo/dia/${lista === PERSONAJES ? 'p' : hab ? 'h' : 'c'}-${f.id}.webp`; im.decode().then(() => { if (lista[i] === f && !vuelta) { quieta = im; pintar(); if (nicho.dataset.lista === 'false') nicho.dataset.lista = 'quieta'; } }).catch(() => {}); }
    if (f.vuelta) { const im = new Image(); im.src = `${RAIZ}mundo/vueltas/${f.vuelta}.webp`; im.decode().then(() => { if (lista[i] === f) { vuelta = im; pintar(); nicho.dataset.lista = 'true'; } }).catch(() => {}); }
    q<HTMLElement>('.cuento').animate(quieto.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
  };
  const mover = (k: number) => { const carta = nicho.dataset.vista === 'carta'; i = (i + k + lista.length) % lista.length; poner(lista[i], false, carta); };

  nicho.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('label, button') || !vuelta) return; if (capullo && !quiere) return abrirCapullo(true); agarrado = tocado = true; px = e.clientX; vel = 0; nicho.setPointerCapture(e.pointerId); });
  nicho.addEventListener('pointermove', (e) => { if (!agarrado) return; const dx = e.clientX - px; px = e.clientX; const k = (dx / nicho.clientWidth) * CUADROS * 1.15; cuadro += k; vel = vel * 0.6 + k * 60 * 0.4; pintar(); });
  for (const ev of ['pointerup', 'pointercancel'] as const) nicho.addEventListener(ev, () => { agarrado = false; vel = Math.max(-26, Math.min(26, vel)); });
  rango.addEventListener('input', () => { tocado = true; vel = 0; cuadro = Number(rango.value); pintar(); });
  q('.ant').addEventListener('click', () => mover(-1)); q('.sig').addEventListener('click', () => mover(1));
  const cerrar = () => { if (!d.open || d.dataset.sale) return; d.dataset.sale = '1'; setTimeout(() => { delete d.dataset.sale; d.close(); }, quieto.matches ? 0 : 240); };
  q('.cerrar').addEventListener('click', cerrar);
  d.addEventListener('click', (e) => { if (e.target === d) cerrar(); });
  d.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(); });
  d.addEventListener('close', () => { cancelAnimationFrame(raf); g.cerrar(); });

  const vistas = new Set<string>();
  return {
    /** Adelanta las imágenes de una ficha cuando su pieza ya está a la vista. */
    adelantar(id: string) {
      const f = (id.startsWith('p:') ? PERSONAJES : id.startsWith('c:') ? PIEZAS : id.startsWith('h:') ? HABITANTES : [] as Ficha[]).find((x) => x.id === id.slice(2)); if (!f || vistas.has(id)) return; vistas.add(id);
      for (const n of [`${id[0]}-${f.id}`, ...f.ambiente.cosas.map((o) => o.t), ...(f.grupo ?? [])]) if ((n !== 'c-bolitas') && !vistas.has(n)) { vistas.add(n); new Image().src = `${RAIZ}mundo/dia/${n}.webp`; }
    },
    abrir(id: string, desde: HTMLElement) {
      const k = id.slice(2); lista = id.startsWith('p:') ? PERSONAJES : 'hqn'.includes(id[0]) ? HABITANTES : PIEZAS; i = Math.max(0, lista.findIndex((f) => f.id === k));
      const r = desde.getBoundingClientRect(); d.style.setProperty('--ox', `${r.left + r.width / 2}px`); d.style.setProperty('--oy', `${r.top + r.height / 2}px`);
      // tocar al habitante lo saca del capullo; tocar el capullo lo muestra cerrado, para abrirlo uno mismo
      poner(lista[i], id[0] === 'q', id[0] === 'n'); d.showModal(); g.abrir(); antes = performance.now(); raf = requestAnimationFrame(andar);
    },
  };
}
