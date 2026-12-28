/** El catálogo del atril. Grande: un libro con hojas de dos caras que se pasan con la mano, las cintas o las flechas.
 *  En el teléfono: las mismas páginas en una tira que se desliza con el gesto propio del navegador. */
import { RAIZ } from '../datos/raiz';
import { ARTICULOS, CAPITULOS, ORDEN } from '../datos/catalogo';
import { pedir } from '../datos/piezas';

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function prepararCatalogo(g: { abrir(): void; cerrar(): void; visitar(id: string): void; irA(toque: string): void }) {
  const d = document.querySelector<HTMLDialogElement>('#catalogo')!, q = <T extends HTMLElement>(s: string, r: ParentNode = d) => r.querySelector<T>(s)!, todos = <T extends HTMLElement>(s: string, r: ParentNode = d) => [...r.querySelectorAll<T>(s)];
  const libro = q('.libro'), hojas = todos('.hoja-l'), caras = todos('.cara-l:not(.c-blanca)'), cintas = todos<HTMLButtonElement>('.cintas button'), ant = q<HTMLButtonElement>('.hoja-ant'), sig = q<HTMLButtonElement>('.hoja-sig'), donde = q('.donde');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), grande = matchMedia('(min-width: 900px) and (min-height: 540px)');
  const N = hojas.length, ULTIMA = caras.length - 1, MS = 780;
  let k = 0, pag = 0, turno = 0, limpia = 0, desde: HTMLElement | null = null, saliendo = false;

  // ---- fotos: solo las de las páginas que se ven y las que siguen ----
  function cargar(de: number, a: number) { for (const c of caras.slice(Math.max(0, de), a + 1)) for (const im of todos<HTMLImageElement>('img[data-src]', c)) { im.src = im.dataset.src!; delete im.dataset.src; } }

  function marcar() {
    const vistas = grande.matches ? (k ? [2 * k - 1, 2 * k] : [0]) : [pag], cap = vistas.map((f) => caras[f]?.dataset.cap).findLast(Boolean), nombre = CAPITULOS.find((c) => c.id === cap)?.nombre;
    for (const b of cintas) b.dataset.cap === cap ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    const p = vistas.filter((f) => f > 0 && f <= ULTIMA); donde.textContent = !p.length ? 'Portada' : `${p.length > 1 ? `Páginas ${p[0]} y ${p[1]}` : `Página ${p[0]}`}${nombre ? `: ${nombre}` : ''}`;
    ant.disabled = grande.matches ? k <= 1 : pag === 0; sig.disabled = grande.matches ? k >= N - 1 : pag >= ULTIMA;
    if (!grande.matches && cap) { const b = cintas.find((x) => x.dataset.cap === cap)!, t = b.parentElement!; if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto.matches ? 'auto' : 'smooth' }); }
  }

  // ---- libro: k es cuántas hojas ya se pasaron ----
  const cerca = (i: number) => i >= k - 2 && i <= k + 1;
  function ordenar() { hojas.forEach((h, i) => { h.hidden = !cerca(i); h.style.setProperty('--z', String(i < k ? i : N - i)); }); }
  function inertes() { for (const c of caras) { const f = Number(c.dataset.f); c.inert = grande.matches && !(f === 2 * k - 1 || f === 2 * k); } }
  function pasar(nuevo: number, quietas = quieto.matches) {
    const a = k; k = Math.min(N - 1, Math.max(0, nuevo)); cargar(2 * k - 3, 2 * k + 3); libro.dataset.cerrado = String(k === 0); marcar(); inertes();
    // de un salto largo solo vuelan la hoja que se ve y la que llega; las de en medio ya van pegadas a ellas
    const vuelan = quietas || a === k ? [] : a < k ? [...new Set([a, k - 1])] : [...new Set([a - 1, k])];
    hojas.forEach((h, i) => {
      const va = vuelan.indexOf(i); if (h.dataset.pasada === String(i < k)) return;
      if (va < 0) h.style.transition = 'none'; else { h.hidden = false; h.style.transition = ''; h.style.setProperty('--tarda', `${va * 0.09}s`); void h.offsetWidth; for (const s of todos('.sombra', h)) s.animate([{ opacity: 0 }, { opacity: 0.8 }, { opacity: 0 }], { duration: MS, delay: va * 90 }); }
      h.style.transform = ''; h.style.setProperty('--z', String(i < k ? i : N - i)); h.dataset.pasada = String(i < k);
      if (va < 0) { void h.offsetWidth; h.style.transition = ''; }
    });
    for (const i of [k - 1, k, a - 1, a]) if (hojas[i]) hojas[i].hidden = false;
    clearTimeout(limpia); if (quietas) ordenar(); else limpia = window.setTimeout(ordenar, MS + 140);
  }

  // ---- tira: la página la decide el desplazamiento ----
  const alto = (f: number) => caras[f].offsetLeft - libro.offsetLeft;
  let pide = 0;
  libro.addEventListener('scroll', () => { if (pide || grande.matches) return; pide = requestAnimationFrame(() => { pide = 0; const p = Math.min(ULTIMA, Math.round(libro.scrollLeft / Math.max(1, libro.clientWidth))); if (p !== pag) { pag = p; cargar(p - 1, p + 2); marcar(); } }); }, { passive: true });

  function ir(f: number, quietas = quieto.matches) {
    if (grande.matches) return pasar(Math.ceil(f / 2), quietas);
    const lejos = Math.abs(f - pag) > 2; cargar(f - 1, f + 2); libro.scrollTo({ left: f * libro.clientWidth, behavior: quietas || lejos ? 'instant' : 'smooth' });
  }
  const mover = (s: 1 | -1) => (grande.matches ? (s < 0 && k <= 1 ? undefined : pasar(k + s)) : ir(Math.min(ULTIMA, Math.max(0, pag + s))));
  ant.addEventListener('click', () => mover(-1)); sig.addEventListener('click', () => mover(1));
  grande.addEventListener('change', () => { if (!d.open) return; const f = grande.matches ? pag : Math.min(ULTIMA, 2 * k); requestAnimationFrame(() => { inertes(); if (!grande.matches) for (const h of hojas) h.style.transform = ''; ir(f, true); pag = f; marcar(); }); });

  // ---- pasar la hoja con la mano: sigue al dedo y al soltar cae para el lado que llevaba ----
  let mano: { id: number; x: number; t: number; v: number; ult: number; s: 1 | -1; h: HTMLElement | null; g: number } | null = null, arrastro = false;
  libro.addEventListener('pointerdown', (e) => { if (!grande.matches || !e.isPrimary || e.button || k === 0) return; mano = { id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0, ult: e.clientX, s: 1, h: null, g: 0 }; });
  libro.addEventListener('pointermove', (e) => {
    const m = mano; if (!m || e.pointerId !== m.id) return; const dx = e.clientX - m.x;
    if (!m.h) {
      if (Math.abs(dx) < 8) return; m.s = dx < 0 ? 1 : -1; const i = m.s > 0 ? k : k - 1; if ((m.s > 0 && k >= N - 1) || (m.s < 0 && k <= 1)) { mano = null; return; }
      m.h = hojas[i]; for (const j of [i - 1, i, i + 1]) if (hojas[j]) hojas[j].hidden = false; clearTimeout(limpia); m.h.style.transition = 'none'; m.h.style.setProperty('--tarda', '0s'); libro.setPointerCapture(e.pointerId); arrastro = true;
    }
    const dt = e.timeStamp - m.t; if (dt > 4) { m.v = m.v * 0.6 + ((e.clientX - m.ult) / dt) * 0.4; m.t = e.timeStamp; m.ult = e.clientX; }
    const a = Math.min(1, Math.max(0, (-dx * m.s) / (libro.clientWidth * 0.62))); m.g = a; m.h.style.transform = `translateZ(${N}px) rotateY(${m.s > 0 ? -180 * a : -180 + 180 * a}deg)`;
  });
  const soltar = (e: PointerEvent) => {
    const m = mano; if (!m || e.pointerId !== m.id) return; mano = null; if (!m.h) return; setTimeout(() => { arrastro = false; }, 0);
    m.h.style.transition = ''; void m.h.offsetWidth;
    if (e.type === 'pointerup' && (m.g > 0.38 || -m.v * m.s > 0.45)) pasar(k + m.s); else { m.h.style.transform = ''; clearTimeout(limpia); limpia = window.setTimeout(ordenar, MS + 60); }
  };
  libro.addEventListener('pointerup', soltar); libro.addEventListener('pointercancel', soltar);
  libro.addEventListener('dragstart', (e) => e.preventDefault());
  let junta = 0, libre = 0;
  d.addEventListener('wheel', (e) => { if (!grande.matches || e.ctrlKey || !detalle.hidden) return; e.preventDefault(); const ya = performance.now(); if (ya < libre) return; junta += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(junta) > 60) { libre = ya + 520; mover(junta > 0 ? 1 : -1); junta = 0; } }, { passive: false });

  // ---- una pieza de cerca: la foto crece desde su lugar en la página ----
  const detalle = q('.detalle'), figura = q('.grande'), foto = q<HTMLImageElement>('.grande img'), otras = q('.otras');
  let pieza = -1, tarjeta: HTMLElement | null = null;
  const boton = (texto: string, al: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = texto; b.addEventListener('click', al); return b; };
  function verFoto(src: string, chica: string, w: number, h: number, alt: string) {
    figura.style.setProperty('--a', String(w / h)); foto.alt = alt; foto.src = chica;
    if (src !== chica) { const im = new Image(); im.src = src; im.decode().then(() => { if (foto.src === new URL(chica, location.href).href) foto.src = src; }).catch(() => {}); }
  }
  function poner(i: number) {
    pieza = (i + ORDEN.length) % ORDEN.length; const a = ARTICULOS[ORDEN[pieza]], t = (s: string, x: string) => { q(s, detalle).textContent = x; };
    tarjeta = q(`[data-articulo='${a.id}']`); const im = q<HTMLImageElement>('img', tarjeta), W = Number(im.getAttribute('width')), H = Number(im.getAttribute('height'));
    t('.tipo', a.tipo); t('#d-nombre', a.nombre); t('.detalles', a.detalles); t('.pie-pieza', a.pie ?? ''); t('.precio', a.precio ?? 'Por consultar'); t('.disp', a.disponibilidad);
    q<HTMLAnchorElement>('.boton', detalle).href = pedir(a.mensaje); q<HTMLAnchorElement>('.suave', detalle).href = a.instagram;
    figura.classList.toggle('recorte', !!a.recorte); otras.replaceChildren();
    if (a.recorte) { const s = `${RAIZ}mundo/dia/${a.recorte}.webp`; verFoto(s, s, W, H, im.alt); }
    else {
      verFoto(`${RAIZ}fotos/${a.fotos[0].archivo}.webp`, `${RAIZ}fotos/m/${a.fotos[0].archivo}.webp`, W, H, a.fotos[0].alt);
      if (a.fotos.length > 1) otras.append(...a.fotos.map((f, n) => { const b = boton('', () => { const m = q<HTMLImageElement>('img', b); verFoto(`${RAIZ}fotos/${f.archivo}.webp`, `${RAIZ}fotos/m/${f.archivo}.webp`, m.naturalWidth || W, m.naturalHeight || H, f.alt); for (const o of otras.children) o.setAttribute('aria-pressed', String(o === b)); }); b.innerHTML = `<img src="${RAIZ}fotos/m/${f.archivo}.webp" alt="">`; b.setAttribute('aria-label', `Foto ${n + 1}: ${f.alt}`); b.setAttribute('aria-pressed', String(!n)); return b; }));
    }
    const v = q('.visitas', detalle), uno = a.mundos?.length === 1; v.replaceChildren(...(a.mundos ?? []).map((m) => boton(uno ? 'Ver en su rincón' : `Visitar a ${m.nombre}`, () => void salir(() => g.visitar(m.id)))));
    if (!a.mundos && a.toque) v.replaceChildren(boton('Ver en el mundo', () => void salir(() => g.irA(a.toque!))));
    q('.pliego', detalle).scrollTop = 0;
  }
  function volar(ida: boolean) {
    if (quieto.matches || !tarjeta) return; const r = q('.foto', tarjeta).getBoundingClientRect(), f = figura.getBoundingClientRect(); if (!r.width || !f.width || r.right < 0 || r.left > innerWidth) return;
    const chica = { transform: `translate(${r.left - f.left}px, ${r.top - f.top}px) scale(${r.width / f.width})` };
    figura.animate(ida ? [chica, { transform: 'none' }] : [{ transform: 'none' }, chica], { duration: ida ? 440 : 230, easing: ida ? 'cubic-bezier(.32,.72,0,1)' : 'cubic-bezier(.4,0,.8,.5)', fill: ida ? 'none' : 'forwards' });
  }
  function ver(id: string) { for (const a of figura.getAnimations()) a.cancel(); delete detalle.dataset.va; detalle.hidden = false; poner(ORDEN.indexOf(id)); volar(true); q('#d-nombre', detalle).focus({ preventScroll: true }); }
  let guarda = 0;
  function guardar() {
    if (detalle.hidden || detalle.dataset.va) return; const f = Number(tarjeta?.closest<HTMLElement>('.cara-l')?.dataset.f); ir(f, true); volar(false); detalle.dataset.va = '1'; const t = tarjeta; t?.focus({ preventScroll: true }); clearTimeout(guarda);
    guarda = window.setTimeout(() => { if (!detalle.dataset.va) return; detalle.hidden = true; delete detalle.dataset.va; for (const a of figura.getAnimations()) a.cancel(); }, quieto.matches ? 0 : 225);
  }
  q('.p-ant').addEventListener('click', () => poner(pieza - 1)); q('.p-sig').addEventListener('click', () => poner(pieza + 1));

  // ---- abrir y cerrar ----
  async function abrir(de?: HTMLElement | null) {
    if (d.open) return; const mio = ++turno, vuelve = k > 0 || pag > 0; desde = de ?? null; saliendo = false; g.abrir(); if (location.hash !== '#catalogo') history.pushState({ catalogo: true }, '', '#catalogo');
    delete d.dataset.sale; detalle.hidden = true; d.showModal(); cargar(0, 3); inertes();
    if (vuelve) { ir(grande.matches ? Math.max(1, 2 * k - 1) : pag, true); } else if (grande.matches) { pasar(0, true); } else { libro.scrollTo({ left: 0, behavior: 'instant' }); }
    marcar(); (grande.matches && vuelve ? sig : q('.cubierta')).focus({ preventScroll: true });
    if (quieto.matches) { if (!vuelve) ir(1, true); return; }
    // el libro sale del atril; la portada se alcanza a leer y se abre sola
    const r = de?.getBoundingClientRect(), x = r && r.width ? r.left + r.width / 2 - innerWidth / 2 : 0, y = r && r.width ? r.top + r.height / 2 - innerHeight / 2 : innerHeight * 0.2;
    q('.mesa').animate([{ opacity: 0, transform: `translate(${x * 0.6}px, ${y * 0.6}px) scale(.5)` }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
    if (vuelve) return; await espera(980); if (mio === turno && d.open && k === 0 && pag === 0 && !libro.matches(':active')) ir(1);
  }
  async function salir(luego?: () => void, porHistoria = false) {
    if (saliendo) return; saliendo = true; turno++; const mia = !porHistoria && history.state?.catalogo;
    if (luego || (!mia && !porHistoria && location.hash === '#catalogo')) history.replaceState(null, '', location.pathname + location.search);
    if (d.open) { d.dataset.sale = '1'; await espera(quieto.matches ? 0 : 220); d.close(); } delete d.dataset.sale; detalle.hidden = true; saliendo = false; g.cerrar();
    if (luego) return luego(); if (mia) history.back(); desde?.focus({ preventScroll: true });
  }
  addEventListener('popstate', () => { if (location.hash === '#catalogo') void abrir(); else if (d.open) void salir(undefined, true); });
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (!detalle.hidden) guardar(); else void salir(); });
  d.addEventListener('close', () => { if (!saliendo && !d.open) void salir(); });
  d.addEventListener('click', (e) => {
    if (arrastro) { e.preventDefault(); return; } const el = e.target as HTMLElement, b = el.closest('button');
    if (!b) { if (el === detalle) guardar(); else if (el === q('.mesa')) void salir(); return; }
    if (b.matches('.volver')) void salir(); else if (b.matches('.cerrar')) guardar(); else if (b.matches('.cubierta')) ir(1); else if (b.dataset.cara) ir(Number(b.dataset.cara)); else if (b.dataset.articulo) ver(b.dataset.articulo);
  });
  // la hoja que se fue se lleva el foco: las flechas se escuchan en toda la página mientras el libro está abierto
  document.addEventListener('keydown', (e) => { if (!d.open) return; const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!s) return; e.preventDefault(); if (!detalle.hidden) poner(pieza + s); else if (k === 0 && grande.matches) ir(1); else mover(s); });

  return { abrir, adelantar: () => cargar(0, 3), get abierto() { return d.open; } };
}
