// O que se pinta para a partida: a ficha de campo (arte, ataque e vida grandes), as criaturas sem carta e o pano da mesa.
import { tela, ELEMENTOS, MISTURAS, RARIDADES, TAU, rgba, mistura, caixaR, circ, grad, metal, cabe, estampa, fibras, paisagem, poeArte, emblema } from './cartas.js';
import { TEXTO } from './letras.js';
import { AZUL, RUBRO, tapeteTW } from './edicoes.js';

export const FW = 384, FH = 440; const pol = (g, P) => { g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); };

// ---------- criaturas invocadas: silhuetas contra a luz ----------
const LUZ = { sapo1: ['suiton', 9, .62], sapo2: ['fuuton', 4, .82], sapo3: ['katon', 6, 1.04], animal: ['doton', 5, 1], rashoumon: ['katon', 11, 1], muralha: ['doton', 3, 1] };
const BICHO = {
  sapo(g, W, H, k) {
    const x = W / 2, b = H * .8, s = W * .36 * k; g.fillStyle = '#15121b'; g.beginPath(); g.moveTo(x - s * 1.05, b); g.bezierCurveTo(x - s * 1.5, b - s * .1, x - s * 1.35, b - s * .72, x - s * .82, b - s * .78); g.bezierCurveTo(x - s * .8, b - s * 1.12, x - s * .66, b - s * 1.34, x - s * .5, b - s * 1.4); g.bezierCurveTo(x - s * .48, b - s * 1.68, x - s * .12, b - s * 1.7, x - s * .1, b - s * 1.44); g.lineTo(x + s * .1, b - s * 1.44); g.bezierCurveTo(x + s * .12, b - s * 1.7, x + s * .48, b - s * 1.68, x + s * .5, b - s * 1.4); g.bezierCurveTo(x + s * .66, b - s * 1.34, x + s * .8, b - s * 1.12, x + s * .82, b - s * .78); g.bezierCurveTo(x + s * 1.35, b - s * .72, x + s * 1.5, b - s * .1, x + s * 1.05, b); g.closePath(); g.fill();
    for (const e of [-1, 1]) { g.beginPath(); g.ellipse(x + e * s * .74, b, s * .5, s * .1, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + e * s * .3, b); g.quadraticCurveTo(x + e * s * .34, b - s * .5, x + e * s * .6, b - s * .62); g.lineWidth = s * .035; g.strokeStyle = 'rgba(255,214,140,.5)'; g.stroke(); g.fillStyle = '#ffd35a'; g.beginPath(); g.ellipse(x + e * s * .3, b - s * 1.45, s * .11, s * .09, 0, 0, TAU); g.fill(); g.fillStyle = '#15121b'; g.beginPath(); g.ellipse(x + e * s * .3, b - s * 1.45, s * .085, s * .022, 0, 0, TAU); g.fill(); }
    g.lineWidth = s * .035; g.strokeStyle = 'rgba(255,214,140,.55)'; g.beginPath(); g.moveTo(x - s * .56, b - s * 1.02); g.quadraticCurveTo(x, b - s * .8, x + s * .56, b - s * 1.02); g.stroke();
  },
  animal(g, W, H) { // um cervo na crista do morro
    const x = W * .46, b = H * .82, s = W * .3; g.fillStyle = '#15121b'; g.strokeStyle = '#15121b'; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, b - s * .95); g.bezierCurveTo(x - s * .5, b - s * 1.22, x + s * .1, b - s * 1.02, x + s * .42, b - s * 1.14); g.bezierCurveTo(x + s * .6, b - s * 1.3, x + s * .62, b - s * 1.6, x + s * .7, b - s * 1.86); g.lineTo(x + s * .98, b - s * 2.02); g.lineTo(x + s * 1.34, b - s * 1.78); g.lineTo(x + s * 1.3, b - s * 1.68); g.lineTo(x + s * 1.0, b - s * 1.66); g.bezierCurveTo(x + s * .98, b - s * 1.2, x + s * .86, b - s * .8, x + s * .6, b - s * .66); g.lineTo(x - s * .8, b - s * .62); g.bezierCurveTo(x - s * 1.08, b - s * .64, x - s * 1.1, b - s * .84, x - s, b - s * .95); g.fill();
    g.lineWidth = s * .12; for (const [u, v] of [[-.86, -.95], [-.66, -.62], [.42, .36], [.6, .66]]) { g.beginPath(); g.moveTo(x + s * u, b - s * .75); g.lineTo(x + s * v, b); g.stroke(); } g.lineWidth = s * .06; for (const e of [0, 1]) { g.beginPath(); g.moveTo(x + s * (.84 + e * .1), b - s * 1.98); g.quadraticCurveTo(x + s * (.5 + e * .7), b - s * 2.3, x + s * (.66 + e * .5), b - s * 2.78); g.moveTo(x + s * (.62 + e * .5), b - s * 2.3); g.lineTo(x + s * (.36 + e * 1.02), b - s * 2.52); g.stroke(); }
  },
  rashoumon(g, W, H) { // o portão: dois pilares, tábuas e cravos
    const x = W / 2, b = H * .86; g.fillStyle = '#120f17'; pol(g, [[x - W * .47, H * .3], [x - W * .4, H * .24], [x - W * .2, H * .2], [x, H * .19], [x + W * .2, H * .2], [x + W * .4, H * .24], [x + W * .47, H * .3], [x + W * .4, H * .33], [x - W * .4, H * .33]]); g.fill(); pol(g, [[x - W * .3, H * .2], [x - W * .18, H * .08], [x + W * .18, H * .08], [x + W * .3, H * .2]]); g.fill(); g.fillRect(x - W * .37, H * .32, W * .74, b - H * .32);
    g.fillStyle = '#5a1b17'; g.fillRect(x - W * .28, H * .4, W * .56, b - H * .4); g.strokeStyle = '#1b1016'; g.lineWidth = 5; for (let i = 0; i <= 6; i++) { const q = x - W * .28 + i * W * .56 / 6; g.beginPath(); g.moveTo(q, H * .4); g.lineTo(q, b); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(x, H * .4); g.lineTo(x, b); g.stroke(); g.fillStyle = '#d9a13a'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { circ(g, x - W * .28 + (i + .5) * W * .56 / 6, H * .46 + j * H * .1, 5.5); g.fill(); } g.fillStyle = '#d9a13a'; for (const e of [-1, 1]) { circ(g, x + e * W * .05, H * .62, 13); g.fill(); g.fillStyle = '#120f17'; circ(g, x + e * W * .05, H * .635, 7); g.fill(); g.fillStyle = '#d9a13a'; }
    g.fillStyle = 'rgba(255,190,110,.22)'; pol(g, [[x - W * .47, H * .3], [x - W * .4, H * .24], [x - W * .2, H * .2], [x, H * .19], [x, H * .205], [x - W * .2, H * .216], [x - W * .39, H * .256]]); g.fill();
  },
  muralha(g, W, H) { const b = H * .88; for (let k = 0; k < 7; k++) { const x = W * (.02 + k * .14), h = H * (.42 + [.08, .2, .12, .26, .16, .22, .06][k]), w = W * .165; g.fillStyle = ['#4a3422', '#5b4129', '#3e2b1c'][k % 3]; pol(g, [[x, b], [x + w * .06, b - h * .96], [x + w * .4, b - h], [x + w * .94, b - h * .93], [x + w, b]]); g.fill(); g.fillStyle = 'rgba(255,214,150,.2)'; pol(g, [[x + w * .06, b - h * .96], [x + w * .4, b - h], [x + w * .32, b - h * .5], [x + w * .1, b - h * .2]]); g.fill(); g.strokeStyle = 'rgba(20,12,8,.6)'; g.lineWidth = 3; for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(x + 4, b - h * j * .19); g.lineTo(x + w - 5, b - h * (j * .19 + (k % 2 ? .03 : -.03))); g.stroke(); } } },
};
const feitas = {}; export function arteFicha(k) { if (feitas[k]) return feitas[k]; const c = tela(FW, FH), g = c.getContext('2d'), [el, sem, z] = LUZ[k]; paisagem(g, 0, 0, FW, FH, el, sem); (BICHO[k] || BICHO.sapo)(g, FW, FH, z); return feitas[k] = c; }

