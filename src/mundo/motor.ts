/**
 * Motor del mundo: planos con profundidad en WebGL2.
 * Cada pieza trae su color bajo el cielo y un mapa con tres luces (sol alto, sol bajo, luna o lámpara);
 * aquí se suman según la hora, así que el cambio de luz es continuo. La unidad es el alto de la pantalla.
 */
import { RAIZ } from '../datos/raiz';
import atlas from '../datos/atlas.json';

export type Medida = { /** alto en píxeles de la versión completa */ h: number; a: number; t: number; x: number; y: number; px?: number; py?: number; f?: number; /** trae relieve: gira un poquito con el cursor */ r?: number };
export const ATLAS = atlas as unknown as Record<string, Medida>;
export type RGB = [number, number, number];

export interface Luz {
  cielo: RGB; alto: RGB; bajo: RGB; luna: RGB;
  cenit: RGB; medio: RGB; horizonte: RGB; niebla: RGB;
  estrellas: number; sombra: [number, number, number]; sol: [number, number]; brilloSol: RGB; esLuna?: boolean;
}
export interface Dibujo {
  tex: string; x: number; y: number; alto: number;
  giro?: number; viento?: number; niebla?: number; borroso?: number; espejo?: boolean;
  estira?: number; /** se angosta, como un pez al dar la vuelta */ ancho?: number; orden?: number; lampara?: number; alfa?: number; pivote?: boolean; tinte?: RGB; /** el tinte solo toca lo verde: hojas sí, tronco no */ follaje?: boolean; /** al revés: la flor sí, el tallo no */ corola?: boolean; /** cuánto se corre lo que sobresale, en x y en y */ mira?: [number, number];
}
/** nivel: 0 reducida, 1 completa. px: el alto más grande con que se ha dibujado. */
interface Textura { color: WebGLTexture; luz: WebGLTexture; nace: number; uso: number; nivel: number; px: number; peso: number }
export const REDUCIDA = 0.56;

const COMUN = `#version 300 es
precision highp float; precision highp int;
vec3 tono(vec3 x){ x = x*(1.+x*.25)/(1.+x)*1.25; return mix(x*12.92, 1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055, step(.0031308,x)); }
float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
`;

const V_PIEZA = COMUN + `
in vec2 a;
uniform vec4 uCaja; uniform vec4 uAncla; uniform vec4 uForma; uniform vec3 uSombra; uniform vec4 uUV; uniform float uAsp;
out vec2 vUV; out vec2 vP;
void main(){
  vec2 k = uSombra.z>0. ? a*vec2(1.3,1.25)-vec2(.15,.25) : a; // la sombra necesita aire alrededor para difuminarse
  vec2 wh = uCaja.zw; vec2 q = (k-uAncla.xy)*wh; q.y *= uForma.z;
  float h = max(q.y,0.)/wh.y;
  q.x += uForma.y*h*h*wh.y; q.y -= abs(uForma.y)*h*h*wh.y*.18;
  vec2 pv = (uAncla.zw-uAncla.xy)*wh; float c=cos(uForma.x), s=sin(uForma.x);
  q = mat2(c,s,-s,c)*(q-pv)+pv;
  if(uSombra.z>0.) q = vec2(q.x + q.y*uSombra.x, q.y*uSombra.y);
  vec2 p = uCaja.xy+q; vP = p;
  vUV = vec2(uUV.x + (uForma.w>0. ? 1.-k.x : k.x)*uUV.y, 1.-k.y);
  gl_Position = vec4(p.x*2./uAsp, p.y*2.-1., 0., 1.);
}`;

const F_PIEZA = COMUN + `
in vec2 vUV; in vec2 vP; out vec4 o;
uniform sampler2D uColor, uLuz; uniform float uFilas;
uniform vec3 uCielo, uAlto, uBajo, uLuna, uNiebla, uSombra, uTinte;
uniform vec4 uAncla;
uniform vec4 uAj;   // niebla, desenfoque, orden, alfa
uniform vec3 uRel;  // relieve de los muñecos: cuánto se corre lo que sobresale
uniform vec2 uOla;  // ondulación del borde y bruma del horizonte (solo praderas)
uniform vec4 uFoco[8]; uniform vec3 uFocoC[8];
vec2 g;
float mapa(float i){ return texture(uLuz, vec2(g.x, (clamp(g.y,.004,.996)+i)/uFilas)).r; }
void main(){
  g = vUV;
  if(uOla.x>0.){ float w = vUV.x*6.28318; g.y = vUV.y*(1.+uOla.x) - uOla.x*(.5+.27*sin(w)+.17*sin(w*2.+1.7)+.06*sin(w*5.+.6)); if(g.y<0.) discard; g.y = min(g.y,.998); }
  // el contorno (altura 0) no se mueve; la nariz, las manos y la barriga sí: parece que el muñeco se asoma
  if(uRel.z>.5 && uSombra.z<=0.){ vec2 g0 = g; for(int i=0;i<3;i++) g = g0 - uRel.xy*mapa(3.); }
  vec4 c = texture(uColor, g, uAj.y); float filo = 1.;
  if(uOla.x<0.){ // el tronco del taller: orilla de corteza que se abre hacia las raíces
    float l = step(.5,vUV.x), e = min(vUV.x,1.-vUV.x) - .05*(1.-smoothstep(.45,1.02,vUV.y)) - .006*sin(vUV.y*8.+l*2.3) - .003*sin(vUV.y*21.+l) - .008;
    c.a *= smoothstep(0.,.0025,e); filo = mix(.3,1.,smoothstep(0.,.04,e));
  }
  if(uSombra.z>0.){
    // proyectada, que se apaga lejos y al llegar a la base, más el contacto con el suelo
    float base = 1.-uAncla.y, lado = smoothstep(-.12,.1,vUV.x)*smoothstep(1.12,.9,vUV.x), dy = (vUV.y-base)/.13;
    float a = texture(uColor, vec2(vUV.x, min(vUV.y, base-.03)), 4.2).a*lado*smoothstep(0.,.12,vUV.y)*smoothstep(base+.16, base-.1, vUV.y);
    float pie = texture(uColor, vec2(vUV.x, base-.05), 4.).a*lado*exp(-dy*dy);
    a = min(1.25, a + pie*.75); o = vec4(vec3(.035,.012,.05)*a*uSombra.z, a*uSombra.z)*uAj.w; return; }
  if(c.a<.004) discard;
  vec3 L = vec3(mapa(0.),mapa(1.),mapa(2.)); L = L*L*8.;
  vec3 luz = uCielo + uAlto*L.x + uBajo*L.y + uLuna*L.z;
  for(int i=0;i<8;i++){ vec2 d = vP-uFoco[i].xy; luz += uFocoC[i]*uFoco[i].w*exp(-dot(d,d)/(uFoco[i].z*uFoco[i].z)); }
  float verde = smoothstep(-.015,.03,c.g-c.r); vec3 tz = uOla.y<-1.5 ? mix(uTinte, vec3(1.), verde) : uOla.y<0. ? mix(vec3(1.), uTinte, verde) : uTinte; // solo las hojas, solo la flor, o todo
  vec3 x = c.rgb*tz*luz*filo; float a = c.a*uAj.w;
  if(uFilas>3.5 && uRel.z<.5){ float q = mapa(3.); float t = uAj.z; a *= smoothstep(t+.004, t-.012, q); x += vec3(1.,.72,.38)*smoothstep(.05,0.,t-q)*step(t,.995)*.9; }
  x = mix(x, uNiebla, clamp(uAj.x + uOla.y*smoothstep(.42,.02,g.y),0.,1.));
  o = vec4(tono(x)*a, a);
}`;

