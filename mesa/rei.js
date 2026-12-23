// O Rei do Inferno (Caminho Naraka): o juiz dos mortos em 3D low poly, da cintura para cima.
// Desenho próprio, tirado do juiz do submundo dos contos e templos antigos do Japão (Enma): rosto vermelho, coroa com contas, barba em chamas e a tabuleta da sentença.
// Medidas em pixels do boneco (adulto = 25). Frente = +x, cima = +y, lado = z; a origem fica no chão, no meio do buraco de onde ele sai.
import { MATERIA, fase, sai, entra, h, fumo, massa, grao, espirra, onda, clarao, estouro, aura, dit, ru, rastro } from './vfx.js';
import { junta, raiz, bloco, brilha, fino, braco, acaso, curva } from './gigantes.js';
const { sin, cos, PI, abs, max, min, floor, hypot } = Math, TAU = PI * 2, LADOS = [-1, 1];
const mix = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const PELE = '#c2453f', PELE_C = '#dd6a52', PELE_E = '#8f2a3a', VINCO = '#6a1c34', PELO = '#2b1d40', PELO_C = '#46306a', CHAMA = ['#ffffff', '#ecd2ff', '#c48cff', '#8d55e0', '#5b34a8'];
const MANTO = '#33285c', MANTO_E = '#251c48', MANTO_C = '#44357a', GOLA = '#f0e4cc', OURO = '#e2ab4a', OURO_E = '#a8702e', PRETO = '#1b1530', CREME = '#fff4d8', UNHA = '#2a1830', JADE = '#5fc0a0', RUBI = '#e04a5a';
// desenha dentro de um referencial móvel (cabeça, queixo): tudo o que passar pelo modelo é girado antes
const CAB = 1.34;
const dentro = (M, F, f) => { const G = M.F; M.F = G ? p => G(F(p)) : F; f(); M.F = G; };
// anéis empilhados: [x, y, fundo, largura]; cor(i, a) com a = 0 na frente
const pilha = (M, L, lados, cor) => { M.aneis(L.map(([x, y, rx, rz]) => Array.from({ length: lados }, (_, j) => { const a = (j - .5) / lados * TAU; return [x + cos(a) * rx, y, sin(a) * rz]; })), (i, j) => { let a = j / lados * TAU; if (a > PI) a -= TAU; return cor(i, a, j); }); };
const fio = (M, K, cor, p, lados = 6, n = 8) => M.tubo(curva(K, n), cor, p, lados);
// ponta que pega fogo: escura na raiz, clara no fim
const mecha = (M, K, u0 = .62) => { const L = curva(K, 9), k = floor(L.length * u0); M.tubo(L.slice(0, k + 1), PELO, (u, a) => a > .55 ? PELO_C : 0, 6); brilha(M, () => M.tubo(L.slice(k), CHAMA[3], u => u > .6 ? CHAMA[1] : u > .25 ? CHAMA[2] : 0, 5)); };

