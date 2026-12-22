// Rashoumon: o portão demoníaco. A textura é entalhada por código: cada pixel tem altura, material e tom.
// Da altura saem a luz (de cima, à esquerda), as sombras e o relevo 3D de verdade. 1 pixel = 1 pixel do boneco (7 cm): o portão tem uns 9 m.
export const W = 172, H = 130; const MX = W / 2;
const { sin, cos, abs, hypot, sqrt, atan2, floor, round, max, min, PI } = Math, mix = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, suave = u => (u = cl(u), u * u * (3 - 2 * u));
const hh = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
const ru = (x, y, s = 0) => { const i = floor(x), j = floor(y), f = x - i, e = y - j, u = f * f * (3 - 2 * f), v = e * e * (3 - 2 * e); return mix(mix(hh(i + s * 17, j), hh(i + 1 + s * 17, j), u), mix(hh(i + s * 17, j + 1), hh(i + 1 + s * 17, j + 1), u), v); };
// materiais: seis tons, do mais claro ao mais escuro
export const TINTA = {
  porta: ['#a8644a', '#84453c', '#633034', '#48222d', '#311824', '#1e0f1b'], coluna: ['#ff9a6b', '#e0573f', '#b13535', '#822536', '#561a30', '#331226'],
  laca: ['#ffc09a', '#ff7f58', '#dc4438', '#a92a38', '#741c36', '#43122c'], ouro: ['#fff6bd', '#ffd35c', '#dd9a35', '#a3652c', '#6d3f26', '#42251f'],
  bronze: ['#c4efc9', '#83c4a4', '#4f9482', '#34696a', '#234850', '#162c39'], ferro: ['#c3c6da', '#8f91aa', '#626280', '#434360', '#2c2b45', '#1a192e'],
  osso: ['#fffdf0', '#fbe9c0', '#dcc094', '#aa8767', '#735450', '#472f38'], pedra: ['#c6c2d2', '#9a95ad', '#716c88', '#514c69', '#37334d', '#232036'],
  telha: ['#a99ac4', '#77679a', '#554777', '#3b3059', '#281f41', '#18122b'], vazio: ['#3a1226', '#2a0d20', '#1c0918', '#130611', '#0c040c', '#080208'],
  papel: ['#fffef0', '#f4ecd0', '#d8c9a6', '#a99578', '#75635a', '#4a3c40'], lingua: ['#ff9d92', '#e85e68', '#b93a55', '#862545', '#571735', '#320e26'], letra: ['#ffe48a', '#ffd35c', '#e8ad3f', '#a3652c', '#6d3f26', '#42251f'], tinta2: ['#7a2030', '#a5202f', '#8c1a2c', '#6d1428', '#4c0f22', '#320a1a'],
};
const NOMES = Object.keys(TINTA), ID = Object.fromEntries(NOMES.map((k, i) => [k, i]));
const LETRAS = [['#############', '#...#...#...#', '#############', '..#....#..#..', '.#..#.##..#..', '####..#######', '..#..##..#...', '.#..#.#..#...', '#####.#######', '..#...#..#...', '#.#.#.#######', '#.#.#.#..#...', '..#...#######'],
  ['......#......', '..#...#......', '..#...#......', '.###########.', '.#....#......', '#.....#......', '......#......', '..#########..', '......#......', '......#......', '......#......', '......#......', '#############'],
  ['#####...#####', '#...#...#...#', '#####...#####', '#...#...#...#', '#####...#####', '#...........#', '#...........#', '#...........#', '#...........#', '#...........#', '#...........#', '#...........#', '#.........###']];