const V_PLENO = COMUN + `in vec2 a; out vec2 v; void main(){ v=a; gl_Position=vec4(a*2.-1.,0.,1.);} `;

const F_CIELO = COMUN + `
in vec2 v; out vec4 o; uniform sampler2D uColor, uLuz;
uniform vec3 uCenit, uMedio, uHoriz, uBrillo; uniform vec4 uSol; uniform vec4 uVista; // asp, x, y, tiempo
uniform float uEstrellas;
void main(){
  vec2 p = vec2((v.x-.5)*uVista.x, v.y); vec2 q = p + vec2(uVista.y, uVista.z*.55);
  float n = 24.; vec2 cel = vec2(floor(q.x*n), floor(q.y*n*.93));
  // cada hilera de la cobija toma un color: un degradado tejido, no uno liso
  float y = (cel.y+.5+(azar(cel)-.5)*1.5)/(n*.93) - uVista.z*.55;
  float d = uVista.z;
  vec3 c = mix(uHoriz, uMedio, smoothstep(.30,.62,y)); c = mix(c, uCenit, smoothstep(.55,1.12,y+d*.3));
  float r = length((p-uSol.xy)*vec2(1.,1.15)); c += uBrillo*(exp(-r*r*7.)*.75+exp(-r*1.9)*.28);
  vec2 t = q*vec2(n,n*.93)/26.;
  vec3 tela = texture(uColor, t).rgb; float l = texture(uLuz, vec2(t.x, (fract(t.y)*.992+.004)/3.)).r;
  c *= .52 + tela.r*1.15 + (l*l*8.-1.35)*.09;
  // estrellas bordadas
  if(uEstrellas>.01){ vec2 g = q*7.; vec2 id = floor(g); vec2 f = fract(g)-.5; float h = azar(id+3.);
    if(h>.62){ vec2 s = f-(vec2(azar(id),azar(id+9.))-.5)*.62; float b = .035+.05*azar(id+5.);
      float e = max(0., 1.-(sqrt(abs(s.x)*1.3)+sqrt(abs(s.y)))/sqrt(b*2.6)); float w = .62+.38*sin(uVista.w*(.6+h)+h*40.);
      c += vec3(1.,.86,.52)*smoothstep(0.,.35,e)*w*uEstrellas*smoothstep(.42,.72,v.y+d*.4)*1.5; } }
  o = vec4(tono(c),1.);
}`;

/** Cada farol, luciérnaga o chispa deja su rayita temblorosa en el agua. */
const REFLEJOS = `
uniform vec4 uFoco[8]; uniform vec3 uFocoC[8];
vec3 reflejos(vec2 p, float prof, float trama){ vec3 r = vec3(0.);
  for(int i=0;i<8;i++){ float dx = (p.x-uFoco[i].x)/(.012+uFoco[i].z*.13+prof*.03); r += uFocoC[i]*uFoco[i].w*exp(-dx*dx)*exp(-max(p.y-uFoco[i].y,0.)*30.)*exp(-abs(uFoco[i].y-p.y)*1.5); }
  return r*smoothstep(.34,.70,trama); }
`;

const V_AGUA = COMUN + `in vec2 a; uniform vec4 uCaja; uniform float uAsp; out vec2 v; out vec2 vP;
void main(){ v=a*2.-1.; vP=uCaja.xy+v*uCaja.zw; gl_Position=vec4(vP.x*2./uAsp, vP.y*2.-1.,0.,1.);} `;
const F_AGUA = COMUN + REFLEJOS + `
in vec2 v; in vec2 vP; out vec4 o; uniform sampler2D uColor, uLuz, uEscena;
uniform vec4 uCaja; uniform vec4 uVista; uniform vec3 uCielo, uAlto, uBajo, uLuna, uMedio, uCenit, uBrillo; uniform vec4 uSol; uniform vec4 uOnda[5]; uniform vec4 uMar; // tinte y espuma
void main(){
  float r = length(v); if(r>1.) discard;
  float t = uVista.w; float prof = (1.-v.y)*.5; float esc = mix(9.,3.6,prof);
  vec2 q = vec2(vP.x*esc*.42 + uVista.y*esc*.42, log(1.+prof*3.)*2.3);
  float l1 = texture(uColor, q*vec2(1.,1.)+vec2(t*.012, sin(t*.35+vP.x*3.)*.012)).r;
  float lb = texture(uLuz, vec2(q.x+t*.012, (fract(q.y+sin(t*.35+vP.x*3.)*.012)*.992+1.004)/3.)).r;
  float on = 0.; for(int i=0;i<5;i++){ vec2 e = (vP-uOnda[i].xy)*vec2(1.,3.6); float d=length(e), k=uOnda[i].z; on += uOnda[i].w*sin((d-k*.34)*62.)*exp(-pow((d-k*.34)*11.,2.))*exp(-k*1.1); }
  float yl = uCaja.y+uCaja.w*sqrt(max(1.-v.x*v.x,0.));
  vec2 dist = vec2((l1-.42)*.05 + sin(vP.y*70.+t*1.3)*.0035 + on*.018, (l1-.42)*.03 + on*.014)*(.4+prof);
  vec2 ref = vec2(vP.x/uVista.x+.5, yl+(yl-vP.y)*.92+.012)+dist;
  float lejos = smoothstep(.93,1.22,ref.y); if(ref.y>1.) ref.y = 2.-ref.y; ref = clamp(ref, vec2(.002), vec2(.998));
  vec3 s = texture(uEscena, ref).rgb; s = mix(s/12.92, pow((s+.055)/1.055, vec3(2.4)), step(.04045,s)); s = s/(1.25-.75*s);
  vec3 c = mix(s*vec3(.80,.84,.92), mix(uMedio,uCenit,.6)*uCielo*1.2, mix(.16+.22*prof, .94, lejos));
  c *= .62 + l1*.95;
  float col = exp(-pow((vP.x-uSol.x)/(.05+prof*.16),2.)); c += uBrillo*col*smoothstep(.40,.72,l1+lb*.42+on*.5)*1.25;
  c += reflejos(vP, prof, l1+on*.4)*.85;
  c *= 1.+clamp(on,-.6,1.)*.3; c *= uMar.rgb;
  // en el mar, la orilla es un ribete de espuma que va y viene
  float ab = max(-v.y,0.), va = sin(t*.7+vP.x*1.6)*.5+.5, fr = r + .035*sin(vP.x*23.+t*.9)*ab + .018*sin(vP.x*61.-t*.6)*ab;
  float es = uMar.a*ab*(smoothstep(.90-.05*va,.945-.05*va,fr) + .55*smoothstep(.025,.0,abs(fr-.80+.05*va))*smoothstep(.45,.6,l1));
  c *= mix(1., .6, smoothstep(.88,1.,r)*(1.-uMar.a));
  c = mix(c, (uCielo*1.1+uAlto*.8+uBajo*.6+uLuna*.9)*(.72+l1*.5), clamp(es,0.,1.));
  o = vec4(tono(max(c,0.)),1.);
}`;

