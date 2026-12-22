// Bichinhos do cenário em 3D low poly: gatos, cães, galinhas, patos, garças, cervos, peixes, pássaros e borboletas.
// Mesma receita dos animais do Kuchiyose (animais.js), mas na medida do pixel: 1 = um pixel da tela. Cada um olha para +x, com os pés na altura 0.
// Quem decide o que cada um faz (sentar, dormir, ciscar, pescar...) é a cabeça lá embaixo; o palco só diz onde ele está e se anda.
const sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2, LADOS = [-1, 1], abs = Math.abs, max = Math.max, min = Math.min;
const mix = (a, b, u) => a + (b - a) * u, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sua = u => u * u * (3 - 2 * u), P5 = { lados: 5, voltas: 3 }, P6 = { lados: 6, voltas: 4 };
// coisa fina demais para levar contorno (perna de garça, pé de galinha): o alfa 254 avisa o sombreador do contorno
const fino = (M, f) => { const a = M.a; M.a = min(254, a); f(); M.a = a; };
const NARIZ = '#3a2a3c', BICO = '#f2a93b', CRISTA = '#dd3f3f';

// ===== de quatro patas: gato, cão, filhote e cervo saem do mesmo esqueleto, com outras medidas =====
// L: meio comprimento · H: altura da perna · rc, rp: raio do quadril e do peito · cab: cabeça a partir do peito [x, y, raio] · foc: focinho [comprimento, raio] · w: grossura da perna
const MEDIDA = {
  gato: { L: 3.4, H: 4.6, rc: 1.9, rp: 1.9, cab: [2.7, 2.5, 2.5], foc: [1.5, 1.05], w: .8, A: 2.1, ore: 'ponta', rabo: 'gato' },
  cao: { L: 4.4, H: 6, rc: 2.2, rp: 2.7, cab: [3.4, 3.6, 2.7], foc: [3.6, 1.35], w: 1, A: 2.8, ore: 'ponta', rabo: 'enrola' },
  cervo: { L: 5.8, H: 11.4, rc: 3, rp: 3.1, cab: [4.6, 7.2, 2.3], foc: [3.8, 1.25], w: 1, A: 4, ore: 'lado', rabo: 'curto' }
};
export function quatro(M, T, qual, cor, o = {}) {
  const E = MEDIDA[qual], { L, H, rc, rp, w } = E, { fase = 0, anda = 0, s = 0, d = 0, baixa = 0, vira = 0, abana = 0, coca = 0, lambe = 0, estica = 0, jovem = 0, corre = 0 } = o, [r, c2, m1, m2] = cor, Q = (a, b, c) => mix(mix(a, b, s), c, d);
  const resp = .16 * sin(T * 2.1) * (1 - anda), by = anda * (.35 + corre * .7) * abs(sin(fase)), A = E.A * (1 + corre * .5), K = 1 + jovem * .28;
  const hip = [Q(-L, -L * .62, -L * .62) - estica * .4, Q(H, H * .5, rc * .92) + by + estica * .5], om = [Q(L * .9, L * .36, L * .52) + estica * 1.4, Q(H * 1.05, H * 1.2, rp * .86) + by * .8 - estica * H * .55];
  for (const l of LADOS) {
    const f = fase + (l > 0 ? 0 : PI), g = f + PI * (corre ? .7 : 1), z = l * rc * .62, passo = q => [cos(q) * A * anda, max(0, -sin(q)) * A * .6 * anda];
    let [a, b] = passo(f), px = Q(-L + a, L * .12, -L * .1), py = Q(b, 0, 0), k = max(s, d); const cc = coca * (l > 0 ? 1 : 0); if (cc) { px = mix(px, om[0] + 1.2 + sin(T * 34) * .5, cc); py = mix(py, om[1] + .6 + cos(T * 34) * .7, cc); }
    M.tubo([[hip[0], hip[1] - .4, z, w * 1.5], [mix((hip[0] + px) / 2 - (qual === 'cervo' ? 1.5 : 1), (hip[0] + px) / 2 - .4, k), (hip[1] + py) / 2, l * rc * .8, w * 1.05], [px, py + w * .7, l * rc * (.74 + k * .4), w * .85]], r, null, 5); M.el(px + w * .5, py + w * .55, l * rc * (.74 + k * .4), w * 1.1, w * .6, w * .9, cor[4] || c2, P5);
    if (k > .1) M.el(hip[0] + rc * .5, hip[1] * .72, l * rc * .78, rc * .95 * k, rc * .85 * k, rc * .5 * k, r, P5);
    [a, b] = passo(g); px = Q(L * .9 + a, L * .62, L * 1.2) + estica * 2.4; py = Q(b, 0, 0); let pz = l * rp * .55; if (lambe && l > 0) { px = mix(px, om[0] + 2.2, lambe); py = mix(py, om[1] + 1 + sin(T * 9) * .5, lambe); pz *= mix(1, .3, lambe); }
    M.tubo([[om[0], om[1] - .5, l * rp * .55, w * 1.35], [(om[0] + px) / 2 + .3, (om[1] + py) / 2, l * rp * .6, w], [px, py + w * .7, pz, w * .85]], r, null, 5); M.el(px + w * .5, py + w * .55, pz, w * 1.1, w * .6, w * .9, cor[4] || c2, P5);
  }
  // corpo: barriga clara, listras (gato), malhas ou pintas (cervo)
  const pele = (u, a) => a < -.62 ? c2 : o.listra && a > -.2 && Math.floor(u * 7 + .4) % 2 ? m1 : o.malha && u > .3 && u < .66 && a > .1 ? m1 : o.pinta && a > .25 && a < .97 && Math.floor(u * 9) % 2 ? m1 : 0;
  M.tubo([[hip[0] - rc * .35, hip[1], 0, rc * .92, rc * .86], [(hip[0] + om[0]) / 2, (hip[1] + om[1]) / 2 - .2 * (1 - s), 0, (rc + rp) * .48 + resp, (rc + rp) * .47 + resp], [om[0] + rp * .2, om[1], 0, rp, rp * .88]], r, pele, 7); M.el(om[0] + rp * .75, om[1] - rp * .15, 0, rp * .62, rp * .8, rp * .66, c2, P6);
  // cabeça: baixa = 1 encosta o focinho no chão
  const cr = E.cab[2] * K, bx = Q(E.cab[0], E.cab[0] * .52, E.cab[0] * .95), byy = Q(E.cab[1], E.cab[1] * 1.12, E.cab[1] * .62), hx = mix(om[0] + bx, om[0] + E.cab[0] * (qual === 'cervo' ? 1.35 : 1.05 - d * .3), baixa) + estica * .6, hy = mix(om[1] + byy + (1 - anda) * .15 * sin(T * 2.1 + 1), cr * .85 + (qual === 'cervo' ? .8 : 0), baixa) + lambe * sin(T * 9) * .35 - lambe * .7;
  const vx = cos(vira), vz = sin(vira), qd = mix(.12, .75 - d * .6, baixa) + lambe * .5, D = (a, b, c = 0) => [hx + a * vx - c * vz, hy + b, a * vz + c * vx]; M.tubo([[om[0] + .3, om[1] + .5, 0, rp * .82, rp * .74], [hx - .5, hy - cr * .3, 0, cr * .74]], r, (u, a) => a < -.75 ? c2 : 0, 6);
  M.el(hx, hy, 0, cr, cr * .9, cr * .94, r, { ...P6, lados: 7, p: o.mascara ? (u, v, z) => z * o.mascara > .1 && v > -.1 ? m2 || m1 : 0 : null });
  const F = E.foc[0] * (1 - jovem * .35), fr = E.foc[1]; M.tubo([[...D(cr * .45, -cr * .22), fr * 1.15, fr * 1.2], [...D(cr * .7 + F * .8, -cr * .25 - F * qd * .5), fr * .8, fr * .85]], c2, (u, a) => a > .75 && u < .7 ? r : 0, 6); M.el(...D(cr * .75 + F, -cr * .18 - F * qd * .5), .75, .65, .8, o.nariz || NARIZ, P5);
  for (const l of LADOS) { const mexe = max(0, sin(T * 1.7 + l * 2)) ** 12 * .8; if (E.ore === 'ponta' && !o.orelhaCaida) M.placa(D(cr * .25, cr * .55, l * cr * .25), D(-cr * .15 - mexe, cr * 1.62, l * cr * (.72 + mexe * .2)), D(-cr * .55, cr * .45, l * cr * .8), .55, l * (o.mascara || 0) > 0 ? m2 || m1 : r); else if (E.ore === 'lado') M.placa(D(-.4, cr * .5, l * cr * .5), D(-1.4, cr * (1.1 + mexe), l * cr * 2.1), D(-1.6, cr * .1, l * cr * .8), .7, c2); else M.tubo([[...D(-cr * .1, cr * .62, l * cr * .72), .9, .7], [...D(-cr * .3, -cr * .25, l * cr * 1.08), .95, .6]], m2 || r, null, 5); }
  if (o.chifre) for (const l of LADOS) { const p = (a, b, c) => D(a, b + cr * .7, l * c); M.tubo([[...p(-.4, 0, .8), .6], [...p(-2, 3, 2.6), .5], [...p(-.8, 6.6, 3.6), .35]], o.chifre, null, 4); M.tubo([[...p(-1.6, 2.4, 2.2), .45], [...p(1.4, 4.4, 2.6), .3]], o.chifre, null, 4); M.tubo([[...p(-1.7, 4.4, 3), .4], [...p(-3.4, 6.8, 3.4), .3]], o.chifre, null, 4); }
  if (o.lenco) M.tubo([[om[0] + rp * .4, om[1] + 1.2, 0, rp * .86, rp * .8], [om[0] + rp * .75, om[1] + 2.4, 0, rp * .72, rp * .68]], o.lenco, null, 6, 0);
  // rabo
  const X = hip[0] - rc * .9, Y = hip[1] + rc * .35, bal = sin(T * (abana ? 15 : 2.4)) * (abana ? 1.6 : .8), k = max(s, d); if (E.rabo === 'curto') M.placa([X + .6, Y + 1, 1], [X - 1.4, Y - 1.8 + abana * 3, 0], [X + .6, Y + 1, -1], .8, c2);
  else if (E.rabo === 'gato') M.tubo([[X + .5, Y, 0, .85], [mix(X - 1.7, X - .6, k), mix(Y + 1.6, .9, k), mix(bal * .4, -2.2, k), .85], [mix(X - 2.3, X + 1.6, k), mix(Y + 4, .8, k), mix(bal, -3.6, k), .8], [mix(X - 1.4 - estica, X + 4 + bal * .5, k), mix(Y + 6.2, .8 + max(0, bal) * .5, k), mix(bal * 1.5, -3.3, k), .65]], r, u => u > .8 ? m1 && !o.malha ? m1 : c2 : 0, 5);
  else { const e = o.reto ? 0 : 1; M.tubo(e ? [[X + .6, Y, 0, 1.1], [X - 1.4, Y + 1.8, bal * .4, 1.35], [X - .4, Y + 3.8, bal, 1.15], [X + 1.2, Y + 3.4, bal * 1.2, .7]] : [[X + .6, Y, 0, 1], [X - 2, Y + mix(1, -.8, k), bal * .6, 1], [X - 4.2, Y + mix(2.4, -1.2, k), bal * 1.4, .6]], r, u => u > .72 ? c2 : 0, 5); }
}