// mão enorme: p = pulso apoiado; fecha 0 (aberta no chão) .. 1 (punho); s = lado
function mao(M, [x, y, z], s, fecha, giro = 0) {
  dentro(M, junta(raiz, [x, y, z], 0, giro), () => {
    M.el(5, 1, 0, 9, 5.4, 8.6, PELE, { lados: 9, voltas: 6, p: (u, v) => v > .55 ? PELE_C : v < -.3 ? PELE_E : 0 });
    for (let i = 0; i < 4; i++) { const w = (i - 1.5) * 4.4, l = [9, 11, 10.6, 8.4][s > 0 ? i : 3 - i], f = fecha, a = [11, 2.4, w * 1.02, 2.7], b = [mix(11 + l * .55, 14.5, f), mix(5.6, 2.4, f), w * 1.12, 2.6], c = [mix(11 + l, 12.4, f), mix(1.4, -3.4, f), w * 1.18, 2.1], d = [mix(12.4 + l, 8.4, f), mix(-3, -4.2, f), w * 1.2, 1.5];
      M.tubo(curva([a, b, c, d], 6), PELE, (u, k) => k > .5 ? PELE_C : k < -.5 ? PELE_E : 0, 6); if (f < .6) M.placa([d[0] - .6, d[1] + 2.4, d[2] - 1.7], [d[0] + 2.6, d[1] - 1.4, d[2]], [d[0] - .6, d[1] + 2.4, d[2] + 1.7], 1, UNHA); M.el(a[0] - .4, 4, a[2], 2.8, 2.2, 2.3, PELE_C, { lados: 6, voltas: 4 }); }
    M.tubo(curva([[1, .6, -s * 7, 3], [6, .8, -s * 11.6, 2.8], [11.6, mix(-1, 1, fecha), -s * mix(12, 7.6, fecha), 2]], 5), PELE, (u, k) => k > .5 ? PELE_C : 0, 6);
    M.tubo([[-4, .8, 0, 5.6, 6.8], [-1.6, .8, 0, 5.8, 7.2]], OURO, (u, a) => a > .4 ? '#ffd98a' : a < -.4 ? OURO_E : 0, 9); for (const w of [-4, 0, 4]) M.el(-2, 6.6, w, 1.4, 1.3, 1.3, w ? JADE : RUBI, { lados: 6, voltas: 4 });
  });
}
// tabuleta da sentença, segura pelo punho
function tabuleta(M, F) { bloco(M, F, [0, 19, 0], [3, 36, 10], (f, i, j, na, nb) => f > 1 && f < 4 ? '#f0dcae' : j === 0 || j === nb - 1 ? OURO : acaso(i + j * 7, 5) < .25 ? '#d2b078' : '#e6cb94', { topo: 1, topoz: .84, g: 3.6 }); bloco(M, F, [0, -5, 0], [4, 12, 5], '#7a3a34'); for (const d of [1.9, -1.9]) { bloco(M, F, [d, 27, 0], [.8, 6.4, 6], RUBI); for (let i = 0; i < 3; i++) bloco(M, F, [d, 19.5 - i * 5.4, 0], [.8, 3.2, 1.6 + 2.6 * (i % 2)], PRETO); } }