/** El río: una cinta que sigue el terreno, con las dos orillas de cordón y el agua corriendo a lo largo. */
const V_RIO = COMUN + `in vec4 a; uniform vec4 uCam; uniform float uAsp; out vec2 vP; out vec4 k;
void main(){ vec2 p=vec2(a.x-uCam.x,a.y-uCam.y); float z=uCam.z; p=vec2(p.x*z,(p.y-.42)*z+.42); vP=p; k=vec4(a.z,a.w,a.x,(a.y+a.w*(1.-a.z)-uCam.y-.42)*z+.42); gl_Position=vec4(p.x*2./uAsp,p.y*2.-1.,0.,1.);} `;
const F_RIO = COMUN + REFLEJOS + `
in vec2 vP; in vec4 k; out vec4 o; uniform sampler2D uColor, uLuz, uEscena;
uniform vec4 uVista; uniform vec3 uCielo, uAlto, uBajo, uLuna, uMedio, uCenit, uBrillo; uniform vec4 uSol; uniform vec4 uOnda[5];
void main(){
  float t = uVista.w, hw = k.y, d = (1.-abs(k.x))*hw, x = k.z;
  float festo = .0035*sin(x*88.) + .002*sin(x*37.+1.3); d += festo;
  if(d<0.) discard;
  float an = .0135; // ancho de la orilla
  if(d<an){ float u = d/an, c2 = step(.52,u), f = fract(u*1.9), n = sqrt(max(1.-pow(f*2.-1.,2.),0.)); float tr = .5+.5*sin(x*420.+u*5.+c2*2.);
    vec3 b = mix(vec3(.30,.36,.17), vec3(.66,.55,.36), c2)*(.45+.55*n*(.55+.45*tr));
    o = vec4(tono(b*(uCielo*1.1+uAlto*1.2+uBajo*.8+uLuna*.9)),1.); return; }
  float prof = clamp((1.-k.x)*.5,0.,1.), esc = mix(6.4,3.4,prof);
  float cur = .055+.03*(1.-abs(k.x)); // al centro corre más rápido
  vec2 q = vec2(x*esc*.42 + t*cur, log(1.+prof*2.)*hw*22.); // corre hacia el oeste: de la montaña al lago
  float l1 = texture(uColor, q+vec2(0.,sin(t*.5+x*4.)*.014)).r, l2 = texture(uColor, q*vec2(.6,1.7)+vec2(t*.03,.37)).r;
  float on = 0.; for(int i=0;i<5;i++){ vec2 e = (vP-uOnda[i].xy)*vec2(1.,3.6); float dd=length(e), kk=uOnda[i].z; on += uOnda[i].w*sin((dd-kk*.34)*62.)*exp(-pow((dd-kk*.34)*11.,2.))*exp(-kk*1.1); }
  vec2 dist = vec2((l1-.42)*.05 + sin(vP.y*70.+t*1.6)*.003 + on*.018, (l1-.42)*.03 + on*.014)*(.5+prof);
  vec2 ref = vec2(vP.x/uVista.x+.5, k.w+(k.w-vP.y)*1.35+.015)+dist; float lejos = smoothstep(.93,1.2,ref.y); if(ref.y>1.) ref.y = 2.-ref.y; ref = clamp(ref, vec2(.002), vec2(.998));
  vec3 s = texture(uEscena, ref).rgb; s = mix(s/12.92, pow((s+.055)/1.055, vec3(2.4)), step(.04045,s)); s = s/(1.25-.75*s);
  vec3 c = mix(s*vec3(.80,.88,.94), mix(uMedio,uCenit,.55)*uCielo*1.25, mix(.24+.22*prof, .94, lejos));
  c *= .60 + l1*.80 + l2*.22;
  float espuma = smoothstep(.62,.80,l1*.7+l2*.45)*smoothstep(an*2.6,an,d); c = mix(c, uCielo*1.1+uAlto*.7+uBajo*.45+uLuna*.8, espuma*.55);
  float col = exp(-pow((vP.x-uSol.x)/(.05+prof*.14),2.)); c += uBrillo*col*smoothstep(.40,.72,l1+on*.5);
  c += reflejos(vP, prof, l1*.7+l2*.35+on*.4)*.85;
  c *= (1.+clamp(on,-.6,1.)*.3)*mix(.62,1.,smoothstep(an,an*2.2,d));
  o = vec4(tono(max(c,0.)),1.);
}`;

/** La cascada: hebras de agua que caen, abiertas en espuma al llegar abajo. */
const F_CAIDA = COMUN + `
in vec2 v; in vec2 vP; out vec4 o; uniform sampler2D uColor; uniform vec4 uVista; uniform vec3 uCielo, uAlto, uBajo, uLuna, uMedio; uniform float uVelo;
void main(){
  float t = uVista.w, y = (1.-v.y)*.5, x = v.x*(1.-.16*(1.-y)); // se ensancha al caer
  float a = smoothstep(1.,.86,abs(x)+.05*sin(y*31.-t*4.)+.04*sin(y*13.+t*2.+x*3.));
  a *= smoothstep(1.,.93,y+.03*sin(x*17.+t*3.))*smoothstep(.0,.035,y-.03-.09*x*x-.012*sin(x*9.+t));
  if(a<.01) discard;
  float cae = y*y*.35+y*.55, l = texture(uColor, vec2(cae*1.05 - t*.5, x*.34+.2)).r; // acelera al caer
  // trece cordones de hilo torcido, cada uno a su paso
  float q = (x*.5+.5)*13. + .22*sin(y*7.-t*.8), id = floor(q), f = fract(q)*2.-1., r = azar(vec2(id,3.)), bulto = sqrt(max(1.-f*f,0.)), paso = t*(.85+.4*r);
  float vuelta = .5+.5*sin(cae*58. - paso*8.5 + r*6.28 + f*2.3), pulso = smoothstep(.62,1.,.5+.5*sin(cae*8. - paso*2.2 + r*6.28));
  vec3 L = uCielo*1.15+uAlto*.85+uBajo*.55+uLuna*1.1, c = mix(vec3(.10,.33,.43), vec3(.40,.71,.79), vuelta*.6+r*.3);
  c = mix(c, vec3(.88,.96,.97), clamp(pulso*(.35+.5*vuelta) + smoothstep(.74,1.,y+.05*sin(q*2.+t*3.))*.7, 0., 1.));
  c *= (.42+.66*bulto)*(.72+l*.5)*mix(.5,1.,smoothstep(.02,.2,y))*L;
  c = mix(c, uMedio*L*.7, uVelo);
  o = vec4(tono(c)*a, a);
}`;

