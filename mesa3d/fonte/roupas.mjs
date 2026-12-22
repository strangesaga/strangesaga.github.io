// Roupas da Mesa 3D. Cada peça é costurada em cima das medidas do corpo, com os mesmos ossos; a malha é igual nos quatro corpos.
// cobre: regiões do corpo (e de outras peças) que somem quando a peça está vestida, para nada atravessar o tecido.
// placa de ferro das bandanas (hachigane): uma chapa curva com rebites; cada gravação é um material à parte e o jogo mostra só a escolhida.
// traços em unidades de meia altura da placa: x para a esquerda de quem veste, y para cima
const arco = (r, a, b, n, cx = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + r * Math.cos(t), r * Math.sin(t)]; });
export const GRAVACOES = {
  losango: [arco(.78, 90, 450, 6), [[0, .40], [.30, 0], [0, -.40], [-.30, 0], [0, .40]]],
  montanha: [[[-1.15, -.50], [-.50, .30], [-.18, -.05], [.32, .66], [1.15, -.50]], [[-1.15, -.72], [1.15, -.72]]],
  lua: [arco(.76, 55, 305, 9), arco(.60, 78, 282, 7, .32), [[.62, .22], [.80, 0], [.62, -.22], [.44, 0], [.62, .22]]],
  raio: [[[.34, .80], [-.36, .08], [.30, .02], [-.30, -.80]]],
  torii: [[[-1.05, .62], [1.05, .62]], [[-.78, .24], [.78, .24]], [[-.52, .62], [-.62, -.78]], [[.52, .62], [.62, -.78]]],
};
const PLACA = [{ nome: 'ferro', cor: '#9aa2aa', dupla: 1, metal: .45, aspero: .42 }, ...Object.keys(GRAVACOES).map(g => ({ nome: 'simbolo_' + g, cor: '#2b2f35', dupla: 1 }))];
export const ROUPAS = {
  macacao: { nome: 'Macacão', cobre: ['quadril', 'barriga', 'peito', 'ombro', 'braco', 'cotovelo', 'antebraco', 'coxa', 'joelho', 'canela', 'canela_baixa', 'tornozelo'], mats: [{ nome: 'tecido', cor: '#1f2a4a', dupla: 1 }, { nome: 'gola', cor: '#141c31', dupla: 1 }, { nome: 'emblema', cor: '#b3271e', dupla: 1 }] },
  yukata: { nome: 'Yukata', cobre: ['quadril', 'barriga', 'ombro', 'braco', 'cotovelo', 'coxa', 'joelho', 'canela', 'canela_baixa'], mats: [{ nome: 'tecido', cor: '#b8432f', dupla: 1 }, { nome: 'gola', cor: '#efe6d2', dupla: 1 }, { nome: 'faixa', cor: '#d9a441', dupla: 1 }] },
  quimono: { nome: 'Quimono curto', cobre: ['quadril', 'barriga', 'ombro', 'braco', 'cotovelo'], mats: [{ nome: 'tecido', cor: '#e9dfc8', dupla: 1 }, { nome: 'gola', cor: '#3a3d46', dupla: 1 }, { nome: 'faixa', cor: '#3a3d46', dupla: 1 }] },
  hakama: { nome: 'Hakama', cobre: ['quadril', 'coxa', 'joelho', 'canela', 'canela_baixa', 'saia', 'obi', 'laco'], mats: [{ nome: 'tecido', cor: '#3f4452', dupla: 1 }, { nome: 'faixa', cor: '#2c303b', dupla: 1 }] },
  baggy: { nome: 'Calça baggy', cobre: ['quadril', 'coxa', 'joelho', 'canela', 'canela_baixa', 'saia', 'obi', 'laco'], mats: [{ nome: 'tecido', cor: '#3f4452', dupla: 1 }, { nome: 'faixa', cor: '#2c303b', dupla: 1 }, { nome: 'cordao', cor: '#c2b98f', dupla: 1 }] },
  haori: { nome: 'Haori', cobre: ['manga', 'laco'], mats: [{ nome: 'tecido', cor: '#3f6f5a', dupla: 1 }, { nome: 'gola', cor: '#2b4d3f', dupla: 1 }, { nome: 'cordao', cor: '#efe6d2', dupla: 1 }] },
  colete: { nome: 'Colete tático', cobre: ['barriga', 'obi', 'laco', 'cinto', 'placa'], mats: [{ nome: 'tecido', cor: '#3f4d31', dupla: 1 }, { nome: 'gola', cor: '#334027', dupla: 1 }, { nome: 'lona', cor: '#66744c', dupla: 1 }, { nome: 'cordao', cor: '#c2b98f', dupla: 1 }, { nome: 'emblema', cor: '#b3271e', dupla: 1 }] },
  portaplacas: { nome: 'Porta-placas', cobre: ['laco', 'placa', 'cinto'], mats: [{ nome: 'tecido', cor: '#2f4a38', dupla: 1 }, { nome: 'gola', cor: '#25392c', dupla: 1 }, { nome: 'lona', cor: '#1e2822', dupla: 1 }] },
  testa: { nome: 'Faixa de testa', cobre: [], mats: [{ nome: 'tecido', cor: '#2b3a63', dupla: 1 }, ...PLACA] },
  lenco: { nome: 'Lenço na cabeça', cobre: [], mats: [{ nome: 'tecido', cor: '#a83226', dupla: 1 }, ...PLACA] },
  rosto: { nome: 'Máscara de pano', cobre: [], mats: [{ nome: 'tecido', cor: '#3a3d46', dupla: 1 }, ...PLACA] },
  pescoco: { nome: 'Lenço no pescoço', cobre: [], mats: [{ nome: 'tecido', cor: '#c9862f', dupla: 1 }, ...PLACA] },
  waraji: { nome: 'Waraji', cobre: [], mats: [{ nome: 'palha', cor: '#c4a266', dupla: 1 }, { nome: 'tira', cor: '#e0cfa0', dupla: 1 }] },
  couro: { nome: 'Sandália de couro', cobre: [], mats: [{ nome: 'palha', cor: '#2a2522', dupla: 1 }, { nome: 'tira', cor: '#5b3d2a', dupla: 1 }, { nome: 'fivela', cor: '#b9bcc2', dupla: 1 }] },
  bota: { nome: 'Bota aberta', cobre: ['tornozelo', 'barra'], mats: [{ nome: 'palha', cor: '#1f2024', dupla: 1 }, { nome: 'tira', cor: '#33353c', dupla: 1 }, { nome: 'palmilha', cor: '#b98a55', dupla: 1 }, { nome: 'cadarco', cor: '#0f1013', dupla: 1 }] },
  zori: { nome: 'Zōri', cobre: [], mats: [{ nome: 'palha', cor: '#cfa861', dupla: 1 }, { nome: 'tira', cor: '#a83226', dupla: 1 }] },
};

