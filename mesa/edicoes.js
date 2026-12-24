// As edições do Cards no Sho. Cada uma tem nome, cores e artes; o desenho do pacote e da caixinha é o mesmo para todas as artes da edição.
import { BW, BH, CX, POR_PACOTE, RARIDADES, camadas, estampa, fibras, cabe, quebra, metal, grad, hex, tapa, tela, letreiro } from './cartas.js';
import { TITULO, TEXTO } from './letras.js';

const rgba = (h, a) => `rgba(${hex(h).join()},${a})`, TAU = Math.PI * 2, PAPEL = '#fff1d8', TINTA = '#130f1e', PRATA = ['#a9b4c6', '#ffffff'];
export const AZUL = { fundo: '#1a358f', linha: '#2a4fc0', escuro: '#0b1746', claro: '#6f9bff' }, RUBRO = { fundo: '#a8172a', linha: '#cc2d39', escuro: '#4a0914', claro: '#ff7a66' };
// dx e dy dizem qual pedaço da arte fica quando sobra: 0 = começo, 1 = fim
export const BAF = { id: 'baf', n: 'Battle Against Fate', A: AZUL, B: RUBRO, pt: [AZUL, RUBRO], fimB: 1, fimC: 1, artes: [{ dx: .2, dy: .5, cx: .1, cy: .5, mini: '30% 46%' }, { dx: .5, dy: .2, cx: .5, cy: .2, mini: '30% 22%' }, { dx: .5, dy: 1, cx: .5, cy: 1, mini: '40% 22%' }] };
// Thunder Wrath: roxo de tempestade e amarelo de raio. O roxo leva o raimon, que quer dizer estampa do trovão; o amarelo leva o inazuma, o raio em degraus
export const ROXO = { fundo: '#3c1a7c', linha: '#5a30b2', escuro: '#160733', claro: '#b890ff', pinta: (g, x, y, w, h, s, c) => estampa(g, 'raimon', x, y, w, h, s * 1.45, c.fundo, c.linha, s * .085) }, OURO = { fundo: '#f4b60a', linha: '#ffd447', escuro: '#a35a00', claro: '#fff0a0', pinta: inazuma };
// fimB e fimC: até onde a arte desce no booster e na caixinha, antes de sumir atrás do raio
export const TW = { id: 'tw', n: 'Thunder Wrath', A: ROXO, B: OURO, pt: [OURO, OURO], raio: 1, selo: '#ffc21a', seloTx: '#1c0b3a', fimB: .84, fimC: .87, artes: [{ dx: .5, dy: .9, cx: .5, cy: .8, mini: '50% 88%' }, { dx: .5, dy: .1, cx: .5, cy: .1, mini: '50% 12%' }, { dx: .4, dy: .16, cx: .5, cy: .16, mini: '40% 22%' }] };
// as caixinhas personalizadas são só a arte. vx e vy: o pedaço que aparece nas costas
export const LIVRE = { id: 'livre', n: 'Caixinha personalizada', livre: 1, artes: [{ n: 'Killer B e o Oito Caudas', cx: .5, cy: .4, mini: '50% 40%' }, { n: 'Minato', cx: .5, cy: .25, mini: '60% 22%' }, { n: 'Naruto', cx: .5, cy: .5, mini: '50% 46%' }, { n: 'Hiruzen e o Rei Macaco', cx: .3, cy: .5, vx: .78, mini: '34% 20%' }] };
export const EDICOES = { baf: BAF, tw: TW, livre: LIVRE };