// ===== galinha e pintinho =====
export const GALINHAS = [['#f7f1e2', '#ddd0b8', '#efe4cd'], ['#c06a3c', '#8c4733', '#e0935a'], ['#5d5672', '#403a55', '#7a7392']];
export function galinha(M, T, cor, { fase = 0, anda = 0, bica = 0, cisca = 0, asas = 0 } = {}) {
  const [r, esc, cla] = cor, av = anda * .9 * sin(fase * 2), y = 5 - bica * .7 + asas * .5 * abs(sin(T * 26)), inc = bica * .5; fino(M, () => { for (const s of LADOS) { const f = fase + (s > 0 ? 0 : PI), c = s > 0 ? cisca * max(0, sin(T * 13)) : 0, x = .2 + cos(f) * 1.7 * anda - c * 1.8, h = max(0, -sin(f)) * 1.4 * anda + c * .8; M.tubo([[0, 3, s * 1.1, .7], [x - .3, 1.6 + h * .5, s * 1.2, .5], [x, h + .3, s * 1.2, .5]], BICO, null, 4); M.placa([x - .6, h + .3, s * 1.2 - .5], [x + 1.8, h + .3, s * 1.2], [x - .6, h + .3, s * 1.2 + .5], .35, BICO); } });
  for (const s of [-1, 0, 1]) M.placa([-1.8, y + 1.2 + inc, s * .9 - .5], [-5 + abs(s) * .8, y + 4.6 + inc * 2 - abs(s) * 1.1, s * 1.5], [-3, y - .6 + inc, s * .9 + .5], .6, s ? r : esc); M.el(-.3, y + inc * .3, 0, 3.5, 2.75, 2.6, r, { ...P6, lados: 7, rot: .18 - inc * .6, p: (u, v) => v < -.55 ? esc : 0 }); M.el(1.9, y + .3 - inc, 0, 2, 2.4, 2.1, cla, P6);
  for (const s of LADOS) if (asas > .1) { const a = sin(T * 26) * .9 + .3, z = 2.2 + cos(a) * 3.6 * asas; M.placa([1.4, y + 1.2, s * 2], [-1.2, y + 1 + sin(a) * 4 * asas, s * z], [-2.4, y + .4, s * 2], .5, esc); } else M.el(-.5, y + .3 + inc * .3, s * 2.25, 2.4, 1.6, .75, esc, { ...P6, rot: .2 - inc * .5 });
  const hx = mix(3.2 + av, 4.8, bica), hy = mix(9.4, 2.1 + max(0, sin(T * 11)) * 1.1, bica); M.tubo([[1.7, y + 1.5 - inc, 0, 1.7, 1.6], [hx - .3, hy - .4, 0, 1.15]], cla, null, 6); M.el(hx, hy, 0, 1.55, 1.45, 1.35, cla, P6); const q = bica * .9, c = cos(q), s = sin(q), D = (a, b, z = 0) => [hx + a * c + b * s, hy - a * s + b * c, z];
  M.placa(D(-1, 1), D(-.6, 2.9), D(.4, 1.2), .55, CRISTA); M.placa(D(-.1, 1.2), D(.7, 2.7), D(1.3, .9), .55, CRISTA); M.placa(D(1.1, .6), D(3.1, -.2), D(1.1, -.5), .6, BICO); M.el(...D(1.1, -1.5), .6, .95, .55, CRISTA, P5);
}
export function pintinho(M, T, { fase = 0, anda = 0, bica = 0 } = {}) { const y = 1.9 + anda * .4 * abs(sin(fase * 2)), C = '#ffd75a'; fino(M, () => { for (const s of LADOS) M.tubo([[0, 1, s * .6, .35], [cos(fase + (s > 0 ? 0 : PI)) * .8 * anda, .25, s * .7, .35]], BICO, null, 4); }); M.el(-.2, y, 0, 1.7, 1.45, 1.4, C, P5); const hx = 1.1 + bica * .5, hy = mix(y + 1.7, 1.2, bica * (sin(T * 9) > 0 ? 1 : .4)); M.el(hx, hy, 0, 1.2, 1.15, 1.1, '#ffe486', P5); M.placa([hx + .8, hy + .3, 0], [hx + 2, hy - .1, 0], [hx + .8, hy - .4, 0], .4, BICO); }