/* o = { olho 0..1 (pálpebra), boca 0..1, luz 0..1 (fogo dentro da boca), incl: inclinação da cabeça, olha: giro da cabeça, resp, dir / esq: { p: [x, y, z], fecha, giro }, taca: ângulo da tabuleta ou null, vira: quanto ela deita para o lado, sob: ombros erguidos enquanto só as mãos estão fora } */
export function reiDoInferno(M, t, { olho = 1, boca = 0, luz = boca, incl = 0, olha = 0, dir, esq, taca = null, vira = 0, sacode = 0, sob = 0 } = {}) {
  const r = sin(t * 1.7) * .8, bal = sin(t * 2.1) * 1.2 + sacode;
  // manto: dobras largas, gola cruzada em V e faixa na cintura
  { const Y = [-26, -8, 0, 6, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47], L = Y.map((y, i) => { const k = cl((y - 24) / 24); return [-3 + k * 6, y + r * cl(y / 30), 27 - k * k * 17, 43 - k * k * 27 - (y > 20 ? (y - 20) * .18 : 0)]; }); pilha(M, L, 40, (i, a, j) => { const f = abs(a), y = Y[i], g = cl((y - 8) / 40) * .82; if (y >= 6 && y < 14) return f < .3 ? (f < .12 ? RUBI : OURO) : y < 11 ? OURO_E : OURO; if (y >= 14 && f < g - .16) return GOLA; if (y >= 14 && f < g + .06) return OURO; if (y >= 14 && f < g + .3) return a > 0 ? '#8a3250' : '#74284a'; return j % 5 === 0 ? MANTO_E : j % 5 === 3 ? MANTO_C : MANTO; }); }
  // ombros e braços
  const alvo = { [1]: dir || { p: [32, 3, 50], fecha: 0, giro: 0 }, [-1]: esq || { p: [32, 3, -50], fecha: 0, giro: 0 } };
  for (const s of LADOS) {
    const o = [-1, 33 + r + sob, s * 34], { p, fecha = 0, giro = 0 } = alvo[s], [c, q] = braco(o, p, 27, 29, [-.7, .5, s * .7]);
    if (!sob) M.el(o[0] - 1, o[1] + 2, o[2], 15, 11, 14, MANTO, { lados: 11, voltas: 6, p: (u, v, w) => v > .72 ? OURO : v > .42 ? '#7a2c4a' : v > .3 ? OURO_E : (floor((Math.atan2(w, u) + PI) * 3) & 1) ? MANTO_E : 0 }); if (!sob) M.el(o[0] - 1, o[1] + 13, o[2], 4, 3.4, 4, OURO, { lados: 7, voltas: 4, p: (u, v) => v > .5 ? '#ffe2a0' : v < -.3 ? OURO_E : 0 });
    M.tubo(curva([[...o, 11], [...c, 10.4], [mix(c[0], q[0], .55), mix(c[1], q[1], .55), mix(c[2], q[2], .55), 11.6], [mix(c[0], q[0], .8), mix(c[1], q[1], .8), mix(c[2], q[2], .8), 12.6]], 10), MANTO, (u, a) => u > .9 ? OURO : u > .8 ? '#7a2c4a' : a > .6 ? MANTO_C : a < -.5 ? MANTO_E : 0, 10, 0);
    M.tubo([[mix(c[0], q[0], .6), mix(c[1], q[1], .6), mix(c[2], q[2], .6), 7], [mix(c[0], q[0], .96), mix(c[1], q[1], .96), mix(c[2], q[2], .96), 6]], PELE, (u, a) => a > .5 ? PELE_C : a < -.4 ? PELE_E : 0, 8); mao(M, q, s, fecha, giro);
    if (s > 0 && taca != null) tabuleta(M, junta(raiz, [q[0] + 8, q[1] + 1, q[2]], taca, vira)); }
  // colar de contas
  for (let i = -6; i <= 6; i++) { const a = i / 6 * 1.25, x = 4 + cos(a) * (16 - abs(i) * .3), y = 34 + r + abs(i) * 1.35 - (6 - abs(i)) * .9, z = sin(a) * 23; M.el(x + 5, y, z, 2.6, 2.6, 2.6, i % 3 ? '#8a4a30' : JADE, { lados: 7, voltas: 5, p: (u, v) => v > .5 ? (i % 3 ? '#c07848' : '#b6f0d6') : 0 }); }
  // cabeça
  const HJ = junta(raiz, [6, 47 + r, 0], incl, olha); dentro(M, p => HJ([p[0] * CAB, p[1] * CAB, p[2] * CAB]), () => {
    M.el(1, 17, 0, 17, 19, 18, PELE, { lados: 14, voltas: 10, p: (u, v, w) => u > .55 && v > .42 && v < .52 || u > .6 && v > .62 && v < .7 ? VINCO : u > .2 && v > .1 && v < .4 && abs(w) > .55 ? PELE_C : v < -.55 || u < -.3 ? PELE_E : 0 });
    for (const s of LADOS) {
      M.el(13, 11.5, s * 10, 6.4, 5, 6, PELE_C, { lados: 8, voltas: 5, p: (u, v) => v < -.2 ? PELE : 0 });
      // olhos saltados: a pálpebra sobe quando ele acorda
      M.el(14.4, 20, s * 8.2, 5, 6, 6.4, VINCO, { lados: 9, voltas: 6 }); M.el(16.4, 20, s * 8.2, 4.4, 4.8, 5.2, olho > .05 ? '#ffe7a0' : PELE_E, { lados: 10, voltas: 7 });
      if (olho > .05) brilha(M, () => { M.el(17.6, 20, s * 8.2, 3.8, 4.4 * olho, 4.6, '#fff3c4', { lados: 10, voltas: 6 }); M.el(20.2, 19.8, s * 7.4, 1.8, 2.5 * olho, 2.1, '#ff9a3c', { lados: 8, voltas: 5 }); M.el(21.4, 19.8, s * 7.3, 1.1, 1.9 * olho, .8, '#3a0a1c', { lados: 7, voltas: 5 }); });
      M.tubo(curva([[13.6, 24.6 - (1 - olho) * 5, s * 2.6, 1.9], [19.8, 25.4 - (1 - olho) * 6, s * 7.6, 2.3], [13.6, 24.4 - (1 - olho) * 5, s * 13.6, 1.8]], 6), PELE_E, (u, a) => a > .4 ? PELE : 0, 6);
      // sobrancelhas que viram chama
      mecha(M, [[20, 23.6 - (1 - olho) * 3, s * 1.8, 1.7], [20, 26 - (1 - olho) * 3, s * 7.4, 2.5], [15.4, 28.6 - (1 - olho) * 2, s * 13.6, 2.2], [9 + bal * .3, 34 + bal * .5, s * 20.6, 1.9], [4 + bal * .6, 41 + bal, s * 26, .7]], .5);
      // orelhas compridas com argola
      M.el(-1, 14.4, s * 18.6, 3.4, 7.4, 2.8, PELE, { lados: 8, voltas: 6, p: (u, v) => v > .3 ? PELE_C : 0 }); M.el(-.6, 6.6, s * 19.4, 2.2, 3.6, 2.2, PELE_C, { lados: 7, voltas: 4 });
      { const L = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [-.6 + sin(a) * 3.8 + bal * .15, .2 + cos(a) * 3.8, s * 20.2 + bal * .1, 1.1]; }); M.tubo(L, OURO, (u, a) => a > .3 ? '#ffe2a0' : 0, 5, 0); }
      M.el(20, 9.8, s * 4.4, 3.4, 3, 3.2, PELE, { lados: 7, voltas: 5 }); M.el(22.4, 9.2, s * 4, 1, 1.1, 1.5, VINCO, { lados: 6, voltas: 4 });
    }
    M.tubo([[14.6, 20.4, 0, 2.2, 2.4], [18.6, 16.4, 0, 2.9, 3.4], [21, 12.6, 0, 3.6, 4.6]], PELE_E, (u, a) => a > .3 ? PELE : 0, 8); M.el(21.6, 11.4, 0, 4, 3.8, 5.4, PELE_C, { lados: 9, voltas: 6, p: (u, v) => v < -.25 ? PELE_E : 0 }); M.placa([18, 22.6, -1.4], [19.4, 27.6, 0], [18, 22.6, 1.4], 1, VINCO);
    // céu da boca, garganta e dentes de cima
    M.el(8, 3 - boca * 6, 0, 12.4, 5 + boca * 10, 12.6, '#2a0a20', { lados: 11, voltas: 7 }); if (luz > .05) brilha(M, () => { M.el(11, 2 - boca * 7, 0, 10.4, 2 + boca * 9 * luz, 10.6 * (.5 + .5 * luz), CHAMA[3], { lados: 10, voltas: 6 }); M.el(13.4, 1.6 - boca * 7, 0, 8.7, 1 + boca * 7 * luz, 8 * luz, CHAMA[2], { lados: 9, voltas: 6 }); M.el(16, 1.2 - boca * 7, 0, 6.8, boca * 5 * luz, 5.2 * luz, CHAMA[0], { lados: 8, voltas: 5 }); });
    M.tubo(curva([[8, 5, -14.4, 3], [18.4, 5.4, -8.4, 3.2], [21, 6.2, 0, 3], [18.4, 5.4, 8.4, 3.2], [8, 5, 14.4, 3]], 10), PELE_E, (u, a) => a > .2 ? PELE : 0, 7);
    for (let i = -3; i <= 3; i++) { const a = i * .27; bloco(M, junta(raiz, [8 + cos(a) * 12.6, 1.6, sin(a) * 15], 0, a), [0, 0, 0], [2.4, abs(i) === 2 ? 6 : 4, 3.4], CREME, { topo: 1, g: 9 }); }
    // queixo
    dentro(M, junta(raiz, [-1 * boca, 4 - boca * 3.4, 0], -boca * .62), () => {
      M.el(8, -7, 0, 14, 7.4, 14.4, PELE, { lados: 12, voltas: 7, p: (u, v) => v > .5 ? '#5a1530' : v < -.3 ? PELE_E : 0 }); M.tubo(curva([[6, -3, -14, 2.4], [18, -2.8, -8.6, 2.7], [21.4, -2.8, 0, 2.7], [18, -2.8, 8.6, 2.7], [6, -3, 14, 2.4]], 10), PELE_C, (u, a) => a < -.2 ? PELE : 0, 7);
      for (const s of LADOS) { M.tubo(curva([[17.4, -2, s * 8.4, 2.6], [20.4, 3.4, s * 9.6, 2.1], [19.4, 9.4, s * 10.6, .6]], 6), CREME, (u, a) => a < -.4 ? '#d8bc94' : 0, 6); } for (let i = -2; i <= 2; i++) bloco(M, raiz, [19.6 - abs(i) * .5, .4, i * 3], [2, 3.4, 2.6], '#f0dcb8', { g: 9 });
      // barba: mechas grossas que terminam em fogo
      for (let k = 0; k < 2; k++) for (let i = -4 + k; i <= 4 - k; i += 1) { const v = k ? i : i + (i > 0 ? -.0 : 0), a = v / 4 * 1.45, l = (k ? 15 : 27) - abs(v) * (k ? 1.6 : 3.4) + acaso(i + 9, 3 + k) * 7, b = sin(t * 2.6 + i * 1.3 + k * 2) * 2.4 + bal * .5, R = k ? 14.4 : 11, X = 7 + cos(a) * R, Z = sin(a) * (R + 2.8); mecha(M, [[X, -6 + k * 1.4, Z, 3.4 - k * .6], [X + 3.4 * cos(a), -11, Z * 1.16, 3.7 - k * .7], [X + 5 * cos(a) + b * .3, -10 - l * .5, Z * 1.3 + b * .4 + sin(i * 2) * 1.2, 2.6 - k * .4], [X + 3 * cos(a) + b * .7, -10 - l, Z * 1.26 + b, .5]], k ? .44 : .5); }
    });
    // bigode
    for (const s of LADOS) { const b = sin(t * 2.3 + s) * 1.6; mecha(M, [[22.6, 7.4, s * 2, 1.7], [22.2, 7 + boca * 1.4, s * 9, 2.2], [16.6, 2.4 + boca * 2, s * 18, 2], [14 + b, -6 + boca * 5 + b * .5, s * 26 + b, .7]], .66); }
    // cabelo atrás
    for (let i = -3; i <= 3; i++) { const b = sin(t * 1.9 + i) * 2; mecha(M, [[-9, 24, i * 4.8, 5], [-16, 14, i * 6, 5], [-19 + b * .4, 2, i * 6.8 + b * .4, 3.6], [-20 + b, -10, i * 7.4 + b, 1]], .66); }
    // coroa: aro com pedras, barrete em gomos, placa com a marca de rei e duas asas douradas de onde caem as contas
    pilha(M, [[0, 28.4, 17.6, 18.6], [0, 30, 19, 20], [0, 35, 18.8, 19.8], [0, 36.6, 17.4, 18.4]], 16, (i, a, j) => i === 1 ? (j % 4 === 2 ? RUBI : j % 4 === 0 ? JADE : PRETO) : i ? OURO : OURO_E); pilha(M, [[0, 36, 16.8, 17.8], [-1, 43, 17.4, 18.2], [-2, 50, 15.4, 16.2], [-3, 55, 10.6, 11.2], [-3.6, 57.4, 3.6, 3.8]], 16, (i, a, j) => j % 4 === 0 ? OURO : j % 4 === 2 ? MANTO_C : MANTO_E); M.el(-3.6, 60.4, 0, 3.8, 3.8, 3.8, RUBI, { lados: 8, voltas: 6, p: (u, v) => v > .5 ? '#ff9a9a' : v < -.6 ? OURO : 0 });
    { const Q = junta(raiz, [18.6, 42.6, 0], .1); bloco(M, Q, [0, 0, 0], [3, 19, 17], (f, i, j, na, nb) => j === 0 || i === 0 || i === na - 1 ? OURO_E : OURO, { topo: 1, topoz: 1.1, g: 3 }); bloco(M, Q, [0, 11.4, 0], [2.6, 5, 12], '#ffd98a', { topo: .5, topoz: .3 }); const m = (y, h, l) => bloco(M, Q, [1.7, y, 0], [1.2, h, l], '#6a1428', { g: 20 }); m(6, 2.4, 11); m(.2, 2.4, 9); m(-6, 2.6, 13); bloco(M, Q, [1.75, 0, 0], [1.2, 12, 2.6], '#6a1428', { g: 20 }); }
    for (const s of LADOS) { M.tubo(curva([[1, 34, s * 18.4, 3.6], [0, 37, s * 26, 3.2], [-1, 45, s * 32, 2.5], [-1, 54, s * 33.4, .7]], 8), OURO, (u, a) => a > .4 ? '#ffe2a0' : a < -.4 ? OURO_E : 0, 7); M.el(3, 33, s * 20, 4.4, 4.4, 2, '#ffd98a', { lados: 9, voltas: 5 }); M.el(4, 33, s * 21.4, 2.4, 2.4, 1.6, RUBI, { lados: 7, voltas: 4 });
      for (let i = 0; i < 6; i++) { const b = bal * i * .22; M.el(0 + b * .6, 31 - i * 3.7, s * 27.4 + b * .5, 1.7, 1.8, 1.7, [CREME, RUBI, CREME, JADE, CREME, RUBI][i], { lados: 6, voltas: 4 }); } }
  });
}