// yagasuri, a estampa das penas de flecha: a flecha que sai do arco não volta
function flechas(g, x, y, w, h, s, c, sobe = 1) {
  g.fillStyle = c.fundo; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c.linha; const a = s * 1.7, m = s / 2;
  for (let i = -1; i * s < w + s; i++) { const v = (i & 1 ? -1 : 1) * sobe, X = x + i * s; for (let j = -2; j * a * 2 < h + a * 4; j++) { const Y = y + j * a * 2 + (i & 1 ? a : 0); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(X + m + e * s * .035, Y); g.lineTo(X + m + e * s * .47, Y - v * m * .9); g.lineTo(X + m + e * s * .47, Y - v * m * .9 + a); g.lineTo(X + m + e * s * .035, Y + a); g.fill(); } } }
  g.restore();
}
function inazuma(g, x, y, w, h, s, c) {
  g.fillStyle = c.fundo; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c.linha; const a = s * 1.5, L = s * 2.1, e = s * .5;
  for (let j = -2; j * a < h + a * 2; j++) { const Y = y + j * a, U = [], D = []; for (let i = -1; i * L < w + L * 2; i++) { const X = x + i * L + (j & 1 ? L * .5 : 0); U.push([X, Y + a * .75], [X + L * .62, Y], [X + L * .5, Y + a * .55]); D.push([X, Y + a * .75 + e], [X + L * .62, Y + e], [X + L * .5, Y + a * .55 + e]); } pol(g, [...U, ...D.reverse()]); g.fill(); }
  g.restore();
}
const pol = (q, P) => { q.beginPath(); P.forEach(([a, b], i) => i ? q.lineTo(a, b) : q.moveTo(a, b)); q.closePath(); };
// preenche um recorte com a estampa, na pintura e nas máscaras
function pano(C, P, c, s, o = {}) {
  const { cor: g, met, holo, rel, w, h } = C; g.save(); if (o.sombra) { g.save(); g.shadowColor = rgba(TINTA, .75); g.shadowBlur = o.sombra; g.fillStyle = TINTA; pol(g, P); g.fill(); g.restore(); } pol(g, P); g.clip(); (c.pinta || flechas)(g, 0, 0, w, h, s, c, o.sobe); const Y = P.map(p => p[1]), y0 = Math.min(...Y), y1 = Math.max(...Y); g.fillStyle = grad(g, 0, y0, 0, y1, o.luz || [[0, rgba(c.escuro, 0)], [1, rgba(c.escuro, .6)]]); g.fillRect(0, y0, w, y1 - y0); g.restore();
  met.fillStyle = '#707070'; pol(met, P); met.fill(); holo.fillStyle = '#2c2c2c'; pol(holo, P); holo.fill(); rel.fillStyle = '#808080'; pol(rel, P); rel.fill();
}
// um fio de folha de prata
const fio = (C, a, b, l) => { const { cor: g, met, holo, rel } = C; for (const [q, c] of [[g, metal(g, a[0], a[1], b[0], b[1], PRATA)], [met, '#fff'], [holo, '#9a9a9a'], [rel, '#c8c8c8']]) { q.strokeStyle = c; q.lineWidth = l; q.lineCap = 'butt'; q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.stroke(); } };
function poe(g, im, x, y, w, h, dx = .5, dy = .5) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(w / iw, h / ih); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(im, x + (w - iw * k) * dx, y + (h - ih * k) * dy, iw * k, ih * k); g.restore(); }