// ===== pato: macho de cabeça verde e fêmea parda =====
export const PATOS = [{ r: '#d5cfc2', a: '#9c9284', p: '#80503a', h: '#2f8a62', col: '#fbf7ea', t: '#4a4458', b: '#f4bb3a' }, { r: '#b98a5c', a: '#8c6444', p: '#c99c6c', h: '#a37650', col: 0, t: '#6d4d3a', b: '#dd9444' }];
export function pato(M, T, C, { nada = 0, mergulha = 0, sacode = 0, olha = 0 } = {}) {
  const g = [M.cr, M.sr, M.cy], a = -mergulha * 1.35, y = 1.5 + .25 * sin(T * 2.6); if (mergulha > .02) { M.cr = cos(a); M.sr = sin(a); M.cy = 1.2; }
  const w = sacode * sin(T * 30) * .7; M.el(-.2, y, w * .4, 4.5, 2.3, 2.8, C.r, { ...P6, lados: 7, p: (u, v) => u > .55 ? C.p : 0 }); M.placa([-3.2, y + 1, -1], [-6.3, y + 3 + (mergulha > .5 ? sin(T * 14) * .5 : 0), w], [-3.2, y + .4, 1], .8, C.t); for (const s of LADOS) M.el(-.7, y + .9 + sacode * abs(sin(T * 30)) * 1.2, s * (2.1 + sacode * .8), 3, 1.35, .85, C.a, { ...P6, rot: -.08 });
  if (nada && !mergulha) for (const s of LADOS) M.placa([-2.4, .3, s], [-3.6 + sin(T * 7 + s * 1.5) * 1.2, -.2, s * 1.6], [-1.6, .1, s * 1.4], .4, C.b);
  const vx = cos(olha), vz = sin(olha), hx = 4, hy = y + 4.7; M.tubo([[2.6, y + .7, 0, 1.55], [3.9, y + 2.6, w, 1.15], [hx, hy - .5, w * 1.5, 1.1]], C.h, C.col ? u => u > .28 && u < .56 ? C.col : u < .3 ? C.p : 0 : null, 6); M.el(hx + .5 * vx, hy + .3, .5 * vz + w * 1.6, 1.8, 1.55, 1.5, C.h, P6); M.el(hx + 2.7 * vx, hy - .1, 2.7 * vz + w * 1.6, 1.35, .5, .95, C.b, { ...P5, yaw: olha });
  [M.cr, M.sr, M.cy] = g;
}