// ============================== a cena do jutsu ==============================
const ALMA = { ...MATERIA.katon, c: ['#ffffff', '#e6fcff', '#aeeaff', '#6fb6ee', '#4a72c4', '#2c3f86'] }, RX = { ...MATERIA.katon, c: ['#ffffff', '#ecd2ff', '#c48cff', '#8d55e0', '#5b34a8', '#33206e'], fumo: ['#a893c8', '#6f5a98', '#43356a'] }, CURA = { ...MATERIA.katon, c: ['#ffffff', '#d8fff0', '#9af0d0', '#5fc0a0', '#3a8a80', '#24585c'] };
// tira do modelo tudo o que está abaixo do chão: assim ele sai mesmo de dentro do buraco
const corta = (M, y0 = .2) => { const { p, k } = M; let n = 0; for (let i = 0; i < M.n; i += 3) { const j = i * 3; if (p[j + 1] < y0 && p[j + 4] < y0 && p[j + 7] < y0) continue; if (n !== i) { for (let q = 0; q < 9; q++) p[n * 3 + q] = p[j + q]; for (let q = 0; q < 12; q++) k[n * 4 + q] = k[i * 4 + q]; } for (let q = 1; q < 9; q += 3) if (p[n * 3 + q] < y0) p[n * 3 + q] = y0; n += 3; } M.n = n; };
const E = .74, volta = u => { const q = u - 1; return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.3 * q * q * q + 1.3 * q * q; };      // passa um pouco do ponto e assenta
// 0,30 círculo · 0,62 e 0,84 as mãos agarram a beira · 1,0–1,6 ele se puxa para fora · 1,7 abre os olhos · 2,0 a boca · 3,34 a sentença · 4,1 afunda
export const NARAKA = { n: 'Rei do Inferno (Caminho Naraka)', nv: 1, d: 5.2, q: 'o juiz dos mortos sai da terra, devolve o corpo e dá a sentença', f(g, c) {
  const t = c.t, D = 60, X = c.O.x + D * g.V.rz, Z = c.O.z - D * g.V.rx, A = Math.atan2(g.V.rx, -g.V.rz), ca = cos(A), sa = sin(A), abre = sai(fase(t, .12, .6)) * (1 - entra(fase(t, 4.7, 5.1))), some = fase(t, 4.1, 4.85);
  const y = t < 1 ? -124 : mix(-124, 0, volta(fase(t, 1, 1.62))) - 150 * some * some, W = (f, a, s) => [X + (ca * f - sa * s) * E, y + a * E, Z + (sa * f + ca * s) * E], H = yw => (yw - y) / E;
  c.escuro(.62 * sai(fase(t, .2, 1)) * (1 - fase(t, 4.4, 5))); if (t < 1.6) ; else if (t < 4.1) { c.eu.an = 'selo'; c.eu.i = 3; }
  // chão: o selo gira, o buraco abre no meio e a beira pega fogo
  const R = 47 * abre; if (R > 3) { g.chao(X, Z, R + 9, (a, b, d) => { const q = Math.atan2(b, a) / TAU; if (d < R * .86) { const e = ((q * 3 + d * .03 - t * .5) % 1 + 1) % 1; return d > R * .72 && (a + b & 1) ? '#5b34a8' : e < .12 && d > 8 ? '#33206e' : '#0d0718'; } if (d < R * .94) return d < R * .9 ? '#ecd2ff' : '#c48cff'; if (d < R + 7 && d > R + 5.6) return '#8d55e0'; const k = ((q + t * .06) * 28 % 1 + 1) % 1; return d > R * .97 && d < R + 4.6 && k < .55 && (k > .16 || (floor(d) & 1)) && dit(a + 64, b + 64, abre * 1.3) ? '#c48cff' : 0; }, 1);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, l = (16 + 14 * h(i, 3)) * sai(fase(t, .3 + h(i) * .3, .9)) * (1 - fase(t, 4.6, 5)); for (let k = 0; k < l; k += 2) { const w = a + (ru(k * .2, i, 5) - .5) * .5; g.q(X + cos(w) * (R + 6 + k), .6, Z + sin(w) * (R + 6 + k), k < l * .6 ? 2 : 1, 1, k < l * .4 ? '#c48cff' : '#5b34a8', 2); } } }
  const fogo = sai(fase(t, .5, 1)) * (1 - fase(t, 4.55, 5)); if (fogo > .1) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + .1, F = sin(a - A) , q = cos(a - A); if (q > .45 && abs(F) < .62) continue; massa(g, RX, X + cos(a) * R * .95, 3, Z + sin(a) * R * .95, (3.6 + 2.6 * h(i, 2) + 1.4 * sin(t * 9 + i * 2)) * fogo, t + i * .37, i); }
  // ele
  if (t > .3 && some < 1) {
    const pega = (t0, s) => { const u = fase(t, t0 - .3, t0), solta = fase(t, 4.35, 4.8); if (u < 1) return { p: [mix(14, 33, u), H(u < .6 ? mix(-30, 40, sai(u / .6)) : mix(40, 4, entra((u - .6) / .4))), s * mix(26, 51, sai(u))], fecha: 0, giro: s * .12 }; return { p: [33 - solta * 10, H(4 - solta * 26 + (solta ? sin(t * 40) * .6 : 0)), s * (51 - solta * 6)], fecha: .16 + .3 * fase(t, .95, 1.2) * (1 - fase(t, 1.5, 1.7)) + .5 * solta, giro: s * .12 }; };
    const dir = pega(.62, 1), esq = pega(.84, -1); let taca = null;
    // a tabuleta sai da manga, sobe e desce com a sentença
    const ergue = suave(fase(t, 2.72, 3.12)), cai = entra(fase(t, 3.2, 3.34)), guarda = suave(fase(t, 3.75, 4.1)); if (t > 2.72 && t < 4.1) { const k = ergue * (1 - guarda), alto = [18, 74, 58], baixo = [46, 7, 44], q = alto.map((v, i) => mix(v, baixo[i], cai)); dir.p = dir.p.map((v, i) => mix(v, q[i], k)); dir.fecha = max(dir.fecha, fase(t, 2.72, 2.95) * (1 - fase(t, 3.95, 4.1))); dir.giro = mix(.12, -.1, k); taca = mix(.55, -1.42, cai) * k; if (t > 4) taca = null; }
    const boca = suave(fase(t, 1.95, 2.2)) * (1 - suave(fase(t, 2.95, 3.2))) + .5 * suave(fase(t, 3.24, 3.36)) * (1 - fase(t, 3.6, 3.9)), olho = sai(fase(t, 1.68, 1.8)) * (1 - fase(t, 4.05, 4.25)), bate = cai * (1 - fase(t, 3.45, 3.9));
    g.modelo.traco = 1; g.modelo.em(X, y, Z, A, 0, E, 0, 1); reiDoInferno(g.modelo, t, { olho, boca, luz: boca, incl: mix(-.1, .3, suave(fase(t, 1.2, 1.7))) + .1 * boca - .16 * bate - .3 * some, olha: .16 * sin(t * 1.3) * (1 - cai) + .12 * ergue * (1 - guarda), dir, esq, taca, vira: 1.05 * cai * (1 - guarda), sob: t < 1.7 ? max(0, -y / E - 34) : 0, sacode: 9 * (1 - fase(t, 1, 1.9)) * (t > 1 ? sin(t * 17) : 0) + 5 * bate * sin(t * 24) }); if (y < 0) corta(g.modelo);
    if (t > 1.68 && t < 1.9) { const e = 1 - abs(fase(t, 1.68, 1.9) * 2 - 1); for (const s of LADOS) { const p = W(34, 74, s * 11); g.ras(p[0], p[1], p[2] + 1, -16, 16, -3, 3, (a, b) => abs(a) / 16 + abs(b) * .55 < e ? '#fff3c4' : 0); } } }
  // terra e fumaça: cada mão, a subida, a sentença e a volta
  for (const [t0, s] of [[.62, 1], [.84, -1]]) { const p = [X + (ca * 36 - sa * s * 51) * E, 2, Z + (sa * 36 + ca * s * 51) * E]; if (t > t0 && t < t0 + 1) { espirra(g, MATERIA.doton, ...p, t - t0, 16, 60, { s: 4 + s, cima: .7 }); onda(g, MATERIA.doton, p[0], p[2], 24 * sai((t - t0) / .3), 4, (t - t0) / .45); for (let i = 0; i < 4; i++) fumo(g, p[0] + (h(i, s + 3) - .5) * 22, 4, p[2] + (h(i, s + 6) - .5) * 14, 7, (t - t0) / .7, MATERIA.doton.fumo, i); } c.treme(t0, .3, 2.4); }
  if (t > 1 && t < 2) { espirra(g, MATERIA.doton, X, 4, Z, t - 1.02, 30, 92, { s: 11, cima: .7 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; fumo(g, X + cos(a) * 34, 5, Z + sin(a) * 30, 10, (t - 1.02 - (i % 3) * .07) / .8, i % 2 ? RX.fumo : MATERIA.doton.fumo, i); } } if (t > 4.2) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3; fumo(g, X + cos(a) * 32, 5, Z + sin(a) * 28, 11, (t - 4.3 - (i % 4) * .08) / .7, RX.fumo, i); }
  // almas: saem da boca, rodam em volta de quem lançou e devolvem o corpo
  const ox = c.O.x, oz = c.O.z; for (let i = 0; i < 5; i++) { const t0 = 2.02 + i * .1, u = fase(t, t0, t0 + .55), k = t - t0; if (k < 0 || t > 3.42) continue; const m0 = W(33, 46, 0), lug = q => { const w = fase(q, t0, t0 + .55), a = i / 5 * TAU + q * 4.4, r = 19 - 9 * fase(q, 2.9, 3.34), p = [ox + cos(a) * r, 9 + i * 3 + 5 * sin(q * 3 + i) + 8 * fase(q, 2.8, 3.34), oz + sin(a) * r * .85], s = suave(w); return [mix(m0[0], p[0], s), mix(m0[1], p[1], s) + 16 * sin(s * PI), mix(m0[2], p[2], s)]; }; const f = 1 - fase(t, 3.3, 3.42); for (let j = 6; j > 0; j--) { const p = lug(t - j * .035); if (t - j * .035 > t0) g.q(p[0], p[1] + 2, p[2], max(1, 4 - j * .5) * f, max(1, 4 - j * .5) * f, j > 4 ? '#4a72c4' : j > 2 ? '#6fb6ee' : '#aeeaff', 8); } const p = lug(t); massa(g, ALMA, ...p, 4.4 * f, t + i, i); if (f > .5) for (const e of [-1.5, 1.5]) g.q(p[0] + e * g.V.rx, p[1] + 1, p[2] + e * g.V.rz, 1, 2, '#2c3f86', 30); }
  const cura = fase(t, 2.6, 3) * (1 - fase(t, 3.9, 4.4)); if (cura > 0) { aura(g, CURA, ox, 0, oz, t, cura * .8); c.eu.tom = [t > 3.34 && t < 3.44 ? '#ffffff' : '#9af0d0', t > 3.34 && t < 3.44 ? .8 : .34 * cura]; for (let i = 0; i < 16; i++) { const w = (t * .9 + h(i, 7)) % 1, a = h(i, 8) * TAU; g.q(ox + cos(a) * 13, 2 + w * 40, oz + sin(a) * 10, w > .7 ? 1 : 2, w > .7 ? 1 : 2, CURA.c[1 + (i % 3)], 10); } g.luz(ox, oz, 40, '#9af0d0', cura * .8); }
  // a sentença: a tabuleta bate na beira do buraco
  { const p = [X + (ca * 78 - sa * 44) * E, 3, Z + (sa * 78 + ca * 44) * E], k = t - 3.34; if (k > 0 && k < 1.2) { clarao(g, RX, p[0], 6, p[2], 17, k); onda(g, RX, p[0], p[2], 74 * sai(k / .5), 7, k / .7); onda(g, CURA, ox, oz, 40 * sai(k / .45), 5, k / .6, 2); espirra(g, RX, ...p, k, 22, 90, { s: 21, cima: .6 }); espirra(g, MATERIA.doton, ...p, k, 14, 70, { s: 23, cima: .6 }); for (let i = 0; i < 5; i++) fumo(g, p[0] + (h(i, 31) - .5) * 26, 5, p[2] + (h(i, 32) - .5) * 18, 8, k / .7, RX.fumo, i); g.luz(p[0], p[2], 80, '#ecd2ff', 1 - k / .5); } c.claro(.28 * (1 - fase(t, 3.34, 3.6)) * (t >= 3.34 ? 1 : 0)); c.treme(3.34, .55, 4); }
  c.treme(1, .62, 2.6); c.treme(4.2, .6, 1.6); if (abre > .1) g.luz(X, Z, 96, '#a066e8', abre * (.7 + .1 * sin(t * 13))); } };
function suave(u) { return u * u * (3 - 2 * u); }
