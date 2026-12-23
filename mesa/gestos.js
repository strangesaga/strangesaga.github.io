// Gestos da cozinha: poses em pixel que só existem na bancada e no palco do concurso, com o utensílio na mão.
// Os nomes começam com coz_. Quando existe coz_x_nome (coz_festa_izumi), a pessoa usa a dela; senão, a de todo mundo.
import { ANIM } from './pixel.js';

const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), sen = Math.sin, cos = Math.cos;
const pt = (c, x, y, h, a = 255) => c.px(x, y, typeof h === 'string' ? hx(h) : h, a);
// risco a partir da mão: ang 0 aponta para cima e o positivo vai para a frente
const vara = (c, H, ang, de, ate, h) => { for (let q = de; q <= ate; q += .5) pt(c, H[0] + sen(ang) * q, H[1] - cos(ang) * q, h); };
const disco = (c, x, y, r, f) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d <= r + .2) { const h = f(i, j, d); if (h) pt(c, x + i, y + j, h); } } };
const desenho = (c, x, y, L, K) => L.forEach((l, j) => [...l].forEach((k, i) => { if (K[k]) pt(c, x + i, y + j, K[k]); }));

// ---------- o que vai na mão ----------
const M = f => c => { const H = c.mao(c.D); if (H) f(c, H); };
const faca = a => M((c, H) => { vara(c, H, a, -2.5, 0, '#7a4a2e'); vara(c, H, a, 1, 7, '#e6edf4'); const n = [H[0] + cos(a), H[1] + sen(a)]; vara(c, n, a, 1, 5.5, '#9aa6ba'); });
// a concha vai da mão até um ponto certo (dx para a frente, alt acima do chão), que na cozinha fica dentro da panela
const concha = (dx, alt) => M((c, H) => { const x = 15.5 + c.D * dx * c.esc, y = c.chao - alt * c.esc, a = Math.atan2(x - H[0], H[1] - y), L = Math.hypot(x - H[0], y - H[1]); vara(c, H, a, -3.5, L, '#9a6a4c'); vara(c, H, a, -3.5, -2.5, '#6b4630'); disco(c, x, y, 1.6, (i, j) => j < 0 ? '#c9d2e0' : '#7a86a6'); });
const abano = a => M((c, H) => { vara(c, H, a, -2, 2, '#9a6a4c'); disco(c, H[0] + sen(a) * 5.5, H[1] - cos(a) * 5.5, 3.6, (i, j, d) => d > 3 ? '#b98753' : d < 1.5 ? '#cc3a2c' : '#f6e8c8'); });
const leque = (a, ab = 1) => M((c, H) => { for (let r = 2; r <= 11; r += .5) for (let k = -ab; k <= ab + .001; k += .045) pt(c, H[0] + sen(a + k) * r, H[1] - cos(a + k) * r, r > 10 ? '#3a3a48' : r < 4 || Math.abs(k * 5 % 1) < .16 ? '#2c2a36' : r > 7.5 && r < 8.6 ? '#7a6ab0' : '#d8d4e2'); });
// hashi: dois palitos retos, sempre na vertical ou na horizontal para o pixel ficar limpo; com cor, leva um bocado na ponta
const CIMA = 0, BAIXO = Math.PI, TRAS = -Math.PI / 2, hashi = (a, bocado) => M((c, H) => { const n = [Math.round(cos(a)) * 2 * c.D, Math.round(sen(a)) * 2], p = [H[0] + n[0], H[1] + n[1]]; vara(c, H, a, -1, 6, '#8a2f2a'); vara(c, p, a, -1, 6, '#c25a44'); if (bocado) for (const [x, y] of [H, [H[0] + n[0] / 2, H[1] + n[1] / 2], p]) vara(c, [x, y], a, 5.5, 6.6, bocado); });
const pincel = a => M((c, H) => { vara(c, H, a, -4, 3, '#9a6a4c'); vara(c, H, a, 3.5, 5, '#e8dcc0'); vara(c, H, a, 5.5, 7, '#2a2438'); });
const pitada = L => M((c, H) => { for (const [x, y] of L) pt(c, H[0] + c.D * x, H[1] + y, y > 3 ? '#ffe9b0' : '#ffffff'); });
const tubo = n => c => { const [x, y] = c.rosto; for (let i = 3; i < 13; i++) { pt(c, x + i, y + 1, i % 4 ? '#cdd486' : '#8a9a4a'); pt(c, x + i, y + 2, i % 4 ? '#a9b45e' : '#6f7f3e'); } if (n) for (const [i, j] of [[14, 1], [16, 0], [16, 2], [18, 1], [19, -1], [19, 3]].slice(0, n * 2)) pt(c, x + i, y + j, '#ffffff', 220); };
const chama = n => c => { const [x, y] = c.rosto; for (let i = 0; i < n; i++) { const r = .7 + i * .42, X = x + 4 + i * 1.9, Y = y + 1.4 + (i % 2 ? .5 : -.4) * (i > 1); disco(c, X, Y, r, (a, b, d) => d < r * .45 ? '#fff0a8' : d < r * .8 ? '#ffb23a' : '#e2562a'); } };
const tigela = (c, H) => { desenho(c, H[0] - 2, H[1] - 3, ['.www.', 'wwwww', 'rrrrr', '.rrr.'], { w: '#fff8e6', r: '#b5382e' }); };
const noRosto = (dx, dy, L, K) => c => { const [x, y] = c.rosto; desenho(c, x + dx, y + dy, L, K); }, copoEm = (dx, dy) => noRosto(dx, dy, ['bbbb', 'wwww', 'wwww', '.ww.'], { b: '#3f6a9a', w: '#fbf6ea' }), cuiaEm = (dx, dy) => noRosto(dx, dy, ['rrrrrr', 'RRRRRR', '.RRRR.', '..RR..'], { r: '#e2705a', R: '#b5382e' });
const PET = ['.pp.', 'pppp', 'pqqp'], KP = { p: '#fff4dc', q: '#3f5a3a' }, petisco = (dx, dy) => c => { const [x, y] = c.rosto; desenho(c, x + dx, y + dy, PET, KP); }, naMao = M((c, H) => desenho(c, H[0] - 1, H[1] - 2, PET, KP));
const junto = (...L) => c => L.forEach(f => f && f(c)), naOutra = f => c => { const H = c.mao(-c.D); if (H) f(c, H); };