class Talha {
  constructor() { const n = W * H; this.h = new Float32Array(n).fill(-99); this.m = new Uint8Array(n); this.t = new Float32Array(n); this.g = new Uint8Array(n); }
  // f(x, y, altura atual) devolve [altura, material, tom extra] ou nada; modo: 'max' só cobre o que é mais baixo, 'poe' substitui, 'soma' levanta ou afunda
  cada(x0, x1, y0, y1, f) { for (let j = max(0, floor(y0)); j <= min(H - 1, y1); j++) for (let i = max(0, floor(x0 + MX)); i <= min(W - 1, x1 + MX); i++) f(i - MX + .5, j + .5, j * W + i); }
  poe(x0, x1, y0, y1, f, modo = 'max') { this.cada(x0, x1, y0, y1, (x, y, k) => { const r = f(x, y, this.h[k]); if (!r) return; if (modo === 'max' && r[0] <= this.h[k]) return; this.h[k] = r[0]; if (r[1]) this.m[k] = ID[r[1]]; this.t[k] = r[2] || 0; }); }
  soma(x0, x1, y0, y1, f) { this.cada(x0, x1, y0, y1, (x, y, k) => { if (this.h[k] > -90) this.h[k] += f(x, y) || 0; }); }
  // os dois lados iguais
  par(f) { f(1); f(-1); }
  // tubo por pontos [x, y, raio, altura da base]; rug(u, lado) muda o tom
  tubo(L, mat, alt = 1, rug, modo) { const X = L.map(p => p[0]), Y = L.map(p => p[1]), R = max(...L.map(p => p[2])) + 1; this.poe(min(...X) - R, max(...X) + R, min(...Y) - R, max(...Y) + R, (x, y) => { let d = 1, U = 0, B = 0, w = 1, s = 0; for (let i = 0; i < L.length - 1; i++) { const A = L[i], C = L[i + 1], dx = C[0] - A[0], dy = C[1] - A[1], t = cl(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1)), r = max(.6, mix(A[2], C[2], t)), ex = x - A[0] - dx * t, ey = y - A[1] - dy * t, q = hypot(ex, ey) / r; if (q < d) { d = q; U = (i + t) / (L.length - 1); B = mix(A[3], C[3], t); w = r; s = ex * dy - ey * dx; } } return d < 1 && [B + w * alt * sqrt(1 - d * d), mat, rug ? rug(U, d, s) : 0]; }, modo); }
  dom(cx, cy, rx, ry, rot, b, alt, mat, modo, tom) { const c = cos(rot), s = sin(rot), R = max(rx, ry) + 1; this.poe(cx - R, cx + R, cy - R, cy + R, (x, y, h) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, d = u * u + v * v; if (d >= 1) return; return [(b == null ? h : b) + alt * sqrt(1 - d), mat, tom ? tom(u, v) : 0]; }, b == null ? 'poe' : modo); }
}
// curva suave por pontos de controle
const spline = (P, n = 8) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } o.push(P[P.length - 1]); return o; };
const perfil = (P, y) => { if (y <= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1][0]) return mix(P[i][1], P[i + 1][1], suave((y - P[i][0]) / (P[i + 1][0] - P[i][0]))); return P[P.length - 1][1]; };