/** El suelo: una cinta que copia el terreno. Cada columna trae su altura y su color, así la arena, el pasto y la nieve se juntan sin cortes. */
const V_SUELO = COMUN + `in vec4 a; in vec3 b; uniform float uAsp; out vec2 vUV; out vec2 vP; out vec3 vT; void main(){ vUV=a.zw; vP=a.xy; vT=b; gl_Position=vec4(a.x*2./uAsp,a.y*2.-1.,0.,1.); }`;
const F_SUELO = COMUN + `
in vec2 vUV; in vec2 vP; in vec3 vT; out vec4 o; uniform sampler2D uColor, uLuz;
uniform vec3 uCielo, uAlto, uBajo, uLuna, uNiebla; uniform vec4 uAj; // niebla, desenfoque, bruma del borde, ondulación
uniform vec4 uFoco[8]; uniform vec3 uFocoC[8];
void main(){
  float w = vUV.x*6.28318, d = vUV.y - uAj.w*(.5+.27*sin(w)+.17*sin(w*2.+1.7)+.06*sin(w*5.+.6)); if(d<0.) discard;
  vec2 g = vec2(vUV.x, d<.97 ? d : .97-.42*abs(mod((d-.97)/.42+1.,2.)-1.)); // más abajo del tejido, la tela se repite en espejo
  vec4 c = texture(uColor, g, uAj.y); if(c.a<.004) discard;
  vec3 L; for(int i=0;i<3;i++) L[i] = texture(uLuz, vec2(g.x,(clamp(g.y,.004,.996)+float(i))/3.)).r; L = L*L*8.;
  vec3 luz = uCielo + uAlto*L.x + uBajo*L.y + uLuna*L.z;
  for(int i=0;i<8;i++){ vec2 e = vP-uFoco[i].xy; luz += uFocoC[i]*uFoco[i].w*exp(-dot(e,e)/(uFoco[i].z*uFoco[i].z)); }
  vec3 x = c.rgb*vT*luz*mix(1.,.7,smoothstep(.95,2.6,d));
  x = mix(x, uNiebla, clamp(uAj.x + uAj.z*smoothstep(.42,.02,d),0.,1.));
  o = vec4(tono(x)*c.a, c.a);
}`;

/** El lago por dentro, como un corte de libro: agua entre dos paredes de tierra, desde la superficie hasta el arrecife. */
const F_MAR = COMUN + `
in vec2 v; out vec4 o; uniform sampler2D uColor, uLuz; uniform vec4 uVista; uniform float uZ; uniform vec4 uLago; uniform vec3 uCielo, uAlto, uBajo, uLuna;
void main(){
  vec2 w = vec2(uVista.y+(v.x-.5)*uVista.x/uZ, (v.y-.42)/uZ+.42+uVista.z); float t = uVista.w;
  float dx = (w.x-uLago.x)/uLago.z, frente = uLago.y - uLago.w*sqrt(max(1.-dx*dx,0.)), h = uLago.y-uLago.w-w.y;
  float d = (1.+.16*smoothstep(0.,1.3,h)-abs(dx))*uLago.z + .012*sin(w.y*17.)+.007*sin(w.y*43.+w.x*3.);
  if(w.y>frente+.012 || d<0.) discard;
  vec3 L = uCielo*1.05+uAlto*.7+uBajo*.5+uLuna*.9; vec3 tela = texture(uColor, w*.92).rgb;
  if(d<.07){ float u = d/.07, f = fract(u*3.)*2.-1.; o = vec4(tono(mix(vec3(.24,.14,.09),vec3(.42,.27,.16),step(.34,u)*step(u,.67))*(.4+.7*sqrt(max(1.-f*f,0.)))*(.75+.25*sin(w.y*260.+u*9.))*L),1.); return; }
  float k = clamp(h/1.35,0.,1.); vec3 c = mix(mix(vec3(.30,.70,.70),vec3(.12,.46,.56),smoothstep(0.,.45,k)),vec3(.045,.21,.36),smoothstep(.35,1.,k));
  float ray = 0.; for(int i=0;i<4;i++){ float q = w.x*(5.+float(i)*2.3)+w.y*1.7+float(i)*2.1+sin(t*.13+float(i))*1.2; ray += pow(max(sin(q),0.),6.); }
  c *= .5+tela.r*1.2; c += vec3(.30,.52,.48)*ray*.12*(1.-smoothstep(.1,.95,k)); c *= mix(.62,1.,smoothstep(.07,.4,d));
  c += vec3(.5,.75,.72)*smoothstep(.05,.0,h+.02*sin(w.x*30.+t))*.35;
  o = vec4(tono(c*(L*.62+.38)),1.);
}`;

