// Encostas: paredões e barrancos com forma e superfície próprias, no lugar dos blocos.
// Forma: cada quina do mapa desliza para alisar os degraus, a parede ganha inclinação e saliências, e o chão de cima e o de baixo acompanham (não sobra fresta).
// Superfície: rocha, terra, areia, arenito, rocha escura e rocha nevada, desenhadas pixel a pixel, com a luz das facetas.
import { FAMILIA } from './chao.js';

// chãos construídos ficam retos: pedra de rua, praça, cascalho, tábua, tatame, plantações, diques, adobe...
const NATURAL = new Uint8Array(256); for (const t of [0, 1, 2, 3, 8, 9, 10, 11, 13, 14, 15, 16, 26, 27, 34, 39, 40, 41, 42, 43, 45, 46, 47, 48]) NATURAL[t] = 1;
export const MATERIA = { terra: 0, rocha: 1, areia: 2, arenito: 3, escura: 4, neve: 5 };
export const materiaDe = (t, fk) => !NATURAL[t] ? -1 : t === 46 || t === 48 ? 4 : MATERIA[fk] ?? -1;

const MAXD = .32, sorte = (a, b, c) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// casas que não podem se mexer: as construídas e as que ficam debaixo de prédio
export function casasFirmes({ N, TM, OB }, temCasa) { const f = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) f[i] = NATURAL[TM[i]] ? 0 : 1;
  for (const o of OB) { if (o.arv || !(o.fx > 1 || o.fy > 1 || temCasa(o.name))) continue; for (let x = Math.max(0, Math.floor(o.x)); x < Math.min(N, o.x + o.fx); x++) for (let y = Math.max(0, Math.floor(o.y)); y < Math.min(N, o.y + o.fy); y++) f[x * N + y] = 1; } return f; }

// deformação de um bloco do mapa: devolve pos(quina x, quina y, nível) → deslocamento [x, y], em casas
export function deforma({ N, HM, TM, isWater }, firme, x0, y0, G) {
  const V = 3, L = G + 1 + V * 2, at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? -1 : x * N + y, I = (a, b) => (a + V) * L + b + V;
  let X = new Float32Array(L * L), Y = new Float32Array(L * L); const lig = new Uint8Array(L * L), info = new Array(L * L);
  for (let a = -V; a <= G + V; a++) for (let b = -V; b <= G + V; b++) { const vx = x0 + a, vy = y0 + b, c = [at(vx - 1, vy - 1), at(vx, vy - 1), at(vx - 1, vy), at(vx, vy)], k = I(a, b); if (c.some(i => i < 0) || c.some(i => firme[i])) continue;
    const h = c.map(i => HM[i]); let m = 0; if (h[0] !== h[2]) m |= 1; if (h[1] !== h[3]) m |= 2; if (h[0] !== h[1]) m |= 4; if (h[2] !== h[3]) m |= 8; if (!m) continue; lig[k] = m;
    const hi = Math.max(...h), lo = Math.min(...h), gx = h[1] + h[3] - h[0] - h[2], gy = h[2] + h[3] - h[0] - h[1], l = Math.hypot(gx, gy); let queda = false; for (let j = 0; j < 4; j++) if (h[j] === hi && isWater(TM[c[j]])) queda = true;
    if (l) info[k] = { hi, lo, dx: -gx / l, dy: -gy / l, queda, vx, vy }; }
  for (let v = 0; v < V; v++) { const A = X.slice(), B = Y.slice(); for (let a = -V + 1 + v; a < G + V - v; a++) for (let b = -V + 1 + v; b < G + V - v; b++) { const k = I(a, b), m = lig[k]; if (!m) continue; let sx = 0, sy = 0, n = 0; const viz = (q, dx, dy) => { sx += dx + X[q]; sy += dy + Y[q]; n++; }; if (m & 1) viz(k - L, -1, 0); if (m & 2) viz(k + L, 1, 0); if (m & 4) viz(k - 1, 0, -1); if (m & 8) viz(k + 1, 0, 1);
      if (n < 2) continue; const u = X[k] + (sx / n - X[k]) * .5, w = Y[k] + (sy / n - Y[k]) * .5; A[k] = Math.max(-MAXD, Math.min(MAXD, u)); B[k] = Math.max(-MAXD, Math.min(MAXD, w)); } X = A; Y = B; }
  // para fora, conforme desce: inclinação mais saliências, em nós a cada 3 níveis (assim paredes vizinhas sempre se encontram)
  const no = (q, k) => k >= q.hi ? 0 : Math.min(.24, .03 + (q.hi - k) * .018 + (q.queda ? 0 : (sorte(q.vx, q.vy, k) - .25) * Math.min(.2, (q.hi - q.lo) * .03)));
  const fora = (q, k) => { if (k >= q.hi) return 0; const a = Math.floor(k / 3) * 3, b = Math.min(q.hi, a + 3); if (a === k) return Math.max(0, no(q, k)); const u = (k - a) / (b - a); return Math.max(0, no(q, a) * (1 - u) + no(q, b) * u); };
  return (a, b, k) => { const i = I(a, b), q = info[i]; if (!q) return [X[i], Y[i]]; const f = fora(q, k); return [X[i] + q.dx * f, Y[i] + q.dy * f]; };
}
// níveis por onde a parede dobra, de cima para baixo
export function dobras(h, l) { const r = [h]; for (let k = Math.ceil(h / 3) * 3 - 3; k > l; k -= 3) r.push(k); r.push(l); return r; }
export const beiradaDe = f => f >= 1 && f <= 3 ? 1 : f >= 4 && f <= 6 ? 3 : f >= 7 && f <= 13 ? 2 : f === 18 ? 4 : 0;