const PORTA = 53, COL = 66, Y0 = 7, YP = 79, YV = 88, YB = 96, YT = 122;
// ===== o que a frente e o verso têm em comum: base, portas, colunas, viga, mísulas e telhado =====
function estrutura(T, verso) {
  // portas: tábuas em pé, com veios
  T.poe(-PORTA, PORTA, Y0, YP, (x, y) => { const q = (abs(x) + 200) % 9.2, i = floor((abs(x)) / 9.2) + (x > 0 ? 9 : 0), v = ru(x * 1.1 + i * 7, y * .055, i), n = ru(x * .9, y * .16, i + 30); return [q < 1 ? -1.4 : hh(i, 3) * .8, 'porta', (q < 1 ? 1 : 0) + (v > .74 ? .9 : v < .2 ? -.6 : 0) + (n > .86 ? .8 : 0) + (hh(i, 8) - .5) * .7]; }, 'poe');
  // base de pedra
  T.poe(-COL - 4, COL + 4, 0, Y0, (x, y) => { const l = y < 3.4 ? 0 : 1, w = 13, X = x + (l ? 6 : 0) + 300, q = X % w, i = floor(X / w) + l * 40; return [4.5 - l * 1.4 + hh(i, 2) * 1.1 - (q < 1 || (y > 3 && y < 3.6) ? 1.6 : 0), 'pedra', (q < 1 ? 1.4 : 0) + (hh(i, 5) - .5) * 1.2 + (ru(x * .5, y * .6, 4) > .72 ? .8 : 0) - (y > 6 ? .6 : 0)]; }, 'poe');
  // colunas redondas com sapata e anéis de bronze
  T.par(s => { const cx = s * (PORTA + COL) / 2, r = (COL - PORTA) / 2 + .6; T.poe(cx - r, cx + r, 5, YB, (x, y) => { const u = (x - cx) / r; if (abs(u) >= 1) return; const v = ru(x * .8, y * .07, s + 5), g = ru(x * .7 + 9, y * .3, s + 9); return [2.5 + 5.5 * sqrt(1 - u * u), 'coluna', (v > .8 ? .7 : 0) + (g > .88 ? 1.1 : 0)]; }, 'poe');
    T.poe(cx - r - 2, cx + r + 2, 4, 12, (x, y) => { const u = (x - cx) / (r + 2 - max(0, y - 9) * .6); return abs(u) < 1 && [4 + 5 * sqrt(1 - u * u), 'pedra', y > 10.5 ? -.5 : 0]; });
    for (const y of [17, 46, 72]) T.poe(cx - r - 1, cx + r + 1, y, y + 5, (x, Y) => { const u = (x - cx) / (r + .8), k = Y - y; return abs(u) < 1 && [3.6 + 5.8 * sqrt(1 - u * u) + (k < 1 || k > 5 ? .8 : 0), 'bronze', k < 1.2 || k > 4.8 ? -.5 : (abs(((x + 300) % 4) - 2) < .6 ? 1.3 : 0)]; }); });
  // moldura das portas
  T.par(s => T.poe(min(s * PORTA, s * (PORTA - 3)), max(s * PORTA, s * (PORTA - 3)), Y0, YP, () => [3, 'coluna', .4], 'poe'));
  for (let y = 21; y < 68; y += 7.6) T.par(s => T.dom(s * (PORTA - 6), y, 1.9, 1.9, 0, 1, 2, 'ouro'));
  // viga com friso dourado
  T.poe(-COL - 5, COL + 5, YP, YV, (x, y) => { const p = abs(x) > COL + 1 ? 1.2 : 0; return [8 - p + (y < YP + 1.6 || y > YV - 1 ? .8 : 0), y < YP + 1.6 || y > YV - 1 ? 'ouro' : 'coluna', ru(x * .12, y * .9, 12) > .78 ? .8 : 0]; }, 'poe');
  T.par(s => { T.poe(s * (COL + 5) - 5, s * (COL + 5) + 5, YP - 1, YV + 1, (x, y) => { const e = abs(x) - COL; return e > 1.6 && e < 6.4 && [9.4, 'ouro', e > 5.4 || e < 2.4 ? .8 : ((y + x * s) % 4 < 1.2 ? .9 : 0)]; }); });
  for (let x = -63; x <= 63; x += 9) if (abs(x) > 27 || verso) { T.dom(x, (YP + YV) / 2 + .3, 2.5, 2.5, 0, 8.6, 1.8, 'ouro'); }
  // mísulas: blocos em degrau que seguram o telhado
  T.poe(-COL - 6, COL + 6, YV, YB + 3, (x, y) => [2, 'porta', 1.6], 'poe'); for (let i = -4; i <= 4; i++) { const cx = i * 16; for (const [a, b, w, h, m] of [[0, 3, 3, 7, 'coluna'], [3, 6, 5, 9.5, 'coluna'], [6, 9, 7, 12, 'coluna']]) T.poe(cx - w, cx + w, YV + a, YV + b, (x, y) => [h, m, y > YV + b - 1 ? -2.4 : abs(x - cx) > w - 1 ? -.2 : -1], 'poe'); T.dom(cx, YV + 7.4, 1.6, 1.4, 0, 12, 1, 'ouro'); }
  // telhado: beiral curvo, com as pontas para cima; telhas em escama
  const beira = x => YB + 2 + 8 * (abs(x) / 82) ** 3.2, topo = x => YT - 1.5 + 2.5 * (abs(x) / 58) ** 2, meia = y => mix(82, 57, suave((y - YB) / (YT - YB)) ** .75);
  T.poe(-84, 84, YB, YT + 6, (x, y) => { const b = beira(x), t = topo(x); if (y < b || y > t || abs(x) > meia(y - (b - YB - 2) * .6)) return; const u = (y - b) / (t - b), Y = y - b; if (Y < 6) return [Y < 1.4 ? 17 : 18.4, 'telha', Y < 1.4 ? 1.6 : 1.1];
    const l0 = (Y - 6) / 4.6, li = floor(l0), f0 = ((x + (li & 1 ? 3.5 : 0) + 350) % 7) - 3.5, k = l0 - li, borda = .3 + .5 * (abs(f0) / 3.5) ** 2.2, L2 = k < borda ? li - 1 : li, f = ((x + (L2 & 1 ? 3.5 : 0) + 350) % 7) - 3.5, q = floor((x + (L2 & 1 ? 3.5 : 0) + 350) / 7), fundo = k < borda && k > borda - .3; return [17.4 - u * 9, 'telha', (fundo ? 2 : abs(f) > 2.9 ? 1.1 : (k >= borda && k < borda + .28 ? -1.5 : f < -1 ? -.5 : f > 1.4 ? .5 : 0)) + (hh(q, L2 + 7) > .84 ? .7 : hh(q, L2 + 60) > .86 ? -.6 : 0)]; }, 'poe');
  for (let i = -11; i <= 11; i++) { const x = i * 7.25; T.dom(x, beira(x) + 3.7, 2.9, 2.6, 0, 19, 1.8, 'ouro', 'max', (u, v) => hypot(u, v) > .82 ? 1 : hypot(u, v) < .36 ? 1.2 : 0); }
  // cumeeira
  T.poe(-60, 60, YT - 2, H, (x, y) => { const t = topo(x), k = y - t; return k > -1 && k < 5 && abs(x) < 58.5 && [9.5 + (k > 3.8 ? 1.6 : 0) + (k < .4 ? 1 : 0), k > 3.8 || k < .4 ? 'ouro' : 'telha', k > 3.8 || k < .4 ? .2 : abs(((x + 306) % 6) - 3) < .7 ? 1.4 : 0]; }, 'poe');
  T.par(s => { T.tubo(spline([[s * 55, YT + 1.6, 3, 8], [s * 61, YT + 2, 2.8, 8.5], [s * 64.5, YT + 4.4, 1.8, 9], [s * 63, YT + 6.8, .7, 9.5]]), 'ouro', 1.1); T.tubo(spline([[s * 57, YT - 1, 2, 9], [s * 67, YB + 16, 2.2, 13], [s * 77, YB + 12, 2.2, 17], [s * 83, YB + 14.6, 1.1, 18]]), 'telha', 1.2, u => abs((u * 12) % 1 - .5) < .18 ? 1.2 : -.3); T.dom(s * 79, YB + 12.4, 2.4, 2.4, 0, 18.5, 2, 'ouro'); });
}
// tiras de ferro com cravos
const cinta = (T, y, h) => { T.poe(-PORTA + 3, PORTA - 3, y, y + h, (x, Y) => { const k = Y - y; return [2.2 + (k < 1 || k > h - 1 ? .8 : 0), 'ferro', (k < 1 || k > h - 1 ? -.4 : .3) + (ru(x * .5, Y * .8, 3) > .74 ? .9 : 0)]; }, 'poe'); for (let x = 5; x < PORTA - 4; x += 7.4) T.par(s => T.dom(s * x, y + h / 2, 2.1, 2.1, 0, 2.6, 2, 'ouro')); };