// ---------- o título ----------
// a silhueta das letras numa tela à parte, para poder afinar, cortar e contornar
const Q = 2;
function letras1(tx, larg, a0, a1, b0 = 0, b1 = 0) {      // a0 e a1: altura das letras na esquerda e na direita; b0 e b1: quanto o pé sobe em cada lado
  const t = 220, m = tela(8, 8).getContext('2d'); m.font = `400 ${t}px ${TITULO}`; const M = m.measureText(tx), lw = Math.ceil(M.actualBoundingBoxLeft + M.actualBoundingBoxRight), ah = Math.ceil(M.actualBoundingBoxAscent), b = Math.ceil(M.actualBoundingBoxDescent), s = tela(lw, ah + b), q = s.getContext('2d'); q.font = m.font; q.fillText(tx, M.actualBoundingBoxLeft, ah);
  const W = Math.round(larg * Q), H = Math.round(Math.max(a0 + b0, a1 + b1) * Q), c = tela(W, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; for (let x = 0; x < W; x++) { const u = x / W, h = (a0 + (a1 - a0) * u) * Q; g.drawImage(s, u * lw, 0, lw / W, ah + b, x, H - h - (b0 + (b1 - b0) * u) * Q, 1, h); } return c;
}
const tinto = (c, cor) => { const k = tela(c.width, c.height), g = k.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = typeof cor === 'function' ? cor(g, c.width, c.height) : cor; g.fillRect(0, 0, c.width, c.height); return k; };
// o corte: a palavra é partida por uma lâmina e as metades escorregam
function corta(c, x0, ang = .2, vao = 5, anda = 7) {
  const k = tela(c.width, c.height), g = k.getContext('2d'), w = c.width - x0, my = c.height * .54, d = w * ang / 2; g.drawImage(c, 0, 0, x0, c.height, 0, 0, x0, c.height); for (const e of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(x0 - 20, my + d + e * vao); g.lineTo(c.width + 20, my - d + e * vao); g.lineTo(c.width + 20, e < 0 ? -20 : c.height + 20); g.lineTo(x0 - 20, e < 0 ? -20 : c.height + 20); g.clip(); g.drawImage(c, x0, 0, w, c.height, x0 + (e < 0 ? anda : -anda * .4), 0, w, c.height); g.restore(); } return k;
}
function carimba(C, c, x, y, cor, tr, o = {}) {      // letra com contorno de tinta, sombra e relevo
  const { cor: g, met, holo, rel } = C, w = c.width / Q, h = c.height / Q, i = tinto(c, TINTA), volta = (q, im, r, ox = 0, oy = 0) => { for (let k = 0; k < 28; k++) q.drawImage(im, x + ox + Math.cos(k * TAU / 28) * r, y + oy + Math.sin(k * TAU / 28) * r, w, h); };
  g.imageSmoothingQuality = 'high'; volta(g, i, tr, tr * .35, tr * .8); volta(g, i, tr); g.drawImage(tinto(c, cor), x, y, w, h); const p = tinto(c, '#000'), cz = tinto(c, '#6c6c6c'), cl = tinto(c, '#c4c4c4'); volta(met, p, tr); volta(holo, p, tr); volta(rel, cz, tr); if (o.foil) { met.drawImage(tinto(c, '#1c1c1c'), x, y, w, h); holo.drawImage(tinto(c, '#404040'), x, y, w, h); } rel.drawImage(cl, x, y, w, h);
}
// BATTLE vai afinando como uma lâmina; AGAINST FATE fica embaixo, com o FATE cortado
function pintaTitulo(C, x, y, w) {      // x, y: canto de baixo à esquerda
  const k = w / 620, tr = 7.5 * k, e = 54 * k, d = 76 * k, faz = letras1('AGAINST FATE', w, e, d), m = tela(8, 8).getContext('2d'); m.font = `400 200px ${TITULO}`; const xf = m.measureText('AGAINST ').width / m.measureText('AGAINST FATE').width, lb = .87, sobe = (d - e) * lb;
  const a0 = 116 * k, a1 = 50 * k, b1 = letras1('BATTLE', w * lb, a0, a1, 0, sobe), luz = (c1, c2) => (g, W, H) => grad(g, 0, 0, 0, H, [[0, '#ffffff'], [.45, c1], [1, c2]]), yb = y - e - 15 * k;
  carimba(C, b1, x, yb - b1.height / Q, luz('#fff6e4', '#c3d4ff'), tr, { foil: 1 }); const f = corta(faz, Math.round(faz.width * xf) - 8, .26, 1.6 * k, 7 * k); carimba(C, f, x, y - faz.height / Q, luz('#fff3da', '#ffc48e'), tr, { foil: 1 });
  // o fio da lâmina que cortou a palavra
  const g = C.cor, X0 = x + w * xf - 22 * k, X1 = x + w + 26 * k, my = y - faz.height / Q * .46, q = (X1 - X0) * .13; g.fillStyle = '#ffffff'; for (const [A, B] of [[X0, x + w * xf + 26 * k], [X1, x + w - 34 * k]]) { const h = X => my + q - (X - X0) / (X1 - X0) * 2 * q; g.beginPath(); g.moveTo(A, h(A)); g.quadraticCurveTo((A + B) / 2, h((A + B) / 2) - 2.4 * k, B, h(B)); g.quadraticCurveTo((A + B) / 2, h((A + B) / 2) + 2.4 * k, A, h(A)); g.fill(); }
}
// THUNDER WRATH: um raio racha a segunda palavra de ponta a ponta
const ZIG = [[0, .5], [.17, .38], [.21, .6], [.42, .4], [.47, .64], [.68, .42], [.73, .62], [1, .44]];
function racha(c, vao, anda) { const k = tela(c.width, c.height), g = k.getContext('2d'), W = c.width, H = c.height; for (const e of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(-20, H * ZIG[0][1] + e * vao); for (const [u, v] of ZIG) g.lineTo(u * W, v * H + e * vao); g.lineTo(W + 20, H * ZIG[7][1] + e * vao); g.lineTo(W + 20, e < 0 ? -20 : H + 20); g.lineTo(-20, e < 0 ? -20 : H + 20); g.clip(); g.drawImage(c, e < 0 ? anda : -anda, 0); g.restore(); } return k; }
function pintaTrovao(C, x, y, w) {
  const k = w / 620, tr = 7.5 * k, a = 112 * k, b = 80 * k, vao = 12 * k, W2 = w * .985, luz = (c0, c1, c2) => (g, W, H) => grad(g, 0, 0, 0, H, [[0, c0], [.45, c1], [1, c2]]), th = letras1('THUNDER', w, 62 * k, 92 * k, a - b, 0), wr = racha(letras1('WRATH', W2, a, b), 2.2 * k * Q, 3.4 * k * Q);
  carimba(C, th, x, y - b - vao - th.height / Q, luz('#ffffff', '#f3eaff', '#b996ff'), tr, { foil: 1 }); const X = x + (w - W2) / 2, Y = y - wr.height / Q, H = wr.height / Q; carimba(C, wr, X, Y, luz('#fffbd6', '#ffe04a', '#ff9a0c'), tr, { foil: 1 });
  // o raio na rachadura, afinando para as duas pontas
  const g = C.cor, P = [[-.045, .56], ...ZIG, [1.05, .36]], esp = i => [0, 1.6, 2.6, 3.4, 3.6, 3.6, 3.2, 2.6, 1.8, 0][i] * k; g.save(); g.shadowColor = '#b36bff'; g.shadowBlur = 9 * k; g.fillStyle = '#ffffff'; pol(g, [...P.map(([u, v], i) => [X + u * W2, Y + v * H - esp(i)]), ...P.map(([u, v], i) => [X + u * W2, Y + v * H + esp(i)]).reverse()]); g.fill(); g.restore();
}
// é pintado uma vez só, com fundo transparente, e carimbado em todas as peças
const selos = {}; const TLW = 616, TX = 32, TH = 244;
export function titulo(C, x, y, w, E = BAF) {
  let selo = selos[E.id]; if (!selo) { const f = q => { const c = tela((TLW + TX * 2) * q, TH * q), g = c.getContext('2d'); g.scale(q, q); return g; }; selo = selos[E.id] = { cor: f(1.4), met: f(.7), holo: f(.7), rel: f(.7) }; (E.raio ? pintaTrovao : pintaTitulo)(selo, TX, TH - 22, TLW); }
  const k = w / TLW; for (const n of ['cor', 'met', 'holo', 'rel']) { C[n].imageSmoothingQuality = 'high'; C[n].drawImage(selo[n].canvas, x - TX * k, y - (TH - 22) * k, (TLW + TX * 2) * k, TH * k); }
}
// o nome do jogo numa linha só
export function linhaJogo(g, x, y, alt, o = {}) {
  g.save(); g.lineJoin = 'round'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const t = alt / .74; g.font = `400 ${t}px ${TITULO}`; const a = g.measureText('CARDS').width, b = g.measureText('SHO').width, r = alt * .56, v = alt * .26, L = a + b + r * 2 + v * 2; if (o.al === 'center') x -= L / 2; const f = (m) => { g[m]('CARDS', x, y); g[m]('SHO', x + a + r * 2 + v * 2, y); }; g.strokeStyle = o.traco || TINTA; g.lineWidth = alt * .24; f('strokeText'); g.fillStyle = o.cor || PAPEL; f('fillText'); const cx = x + a + v + r, cy = y - alt * .5; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = o.selo || RUBRO.linha; g.fill(); g.lineWidth = alt * .11; g.stroke(); g.fillStyle = o.seloTx || PAPEL; g.font = `400 ${r * .94}px ${TITULO}`; g.textAlign = 'center'; g.fillText('no', cx, cy + r * .29); g.restore(); return L;
}
// as duas cores se encontram numa lâmina: azul em cima, vermelho embaixo
function lamina(C, x, w, ya, yb, yc, yd, fim, s, E = BAF) {
  if (E.raio) return trovoada(C, x, w, yb - (yb - ya) * 1.95, yb + (yb - ya) * .1, fim, s);
  pano(C, [[x, ya], [x + w, yb], [x + w, fim], [x, fim]], AZUL, s, { sombra: 34 }); fio(C, [x, ya], [x + w, yb], w * .009); pano(C, [[x, yc], [x + w, yd], [x + w, fim], [x, fim]], RUBRO, s, { sobe: -1, luz: [[0, rgba(RUBRO.escuro, .1)], [1, rgba(RUBRO.escuro, .62)]] }); fio(C, [x, yc], [x + w, yd], w * .006);
}

// Thunder Wrath: um raio atravessa a peça de um lado ao outro, e a tempestade fica embaixo dele
const RAIO = [[0, .62], [.27, .3], [.225, .74], [.6, .2], [.55, .66], [1, 0]], GRO = [.34, .3, .3, .27, .27, .2], linha = (C, P, l) => { const { cor: g, met, holo, rel } = C, X = P.map(p => p[0]), Y = P.map(p => p[1]); for (const [q, c] of [[g, metal(g, Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), PRATA)], [met, '#fff'], [holo, '#9a9a9a'], [rel, '#c8c8c8']]) { q.save(); q.strokeStyle = c; q.lineWidth = l; q.lineJoin = 'miter'; q.miterLimit = 6; q.beginPath(); P.forEach(([a, b], i) => i ? q.lineTo(a, b) : q.moveTo(a, b)); q.stroke(); q.restore(); } };
function trovoada(C, x, w, y0, y1, fim, s) {
  const h = y1 - y0, P = RAIO.map(([u, v]) => [x + u * w, y0 + v * h]), D = RAIO.map(([u, v], i) => [x + (u - (i % 2 ? 0 : .012)) * w, y0 + (v + GRO[i]) * h]); D[0][0] = x; D[5][0] = x + w;
  pano(C, [...P, [x + w, fim], [x, fim]], OURO, s, { sombra: 34, luz: [[0, rgba('#ffffff', .22)], [.5, rgba(OURO.escuro, 0)], [1, rgba(OURO.escuro, .3)]] }); linha(C, P, w * .009); pano(C, [...D, [x + w, fim], [x, fim]], ROXO, s, { sombra: 12, luz: [[0, rgba(ROXO.escuro, .12)], [1, rgba(ROXO.escuro, .72)]] }); linha(C, D, w * .006);
}
// ---------- o booster ----------
function pontas(C, dobra, E = BAF) {      // as pontas prensadas, em folha azul e folha vermelha
  const { cor: g, met, holo, rel, w: W, h: H } = C; for (const [y, c] of [[0, E.pt[0]], [H - dobra, E.pt[1]]]) { g.fillStyle = grad(g, 0, y, 0, y + dobra, [[0, c.fundo], [.5, c.claro], [1, c.fundo]]); g.fillRect(0, y, W, dobra); met.fillStyle = '#c4c4c4'; met.fillRect(0, y, W, dobra); holo.fillStyle = '#000'; holo.fillRect(0, y, W, dobra); for (let i = 0; i < W; i += 14) { const q = rel.createLinearGradient(i, 0, i + 14, 0); q.addColorStop(0, '#5a5a5a'); q.addColorStop(.5, '#a8a8a8'); q.addColorStop(1, '#5a5a5a'); rel.fillStyle = q; rel.fillRect(i, y, 14, dobra); g.fillStyle = rgba(c.escuro, .3); g.fillRect(i, y, 6, dobra); } }
}
export function boosterEd(d, z = 1) {
  const C = camadas(BW, BH, z), { cor: g, met, holo, rel } = C, W = BW, H = BH, dobra = 96, fx = 206, fim = H - dobra, E = EDICOES[d.ed] || BAF, A = E.artes[d.i], im = d.im;
  poe(g, im, 0, fx, W, (fim - fx) * E.fimB, A.dx, A.dy); met.fillStyle = '#303030'; met.fillRect(0, fx, W, fim - fx); holo.fillStyle = '#4c4c4c'; holo.fillRect(0, fx, W, fim - fx);
  g.fillStyle = grad(g, 0, fx, 0, fx + 90, [[0, rgba(TINTA, .6)], [1, rgba(TINTA, 0)]]); g.fillRect(0, fx, W, 90);
  pano(C, [[0, 0], [W, 0], [W, fx], [0, fx]], E.A, 40, { luz: [[0, rgba(E.A.escuro, .55)], [.55, rgba(E.A.escuro, 0)], [1, rgba(E.A.escuro, .5)]] }); fio(C, [0, fx], [W, fx], 6); linhaJogo(g, 34, 190, 38, E);
  g.fillStyle = PAPEL; cabe(g, `${POR_PACOTE} cartas`, W - 34, 172, 150, 29, { al: 'right' });
  lamina(C, 0, W, 930, 1020, 1064, 1036, fim, 40, E); titulo(C, 38, fim - 20, W - 84, E); pontas(C, dobra, E); return C;
}
function losangos(g, cx, y, passo, tx = '#241e27') {
  RARIDADES.forEach((r, i) => { const x = cx + (i - (RARIDADES.length - 1) / 2) * passo, D = k => { g.beginPath(); g.moveTo(x, y - 20 * k); g.lineTo(x + 14 * k, y); g.lineTo(x, y + 20 * k); g.lineTo(x - 14 * k, y); g.closePath(); }; g.fillStyle = r.fio ? metal(g, x - 14, y - 20, x + 14, y + 20, ['#a5141f', '#ff6a5c']) : metal(g, x - 14, y - 20, x + 14, y + 20, r.met); D(1.12); g.fill(); g.strokeStyle = tx; g.lineWidth = 2; g.stroke(); if (r.cheia) { D(.56); g.fillStyle = r.fio ? '#fff1d8' : tx; g.fill(); } g.fillStyle = tx; cabe(g, r.n, x, y + 42, passo - 5, 17, { al: 'center', f: TEXTO, p: 700 }); });
}
const papel = (C, x, y, w, h, s) => { const { cor: g } = C; g.fillStyle = '#f2e7cd'; g.fillRect(x, y, w, h); fibras(g, x, y, w, h, Math.round(w * h / 850), s); tapa(C, q => q.fillRect(x, y, w, h)); };
export function costasEd(ims, z = 1, E = BAF) {
  const C = camadas(BW, BH, z), { cor: g } = C, W = BW, H = BH, dobra = 96, fim = H - dobra;
  if (E.raio) { pano(C, [[0, 0], [W, 0], [W, H], [0, H]], ROXO, 40); trovoada(C, 0, W, 430, 800, H, 40); } else { pano(C, [[0, 0], [W, 0], [W, 520], [0, 760]], AZUL, 40); pano(C, [[0, 760], [W, 520], [W, H], [0, H]], RUBRO, 40, { sobe: -1, luz: [[0, rgba(RUBRO.escuro, .1)], [1, rgba(RUBRO.escuro, .6)]] }); fio(C, [0, 760], [W, 520], 7); }
  linhaJogo(g, W / 2, 206, 44, { ...E, al: 'center' }); titulo(C, 100, 424, 500, E);
  // as três artes que o pacote pode ter
  const lw = 184, lh = 262, y = 470; ims.forEach((im, i) => { const x = W / 2 + (i - 1) * 206 - lw / 2, A = E.artes[i]; g.save(); g.shadowColor = rgba(TINTA, .6); g.shadowBlur = 16; g.fillStyle = TINTA; g.fillRect(x, y, lw, lh); g.restore(); poe(g, im, x, y, lw, lh, A.dx, A.dy); C.met.fillStyle = '#303030'; C.met.fillRect(x, y, lw, lh); C.rel.fillStyle = '#808080'; C.rel.fillRect(x, y, lw, lh); for (const [q, c] of [[g, metal(g, x, y, x + lw, y + lh, PRATA)], [C.met, '#fff']]) { q.strokeStyle = c; q.lineWidth = 6; q.strokeRect(x, y, lw, lh); } });
  const py = 772, ph = 330; papel(C, 46, py, W - 92, ph, E.id); g.fillStyle = '#241e27'; cabe(g, E.n, W / 2, py + 50, W - 150, 38, { al: 'center' }); [`Traz ${POR_PACOTE} cartas sortidas de Cards no Sho.`, 'O pacote sai com uma destas três artes.'].forEach((l, i) => cabe(g, l, W / 2, py + 104 + i * 36, W - 160, 26, { al: 'center', f: TEXTO, p: 500 })); losangos(g, W / 2, py + 240, 96); pontas(C, dobra, E); return C;
}

