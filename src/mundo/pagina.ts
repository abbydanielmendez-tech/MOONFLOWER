import { abrirMundo, type Mundo } from './mundo';
import { prepararFicha } from './ficha';
import { prepararCatalogo } from './catalogo';
import { prepararVisita } from './viaje';
import { prepararPaseo } from './paseo';
import { SECCIONES } from './escena';

const $ = <T extends Element>(q: string, r: ParentNode = document) => r.querySelector<T>(q)!;
const $$ = <T extends Element>(q: string, r: ParentNode = document) => [...r.querySelectorAll<T>(q)];
const raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

const toques = new Map($$<HTMLElement>('.toque').map((b) => [Number(b.dataset.i), b]));
const textos = $$<HTMLElement>('.texto[data-de]').map((el) => ({ el, de: Number(el.dataset.de), a: Number(el.dataset.a), v: false }));
const enlaces = $$<HTMLAnchorElement>('nav a[data-zona]');
// dónde conviene pararse al llegar a cada zona
const PARADA: Record<string, number> = { jardin: 0, lago: 5.5, valle: 12.4, personajes: 14.4, montana: 21.9, moonlight: 32.6, elena: 35.2, lila: 39.6, colecciones: 42.6, historia: 48.9 };
const DESDE: [string, number][] = [['historia', 47.3], ['colecciones', 41.7], ['lila', 37.2], ['elena', 34.4], ['moonlight', 31.3], ['montana', 19.9], ['personajes', 13.4], ['valle', 10.2], ['lago', 3.6], ['jardin', -9]];
const FINAL = SECCIONES.reduce((a, [, h]) => a + h, 0) - 1.2;
let mundo: Mundo | null = null, zona = '', nocheAntes = -1;

// los títulos aparecen palabra por palabra, como si se fueran tejiendo
for (const h of $$<HTMLElement>('.texto h2, .texto h3, .paso h3, .presenta h2')) {
  const palabras = h.textContent!.trim().split(/\s+/); h.setAttribute('aria-label', palabras.join(' ')); let n = 0;
  h.innerHTML = palabras.map((p) => `<span class="pal" aria-hidden="true">${[...p].map((c) => `<i style="--n:${n++}">${c}</i>`).join('')}</span>`).join(' ');
}

const album = $<HTMLDialogElement>('#album');
const ficha = prepararFicha({ abrir: () => mundo?.pausar(true), cerrar: () => { if (!album.open) mundo?.pausar(false); } });

// ---- álbum de tarjetas ----
function abrirAlbum() { for (const i of $$<HTMLImageElement>('img[data-src]', album)) if (!i.src) i.src = i.dataset.src!; album.showModal(); mundo?.pausar(true); }
function cerrarAlbum() { if (!album.open || album.dataset.sale) return; album.dataset.sale = '1'; setTimeout(() => { delete album.dataset.sale; album.close(); }, quieto.matches ? 0 : 240); }
album.addEventListener('close', () => mundo?.pausar(false)); album.addEventListener('cancel', (e) => { e.preventDefault(); cerrarAlbum(); });
album.addEventListener('click', (e) => { const el = e.target as Element, b = el.closest<HTMLElement>('[data-abre]'); if (b) ficha.abrir('n:' + b.dataset.abre, b); else if (el === album || el.closest('.cerrar')) cerrarAlbum(); });
for (const b of $$<HTMLElement>('[data-album]')) b.addEventListener('click', abrirAlbum);

const visita = prepararVisita({ mundo: () => mundo, toque: (id) => [...toques.values()].find((b) => b.dataset.id === id && b.dataset.eco === undefined) });

const catalogo = prepararCatalogo({
  abrir: () => { cerrarNotas(); mundo?.pausar(true); }, cerrar: () => mundo?.pausar(false),
  visitar: (id) => void visita.abrir(id, 'paisaje'),
  irA: async (id) => { const t = [...toques].find(([, b]) => b.dataset.id === id && b.dataset.eco === undefined); if (!t) return; if (mundo) await ir(mundo.alturaDe(t[0])); else t[1].scrollIntoView({ block: 'center' }); t[1].focus({ preventScroll: true }); },
});
for (const b of $$<HTMLElement>('[data-catalogo]')) b.addEventListener('click', () => void catalogo.abrir(b));

function cuadro(s: number, _hora: number, noche: number) {
  for (const t of textos) { const v = s >= t.de && s <= t.a; if (v !== t.v) { t.v = v; t.el.dataset.visible = String(v); } }
  if (Math.abs(noche - nocheAntes) > 0.01) { nocheAntes = noche; const k = noche > 0.42 ? 1 : 0; if (raiz.dataset.noche !== String(k)) raiz.dataset.noche = String(k); }
  const z = DESDE.find(([, d]) => s >= d)![0];
  if (z !== zona) { zona = z; raiz.dataset.zona = z; for (const a of enlaces) a.dataset.zona === z ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); if (z !== 'moonlight' && z !== 'elena') cerrarNotas(); else setTimeout(catalogo.adelantar, 1500); }
}