const V_SUELTO = COMUN + `in vec2 a; in vec4 i0; in vec4 i1; uniform float uAsp; out vec2 v; out vec4 k; out vec2 vP;
void main(){ vec2 q=(a-.5)*i0.z; q.x*=i1.x; float c=cos(i0.w),s=sin(i0.w); vec2 p=i0.xy+mat2(c,s,-s,c)*q; v=vec2(a.x,1.-a.y); k=i1; vP=p; gl_Position=vec4(p.x*2./uAsp,p.y*2.-1.,0.,1.);} `;
const F_SUELTO = COMUN + `in vec2 v; in vec4 k; in vec2 vP; out vec4 o; uniform sampler2D uColor; uniform vec3 uCielo,uAlto,uBajo,uTono; uniform float uTipo;
uniform vec4 uFoco[8]; uniform vec3 uFocoC[8];
void main(){
  if(uTipo>.5){ float r=length(v-.5)*2.;
    if(k.w>3.5){ float b=smoothstep(.6,.84,r)*smoothstep(1.,.88,r)*.75+smoothstep(.2,.04,length(v-vec2(.35,.33)))*.95+smoothstep(1.,.2,r)*.08; o=vec4(vec3(.62,.95,1.)*uTono*b*k.y,0.); return; }
    float g=exp(-r*r*5.5)*.5+smoothstep(.2,.05,r)*(1.-k.z); vec3 tz=mix(mix(vec3(1.,.80,.38),vec3(1.,.40,.12),clamp(k.w,0.,1.)),vec3(.86,.70,1.),clamp(k.w-1.,0.,1.)); tz=mix(tz,(uCielo+uAlto*.5+uBajo*.4)*vec3(.9,1.,1.05),clamp(k.w-2.,0.,1.)); o=vec4(tz*uTono*g*k.y*smoothstep(1.,.6,r),0.); return; }
  vec4 c=texture(uColor,v); if(c.a<.02) discard; vec3 L=uCielo+uAlto*1.1+uBajo*(1.+k.z);
  for(int i=0;i<8;i++){ vec2 d=vP-uFoco[i].xy; L+=uFocoC[i]*uFoco[i].w*exp(-dot(d,d)/(uFoco[i].z*uFoco[i].z)); }
  o=vec4(tono(c.rgb*uTono*L)*c.a,c.a)*k.y; }`;

const V_HILO = COMUN + `in vec4 a; in vec3 b; uniform vec4 uCam; uniform float uAsp; out vec3 v; out vec2 vP;
void main(){ vec2 p=a.xy; float par=b.z; p.x-=uCam.x*par; p.y-=uCam.y*par; float z=1.+(uCam.z-1.)*par; p=vec2(p.x*z,(p.y-.42)*z+.42)+a.zw*b.x*.0062*z; v=vec3(b.x,b.y,par); vP=p; gl_Position=vec4(p.x*2./uAsp,p.y*2.-1.,0.,1.);} `;
const F_HILO = COMUN + `in vec3 v; in vec2 vP; out vec4 o; uniform vec3 uCielo,uAlto,uBajo,uLuna; uniform float uLargo; uniform vec4 uFoco[8]; uniform vec3 uFocoC[8];
void main(){ if(v.y>uLargo) discard; float n=sqrt(max(1.-v.x*v.x,0.)); float k=.5+.5*sin(v.y*330.+v.x*2.4); float f=.55+.55*k*n;
  vec3 L=uCielo*(.55+.45*n)+uAlto*(.5+.8*n)+uBajo*(.5+.9*max(0.,n-.35*v.x))+uLuna*.7;
  for(int i=0;i<8;i++){ vec2 d=vP-uFoco[i].xy; L+=uFocoC[i]*uFoco[i].w*exp(-dot(d,d)/(uFoco[i].z*uFoco[i].z)); }
  vec3 c=vec3(.60,.10,.21)*f*L; float al=smoothstep(1.,.78,abs(v.x)); o=vec4(tono(c)*al,al); }`;

const CARAS = 10;

export class Motor {
  gl: WebGL2RenderingContext;
  asp = 1.6; escala = 1; w = 1; h = 1;
  private prog: Record<string, { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }> = {};
  private vao!: WebGLVertexArrayObject; private nIdx = 0;
  private suelto!: { vao: WebGLVertexArrayObject; buf: WebGLBuffer };
  private hilo: { vao: WebGLVertexArrayObject; buf: WebGLBuffer; n: number; largo: number } | null = null;
  private escena: WebGLTexture; private escenaT = [0, 0]; private marco!: WebGLFramebuffer;
  private cinta_!: { vao: WebGLVertexArrayObject; buf: WebGLBuffer }; private turno = 0; private alDia: Record<string, number> = {}; private lunaAjena = false;
  private tex = new Map<string, Textura>(); private pidiendo = new Map<string, Promise<void>>(); private fallas = new Map<string, { n: number; hasta: number }>(); private subir: (() => void)[] = [];
  focos = new Float32Array(32); focosC = new Float32Array(24);
  ondas = new Float32Array(20).fill(0);
  luz!: Luz; tiempo = 0; cam = { x: 0, y: 0, z: 1 };
  /** Tinte de las lomas: cada zona del mundo tiene el suyo. */ matiz: RGB = [1, 1, 1]; /** cuánto se ha alejado la vista del suelo: mueve el cielo */ altura = 0;
  perdido = false;

