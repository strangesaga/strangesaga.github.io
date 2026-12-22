// Corpos-base da Mesa 3D: medidas, malha, esqueleto e animações. Para gerar os arquivos: node gerar.mjs
// Todos os corpos saem com os MESMOS vértices (na mesma ordem), o MESMO mapa de textura e o MESMO esqueleto; só mudam as medidas.
// Por isso uma roupa, pintura ou animação feita para um serve nos outros.
// Unidades em metros. Y para cima, +Z é a frente, +X é a esquerda do personagem.

// ---------- medidas ----------
// tronco: 8 anéis de baixo para cima [altura, meia-largura, frente, costas]
// braco/perna: raios por anel. cab: [meia-largura, altura, meia-profundidade]
export const CORPOS = {
  crianca: {
    tronco: [[.485, .098, .070, .078], [.545, .106, .078, .084], [.625, .096, .076, .066], [.690, .100, .078, .068], [.745, .108, .076, .072], [.805, .112, .048, .056], [.832, .042, .034, .040], [.880, .036, .030, .036]],
    virilha: .455, perna: { x: .053, r: [.049, .042, .039, .038, .038, .028], joelho: .265, tornozelo: .062, pe: [.086, .046, .034] },
    braco: { r: [.034, .029, .027, .027, .022], compr: [.150, .140], ang: 50 }, mao: .053,
    cab: [.140, .300, .142], abre: 8,
  },
  adulto: {
    tronco: [[.830, .150, .092, .108], [.915, .158, .100, .112], [1.050, .138, .096, .082], [1.165, .158, .108, .094], [1.265, .178, .110, .106], [1.372, .192, .062, .080], [1.415, .062, .048, .058], [1.480, .052, .042, .052]],
    virilha: .785, perna: { x: .084, r: [.080, .066, .058, .057, .058, .040], joelho: .455, tornozelo: .090, pe: [.150, .068, .050] },
    braco: { r: [.056, .046, .041, .042, .031], compr: [.262, .245], ang: 50 }, mao: .087,
    cab: [.144, .332, .156], abre: 8,
  },
  adulta: {
    tronco: [[.815, .160, .090, .114], [.895, .166, .094, .118], [1.035, .112, .080, .070], [1.125, .126, .092, .078], [1.215, .142, .112, .088], [1.315, .150, .054, .070], [1.352, .050, .040, .048], [1.415, .042, .035, .043]],
    virilha: .770, perna: { x: .084, r: [.079, .063, .053, .051, .052, .034], joelho: .445, tornozelo: .082, pe: [.134, .060, .044] },
    braco: { r: [.043, .036, .032, .033, .025], compr: [.243, .228], ang: 50 }, mao: .076,
    cab: [.141, .326, .152], abre: 9,
  },
  gordo: {
    tronco: [[.770, .205, .150, .150], [.865, .240, .205, .165], [1.010, .252, .240, .150], [1.130, .236, .205, .150], [1.235, .222, .165, .145], [1.345, .205, .076, .096], [1.390, .082, .062, .072], [1.450, .072, .060, .068]],
    virilha: .715, perna: { x: .118, r: [.112, .090, .076, .072, .076, .052], joelho: .425, tornozelo: .092, pe: [.150, .076, .056] },
    braco: { r: [.078, .066, .057, .058, .041], compr: [.245, .225], ang: 42 }, mao: .090,
    cab: [.158, .332, .162], abre: 24,
  },
};

export const OSSOS = [['hips', null], ['spine', 'hips'], ['chest', 'spine'], ['neck', 'chest'], ['head', 'neck']];
for (const s of ['left', 'right']) OSSOS.push([s + 'UpperArm', 'chest'], [s + 'LowerArm', s + 'UpperArm'], [s + 'Hand', s + 'LowerArm'], [s + 'Fingers', s + 'Hand'],
  [s + 'UpperLeg', 'hips'], [s + 'LowerLeg', s + 'UpperLeg'], [s + 'Foot', s + 'LowerLeg']);

