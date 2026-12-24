// Cards no Sho em 3D: a carta de papel com verniz e folha metalizada, o booster que rasga e a caixinha de tampa. Uma unidade é um centímetro.
import * as T from 'three';
import { LARG, ALT, BW, BH, CX, POR_PACOTE, frente, verso, booster, caixinha, mascara, tela } from './cartas.js';
import { boosterEd, costasEd, caixinhaEd, EDICOES } from './edicoes.js';

export const CARTA = { w: 6.3, h: 8.8, t: .045, r: .32 }, PAC = { w: 7, h: 12.4, solda: .96, e: .6 };
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), PI = Math.PI;
const rd = (x, s = 0) => { const q = Math.sin(x * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); }, onda = (x, s) => { const i = Math.floor(x), f = suave(x - i); return mix(rd(i, s), rd(i + 1, s), f) * 2 - 1; };

// ---------- luz de estúdio: caixas claras num quarto escuro, que é o que faz o metal parecer metal ----------
// as caixas são postas em volta de quem olha (inc é a inclinação da câmera), para nenhuma refletir de frente na carta e lavar a cor
export function estudio(R, inc = 0) {
  const S = new T.Scene(), giro = new T.Group(); giro.rotation.x = -inc; S.add(giro); const q = (cor, f, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); giro.add(m); };
  S.background = new T.Color('#8a7a68').multiplyScalar(.62); q('#fff4e2', 7, 10, 6, -11, 8, 5); q('#ffe2b8', 4.6, 3, 14, -13, 3, 2); q('#cfe0ff', 3.4, 3, 13, 13, 5, 3); q('#ffffff', 5, 16, .9, 2, 7, 13); q('#ffd9a0', 1.6, 20, 20, 0, -12, 0); q('#fff0dc', 1.5, 9, 3, 6, 9, -8); q('#fff3e4', .8, 26, 12, 0, 4, 17);
  const P = new T.PMREMGenerator(R), t = P.fromScene(S, .025).texture; P.dispose(); S.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); return t;
}
export const texCor = (c, an = 8) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = an; return t; };
export const texMasc = (C, o) => { const m = mascara(C, o), t = new T.DataTexture(m.d, m.w, m.h, T.RGBAFormat); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };

// ---------- o material: papel, verniz, metal e a folha de ouro picada que muda de cor conforme a carta vira ----------
const HOLO = `
uniform float uHolo, uKiri, uArco;
float hh1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 arco(float t){ return .5 + .5 * cos(6.28318 * (t + vec3(0., .33, .67))); }
mat2 gira(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
vec3 folha(vec2 p, float s, float sem, float quanto, vec2 inc){
  vec2 q = gira(sem * 1.7) * p / s, id = floor(q), f = fract(q) - .5; float a = hh1(id + sem), b = hh1(id + sem + 7.3), c = hh1(id + sem + 13.9), d = hh1(id + sem + 21.1);
  f = gira(a * 6.28) * (f - (vec2(b, c) - .5) * .34); float m = max(abs(f.x) * (1. + b * .8), abs(f.y)), t = .1 + .24 * c, e = fwidth(m) + .004, sq = (1. - smoothstep(t - e, t + e, m)) * step(1. - quanto, d);
  vec2 dir = vec2(cos(a * 6.28), sin(a * 6.28)); float v = dot(inc, dir), br = pow(.5 + .5 * cos(v * 7. + b * 6.28), 5.);
  return sq * mix(vec3(1., .78, .36), arco(c + v * 1.1), .62) * (.13 + 1.75 * br);
}`;
const HOLO2 = `
#ifdef USE_ROUGHNESSMAP
{ float hM = texture2D(roughnessMap, vRoughnessMapUv).a * uHolo; if (hM > .004) { vec2 p = vRoughnessMapUv * vec2(63., 88.), inc = normal.xy * 2.1 - normalize(vViewPosition).xy * 1.5;
  float fx = dot(p, vec2(.0105, .0155)) + inc.x * .85 + inc.y * .65; vec3 L = arco(fx) * smoothstep(.35, 1., sin(fx * 9.) * .5 + .5) * .16;
  if (uArco > .5) { float r = sin(dot(p, vec2(1., -1.)) * 5.2) * .5 + .5, w = fwidth(dot(p, vec2(1., -1.)) * 5.2); L = arco(fx * 1.7) * (.12 + .5 * pow(.5 + .5 * sin(fx * 7.5), 3.)) * mix(1., .72 + .56 * r, clamp(1.4 - w, 0., 1.)); }
  if (uKiri > .5) { L += folha(p, 8.5, 1., .46, inc) + folha(p + 3., 4.2, 5., .4, inc) * .9 + folha(p, 1.7, 9., .26, inc) * .8; }
  totalEmissiveRadiance += L * hM; } }
#endif`;
export function material(cor, masc, env, o = {}) {
  const m = new T.MeshPhysicalMaterial({ map: cor, roughnessMap: masc, metalnessMap: masc, bumpMap: masc, bumpScale: o.rel == null ? 1.1 : o.rel, roughness: 1, metalness: 1, clearcoat: o.verniz == null ? .3 : o.verniz, clearcoatRoughness: o.cr == null ? .34 : o.cr, envMap: env, envMapIntensity: o.env || 1, side: o.lado || T.FrontSide });
  const U = m.userData.U = { uHolo: { value: o.holo || 0 }, uKiri: { value: o.kiri || 0 }, uArco: { value: 0 }, uD: o.dobra || { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'uniform float uD;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal.y -= 2. * uD * position.y * objectNormal.z;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += uD * position.y * position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HOLO).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + HOLO2); }; m.customProgramCacheKey = () => 'cards'; return m;
}

// ---------- a carta ----------
// uma grade que acompanha os cantos redondos, para a carta poder envergar
export function geoCarta(w = CARTA.w, h = CARTA.h, t = CARTA.t, r = CARTA.r, nx = 12, ny = 18) {
  const Y = []; for (let k = 0; k <= 6; k++) { const a = k / 6 * PI / 2; Y.push([h / 2 - r + r * Math.cos(a), w / 2 - r + r * Math.sin(a)]); } for (let k = 1; k < ny; k++) Y.push([mix(h / 2 - r, -h / 2 + r, k / ny), w / 2]); for (let k = 6; k >= 0; k--) { const a = k / 6 * PI / 2; Y.push([-h / 2 + r - r * Math.cos(a), w / 2 - r + r * Math.sin(a)]); }
  const G = [], face = s => { const p = [], n = [], u = [], ix = []; for (const [y, l] of Y) for (let i = 0; i <= nx; i++) { const x = mix(-l, l, i / nx); p.push(x, y, s * t / 2); n.push(0, 0, s); u.push(s > 0 ? x / w + .5 : .5 - x / w, y / h + .5); } for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; s > 0 ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; };
  G.push(face(1), face(-1)); const A = []; for (let i = 0; i <= nx; i++) A.push([mix(-Y[0][1], Y[0][1], i / nx), Y[0][0]]); for (let j = 1; j < Y.length; j++) A.push([Y[j][1], Y[j][0]]); const u = Y.length - 1; for (let i = nx - 1; i >= 0; i--) A.push([mix(-Y[u][1], Y[u][1], i / nx), Y[u][0]]); for (let j = u - 1; j > 0; j--) A.push([-Y[j][1], Y[j][0]]);
  const p = [], n = [], uv = [], ix = [], N = A.length; for (let i = 0; i <= N; i++) { const a = A[i % N], b = A[(i + 1) % N], c = A[(i + N - 1) % N], dx = b[0] - c[0], dy = b[1] - c[1], L = Math.hypot(dx, dy) || 1; for (const s of [1, -1]) { p.push(a[0], a[1], s * t / 2); n.push(-dy / L, dx / L, s * .75); uv.push(i / N * 8, s * .5 + .5); } } for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); G.push(g); return G;
}

// ---------- o ateliê: guarda o que as peças dividem ----------
export function criaPecas(R, o = {}) {
  const env = estudio(R, o.inc), an = Math.min(8, R.capabilities.getMaxAnisotropy()), G = geoCarta(), lixo = new Set(), L = x => { lixo.add(x); return x; }; G.forEach(L);
  const beira = f => { const c = tela(4, 32), g = c.getContext('2d'); f(g); const t = L(texCor(c, 1)); t.wrapS = T.RepeatWrapping; return t; }, papelT = beira(g => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 4, 32); g.fillStyle = '#6d6a72'; g.fillRect(0, 14, 4, 4); });
  const bordaM = ouro => { const D = { value: 0 }, m = new T.MeshStandardMaterial(ouro ? { color: '#e3b354', metalness: 1, roughness: .24, envMap: env } : { map: papelT, roughness: .85, metalness: 0, envMap: env, envMapIntensity: .8 }); return [m, D]; };
  // as pinturas de uma edição são feitas uma vez só e servem para todos os pacotes iguais
  const ZE = o.leve ? .9 : 1.3, guarda = new Map(), daEdicao = (ch, faz, m) => { let t = guarda.get(ch); if (!t) { const C = faz(); guarda.set(ch, t = [L(texCor(C.cor.canvas, an)), L(texMasc(C, m))]); } return t; };
  const V = verso(), vC = L(texCor(V.cor.canvas, an)), vM = L(texMasc(V, { asp: .5, lis: .22 }));

  function carta(d) {      // uma carta de verdade: frente, verso e a beirada do papel
    const D = { value: 0 }, g = new T.Group(), P = { g, D, d: null, tx: [] }, [mb] = bordaM(false); mb.onBeforeCompile = s => { s.uniforms.uD = D; s.vertexShader = 'uniform float uD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += uD * position.y * position.y;'); }; mb.customProgramCacheKey = () => 'beira';
    const mv = material(vC, vM, env, { dobra: D, verniz: .3 }); let mf = material(vC, vM, env, { dobra: D }); const f = new T.Mesh(G[0], mf), v = new T.Mesh(G[1], mv), b = new T.Mesh(G[2], mb); for (const m of [f, v, b]) { m.castShadow = m === f; m.receiveShadow = false; } g.add(f, v, b); P.f = f;
    // veste um lado da carta com a pintura de uma face
    const veste = (m, q) => { const C = frente(q, q.z || 1), r = C.rar, ac = C.ac, a = texCor(C.cor.canvas, an), k = texMasc(C, { asp: ac === 'comum' ? .58 - r.m * .025 : .42, lis: ac === 'dourada' ? .27 : .2 }); m.map = a; m.roughnessMap = m.metalnessMap = m.bumpMap = k; const liso = ac !== 'comum'; m.clearcoat = liso ? .6 : .1 + r.m * .06; m.clearcoatRoughness = liso ? .18 : .52 - r.m * .04; m.bumpScale = ac === 'dourada' ? 2.4 : ac === 'arco' ? 1.7 : 1.1; const U = m.userData.U; U.uHolo.value = ac === 'holo' ? 1 : ac === 'arco' ? .8 : 0; U.uKiri.value = ac === 'holo' ? 1 : 0; U.uArco.value = ac === 'arco' ? 1 : 0; return { C, tx: [a, k] }; };
    P.tv = []; P.mats = [mf, mv];
    // q.outra é a segunda frente (a carta que sobe de nível); sem ela, atrás fica o verso do jogo. soFrente repinta só o primeiro lado
    P.pinta = (q, soFrente) => { P.d = q; const { C, tx } = veste(mf, q), r = C.rar, ac = C.ac; P.tx.forEach(t => t.dispose()); P.tx = tx;
      if (!soFrente) { P.tv.forEach(t => t.dispose()); if (q.outra) P.tv = veste(mv, q.outra).tx; else if (P.dupla) { P.tv = []; mv.map = vC; mv.roughnessMap = mv.metalnessMap = mv.bumpMap = vM; mv.clearcoat = .3; mv.clearcoatRoughness = .34; mv.bumpScale = 1.1; mv.userData.U.uHolo.value = 0; } P.dupla = !!q.outra; }
      // a beirada acompanha: ouro na Lendária e na dourada, laca vermelha na Destinada
      const be = r.fio ? '#a81f1a' : r.cheia || ac === 'dourada' ? '#e3b354' : null; mb.map = be ? null : papelT; mb.color.set(be || '#ffffff'); mb.metalness = r.fio ? .55 : be ? 1 : 0; mb.roughness = be ? .26 : .85; mb.needsUpdate = true; return P; };
    // o clarão do Destiny Rebirth: a carta inteira acende
    P.brilho = v => { for (const m of [mf, mv, mb]) { m.emissive.set('#ffd98a'); m.emissiveIntensity = v; } };
    P.fim = () => { P.tx.forEach(t => t.dispose()); P.tv.forEach(t => t.dispose()); mf.dispose(); mv.dispose(); mb.dispose(); }; return d ? P.pinta(d) : P;
  }

  // ---------- o booster ----------
  function pacote(d, simples) {
    const NX = simples ? 48 : o.leve ? 60 : 96, NYc = simples ? 36 : o.leve ? 44 : 66, NYt = simples ? 5 : 9;
    const g = new T.Group(), P = { g, rasgo: 0, abre: 0, tx: [] }, { w, h, solda, e } = PAC, corte = h / 2 - 1.32, serra = u => onda(u * 9 + 40, 3) * .07 + onda(u * 31, 5) * .035;
    // o volume do pacote cheio de ar: chato nas pontas soldadas, gordo no meio, com os vincos que saem das soldas
    const vol = (u, y) => { const dy = Math.min(h / 2 - solda - y, y + h / 2 - solda); if (dy <= 0) return .012; const ky = Math.pow(cl(dy / 2.5), .62), kx = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.4)), .66), lado = y > 0 ? 1 : 7, vin = (onda(u * 7 + 20, lado) * .6 + onda(u * 15 + 9, lado + 2) * .4) * Math.exp(-dy / 1.5) * (1 - Math.exp(-dy * 5)) * .26, mur = onda(y * 1.7 + u * 2.4, 11) * Math.abs(u) ** 2.4 * (1 - Math.abs(u) ** 9) * .1 + onda(y * .8 - u * 1.9, 13) * .035; return Math.max(.012, e * ky * kx + (vin + mur) * kx * .9); };
    const encolhe = y => { const dy = Math.min(h / 2 - solda - y, y + h / 2 - solda); return 1 - .05 * suave(cl(dy / 2)); };
    const malha = (tira, s) => { const ny = tira ? NYt : NYc, B = [], uv = [], ix = [], n = (NX + 1) * (ny + 1); for (let j = 0; j <= ny; j++) for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, k = j / ny; let y = tira ? mix(corte + serra(u), h / 2, k) : mix(-h / 2, corte + serra(u), k); if (tira ? j === ny : j === 0) y += (tira ? -1 : 1) * (i % 2 ? .075 : 0); B.push(u, y, vol(u, y) * s, encolhe(y)); uv.push(s > 0 ? u / 2 + .5 : .5 - u / 2, y / h + .5); } for (let j = 0; j < ny; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, q = c + 1; s > 0 ? ix.push(a, b, c, b, q, c) : ix.push(a, c, b, b, c, q); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); return { G, B, n, s, tira }; };
    const Q = [malha(0, 1), malha(0, -1), malha(1, 1), malha(1, -1)]; const mm = [0, 1].map(() => material(vC, vM, env, { verniz: .25, cr: .3, rel: 1.2, env: 1.1 })), dentro = new T.MeshStandardMaterial({ color: '#c9ced4', metalness: .9, roughness: .38, envMap: env, side: T.BackSide }), corpo = new T.Group(), tira = new T.Group(); Q.forEach((q, i) => { const f = new T.Mesh(q.G, mm[i % 2]), b = new T.Mesh(q.G, dentro); f.castShadow = true; f.frustumCulled = b.frustumCulled = false; (q.tira ? tira : corpo).add(f, b); }); g.add(corpo, tira); P.corpo = corpo; P.tira = tira;
    // rasgo vai de 0 a 1, da esquerda para a direita; abre é o quanto a boca se afasta
    P.forma = (ras = P.rasgo, abre = P.abre) => { P.rasgo = ras; P.abre = abre; const fr = -1.02 + ras * 2.1; for (const q of Q) { const a = q.G.attributes.position.array, B = q.B; for (let i = 0; i < q.n; i++) { const u = B[i * 4], y = B[i * 4 + 1], z = B[i * 4 + 2], x = u * w / 2 * B[i * 4 + 3], d = Math.max(0, (fr - u) * w / 2); let X = x, Yy = y, Z = z; if (q.tira) { if (d > 0) { const Rr = 1.55, t = Math.min(d / Rr, 3.6), xf = fr * w / 2; X = xf - Rr * Math.sin(t) - Math.max(0, d - Rr * 3.6) * .4; Z = z + Rr * (1 - Math.cos(t)); Yy = y + d * .2; } } else { const f = suave(cl(d / 1.6)) * Math.exp(-(corte + .1 - y) / 1.7), ar = f * (1 - Math.abs(u) ** 2.6); Z = z + q.s * ar * (.16 + abre * .62); X = x * (1 - f * abre * .07); } a[i * 3] = X; a[i * 3 + 1] = Yy; a[i * 3 + 2] = Z; } q.G.attributes.position.needsUpdate = true; q.G.computeVertexNormals(); } };
    P.pinta = q => { P.d = q; const mk = { asp: .4, lis: .2 }; let t, meu = []; if (q.ed) t = [...daEdicao(q.ed + q.i, () => boosterEd(q, ZE), mk), ...daEdicao(q.ed + 'c', () => costasEd(q.ims, ZE, EDICOES[q.ed]), mk)]; else { const F = booster(q), C = booster(q, true); t = meu = [texCor(F.cor.canvas, an), texMasc(F, mk), texCor(C.cor.canvas, an), texMasc(C, mk)]; } P.tx.forEach(x => x.dispose()); P.tx = meu; mm.forEach((m, i) => { m.map = t[i * 2]; m.roughnessMap = m.metalnessMap = m.bumpMap = t[i * 2 + 1]; m.userData.U.uHolo.value = i ? 0 : .8; m.needsUpdate = true; }); return P; };
    P.fim = () => { P.tx.forEach(t => t.dispose()); Q.forEach(q => q.G.dispose()); mm.forEach(m => m.dispose()); dentro.dispose(); }; P.forma(0, 0); return d ? P.pinta(d) : P;
  }

  // ---------- a caixinha de tampa ----------
  function caixa(d) {
    const g = new T.Group(), P = { g, abre: 0, sobe: 0, tx: [] }, { l, a, p, k } = CX, e = .07, cf = a - 3.0, cs = a - 1.9, W = Math.round((p * 2 + l * 2) * k), H = Math.round((a + p * 2) * k), mt = material(vC, vM, env, { verniz: .35, cr: .3, rel: 1.4 }), papelao = new T.MeshStandardMaterial({ color: '#d8c7a2', roughness: .9, envMap: env, envMapIntensity: .8 }), miolo = new T.MeshStandardMaterial({ color: '#f0e4c8', roughness: .92, envMap: env, envMapIntensity: .7 }), geos = [];
    const R = { esq: [0, p, p, a], frente: [p, p, l, a], dir: [p + l, p, p, a], costas: [p * 2 + l, p, l, a], topo: [p, 0, l, p], base: [p, p + a, l, p] };
    // cada parede é uma chapa de papelão: arte do lado de fora e nas dobras, papelão cru por dentro e no corte
    const chapa = (parte, desenha, dx = 0, dy = 0, tudo = 0) => { const s = new T.Shape(); desenha(s); const G = new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 20 }), pos = G.attributes.position, uv = G.attributes.uv, nr = G.attributes.normal, [px, py, , ph] = R[parte]; for (let i = 0; i < pos.count; i++) uv.setXY(i, (px + pos.getX(i) + dx) * k / W, 1 - (py + ph - pos.getY(i) - dy) * k / H); const n0 = G.groups[0].count, A = [], Z = []; for (let i = 0; i < pos.count; i += 3) { const fora = i < n0 ? i >= n0 / 2 : tudo || Math.abs(nr.getX(i)) > .8; (fora ? A : Z).push(i, i + 1, i + 2); } G.setIndex([...A, ...Z]); G.clearGroups(); G.addGroup(0, A.length, 0); G.addGroup(A.length, Z.length, 1); geos.push(G); const m = new T.Mesh(G, [mt, papelao]); m.castShadow = true; m.receiveShadow = true; return m; };
    const poe = (m, x, y, z, ry = 0, rx = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0); return m; }, ret = (w, y0, y1, x0 = 0) => s => { s.moveTo(x0, y0); s.lineTo(w, y0); s.lineTo(w, y1); s.lineTo(x0, y1); s.closePath(); }, quad = (a0, a1, b0, b1) => s => { s.moveTo(e, a0); s.lineTo(p - e, b0); s.lineTo(p - e, b1); s.lineTo(e, a1); s.closePath(); }, B = -a / 2, ts = a - e, f = .012, em = t => mix(cs, cf, t / p);
    const lados = (y0, y1, z0, z1, alvo, base) => alvo.add(poe(chapa('frente', ret(l, y0, y1)), -l / 2, base, p / 2 - e), poe(chapa('costas', ret(l, z0, z1)), l / 2, base, -p / 2 + e, PI));
    const corpo = new T.Group(); lados(e, cf, e, cs, corpo, B); corpo.add(poe(chapa('esq', quad(e, em(e), e, em(p - e))), -l / 2 + e, B, -p / 2, -PI / 2), poe(chapa('dir', quad(e, em(p - e), e, em(e))), l / 2 - e, B, p / 2, PI / 2), poe(chapa('base', ret(l, 0, p), 0, 0, 1), -l / 2, B + e, -p / 2, 0, PI / 2));
    // a cinta de dentro, que segura a tampa fechada
    const cinta = (w, h, x, y, z, ry, meia) => { const s = new T.Shape(); if (meia) { s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(w / 2 + 1.5, h); s.absarc(w / 2, h, 1.5, 0, -PI, true); s.lineTo(0, h); s.closePath(); } else ret(w, 0, h)(s); const G = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 20 }); geos.push(G); const m = poe(new T.Mesh(G, miolo), x, y, z, ry); m.receiveShadow = true; corpo.add(m); }, il = l - .2, ip = p - .2, ih = 3.4, iy = a / 2 - 4.0; cinta(il, ih, -il / 2, iy, ip / 2 - .05, 0, 1); cinta(ip, ih, -il / 2 + .05, iy, -ip / 2, -PI / 2); cinta(ip, ih, il / 2 - .05, iy, ip / 2, PI / 2);
    const tampa = new T.Group(); tampa.position.set(0, B + cs, -p / 2 + e / 2); const T0 = new T.Group(); T0.position.set(0, -(B + cs), p / 2 - e / 2); tampa.add(T0); lados(cf + f, ts, cs + f, ts, T0, B); T0.add(poe(chapa('esq', quad(em(e) + f, ts, em(p - e) + f, ts)), -l / 2 + e, B, -p / 2, -PI / 2), poe(chapa('dir', quad(em(p - e) + f, ts, em(e) + f, ts)), l / 2 - e, B, p / 2, PI / 2)); const tp = chapa('topo', ret(l, 0, p), 0, 0, 1); tp.rotation.set(-PI / 2, 0, 0); tp.position.set(-l / 2, B + a - e, p / 2); T0.add(tp); g.add(corpo, tampa);
    // o deck: um bloco só, com as beiradas desenhadas
    const esp = 2.1, GD = geoCarta(CARTA.w, CARTA.h, esp); GD.forEach(q => geos.push(q)); const lin = beira(q => { q.fillStyle = '#e9dfca'; q.fillRect(0, 0, 4, 32); }), cl2 = tela(8, 256), c2 = cl2.getContext('2d'); c2.fillStyle = '#ece3cf'; c2.fillRect(0, 0, 8, 256); for (let i = 0; i < 60; i++) { c2.fillStyle = `rgba(70,58,60,${.25 + rd(i, 2) * .4})`; c2.fillRect(0, i * 256 / 60 + 2.4, 8, 1.5); } const tl = L(texCor(cl2, 8)); tl.wrapS = T.RepeatWrapping; const md = material(vC, vM, env, {}), mb = new T.MeshStandardMaterial({ map: tl, roughness: .8, envMap: env, envMapIntensity: .8 }), deck = new T.Group(); GD.forEach((q, i) => { const m = new T.Mesh(q, i === 2 ? mb : md); m.castShadow = i !== 2; m.receiveShadow = true; deck.add(m); }); const dy = B + e + CARTA.h / 2 + .02; deck.position.y = dy; g.add(deck); P.deck = deck;
    P.forma = (ab = P.abre, so = P.sobe) => { P.abre = ab; P.sobe = so; tampa.rotation.x = -ab * 2.15; deck.position.y = dy + so * 3.4; };
    P.pinta = q => { P.d = q; const C = q.ed ? caixinhaEd(q, o.leve ? .85 : 1.15) : caixinha(q), t = [texCor(C.cor.canvas, an), texMasc(C, { asp: .5, lis: .22 })]; P.tx.forEach(x => x.dispose()); P.tx = t; mt.map = t[0]; mt.roughnessMap = mt.metalnessMap = mt.bumpMap = t[1]; mt.userData.U.uHolo.value = .7; mt.needsUpdate = true; return P; };
    P.fim = () => { P.tx.forEach(t => t.dispose()); geos.forEach(q => q.dispose()); for (const m of [mt, papelao, miolo, md, mb]) m.dispose(); }; P.forma(0, 0); return d ? P.pinta(d) : P;
  }
  return { env, carta, pacote, caixa, L, fim() { lixo.forEach(x => x.dispose()); env.dispose(); } };
}