// ===== garça =====
export function garca(M, T, { fase = 0, anda = 0, pesca = 0, perna = 0, penas = 0 } = {}) {
  const r = '#f4f7fb', a = '#bccbe0', pe = '#4b475e', y = 11 - pesca * 1.6; fino(M, () => { for (const s of LADOS) { const f = fase + (s > 0 ? 0 : PI), up = s > 0 ? perna : 0, x = cos(f) * 3 * anda + up * 1.4, h = max(0, -sin(f)) * 3 * anda + up * 5.6; M.tubo([[-.4, y - 1.4, s * 1, .7], [mix(-.6, 1.6, up) + max(0, -sin(f)) * 1.5 * anda, (y + h) / 2 - .4, s * 1.1, .55], [x - up * 1.2, h + .3, s * 1.1, .5]], pe, null, 4); if (up < .5) M.placa([x - .7, h + .3, s * 1.1 - .5], [x + 2, h + .3, s * 1.1], [x - .7, h + .3, s * 1.1 + .5], .3, pe); } });
  M.el(-.4, y, 0, 4.5, 2.3, 2.2, r, { ...P6, lados: 7, rot: .38 - pesca * .35 }); for (const s of LADOS) M.el(-1.2, y + .2, s * 1.7, 4, 1.7, .8, a, { ...P6, rot: .42 - pesca * .35 }); M.placa([-3, y - .6, -.9], [-6.6, y - 3 + pesca * 1.6, 0], [-3, y - 1.4, .9], .7, a);
  const cx = mix(mix(4.4, 9.6, pesca), .6, penas), cy = mix(mix(y + 8.6, 2.4 + max(0, sin(T * 5)) * 1.4, pesca), y + 2.4 + sin(T * 7) * .5, penas), K = mix(1, .1, pesca); M.tubo([[2.4, y + 1.4, 0, 1.45], [mix(5, 6.4, pesca) - penas * .4, y + 3.4 - pesca * 1.8, 0, 1.1], [mix(2.6, 8.6, pesca) + penas * 1.4, mix(y + 6.2, 5.2, pesca) - penas * .4, penas * 1.4, .95], [cx - .4, cy - .2, penas * 2, 1]], r, null, 6);
  const q = mix(.12, 1.05, pesca) + penas * 2.4, c = cos(q), s = -sin(q), z = penas * 2, D = (u, v) => [cx + u * c - v * s, cy + u * s + v * c, z]; M.el(cx, cy, z, 1.7, 1.25, 1.2, r, { ...P6, rot: -q }); M.tubo([[...D(1.1, -.1), .75], [...D(5.6, -.3), .3]], '#f6bd3f', null, 5); M.tubo([[...D(.2, .8), .6], [...D(-2.8, .7 * K), .35]], '#454163', null, 4);
}