const rad = g => g * Math.PI / 180;

// ---------- malha ----------
export function malha(C) {
  const V = [], W = [], F = [];                                   // vértices, pesos, faces {v:[...], uv:[...], m}
  const vert = (p, w) => { V.push(p); W.push(w); return V.length - 1; };
  let reg = 'cabeca'; const face = (v, uv, m = 0) => F.push({ v, uv, m, reg });
  const J = {}, B_ = {}, P_ = {};
  const T = C.tronco, SQ = .87;

  // tronco: pontos 0 frente, 1 frente-esq, 2 lado esq, 3 costas-esq, 4 costas, 5..7 espelho
  const wT = [{ hips: 1 }, { hips: 1 }, { hips: .5, spine: .5 }, { spine: .6, chest: .4 }, { chest: 1 }, { chest: 1 }, { chest: .5, neck: .5 }, { neck: 1 }];
  const tr = T.map(([y, w, f, b], r) => {
    const zc = (f - b) / 2 * .6;
    return [[0, f], [w * .72, f * .82], [w, zc], [w * .68, -b * .84], [0, -b], [-w * .68, -b * .84], [-w, zc], [-w * .72, f * .82]].map(([x, z], i) => {
      let p = wT[r]; const s = i > 0 && i < 4 ? 'left' : i > 4 ? 'right' : null;
      if (s && r === 0) p = { hips: .7, [s + 'UpperLeg']: .3 };
      if (s && r === 4) p = { chest: .75, [s + 'UpperArm']: .25 };
      if (s && r === 5) p = { chest: .5, [s + 'UpperArm']: .5 };
      return vert([x, y, z], p);
    });
  });
  const vT = [.5, .57, .67, .75, .83, .92, .96, 1].map(v => .5 + (v - .5) * .98);
  const uT = i => .005 + ((i + 4) % 8) / 8 * .49;                 // a emenda fica nas costas; a frente fica no meio
  for (let r = 0; r < 7; r++) for (let i = 0; i < 8; i++) { reg = r < 2 ? 'quadril' : r < 4 ? 'barriga' : 'peito';
    if (r === 4 && [1, 2, 5, 6].includes(i)) continue;            // buraco do braço
    const j = (i + 1) % 8, u0 = uT(i), u1 = u0 + .49 / 8;
    face([tr[r][i], tr[r][j], tr[r + 1][j], tr[r + 1][i]], [[u0, vT[r]], [u1, vT[r]], [u1, vT[r + 1]], [u0, vT[r + 1]]]);
  }
  face([...tr[7]].map(i => i), tr[7].map((_, i) => [.94 + .05 * Math.sin(i * Math.PI / 4), .44 + .05 * Math.cos(i * Math.PI / 4)]));  // tampa do pescoço (some dentro da cabeça)
  const zq = (T[0][2] - T[0][3]) / 2;
  const cr = vert([0, C.virilha, zq], { hips: 1 });
  J.hips = [0, T[1][0], 0]; J.spine = [0, T[2][0], 0]; J.chest = [0, T[3][0], 0]; J.neck = [0, T[6][0], -.005]; J.head = [0, T[7][0] - .01, 0];

  // liga dois anéis; esp = lado direito (espelhado): inverte a ordem para a face continuar virada para fora
  const liga = (a, b, rg, v0, v1, esp, pula = -1) => {
    const n = a.length; for (let i = 0; i < n; i++) { if (i === pula) continue; const j = (i + 1) % n, u0 = rg[0] + rg[1] * i / n, u1 = rg[0] + rg[1] * (i + 1) / n;
      const v = [a[i], a[j], b[j], b[i]], uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; if (esp) { v.reverse(); uv.reverse(); } face(v, uv); }
  };
  const tampa = (a, cu, cv, esp, s = .03) => { const v = [...a], uv = a.map((_, i) => [cu + s * Math.sin(i * 2 * Math.PI / a.length), cv + s * Math.cos(i * 2 * Math.PI / a.length)]); if (esp) { v.reverse(); uv.reverse(); } face(v, uv); };

  for (const s of ['left', 'right']) {
    const k = s === 'left' ? 1 : -1, esp = k < 0, t = i => k > 0 ? i : (8 - i) % 8;
    // ----- perna: 0 frente-dentro, 1 frente-fora, 2 fora, 3 costas-fora, 4 costas-dentro, 5 dentro -----
    const P = C.perna, HX = [[-.5, SQ], [.5, SQ], [1, 0], [.5, -SQ], [-.5, -SQ], [-1, 0]];
    const UL = s + 'UpperLeg', LL = s + 'LowerLeg', FT = s + 'Foot';
    const anelP = (y, r, z, p, sz = 1) => HX.map(([x, zz]) => vert([k * (P.x + x * r), y, z + zz * r * sz], p));
    const yc = C.virilha - .035, kn = P.joelho, an = P.tornozelo, h = kn * .13;
    const zk = .004, zp = -.012, [pc, pl, pa] = P.pe;             // pé: comprimento à frente, meia-largura, altura do peito
    const pes = (y, frente, costas, larg, w) => [[-.62, frente], [.62, frente * .94], [1, frente * .28], [.62, -costas], [-.62, -costas], [-.86, frente * .3]].map(([x, z]) => vert([k * (P.x + .006 + x * larg), y, zp + z], w));
    const legs = [
      [tr[0][t(0)], tr[0][t(1)], tr[0][t(2)], tr[0][t(3)], tr[0][t(4)], cr],
      anelP(yc, P.r[0], zq * .5, { [UL]: .9, hips: .1 }, 1.06),
      anelP(kn + h, P.r[1], 0, { [UL]: 1 }),
      anelP(kn, P.r[2], zk, { [UL]: .5, [LL]: .5 }),
      anelP(kn - h, P.r[3], -.002, { [LL]: 1 }),
      anelP(kn - (kn - an) * .42, P.r[4], zp, { [LL]: 1 }, 1.08),
      anelP(an + (kn - an) * .2, P.r[5] + (P.r[4] - P.r[5]) * .35, zp, { [LL]: 1 }, 1.03),
      anelP(an, P.r[5], zp, { [LL]: .5, [FT]: .5 }),
      pes(pa * .82, pc * .52, P.r[5] * 1.35, pl * .86, { [FT]: 1 }),
      pes(.022, pc, P.r[5] * 1.5, pl, { [FT]: 1 }),
      pes(0, pc * .97, P.r[5] * 1.4, pl * .94, { [FT]: 1 }),
    ];
    const vL = [.495, .45, .33, .29, .25, .19, .125, .10, .07, .03, .005], rL = [k > 0 ? .005 : .225, .21];
    for (let i = 0; i < legs.length - 1; i++) { reg = ['coxa', 'coxa', 'joelho', 'joelho', 'canela', 'canela_baixa', 'tornozelo'][i] || 'pe'; liga(legs[i + 1], legs[i], rL, vL[i + 1], vL[i], esp); }
    tampa([...legs.at(-1)].reverse(), .94, k > 0 ? .05 : .13, esp);
    P_[s] = legs; J[UL] = [k * P.x, T[0][0] + .01, 0]; J[LL] = [k * P.x, kn, 0]; J[FT] = [k * P.x, an, zp];

    // ----- braço: anel no plano perpendicular à direção d; u = lado de cima -----
    const B = C.braco, a = rad(B.ang), d = [Math.cos(a), -Math.sin(a)], u = [Math.sin(a), Math.cos(a)];
    const HA = [[-.5, SQ], [-1, 0], [-.5, -SQ], [.5, -SQ], [1, 0], [.5, SQ]];
    const r0 = B.r[0], ox = T[5][1] - r0 * .35, oy = T[5][0] - r0 * .95, oz = -.008;
    const UA = s + 'UpperArm', LA = s + 'LowerArm', HD = s + 'Hand', FG = s + 'Fingers';
    const pt = (l, uu, z) => [k * (ox + d[0] * l + u[0] * uu), oy + d[1] * l + u[1] * uu, oz + z];
    const anelB = (l, ru, rz, w, z = 0) => HA.map(([uu, zz]) => vert(pt(l, uu * ru, z + zz * rz), w));
    const [c1, c2] = B.compr, m = C.mao, hc = c1 * .16, cp = c1 + c2, rp = B.r[4];
    const br = [
      [tr[4][t(1)], tr[4][t(2)], tr[4][t(3)], tr[5][t(3)], tr[5][t(2)], tr[5][t(1)]],
      anelB(c1 * .26, r0, r0, { [UA]: 1 }),
      anelB(c1 - hc, B.r[1], B.r[1], { [UA]: 1 }),
      anelB(c1, B.r[2], B.r[2], { [UA]: .5, [LA]: .5 }),
      anelB(c1 + hc, B.r[3], B.r[3], { [LA]: 1 }),
      anelB(cp, rp, rp * 1.05, { [LA]: .5, [HD]: .5 }),
      anelB(cp + m * .28, m * .30, m * .50, { [HD]: 1 }),
      anelB(cp + m * 1.05, m * .28, m * .58, { [HD]: .6, [FG]: .4 }),
      anelB(cp + m * 1.6, m * .24, m * .52, { [FG]: 1 }),
      anelB(cp + m * 2.05, m * .15, m * .36, { [FG]: 1 }),
    ];
    const vB = [.495, .45, .36, .32, .28, .16, .13, .085, .045, .02], rB = [k > 0 ? .445 : .665, .21];
    for (let i = 0; i < br.length - 1; i++) { reg = ['ombro', 'braco', 'cotovelo', 'cotovelo', 'antebraco'][i] || 'mao'; liga(br[i], br[i + 1], rB, vB[i], vB[i + 1], esp, i === 6 ? 5 : -1); }
    tampa(br.at(-1), .94, k > 0 ? .21 : .29, esp);
    // polegar: sai do buraco da frente da palma
    const base = [br[6][5], br[6][0], br[7][0], br[7][5]], q = (l, z, tl, tu) => [[-tl, tu], [-tl, -tu], [tl, -tu], [tl, tu]].map(([dl, du]) => vert(pt(cp + m * l + dl * m, du * m - m * .06, z * m), { [HD]: 1 }));
    const p1 = q(.92, .84, .22, .17), p2 = q(1.32, 1.0, .13, .11), rT = [.89, .1];
    liga(base, p1, rT, k > 0 ? .33 : .37, k > 0 ? .345 : .385, esp); liga(p1, p2, rT, k > 0 ? .345 : .385, k > 0 ? .36 : .40, esp); tampa(p2, .97, k > 0 ? .345 : .385, esp, .01);
    B_[s] = { pt, c1, c2, hc, r: B.r, UA, LA, br };
    J[UA] = pt(0, 0, 0); J[LA] = pt(c1, 0, 0); J[HD] = pt(cp, 0, 0); J[FG] = pt(cp + m * .95, 0, 0);
  }

  // ----- cabeça: 12 colunas (0 = frente), peça separada, encaixada no pescoço -----
  reg = 'cabeca';
  const [cw, ch, cd] = C.cab, y0 = T[7][0] - ch * .13, wc = { head: 1 };
  //          t     larg  frente costas sobe-atrás
  const PC = [[.00, .36, .76, .34, .13], [.11, .67, .89, .66, .09], [.26, .88, .95, .90, .02], [.40, .96, .97, .95, 0], [.56, 1, .96, 1.02, 0], [.73, .95, .90, 1.0, 0], [.89, .68, .62, .72, 0]];
  const N = 12, cab = PC.map(([q, w, f, b, sb], r) => Array.from({ length: N }, (_, i) => {
    const an = i / N * 2 * Math.PI, sn = Math.sin(an), cs = Math.cos(an), e = .84, sx = Math.sign(sn) * Math.abs(sn) ** e, cz = Math.sign(cs) * Math.abs(cs) ** e;
    const nariz = r === 3 && i === 0 ? .05 : 0;
    return vert([sx * w * cw, y0 + ch * (q + sb * (1 - cs) / 2 - (nariz ? .02 : 0)), cd * ((cz > 0 ? cz * f : cz * b) + nariz)], wc);
  }));
  const topo = vert([0, y0 + ch, -.04 * cd], wc), fundo = vert([0, y0 + ch * .10, cd * .1], wc);
  const vC = PC.map(p => .51 + p[0] * .48), uC = i => .505 + ((i + 6) % N) / N * .49, ehRosto = (r, i) => r >= 0 && r < 5 && (i < 2 || i > 9);
  const uvR = vi => { const [x, y] = V[vi]; return [.5 + x / cw / 1.8, (y - y0) / ch / .73]; };
  for (let r = 0; r < PC.length - 1; r++) for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, v = [cab[r][i], cab[r][j], cab[r + 1][j], cab[r + 1][i]], u0 = uC(i), u1 = u0 + .49 / N;
    if (ehRosto(r, i)) face(v, v.map(uvR), 1); else face(v, [[u0, vC[r]], [u1, vC[r]], [u1, vC[r + 1]], [u0, vC[r + 1]]]);
  }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, u0 = uC(i), u1 = u0 + .49 / N;
    face([cab[6][i], cab[6][j], topo], [[u0, vC[6]], [u1, vC[6]], [(u0 + u1) / 2, .995]]); face([cab[0][j], cab[0][i], fundo], [[u1, vC[0]], [u0, vC[0]], [(u0 + u1) / 2, .502]]); }
  // orelhas: cunha de 6 pontos
  for (const k of [1, -1]) {
    const X = cw * .93, y = y0 + ch * .47, h = ch * .095, z = -cd * .04, f = cd * .10, b = cd * .16;
    const o = [[X, y + h, z + f], [X, y - h, z + f * .7], [X, y - h * .8, z - b * .5], [X, y + h * .9, z - b], [X + cw * .17, y + h * 1.05, z - b * .75], [X + cw * .09, y - h * .75, z - b * .3]].map(([x, yy, zz]) => vert([k * x, yy, zz], wc));
    const uo = [[0, 1], [0, 0], [.5, 0], [.5, 1], [1, 1], [1, 0]].map(([a, c]) => [.89 + a * .1, (k > 0 ? .42 : .455) + c * .025]);
    for (const q of [[0, 1, 5, 4], [3, 4, 5, 2], [0, 4, 3], [1, 2, 5], [0, 3, 2, 1]]) { const v = q.map(i => o[i]), uv = q.map(i => uo[i]); if (k < 0) { v.reverse(); uv.reverse(); } face(v, uv); }
  }
  return { V, W, F, J, tr, bracos: B_, pernas: P_, cab, topo, altura: y0 + ch };
}