// ---------- os sinais de estado ----------
const SINAIS = {
  veneno: ['#5b2a7a', (g, s) => { g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .9, s * .1, s * .7, s * .9, 0, s * .9); g.bezierCurveTo(-s * .7, s * .9, -s * .9, s * .1, 0, -s); g.fill(); }], bomba: ['#a82c24', (g, s) => { g.fillRect(-s * .45, -s * .6, s * .9, s * 1.5); g.lineWidth = s * .2; g.beginPath(); g.moveTo(0, -s * .6); g.quadraticCurveTo(s * .5, -s * 1.1, s * .8, -s * .7); g.stroke(); g.fillStyle = '#a82c24'; circ(g, 0, s * .15, s * .26); g.fill(); }],
  lama: ['#5a3d22', (g, s) => { for (const y of [-.4, .1, .6]) { g.lineWidth = s * .24; g.beginPath(); g.moveTo(-s * .8, s * y); g.quadraticCurveTo(-s * .4, s * (y - .35), 0, s * y); g.quadraticCurveTo(s * .4, s * (y + .35), s * .8, s * y); g.stroke(); } }], fraco: ['#3c4a2a', (g, s) => { pol(g, [[-s * .34, -s * .9], [s * .34, -s * .9], [s * .34, 0], [s * .85, 0], [0, s * .95], [-s * .85, 0], [-s * .34, 0]]); g.fill(); }],
  fumo: ['#4c5060', (g, s) => { for (const [x, y, r] of [[-.45, .2, .48], [.4, .22, .5], [0, -.3, .55]]) { circ(g, s * x, s * y, s * r); g.fill(); } }], tronco: ['#6b4522', (g, s) => { g.fillRect(-s * .85, -s * .4, s * 1.5, s * .8); g.beginPath(); g.ellipse(s * .65, 0, s * .26, s * .4, 0, 0, TAU); g.fillStyle = '#c99a5a'; g.fill(); }], gunbai: ['#8a1d14', (g, s) => { g.beginPath(); g.ellipse(0, -s * .3, s * .72, s * .62, 0, 0, TAU); g.fill(); g.fillRect(-s * .12, s * .1, s * .24, s * .9); }],
};
const escudo = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .86, y - s * .62); g.quadraticCurveTo(x + s * .86, y + s * .5, x, y + s); g.quadraticCurveTo(x - s * .86, y + s * .5, x - s * .86, y - s * .62); g.closePath(); };

