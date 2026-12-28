// Pasa los renders de arte/salida a WebP y arma src/datos/atlas.json con las medidas de cada pieza.
// Dos tamaños: completo para computadora y reducido (carpeta m/) para teléfonos.
import sharp from 'sharp';
import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';

const DE = 'arte/salida/', A = 'public/mundo/', MOVIL = 0.56;
await Promise.all([mkdir(A + 'm', { recursive: true }), mkdir(A + 'vueltas', { recursive: true }), mkdir(A + 'dia', { recursive: true })]);
const nombres = (await readdir(DE)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((n) => !n.includes('junta')).sort();
const nuevo = async (de, a) => { try { return (await stat(de)).mtimeMs > (await stat(a)).mtimeMs; } catch { return true; } };
const atlas = {};

const hacer = async (n) => {
  const m = JSON.parse(await readFile(`${DE}${n}.json`, 'utf8'));
  // letras: la cuarta fila es el orden en que se tejen; muñecos recortados (m-): su relieve
  const letra = n.startsWith('l-'), filas = letra || m.r ? 4 : 3;
  // h: alto en pixeles de la version completa; el motor decide con eso cual version hace falta
  atlas[n] = { h: m.h, a: +(m.w / m.h).toFixed(4), t: +(m.h / m.u).toFixed(4), x: m.ax, y: +(1 - m.ay).toFixed(4), ...(m.px === undefined ? {} : { px: m.px, py: +(1 - m.py).toFixed(4) }), ...(filas === 4 ? { f: 4 } : {}), ...(m.r ? { r: 1 } : {}) };
  if (!(await nuevo(`${DE}${n}.png`, `${A}${n}.webp`))) return;
  for (const [dir, k] of [['', 1], ['m/', MOVIL]]) {
    const w = Math.round(m.w * k), h = Math.round(m.h * k);
    await sharp(`${DE}${n}.png`).resize(w, h).webp({ quality: 80, alphaQuality: 88, effort: 5 }).toFile(`${A}${dir}${n}.webp`);
    // el mapa de luz va a menos resolución, salvo las letras: su orden de tejido necesita nitidez
    const kl = letra ? 1 : 0.62;
    await sharp(`${DE}${n}.luz.png`).resize(Math.round(w * kl), Math.round(h * kl) * filas, { fit: 'fill' }).webp({ quality: 72, effort: 5 }).toFile(`${A}${dir}${n}.luz.webp`);
  }
};
// Versión ya iluminada de día, para las fichas y para quien no tenga WebGL: misma fórmula que el motor.
const AL_DIA = /^(m-|p-|c-|b-|ml-|montes|colinas|prado|nube|pino|arbol|arbusto|hongo|piedras|margarita|mata|helecho|luna|destello|canasta|frasco|a-medias|cuaderno|sakura-a|h-|cap-|carta|casita-|puente|flor-|juncos|el-|corredor|mesita|maceta|catalogo|cumbre|exhibidor|campanilla|fogata|cojin|glicinia|risco|nenufar|mariposa)/;
const lin = Float32Array.from({ length: 256 }, (_, i) => { const x = i / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
const bakar = async (n, nombre = n) => {
  const salida = `${A}dia/${nombre}.webp`;
  if (!AL_DIA.test(n) || !(await nuevo(`${DE}${n}.png`, salida))) return;
  const alto = 520, im = sharp(`${DE}${n}.png`).ensureAlpha(), meta = await im.metadata(), h = Math.min(alto, meta.height), w = Math.round((meta.width * h) / meta.height);
  const [c, l] = await Promise.all([im.resize(w, h).raw().toBuffer(), sharp(`${DE}${n}.luz.png`).extractChannel(0).extract({ left: 0, top: 0, width: meta.width, height: meta.height }).resize(w, h).raw().toBuffer()]);
  for (let i = 0; i < w * h; i++) {
    const v = l[i] / 255, r = v * v * 8;
    for (let k = 0; k < 3; k++) { let x = lin[c[i * 4 + k]] * ([0.72, 0.8, 0.88][k] + [0.92, 0.84, 0.68][k] * r); x = ((x * (1 + x / 4)) / (1 + x)) * 1.25; c[i * 4 + k] = 255 * Math.min(1, x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055); }
  }
  await sharp(c, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 80, alphaQuality: 88, effort: 5 }).toFile(salida);
};
const cola = [...nombres];
await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) { const n = cola.shift(); await hacer(n); await bakar(n); } }));

// Doña Elena va por partes; para las fichas se guarda también completa
if ((await readdir(DE)).includes('el-junta.png')) await bakar('el-junta', 'elena');

for (const f of (await readdir(DE)).filter((f) => /^v-.*\.png$/.test(f))) {
  const a = `${A}vueltas/${f.slice(2, -4)}.webp`;
  if (await nuevo(DE + f, a)) await sharp(DE + f).webp({ quality: 78, alphaQuality: 80, effort: 5 }).toFile(a);
}
const orden = Object.fromEntries(Object.entries(atlas).sort(([a], [b]) => a.localeCompare(b)));
await writeFile('src/datos/atlas.json', '{\n' + Object.entries(orden).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
console.log(nombres.length, 'piezas');