// ===== pássaros: voando (asa de dois ossos) e pousados =====
export const AVES = { corvo: ['#4a4560', '#625c7c', '#353049', BICO], pardal: ['#a87048', '#ecd6ac', '#6e4836', '#5d4a52'], gaivota: ['#f7f9fc', '#ffffff', '#9fb2ca', '#f2b13c'], gaviao: ['#8d603f', '#e6c793', '#5a3c34', '#e8b84a'] };
export function voa(M, T, cor, { asa = 0, plana = 0, inclina = 0 } = {}) {
  const [r, c2, p, b] = cor, a = mix(sin(asa) * .95 + .1, .12 + .05 * sin(T * 3), plana), a2 = mix(sin(asa - .9) * .9, -.08, plana), y = mix(-sin(asa) * .7, 0, plana); M.tubo([[-3, y, 0, .5], [-.4, y, 0, 1.35], [2, y + .3, 0, 1.1]], r, (u, q) => q < -.2 ? c2 : 0, 6); M.el(3, y + .6, 0, 1.2, 1.05, 1.05, r, P5); M.placa([3.9, y + .9, 0], [5.4, y + .3, 0], [3.9, y + .1, 0], .4, b); for (const s of LADOS) M.placa([-2.2, y + .1, s * .2], [-5.4, y + .1, s * 1.3], [-2.4, y + .1, s * .8], .35, p);
  for (const s of LADOS) { const A = a + inclina * s, B = A + a2, y1 = y + .5 + sin(A) * 3.6, z1 = s * (.9 + cos(A) * 3.6), y2 = y1 + sin(B) * 4.2, z2 = z1 + s * cos(B) * 4.2; M.placa([1.7, y + .6, s * .7], [1, y1, z1], [-1.7, y + .5, s * .7], .4, r); M.placa([1, y1, z1], [-1.9, y1 - .1, z1 * .92], [-1.7, y + .5, s * .7], .35, r); M.placa([1, y1, z1], [-1.5, y2, z2], [-1.9, y1 - .1, z1 * .92], .3, p); }
}
export function pousado(M, T, cor, { bica = 0, vira = 0 } = {}) { const [r, c2, p, b] = cor, q = .55 - bica * .9; fino(M, () => { for (const s of LADOS) M.tubo([[0, 1.4, s * .5, .3], [.1, .2, s * .5, .3]], b, null, 4); }); M.el(0, 2.5, 0, 2.2, 1.45, 1.35, r, { ...P5, rot: q, p: (u, v) => u + v * .3 > .45 ? c2 : 0 }); for (const s of LADOS) M.el(-.5, 2.5, s * 1, 1.8, .9, .45, p, { ...P5, rot: q }); M.placa([-1.2, 1.8, -.5], [-3.8, .8 + bica * 1.8, 0], [-1.2, 1.8, .5], .4, p); const hx = 1.3 + bica * .9, hy = mix(4.3, 1.5, bica), vx = cos(vira), vz = sin(vira); M.el(hx, hy, 0, 1.15, 1.05, 1.05, r, P5); M.placa([hx + .8 * vx, hy + .3, .8 * vz], [hx + 2.2 * vx, hy - .1 - bica * .6, 2.2 * vz], [hx + .8 * vx, hy - .4, .8 * vz], .4, b); }

