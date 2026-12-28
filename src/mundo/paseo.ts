/**
 * Pasear de lado. Hacia arriba y hacia abajo manda siempre el navegador; esto solo traduce los gestos horizontales
 * (trackpad, arrastrar con el cursor, deslizar el dedo, flechas) al mismo recorrido, así que nunca hay dos posiciones distintas.
 */
import type { Mundo } from './mundo';

export function prepararPaseo(g: { mundo(): Mundo | null; ocupado(): boolean }) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), raiz = document.documentElement, main = document.querySelector<HTMLElement>('main')!;
  let raf = 0, vel = 0, antes = 0;
  const parar = () => { cancelAnimationFrame(raf); raf = 0; vel = 0; };
  /** Cuánto recorrido equivale a mover el paisaje esos pixeles: se proyecta sobre hacia donde va el camino en ese punto. */
  const aRecorrido = (dx: number, dy: number) => { const m = g.mundo()!, t = m.marcha(), k = Math.max(0.55, t.x * t.x + t.y * t.y); return (-dx * t.x + dy * t.y) / k; };
  // al soltar, el paisaje sigue con la velocidad que llevaba la mano y se va frenando; tocarlo lo detiene
  function inercia(ms: number) {
    const m = g.mundo(), dt = Math.min(40, ms - antes); antes = ms; if (!m || g.ocupado() || Math.abs(vel) < 0.02) return parar();
    m.llevar(scrollY + vel * dt); vel *= Math.exp(-dt / 330); raf = requestAnimationFrame(inercia);
  }

  // ---- arrastrar ----
  let mano: { id: number; x: number; y: number; x0: number; va: boolean } | null = null, resto = 0, fue = false, ultimos: { t: number; d: number }[] = [];
  main.addEventListener('pointerdown', (e) => {
    parar(); if (e.button || g.ocupado() || !g.mundo() || (e.target as Element).closest('a, button:not(.toque), input, .nota')) return;
    mano = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, va: false }; ultimos = []; resto = 0;
  });
  addEventListener('pointermove', (e) => {
    if (!mano || e.pointerId !== mano.id) return; const m = g.mundo(); if (!m) return;
    // hasta que no se mueva unos pixeles de lado no se decide que es un arrastre: así un toque sigue siendo un toque
    if (!mano.va) { if (Math.abs(e.clientX - mano.x0) < 6) return; mano.va = true; mano.x = e.clientX; mano.y = e.clientY; raiz.dataset.arrastra = '1'; try { main.setPointerCapture(e.pointerId); } catch { /* el puntero ya se soltó */ } getSelection()?.removeAllRanges(); }
    const d = aRecorrido(e.clientX - mano.x, e.pointerType === 'mouse' ? e.clientY - mano.y : 0); mano.x = e.clientX; mano.y = e.clientY; if (!d) return;
    const tope = raiz.scrollHeight - innerHeight, y = scrollY + d + resto; m.llevar(y); resto = y > 0 && y < tope ? y - Math.round(y) : 0; ultimos.push({ t: e.timeStamp, d }); if (ultimos.length > 8) ultimos.shift();
  }, { passive: true });
  const soltar = (e: PointerEvent) => {
    if (!mano || e.pointerId !== mano.id) return; const va = mano.va; mano = null; if (va) { fue = true; setTimeout(() => { fue = false; }, 0); } delete raiz.dataset.arrastra; if (!va || e.type === 'pointercancel' || quieto.matches) return;
    const r = ultimos.filter((q) => e.timeStamp - q.t < 90); if (r.length < 2) return;
    vel = Math.max(-3.2, Math.min(3.2, r.reduce((a, q) => a + q.d, 0) / Math.max(16, e.timeStamp - r[0].t))); antes = performance.now(); if (!raf) raf = requestAnimationFrame(inercia);
  };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  // un arrastre puede empezar encima de un personaje, y no debe terminar contando como clic
  addEventListener('click', (e) => { if (fue) { e.preventDefault(); e.stopPropagation(); } }, true);
  main.addEventListener('dragstart', (e) => e.preventDefault());

  // ---- trackpad de lado, o rueda con mayúsculas ----
  addEventListener('wheel', (e) => {
    parar(); if (e.ctrlKey || g.ocupado() || !g.mundo() || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); scrollBy({ top: e.deltaX * (e.deltaMode === 1 ? 32 : 1), behavior: 'instant' as ScrollBehavior });
  }, { passive: false });

  // ---- flechas ----
  addEventListener('keydown', (e) => {
    parar(); if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || e.altKey || e.ctrlKey || e.metaKey || g.ocupado() || !g.mundo() || (e.target as Element).closest('input, textarea, select')) return;
    e.preventDefault(); scrollBy({ top: (e.key === 'ArrowRight' ? 1 : -1) * innerHeight * (e.repeat ? 0.22 : 0.45), behavior: quieto.matches || e.repeat ? 'instant' as ScrollBehavior : 'smooth' });
  });
}