// d: { f (face), arte, nome, el, rar, at, atB, vd, vm, preso, sinais[], esc, guarda, eq, nv }
export function pintaFicha(g, d) {
  const W = FW, H = FH, R = RARIDADES[d.rar || 0], E = ELEMENTOS[d.el] || MISTURAS[d.el] || ELEMENTOS.ninpou; g.save(); g.clearRect(0, 0, W, H); g.fillStyle = metal(g, 0, 0, W, H, R.met); g.fillRect(0, 0, W, H); g.fillStyle = E.tinta; g.fillRect(12, 12, W - 24, H - 24);
  if (d.f && d.arte) poeArte(g, { ...d.f, arte: d.arte, foco: { k: 1, x: .5, y: .35, ...(d.f.foco || {}), dy: 0 } }, 16, 16, W - 32, H - 32); else if (d.arte) g.drawImage(d.arte, 0, 0, FW, FH, 16, 16, W - 32, H - 32); else paisagem(g, 16, 16, W - 32, H - 32, d.el);
  if (d.preso) { g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,.85)'; g.fillRect(16, 16, W - 32, H - 32); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(16,18,40,.35)'; g.fillRect(16, 16, W - 32, H - 32); }
  g.fillStyle = grad(g, 0, H * .58, 0, H, [[0, rgba(E.tinta, 0)], [.62, rgba(E.tinta, .86)], [1, E.tinta]]); g.fillRect(16, H * .58, W - 32, H * .42 - 16); g.fillStyle = grad(g, 0, 16, 0, 90, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(16, 16, W - 32, 80);
  if (d.preso) { g.lineCap = 'butt'; for (const [a, b] of [[[-10, 96], [W + 10, 236]], [[W + 10, 84], [-10, 250]]]) { for (const [l, c, ds] of [[30, '#0d0f1c', []], [20, '#9aa6c8', [22, 9]], [7, '#0d0f1c', [12, 19]]]) { g.setLineDash(ds); g.lineWidth = l; g.strokeStyle = c; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } } g.setLineDash([]); }
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeRect(14, 14, W - 28, H - 28);
  g.save(); g.shadowColor = '#000'; g.shadowBlur = 9; g.fillStyle = '#fbf1e2'; cabe(g, d.nome, W / 2, H - 116, W - 76, 34, { al: 'center' }); g.restore();
  // ataque e vida
  const disco = (x, v, fundo, cor) => { const y = H - 58, r = 45; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.shadowOffsetY = 4; circ(g, x, y, r + 5); g.fillStyle = metal(g, x - r, y - r, x + r, y + r, R.met); g.fill(); g.restore(); circ(g, x, y, r - 1); g.fillStyle = fundo; g.fill(); g.fillStyle = cor; cabe(g, String(v), x, y + 3, 76, 60, { al: 'center' }); };
  if (d.at || d.atB) disco(62, d.at, '#241e27', d.at > d.atB ? '#8df08a' : d.at < d.atB ? '#ffab7a' : '#fbf1e2'); disco(W - 62, d.vd, '#a82c24', d.vd < d.vm ? '#ffd36b' : '#fbf1e2');
  if (d.guarda) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; escudo(g, W / 2, H - 58, 34); g.fillStyle = '#d8dfe6'; g.fill(); g.restore(); g.lineWidth = 5; g.strokeStyle = '#241e27'; escudo(g, W / 2, H - 58, 25); g.stroke(); }
  let y = 54; const selo = (cor, f, tx) => { g.save(); g.translate(56, y); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; circ(g, 0, 0, 33); g.fillStyle = '#fbf1e2'; g.fill(); g.shadowBlur = 0; circ(g, 0, 0, 28); g.fillStyle = cor; g.fill(); g.fillStyle = g.strokeStyle = '#fbf1e2'; g.lineCap = 'round'; if (tx) cabe(g, tx, 0, 2, 50, 34, { al: 'center' }); else f(g, 17); g.restore(); y += 70; };
  for (const s of d.sinais || []) selo(...SINAIS[s]); if (d.esc) selo('#1a4f8f', null, '+' + d.esc);
  if (d.eq) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillStyle = '#f2e7cd'; g.beginPath(); g.roundRect(W - 152, 30, 128, 50, 6); g.fill(); g.restore(); g.fillStyle = '#241e27'; cabe(g, d.eq, W - 88, 57, 112, 30, { al: 'center' }); }
  if (d.nv) { g.fillStyle = metal(g, W / 2 - 60, 0, W / 2 + 60, 0, ['#e6ae42', '#fff3c4']); g.beginPath(); g.roundRect(W / 2 - 66, 5, 132, 38, 5); g.fill(); g.fillStyle = '#3a2205'; cabe(g, 'Nível 2', W / 2, 26, 118, 25, { al: 'center' }); } g.restore();
}