// ===== peixes (vistos por cima da água) =====
export const PEIXES = [['#8fb4e6', '#dfeaff', '#5a7fc0'], ['#e8a24c', '#ffe7b4', '#b8702f'], ['#6fc4c0', '#dcfaf0', '#3d8f96']], CARPAS = [['#f6763a', '#fff4e6', '#fff4e6'], ['#fdf8ee', '#ffffff', '#e8412f'], ['#ffc14a', '#ffe9a6', '#ef9a2c']], PEIXAO = ['#5f7f9e', '#c8dceb', '#3f5a78'];
export function peixe(M, T, cor, { fase = T * 9, gordo = 1, comp = 1, carpa = 0, salta = 0 } = {}) {
  const [r, c2, m] = cor, z = (x, k = 1) => sin(fase - x * .5) * (.25 + max(0, 2 - x) * .2) * k, L = [-3.6, -1.6, .8, 3, 4.5].map(v => v * comp), W = [.35, 1.05, 1.55, 1.35, .6].map(v => v * gordo), H = [.5, 1, 1.35, 1.1, .5].map(v => v * gordo); M.tubo(L.map((x, i) => [x, .7, z(x), H[i], W[i]]), r, (u, a) => a < -.4 ? c2 : carpa ? (u > .16 && u < .4 || u > .62 && u < .84) && a > -.1 ? m : 0 : a > .72 ? m : 0, 6);
  const x = L[0], q = z(x - 1.5, 1.5); for (const s of LADOS) M.placa([x + .4, .8, z(x) + s * .2], [x - 2.8 * comp, .8 + s * 1.5 + .6, q + s * 1.3], [x - 1, .7, q * .8], .45, m === c2 ? r : m); for (const s of LADOS) M.placa([L[3] - .4, .4, s * W[3] * .8], [L[2] - .6, .2, s * (W[2] + 1.8 + .4 * sin(fase * .7))], [L[2] + .4, .4, s * W[2] * .8], .35, c2); M.placa([L[2] + 1, 1.7 * gordo, z(L[2])], [L[1], 3 * gordo, z(L[1])], [L[1] - .4, 1.4 * gordo, z(L[1])], .35, m);
}

// ===== borboleta =====
export const BORBOLETAS = [['#ffffff', '#ffd6e6', '#8a7aa6'], ['#ffd24a', '#ff9a3c', '#7a4a3a'], ['#7fc4ff', '#4a7fe6', '#33356e'], ['#ff8f6b', '#ffcf6b', '#5a2f42'], ['#c79bff', '#8f6be6', '#46336e']];
export function borboleta(M, T, cor, { bate = 0 } = {}) { const [r, c2, k] = cor, a = .25 + bate * 1.25; M.tubo([[-1.6, 0, 0, .35], [1.5, .2, 0, .5]], k, null, 4); for (const s of LADOS) { const y = sin(a), z = cos(a) * s; M.placa([1.3, .3, s * .2], [2.5, .3 + y * 4.4, z * 4.4], [-.4, .3 + y * 3, z * 3.4], .3, r); M.placa([1.3, .3, s * .2], [-.4, .3 + y * 3, z * 3.4], [-.5, .3, s * .2], .3, r); M.placa([-.2, .3, s * .2], [-1.8, .3 + y * 3, z * 3.2], [-1.4, .3, s * .2], .3, c2); M.el(1.9, .3 + y * 3.7, z * 3.7, .6, .6, .6, k, { lados: 4, voltas: 2 }); } }