// ---------- o tapete da edição ----------
export function tapeteTW(w = 1656, h = 930) { const C = camadas(w, h, 1, .25), { cor: g } = C; pano(C, [[0, 0], [w, 0], [w, h], [0, h]], ROXO, 52, { luz: [[0, rgba(ROXO.escuro, .55)], [.5, rgba(ROXO.escuro, .1)], [1, rgba(ROXO.escuro, .3)]] }); trovoada(C, 0, w, h * .2, h * .68, h, 52); titulo(C, w - 610, h - 70, 540, TW); linhaJogo(g, 66, h - 62, 38, TW); return g.canvas; }
// ---------- a caixinha ----------
// personalizada: a arte embrulha a caixa. O que sobra da arte continua nas laterais e na tampa; onde ela acaba, segue espelhada, e a emenda não aparece
function caixinhaLivre(d, z) {
  const { l, a, p, k } = CX, L = l * k, A = a * k, P = p * k, W = Math.round(P * 2 + L * 2), H = Math.round(A + P * 2), C = camadas(W, H, z), { cor: g, met, holo } = C, F = LIVRE.artes[d.i] || { cx: .5, cy: .5 }, im = d.im, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, e = Math.max(L / iw, A / ih), w = iw * e, h = ih * e; g.imageSmoothingQuality = 'high';
  const forra = (x, y, cx, cy, x0, x1, y0, y1) => { const X = x + (L - w) * cx, Y = y + (A - h) * cy; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { g.save(); g.translate(X + w / 2 + i * w, Y + h / 2 + j * h); g.scale(i ? -1 : 1, j ? -1 : 1); g.drawImage(im, -w / 2 - .4, -h / 2 - .4, w + .8, h + .8); g.restore(); } g.restore(); };
  forra(P, P, F.cx, F.cy, 0, P * 2 + L, 0, H); forra(P * 2 + L, P, F.vx ?? F.cx, F.cy, P * 2 + L, W, 0, H);
  // as laterais, a tampa e o fundo recebem um pouco de sombra, para a frente mandar
  for (const [x0, y0, x1, y1, X, Y, X1, Y1] of [[P, 0, 0, 0, 0, P, P, A], [P + L, 0, P * 2 + L, 0, P + L, P, P, A], [0, P, 0, 0, P, 0, L, P], [0, P + A, 0, H, P, P + A, L, P]]) { g.fillStyle = grad(g, x0, y0, x1, y1, [[0, rgba(TINTA, .08)], [1, rgba(TINTA, .5)]]); g.fillRect(X, Y, X1, Y1); }
  met.fillStyle = '#262626'; met.fillRect(0, 0, W, H); holo.fillStyle = '#4c4c4c'; holo.fillRect(0, 0, W, H); C.partes = { esq: [0, P, P, A], frente: [P, P, L, A], dir: [P + L, P, P, A], costas: [P * 2 + L, P, L, A], topo: [P, 0, L, P], base: [P, P + A, L, P] }; return C;
}
export function caixinhaEd(d, z = 1) {
  if (d.ed === 'livre') return caixinhaLivre(d, z);
  const { l, a, p, k } = CX, L = l * k, A = a * k, P = p * k, W = Math.round(P * 2 + L * 2), H = Math.round(A + P * 2), C = camadas(W, H, z), { cor: g, met, holo, rel } = C, R = { esq: [0, P, P, A], frente: [P, P, L, A], dir: [P + L, P, P, A], costas: [P * 2 + L, P, L, A], topo: [P, 0, L, P], base: [P, P + A, L, P] }, E = EDICOES[d.ed] || BAF, NM = E.n.toUpperCase(), ar = E.artes[d.i], ret = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  g.fillStyle = E.A.fundo; g.fillRect(0, 0, W, H);
  { const [x, y] = R.frente; g.save(); g.beginPath(); g.rect(x, y, L, A); g.clip(); poe(g, d.im, x, y, L, A * E.fimC, ar.cx, ar.cy); tapa(C, q => q.fillRect(x, y, L, A)); met.fillStyle = '#262626'; met.fillRect(x, y, L, A); holo.fillStyle = '#4c4c4c'; holo.fillRect(x, y, L, A); lamina(C, x, L, y + A * .772, y + A * .868, y + A * .908, y + A * .879, y + A, 38, E); titulo(C, x + 32, y + A - 24, L - 72, E); g.restore();
    pano(C, [[x, y], [x + 398, y], [x + 368, y + 58], [x, y + 58]], E.A, 38, { sombra: 14 }); fio(C, [x, y + 58], [x + 368, y + 58], 5); fio(C, [x + 367, y + 60], [x + 399, y - 2], 5); linhaJogo(g, x + 24, y + 43, 28, E); }
  for (const [n, c, s] of [['esq', E.A, 1], ['dir', E.B, -1]]) { const [x, y, w, h] = R[n]; pano(C, ret(x, y, w, h), c, 48.6, { sobe: s, luz: [[0, rgba(c.escuro, .1)], [1, rgba(c.escuro, .5)]] }); for (const [q, tr, co] of [[g, TINTA, PAPEL], [met, '#000', '#1c1c1c'], [holo, '#000', '#404040'], [rel, '#6c6c6c', '#c4c4c4']]) { q.save(); q.translate(x + w / 2, y + h / 2); q.rotate(s * -Math.PI / 2); q.lineJoin = 'round'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `400 100px ${TITULO}`; q.font = `400 ${100 * h * .84 / q.measureText(NM).width}px ${TITULO}`; q.strokeStyle = tr; q.lineWidth = 14; q.strokeText(NM, 0, 3); q.fillStyle = co; q.fillText(NM, 0, 3); q.restore(); } }
  { const [x, y] = R.costas, ym = y + A * .572, yn = y + A * .533; if (E.raio) { pano(C, ret(x, y, L, A), ROXO, 38.8); g.save(); g.beginPath(); g.rect(x, y, L, A); g.clip(); trovoada(C, x, L, y + A * .34, y + A * .7, y + A, 38.8); g.restore(); } else { pano(C, [[x, y], [x + L, y], [x + L, yn], [x, ym]], AZUL, 38.8); pano(C, [[x, ym], [x + L, yn], [x + L, y + A], [x, y + A]], RUBRO, 38.8, { sobe: -1, luz: [[0, rgba(RUBRO.escuro, .1)], [1, rgba(RUBRO.escuro, .6)]] }); fio(C, [x, ym], [x + L, yn], 6); } letreiro(g, x + L / 2 - 170, y + 70, 340, { cor: PAPEL, traco: TINTA, selo: E.raio ? ROXO.linha : RUBRO.linha }); titulo(C, x + 70, y + A * .62, L - 150, E); papel(C, x + 46, y + A - 236, L - 92, 176, 'cx'); g.fillStyle = '#241e27'; cabe(g, E.n, x + L / 2, y + A - 184, L - 140, 34, { al: 'center' }); g.font = `500 23px ${TEXTO}`; quebra(g, 'Caixinha para guardar o seu deck de Cards\u00a0no\u00a0Sho.', L - 170).forEach((q, i) => g.fillText(q, x + L / 2, y + A - 132 + i * 31)); }
  if (E.raio) { const [x, y, w, h] = R.topo; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); pano(C, ret(x, y, w, h), ROXO, 38.8); const Z = [[.7, 0], [.44, .56], [.6, .5], [.36, 1]].map(([u, v]) => [x + u * w, y + v * h]); pano(C, [...Z, [x + w, y + h], [x + w, y]], OURO, 38.8); linha(C, Z, 6); g.restore(); linhaJogo(g, x + w / 2, y + h / 2 + 23, 45, { al: 'center', selo: ROXO.linha }); } else { const [x, y, w, h] = R.topo; pano(C, [[x, y], [x + w * .62, y], [x + w * .38, y + h], [x, y + h]], AZUL, 38.8, { luz: [[0, rgba(AZUL.escuro, .3)], [1, rgba(AZUL.escuro, 0)]] }); pano(C, [[x + w * .62, y], [x + w, y], [x + w, y + h], [x + w * .38, y + h]], RUBRO, 38.8, { sobe: -1, luz: [[0, rgba(RUBRO.escuro, .3)], [1, rgba(RUBRO.escuro, 0)]] }); fio(C, [x + w * .62, y], [x + w * .38, y + h], 6); linhaJogo(g, x + w / 2, y + h / 2 + 23, 45, { al: 'center', selo: '#c22733' }); }
  { const [x, y, w, h] = R.base; pano(C, ret(x, y, w, h), E.B, 38.8); } C.partes = R; return C;
}