// ---------- animações (as mesmas para todos; só mudam a altura do quadril e a abertura dos braços) ----------
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qa = (x, y, z, g) => { const s = Math.sin(rad(g) / 2), n = Math.hypot(x, y, z); return [x / n * s, y / n * s, z / n * s, Math.cos(rad(g) / 2)]; };
const X = g => qa(1, 0, 0, g), Y = g => qa(0, 1, 0, g), Z = g => qa(0, 0, 1, g);
// menor altura de qualquer ponto do corpo numa pose: serve para o pé de apoio encostar sempre no chão
const qv = (q, v) => { const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; };
function maisBaixo(M, o) {
  const G = {}; for (const [n, pai] of OSSOS) { const q = o[n] || [0, 0, 0, 1]; if (!pai) G[n] = { q, p: M.J[n] }; else { const g = G[pai], l = qv(g.q, M.J[n].map((v, i) => v - M.J[pai][i])); G[n] = { q: qm(g.q, q), p: g.p.map((v, i) => v + l[i]) }; } }
  return Math.min(...M.V.map((v, k) => Object.entries(M.W[k]).reduce((y, [n, w]) => y + w * (G[n].p[1] + qv(G[n].q, v.map((c, i) => c - M.J[n][i]))[1]), 0)));
}
export function animacoes(C, M) {
  const a = rad(C.braco.ang), desce = ab => 90 - C.braco.ang - ab, L = C.perna.joelho * 2;          // cada quadro: [rotações, altura do salto]
  // frente: graus para a frente; cot: dobra do cotovelo; ded: dedos fechados
  const braco = (o, s, frente, ab, cot, ded) => { const k = s === 'left' ? 1 : -1;
    o[s + 'UpperArm'] = qm(X(-frente), Z(-k * desce(ab))); o[s + 'LowerArm'] = qa(-Math.sin(a), -k * Math.cos(a), 0, cot); o[s + 'Fingers'] = Z(-k * ded); };
  const perna = (o, s, frente, joelho, pe) => { o[s + 'UpperLeg'] = X(-frente); o[s + 'LowerLeg'] = X(joelho); o[s + 'Foot'] = X(pe); };
  const ab = C.abre, sin = Math.sin, cos = Math.cos;
  const defs = {
    parado: [2.4, 8, p => { const o = {}, r = sin(p); o.spine = X(1 + r * .8); o.chest = X(-r * 1.2); o.head = X(r * .8);
      braco(o, 'left', 2 + r, ab + r * 1.2, 14, 22); braco(o, 'right', 2 + r, ab + r * 1.2, 14, 22); perna(o, 'left', 0, 0, 0); perna(o, 'right', 0, 0, 0); return [o, 0]; }],
    andar: [.96, 12, p => { const o = {}, A = 27;
      for (const [s, f] of [['left', p], ['right', p + Math.PI]]) { const j = 6 + 44 * Math.max(0, cos(f + .35)) ** 1.4, fr = A * sin(f); perna(o, s, fr, j, Math.max(-14, Math.min(18, fr - j + 6 * sin(f)))); braco(o, s, -24 * sin(f), ab + 1, 18 + 10 * Math.max(0, -sin(f)), 28); }
      o.hips = Y(-5 * sin(p)); o.spine = qm(X(3), Y(5 * sin(p))); o.chest = Y(5 * sin(p)); o.head = Y(-4 * sin(p)); return [o, 0]; }],
    correr: [.52, 12, p => { const o = {};
      for (const [s, f] of [['left', p], ['right', p + Math.PI]]) { const fr = 24 + 46 * sin(f), j = 22 + 78 * Math.max(0, cos(f + .5)); perna(o, s, fr, j, 8 + 10 * -sin(f)); braco(o, s, -44 + 4 * sin(f * 2), ab * .5, 4, 30); }
      o.hips = qm(X(14), Y(-6 * sin(p))); o.spine = X(16); o.chest = qm(X(8), Y(6 * sin(p))); o.neck = X(-14); o.head = X(-16); return [o, L * .035 * (1 - cos(2 * p + .6))]; }],
  };
  return Object.entries(defs).map(([nome, [dur, n, f]]) => ({ nome, t: Array.from({ length: n + 1 }, (_, i) => dur * i / n), q: Array.from({ length: n + 1 }, (_, i) => { const [o, ar] = f(2 * Math.PI * i / n); return [o, ar - maisBaixo(M, o)]; }) }));
}