// ---------- cores de cada um, na ordem dos desenhos antigos ----------
const GATOS = [[['#56506e', '#7d7698', '#403b56'], {}], [['#ee9a4a', '#fff0d0', '#c56a30'], { listra: 1 }], [['#a3a1b8', '#e8e8f2', '#74718e'], { listra: 1 }], [['#f6f1e4', '#ffffff', '#e8924a', '#5a5068'], { malha: 1, mascara: 1 }]];
const CAES = [[['#e29150', '#ffeccb'], {}], [['#f4f0e4', '#ffffff', '#b07c5a'], { malha: 1, mascara: 1, orelhaCaida: 1, reto: 1 }], [['#8f6248', '#d8ac7c'], { orelhaCaida: 1, reto: 1 }], [['#9798ae', '#eceef6'], {}], [['#565070', '#d09a62'], { reto: 1 }], [['#e0b985', '#fff4dc'], {}]];
const GRANDES = [[['#8f90a8', '#f0f1f8'], {}], [['#f3f0e6', '#ffffff', '#d8cdb8'], { reto: 1 }], [['#6b4a3e', '#c4946a'], { orelhaCaida: 1, reto: 1 }]];
const CERVOS = [[['#c58450', '#fbeacb', '#fbeacb', 0, '#4a3440'], { chifre: '#e3cda6' }], [['#cf8f58', '#fbeacb', '#fff3d8', 0, '#4a3440'], { pinta: 1 }], [['#d99b62', '#fff0d6', '#fff6e0', 0, '#4a3440'], { pinta: 1 }]];