// ---------- o pano da mesa ----------
// L é a planta: em que lugar fica cada coisa, em centímetros. O azul é de quem joga, o vermelho é do rival, e o fio de ouro separa os dois
// os tapetes com arte. x e y: o pedaço que fica à vista quando a mesa corta a arte
// faz: os que são pintados aqui mesmo, sem arte enviada
// fio: a costura; cinta: a fita do rolo; esc: quanto a arte clara escurece na partida, para as cartas aparecerem
export const TAPETES = [
  { id: 'pain', n: 'Pain', x: .62, y: 1, k: 1.15, fio: ['#17141c', '#54495e'], cinta: '#8f1a22' },
  { id: 'itachi', n: 'Itachi', x: .46, y: .5, fio: ['#141230', '#7a4fd0'], cinta: '#5a1430' },
  { id: 'akatsuki', n: 'Akatsuki', x: .455, y: 0, fio: ['#120c0e', '#d0141c'], cinta: '#b80f18' },
  { id: 'time7', n: 'Time 7', x: .74, y: .5, esc: .2, fio: ['#1d3f86', '#f08a24'], cinta: '#e8761a' },
  { id: 'casal', n: 'Minato e Kushina', x: .53, y: .5, esc: .3, fio: ['#b06a86', '#f8dbe6'], cinta: '#d9a11e' },
  { id: 'rivais', n: 'Hashirama e Madara', x: .47, y: .5, fio: ['#1c1a1e', '#a3343a'], cinta: '#7d1c22' },
  { id: 'tw', n: 'Thunder Wrath', x: .5, y: .5, faz: () => tapeteTW(), fio: ['#2a1058', '#f0b51a'], cinta: '#e0a512' },
], FIO_BAF = { fio: ['#141a3a', '#c79a3e'], cinta: '#1f3f9c' };
// a miniatura dos que são pintados aqui: pinta inteiro e reduz
export const miniTapete = t => { const c = tela(192, 108), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t.faz(), 0, 0, 192, 108); return c.toDataURL('image/jpeg', .85); };
export const panoBAF = (z = 29) => pintaPano({ pano: { x0: -28.5, x1: 28.5, z0: -16, z1: 16 }, limpo: 1 }, z);
function pintaTapete(g, L, z, X, Y, W, H, m, T) {
  const im = T.im, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(W / iw, H / ih) * (T.k || 1), w = iw * k, h = ih * k; g.imageSmoothingQuality = 'high'; g.drawImage(im, W > w - 1 ? 0 : Math.min(0, Math.max(W - w, W * .5 - w * T.x)), (H - h) * T.y, w, h);
  // cada lado puxa de leve para a sua cor, e o centro das fileiras escurece um pouco para as cartas aparecerem
  g.fillStyle = grad(g, 0, 0, 0, m, [[0, 'rgba(120,14,28,.5)'], [.6, 'rgba(120,14,28,.3)'], [1, 'rgba(120,14,28,.1)']]); g.fillRect(0, 0, W, m); g.fillStyle = grad(g, 0, H, 0, m, [[0, 'rgba(20,38,120,.55)'], [.6, 'rgba(20,38,120,.34)'], [1, 'rgba(20,38,120,.1)']]); g.fillRect(0, m, W, H - m); g.fillStyle = `rgba(12,8,18,${.14 + (T.esc || 0)})`; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(8,6,16,.55)'; g.fillRect(0, m - z * .1, W, z * .2); g.fillStyle = metal(g, 0, 0, W, 0, ['#b9802a', '#ffe9a8']); g.fillRect(0, m - z * .045, W, z * .09);
}
// o tapete limpo, sem os lugares marcados, para ver de perto na vitrine
export function panoLimpo(im, w = 1656, h = 930) { const c = tela(w, h), g = c.getContext('2d'), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(w / iw, h / ih); g.imageSmoothingQuality = 'high'; g.drawImage(im, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k); return c; }
export function pintaPano(L, z = 26, arte = null) {
  const { x0, x1, z0, z1 } = L.pano, W = Math.round((x1 - x0) * z), H = Math.round((z1 - z0) * z), c = tela(W, H), g = c.getContext('2d'), X = x => (x - x0) * z, Y = y => (y - z0) * z, m = Y(0);
  const flecha = (y0, y1, C, sobe) => { g.save(); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip(); g.fillStyle = C.fundo; g.fillRect(0, y0, W, y1 - y0); const s = z * 2.1, h = z * 3.4; g.fillStyle = mistura(C.fundo, C.linha, .6); for (let i = -1; i * s < W + s; i++) for (let j = -2; j * h * .5 < y1 - y0 + h; j += 2) { const x = i * s, y = y0 + j * h * .5 + (i & 1 ? h * .5 : 0), d = sobe ? -1 : 1; pol(g, [[x, y], [x + s / 2, y + d * s * .5], [x + s / 2, y + d * s * .5 + h * .42], [x, y + h * .42]]); g.fill(); pol(g, [[x + s, y + h * .1], [x + s / 2, y + d * s * .5 + h * .1], [x + s / 2, y + d * s * .5 + h * .3], [x + s, y + h * .3]]); g.fill(); } g.restore(); };
  if (arte) pintaTapete(g, L, z, X, Y, W, H, m, arte); else { flecha(0, m, RUBRO, 0); flecha(m, H, AZUL, 1);
  for (const [a, b, C] of [[m, 0, RUBRO], [m, H, AZUL]]) { g.fillStyle = grad(g, 0, a, 0, b, [[0, rgba(C.escuro, .1)], [.5, rgba(C.escuro, .42)], [1, rgba(C.escuro, .82)]]); g.fillRect(0, Math.min(a, b), W, Math.abs(a - b)); } const v = g.createRadialGradient(W / 2, m, H * .3, W / 2, m, W * .62); v.addColorStop(0, 'rgba(6,6,18,0)'); v.addColorStop(1, 'rgba(6,6,18,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  fibras(g, 0, 0, W, H, 900, 'pano', '#ffffff', .05);
  // o emblema apagado no centro e a costura de ouro
  g.save(); g.globalAlpha = .16; emblema(g, W / 2, m, z * 4.4, { miolo: '#0a0a18', traco: '#0a0a18', uma: '#fff' }); g.restore(); const lin = (y, l, cor) => { g.fillStyle = cor; g.fillRect(0, y - l / 2, W, l); }; lin(m, z * .34, 'rgba(8,6,16,.8)'); g.fillStyle = metal(g, 0, 0, W, 0, ['#b9802a', '#ffe9a8']); for (let x = 0; x < W; x += z * .62) { pol(g, [[x, m + z * .1], [x + z * .16, m - z * .12], [x + z * .46, m - z * .12], [x + z * .3, m + z * .1]]); g.fill(); } }
  // os lugares marcados no pano
  const lugar = (x, y, w, h, C, o = {}) => { const a = X(x - w / 2), b = Y(y - h / 2), q = w * z, r = h * z; g.fillStyle = rgba(C.escuro, arte ? .34 : .5); caixaR(g, a, b, q, r, z * .34); g.fill(); if (arte) { g.lineWidth = z * .2; g.strokeStyle = 'rgba(8,6,16,.5)'; g.stroke(); } g.lineWidth = z * .09; g.strokeStyle = rgba(C.claro, arte ? .92 : o.f || .5); g.setLineDash(o.d ? [z * .42, z * .26] : []); caixaR(g, a, b, q, r, z * .34); g.stroke(); g.setLineDash([]); if (o.tx) { g.fillStyle = rgba(C.claro, arte ? 1 : .62); if (arte) { g.shadowColor = '#08060f'; g.shadowBlur = z * .35; } for (let i = 0; i < (arte ? 3 : 1); i++) cabe(g, o.tx, X(x), Y(y), q * .86, z * (o.t || .8), { al: 'center' }); g.shadowBlur = 0; } };
  if (!L.limpo) for (const p of [0, 1]) { const C = p ? RUBRO : AZUL, s = p ? -1 : 1, f = L.ficha; for (const x of L.campo.x) lugar(x, L.campo.z * s, f.w + .4, f.h + .4, C, { f: .7 }); for (const [k, tx] of [['bar', 'Barreira'], ['inv', 'Invocação']]) lugar(L[k].x, L[k].z * s, (f.w + .4) * L[k].s, (f.h + .4) * L[k].s, C, { d: 1, tx }); for (const x of L.sel.x) lugar(x, L.sel.z * s, 6.6 * L.sel.s, 9.1 * L.sel.s, C, { d: 1, tx: 'Selo' }); lugar(L.dest.x, L.dest.z * s, 6.7 * L.dest.s, 9.2 * L.dest.s, C, { f: .8 }); if (L.deck) lugar(L.deck.x, L.deck.z * s, 6.7 * L.deck.s, 9.2 * L.deck.s, C, {}); }
  // a barra que arremata
  if (!arte) { g.lineWidth = z * .1; g.strokeStyle = metal(g, 0, 0, W, H, ['#a8742a', '#ffe6a0']); caixaR(g, z * .95, z * .95, W - z * 1.9, H - z * 1.9, z * .9); g.stroke(); } return c;
}
export function pintaMadeira() { const c = tela(512, 512), g = c.getContext('2d'); g.fillStyle = '#1c1210'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { const y = Math.random() * 512, a = Math.random(); g.strokeStyle = `rgba(${90 + a * 60 | 0},${46 + a * 30 | 0},${30 + a * 14 | 0},${.05 + Math.random() * .12})`; g.lineWidth = .6 + Math.random() * 2.4; for (const o of [0, -512, 512]) { g.beginPath(); g.moveTo(-10, y + o); g.bezierCurveTo(170, y + o + 14 * a, 340, y + o - 14 * a, 522, y + o); g.stroke(); } } return c; }