// ---------- comemorações: pedacinhos que ficam em volta ----------
const aoLado = (dx, dy, L, K) => c => { const [x, y] = c.rosto; desenho(c, x + dx, y + dy, L, K); };
const FOGO1 = ['..a..', '.aba.', 'abcba', '.aba.', '..a..'], FOGO2 = ['a...b...a', '.b..a..b.', '..a.c.a..', '...ccc...', 'ba.ccc.ab', '...ccc...', '..a.c.a..', '.b..a..b.', 'a...b...a'], FOGO3 = ['b...a...b', '.........', '..a...a..', '.........', 'a.......a', '.........', '..a...a..', '.........', 'b...a...b'], KF = { a: '#ffb23a', b: '#e2562a', c: '#fff0a8' };
const TR = [['...t...'], ['...t...', '..tt...', '.tt....', 'tt.....'], ['...t...', '..ttt..', '.tt.tt.', 'tt...tt', '..ttt..'], ['...t...', '..ttt..', 'ttttttt', '.ttttt.', '..ttt..', '.tt.tt.', 'tt...tt']];      // a estrela que o pincel risca no ar
const NOTA = ['.nn', '.n.', 'nn.', 'nn.'];
// sinaizinhos de quadrinho: o balão de quem pensa, a gota de quem errou e o estalo da palma
const balao = n => aoLado(7, -11, ['.wwwwwww.', 'wwwwwwwww', 'ww' + [1, 2, 3].map(k => k <= n ? 'd' : 'w').join('w') + 'ww', 'wwwwwwwww', '.wwwwwww.', '..ww.....', '.w.......'], { w: '#fffaf0', d: '#4a3a5a' });
const gota = (dx, dy) => aoLado(dx, dy, ['.b.', '.b.', 'bcb', 'bbb'], { b: '#7cc4ea', c: '#e4f6ff' }), estalo = junto(aoLado(5, 4, ['..w', '.w.', '...', 'ww.'], { w: '#ffffff' }), aoLado(-7, 4, ['w..', '.w.', '...', '.ww'], { w: '#ffffff' }));