export function frente() {
  const T = new Talha(); estrutura(T); cinta(T, 10, 6); cinta(T, 69, 6);
  // juba de bronze: labaredas em volta do rosto
  const chama = (P, r, b, m = 'bronze') => T.par(s => T.tubo(spline(P.map(([x, y], i) => [s * x, y, mix(r, .5, (i / (P.length - 1)) ** 1.3), b])), m, .85, (u, d, q) => abs(d - .5) < .13 && u < .8 ? .9 : 0));
  chama([[28, 60], [36, 64], [41, 71], [38, 77]], 4.6, 2); chama([[31, 50], [40, 53], [44, 60], [43, 67]], 4.8, 2.4); chama([[33, 40], [41, 42], [44.5, 49], [42.5, 55]], 4.6, 2.8); chama([[32, 30], [40, 31], [44, 37], [42, 43]], 4.6, 3.2); chama([[29, 20], [37, 20], [42, 25], [41, 31]], 4.4, 3.6); chama([[22, 13], [31, 11], [38, 14], [38.5, 20]], 4, 4);
  // crânio de laca vermelha
  const LARG = [[8, 9], [12, 17], [18, 25], [27, 32], [37, 35], [47, 33], [57, 31], [66, 27], [72, 19], [77, 7]];
  T.poe(-38, 38, 8, 78, (x, y) => { const w = perfil(LARG, y), u = abs(x) / w; if (u >= 1) return; return [4 + 6 * (1 - u ** 3) ** .6 + 1.6 * sin(cl((y - 8) / 70) * PI), 'laca', ru(x * .35 + 40, y * .3, 21) > .83 ? .5 : 0]; }, 'poe');
  // testa: rugas que descem para o centro
  T.soma(-24, 24, 57, 77, (x, y) => { const a = abs(x), f = sin((y - 60 - a * .34) * 1.05), v = suave((26 - a) / 9) * suave((y - 57) / 4) * suave((77 - y) / 5); return f * 1.15 * v; }); T.dom(0, 64, 5, 8, 0, null, 2, 'laca');
  // maçãs do rosto, têmporas e focinho
  T.par(s => { T.dom(s * 23, 40, 9.5, 7, s * -.35, null, 3.6, 'laca'); T.dom(s * 25, 60, 6, 5, s * .5, null, 1.6, 'laca'); T.dom(s * 13, 35, 8, 4, s * .35, null, 2.4, 'laca'); });
  // órbitas vazias, fundas
  T.par(s => { const cx = s * 14.6, cy = 50.5, r = s * .3, c = cos(r), n = sin(r); T.poe(cx - 13, cx + 13, cy - 9, cy + 9, (x, y, h) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * n) / 10.6, v = (-dx * n + dy * c) / 5.6, d = u * u + (v > 0 ? v * v * 1.15 : v * v); if (d < 1) return [mix(-2, 3, d ** 3), 'vazio', d < .5 ? 1.5 : 0]; if (d < 1.5) return [h + 1.5 * (1 - (d - 1) * 2), 'laca', d < 1.18 ? 1.1 : 0]; }, 'poe'); });
  // nariz largo, com narinas
  T.tubo(spline([[0, 60, 3, 11], [0, 52, 3.4, 11.4], [0, 46, 4.4, 12], [0, 42, 5.4, 12]]), 'laca', 1); T.soma(-8, 8, 52, 60, (x, y) => -1.4 * (sin((y - 52) * 1.5) > .35 ? 1 : 0) * cl((7 - abs(x)) / 3)); T.dom(0, 41, 7.2, 5.6, 0, 12.6, 7.6, 'laca', 'max', (u, v) => u * u + v * v < .8 ? -1.1 : 0); T.par(s => { T.dom(s * 9, 38.6, 5, 4.6, s * .3, 12, 5.4, 'laca'); T.dom(s * 7, 36, 2.9, 1.8, s * .4, -1, 1, 'vazio', 'poe', () => 1); });
  // boca aberta
  const cima = x => 30 - 1.4 * cos(x / 31 * PI) + 4.4 * (abs(x) / 30) ** 2.4, baixo = x => 13.4 + 19.6 * (abs(x) / 30) ** 2.6;
  T.poe(-34, 34, 10, 42, (x, y, h) => { const a = cima(x) - y, b = y - baixo(x), d = min(a, b); if (abs(x) > 30.5) return; if (d > 0) return [-2 + (d < 1.5 ? 1 : 0), 'vazio', d < 2 ? 1.6 : 0]; if (d > -3.2) return [h + 2.6 * sqrt(1 - ((d + 1.6) / 1.6) ** 2 + .001) + .6, 'laca', d > -.9 ? 1.2 : d < -2.4 ? .5 : -.4]; }, 'poe');
  // língua
  T.poe(-13, 13, 11, 25, (x, y) => { const u = x / 12, t = 22 - 4 * u * u; return abs(u) < 1 && y < t && y > baixo(x) + .5 && [2 + 3 * sqrt(1 - u * u) - (abs(x) < .8 ? 1.4 : 0) + (t - y) * .1, 'lingua', abs(x) < .8 ? 1 : 0]; });
  // dentes: fileira de cima, fileira de baixo e quatro presas
  const dente = (cx, y0, y1, w, b, curva = 0, raiz = 1.4) => T.poe(cx - w - 3, cx + w + 3, min(y0, y1), max(y0, y1), (x, y) => { const u = (y - y0) / (y1 - y0), r = w * (w > 2.6 ? (1 - u ** 1.7 * .93) : (1 - u ** 4 * .7)), X = x - cx - curva * u * u; if (curva && u < .14) { const f = sqrt(cl(u / .14)); if (abs(X) >= r * f) return; } return abs(X) < r && [b + 2.6 * sqrt(1 - (X / r) ** 2), 'osso', (u < .16 ? raiz : 0) + (X > r * .45 ? .6 : -.5) - (raiz ? 0 : .5)]; });
  for (const [x, l, w] of [[2.6, 6, 2.3], [7.6, 6.2, 2.3], [12.2, 5.6, 2], [22.6, 4.6, 1.8], [26, 3.6, 1.5]]) T.par(s => dente(s * x, cima(x) + .8, cima(x) - l, w, 12.4, 0, 0)); for (const [x, l, w] of [[2.4, 4.8, 2.1], [7, 5, 2.1], [11.4, 4.8, 1.9], [15.4, 4.4, 1.7]]) T.par(s => dente(s * x, baixo(x) - .8, baixo(x) + l, w, 6.8));
  T.par(s => { dente(s * 17.3, cima(17) + 1.8, 14.6, 3.7, 13.4, s * -1.6); dente(s * 23.4, baixo(23) - 1.5, 40.5, 3.8, 14.6, s * 2.8); });
  // sobrancelhas: labaredas douradas
  T.par(s => { const L = spline([[s * 3.4, 53.5, 2.4, 12.5], [s * 9, 56.6, 3.6, 12.8], [s * 18, 60.6, 4, 12], [s * 27, 65, 3, 10.4], [s * 33.5, 71, .7, 9]]); T.tubo(L, 'ouro', 1, (u, d) => abs(d - .55) < .14 ? .9 : 0); for (const [x, y, a, b, r] of [[8, 57.4, 8.4, 63.4, 2.1], [14, 60, 15, 65.6, 2.2]]) T.tubo(spline([[s * x, y, r, 11.6], [s * mix(x, a, .35), mix(y, b, .55), r * .8, 11.2], [s * a, b, .5, 10]]), 'ouro', 1, (u, d) => d > .3 && d < .55 ? .7 : 0); });
  // sulcos do focinho e barba de bronze
  T.par(s => { for (const [dy, f] of [[0, 1.5], [-3, 1.1]]) { const L = spline([[12, 41 + dy], [18, 39.4 + dy], [25, 40 + dy], [31, 44 + dy]]); for (let i = 0; i < L.length - 1; i++) for (let q = 0; q < 3; q++) { const x = mix(L[i][0], L[i + 1][0], q / 3), y = mix(L[i][1], L[i + 1][1], q / 3); T.cada(s * x - .5, s * x + .5, y - .5, y + .4, (a, b, k) => { if (T.m[k] === ID.laca) { T.t[k] = f; T.h[k] -= .4; } }); } } });
  for (const [x, y, a, b, c, d] of [[3.4, 11.6, 4, 7.4, 7.4, 3.6], [9.6, 12.6, 11.6, 7.6, 16.4, 5], [16.4, 15, 20, 10, 26, 9]]) chama([[x, y], [a, b], [c, d]], 3, 9.6); T.tubo([[0, 11.4, 2.6, 10.4], [0, 6.4, 1.8, 10.4], [0, 2, .5, 10]], 'bronze', 1);
  // chifres
  T.par(s => T.tubo(spline([[s * 17, 68.5, 5, 10], [s * 26, 72, 5, 11], [s * 36, 74, 4.4, 12], [s * 44.5, 79.4, 3.5, 13], [s * 48, 88, 2.4, 14], [s * 45.4, 97.5, .6, 15]]), 'osso', 1.15, (u, d) => (u < .16 ? 1.4 : 0) + (u < .74 && ((u * 15) % 1) < .26 ? 1.2 : 0) + (u > .86 ? -.4 : 0), 'poe')); T.par(s => T.dom(s * 17, 68.4, 3.6, 6, s * .35, 13, 3.6, 'ouro', 'max', (u, v) => abs(hypot(u, v) - .6) < .14 ? 1 : 0));
  // joia rachada na testa
  T.dom(0, 70, 4.6, 5.4, 0, 12, 3.4, 'ouro'); T.dom(0, 70, 3, 3.8, 0, 14.4, 2.6, 'bronze', 'poe', (u, v) => abs(u + v * .5) < .12 ? 2 : 0);
  // argolas de ferro nas faces das portas
  // junta entre as duas folhas
  T.cada(-1, 0, Y0, YP - 1, (x, y, k) => { T.h[k] -= 1.6; T.t[k] += T.m[k] === ID.laca ? 1.5 : 2.2; }); T.cada(0, 1, Y0, YP - 1, () => 0);
  // placa com o nome
  T.poe(-26, 26, YP - 1, YB + 4, (x, y) => { const e = min(26 - abs(x), y - (YP - 1), YB + 4 - y); return e < 0 ? 0 : e < 2.4 ? [18 + (e > 1.2 ? -1 : 0), 'ouro', e > 1.2 ? .9 : 0] : [15.6, 'tinta2', 3 + (ru(x * .2, y * 1.1, 6) > .7 ? .8 : 0)]; }, 'poe'); LETRAS.forEach((L, i) => L.forEach((l, j) => { for (let k = 0; k < 13; k++) if (l[k] === '#') T.poe(-21.5 + i * 15 + k, -21.5 + i * 15 + k, YB + .5 - j, YB + .5 - j, () => [16.8, 'letra', 0], 'poe'); }));
  // selos de papel, tortos e gastos
  for (const [cx, cy, r, s] of [[-59.5, 58, .1, 1], [59, 32, -.14, 2], [45, 26, .2, 3]]) { const c = cos(r), n = sin(r); T.poe(cx - 9, cx + 9, cy - 11, cy + 11, (x, y, h) => { const dx = x - cx, dy = y - cy, u = dx * c + dy * n, v = -dx * n + dy * c; if (abs(u) > 3.6 || v > 8 || v < -7.4 + 1.8 * ru(u * .8, s, 5)) return; const tr = abs(u) < 2.4 && v < 5.6 && v > -5 && (abs(v - 4) < .6 || abs(u) < .6 || abs(v + 1) < .6 && u < 2 || abs(v + 4) < .6) || abs(v - 6.6) < .5 && abs(u) < 1.6; return [(s === 3 ? 8.6 : 9.4) + .4 * sin(v * .9), tr ? 'tinta2' : 'papel', tr ? 0 : v < -5.6 ? 1 : 0]; }, 'poe'); }
  desgaste(T, 1); return pinta(T);
}
export function verso() {
  const T = new Talha(); estrutura(T, 1); cinta(T, 14, 6); cinta(T, 66, 6);
  // travessas em X e a tranca
  T.par(s => { for (const f of [1, -1]) T.poe(0, 0, 0, 0, () => 0); T.poe(min(s * 4, s * 50), max(s * 4, s * 50), 20, 66, (x, y) => { const a = (abs(x) - 4) / 46, b = (y - 20) / 46; for (const [d, h] of [[a - b, 5.4], [a + b - 1, 4.2]]) if (abs(d) < .085) return [h, 'coluna', abs(d) > .066 ? .9 : ru(x * .3, y * .3, 8) > .75 ? .6 : 0]; }); T.dom(s * 27, 43, 4.4, 4.4, 0, 5, 3.4, 'bronze', 'max', (u, v) => abs(hypot(u, v) - .62) < .14 ? 1 : 0); });
  T.poe(-50, 50, 39, 48, (x, y) => [9 + (y > 47 || y < 40 ? -.8 : 0), 'porta', -1.3 + (y < 40.6 ? 1.6 : 0) + (ru(x * .1, y * 1.2, 14) > .72 ? 1 : 0)], 'poe'); T.par(s => { for (const x of [13, 41]) T.poe(s * x - 3.4, s * x + 3.4, 36, 51, (X, y) => [11.4 + (abs(X - s * x) > 2.4 ? .8 : 0), 'ferro', 0], 'poe'); for (const x of [13, 41]) for (const y of [37.8, 49.2]) T.dom(s * x, y, 1.6, 1.6, 0, 12.2, 1.4, 'ouro'); });
  T.cada(-1, 0, Y0, YP - 1, (x, y, k) => { if (T.h[k] < 8) { T.h[k] -= 1.4; T.t[k] += 2; } }); desgaste(T, 2); return pinta(T);
}
// lascas, rachaduras e marcas de garras
function desgaste(T, s) {
  const risco = (x0, y0, x1, y1, w, f) => { const n = hypot(x1 - x0, y1 - y0); for (let i = 0; i <= n; i += .5) { const u = i / n, x = mix(x0, x1, u) + (ru(u * n * .3, s, 40) - .5) * 1.6, y = mix(y0, y1, u), r = w * sin(u * PI) ** .6; T.cada(x - r, x + r, y, y, (a, b, k) => { if (T.h[k] > -90) { T.t[k] += f; T.h[k] -= .5; } }); } };
  if (s === 1) for (let i = 0; i < 3; i++) risco(-51 + i * 3.2, 36 - i * 1.2, -46 + i * 3.2, 20 - i * .8, .8, 1.6); for (const [a, b, c, d] of s === 1 ? [[27, 66, 22, 57], [-30, 47, -25, 40], [55, 60, 60, 51], [-62, 40, -57, 30]] : [[20, 60, 27, 50], [-38, 30, -30, 22], [57, 62, 61, 50]]) risco(a, b, c, d, .5, 1.6);
  for (let k = 0; k < W * H; k++) { const x = k % W, y = floor(k / W), m = NOMES[T.m[k]]; if ((m === 'laca' || m === 'coluna') && ru(x * .33, y * .33, 50 + s) > .9) T.t[k] += .8; if (m === 'ouro' && ru(x * .4, y * .4, 60 + s) > .84) T.t[k] += .8; if (m === 'bronze' && ru(x * .45, y * .3, 70) > .8) T.t[k] -= .8; }
}
// luz, sombra e contorno: escolhe um dos seis tons de cada pixel
function pinta(T) {
  const { h, m, t } = T, cor = new Array(W * H).fill(0), al = new Int8Array(W * H), dentro = (i, j) => i >= 0 && j >= 0 && i < W && j < H, at = (i, j, d) => { if (!dentro(i, j)) return d; const v = h[j * W + i]; return v < -90 ? d : v; }, L = [-.52, .62, .59], tons = new Uint8Array(W * H);
  const bl = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const c = h[j * W + i]; if (c < -90) continue; let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const v = at(i + a, j + b, c), w = (a ? 1 : 2) * (b ? 1 : 2); s += cl(v, c - 2.5, c + 2.5) * w; n += w; } bl[j * W + i] = s / n; }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, c = h[k]; if (c < -90) continue; const B = (a, b) => dentro(i + a, j + b) && h[(j + b) * W + i + a] > -90 ? cl(bl[(j + b) * W + i + a], bl[k] - 2.4, bl[k] + 2.4) : bl[k], nx = -(B(1, 0) - B(-1, 0)) / 2, ny = -(B(0, 1) - B(0, -1)) / 2, n = hypot(nx, ny, 1), l = (nx * L[0] + ny * L[1] + L[2]) / n; let v = 2.1 + (L[2] - l) * 3.7;
    let s = 0; for (let q = 1; q < 13; q++) { const d = at(round(i - q * .62), round(j + q * .74), -99) - c - q * .82; if (d > s) s = d; } v += min(m[k] === ID.osso ? .8 : 1.7, s * .75); let o = 0; for (let q = 0; q < 8; q++) { const a = q / 8 * PI * 2; o += cl(at(round(i + cos(a) * 3.4), round(j + sin(a) * 3.4), c) - c, -1.5, 5); } v += cl(o / 8, -.4, 1.6) * .62; if (max(at(i - 1, j, c), at(i + 1, j, c), at(i, j + 1, c), at(i, j - 1, c)) > c + 3.2) v += 1.1; if (at(i - 1, j, c) < c - 2 || at(i, j + 1, c) < c - 2) v -= .8;
    tons[k] = round(cl(v + t[k], 0, 5)); al[k] = m[k] === ID.vazio ? -3 : round(max(0, c) * .72); }
  // limpa pixels soltos: um tom sozinho no meio de outro some
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (h[k] < -90 || m[k] === ID.letra) continue; const V = [k - 1, k + 1, k - W, k + W]; if (V.every(q => h[q] > -90 && m[q] === m[k] && tons[q] !== tons[k])) { const s = V.map(q => tons[q]).sort(); tons[k] = s[1]; } }
  for (let k = 0; k < W * H; k++) if (h[k] > -90) cor[k] = TINTA[NOMES[m[k]]][tons[k]]; // brasa: quanto mais longe da borda do buraco, mais quente
  const vazio = Uint8Array.from(m, q => q === ID.vazio ? 9 : 0); for (let r = 1; r < 7; r++) for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (vazio[k] === 9 && [k - 1, k + 1, k - W, k + W].some(q => vazio[q] < r)) vazio[k] = r; } return { cor, al, vazio };
}