// ---------- o que cada um faz parado: [estado, peso, segundos] ----------
const FAZ = {
  gato: [['senta', 3, 7], ['lambe', 2, 5], ['dorme', 3, 14], ['estica', 1, 2.4], ['olha', 2, 4]], cao: [['senta', 3, 6], ['deita', 3, 11], ['fareja', 3, 4], ['coca', 1, 2.8], ['olha', 2, 4]], filhote: [['senta', 2, 3], ['pula', 3, 2.6], ['fareja', 2, 3], ['deita', 1, 6]],
  cervo: [['pasta', 5, 8], ['olha', 2, 5], ['deita', 1, 14]], galinha: [['bica', 5, 3.4], ['cisca', 3, 2.6], ['olha', 2, 2.4], ['asas', 1, 1.1]], garca: [['parada', 3, 7], ['pesca', 2, 2.6], ['perna', 3, 9], ['penas', 1, 4]], pato: [['boia', 4, 5], ['mergulha', 3, 3.2], ['sacode', 1, 1.2], ['olha', 2, 3]]
};
const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
const semente = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const NOME = /^(caogr|cao|filhote|gato|cervo|galinha|garca|pato|pintinho)(\d*)(?:_|$)/, sabe = new Map();
export const temBichinho = n => { if (!n) return null; let r = sabe.get(n); if (r === undefined) { const m = NOME.exec(n); sabe.set(n, r = m ? [m[1], +m[2] || 0] : null); } return r; };
const TAM = { gato: 1, cao: 1, caogr: 1.28, filhote: .7, cervo: 1, galinha: 1, garca: 1, pato: 1, pintinho: 1 }, SOMBRA = { gato: 6, cao: 8, caogr: 10, filhote: 5, cervo: 10, galinha: 5, garca: 6, pato: 0, pintinho: 2 };
const VIDA = new Map();
// a vida de cada bichinho: guarda para onde olha, a passada e em que pé está cada movimento, e vai de um para outro sem pulo
export function vive(chave, tipo, x, y, dx, dy, mv, t, dt, eu) {
  let v = VIDA.get(chave); if (!v || t - v.t > 2 || Math.hypot(x - v.x, y - v.y) > 3) { v = { x, y, t, a: Math.atan2(dy, dx), fase: 0, h: semente(chave), p: {}, est: '', fim: 0, ox: 0, oy: 0, susto: 0, vira: 0 }; VIDA.set(chave, v); if (VIDA.size > 900) for (const [k, q] of VIDA) if (t - q.t > 4) VIDA.delete(k); } dt = min(.1, max(0, t - v.t));
  const raca = tipo === 'caogr' ? 'cao' : tipo; let d = eu ? Math.hypot(x + v.ox - eu.x, y + v.oy - eu.y) : 99;
  // ave se assusta com quem passa correndo por perto e volta depois
  if ((raca === 'galinha' || raca === 'pintinho' || raca === 'pato') && eu) { if (d < 1.7 && eu.mv) v.susto = 1; v.susto = max(0, v.susto - dt * .8); if (v.susto > .2 && d < 2.6 && Math.hypot(v.ox, v.oy) < 1.7) { const q = max(.2, d), nx = (x + v.ox - eu.x) / q * dt * 3.4, ny = (y + v.oy - eu.y) / q * dt * 3.4; if (!eu.pode || eu.pode(x + v.ox + nx * 3, y + v.oy + ny * 3, raca === 'pato')) { v.ox += nx; v.oy += ny; } } else { const k = Math.exp(-dt * .5); if (d > 2.4) { v.ox *= k; v.oy *= k; } } }
  const X = x + v.ox, Y = y + v.oy, vx = X - v.x, vy = Y - v.y, anda = Math.hypot(vx, vy); v.x = X; v.y = Y; v.t = t; const passeia = mv || v.susto > .15 || anda > .004;
  if (anda > .0015) { dx = vx; dy = vy; } let alvo = Math.hypot(dx, dy) > 1e-4 ? Math.atan2(dy, dx) : v.a; if (!passeia) alvo = v.a; let da = ((alvo - v.a + PI) % TAU + TAU) % TAU - PI; v.a += da * min(1, dt * 7); v.fase += min(anda * 22.6, 6) * TAU / (4 * (raca === 'cervo' ? 4 : raca === 'cao' ? 2.8 : raca === 'garca' ? 3 : 1.9));
  if (passeia) { v.est = 'anda'; v.fim = 0; } else if (t > v.fim) { const L = FAZ[raca] || FAZ.gato, n = hash(v.h, Math.floor(t / 3)); let tot = 0; for (const q of L) tot += q[1]; let k = n % tot, i = 0; while (k >= L[i][1]) k -= L[i++][1]; v.est = L[i][0]; v.fim = t + L[i][2] * (.7 + (n >>> 9) % 60 / 100); }
  // cão e gato reparam em quem chega perto
  let olha = 0; if (eu && d < 3.6 && !passeia && ['senta', 'olha', 'deita', 'parada', 'boia'].includes(v.est)) olha = ((Math.atan2(eu.y - Y, eu.x - X) - v.a + PI) % TAU + TAU) % TAU - PI; else if (v.est === 'olha') olha = sin(t * .9 + v.h % 7) * 1.1; v.vira += (cl(olha, -1.15, 1.15) - v.vira) * min(1, dt * 5);
  const e = v.est, P = v.p, vai = (k, q, r = 6) => { const a = P[k] || 0; P[k] = a + (q - a) * min(1, dt * r); if (abs(P[k] - q) < .004) P[k] = q; return P[k]; };
  vai('anda', passeia ? 1 : 0, 9); vai('s', ['senta', 'lambe', 'coca'].includes(e) || e === 'olha' && raca !== 'cervo' && v.h % 2 ? 1 : 0); vai('d', e === 'dorme' || e === 'deita' ? 1 : 0, 4); vai('baixa', e === 'pasta' || e === 'fareja' ? 1 : e === 'dorme' || e === 'deita' && d > 4 && raca !== 'cervo' ? .92 : 0, 4); vai('coca', e === 'coca' ? 1 : 0); vai('lambe', e === 'lambe' ? 1 : 0); vai('estica', e === 'estica' ? 1 : 0, 4); vai('abana', raca !== 'cervo' && (d < 3 || e === 'pula') && e !== 'dorme' ? 1 : 0, 4);
  vai('bica', e === 'bica' || raca === 'pintinho' && e === 'fareja' ? 1 : 0, 9); vai('cisca', e === 'cisca' ? 1 : 0, 9); vai('asas', e === 'asas' || v.susto > .35 ? 1 : 0, 12); vai('pesca', e === 'pesca' ? 1 : 0, 5); vai('perna', e === 'perna' ? 1 : 0, 3); vai('penas', e === 'penas' ? 1 : 0, 3); vai('mergulha', e === 'mergulha' ? 1 : 0, 4); vai('sacode', e === 'sacode' ? 1 : 0, 9); v.pula = e === 'pula' ? abs(sin(t * 7)) * 3 : 0; return v;
}
// desenha um bichinho já posto no lugar (M.em)
export function desenha(M, t, [tipo, n], v) {
  const P = v.p, q = { fase: v.fase, vira: v.vira, ...P }; switch (tipo) {
    case 'gato': { const [c, o] = GATOS[n % 4]; return quatro(M, t, 'gato', c, { ...o, ...q, abana: 0, nariz: '#e88a9a' }); }
    case 'cao': { const [c, o] = CAES[n % 6]; return quatro(M, t, 'cao', c, { ...o, ...q }); } case 'caogr': { const [c, o] = GRANDES[n % 3]; return quatro(M, t, 'cao', c, { ...o, ...q }); }
    case 'filhote': { const [c, o] = CAES[[0, 1, 2, 3][n % 4]]; return quatro(M, t, 'cao', c, { ...o, ...q, jovem: 1 }); } case 'cervo': { const [c, o] = CERVOS[n % 3]; return quatro(M, t, 'cervo', c, { ...o, ...q, abana: 0 }); }
    case 'galinha': return galinha(M, t, GALINHAS[n % 3], q); case 'pintinho': return pintinho(M, t, q); case 'garca': return garca(M, t, q); case 'pato': return pato(M, t, PATOS[v.h % 2], { ...q, nada: P.anda, olha: v.vira });
  }
}
export const tamanho = k => TAM[k] || 1, sombra = k => SOMBRA[k] ?? 6;