/** Va a una altura: cerca, caminando; lejos, con un velo tejido de por medio para no marear ni cortar de golpe. */
async function ir(px: number) {
  if (!mundo) return scrollTo({ top: px });
  if (quieto.matches) return mundo.saltar(px);
  if (Math.abs(px - scrollY) < innerHeight * 2.6) return scrollTo({ top: px, behavior: 'smooth' });
  raiz.dataset.velo = 'cierra';
  await Promise.all([espera(620), mundo.preparar(px)]);
  mundo.saltar(px); await espera(160);
  raiz.dataset.velo = 'abre'; await espera(800); delete raiz.dataset.velo;
}

// ---- menú ----
const boton = $<HTMLButtonElement>('.abre-menu'), menu = $<HTMLElement>('#menu');
const menuAbierto = (v: boolean) => { boton.setAttribute('aria-expanded', String(v)); menu.dataset.abierto = String(v); };
boton.addEventListener('click', () => menuAbierto(boton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!(e.target as Element).closest('.barra')) menuAbierto(false);
  if (!a || !mundo) return;
  const id = a.hash.slice(1); if (!(id in PARADA)) return;
  e.preventDefault(); menuAbierto(false); history.replaceState(null, '', a.hash);
  ir(mundo.altura(PARADA[id]));
});

// ---- pasear: de lado, con la mano o con las flechas; hacia arriba y abajo manda el navegador ----
prepararPaseo({ mundo: () => mundo, ocupado: () => !!document.querySelector('dialog[open]') || !!raiz.dataset.velo });

// ---- hora ----
$('.reloj').addEventListener('change', (e) => { const v = (e.target as HTMLInputElement).value; mundo?.fijarHora(v === 'auto' ? null : Number(v)); });

// ---- objetos y personajes ----
const notas = $$<HTMLElement>('.nota');
function cerrarNotas() { for (const n of notas) n.hidden = true; for (const b of toques.values()) if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', 'false'); }
for (const [i, b] of toques) {
  const id = b.dataset.id!;
  b.addEventListener('click', () => {
    if (id === 'a:album') return abrirAlbum();
    if (id === 't:catalogo') return void catalogo.abrir(b);
    if (id.startsWith('m:')) return void visita.abrir(id.slice(2), 'paisaje');
    if (!id.startsWith('t:')) return ficha.abrir(id, b);
    const n = document.getElementById(b.getAttribute('aria-controls')!)!, abierta = n.hidden; cerrarNotas();
    n.hidden = !abierta; b.setAttribute('aria-expanded', String(abierta));
  });
  // las imágenes de su ficha se piden cuando alguien muestra interés, no por pasar cerca
  b.addEventListener('pointerenter', () => { mundo?.encima(i); ficha.adelantar(id); }); b.addEventListener('pointerleave', () => mundo?.encima(-1));
  b.addEventListener('focus', () => { mundo?.encima(i); if (!mundo || !b.matches(':focus-visible')) return; const r = b.getBoundingClientRect(), x = (r.left + r.width / 2) / innerWidth; if (b.dataset.cerca === 'false' || x < 0.16 || x > 0.84) ir(mundo.alturaDe(i)); });
  b.addEventListener('blur', () => mundo?.encima(-1));
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { cerrarNotas(); menuAbierto(false); } });
// con teclado: si un enlace vive en un texto que todavía no toca, el mundo va hasta él
document.addEventListener('focusin', (e) => { const t = textos.find((x) => x.el.contains(e.target as Node)); if (mundo && t && !t.v) ir(mundo.altura(Math.min(FINAL, Math.max(0, t.de) + 0.35))); });

// ---- arranque ----
const cargando = $<HTMLElement>('#cargando');
// un enlace como /#mundo-kuromi abre directo ese mundo
const pedido = /^#mundo-(.+)/.exec(location.hash)?.[1];
function plano() {
  raiz.classList.add('plano'); cargando.remove();
  for (const i of $$<HTMLImageElement>('img[data-src]')) { i.loading = 'lazy'; i.src = i.dataset.src!; }
}
try {
  mundo = abrirMundo($<HTMLCanvasElement>('#mundo'), toques, $$<HTMLElement>('.paso'), {
    avance: (p) => cargando.style.setProperty('--p', String(p)),
    listo: async () => { if (pedido) await visita.abrir(pedido, 'enlace'); if (location.hash === '#catalogo') void catalogo.abrir($('[data-catalogo]')); await mundo?.dibujado(); raiz.classList.add('listo'); setTimeout(() => cargando.remove(), 1400); },
    cuadro,
  });
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).mundo = mundo;
  const h = location.hash === '#catalogo' ? 'moonlight' : location.hash.slice(1); if (h in PARADA) {
    // el navegador también salta solo al inicio de la sección: con este margen cae justo en la parada buena
    const px = mundo.altura(PARADA[h]), sec = document.getElementById(h)!; sec.style.scrollMarginTop = `${sec.offsetTop - px}px`;
    history.scrollRestoration = 'manual'; mundo.saltar(px);
  }
} catch (e) { console.warn('Moonflower sin WebGL:', e); plano(); }