// ===== do entalhe para o 3D: cada pixel vira um bloco com a sua altura; blocos iguais vizinhos se juntam =====
const NUCLEO = 5;
function blocos() {
  const P = [], C = [], I = [], cores = new Map(), rgb = c => { let v = cores.get(c); if (!v) { const n = parseInt(c.slice(1), 16); cores.set(c, v = [n >> 16, n >> 8 & 255, n & 255]); } return v; };
  const quad = (a, b, c, d, cor, f, br) => { const n = P.length / 3, v = rgb(cor); for (const p of [a, b, c, d]) { P.push(...p); C.push(v[0] * f, v[1] * f, v[2] * f, br); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  [frente(), verso()].forEach((T, lado) => { const S = lado ? -1 : 1, at = (i, j) => i < 0 || j < 0 || i >= W || j >= H || !T.cor[j * W + i] ? 0 : NUCLEO + T.al[j * W + i], X = i => (i - W / 2) * S, Z = z => z * S, br = (i, j) => T.vazio[j * W + i] && !lado ? 40 + floor(215 * cl(T.vazio[j * W + i] / 6.5 * .85 + (ru(i * .3, j * .42, 80) - .5) * .5)) : 0;
    const linha = (n, chave, faz) => { let ini = 0, k = null; for (let i = 0; i <= n; i++) { const c = i < n ? chave(i) : null; if (c !== k) { if (k) faz(ini, i, k); ini = i; k = c; } } };
    for (let j = 0; j < H; j++) { linha(W, i => at(i, j) ? T.cor[j * W + i] + '|' + at(i, j) + '|' + br(i, j) : null, (a, b, k) => { const [c, z, q] = k.split('|'); quad([X(a), j, Z(+z)], [X(b), j, Z(+z)], [X(b), j + 1, Z(+z)], [X(a), j + 1, Z(+z)], c, 1, +q); });
      for (const [d, y, f] of [[1, j + 1, .86], [-1, j, .38]]) linha(W, i => at(i, j) > at(i, j + d) ? T.cor[j * W + i] + '|' + at(i, j) + '|' + at(i, j + d) : null, (a, b, k) => { const [c, z, n] = k.split('|'); quad([X(a), y, Z(+n)], [X(b), y, Z(+n)], [X(b), y, Z(+z)], [X(a), y, Z(+z)], c, f, 0); }); }
    for (let i = 0; i < W; i++) for (const [d, x, f] of [[-1, i, lado ? .5 : .7], [1, i + 1, lado ? .7 : .5]]) linha(H, j => at(i, j) > at(i + d, j) ? T.cor[j * W + i] + '|' + at(i, j) + '|' + at(i + d, j) : null, (a, b, k) => { const [c, z, n] = k.split('|'); quad([X(x), a, Z(+n)], [X(x), a, Z(+z)], [X(x), b, Z(+z)], [X(x), b, Z(+n)], c, f, 0); }); });
  return { P: new Float32Array(P), C: Uint8Array.from(C, v => min(255, v)), I: new Uint32Array(I) };
}
export class Portao {
  constructor(T, px) { this.T = T; this.px = px; this.malha = new T.Group(); this.malha.visible = false; this.estado = null; this.mat = null; this.luz = 1; }
  prepara() { if (this.mat) return; const T = this.T, { P, C, I } = blocos(), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('k', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(I, 1));
    this.mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { luz: { value: 1 }, brasa: { value: 0 }, pont: { value: 1 }, t: { value: 0 } }, vertexShader: 'attribute vec4 k; varying vec4 c; varying float y; void main(){ c = k; y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec4 c; varying float y; uniform float luz, brasa, pont, t;
      float bay(vec2 p){ p = mod(floor(p / 3.), 4.); float a = mod(p.x + p.y, 2.), b = mod(floor(p.x / 2.) + floor(p.y / 2.), 2.); return (a * 8. + mod(p.y, 2.) * 4. + b * 2. + mod(floor(p.y / 2.), 2.) + .5) / 16.; }
      void main(){ if (pont < .99 && bay(gl_FragCoord.xy) >= pont) discard; vec3 q = c.rgb * luz; float f = c.a > .1 ? brasa * (c.a + .1 * sin(t * 7. - floor(y) * .55)) : 0.; if (f > .78) q = vec3(1., .86, .42); else if (f > .56) q = vec3(1., .5, .16); else if (f > .34) q = vec3(.76, .17, .13); else if (f > .2) q = vec3(.42, .08, .14); gl_FragColor = vec4(q, 1.); }` });
    const m = new T.Mesh(g, this.mat); m.scale.setScalar(this.px); this.malha.add(m); this.vertices = P.length / 3; }
  // estado = { x, z, y, gira, brasa, pont, t }
  envia() { const e = this.estado; this.malha.visible = !!e; if (!e) return; this.prepara(); this.malha.position.set(e.x * this.px, e.y * this.px, e.z * this.px); this.malha.rotation.y = e.gira; const u = this.mat.uniforms; u.brasa.value = e.brasa || 0; u.pont.value = e.pont ?? 1; u.t.value = e.t || 0; u.luz.value = this.luz; }
}