const F = (nome, ms, q) => ({ nome, ms, q });
const COZ = {
  // na tábua: uma mão segura, a outra desce junto com a faca da cena
  coz_tabua: F('Na tábua', 520, [{ a: .95, ca: .35, b: 1.75, cb: .5, h: 1 }, { a: .95, ca: .35, b: 1.65, cb: .5, u: 1, h: 1 }]),
  coz_corta: F('Picar', 90, [{ a: .95, ca: .35, b: 2.5, cb: .45, i: -1, ms: 70 }, { a: .95, ca: .35, b: .95, cb: .25, u: 2, i: 2, h: 1, ms: 90 }, { a: .95, ca: .35, b: 1.05, cb: .25, u: 2, i: 2, h: 1, ms: 150 }, { a: .95, ca: .35, b: 1.75, cb: .45, u: 1, i: 1, ms: 120 }]),
  // no palco não há faca de cena: ela vai na mão, e a panelinha fica em cima do balcão
  coz_pica: F('Picar no balcão', 90, [{ a: .95, ca: .35, b: 2.4, cb: .3, i: -1, ut: faca(.75), ms: 90 }, { a: .95, ca: .35, b: 1.0, cb: .2, u: 2, i: 2, h: 1, ut: faca(1.75), ms: 90 }, { a: .95, ca: .35, b: 1.05, cb: .2, u: 2, i: 2, h: 1, ut: faca(1.7), ms: 120 }, { a: .95, ca: .35, b: 1.7, cb: .4, u: 1, i: 1, ut: faca(1.2), ms: 100 }]),
  coz_pronta: F('Faca pronta', 480, [{ a: .95, ca: .35, b: 1.75, cb: .5, h: 1, ut: faca(.9) }, { a: .95, ca: .35, b: 1.65, cb: .5, u: 1, h: 1, ut: faca(1.0) }]),
  coz_panelinha: F('Mexer a panelinha', 190, [{ a: -.35, ca: 1.1, b: 1.95, cb: .1, i: 1, h: 1, ut: concha(11.5, 5.8) }, { a: -.35, ca: 1.1, b: 1.8, cb: .15, i: 1, u: 1, h: 1, ut: concha(12.8, 5.2) }, { a: -.35, ca: 1.1, b: 1.75, cb: .25, i: 1, u: 1, h: 1, ut: concha(11.5, 4.6) }, { a: -.35, ca: 1.1, b: 1.9, cb: .2, i: 1, h: 1, ut: concha(10.2, 5.2) }]),
  // no fogo
  coz_mexe: F('Mexer a panela', 190, [{ a: -.35, ca: 1.1, b: 2.15, cb: .1, i: 1, ut: concha(20, 11.5) }, { a: -.35, ca: 1.1, b: 2.0, cb: .15, i: 2, u: 1, h: 1, ut: concha(22.5, 11) }, { a: -.35, ca: 1.1, b: 1.95, cb: .25, i: 2, u: 1, h: 1, ut: concha(20.5, 10) }, { a: -.35, ca: 1.1, b: 2.1, cb: .2, i: 1, ut: concha(18, 10.5) }]),
  coz_abana: F('Abanar o fogo', 105, [{ a: -.3, ca: .9, b: 1.75, cb: .2, i: 1, u: 2, ut: abano(1.1) }, { a: -.3, ca: .9, b: 1.3, cb: .1, i: 2, u: 3, h: 1, ut: abano(1.75) }, { a: -.3, ca: .9, b: .95, cb: .1, i: 2, u: 3, h: 1, ut: abano(2.3) }, { a: -.3, ca: .9, b: 1.35, cb: .1, i: 1, u: 2, ut: abano(1.6) }]),
  coz_abana_kazuki: F('Leque no fogo', 130, [P2(-2, { a: -.5, ca: .4, b: 2.2, cb: .2, ut: leque(.5, .55) }), P2(2, { a: -.6, b: 1.55, h: 1, v: 1, u: 2, ut: leque(1.35, .6) }), P2(3, { a: -.6, b: 1.0, h: 1, v: 2, u: 3, ut: leque(2.05, .55) }), P2(1, { a: -.5, b: 1.5, u: 2, ut: leque(1.2, .55) })]),
  coz_sopra: F('Soprar o bambu', 130, [{ a: 1.6, ca: .8, b: 1.9, cb: .5, i: -1, h: -1, ms: 180, ut: tubo(0) }, { a: 1.6, ca: .8, b: 1.9, cb: .5, i: 3, h: 1, u: 2, ut: tubo(1) }, { a: 1.6, ca: .8, b: 1.9, cb: .5, i: 3, h: 2, u: 3, ut: tubo(2) }, { a: 1.6, ca: .8, b: 1.9, cb: .5, i: 3, h: 2, u: 3, ut: tubo(3) }]),
  coz_sopra_masato: F('Soprar uma chama', 110, [{ a: -.2, b: 2.1, cb: 1.05, i: -2, h: -1, ms: 200 }, { a: -.4, b: 2.1, cb: .95, i: 3, h: 1, u: 2, ut: chama(3) }, { a: -.4, b: 2.1, cb: .95, i: 3, h: 2, u: 2, v: 1, ut: chama(6) }, { a: -.4, b: 2.1, cb: .95, i: 3, h: 2, u: 2, v: 1, ut: chama(5) }]),
  // tempero e montagem
  coz_tempera: F('Temperar', 110, [{ a: -.35, ca: 1.1, b: 2.5, cb: .3, ut: pitada([[1, -1]]), ms: 180 }, { a: -.35, ca: 1.1, b: 1.8, cb: .1, i: 2, u: 1, h: 1, ut: pitada([[2, -2], [4, -3], [3, -1]]) }, { a: -.35, ca: 1.1, b: 1.8, cb: .1, i: 2, u: 1, h: 1, ut: pitada([[5, -3], [7, -2], [6, 0], [3, -3]]) }, { a: -.35, ca: 1.1, b: 1.9, cb: .2, i: 1, ut: pitada([[8, 0], [10, 2], [8, 3], [6, -1]]) }, { a: -.35, ca: 1.1, b: 2.2, cb: .3, i: 1, ut: pitada([[10, 4], [11, 6], [9, 6]]) }]),
  coz_monta: F('Montar o prato', 210, [{ a: .7, ca: .5, b: 1.5, cb: .1, i: 1, u: 1, h: 1, ut: hashi(BAIXO, '#f0c060') }, { a: .7, ca: .5, b: 1.15, cb: .1, i: 2, u: 2, h: 1, ut: hashi(BAIXO, '#f0c060') }, { a: .7, ca: .5, b: 1.35, cb: .1, i: 1, u: 1, h: 1, ut: hashi(BAIXO) }]),
  // pensar, acertar, errar
  coz_pensa: F('Pensar', 420, [1, 2, 3, 3].map((n, k) => ({ a: -.2, ca: 1.75, b: .45, cb: -3.05, cot: 2, h: 1, u: k % 2, ut: balao(n) }))),
  coz_pensa_raiden: F('Rascunhar no ar', 260, [{ a: -.2, b: 1.9, cb: .2, i: 1, ut: pincel(1.2) }, { a: -.2, b: 1.6, cb: .3, i: 2, h: 1, ut: pincel(1.6) }, { a: -.2, b: 1.3, cb: .4, i: 1, h: 1, u: 1, ut: pincel(2.0) }, { a: -.2, b: 1.6, cb: .1, i: 0, ut: pincel(1.4) }]),
  coz_ola: F('Olá!', 150, [{ b: 2.75, cb: .3 }, { b: 2.3, cb: .2 }, { b: 2.75, cb: .3 }, { b: 2.3, cb: .2 }, { b: 2.75, cb: .3 }]),
  coz_ok: F('Boa!', 130, [{ a: .3, b: .4, u: 3, i: 1, ms: 90 }, { a: -.5, b: 3.0, cb: .1, y: 2, vh: 1, ms: 110 }, { a: -.5, b: 3.0, cb: .1, ms: 420 }]),
  coz_ops: F('Ai, não!', 130, [[-1, -1, 1], [1, 1, 1], [-1, 0, 2], [1, 0, 2]].map(([i, h, u], k) => ({ ab: 2.4, cab: -1.45, i, h, u, ut: gota(7 + (k >> 1), -7 + k) }))),
  coz_palmas: F('Palmas', 130, [{ ab: .75, cab: 1.5, cot: 2 }, { ab: .3, cab: 1.9, cot: 1, u: 1, ut: estalo }]),
  coz_espera: F('Esperar a nota', 420, [{ ab: .15, cab: 1.3, cot: 2 }, { ab: .15, cab: 1.3, cot: 2, u: 1 }, { ab: .15, cab: 1.3, cot: 2, h: 1 }, { ab: .15, cab: 1.3, cot: 2, u: 1, h: 1 }]),
  // à mesa: sentado, com a tigela numa mão e o hashi na outra
  coz_senta: F('À mesa', 700, [{ lotus: 1, a: .95, ca: 1.0, b: 1.35, cb: .5, ut: junto(naOutra(tigela), hashi(CIMA)) }, { lotus: 1, a: .95, ca: 1.0, b: 1.2, cb: .5, vh: 1, ut: junto(naOutra(tigela), hashi(CIMA)) }]),
  coz_come: F('Comer', 120, [{ lotus: 1, a: .95, ca: 1.0, b: 1.25, cb: .2, i: 1, h: 1, ut: junto(naOutra(tigela), hashi(BAIXO)), ms: 140 }, { lotus: 1, a: .95, ca: 1.0, b: 1.7, cb: .2, ut: junto(naOutra(tigela), hashi(BAIXO, '#f0c060')), ms: 130 }, { lotus: 1, a: .95, ca: 1.0, b: 2.2, cb: .2, h: 1, ut: junto(naOutra(tigela), hashi(TRAS, '#f0c060')), ms: 200 }, { lotus: 1, a: .95, ca: 1.0, b: 1.35, cb: .5, h: -1, ut: junto(naOutra(tigela), hashi(CIMA)) }, { lotus: 1, a: .95, ca: 1.0, b: 1.35, cb: .5, h: 1, ut: junto(naOutra(tigela), hashi(CIMA)) }, { lotus: 1, a: .95, ca: 1.0, b: 1.35, cb: .5, h: 0, ut: junto(naOutra(tigela), hashi(CIMA)) }]),
  // o que se come com a mão e o que se bebe
  coz_lanche: F('Na mão', 700, [{ lotus: 1, ab: .15, cab: 1.55, cot: 2, ut: petisco(-1, 5) }, { lotus: 1, ab: .15, cab: 1.55, cot: 2, vh: 1, h: 1, ut: petisco(-1, 5) }]),
  coz_belisca: F('Comer com a mão', 120, [{ lotus: 1, a: .3, ca: .6, b: 1.25, cb: .2, i: 1, h: 1, ms: 140 }, { lotus: 1, a: .3, ca: .6, b: 1.8, cb: .3, ut: naMao, ms: 130 }, { lotus: 1, a: .3, ca: .6, b: 2.2, cb: 1.5, cot: 3, h: 1, ut: petisco(1, 1), ms: 220 }, { lotus: 1, ab: .15, cab: 1.55, cot: 2, h: -1, ut: petisco(-1, 5) }, { lotus: 1, ab: .15, cab: 1.55, cot: 2, h: 1, ut: petisco(-1, 5) }, { lotus: 1, ab: .15, cab: 1.55, cot: 2, h: 0, ut: petisco(-1, 5) }]),
  coz_copo: F('Com o copo na mão', 700, [{ lotus: 1, ab: .15, cab: 1.45, cot: 2, ut: copoEm(-2, 4) }, { lotus: 1, ab: .15, cab: 1.45, cot: 2, vh: 1, h: 1, ut: copoEm(-3, 4) }]),
  coz_bebe: F('Beber', 160, [{ lotus: 1, a: .3, ca: .6, b: 2.1, cb: 1.5, cot: 3, ut: copoEm(0, 2), ms: 130 }, { lotus: 1, a: .3, ca: .6, b: 2.1, cb: 1.5, cot: 3, h: -1, i: -1, u: 0, ut: copoEm(0, 1), ms: 330 }, { lotus: 1, a: .3, ca: .6, b: 2.1, cb: 1.5, cot: 3, h: 0, ut: copoEm(0, 2) }]),
  coz_caldo: F('Tomar o caldo', 160, [{ lotus: 1, a: .3, ca: .6, b: 2.1, cb: 1.5, cot: 3, ut: cuiaEm(-1, 2), ms: 130 }, { lotus: 1, a: .3, ca: .6, b: 2.1, cb: 1.5, cot: 3, h: -1, i: -1, ut: cuiaEm(-1, 1), ms: 380 }, { lotus: 1, a: .3, ca: .6, b: 2.1, cb: 1.5, cot: 3, h: 0, ut: cuiaEm(-1, 2) }]),
  coz_cheio: F('Barriga cheia', 620, [{ lotus: 1, ab: .3, cab: 1.15, i: -1, h: -1 }, { lotus: 1, ab: .4, cab: 1.2, i: -1, h: 0, vh: 1 }]),
  // comemorar: a de todo mundo e a de cada um
  coz_festa: F('Comemorar', 130, [{ ab: 2.5, u: 2 }, { ab: 2.75, y: 4, vh: 1 }, { ab: 2.5, y: 2 }, { ab: 2.2, u: 1 }]),
  coz_festa_masato: F('Faca no ar', 110, [{ a: -.5, ca: .9, b: 1.6, cb: .7, u: 2, ut: faca(.3) }, ...[[-7, 1.2], [-11, 3.0], [-12, 4.8], [-9, 6.4]].map(([y, w], k) => ({ a: -.5, ca: .9, b: 1.9, cb: .7, h: -1, ut: M((c, H) => { const G = [H[0] + 1, H[1] + y]; vara(c, G, w, -2.5, 0, '#7a4a2e'); vara(c, G, w, 1, 7, '#e6edf4'); }), ms: 90 + k * 8 })), { a: -.5, ca: .9, b: 2.5, cb: .3, u: 1, ut: faca(.25), ms: 520 }]),
  coz_festa_kazuki: F('Abrir o leque', 130, [{ a: -.4, ca: .8, b: 1.7, cb: .4, u: 2, ut: leque(1.0, .06) }, { a: -.4, ca: .8, b: 1.9, cb: .3, u: 1, v: 1, ut: leque(.8, .4) }, { a: -.4, ca: .8, b: 2.1, cb: .2, v: 2, vh: 1, ut: leque(.6, .85) }, { a: -.4, ca: .8, b: 2.1, cb: .2, v: 1, ut: leque(.6, .9), ms: 620 }]),
  coz_festa_izumi: F('Girar', 85, [{ ab: 1.1, v: 1 }, { ab: 1.35, costas: 1, v: 2, vh: 1 }, { ab: 1.5, y: 2, v: -2, vh: 2 }, { ab: 1.5, costas: 1, y: 2, v: -2, vh: 2 }, { ab: 1.35, v: 2, vh: 1 }, { ab: 1.1, costas: 1, v: 1, vh: 1 }, P2(0, { a: -.5, ca: .9, b: 2.5, cb: .3, vh: 1, ms: 560, L: [1, 3, 1], R: [0, 0] })]),
  coz_festa_ichiro: F('Uivar', 150, [{ ab: .8, u: 3, i: 1, h: 1, ms: 170 }, { a: 2.2, ca: .9, b: 2.3, cb: .7, i: -3, h: -2, vh: 1, ut: aoLado(6, -7, NOTA, { n: '#ffffff' }) }, { a: 2.2, ca: .9, b: 2.3, cb: .7, i: -3, h: -2, u: 1, ut: junto(aoLado(7, -10, NOTA, { n: '#ffffff' }), aoLado(11, -6, NOTA, { n: '#ffd76a' })) }, { a: 2.2, ca: .9, b: 2.3, cb: .7, i: -3, h: -2, vh: 1, ut: junto(aoLado(9, -13, NOTA, { n: '#ffffff' }), aoLado(12, -9, NOTA, { n: '#ffd76a' })), ms: 420 }]),
  coz_festa_raiden: F('Estrela de tinta', 130, TR.map((L, k) => ({ a: -.4, ca: .8, b: [2.3, 1.9, 2.2, 2.4][k], cb: .2, i: k === 1 ? 1 : 0, u: k === 3 ? 0 : 1, vh: k === 3 ? 1 : 0, ut: junto(pincel([.7, 1.2, .9, .6][k]), aoLado(10, -8, L, { t: '#ffd76a' })), ms: k === 3 ? 620 : 130 }))),
  coz_festa_kaiser: F('Explosãozinha', 110, [{ a: -.3, b: 2.6, cb: .4, i: -1, u: 1, ut: M((c, H) => disco(c, H[0] + 1, H[1] - 1, 1.2, () => '#e8dcc0')), ms: 150 }, { a: -.4, b: 1.2, i: 2, h: 1, u: 2, ut: aoLado(-15, -6, ['ww', 'ww'], { w: '#e8dcc0' }) }, ...[[-17, -8, FOGO1], [-19, -10, FOGO2], [-19, -10, FOGO3]].map(([x, y, L], k) => ({ ab: .85, cab: 2.05, h: k ? 0 : 1, vh: k === 1 ? 2 : 0, ut: aoLado(x, y, L, KF), ms: k === 2 ? 520 : 130 }))]),
};
function P2(i, m) { return { L: [2, 0], R: [-2, 0], i, ...m }; }
// fora da enumeração: a folha de sprites que se baixa do criador continua só com os movimentos do jogo
for (const k in COZ) Object.defineProperty(ANIM, k, { value: COZ[k], configurable: true, writable: true });

// o gesto desta pessoa: a versão dela, se houver
export const gesto = (nome, quem) => quem && ANIM[nome + '_' + quem] ? nome + '_' + quem : ANIM[nome] ? nome : null;
export const GESTOS = Object.keys(COZ);
// fonte de quadros de um boneco para as cenas da cozinha; vira espelha para a esquerda
export function fonteDe(b, quem) {
  const esp = new Map(), no = a => gesto(a, quem) || 'parado'; return {
    quadro(a, i, vira) { const n = no(a), A = ANIM[n], k = i % A.q.length, c = b.quadro(A.q[k].costas ? 'c' : 'f', n, k, false); if (!vira) return c; let e = esp.get(c); if (!e) { e = document.createElement('canvas'); e.width = c.width; e.height = c.height; const g = e.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); esp.set(c, e); } return e; },
    passos(a) { const A = ANIM[no(a)]; return A.q.map(q => q.ms || A.ms); } };
}