export const GLSL_ENCOSTA = `
  // pedras de um muro natural: x = distância ao centro, y = largura da fresta, z = sorte da pedra, w = luz do volume dela
  vec4 pedras(vec2 q){ vec2 b = floor(q), f = fract(q), o1 = vec2(0.); float d1 = 9., d2 = 9., id = 0.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(float(i), float(j)), r = g + vec2(hh(b + g), hh(b + g + 47.)) * .74 + .13 - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; o1 = r; id = hh(b + g + 91.); } else if (d < d2) d2 = d; } return vec4(sqrt(d1), sqrt(d2) - sqrt(d1), id, dot(-o1, vec2(-.5, .86))); }

  vec3 rochaTons(float v, vec2 M, int m){ return m == 4 ? tons(vec3(.106, .133, .204), vec3(.157, .196, .275), vec3(.227, .278, .365), vec3(.325, .388, .467), vec3(.463, .537, .604), v, M) : m == 5 ? tons(vec3(.247, .267, .400), vec3(.345, .376, .518), vec3(.463, .502, .643), vec3(.612, .659, .780), vec3(.784, .827, .910), v, M) : m == 3 ? tons(vec3(.290, .122, .149), vec3(.451, .184, .180), vec3(.612, .271, .208), vec3(.761, .384, .255), vec3(.882, .545, .353), v, M) : tons(vec3(.216, .200, .298), vec3(.302, .286, .388), vec3(.412, .392, .490), vec3(.537, .518, .608), vec3(.694, .675, .737), v, M); }

  // Y = altura do pixel; fundo = quanto está abaixo do topo; base = quanto está acima do pé (tudo em pixels); L = luz da faceta
  vec3 paredao(vec2 M, float Y, float fundo, float base, int mat, int topo, bool agua, float L){
    float X = M.x, on = vn(vec2(X / 23., Y / 31.)), on2 = vn(vec2(X / 9. + 40., Y / 12.)), g = hh(vec2(X, Y)), v; vec2 tor = vec2(on2 - .5, vn(vec2(X / 11. + 9., Y / 8.)) - .5) * .5; vec3 c; float pe = smoothstep(11., 0., base) * .17;
    if (mat == 1 || mat == 4 || mat == 5) {
      float inc = Y * .22, w = vn(vec2(X / 41., Y / 90.)) * 2.2; vec4 A = pedras(vec2((X + inc) / 19. + w + tor.x * .5, Y / 58. + tor.y * .35)), B = pedras(vec2((X - inc * .6) / 8.5 + w * 2. + tor.x, Y / 21. + tor.y * .8 + 20.));
      float s = fract(Y / 37. + vn(vec2(X / 27., 3.)) * 2.3 + (A.z - .5) * .55), falha = vn(vec2(X / 14. + 90., Y / 19.)), fino = vn(vec2(X / 2.6, Y / 17.)); vec2 giro_ = vec2(hh(vec2(A.z * 91., 3.)), hh(vec2(B.z * 77., 5.))) - .5;
      v = .42 + L + giro_.x * .44 + giro_.y * .24 + A.w * .1 + (on - .5) * .24 + (fino - .5) * .16; if (A.y < .05 + .07 * falha) v -= .1 + .24 * smoothstep(.3, .6, falha); else if (A.y < .2 && giro_.x > .05) v += .07; if (B.y < .07 && falha > .46) v -= .13;
      if (s > .93) v += .2; else if (s > .86) v += .08; else if (s < .1) v -= .2 * (1. - s * 6.); if (g > .95) v += .08; else if (g < .05) v -= .08; if (fundo < 3. && topo == 0) v += .14; v -= pe; c = rochaTons(v, M, mat);
      if (mat == 5) { if ((s > .8 && s < .97 && on > .36) || (giro_.y > .22 && on2 > .5)) c = L > -.06 ? vec3(.94, .965, 1.) : vec3(.76, .82, .93); }
      else if (topo == 1 || topo == 3 || agua) { float mu = vn(vec2(X / 12. + 70., Y / 8.)) * .7 + on * .3 + (s > .84 ? .14 : 0.) - (topo == 1 || topo == 3 ? smoothstep(0., 70., fundo) * .2 : .1); if (mu > .68) c = tons(vec3(.129, .259, .216), vec3(.180, .345, .259), vec3(.255, .443, .286), vec3(.365, .545, .318), vec3(.514, .667, .369), v + .1, M); } }
    else if (mat == 3) { // arenito: faixas de cor, uma por camada, com degraus gastos
      float w = Y + (vn(vec2(X / 37., 1.)) - .5) * 11. + (on2 - .5) * 3., k = floor(w / 7.), f = fract(w / 7.), t = hh(vec2(k, 5.)); vec4 A = pedras(vec2(X / 17. + t * 9., k + .5)), B = pedras(vec2(X / 21., Y / 24.) + tor);
      v = .45 + L + (t - .5) * .42 + (on - .5) * .16 + B.w * .16; if (f > .84) v += .15; else if (f < .15) v -= .16; if (B.y < .06) v -= .2; if (t > .45 && fract(X / 19. + t * 7. + (on2 - .5) * .2) < .06) v -= .16; if (g > .94) v += .1; else if (g < .06) v -= .1; if (fundo < 3.) v += .12; v -= pe; c = rochaTons(v, M, 3); if (hh(vec2(k, 17.)) > .82) c = mix(c, vec3(.96, .66, .40), .3); }
    else if (mat == 2) { // areia firme: linhas finas e sulcos por onde ela escorre
      float w = Y + (vn(vec2(X / 29., 1.)) - .5) * 8., f = fract(w / 5.), t = hh(vec2(floor(w / 5.), 3.)), su = vn(vec2(X / 4.6, Y / 40.)); v = .5 + L + (t - .5) * .22 + (on - .5) * .2; if (f < .22 && t > .3) v -= .13; if (su > .7) v -= .12; else if (su < .24) v += .08; if (g > .93) v += .13; else if (g < .07) v -= .13; v -= pe; c = tons(vec3(.478, .349, .247), vec3(.596, .451, .310), vec3(.718, .565, .392), vec3(.827, .682, .486), vec3(.914, .796, .600), v, M); }
    else { // terra: camadas, pedras encravadas, raízes perto do topo; nos barrancos altos a rocha aflora embaixo
      float w = Y + (vn(vec2(X / 31., 2.)) - .5) * 13. + (on2 - .5) * 4., k = floor(w / 9.), t = hh(vec2(k, 11.)), f = fract(w / 9.); vec4 A = pedras(vec2(X / 12., Y / 9.5) + tor * .6), B = pedras(vec2(X / 26., Y / 23.) + tor + 7.);
      v = .44 + L + (t - .5) * .22 + (on - .5) * .22 + B.w * .14; if (f < .12) v -= .1; if (B.y < .05) v -= .13; if (g > .92) v += .13; else if (g < .08) v -= .13; if (fundo < 9.) v -= .12; v -= pe; c = tons(vec3(.204, .137, .157), vec3(.302, .200, .184), vec3(.420, .286, .224), vec3(.549, .388, .286), vec3(.675, .510, .376), v, M);
      float af = smoothstep(34., 74., fundo) * .55, r = .30 + .1 * A.z; if (A.z > .7 - af && A.x < r) { float q = .5 + L + A.w * .75 + (A.z - .8) * .3; c = A.x > r - .07 && A.w < .05 ? vec3(.204, .153, .188) : tons(vec3(.267, .239, .302), vec3(.373, .341, .392), vec3(.494, .459, .498), vec3(.624, .588, .612), vec3(.761, .729, .737), q, M); }
      else if ((topo == 1 || topo == 3) && fundo < 26.) { float kx = floor(X / 13.), rx = 3. + floor(hh(vec2(kx, 31.)) * 8.) + floor(sin(fundo * .45 + kx) * 1.4 + .5), rl = 7. + hh(vec2(kx, 37.)) * 19.; if (hh(vec2(kx, 41.)) < .5 && X - kx * 13. == rx && fundo < rl) c = vec3(.60, .44, .33) * (L > -.05 ? 1. : .78); } }
    // trepadeiras que descem do gramado
    if (topo == 1 && mat < 2) { float kx = floor(X / 17.), le = 10. + hh(vec2(kx, 51.)) * 34., cx = 5. + floor(hh(vec2(kx, 53.)) * 7.) + floor(sin(fundo * .3 + kx * 2.) * 1.6 + .5), d = X - kx * 17. - cx; if (hh(vec2(kx, 57.)) < .26 && fundo < le) { float fo = hh(vec2(X, floor(Y / 2.))); if (d == 0. || (abs(d) == 1. && fo > .35) || (abs(d) == 2. && fo > .78)) c = d < 0. ? vec3(.471, .718, .365) : fo > .6 ? vec3(.325, .612, .345) : vec3(.196, .443, .306); else if (d == 2.) c *= .8; } }
    // pé na água: faixa molhada com linha de limo
    if (agua) { float mo = 5. + 3. * on2; if (base < mo) c = c * vec3(.58, .66, .74) + vec3(0., .012, .03); else if (base < mo + 2. && g > .35) c = mix(c, vec3(.29, .45, .33), .6); }
    return c; }

  // topo de rocha e neve
  vec3 pedraCor(vec2 M, vec2 p, int f, float folga){ float m1 = vn(p * .23 + 6.), m2 = vn(p * .8 + 3.), g = hh(M);
    if (f == 18) { float du = fract(dot(p, vec2(.36, .22)) + vn(p * .24) * 2.), v = .68 + (m1 - .5) * .5 + (m2 - .5) * .3 + (du < .12 ? .12 : du > .86 ? -.16 : 0.); vec3 c = tons(vec3(.608, .698, .855), vec3(.722, .800, .914), vec3(.827, .886, .957), vec3(.914, .949, .984), vec3(.988, .996, 1.), v, M); if (g > .988 && fract(hora * .4 + g * 97.) < .3) return vec3(1.); float s = seixo(M, vec2(37., 23.), 21., .12); if (s > .5) return s < 1.5 ? vec3(.64, .66, .76) : s < 2.5 ? vec3(.44, .46, .58) : c * vec3(.86, .9, .97); return c; }
    vec2 q = vec2(M.x / 37., M.y / 17.) + vec2(m2 - .5, vn(p * .9 + 30.) - .5) * 1.1; vec4 A = pedras(vec2(q.x, -q.y)), B = pedras(vec2(M.x / 13., -M.y / 6.) + vec2(m2, m1) * 2. + 13.); float fa = vn(p * 1.3 + 15.), v = .58 + (m1 - .5) * .42 + (m2 - .5) * .24 + (A.z - .5) * .2 + (B.z - .5) * .13 + (vn(p * 3.7) - .5) * .16; if (A.y < .05 && fa > .4) v -= .24; else if (A.y < .1 && A.w > 0. && fa > .4) v += .08; if (B.y < .06 && fa > .56) v -= .13; if (g > .95) v += .09; else if (g < .05) v -= .09;
    int m = f == 16 ? 4 : f == 17 ? 3 : 1; vec3 c = rochaTons(v, M, m); float s = seixo(M, vec2(26., 15.), 23., .22); if (s > .5) return s < 1.5 ? rochaTons(.95, M, m) : s < 2.5 ? rochaTons(.45, M, m) : c * vec3(.8, .78, .84);
    if (f != 17 && vn(p * 1.1 + 80.) * .6 + vn(p * 3.3) * .4 > (folga < .6 ? .54 : .74)) c = tons(vec3(.129, .259, .216), vec3(.180, .345, .259), vec3(.255, .443, .286), vec3(.365, .545, .318), vec3(.514, .667, .369), v - .08, M); return c; }`;