const lp = (a, b, t) => a + (b - a) * t, lv = (a, b, t) => a.map((x, i) => lp(x, b[i], t)), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), sub = (a, b) => a.map((x, i) => x - b[i]), len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return a.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// mistura de pesos: junta, fica com os 4 maiores e normaliza
const mx = (...pares) => { const o = {}; for (const [w, k] of pares) if (k > 1e-6) for (const n in w) o[n] = (o[n] || 0) + w[n] * k; const e = Object.entries(o).filter(x => x[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((a, x) => a + x[1], 0); return Object.fromEntries(e.map(([n, v]) => [n, v / s])); };

const LADOS = {};                                                    // de que lado cada pedaço fica virado: decidido no primeiro corpo e repetido nos outros
export function costura(id, C, M) {
  const lados = LADOS[id] || [], novo = !LADOS[id]; LADOS[id] = lados; let nP = 0;
  const V = [], W = [], F = [], T = C.tronco, P = C.perna, H = M.altura / 1.75, LE = .25;     // LE: a estampa se repete a cada 25 cm de tecido
  let mat = 0, reg = 'corpo';
  const vert = ([p, w]) => { V.push(p); W.push(w); return V.length - 1; };
  // faces com o lado de fora escolhido pelo centro do pedaço
  const poe = (fs, centro) => { let s = 0; for (const f of fs) { const [a, b, c] = f.v.map(i => V[i]); const n = cross(sub(b, a), sub(c, a)), m = f.v.reduce((q, i) => add(q, V[i], 1 / f.v.length), [0, 0, 0]); s += dot(n, sub(m, centro(m))); } if (novo) lados.push(s < 0); const vira = lados[nP++]; for (const f of fs) { if (vira) { f.v.reverse(); f.uv.reverse(); } F.push({ ...f, m: mat, reg }); } };
  const eixo = m => [0, m[1], 0];
  // grade de pontos (linhas de cima a baixo); uv em metros de tecido
  const grade = (L, { fecha = false, centro = eixo, pula = () => false } = {}) => {
    const n = L[0].length, larg = L.reduce((a, l) => { const s = l.reduce((q, x, i) => i ? [...q, q[i - 1] + len(sub(V[x], V[l[i - 1]]))] : [0], []); return s.at(-1) > a.at(-1) ? s : a; }, [0]), v = [0]; if (fecha) larg.push(larg.at(-1) + larg[1]);
    for (let r = 1; r < L.length; r++) v.push(v[r - 1] + L[r].reduce((s, x, i) => s + len(sub(V[x], V[L[r - 1][i]])), 0) / n);
    const fs = []; for (let r = 0; r < L.length - 1; r++) for (let i = 0; i < (fecha ? n : n - 1); i++) { if (pula(r, i)) continue; const j = (i + 1) % n, u0 = larg[i] / LE, u1 = larg[i + 1] / LE, v0 = -v[r] / LE, v1 = -v[r + 1] / LE; fs.push({ v: [L[r][i], L[r][j], L[r + 1][j], L[r + 1][i]], uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] }); }
    poe(fs, centro);
  };
  const solta = (v, centro = eixo) => poe([{ v, uv: v.map(i => [V[i][0] / LE, V[i][1] / LE]) }], centro);
  // cordão/tira de seção retangular ao longo de pontos [dentro, fora, altura(vetor), peso]
  const tira = secs => { const L = secs.map(([a, b, h, w]) => [a, add(a, h), add(b, h), b].map(p => vert([p, w]))); const c = secs.map(([a, b, h]) => add(lv(a, b, .5), h, .5)); grade(L, { fecha: true, centro: m => c.reduce((q, x) => len(sub(x, m)) < len(sub(q, m)) ? x : q) }); for (const q of [L[0], L.at(-1)]) solta([...q], () => lv(c[0], c.at(-1), .5)); };
  const caixa = (c, [a, b, d], w, giro = 0, afina = 1) => { const cs = Math.cos(giro), sn = Math.sin(giro), q = (x, y, z) => vert([[c[0] + x * cs - y * sn, c[1] + x * sn + y * cs, c[2] + z], w]); const f = k => [q(k * a, -b * (k > 0 ? 1 : afina), -d), q(k * a, b * (k > 0 ? 1 : afina), -d), q(k * a, b * (k > 0 ? 1 : afina), d), q(k * a, -b * (k > 0 ? 1 : afina), d)]; const A = f(-1), B = f(1), ct = () => c; grade([A, B], { fecha: true, centro: ct }); solta(A, ct); solta(B, ct); };

  // ---------- superfície do corpo ----------
  const FX = [0, .72, 1, .68, 0, -.68, -1, -.72], FZ = [1, .82, 0, -.84, -1, -.84, 0, .82];
  const linhaT = y => { let r = 0; while (r < T.length - 2 && y > T[r + 1][0]) r++; return [r, cl((y - T[r][0]) / (T[r + 1][0] - T[r][0]))]; };
  // ponto do tronco na altura y e coluna ci (fração vale), afastado e
  const tronco = (y, ci, e, sobe = 0) => { const [r, t] = linhaT(y), i0 = Math.floor(ci), k = ci - i0, a = ((i0 % 8) + 8) % 8, b = (a + 1) % 8;
    const q = i => { const p = lv(M.V[M.tr[r][i]], M.V[M.tr[r + 1][i]], t), z = lp((T[r][2] - T[r][3]) / 2, (T[r + 1][2] - T[r + 1][3]) / 2, t) * .6, n = nrm([p[0], 0, p[2] - z]); return [add(p, n, e), mx([M.W[M.tr[r][i]], 1 - t], [M.W[M.tr[r + 1][i]], t])]; };
    const A = q(a), B = q(b); return [add(lv(A[0], B[0], k), [0, sobe, 0]), mx([A[1], 1 - k], [B[1], k])]; };
  const frente = (x, y, e) => { let ci = 0; const s = x < 0 ? -1 : 1, X = i => Math.abs(tronco(y, i, e)[0][0]); x = Math.abs(x); ci = x <= X(1) ? x / X(1) : 1 + cl((x - X(1)) / (X(2) - X(1))); return tronco(y, s > 0 ? ci : 8 - ci, e); };
  // pernas: raio em cada altura e pesos do tecido em volta delas
  const kn = P.joelho, an = P.tornozelo, hh = kn * .13, yc = C.virilha - .035, y0 = T[0][0];
  const NR = [[an, P.r[5]], [kn - (kn - an) * .42, P.r[4]], [kn - hh, P.r[3]], [kn, P.r[2]], [kn + hh, P.r[1]], [yc, P.r[0]]];
  const raio = y => { if (y >= yc) return P.r[0]; if (y <= an) return P.r[5]; let i = 0; while (y > NR[i + 1][0]) i++; return lp(NR[i][1], NR[i + 1][1], (y - NR[i][0]) / (NR[i + 1][0] - NR[i][0])); };
  const pesoP = (lado, y) => { const j = cl((kn + hh * 1.4 - y) / (hh * 2.8)), hip = y >= y0 ? .7 : lp(.7, 0, cl((y0 - y) / ((y0 - kn) * .55))), o = {};
    for (const [s, k] of [['left', lado], ['right', 1 - lado]]) { if (k <= 0) continue; o[s + 'UpperLeg'] = k * (1 - j) * (1 - hip); o[s + 'LowerLeg'] = k * j * (1 - hip); } o.hips = hip; return mx([o, 1]); };
  // saia: abaixo do quadril; larg/frente/costas crescem conforme abre
  const saia = (y, ci, e, abre) => { if (y >= y0) return tronco(y, ci, e); const d = (y0 - y) / (y0 - an), w = Math.max(T[0][1], P.x + raio(y)) + e + abre * d * H, f = lp(T[0][2], P.r[0] * 1.05, cl(d * 1.6)) + e + abre * .9 * d * H, b = lp(T[0][3], P.r[0] * 1.15, cl(d * 1.6)) + e + abre * d * H;
    const i0 = Math.floor(ci), k = ci - i0, q = i => { i = ((i % 8) + 8) % 8; return [FX[i] * w, y, FZ[i] > 0 ? FZ[i] * f : FZ[i] * b]; }; const p = lv(q(i0), q(i0 + 1), k); return [p, pesoP(cl(.5 + .72 * p[0] / w), y)]; };

  // ---------- partes que se repetem ----------
  const yCint = T[2][0], obi = .058 * H;
  const manga = (ini, s, { fim, up, lo, zf, zb, e }) => { // ini: 6 pontos da cava na ordem do braço
    const B = M.bracos[s], HA = [[-.5, .87], [-1, 0], [-.5, -.87], [.5, -.87], [1, 0], [.5, .87]], L = [ini];
    const r0 = B.r[0], ls = [[B.c1 * .28, 0], [B.c1 - B.hc, .45], [B.c1, .62], [B.c1 + B.hc, .78], [B.c1 + B.c2 * fim, 1]];
    for (const [l, t] of ls) { const w = l < B.c1 - 1e-6 ? { [B.UA]: 1 } : l > B.c1 + 1e-6 ? { [B.LA]: 1 } : { [B.UA]: .5, [B.LA]: .5 }; L.push(HA.map(([u, z]) => vert([B.pt(l, u * (r0 + e) * (u > 0 ? lp(1, up, t) : lp(1, lo, t)), z * (r0 + e) * (z > 0 ? lp(1, zf, t) : lp(1, zb, t))), w]))); }
    reg = 'manga'; const eix = [B.pt(0, 0, 0), B.pt(B.c1 + B.c2, 0, 0)]; grade(L, { fecha: true, centro: m => { const d = sub(eix[1], eix[0]), t = cl(dot(sub(m, eix[0]), d) / dot(d, d)); return add(eix[0], d, t); } }); reg = 'corpo'; };
  // parte de cima fechada na frente em V. borda = coluna onde o V termina no peito (0 = centro)
  const cima = (e, borda, baixo) => { const n = borda ? null : 1; const A = i => vert(tronco(T[4][0], i, e)), t4 = [0, 1, 2, 3, 4, 5, 6, 7].map(A), eD = n ? t4[0] : A(borda), eE = n ? t4[0] : A(8 - borda);
    const t5 = [null, ...[1, 2, 3, 4, 5, 6, 7].map(i => vert(tronco(T[5][0], i, e * (borda ? 1.3 : id === 'colete' && i % 4 === 2 ? .55 : 1), e * .8)))], t6 = [null, ...[1, 2, 3, 4, 5, 6, 7].map(i => vert(tronco(T[6][0], i, e * .8, e * .5)))];
    grade([[3, 4, 5].map(i => t6[i]), [3, 4, 5].map(i => t5[i]), [3, 4, 5].map(i => t4[i])]); for (const c of [[1, 2, 3], [5, 6, 7]]) grade([c.map(i => t6[i]), c.map(i => t5[i])], { centro: m => [0, m[1] - .1, 0] });
    solta([eD, t4[1], t5[1]]); solta([eD, t5[1], t6[1]]); solta([eE, t4[7], t5[7]]); solta([eE, t5[7], t6[7]]); baixo(t4, eD, eE);
    return { left: [t4[1], t4[2], t4[3], t5[3], t5[2], t5[1]], right: [t4[7], t4[6], t4[5], t5[5], t5[6], t5[7]] }; };
  // gola: contorna a nuca e desce pela frente. pts = pontos da frente [x, y]
  const gola = (lado, e, larg, alt, pts, sobe = .012) => { const col = lado > 0 ? [4, 3, 2, 1] : [4, 5, 6, 7], S = [];
    for (const i of col) { const [a, w] = tronco(T[6][0], i, e * .8, e * .5), [b] = tronco(T[5][0], i, e, e * .8), d = nrm(sub(b, a)), n = nrm([a[0] * 6, .11, a[2] * 2]); S.push([add(a, [0, sobe * H, 0]), add(a, d, larg), n.map(x => x * (alt + .004)), w]); }
    const [px, py] = [S.at(-1)[0][0], T[6][0]]; let ant = [px, py];
    pts.forEach(([x, y, reto], k) => { const pr = pts[k + 1] || [2 * x - ant[0], 2 * y - ant[1]], dx = pr[0] - ant[0], dy = pr[1] - ant[1], l = Math.hypot(dx, dy), nx = -dy / l * lado, ny = dx / l * lado; const fs = reto ? saia : null; const g = (X, Y) => fs ? saiaX(X, Y, e, reto) : frente(X, Y, e); const [a, w] = g(x, y), [b] = g(x + nx * larg, y + ny * larg); S.push([a, b, [0, alt * .2, alt], w]); ant = [x, y]; });
    tira(S); };
  const saiaX = (x, y, e, abre) => { const s = x < 0 ? -1 : 1, X = i => Math.abs(saia(y, i, e, abre)[0][0]); x = Math.abs(x); const ci = x <= X(1) ? x / X(1) : 1 + cl((x - X(1)) / (X(2) - X(1))); return saia(y, s > 0 ? ci : 8 - ci, e, abre); };
  const faixa = (y, h, e, colunas = [0, 1, 2, 3, 4, 5, 6, 7]) => { const q = (yy, ee) => colunas.map(i => vert(tronco(yy, i, ee))); const L = [q(y + h, e - .012), q(y + h, e), q(yCint, e), q(y - h, e), q(y - h, e - .012)]; grade(L, { fecha: true }); };
  const pregaL = [[0, 0], [.27, 1], [.54, 0], [.81, 1], [1.08, 0]];                                 // pregas do hakama: coluna e saliência
  const hakX = y => { const d = cl((y0 - y) / (y0 - an)); return lp(T[0][1] + .024, P.x + P.r[5] + .115 * H, d) + .012 * Math.sin(d * Math.PI); };
  const hakF = y => { const d = cl((y0 - y) / (y0 - an)); return lp(T[0][2] + .022, .118 * H, d); }, hakB = y => { const d = cl((y0 - y) / (y0 - an)); return lp(T[0][3] + .022, .118 * H, d); };

  // emblema do grupo: hexágono com losango. sup(x, y) devolve [ponto, peso] na superfície; alt = vetor da espessura
  const emblema = (sup, R, alt) => { const hx = r => [0, 1, 2, 3, 4, 5, 6].map(i => [r * Math.sin(i * Math.PI / 3), r * Math.cos(i * Math.PI / 3)]), A = hx(R), B = hx(R * .74), pts = (l, h) => l.map(([x, y]) => { const [p, w] = sup(x, y); return vert([add(p, alt, h), w]); }), c = sup(0, 0)[0], ct = () => add(c, alt, -6);
    const L = [pts(A, 0), pts(A, 1), pts(B, 1), pts(B, 0)]; grade(L, { centro: ct }); for (const k of [1, -1]) { const v = pts([[0, R * .52], [k * R * .40, 0], [0, -R * .52]], 1); solta(v, ct); } };
  if (id === 'macacao') {   // segunda pele: as próprias faces do corpo, afastadas; as regiões têm o mesmo nome, então o que cobre o corpo também cobre o macacão
    const e = .0065, nm = M.V.map(() => [0, 0, 0]), mapa = new Map(), regs = new Set(ROUPAS.macacao.cobre);
    for (const f of M.F) for (let i = 1; i < f.v.length - 1; i++) { const [a, b, c] = [f.v[0], f.v[i], f.v[i + 1]].map(q => M.V[q]), n = cross(sub(b, a), sub(c, a)); for (const q of [f.v[0], f.v[i], f.v[i + 1]]) nm[q] = add(nm[q], n); }
    const fora = (i, x) => add(M.V[i], nrm(nm[i]), x), pano = i => { if (!mapa.has(i)) mapa.set(i, vert([fora(i, e), M.W[i]])); return mapa.get(i); };
    for (const f of M.F) if (f.m === 0 && regs.has(f.reg) && f.v.length === 4) F.push({ v: f.v.map(pano), uv: f.uv, m: 0, reg: f.reg });
    // punhos, barras e gola alta: faixa dobrada perto da ponta. A = anel da ponta, B = anel anterior
    mat = 1; const dobra = (A, B, t0, t1, x, r, centro) => { reg = r; const L = [[t1, e], [t1, e + x], [t0, e + x], [t0, .001]].map(([t, d]) => A.map((a, i) => vert([lv(fora(a, d), fora(B[i], d), t), mx([M.W[a], 1 - cl(t)], [M.W[B[i]], cl(t)])]))); grade(L, { fecha: true, centro }); };
    for (const s of ['left', 'right']) { const b = M.bracos[s], l = M.pernas[s], c = b.pt(b.c1 + b.c2, 0, 0), h = M.J[s + 'Foot']; dobra(b.br[5], b.br[4], -.01, .20, .005, 'antebraco', () => c); dobra(l[7], l[6], -.05, .75, .005, 'tornozelo', m => [h[0], m[1], h[2]]); }
    dobra(M.tr[7], M.tr[6], .30, .92, .006, 'peito', m => [0, m[1], 0]);
    // na manga, na altura do ombro; some junto com a manga quando outra roupa cobre o braço
    mat = 2; reg = 'braco'; for (const s of ['left', 'right']) { const B = M.bracos[s], l0 = B.c1 * .36, o = B.pt(0, 0, 0), alt = sub(B.pt(0, .005, 0), o); emblema((x, y) => { const l = l0 - y, r = lp(B.r[0], B.r[1], cl((l - B.c1 * .26) / (B.c1 * .58))) + e + .003; return [B.pt(l, r * (1 - .575 * Math.abs(x) / r), x), { [B.UA]: 1 }]; }, Math.min(.042 * H, B.r[1] * .86), alt); } reg = 'corpo';
  }

  if (id === 'yukata' || id === 'quimono') {
    const longo = id === 'yukata', e = .012, abre = longo ? .035 : .10, fim = longo ? an + (kn - an) * .18 : y0 - (y0 - kn) * .34;
    const cavas = cima(e, 0, t4 => grade([t4, ...[T[3][0], T[2][0]].map(y => [0, 1, 2, 3, 4, 5, 6, 7].map(i => vert(tronco(y, i, e))))], { fecha: true }));
    for (const s of ['left', 'right']) manga(cavas[s], s, longo ? { fim: .62, up: 1.25, lo: 1.5, zf: 1.35, zb: 2.3, e: .010 } : { fim: .42, up: 1.2, lo: 1.35, zf: 1.3, zb: 1.6, e: .010 });
    // saia trespassada: a volta começa por baixo e termina por cima, do lado direito de quem veste
    const esp = [[.5, 0], [0, 0], [-1, 0], [-2, 0], [-3, 0], [-4, 0], [-5, 0], [-6, 0], [-7, 0], [-8, .009], [-8.55, .012]], ys = longo ? [T[2][0], T[1][0], y0, yc - .02, lp(yc, kn, .5), kn + hh, kn - hh, fim] : [T[2][0], T[1][0], y0, fim];
    reg = 'saia'; grade(ys.map(y => esp.map(([c, x]) => vert(saia(y, c, e + x, abre))))); reg = 'corpo';
    mat = 1; const w4 = T[4][1], yo = yCint + obi * .6; const lg = .034 * H;
    gola(-1, e, lg, .007, [[-w4 * .13, lp(T[6][0], T[4][0], .55)], [w4 * .03, T[4][0] - .004]]);
    gola(1, e, lg, .013, [[w4 * .13, lp(T[6][0], T[4][0], .55)], [-w4 * .04, T[4][0] - .006], [-w4 * .42, yo]]);
    mat = 2; reg = 'obi'; const ho = obi * (longo ? 1 : .62); faixa(yCint, ho, .027);
    reg = 'laco'; const [pc, pw] = tronco(yCint, 4, .036); caixa(pc, [.018 * H, .028 * H, .016 * H], pw); const tam = longo ? 1 : .72;
    for (const k of [1, -1]) { caixa(add(pc, [k * .062 * H * tam, .012 * H, -.004]), [.05 * H * tam, .034 * H * tam, .013 * H], pw, k > 0 ? .22 : Math.PI - .22, .45); caixa(add(pc, [k * .03 * H, -.075 * H * tam, -.002]), [.055 * H * tam, .02 * H, .006 * H], pw, -Math.PI / 2 + k * .22, .8); }
  }

  if (id === 'hakama') {
    const hem = an + .012 * H, ys = [yCint + .012 * H, T[1][0], y0, yc, lp(yc, kn, .5), kn + hh, kn - hh, lp(kn - hh, hem, .5), hem];
    for (const k of [1, -1]) {
      const L = ys.map(y => { const d = cl((yCint - y) / (yCint - an)), pr = (.004 + .024 * d) * H, pts = [];
        const poeT = (ci, z) => { const [p, w] = tronco(y, k > 0 ? ci : 8 - ci, .020); pts.push([[ci === 0 || ci === 4 ? k * .003 : p[0], p[1], p[2] + z], w]); };
        if (y >= y0 - 1e-9) { for (const [c, z] of pregaL) poeT(c, z * pr); poeT(2, 0); poeT(3, 0); poeT(3.5, 0); poeT(4, 0); pts.push([[k * .003, y, 0], { hips: 1 }]); }
        else { const xo = hakX(y), xi = .003 + .012 * cl((yc - y) / (yc - an)), f = hakF(y), b = hakB(y), w = pesoP(k > 0 ? 1 : 0, y), wm = mx([w, .75], [pesoP(.5, y), .25]);
          for (const [c, z] of pregaL) { const t = c / 1.08; pts.push([[k * lp(xi, xo * .86, t), y, f * (1 - .2 * t * t) + z * pr], c ? w : wm]); }
          pts.push([[k * xo, y, 0], w], [[k * xo * .8, y, -b * .84], w], [[k * xo * .42, y, -b], w], [[k * xi, y, -b], wm], [[k * xi, y, 0], wm]); }
        return pts.map(vert); });
      grade(L, { fecha: true, centro: m => [k * P.x, m[1], 0] });
    }
    mat = 1; reg = 'cinto'; faixa(yCint + .004 * H, .021 * H, .034);
    const [pc, pw] = tronco(yCint, 0, .040); caixa(pc, [.016 * H, .02 * H, .011 * H], pw); for (const k of [1, -1]) { caixa(add(pc, [k * .038 * H, .004 * H, 0]), [.03 * H, .015 * H, .007 * H], pw, k > 0 ? .12 : Math.PI - .12, .6); caixa(add(pc, [k * .02 * H, -.062 * H, -.002]), [.05 * H, .010 * H, .005 * H], pw, -Math.PI / 2 + k * .18, .9); }
    // koshi-ita: a placa das costas
    mat = 0; reg = 'placa'; const q = (y, c, e) => vert(tronco(y, c, e)), yb = yCint + .02 * H, yt = yCint + .085 * H, fr = [q(yt, 3.45, .020), q(yt, 4, .020), q(yt, 4.55, .020)], fo = [q(yt, 3.45, .032), q(yt, 4, .032), q(yt, 4.55, .032)], bo = [q(yb, 3.1, .032), q(yb, 4, .032), q(yb, 4.9, .032)], bi = [q(yb, 3.1, .018), q(yb, 4, .018), q(yb, 4.9, .018)]; grade([bi, fr, fo, bo], { centro: m => [m[0], m[1], 0] });
  }

  if (id === 'baggy') {
    const d = kn - an, yb = an + d * .16, AN = [152, 112, 76, 40, 0, -48, -92, -138, 180].map(g => g * Math.PI / 180), CI = [0, .36, .72, 1.2, 2, 3, 3.5, 4, -1];
    // sobra de tecido em volta da perna, da coxa até a barra
    const ys = [[yCint + .012 * H], [T[1][0]], [y0], [yc - .02 * H, .034], [lp(yc, kn, .5), .044], [kn + hh, .052], [kn - hh, .058], [an + d * .45, .062], [an + d * .26, .054], [yb, .012]];
    for (const k of [1, -1]) {
      const anel = (y, x) => { const R_ = raio(y) + x * H, ri = Math.min(R_, P.x - .005), w = pesoP(k > 0 ? 1 : 0, y), wm = mx([w, .75], [pesoP(.5, y), .25]); return AN.map(g => { const c = Math.cos(g), s = Math.sin(g); return vert([[k * (P.x + c * (c > 0 ? R_ : ri)), y, s * R_ * 1.04 - .006], c < -.3 && y > kn ? wm : w]); }); };
      const alto = y => CI.map(c => { if (c < 0) return vert([[k * .003, y, 0], { hips: 1 }]); const [p, w] = tronco(y, k > 0 ? c : 8 - c, .020); return vert([[c === 0 || c === 4 ? k * .003 : p[0], p[1], p[2]], w]); });
      const ce = m => [k * P.x, m[1], 0]; mat = 0; reg = 'corpo'; const L = ys.map(([y, x]) => x === undefined ? alto(y) : anel(y, x)); grade(L, { fecha: true, centro: ce });
      mat = 1; reg = 'barra'; grade([anel(yb, .004), anel(yb, .015), anel(an + .004 * H, .013), anel(an + .004 * H, .002)], { fecha: true, centro: ce });
    }
    mat = 1; reg = 'cinto'; faixa(yCint + .004 * H, .020 * H, .032);
    mat = 2; const [pc, pw] = tronco(yCint, 0, .036); caixa(pc, [.009 * H, .009 * H, .007 * H], pw); for (const k of [1, -1]) caixa(add(pc, [k * .013 * H, -.045 * H, 0]), [.040 * H, .005 * H, .004 * H], pw, -Math.PI / 2 + k * .16, 1);
  }

  if (id === 'haori') {
    const e = .034, bd = .46, fim = y0 - (y0 - kn) * .42, abre = .10;
    // por fora do hakama: abaixo do quadril a largura é a do hakama mais uma folga
    const pto = (y, ci) => { const c = ((ci % 8) + 8) % 8; if (y >= y0) { const [p, w] = tronco(y, c, e); if (y < T[1][0] || y > T[4][0]) return [p, w];   // cai reto do peito ao quadril, sem marcar a cintura
      const m = lv(tronco(T[1][0], c, e + .006)[0], tronco(T[4][0], c, e)[0], (y - T[1][0]) / (T[4][0] - T[1][0])); return [Math.hypot(m[0], m[2]) > Math.hypot(p[0], p[2]) ? m : p, w]; }
      const xo = hakX(y) + .028, f = hakF(y) + .03 * H + .018, b = hakB(y) + .028, i0 = Math.floor(c), q = i => { i %= 8; return [FX[i] * xo, y, FZ[i] > 0 ? FZ[i] * f : FZ[i] * b]; }, p = lv(q(i0), q(i0 + 1), c - i0); return [p, mx([pesoP(cl(.5 + .72 * p[0] / xo), y), .8], [{ hips: 1 }, .2])]; };
    const cols = [bd, 1, 2, 3, 4, 5, 6, 7, 8 - bd], ys = [T[3][0], T[2][0], T[1][0], y0, lp(y0, fim, .5), fim];
    const cavas = cima(e, bd, (t4, a, b) => grade([[a, ...t4.slice(1), b], ...ys.map(y => cols.map(c => vert(pto(y, c))))]));
    for (const s of ['left', 'right']) manga(cavas[s], s, { fim: .78, up: 1.3, lo: 1.55, zf: 1.5, zb: 2.6, e: .024 });
    mat = 1; const bx = y => pto(y, bd), lg = .036 * H;
    for (const k of [1, -1]) { const col = k > 0 ? [4, 3, 2, 1] : [4, 5, 6, 7], S = [];
      for (const i of col) { const [a, w] = tronco(T[6][0], i, e * .8, e * .5), [b] = tronco(T[5][0], i, e, e * .8), d = nrm(sub(b, a)), n = nrm([a[0] * 6, .11, a[2] * 2]); S.push([add(a, [0, .010 * H, 0]), add(a, d, lg), n.map(x => x * .012), w]); }
      for (const y of [T[4][0], ...ys]) { const [a, w] = bx(y), [b] = pto(y, bd + lg / (Math.abs(pto(y, 1)[0][0]) || 1)); S.push([[k * a[0], a[1], a[2]], [k * b[0], b[1], b[2]], [0, 0, .010], k > 0 ? w : Object.fromEntries(Object.entries(w).map(([n, v]) => [n.startsWith('left') ? 'right' + n.slice(4) : n.startsWith('right') ? 'left' + n.slice(5) : n, v]))]); }
      tira(S); }
    // cordão que prende a frente
    mat = 2; const yk = lp(T[3][0], T[4][0], .35), h = .006 * H, S = [bd, bd / 2, 0, 8 - bd / 2, 8 - bd].map((c, i) => { const [p, w] = tronco(yk, c, e + (i === 2 ? .012 : .010)); p[1] -= [0, .010, .014, .010, 0][i] * H; return [add(p, [0, h, 0]), add(p, [0, -h, 0]), [0, 0, .010], w]; }); tira(S);
    const [pc, pw] = tronco(yk - .014 * H, 0, e + .02); caixa(pc, [.011 * H, .012 * H, .009 * H], pw); for (const k of [1, -1]) caixa(add(pc, [k * .010 * H, -.042 * H, 0]), [.032 * H, .006 * H, .005 * H], pw, -Math.PI / 2 + k * .12, 1);
  }

  // ---------- coletes ----------
  // ponto das costas em x (igual a frente(), do outro lado)
  const costas = (x, y, e) => { const t = x < 0 ? -1 : 1, X = i => Math.abs(tronco(y, i, e)[0][0]); x = Math.abs(x); const c = x <= X(3) ? 4 - x / X(3) : 3 - cl((x - X(3)) / (X(2) - X(3))); return tronco(y, t > 0 ? c : 8 - c, e); };
  // volume costurado sobre o corpo: contorno de pontos [x, y], do afastamento e0 ao e1; encolhe = quanto a frente é menor que a base
  const bolso = (sup, pts, e0, e1, encolhe = .06) => { const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length, A = pts.map(([x, y]) => vert(sup(x, y, e0))), B = pts.map(([x, y]) => vert(sup(lp(x, cx, encolhe), lp(y, cy, encolhe), e1))), c = lv(sup(cx, cy, e0)[0], [0, cy, 0], .3), ct = () => c; grade([A, B], { fecha: true, centro: ct }); return [B, ct]; };
  const bolsoQ = (sup, pts, e0, e1, enc) => { const [B, ct] = bolso(sup, pts, e0, e1, enc); solta([...B], ct); };
  if (id === 'colete') {
    const e = .032, hem = lp(y0, T[1][0], .45), topo = T[4][0], todas = [0, 1, 2, 3, 4, 5, 6, 7], L = [], n = 3;
    for (let k = 0; k < n; k++) { const ya = lp(topo, hem, k / n), yb = lp(topo, hem, (k + 1) / n); for (const [t, x] of [[.3, .009], [.75, .010], [1, k === n - 1 ? .002 : .004]]) L.push([lp(ya, yb, t), e + x]); }
    const cavas = cima(e, 0, t4 => grade([t4, ...L.map(([y, x]) => todas.map(i => vert(tronco(y, i, x))))], { fecha: true }));
    mat = 1; for (const s of ['left', 'right']) { const c = M.bracos[s].pt(.02, 0, 0); tira([...cavas[s], cavas[s][0]].map(i => [V[i], add(V[i], nrm(sub(V[i], c)), .004 * H), [(s === 'left' ? 1 : -1) * .010, .003, 0], W[i]])); }
    // gola alta e aberta, acolchoada
    const ga = .040 * H; for (const k of [-1, 1]) gola(k, e - .004, ga, .017, [[k * T[4][1] * .20, lp(T[6][0], T[4][0], .55)], [k * T[4][1] * .11, T[4][0] + .004]], .020);
    // carcela que cobre o fecho
    const lc = .021 * H; tira([T[4][0] + .012 * H, T[3][0], T[2][0], lp(T[2][0], hem, .5), hem - .004].map(y => { const [a, w] = frente(-lc, y, e + .008), [b] = frente(lc, y, e + .008); return [a, b, [0, 0, .013], w]; }));
    // bolsos com aba inclinada e fita acima
    const wb = T[3][1], x0 = wb * .24, x1 = wb * .80, yt = lp(T[3][0], T[4][0], .42), yb = lp(T[2][0], T[3][0], .10), ha = (yt - yb) * .34;
    for (const k of [1, -1]) { mat = 0; bolsoQ(frente, [[k * x0, yt], [k * x1, yt], [k * x1, yb], [k * x0, yb]], e + .002, e + .030); mat = 1; bolsoQ(frente, [[k * (x0 - .004), yt + .010 * H], [k * (x1 + .004), yt - .004 * H], [k * (x1 + .004), yt - ha * 1.25], [k * (x0 - .004), yt - ha * .75]], e + .010, e + .039, .02);
      mat = 2; tira([x0, lp(x0, x1, .5), x1].map((x, i) => { const y = yt + (.034 - .006 * i) * H, [a, w] = frente(k * x, y, e + .008), [b] = frente(k * x, y - .015 * H, e + .008); return [a, b, [0, .001, .006], w]; })); }
    // emblema nas costas
    mat = 4; const ye = lp(T[3][0], T[4][0], .62); emblema((x, y) => costas(x, ye + y, e + .013), .068 * H, [0, 0, -.006]);
    // amarração dos lados
    for (const k of [1, -1]) { const ci = c => k > 0 ? c : 8 - c, ya = T[4][0] - .035 * H, yz = hem + .010 * H; mat = 2; tira([ya, T[3][0], T[2][0], yz].map(y => { const [a, w] = tronco(y, ci(1.72), e + .010), [b] = tronco(y, ci(2.28), e + .010); return [a, b, [k * .007, 0, 0], w]; }));
      mat = 3; for (let i = 0; i < 4; i++) { const u = lp(ya, yz, (i + .15) / 4), v = lp(ya, yz, (i + .85) / 4); for (const d of [0, 1]) tira([[d ? 2.18 : 1.82, u], [d ? 1.82 : 2.18, v]].map(([c, y]) => { const [q, w] = tronco(y, ci(c), e + .019); return [add(q, [0, .004 * H, 0]), add(q, [0, -.004 * H, 0]), [k * .005, 0, 0], w]; })); } }
  }

  if (id === 'portaplacas') {
    const e = .032, w4 = T[4][1], yt = T[4][0] + .028 * H, ym = T[4][0] - .045 * H, yb = lp(T[2][0], T[3][0], -.05), a = w4 * .46, b = Math.min(w4, T[3][1]) * .74;
    for (const sup of [frente, costas]) { mat = 0; for (const k of [1, -1]) bolsoQ(sup, [[0, yt], [k * a, yt], [k * b, ym], [k * b, lp(ym, yb, .5)], [k * b * .96, yb], [0, yb], [0, lp(ym, yb, .5)], [0, ym]], e, e + .024, .0);   // painel da placa, em duas metades
      mat = 2; for (const t of [.10, .30]) tira([-1, -.5, 0, .5, 1].map(x => { const y = lp(ym, yb, t), [p, w] = sup(x * b * .95, y, e + .024), [q] = sup(x * b * .95, y - .016 * H, e + .024); return [p, q, [0, 0, sup === frente ? .005 : -.005], w]; })); }
    // cinta que fecha os lados
    mat = 1; const yc2 = lp(T[2][0], T[3][0], .22), hc2 = .040 * H; { const q = (y, x) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => vert(tronco(y, i, x))); grade([q(yc2 + hc2, e - .012), q(yc2 + hc2, e + .012), q(T[2][0], e + .012), q(yc2 - hc2 - .02 * H, e + .012), q(yc2 - hc2 - .02 * H, e - .012)], { fecha: true }); }
    // três porta-carregadores na frente e uma bolsa larga atrás
    const lb = b * .62, pt_ = lp(ym, yb, .50), pb = yb - .012 * H; for (const c of [-1, 0, 1]) { const x = c * lb, h = lb * .44; mat = 0; bolsoQ(frente, [[x - h, pt_], [x + h, pt_], [x + h, pb], [x - h, pb]], e + .010, e + .052); mat = 1; bolsoQ(frente, [[x - h * 1.06, pt_ + .006 * H], [x + h * 1.06, pt_ + .006 * H], [x + h * 1.06, pt_ - .030 * H], [x - h * 1.06, pt_ - .030 * H]], e + .020, e + .059, .02); }
    mat = 0; bolsoQ(costas, [[b * .72, pt_], [-b * .72, pt_], [-b * .72, pb], [b * .72, pb]], e + .010, e + .070); mat = 1; bolsoQ(costas, [[b * .75, pt_ + .008 * H], [-b * .75, pt_ + .008 * H], [-b * .75, pt_ - .035 * H], [b * .75, pt_ - .035 * H]], e + .020, e + .078, .02);
    // alças acolchoadas
    for (const k of [1, -1]) { const ci = c => k > 0 ? c : 8 - c, mA = tronco(T[5][0], ci(1), e + .006), mB = tronco(T[5][0], ci(3), e + .006), cimaO = [add(lv(mA[0], mB[0], .5), [0, .032 * H, 0]), mx([mA[1], .5], [mB[1], .5])], la = .026 * H, xa = a * .72;
      const S = [frente(k * xa, yt - .02 * H, e + .016), mA, cimaO, mB, costas(k * xa, yt - .02 * H, e + .016)], nn = [[0, .2, 1], [0, .7, .7], [0, 1, 0], [0, .7, -.7], [0, .2, -1]]; mat = 1;
      tira(S.map(([q, w], i) => { const m = [k * lp(xa, Math.abs(q[0]) * .82, i > 0 && i < 4 ? 1 : 0), q[1], q[2]]; return [add(m, [k * la, 0, 0]), add(m, [-k * la, .004, 0]), nn[i].map(x => x * .016), w]; })); }
  }

  // ---------- bandanas: a superfície da cabeça, r = anel (0 queixo … 6 alto da testa), c = coluna (0 frente, 6 nuca) ----------
  const hd = { head: 1 }, [cw, ch, cd] = C.cab, cabeca = (r, c, e) => { const r0 = Math.min(5, Math.floor(r)), t = r - r0, c0 = Math.floor(c), k = c - c0, g = (a, b) => M.V[M.cab[a][((b % 12) + 12) % 12]], p = lv(lv(g(r0, c0), g(r0, c0 + 1), k), lv(g(r0 + 1, c0), g(r0 + 1, c0 + 1), k), t), n = nrm([p[0], 0, p[2]]); return [add(p, n, e), hd]; };
  const C12 = Array.from({ length: 12 }, (_, i) => i), eCab = m => [0, m[1], 0];
  // nó atrás e duas pontas soltas
  const no = (r, tam, abre = .30) => { const [p] = cabeca(r, 6, .020), z = cd * .11; caixa(p, [cw * .13, ch * .055, z], hd); for (const k of [1, -1]) { const S = [[0, 0, 0], [.45, -.35, -.10], [.62, -.80, -.12], [.85, -1.15, -.05]].map(([x, y, zz], i) => { const c = add(p, [k * (x * abre) * cw * 1.6 * tam, y * ch * .55 * tam, zz * cd * tam - .004]), l = ch * (.035 + .018 * i); return [add(c, [k * l * .9, l * .5, 0]), add(c, [-k * l * .9, -l * .5, 0]), [0, 0, -.006], hd]; }); tira(S); } };
  // sup(u, v, e): ponto da superfície; us = colunas, vs = linhas (de baixo para cima), e0..e1 = espessura
  const placa = (sup, us, vs, e0, e1, centro) => {
    const n = us.length - 1, v0 = vs[0], v1 = vs.at(-1), vm = (v0 + v1) / 2, um = (us[0] + us[n]) / 2, canto = (j, v) => j === 0 || j === n ? vm + (v - vm) * .62 : v, P_ = (j, v, e) => vert(sup(us[j], canto(j, v), e));
    mat = 1; reg = 'chapa'; const G = vs.map(v => us.map((_, j) => P_(j, v, e1))); grade(G, { centro });
    const volta = [...us.map((_, j) => [j, v0]), ...vs.slice(1, -1).map(v => [n, v]), ...us.map((_, j) => [n - j, v1]), ...vs.slice(1, -1).reverse().map(v => [0, v])], meio = lv(sup(um, vm, e0)[0], sup(um, vm, e1)[0], .5); grade([volta.map(([j, v]) => P_(j, v, e1)), volta.map(([j, v]) => P_(j, v, e0))], { fecha: true, centro: () => meio });
    const o = sup(um, vm, e1)[0], mu = len(sub(sup(um + .2, vm, e1)[0], sup(um - .2, vm, e1)[0])) / .4, mv = len(sub(sup(um, v1, e1)[0], sup(um, v0, e1)[0])) / (v1 - v0), hm = mv * (v1 - v0) / 2; void o;
    // rebites: dois de cada lado
    for (const j of [0, n]) for (const d of [-.34, .34]) { const u = lp(us[j], um, .13), v = vm + d * (v1 - v0) * .82, c = sup(u, v, e1), b = sup(u, v, e1 + .0045 * H), r = hm * .17, R5 = [0, 1, 2, 3, 4, 5].map(i => vert(sup(u + r * Math.cos(i * Math.PI / 3) / mu, v + r * Math.sin(i * Math.PI / 3) / mv, e1))), T5 = [0, 1, 2, 3, 4, 5].map(i => vert(sup(u + r * .55 * Math.cos(i * Math.PI / 3) / mu, v + r * .55 * Math.sin(i * Math.PI / 3) / mv, e1 + .0045 * H))), ct = () => lv(c[0], b[0], -1); grade([R5, T5], { fecha: true, centro: ct }); solta(T5, ct); }
    // gravações
    Object.values(GRAVACOES).forEach((tr_, g) => { mat = 2 + g; for (const l of tr_) { const fech = len(sub(l[0], l.at(-1))) < 1e-6, q = []; l.slice(0, -1).forEach((a, i) => { const m = Math.ceil(len(sub(l[i + 1], a)) / .3); for (let k = 0; k < m; k++) q.push(lv(a, l[i + 1], k / m)); }); q.push(l.at(-1));
      const larg = .085, bd = [1, -1].map(sd => q.map((c, i) => { const a = i ? q[i - 1] : fech ? q.at(-2) : c, b = i < q.length - 1 ? q[i + 1] : fech ? q[1] : c, t1 = nrm(sub(c, a)), t2 = nrm(sub(b, c)), t = nrm(len(t1) < .5 ? t2 : len(t2) < .5 ? t1 : add(t1, t2)), mt = len(t1) < .5 || len(t2) < .5 ? 1 : Math.min(1.8, 1 / Math.max(.5, dot(t, t1))), x = c[0] - t[1] * larg * sd * mt, y = c[1] + t[0] * larg * sd * mt; return vert(sup(um + x * hm / mu, vm + y * hm / mv, e1 + .0022)); })); grade(bd, { centro }); } });
    reg = 'corpo';
  };
  const naCabeca = (r0, r1, l, e) => { const vs = [r0, ...[1, 2, 3, 4, 5].filter(i => i > r0 + .08 && i < r1 - .08), r1], us = [-l, -l * .93, ...(l > 1.1 ? [-1] : []), 0, ...(l > 1.1 ? [1] : []), l * .93, l]; placa((u, v, x) => cabeca(v, u, x), us, vs, e, e + .007, eCab); };
  if (id === 'testa') { const L = [[5.30, .003], [5.26, .012], [4.58, .014], [4.52, .004]].map(([r, e]) => C12.map(c => vert(cabeca(r - (c > 2 && c < 10 ? .10 * (3 - Math.abs(c - 6)) : 0), c, e)))); grade(L, { fecha: true, centro: eCab }); no(4.55, 1); naCabeca(4.30, 5.46, 1.62, .012); }
  if (id === 'lenco') {
    const e = .014, q = c => 4.82 - .26 * (1 - Math.cos(c * Math.PI / 6)), L = [[0, .002], [0, e + .004], [.22, e + .004], [.26, e]].map(([d, x]) => C12.map(c => vert(cabeca(q(c) + d, c, x)))); L.push(C12.map(c => vert(cabeca(5.55, c, e))), C12.map(c => { const [p] = cabeca(6, c, e); return vert([add(p, [0, e * .7, 0]), hd]); }));
    grade(L, { fecha: true, centro: () => M.J.head }); const t = add(M.V[M.topo], [0, e, 0]), tv = vert([t, hd]), u = L.at(-1); for (let i = 0; i < 12; i++) solta([u[i], u[(i + 1) % 12], tv], () => M.J.head);
    const b = [4.6, 5, 6, 7, 7.4].map(c => vert(cabeca(q(c), c, e + .002))), m = [5.0, 5.4, 6, 6.6, 7.0].map(c => { const [p] = cabeca(3.1, c, e + .012); return vert([p, hd]); }), f = [5.6, 5.8, 6, 6.2, 6.4].map(c => { const [p] = cabeca(1.9, c, e + .020); return vert([p, hd]); }); grade([b, m, f], { centro: eCab });   // ponta do lenço na nuca
    no(q(6) + .1, .8); naCabeca(4.74, 5.72, 1.55, .017);
  }
  if (id === 'rosto') {
    const alto = c => 3.42 - 1.05 * Math.sin(Math.min(Math.PI / 2, Math.min(c, 12 - c) * Math.PI / 7)), L = [[1, .002], [1, .010], [.72, .012], [.42, .012], [.14, .012]].map(([k, e]) => C12.map(c => vert(cabeca(alto(c) * k, c, e))));
    L.push(C12.map(c => { const [p] = cabeca(0, c, .010), fr = Math.max(0, Math.cos(c * Math.PI / 6)); return vert([add(p, [0, -ch * (.03 + .10 * fr ** 3), -cd * .10 * fr]), hd]); })); grade(L, { fecha: true, centro: eCab }); no(1.95, .62); naCabeca(.95, 2.45, 1.32, .011);
  }
  if (id === 'pescoco') {
    const y6 = T[6][0], al = .030 * H, volta = [[.95, .010], [.80, .034], [.05, .046], [-.55, .036], [-.75, .014]].map(([k, x]) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const [p, w] = tronco(y6, i, x * H + .006); return vert([add(p, [0, k * al, 0]), w]); })); grade(volta, { fecha: true });
    const ponta = [[y6 - .010 * H, .95, .050], [lp(y6, T[4][0], .5), .62, .050], [lp(y6, T[4][0], 1.0), .30, .046], [lp(T[4][0], T[3][0], .35), .04, .046]].map(([y, c, x]) => [-c, -c / 2, 0, c / 2, c].map(i => vert(tronco(y, i, x)))); grade(ponta);
    const [p, w] = tronco(y6, 4, .050 * H); caixa(p, [.020 * H, .018 * H, .012 * H], w); for (const k of [1, -1]) caixa(add(p, [k * .026 * H, -.048 * H, -.004]), [.042 * H, .013 * H, .005 * H], w, -Math.PI / 2 + k * .35, .8);
    const ya = lp(y6, T[4][0], .92), yz = lp(y6, T[4][0], .28), uc = .060 * H / Math.abs(tronco(T[5][0], 1, .05)[0][0]), quebra = T[5][0] > ya + .004 && T[5][0] < yz - .004 ? [T[5][0]] : []; void quebra;
    // chapa plana, pendurada na frente do lenço
    const zf = Math.max(...[ya, yz].map(y => tronco(y, 0, .052)[0][2])), wp = tronco(lp(ya, yz, .5), 0, 0)[1], zi = tronco(yz, 0, .052)[0][2], za = tronco(ya, 0, .052)[0][2]; void zf; void uc;
    placa((u, v, x) => [[u * .066 * H, v, lp(za, zi, (v - ya) / (yz - ya)) + x - .010 * Math.abs(u) ** 1.5], wp], [-1, -.93, 0, .93, 1], [ya, yz], .002, .009, m => [m[0], m[1], m[2] - .1]);
  }

  // ---------- calçados ----------
  let sola = 0;
  if (['zori', 'waraji', 'couro', 'bota'].includes(id)) {
    sola = { zori: .022, waraji: .016, couro: .030, bota: .036 }[id] * H; const [pf, pl, pa] = P.pe, cz = -.012;
    for (const s of ['left', 'right']) { const k = s === 'left' ? 1 : -1, w = { [s + 'Foot']: 1 }, cx = P.x + .006, co = P.r[5] * 1.55;
      const pt = (x, y, z) => vert([[k * (cx + x * pl), y, cz + z], w]), an_ = (y, m) => [[-.40, pf + m], [.36, pf * .99 + m], [.80, pf * .74 + m * .6], [1.06, pf * .28], [.86, -co * .7], [.45, -co - m], [-.45, -co - m], [-.80, -co * .7], [-.98, pf * .3], [-.80, pf * .78 + m * .6]].map(([x, z]) => pt(x * (1 + m * 3), y, z));
      mat = 0; reg = 'sola'; const a = an_(.002, .010), b = an_(-sola, .008), ct = () => [k * cx, -sola / 2, 0]; grade([a, b], { fecha: true, centro: ct }); solta([...b], ct); if (id === 'bota') mat = 2; solta([...a], ct);
      mat = 1; reg = 'tira'; const topo = z => lp(pa * .82, .022, cl((z - pf * .52) / (pf * .48))), g = .007 * H, q = (x, y, z) => [k * (cx + x * pl), y, cz + z];
      // correia ao longo de pontos do pé; larg = meia-largura
      const correia = (c, up, larg, gr = g) => { const n = c.length - 1; tira(c.map((p, i) => { const t = nrm(sub(c[Math.min(n, i + 1)], c[Math.max(0, i - 1)])), u = nrm(up[i]), sd = nrm(cross(t, u)); return [add(p, sd, larg), add(p, sd, -larg), u.map(x => x * gr), w]; })); };
      // volta no tornozelo, na altura y
      const volta = (y, h, e) => { const HX = [[-.5, .87], [.5, .87], [1, 0], [.5, -.87], [-.5, -.87], [-1, 0]], ww = yy => mx([{ [s + 'LowerLeg']: 1 }, cl(.5 + (yy - an) / ((kn - an) * .4), .3)], [w, 1 - cl(.5 + (yy - an) / ((kn - an) * .4), .3)]), f = (yy, x) => HX.map(([xx, z]) => vert([[k * (P.x + xx * (raio(yy) + x)), yy, cz + z * (raio(yy) + x) * 1.03], ww(yy)])); grade([f(y + h, .001), f(y + h, e), f(y - h, e), f(y - h, .001)], { fecha: true, centro: m => [k * P.x, m[1], cz] }); };
      if (id === 'zori' || id === 'waraji') for (const d of [1, -1]) correia([q(-.18, topo(pf * .84) - .004, pf * .84), q(-.18 + d * .30, topo(pf * .66) + .003, pf * .66), q(d * .60, topo(pf * .50) + .002, pf * .50), q(d * .93, pa * .50, pf * .32), q(d * (d > 0 ? 1.04 : .93), .001, pf * .20)], [0, 1, 2, 3, 4].map(i => i < 3 ? [k * d * .25, 1, .25] : [k * d, .35, 0]), g);
      if (id === 'waraji') { for (const d of [1, -1]) correia([q(d * .92, .001, -co * .35), q(d * .86, pa * .55, -co * .25), [k * (P.x + d * (P.r[5] + .004)), an, cz]], [[k * d, .1, 0], [k * d, .2, 0], [k * d, 0, 0]], g * .8); volta(an + .002, .008 * H, .008 * H); volta(an + (kn - an) * .13, .008 * H, .008 * H); volta(an + (kn - an) * .24, .008 * H, .008 * H); }
      if (id === 'bota') {
        const alt = an + (kn - an) * .42, e = .009, HX = [[-.5, .87], [.5, .87], [1, 0], [.5, -.87], [-.5, -.87], [-1, 0]], ww = yy => { const t = cl(.5 + (yy - an) / ((kn - an) * .4)); return mx([{ [s + 'LowerLeg']: 1 }, t], [w, 1 - t]); };
        const cano = (yy, x) => HX.map(([xx, z]) => vert([[k * (P.x + xx * (raio(yy) + x)), yy, cz + z * (raio(yy) + x) * 1.05], ww(yy)])), zb = pf * .62, m = .10, pe = (y, l, zc, fr) => [fr[0], fr[1], [1 + m, y, pf * .28], [.62 * l + m, y, -zc], [-.62 * l - m, y, -zc], [-.90 - m, y, pf * .28]].map(([x, yy, z]) => vert([q(x, yy, z), w]));
        const L = [pe(.001, 1, P.r[5] * 1.5 + e, [[-.86, .001, zb], [.98, .001, zb]]), pe(.026, 1, P.r[5] * 1.5 + e, [[-.62, topo(zb) + .008, zb], [.70, topo(zb) + .008, zb]]), pe(pa * .82 + .002, .92, P.r[5] * 1.35 + e, [[-.58, pa * .82 + .010, pf * .46], [.64, pa * .82 + .010, pf * .46]]), cano(an + .004, e), cano(an + (kn - an) * .2, e), cano(alt - .01 * H, e + .002), cano(alt, e + .006), cano(alt, e - .002), cano(alt - .015 * H, 0)];
        grade(L, { fecha: true, centro: a => [k * P.x, a[1], a[1] < an ? pf * .1 + cz : cz], pula: (l, i) => l === 0 && i === 0 });   // sem a frente de baixo: os dedos ficam de fora
        // cadarço cruzado do peito do pé até o cano
        mat = 3; const fz = yy => cz + .87 * 1.05 * (raio(yy) + e) + .002, trilho = t => t < .45 ? [lp(pa * .82 + .014, an + .006, t / .45), lp(cz + pf * .45, fz(an + .004), t / .45)] : [lp(an + .006, an + (kn - an) * .25, (t - .45) / .55), fz(an + (kn - an) * .25 * (t - .45) / .55)], lx = .36 * P.r[5];
        for (let i = 0; i < 4; i++) for (const d of [1, -1]) { const [y1, z1] = trilho(i / 4), [y2, z2] = trilho((i + 1) / 4); tira([[-d, y1, z1], [d, y2, z2]].map(([x, y, z]) => { const c = [k * (P.x + x * lx), y, z]; return [add(c, [0, .003 * H, 0]), add(c, [0, -.003 * H, 0]), [0, .003, .005], ww(y)]; })); }
        mat = 0; const vt = alt - .030 * H, V6 = (yy, x) => HX.map(([xx, z]) => vert([[k * (P.x + xx * (raio(yy) + x)), yy, cz + z * (raio(yy) + x) * 1.05], ww(yy)])); grade([V6(vt + .012 * H, e), V6(vt + .012 * H, e + .008), V6(vt - .012 * H, e + .008), V6(vt - .012 * H, e)], { fecha: true, centro: a => [k * P.x, a[1], cz] });
      }
      if (id === 'couro') {
        const arco = (z, larg, sobe) => { const h = topo(z) + sobe, lado = z > pf * .55 ? .90 : 1.0; correia([q(-lado - .02, .001, z * .92), q(-.72, h * .92, z), q(0, h + .002, z), q(.72, h * .92, z), q(lado + .04, .001, z * .92)], [[-k, .3, 0], [-k * .6, 1, .2], [0, 1, .25], [k * .6, 1, .2], [k, .3, 0]], larg, g * 1.1); };
        arco(pf * .70, .015 * H, .004); arco(pf * .46, .015 * H, .006);
        correia([[k * P.x, an, cz - (P.r[5] * .9 + .004)], q(0, pa * .5, -P.r[5] * 1.38), q(0, .001, -P.r[5] * 1.5)], [[0, .1, -1], [0, .1, -1], [0, .1, -1]], .018 * H); volta(an + .004, .013 * H, .010 * H);
        mat = 2; caixa([k * (P.x + P.r[5] + .013 * H), an + .004, cz], [.005 * H, .012 * H, .012 * H], mx([{ [s + 'LowerLeg']: .5 }, 1], [w, .5]));
      } }
  }
  return { V, W, F, J: M.J, sola };
}