  constructor(public lienzo: HTMLCanvasElement, public movil: boolean) {
    const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', depth: false, stencil: false });
    if (!gl) throw new Error('sin WebGL2');
    this.gl = gl;
    this.escena = gl.createTexture()!;
    lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.perdido = true; });
    lienzo.addEventListener('webglcontextrestored', () => { this.tex.clear(); this.pesoTotal = 0; this.pidiendo.clear(); this.subir = []; this.armar(); this.escenaT = [0, 0]; this.escena = gl.createTexture()!; this.perdido = false; if (this.hiloDatos) this.ponerHilo(this.hiloDatos.d, this.hiloDatos.largo); if (this.riosDatos) this.ponerRios(this.riosDatos); });
    this.armar();
  }

  private armar() {
    const gl = this.gl;
    const hacer = (n: string, v: string, f: string, atr: string[]) => {
      const p = gl.createProgram()!;
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
        const sh = gl.createShader(t)!;
        gl.shaderSource(sh, s); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(n + ': ' + gl.getShaderInfoLog(sh));
        gl.attachShader(p, sh);
      }
      atr.forEach((a, i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      const u: Record<string, WebGLUniformLocation | null> = {};
      const total = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0;
      for (let i = 0; i < total; i++) { const nm = gl.getActiveUniform(p, i)!.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
      this.prog[n] = { p, u };
      gl.useProgram(p);
      if (u.uColor) gl.uniform1i(u.uColor, 0);
      if (u.uLuz) gl.uniform1i(u.uLuz, 1);
      if (u.uEscena) gl.uniform1i(u.uEscena, 2);
    };
    hacer('pieza', V_PIEZA, F_PIEZA, ['a']); hacer('cielo', V_PLENO, F_CIELO, ['a']); hacer('agua', V_AGUA, F_AGUA, ['a']); hacer('rio', V_RIO, F_RIO, ['a']); hacer('caida', V_AGUA, F_CAIDA, ['a']); hacer('suelo', V_SUELO, F_SUELO, ['a', 'b']); hacer('mar', V_PLENO, F_MAR, ['a']);
    hacer('suelto', V_SUELTO, F_SUELTO, ['a', 'i0', 'i1']); hacer('hilo', V_HILO, F_HILO, ['a', 'b']);
    // malla con franjas a lo alto: es lo que permite que el viento doble las flores
    const v: number[] = [], ix: number[] = [];
    for (let j = 0; j <= CARAS; j++) v.push(0, j / CARAS, 1, j / CARAS);
    for (let j = 0; j < CARAS; j++) { const k = j * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    this.nIdx = ix.length;
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const va = gl.createVertexArray()!; gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const buf = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, 200 * 32, gl.DYNAMIC_DRAW);
    for (const k of [1, 2]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, (k - 1) * 16); gl.vertexAttribDivisor(k, 1); }
    this.suelto = { vao: va, buf };
    const vc = gl.createVertexArray()!; gl.bindVertexArray(vc); const bc = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.bufferData(gl.ARRAY_BUFFER, this.columna.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    this.cinta_ = { vao: vc, buf: bc }; this.marco = gl.createFramebuffer()!; this.alDia = {};
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** Tamaño del lienzo en la página: se guarda para no preguntárselo al navegador en cada cuadro. */
  cssW = 1; cssH = 1;
  medir(calidad: number) {
    const r = this.lienzo.getBoundingClientRect(); this.cssW = r.width; this.cssH = r.height;
    this.w = Math.max(1, Math.round(r.width * calidad)); this.h = Math.max(1, Math.round(r.height * calidad));
    if (this.lienzo.width !== this.w || this.lienzo.height !== this.h) { this.lienzo.width = this.w; this.lienzo.height = this.h; }
    this.asp = this.w / this.h;
  }

  // ---- texturas: se piden por cercanía, primero la versión reducida; la completa solo si de verdad se va a ver grande ----
  private pesoTotal = 0;
  lista(n: string) { return this.tex.has(n); }
  /** Qué versión hace falta para dibujar la pieza a este alto (en altos de pantalla). */
  nivelPara(n: string, alto: number) { return !this.movil && alto * this.h > (ATLAS[n]?.h ?? 1e9) * REDUCIDA * 1.12 ? 1 : 0; }
  pedir(n: string, nivel = 0): Promise<void> {
    const f = this.fallas.get(n), t = this.tex.get(n); if (this.movil) nivel = 0;
    if ((t && t.nivel >= nivel) || !ATLAS[n] || (f && (f.n > 3 || performance.now() < f.hasta))) return Promise.resolve();
    const clave = n + nivel; let p = this.pidiendo.get(clave); if (!p) this.pidiendo.set(clave, (p = this.traer(n, nivel, clave)));
    return p;
  }
  private async traer(n: string, nivel: number, clave: string): Promise<void> {
    const base = `${RAIZ}mundo/${nivel ? '' : 'm/'}${n}`;
    try {
      const [a, b] = await Promise.all([base + '.webp', base + '.luz.webp'].map(async (u) => {
        const r = await fetch(u); if (!r.ok) throw new Error(u);
        return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      }));
      await new Promise<void>((ok) => this.subir.push(() => { this.guardar(n, a, b, nivel); ok(); }));
    } catch { /* la pieza no se dibuja y el mundo sigue; se vuelve a pedir más tarde */ const k = (this.fallas.get(n)?.n ?? 0) + 1; this.fallas.set(n, { n: k, hasta: performance.now() + 1500 * 2 ** k }); } finally { this.pidiendo.delete(clave); }
  }
  private guardar(n: string, a: ImageBitmap, b: ImageBitmap, nivel: number) {
    const gl = this.gl, franja = ['montes', 'colinas', 'prado', 'tela', 'agua'].includes(n), vieja = this.tex.get(n), peso = a.width * a.height * 5.33 + b.width * b.height;
    if (vieja && vieja.nivel >= nivel) { a.close(); b.close(); return; }
    const nueva = (im: ImageBitmap, color: boolean) => {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (color) gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im);
      if (color) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, color ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, franja ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, color && (n === 'tela' || n === 'agua') ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      im.close();
      return t;
    };
    const color = nueva(a, true), luz = nueva(b, false); if (vieja) this.borrar(n, vieja);
    this.pesoTotal += peso; this.tex.set(n, { color, luz, nace: vieja?.nace ?? performance.now(), uso: performance.now(), nivel, px: 0, peso });
  }
  private borrar(n: string, t: Textura) { this.gl.deleteTexture(t.color); this.gl.deleteTexture(t.luz); this.pesoTotal -= t.peso; this.tex.delete(n); }
  /** La memoria tiene un tope: se sueltan primero las que llevan más rato sin verse; al volver se piden otra vez. */
  soltar(fijas: Set<string>, tope: number) {
    if (this.pesoTotal < tope) return; const ya = performance.now();
    for (const [n, t] of [...this.tex].filter(([n, t]) => !fijas.has(n) && ya - t.uso > 2500).sort((a, b) => a[1].uso - b[1].uso)) { this.borrar(n, t); if (this.pesoTotal < tope * 0.85) return; }
  }
  /** Si algo se está viendo más grande de lo que da su versión reducida, se trae la completa (de a una). */
  mejorar() {
    if (this.movil || this.pidiendo.size > 2) return; const ya = performance.now(); let mejor = '', cuanto = 1.12;
    for (const [n, t] of this.tex) if (!t.nivel && ya - t.uso < 400) { const k = t.px / (ATLAS[n].h * REDUCIDA); if (k > cuanto) { cuanto = k; mejor = n; } t.px *= 0.9; }
    if (mejor) void this.pedir(mejor, 1);
  }
  get cuantas() { return this.tex.size; }
  get megas() { return this.pesoTotal / 1048576; }
  subirUna() { this.subir.shift()?.(); }
  private unir(n: string) {
    const t = this.tex.get(n); if (!t) return false;
    t.uso = performance.now();
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.luz);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.color);
    return true;
  }
  private usar(n: string) { const p = this.prog[n]; this.gl.useProgram(p.p); return p.u; }
  /** Las luces se mandan una sola vez por cuadro a cada programa. */
  private luces(u: Record<string, WebGLUniformLocation | null>, quien: string) {
    if (this.alDia[quien] === this.turno) return; this.alDia[quien] = this.turno;
    const gl = this.gl, l = this.luz;
    gl.uniform3fv(u.uCielo, l.cielo); gl.uniform3fv(u.uAlto, l.alto); gl.uniform3fv(u.uBajo, l.bajo);
    if (u.uLuna) gl.uniform3fv(u.uLuna, l.luna);
    if (u.uFoco) { gl.uniform4fv(u.uFoco, this.focos); gl.uniform3fv(u.uFocoC, this.focosC); }
    gl.uniform1f(u.uAsp, this.asp);
  }

  // ---- dibujo ----
  empezar(luz: Luz) {
    const gl = this.gl; this.luz = luz; this.turno++; this.lunaAjena = false;
    gl.viewport(0, 0, this.w, this.h);
    const c = luz.medio; gl.clearColor(c[0] ** .45, c[1] ** .45, c[2] ** .45, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  cielo() {
    if (!this.unir('tela')) return;
    const gl = this.gl, l = this.luz, u = this.usar('cielo'); gl.bindVertexArray(this.vao);
    gl.uniform3fv(u.uCenit, l.cenit); gl.uniform3fv(u.uMedio, l.medio); gl.uniform3fv(u.uHoriz, l.horizonte); gl.uniform3fv(u.uBrillo, l.brilloSol);
    gl.uniform4f(u.uSol, l.sol[0], l.sol[1], 0, 0); gl.uniform4f(u.uVista, this.asp, this.cam.x * .035, this.altura, this.tiempo); gl.uniform1f(u.uEstrellas, l.estrellas);
    gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
  }
  /** Franja sin costura, para lo lejano: y = altura de su origen en pantalla, esc = escala, par = profundidad. */
  franja(n: string, y: number, esc: number, par: number, niebla: number, borroso: number, corre = 0, ola = 0, bruma = 0, color: RGB = this.luz.niebla) {
    const ancho = 3;
    if (!this.unir(n)) return;
    const gl = this.gl, m = ATLAS[n], u = this.usar('pieza'); gl.bindVertexArray(this.vao); this.luces(u, 'pieza'); this.lunaPropia(u);
    const z = 1 + (this.cam.z - 1) * par, e = esc * z, H = m.t * e * (1 + ola), W = this.asp + .02, y0 = (y - .42) * z + .42; if (y0 + H * (1 - m.y) < 0 || y0 - H * m.y > 1.02) return; { const t = this.tex.get(n)!; t.px = Math.max(t.px, H * this.h * 0.78); } // van con bruma: no piden tanto detalle
   
    const uv = W / (ancho * e), x = ((this.cam.x * par) / (ancho * esc) + corre + m.x - uv / 2);
    const an = m.y / (1 + ola);
    gl.uniform4f(u.uCaja, 0, y0, W, H); gl.uniform4f(u.uAncla, .5, an, .5, an); gl.uniform2f(u.uOla, ola, bruma); gl.uniform4f(u.uForma, 0, 0, 1, 0);
    gl.uniform3f(u.uSombra, 0, 0, 0); gl.uniform3f(u.uRel, 0, 0, 0); gl.uniform4f(u.uUV, ((x % 1) + 1) % 1, uv, 0, 0); gl.uniform1f(u.uFilas, 3);
    gl.uniform4f(u.uAj, niebla, borroso, 1, 1); gl.uniform3fv(u.uNiebla, color); gl.uniform3fv(u.uTinte, this.matiz);
    gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
    // donde el terreno baja mucho asoma el pie de la loma: el tejido sigue hacia abajo, en espejo
    const pie = y0 - H * an; if (pie > 0) { gl.uniform4f(u.uCaja, 0, pie + .003, W, -H); gl.uniform4f(u.uAncla, .5, 0, .5, 0); gl.uniform2f(u.uOla, 0, 0); gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0); }
  }
  private lunaPropia(u: Record<string, WebGLUniformLocation | null>) { if (this.lunaAjena) { this.gl.uniform3fv(u.uLuna, this.luz.luna); this.lunaAjena = false; } }
  private columna = new Float32Array(65 * 14);
  /** El suelo: sigue la altura que da `borde` y toma el color que da `tinte`, columna por columna. */
  cinta(borde: (x: number) => number, tinte: (x: number, a: Float32Array, i: number) => void, esc: number, o: { niebla?: number; borroso?: number; corre?: number; ola?: number; bruma?: number; color?: RGB } = {}) {
    if (!this.unir('prado')) return;
    { const t = this.tex.get('prado')!; t.px = Math.max(t.px, ATLAS.prado.t * esc * this.h); }
    const c = this.cam, z = c.z, D = this.columna, W = this.asp / 2 + .02, Ht = ATLAS.prado.t * esc, abajo = -.03; let alto = -9;
    for (let i = 0; i <= 64; i++) {
      const sx = -W + (2 * W * i) / 64, x = c.x + sx / z, y = (borde(x) - c.y - .42) * z + .42, u = x / (3 * esc) + (o.corre ?? 0) + ATLAS.prado.x, k = i * 14, yb = Math.min(abajo, y); alto = Math.max(alto, y);
      D[k] = sx; D[k + 1] = y; D[k + 2] = u; D[k + 3] = 0; tinte(x, D, k + 4); D[k + 7] = sx; D[k + 8] = yb; D[k + 9] = u; D[k + 10] = (y - yb) / z / Ht; D[k + 11] = D[k + 4]; D[k + 12] = D[k + 5]; D[k + 13] = D[k + 6];
    }
    if (alto < 0) return;
    const gl = this.gl, u = this.usar('suelo'); this.luces(u, 'suelo');
    gl.bindVertexArray(this.cinta_.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.cinta_.buf); gl.bufferData(gl.ARRAY_BUFFER, D, gl.DYNAMIC_DRAW);
    gl.uniform4f(u.uAj, o.niebla ?? 0, o.borroso ?? 0, o.bruma ?? 0, o.ola ?? .075); gl.uniform3fv(u.uNiebla, o.color ?? this.luz.niebla);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 130);
  }
  /** El agua del lago vista en corte, de la superficie al fondo. */
  mar(x: number, y: number, rx: number, ry: number) {
    if (!this.unir('tela')) return;
    const gl = this.gl, u = this.usar('mar'), c = this.cam; gl.bindVertexArray(this.vao); this.luces(u, 'mar');
    gl.uniform4f(u.uVista, this.asp, c.x, c.y, this.tiempo); gl.uniform1f(u.uZ, c.z); gl.uniform4f(u.uLago, x, y, rx, ry);
    gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
  }
  pieza(d: Dibujo, sombra = 0) {
    const m = ATLAS[d.tex]; if (!m) return;
    const W = d.alto * m.a; const aire = d.alto * .16 + .03;
    // fuera de la pantalla, por los lados, por arriba o por abajo, no se dibuja nada
    if (Math.abs(d.x) > this.asp / 2 + W * (1 - Math.min(m.x, 1 - m.x, .5)) + (sombra ? d.alto * 1.2 : aire) || (!d.pivote && (d.y - m.y * d.alto > 1 + aire || d.y + (1 - m.y) * d.alto * (d.estira ?? 1) < -aire))) return;
    if (!this.unir(d.tex)) return;
    if (!sombra) { const t = this.tex.get(d.tex)!, px = d.alto * this.h; if (px > t.px) t.px = px; }
    const gl = this.gl, u = this.usar('pieza'); gl.bindVertexArray(this.vao); this.luces(u, 'pieza'); if (!d.lampara) this.lunaPropia(u);
    const ax = d.espejo ? 1 - m.x : m.x;
    gl.uniform4f(u.uCaja, d.x, d.y, W * (d.ancho ?? 1), d.alto);
    gl.uniform4f(u.uAncla, ax, m.y, d.pivote && m.px !== undefined ? m.px : ax, d.pivote && m.py !== undefined ? m.py : m.y);
    gl.uniform4f(u.uForma, d.giro ?? 0, d.viento ?? 0, d.estira ?? 1, d.espejo ? 1 : 0);
    const s = this.luz.sombra; gl.uniform3f(u.uSombra, sombra ? s[0] : 0, sombra ? s[1] : 0, sombra ? s[2] * sombra : 0);
    gl.uniform4f(u.uUV, 0, 1, 0, 0); gl.uniform1f(u.uFilas, m.f ?? 3); gl.uniform2f(u.uOla, d.tex === 'taller' ? -1 : 0, d.corola ? -2 : d.follaje ? -1 : 0);
    gl.uniform4f(u.uAj, d.niebla ?? 0, d.borroso ?? 0, d.orden ?? 1.1, (d.alfa ?? 1) * Math.min(1, (performance.now() - this.tex.get(d.tex)!.nace) / 500)); gl.uniform3fv(u.uNiebla, this.luz.niebla);
    if (d.lampara) { gl.uniform3f(u.uLuna, d.lampara, d.lampara * .74, d.lampara * .46); this.lunaAjena = true; }
    gl.uniform3f(u.uRel, (d.mira?.[0] ?? 0) * (d.espejo ? -1 : 1) / m.a, d.mira?.[1] ?? 0, m.r ? 1 : 0);
    gl.uniform3fv(u.uTinte, d.tinte ?? [1, 1, 1]);
    gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
  }
  /** Copia lo ya dibujado, a mitad de tamaño, para que el agua lo refleje: borroso queda mejor y cuesta la cuarta parte. */
  private copiar() {
    const gl = this.gl, w = Math.max(1, this.w >> 1), h = Math.max(1, this.h >> 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.escena); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.marco);
    if (this.escenaT[0] !== w || this.escenaT[1] !== h) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.escena, 0); this.escenaT = [w, h];
    }
    gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  }
  private aguas(u: Record<string, WebGLUniformLocation | null>, quien: string) {
    const gl = this.gl, l = this.luz; this.luces(u, quien);
    gl.uniform4f(u.uVista, this.asp, this.cam.x, this.cam.y, this.tiempo);
    if (u.uMedio) { gl.uniform3fv(u.uMedio, l.medio); gl.uniform3fv(u.uCenit, l.cenit); gl.uniform3fv(u.uBrillo, l.brilloSol); gl.uniform4f(u.uSol, l.sol[0], l.sol[1], 0, 0); gl.uniform4fv(u.uOnda, this.ondas); }
  }
  agua(x: number, y: number, rx: number, ry: number, tinte: RGB = [1, 1, 1], espuma = 0) {
    if (Math.abs(x) > this.asp / 2 + rx || y - ry > 1 || y + ry < 0 || !this.unir('agua')) return;
    const gl = this.gl, u = this.usar('agua'); this.copiar(); gl.bindVertexArray(this.vao); this.aguas(u, 'agua');
    gl.uniform4f(u.uCaja, x, y, rx, ry); gl.uniform4f(u.uMar, tinte[0], tinte[1], tinte[2], espuma);
    gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
  }
  /** Cascada centrada en x, y, de medio ancho rx y media altura ry. */
  caida(x: number, y: number, rx: number, ry: number, velo = 0) {
    if (Math.abs(x) > this.asp / 2 + rx || y - ry > 1 || y + ry < 0 || !this.unir('agua')) return;
    const gl = this.gl, u = this.usar('caida'); gl.bindVertexArray(this.vao); this.aguas(u, 'caida'); gl.uniform1f(u.uVelo, velo);
    gl.uniform4f(u.uCaja, x, y, rx, ry);
    gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
  }
  private rios: { vao: WebGLVertexArrayObject; buf: WebGLBuffer; n: number; de: number; a: number }[] = []; private riosDatos: Float32Array[] | null = null;
  /** Tramos del río. datos por vértice: x, y, lado (-1 abajo, 1 arriba), medio ancho. */
  ponerRios(tramos: Float32Array[]) {
    const gl = this.gl; this.riosDatos = tramos; for (const r of this.rios) { gl.deleteVertexArray(r.vao); gl.deleteBuffer(r.buf); }
    this.rios = tramos.map((d) => {
      const vao = gl.createVertexArray()!, buf = gl.createBuffer()!; gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindVertexArray(null);
      return { vao, buf, n: d.length / 4, de: d[0], a: d[d.length - 4] };
    });
  }
  dibujarRio(i: number) {
    const W = this.asp / 2 / this.cam.z + .1, r = this.rios[i];
    if (!r || this.cam.x < r.de - W || this.cam.x > r.a + W || !this.unir('agua')) return;
    const gl = this.gl, u = this.usar('rio'); this.copiar(); this.aguas(u, 'rio');
    gl.uniform4f(u.uCam, this.cam.x, this.cam.y, this.cam.z, 0);
    gl.bindVertexArray(r.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, r.n);
  }
  /** Pétalos, hojas y luciérnagas en una sola llamada. datos: x,y,tamaño,giro, ancho,alfa,extra,_ */
  sueltos(tex: string, datos: Float32Array, n: number, brillan = false, tinte: RGB = [1, 1, 1]) {
    if (!n || !this.unir(tex)) return;
    const gl = this.gl, u = this.usar('suelto'); this.luces(u, 'suelto'); gl.uniform1f(u.uTipo, brillan ? 1 : 0); gl.uniform3fv(u.uTono, tinte);
    gl.bindVertexArray(this.suelto.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.suelto.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos, 0, n * 8);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }

  private hiloDatos: { d: Float32Array; largo: number } | null = null;
  /** Hilo rojo: cinta continua. datos por vértice: x,y,nx,ny, lado,largo,par */
  ponerHilo(d: Float32Array, largo: number) {
    const gl = this.gl; this.hiloDatos = { d, largo }; if (this.hilo) { gl.deleteVertexArray(this.hilo.vao); gl.deleteBuffer(this.hilo.buf); }
    const vao = gl.createVertexArray()!, buf = gl.createBuffer()!; gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.bindVertexArray(null);
    this.hilo = { vao, buf, n: d.length / 7, largo };
  }
  dibujarHilo(hasta: number) {
    if (!this.hilo) return;
    const gl = this.gl, u = this.usar('hilo'); this.luces(u, 'hilo');
    gl.uniform4f(u.uCam, this.cam.x, this.cam.y, this.cam.z, 0); gl.uniform1f(u.uLargo, hasta);
    gl.bindVertexArray(this.hilo.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.hilo.n);
  }
}
