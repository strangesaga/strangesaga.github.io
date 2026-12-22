// Palco 3D da Mesa: desenha em WebGL o que a Mesa desenhava em 2D (chão, água, casas, gente, bichos e jutsus) e deixa a câmera girar.
// A câmera é ortográfica, inclinada 30° e alinhada ao pixel: vista do lado padrão, a cena fica igual ao mapa original.
// Unidades: 1 = um pixel da tela. Uma casa tem LADO de aresta e cada nível de altura, NIVEL.
import * as T from 'three';
import { ANIM, LARG, ALT, quadroEm } from './pixel.js';
import { Pincel, MATERIA, PERMITE, PASSO, PREPARO, DESCANSO, LUGAR, K, efeito, cena as cenaJutsu, fumo, h as acaso, sai as solta_, onda, relampago } from './vfx.js';
import './kuchiyose.js';
import { Modelo } from './modelo.js';
import { Portao, W as LARG_PORTAO } from './rashoumon.js';
import * as BICHO from './animais.js';
import { boneco, temBoneco } from './elenco.js';
import { arvore as desenhaArvore, temArvore, variasDe } from './arvores.js';
import { casa as desenhaCasa, temCasa, partes, variasDe as variasCasa } from './casas.js';
import { MALHAS, TEXTURA, POR_UNIDADE, UV as UV_ESTATUA } from './estatuas.js';
import { criaCachoeiras, QUEDA_MIN } from './cachoeira.js';
import { FAMILIA, AGUA as F_AGUA, ehGrama, ehAreia, preparaMapa, texturaRuido, GLSL as CHAO_VIVO } from './chao.js';
import { casasFirmes, deforma, dobras, materiaDe, beiradaDe, GLSL_ENCOSTA } from './encosta.js';

const R3 = Math.sqrt(3), LADO = 16 * Math.SQRT2, NIVEL = 16 / R3, FUNDO = 4096;
const kFrente = 32 / R3, kSobe = 1 / R3, TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, u) => a + (b - a) * u;
const PROFUNDO = 'uniform float dc; float prof(float d){ return .5 + .5 * (dc - d) / 4096.; }';

export function criaPalco(D) {      // D: o que a Mesa empresta (mapa, sprites, projeção)
  const cv = document.createElement('canvas'); cv.id = 'cv3'; D.cv.before(cv);
  const R = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance' }); R.autoClear = false; R.setPixelRatio(1);
  const S = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, FUNDO * 2); cam.matrixAutoUpdate = false; S.matrixWorldAutoUpdate = true;
  const dcU = { value: 0 }, claroU = { value: 1 };
  let W = 1, H = 1, RT = null, vl = 0, vt = 0, k = 0, ang = 0, G = [0, 0], dir = null, frame = 0;
  const pix = t => { t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.colorSpace = T.NoColorSpace; t.premultiplyAlpha = false; return t; };

  // ---------- chão: uma textura em camadas de 32×32, tirada dos losangos da Mesa ----------
  let camadas = []; const nova = f => { const a = new Uint8Array(32 * 32 * 4); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const c = f(x, y); if (c) a.set(c, (y * 32 + x) * 4); } camadas.push(a); return camadas.length - 1; };
  const lidas = new Map(), le = (e, q = 0) => { const kk = e[0] + ':' + e[1] + ':' + e[2] + ':' + q; let r = lidas.get(kk); if (r) return r; const fw = (e[3] / e[7]) | 0, c = document.createElement('canvas'); c.width = fw; c.height = e[4]; const g = c.getContext('2d'); g.drawImage(D.pages[e[0]], e[1] + (q % e[7]) * fw, e[2], fw, e[4], 0, 0, fw, e[4]); r = { d: g.getImageData(0, 0, fw, e[4]).data, w: fw, h: e[4], ox: e[5], oy: e[6] }; lidas.set(kk, r); return r; };
  const cor = (im, x, y) => { x += im.ox - 16; y += im.oy; if (x < 0 || y < 0 || x >= im.w || y >= im.h) return null; const i = (y * im.w + x) * 4; return im.d[i + 3] > 60 ? [im.d[i], im.d[i + 1], im.d[i + 2], 255] : null; };
  const topo = (e, q, vaza) => { const im = le(e, q); return nova((a, b) => { let px = Math.floor(16 + (a - b) / 2), py = Math.min(15, Math.floor((a + b + 1) / 4)); const j = py < 8 ? py : 15 - py; if (!vaza) px = cl(px, 15 - 2 * j, 16 + 2 * j); return cor(im, px, py) || (vaza ? null : cor(im, 16, py)); }); };
  const parede = (es, q, dir_) => { const ims = es.map(e => le(e, q % e[7])); return nova((a, b) => { a %= 16; b %= 16; const im = ims[(b >> 3) % ims.length], x = dir_ ? 16 + a : a, n = dir_ ? 15 - a : a; return cor(im, x, 8 + ((n + 1) >> 1) + (b & 7)) || cor(im, x, 9 + ((n + 1) >> 1) + (b & 7)) || [60, 50, 45, 255]; }); };
  const TOPO = new Map(), topoDe = e => { let r = TOPO.get(e); if (!r) { const n = e[7] > 1 ? Math.min(8, e[7]) : 1; r = { i: camadas.length, n }; for (let q = 0; q < n; q++) topo(e, q); TOPO.set(e, r); } return r; };
  let FACES = {}, AGUA = [], ESPUMA = 0, FRANJA = 0, tChao = null;
  function camadasDoChao() { camadas = []; TOPO.clear(); lidas.clear(); FACES = {};
    for (const v of D.TE) if (v) for (const e of v) if (e) topoDe(e);
    for (const f of new Set(D.FK)) { const d = D.FACE[f + 'dir'], q = D.FACE[f + 'esq']; if (!d || !d[0]) continue; const n = f === 'agua' ? 4 : 1; FACES[f] = { i: camadas.length, n }; for (let i = 0; i < n; i++) { parede(d, i, true); parede(q, i, false); } }
    AGUA = D.WATER.map(L => { const i = camadas.length; for (const e of L) for (let q = 0; q < 8; q++) topo(e, q); return i; });
    ESPUMA = camadas.length; for (const n of ['nw', 'ne', 'se', 'sw']) for (let q = 0; q < 4; q++) topo(D.FOAM[n], q, true); FRANJA = camadas.length; for (const n of ['nw', 'ne', 'se', 'sw']) topo(D.FRINGE[n], 0, true);
    const dados = new Uint8Array(4096 * camadas.length); camadas.forEach((a, i) => dados.set(a, i * 4096)); if (tChao) tChao.dispose(); tChao = new T.DataArrayTexture(dados, 32, 32, camadas.length); tChao.needsUpdate = true; lidas.clear(); return tChao; }
  camadasDoChao();
  // tipo: 0 topo, 1 parede, 2 franja, 3 água, 4 espuma, 5 topo com veio (tábuas, tatame: gira com o mapa), 6 chão vivo, 9 encosta, 8 chão vivo que avança sobre um ladrilho
  const vazia = pix(new T.DataTexture(new Uint8Array(4), 1, 1)); vazia.needsUpdate = true; const vivoU = { ruido: { value: texturaRuido(T) }, mapa: { value: vazia }, campo: { value: vazia }, canto: { value: new T.Vector2() }, telaC: { value: new T.Vector2() }, rr: { value: new T.Vector2() }, tt: { value: new T.Vector2() }, desl: { value: new T.Vector2() }, hora: { value: 0 }, chuva: { value: 0 }, brilho: { value: 0 }, leve: { value: 0 }, lado: { value: LADO } };
  const mChao = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, uniforms: { tx: { value: tChao }, giro: { value: 0 }, qa: { value: 0 }, qe: { value: 0 }, luz: claroU, ...vivoU },
    vertexShader: `in vec4 info; uniform float giro, qa, qe, lado; uniform vec2 desl; out vec2 v; out vec2 pm; out vec2 fr; out vec3 w3; flat out vec4 dado; flat out float cam; flat out float tipo;
      void main(){ tipo = info.x; dado = info; pm = ((modelMatrix * vec4(position, 1.)).xz + desl) / lado; fr = uv; w3 = (modelMatrix * vec4(position, 1.)).xyz; float lado = mod(info.y + giro, 4.); vec2 u = uv; cam = info.z;
        if (tipo == 1.) { u = vec2(uv.x * .5, uv.y * .25); cam += (lado == 3. ? 1. : 0.) + (tipo == 1. && info.w > 1. ? qe * 2. : 0.); }
        else if (tipo != 5.) { if (giro == 1.) u = vec2(1. - uv.y, uv.x); else if (giro == 2.) u = 1. - uv; else if (giro == 3.) u = vec2(uv.y, 1. - uv.x); }
        if (tipo == 0. || tipo == 5.) cam += info.w > 1. ? qa : 0.;
        if (tipo == 2.) cam += lado; if (tipo == 4.) cam += lado * 4. + qe;
        if (tipo == 3.) { float a = mod(info.y, 2.), b = floor(info.y / 2.); vec2 p = giro == 1. ? vec2(1. - b, a) : giro == 2. ? vec2(1. - a, 1. - b) : giro == 3. ? vec2(b, 1. - a) : vec2(a, b); cam += (p.x + 2. * p.y) * 8. + qa; }
        v = u; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `precision highp float; precision highp sampler2DArray; uniform sampler2DArray tx; uniform float luz; in vec2 v; in vec2 pm; in vec2 fr; in vec3 w3; flat in vec4 dado; flat in float cam; flat in float tipo; out vec4 o;${CHAO_VIVO.replace('/*ENCOSTA*/', GLSL_ENCOSTA)}
      void main(){ vec2 M = vec2(canto.x + floor(gl_FragCoord.x), canto.y + telaC.y - 1. - floor(gl_FragCoord.y));
        if (tipo == 6. || tipo == 8.) { float h = mod(dado.w, 256.), m = floor(dado.w / 256.), b = 9.; vec2 q = fr; if (m > 0.) for (int i = 0; i < 8; i++) { if (mod(floor(m / exp2(float(i))), 2.) < .5) continue; int j = i < 4 ? i : i + 1; vec2 c = vec2(float(j % 3) - 1., float(j / 3) - 1.); b = min(b, length(max(max(c - q, q - c - 1.), 0.))); }
          vec4 r = chaoVivo(pm, M, ivec2(dado.yz), h, b, tipo == 8.); if (r.a < .5) discard; o = vec4(r.rgb * luz, 1.); return; }
        if (tipo == 9.) { vec3 n = normalize(cross(dFdx(w3), dFdy(w3))); if (dot(n, vec3(tt.x, 1., tt.y)) < 0.) n = -n; float L = clamp((dot(n, normalize(vec3(-rr.x * .62 + tt.x * .4, .62, -rr.y * .62 + tt.y * .4))) - .36) * .42, -.2, .24), fu = floor(fr.x * 8.), Y = floor(w3.y / ${NIVEL.toFixed(6)} * 8.); vec4 r = dado.z > .5 ? beirada(M, fu, dado.z, L < 0.) : vec4(0.);
          vec3 c = r.a > .9 ? r.rgb : paredao(M, Y, fu, floor(fr.y * 8.), int(dado.y + .5), int(dado.z + .5), dado.w > .5, L); if (dado.z > 3.5 && fr.x + fr.y < 1.6 && r.a < .9) c = L > -.04 ? vec3(.72, .80, .914) : vec3(.608, .698, .855); else if (r.a > .1 && r.a < .9) c *= vec3(.66, .64, .72); o = vec4(c * luz, 1.); return; }
        vec2 u = tipo == 1. ? fract(v * 2.) * .5 : clamp(v, .001, .999); vec4 c = texture(tx, vec3(u, cam)); if (c.a < .5) discard; o = vec4(c.rgb * luz, 1.); }` });
  const GK = 16, VEIO = new Set([7, 17, 20, 21, 24]); let blocos = new Map(), blocoCena = null, altura = 0, firmes = null;
  function monta(cx, cy) {
    const { N, HM, TM } = D, p = [], uv = [], inf = [], ix = [], arv = [], capim = []; let hmin = 1e9, hmax = 0;
    const quad = (P, U, I) => { const b = p.length / 3; for (let i = 0; i < 4; i++) { p.push(P[i][0] * LADO, P[i][1] * NIVEL, P[i][2] * LADO); uv.push(U[i][0], U[i][1]); inf.push(...I); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const UT = [[0, 0], [1, 0], [1, 1], [0, 1]], dob = deforma(D, firmes, cx * GK, cy * GK, GK);
    for (let a = 0; a < GK; a++) for (let b = 0; b < GK; b++) { const x = cx * GK + a, y = cy * GK + b; if (x >= N || y >= N) continue; const i = x * N + y, t = TM[i], h = HM[i], agua = t === 15 || t === 16; if (h > hmax) hmax = h; if (h < hmin) hmin = h; if (t >= 98 || t === 25) continue;
      const T4 = d => [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(([u, v]) => { const q = dob(u, v, h); return [u + q[0], h + d, v + q[1]]; }), viz = [[x - 1, y], [x, y - 1], [x + 1, y], [x, y + 1]].map(([u, v]) => u < 0 || v < 0 || u >= N || v >= N ? null : u * N + v);
      const fm = FAMILIA[t], F0 = FACES[D.FK[t]] || FACES.terra, L = [[[a, b], [a, b + 1]], [[a + 1, b], [a, b]], [[a + 1, b + 1], [a + 1, b]], [[a, b + 1], [a + 1, b + 1]]];
      for (let s = 0; s < 4; s++) { const j = viz[s], hv = j === null ? 0 : HM[j]; if (hv >= h) continue; const [e, d] = L[s], o = ((s & 1 ? y : x) & 1), n = h - hv, F = agua && j !== null && n >= QUEDA_MIN && D.isWater(TM[j]) && FACES.rocha || F0; const mt = agua ? (F !== F0 ? 1 : -1) : materiaDe(t, D.FK[t]);
        if (mt >= 0) { const ni = dobras(h, hv), tp = agua ? 0 : beiradaDe(fm), pa = j !== null && D.isWater(TM[j]) && !agua ? 1 : 0; for (let z = 0; z < ni.length - 1; z++) { const A = ni[z], B = ni[z + 1], P = (u, k) => { const q = dob(u[0], u[1], k); return [u[0] + q[0], k, u[1] + q[1]]; }; quad([P(e, A), P(d, A), P(d, B), P(e, B)], [[h - A, A - hv], [h - A, A - hv], [h - B, B - hv], [h - B, B - hv]], [9, mt, tp, pa]); } }
        else { const P = (u, k) => { const q = dob(u[0], u[1], k); return [u[0] + q[0], k, u[1] + q[1]]; }; quad([P(e, h), P(d, h), P(d, hv), P(e, hv)], [[0, o], [1, o], [1, o + n], [0, o + n]], [1, s, F.i, F.n]); } }
      if (fm) { let mg = 0; if (fm === F_AGUA) { let bit = 1; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { if (!u && !v) continue; const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < N && Y < N) { const j = X * N + Y; if (!D.isWater(TM[j]) && HM[j] >= h) mg += bit; } bit *= 2; } }
        quad(T4(0), UT, [6, x, y, h + 256 * mg]); if (t === 2) capim.push(i); if (t === 9 || t === 34) { const z = D.treeAt(x, y); if (z) arv.push([x, y, h, z]); } continue; }
      if (agua) { quad(T4(0), UT, [3, (x & 1) + 2 * (y & 1), AGUA[t === 15 ? 0 : 1], 8]); for (let s = 0; s < 4; s++) { const j = viz[s]; if (j !== null && !D.isWater(TM[j]) && HM[j] > h) quad(T4(.02), UT, [4, s, ESPUMA, 4]); } continue; }
      const e = D.chaoTe(t, x, y), q = topoDe(e); quad(T4(0), UT, [VEIO.has(t) ? 5 : 0, 0, q.i, q.n]);
      { let tem = false; for (let u = -1; u < 2 && !tem; u++) for (let v = -1; v < 2; v++) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const j = X * N + Y, z = FAMILIA[TM[j]]; if (HM[j] === h && D.FRG[t] && ehGrama(z)) { tem = true; break; } } if (tem) quad(T4(.03), UT, [8, x, y, h]); }
      if (t === 2) capim.push(i); if (t === 9 || t === 34) { const z = D.treeAt(x, y); if (z) arv.push([x, y, h, z]); } }
    let m = null; if (ix.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('info', new T.BufferAttribute(new Float32Array(inf), 4)); g.setIndex(ix.length > 65000 * 1.5 ? new T.BufferAttribute(new Uint32Array(ix), 1) : ix); m = new T.Mesh(g, mChao); m.frustumCulled = false; m.renderOrder = 0; m.visible = false; S.add(m); }
    return { m, arv, capim, hmin: Math.min(hmin, 0), hmax, uso: 0, cx, cy };
  }
  function limpaBlocos() { for (const b of blocos.values()) if (b.m) { S.remove(b.m); b.m.geometry.dispose(); } blocos.clear(); }
  let visiveis = [];
  function chao() {
    const { N, HM } = D; if (blocoCena !== D.scene) { for (const k of ['mapa', 'campo']) if (vivoU[k].value !== vazia) vivoU[k].value.dispose(); const mp = preparaMapa(T, D); vivoU.mapa.value = mp.mapa; vivoU.campo.value = mp.campo; firmes = casasFirmes(D, temCasa); limpaBlocos(); blocoCena = D.scene; altura = 0; for (let i = 0; i < N * N; i++) if (HM[i] > altura) altura = HM[i]; paredes = null; }
    const nk = Math.ceil(N / GK); visiveis = []; const [x0, y0, x1, y1] = janela(2); let feitos = 0;
    for (const b of blocos.values()) if (b.m) b.m.visible = false;
    for (let cx = Math.max(0, Math.floor(x0 / GK)); cx <= Math.min(nk - 1, Math.floor(x1 / GK)); cx++) for (let cy = Math.max(0, Math.floor(y0 / GK)); cy <= Math.min(nk - 1, Math.floor(y1 / GK)); cy++) {
      const c = D.prj((cx + .5) * GK, (cy + .5) * GK), r = GK * 16 * 1.02; if (c[0] + r < vl || c[0] - r > vl + W || c[1] - r / 2 - altura * 8 - 90 > vt + H || c[1] + r / 2 < vt - altura * 0) continue;
      const kk = cx * nk + cy; let b = blocos.get(kk); if (!b) { if (feitos > 14 && frame > 3) continue; feitos++; blocos.set(kk, b = monta(cx, cy)); } b.uso = frame; visiveis.push(b); if (b.m) { b.m.visible = true; b.m.position.set(cx * GK * LADO - G[0], 0, cy * GK * LADO - G[1]); } }
    if (blocos.size > visiveis.length * 2 + 60) for (const [q, b] of blocos) if (frame - b.uso > 240) { if (b.m) { S.remove(b.m); b.m.geometry.dispose(); } blocos.delete(q); }
  }
  // que casas podem aparecer na tela (com folga), já descontada a altura do terreno
  function janela(m = 0, sobra = 0) { const a = altura * 8 + sobra, q = [[vl, vt], [vl + W, vt], [vl, vt + H + a], [vl + W, vt + H + a]].map(p => D.inv(p[0], p[1])), X = q.map(p => p[0]), Y = q.map(p => p[1]); return [Math.min(...X) - m, Math.min(...Y) - m, Math.max(...X) + m, Math.max(...Y) + m]; }

  // ---------- sprites de pé, com a profundidade certa ----------
  // cada um é um retângulo em pixels da tela; a profundidade vem da linha do chão onde ele se apoia
  const BONECO = 2048, cBon = document.createElement('canvas'); cBon.width = cBon.height = 4; const tBon = pix(new T.DataTexture(new Uint8Array(BONECO * BONECO * 4), BONECO, BONECO)); tBon.needsUpdate = true;
  const cRas = document.createElement('canvas'); cRas.width = cRas.height = 1024; const gRas = cRas.getContext('2d'), tRas = pix(new T.CanvasTexture(cRas));
  const CASH = 4096, tCas = pix(new T.DataTexture(new Uint8Array(2048 * CASH * 4), 2048, CASH)), ARVW = 2048, ARVH = 2048, tArv = pix(new T.DataTexture(new Uint8Array(ARVW * ARVH * 4), ARVW, ARVH)); tArv.needsUpdate = tCas.needsUpdate = true;
  const tPag = D.pages.map(p => pix(new T.CanvasTexture(p))); while (tPag.length < 6) tPag.push(pix(new T.CanvasTexture(cBon)));
  const troca = (i, img) => { if (tPag[i] && tPag[i].image === img && img.versao !== undefined && tPag[i].versao !== img.versao) { tPag[i].versao = img.versao; tPag[i].needsUpdate = true; temS.clear(); return; } if (!tPag[i] || tPag[i].image !== img) { const t = pix(new T.CanvasTexture(img)); if (tPag[i]) tPag[i].dispose(); tPag[i] = t; for (const l of LOTES) l.m.uniforms['p' + i].value = t; temS.clear(); if (img.versao !== undefined) { t.versao = img.versao; return; } mChao.uniforms.tx.value = camadasDoChao(); limpaBlocos(); } };
  function lote(max, vidro_, somb) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = {};
    for (const n of ['r', 'u', 'z', 'c', 'm']) { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); A[n] = a; }
    const un = { tela: { value: new T.Vector2() }, vt: { value: 0 }, dc: dcU, luz: claroU, bo: { value: tBon }, ra: { value: tRas }, ar: { value: tArv }, cs: { value: tCas }, pg: { value: new T.Vector2(2048, 2048) } }; for (let i = 0; i < 6; i++) un['p' + i] = { value: tPag[i] };
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: !!(vidro_ || somb), depthWrite: !vidro_ || !!somb, depthFunc: somb ? T.LessDepth : T.LessEqualDepth, side: T.DoubleSide, uniforms: un,
      vertexShader: `in vec4 r, u, z, c, m; uniform vec2 tela; out vec2 q; out vec2 px; flat out vec4 fz, fc, fm; flat out vec3 fb; flat out float fs; void main(){ fs = z.y - z.x; fb = vec3(m.w > 5. ? m.w - 10. : 0., u.y, abs(u.w)); vec2 p = r.xy + position.xy * r.zw; px = p; vec2 w = m.w > .5 && m.w < 1.5 ? vec2(position.y, 1. - position.x) : m.w > 1.5 && m.w < 2.5 ? vec2(1. - position.y, position.x) : position.xy; q = u.xy + w * u.zw; fz = vec4(z.x, r.z != 0. ? (z.y - z.x) / r.z : 0., z.z, z.w); fc = c; fm = vec4(m.xyz, r.x); gl_Position = vec4(p.x / tela.x * 2. - 1., 1. - p.y / tela.y * 2., 0., 1.); }`,
      fragmentShader: `precision highp float; uniform sampler2D p0, p1, p2, p3, p4, p5, bo, ra, ar, cs; uniform float vt, luz; ${PROFUNDO} in vec2 q; in vec2 px; flat in vec4 fz, fc, fm; flat in vec3 fb; flat in float fs; out vec4 o;
        float bay(vec2 p){ p = mod(floor(p), 4.); float a = mod(p.x + p.y, 2.), b = mod(floor(p.x / 2.) + floor(p.y / 2.), 2.); return (a * 8. + mod(p.y, 2.) * 4. + b * 2. + mod(floor(p.y / 2.), 2.) + .5) / 16.; }
        void main(){ ivec2 t = ivec2(floor(q)); if (fb.x != 0.) t.x += int(floor(fb.x * pow(max(0., 1. - (q.y - fb.y) / fb.z), 1.5) + .5)); int n = int(fm.x + .5); vec4 k = n == 0 ? texelFetch(p0, t, 0) : n == 1 ? texelFetch(p1, t, 0) : n == 2 ? texelFetch(p2, t, 0) : n == 3 ? texelFetch(p3, t, 0) : n == 4 ? texelFetch(p4, t, 0) : n == 5 ? texelFetch(p5, t, 0) : n == 6 ? texelFetch(bo, t, 0) : n == 7 ? texelFetch(ra, t, 0) : n == 10 ? texelFetch(ar, t, 0) : n == 11 ? texelFetch(cs, t, 0) : vec4(1.); float s = fz.x + (px.x - fm.w) * fz.y; if (n == 11 && k.a > .49) { s = fz.x + (k.a * 255. - 128.) / 127. * fs; k.a = 1.; }
          ${somb ? 'if (k.a < .03 || k.a > .9) discard;' : vidro_ ? 'if (k.a < .02 || n > 9 && k.a < .5) discard;' : 'if (k.a < .9) discard;'} if (fm.z < 1. && bay(vec2(t)) >= fm.z) discard;
          float sy = vt + px.y; gl_FragDepth = prof(max(${kFrente} * s - ${kSobe} * sy, ${R3} * sy + ${kFrente} * fz.z) + fz.w);
          vec3 v = mix(k.rgb, fc.rgb, fc.a) * luz; o = vec4(v, ${vidro_ || somb ? 'k.a * fm.y' : '1.'}); }` });
    const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = vidro_ ? 6 : somb ? 2.5 : 2; S.add(mesh); return { g, m: m, A, max, n: 0, mesh };
  }
  const opaco = lote(9000, false), vidro = lote(2400, true), sombra = lote(4000, false, true), sombra2 = lote(1200, true), LOTES = [opaco, vidro, sombra, sombra2]; sombra2.mesh.renderOrder = 2.4; const SEM = [0, 0, 0, 0];
  // x, y: canto na tela do mundo; w, h: tamanho; u: retângulo na textura; s0, s1: linha do chão nas duas pontas; alt: nível do chão
  function poe(pag, x, y, w, h, u0, v0, uw, vh, s0, s1, alt, o = {}) { const a = o.alfa ?? 1, L = o.lote || (a < 1 || o.vidro ? vidro : opaco), i = L.n * 4; if (L.n >= L.max || x - vl > W || y - vt > H || x + w < vl || y + h < vt) return; L.n++; const { r, u, z, c, m } = L.A, q = o.cor || SEM;
    r.array[i] = x - vl; r.array[i + 1] = y - vt; r.array[i + 2] = w; r.array[i + 3] = h; u.array[i] = o.vira ? u0 + uw : u0; u.array[i + 1] = v0; u.array[i + 2] = o.vira ? -uw : uw; u.array[i + 3] = vh; z.array[i] = s0; z.array[i + 1] = s1; z.array[i + 2] = alt; z.array[i + 3] = o.fr || 0;
    c.array[i] = q[0]; c.array[i + 1] = q[1]; c.array[i + 2] = q[2]; c.array[i + 3] = q[3]; m.array[i] = pag; m.array[i + 1] = a; m.array[i + 2] = o.pont ?? 1; m.array[i + 3] = o.rot || 0; }
  // a sombra pintada no próprio sprite (pixels translúcidos) deita no chão, por baixo de quem passa
  const temS = new Map(), alfas = []; function temSombra(e) { let v = temS.get(e); if (v !== undefined) return v; let a = alfas[e[0]]; const pg = D.pages[e[0]]; if (pg.versao !== undefined) { const d = pg.getContext('2d').getImageData(e[1], e[2], e[3], e[4]).data; v = false; for (let i = 3; i < d.length && !v; i += 4) v = d[i] > 8 && d[i] < 229; temS.set(e, v); return v; } if (!a || a.pg !== pg) { const c = document.createElement('canvas'); c.width = pg.width; c.height = pg.height; const g = c.getContext('2d'); g.drawImage(pg, 0, 0); a = alfas[e[0]] = { pg, d: g.getImageData(0, 0, c.width, c.height).data, w: c.width }; } v = false; for (let y = e[2]; y < e[2] + e[4] && !v; y++) for (let x = e[1]; x < e[1] + e[3]; x++) { const q = a.d[(y * a.w + x) * 4 + 3]; if (q > 8 && q < 229) { v = true; break; } } temS.set(e, v); return v; }
  const envia = L => { L.g.instanceCount = L.n; L.mesh.visible = L.n > 0; if (!L.n) return; for (const n in L.A) { const a = L.A[n]; a.clearUpdateRanges(); a.addUpdateRange(0, L.n * 4); a.needsUpdate = true; } };
  const hexa = new Map(), rgb = (h, a) => { let v = hexa.get(h); if (!v) { const s = h.length < 5 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h; v = [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255); hexa.set(h, v); } return [v[0], v[1], v[2], a]; };
  // sprite da Mesa apoiado num retângulo de casas: duas "paredes" que seguem as bordas da frente
  function objeto(e, q, wx, wy, vira, cx, cy, fx, fy, alt, o = {}) {
    const fw = (e[3] / e[7]) | 0, x = Math.round(vira ? wx - (fw - e[5]) : wx - e[5]), y = Math.round(wy - e[6]), u0 = e[1] + (q % e[7]) * fw, xf = cx + fx / 2, yf = cy + fy / 2, c = Math.round((xf - yf) * 16), corte = (a, b, dy, h, dv) => { if (b <= a) return; const w = b - a, i = a - x, ua = vira ? u0 + fw - i - w : u0 + i; const S0 = a >= c ? 2 * xf - a / 16 : 2 * yf + a / 16, S1 = a >= c ? 2 * xf - b / 16 : 2 * yf + b / 16; poe(e[0], a + dv, y + dy, w, h, ua, e[2] + dy, w, h, S0, S1, alt, { ...o, vira }); };
    const faixa = (dy, h, dv) => { corte(x, Math.min(x + fw, Math.max(x, c)), dy, h, dv); corte(Math.max(x, Math.min(x + fw, c)), x + fw, dy, h, dv); };
    if (temSombra(e)) poe(e[0], x, y, fw, e[4], u0, e[2], fw, e[4], -1e4, -1e4, alt, { lote: sombra, vira, alfa: 1, fr: .3 });
    if (o.vento) { const h = e[4], b1 = Math.round(h * .4), b2 = Math.round(h * .66); faixa(0, b1, o.vento[0]); faixa(b1, b2 - b1, o.vento[1]); faixa(b2, h - b2, 0); } else faixa(0, e[4], 0);
  }
  // sprite que olha sempre para a câmera, apoiado num ponto (gente e bichos)
  function figura(e, q, sx, sy, s, alt, vira, o = {}) { const fw = (e[3] / e[7]) | 0, x = Math.round(vira ? sx - (fw - e[5]) : sx - e[5]), y = Math.round(sy - e[6]), u = e[1] + (q % e[7]) * fw; poe(e[0], x, y, fw, e[4], u, e[2], fw, e[4], s, s, alt, { ...o, vira }); if (temSombra(e)) poe(e[0], x, y, fw, e[4], u, e[2], fw, e[4], -1e4, -1e4, alt, { lote: sombra, vira, fr: .3 }); }
  const risco = (x, y, w, h, c, a, s, alt, fr = 0) => poe(9, Math.round(x), Math.round(y), w, h, 0, 0, 1, 1, s, s, alt, { cor: rgb(c, 1), alfa: a, vidro: a < 1, fr });

  // ---------- árvores: cada desenho entra uma vez na textura e serve para todas as iguais ----------
  const horta = new Map(), fila = []; let ax = 0, ay = 0, ah = 0, gasto = 0, cheiaA = false;
  function muda(nome, v, k_) { const kk = nome + '|' + v + '|' + k_; let q = horta.get(kk); if (q) return q; const d = desenhaArvore(nome, v, k_); if (ax + d.w > ARVW) { ax = 0; ay += ah + 1; ah = 0; } if (ay + d.h > ARVH) { cheiaA = true; return null; } const t = pix(new T.DataTexture(new Uint8Array(d.im.buffer), d.w, d.h)); R.copyTextureToTexture(t, tArv, null, new T.Vector2(ax, ay)); t.dispose(); q = { u: ax, v: ay, w: d.w, h: d.h, ox: d.ox, oy: d.oy, vento: d.vento }; ax += d.w + 1; ah = Math.max(ah, d.h); horta.set(kk, q); return q; }
  function escolhe(nome, x, y) { let a = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; a = Math.imul(a ^ a >>> 13, 1274126177); return ((a ^ a >>> 16) >>> 0) % variasDe(nome); }
  // se o desenho certo ainda não está pronto e o quadro já gastou tempo demais, empresta um irmão e deixa o certo na fila
  function pegaMuda(nome, x, y) { const n = variasDe(nome), v = escolhe(nome, x, y), q = horta.get(nome + '|' + v + '|' + k); if (q) return q; if (gasto > 5) for (let i = 1; i < n; i++) { const o = horta.get(nome + '|' + (v + i) % n + '|' + k); if (o) { fila.push([nome, v, k]); return o; } } const t0 = performance.now(), r = muda(nome, v, k); gasto += performance.now() - t0; if (!r) for (let i = 1; i < n; i++) { const o = horta.get(nome + '|' + (v + i) % n + '|' + k); if (o) return o; } return r; }
  function adianta(ms) { const t0 = performance.now(); while (fila.length && !cheiaA && ay < ARVH * .78 && performance.now() - t0 < ms) { const [n, v, q] = fila.shift(); muda(n, v, q); } if (fila.length > 400) fila.length = 400; }
  // deixa prontos os quatro lados das espécies deste lugar
  function semeia(nomes) { for (let d = 0; d < 4; d++) for (const n of nomes) if (temArvore(n)) for (let v = 0; v < variasDe(n); v++) if (!horta.has(n + '|' + v + '|' + (k + d) % 4)) fila.push([n, v, (k + d) % 4]); }
  let semeada = null; const nomesDaCena = () => { const s = new Set(); for (const o of D.OB) if (o.arv) s.add(o.name); if (D.mata) for (const n of D.mata) s.add(n); return s; };
  function arvore(nome, x, y, alt, now, o = {}) { const q = pegaMuda(nome, x, y); if (!q) return; const c = D.girado(x + .5, y + .5), s = c[0] + c[1], X = Math.round((c[0] - c[1]) * 16) - q.ox, Y = Math.round(s * 8 - alt * 8) - q.oy; if (X > vl + W || Y > vt + H || X + q.w < vl || Y + q.h < vt) return; const ph = x * .37 + y * .23, b = q.vento * Math.sin(now / 1250 + ph) * (.55 + .45 * Math.sin(now / 5300 + ph * .37)), alfa = o.tapa && o.tapa(X + 6, Y, X + q.w - 6, Y + q.h * .8, s) ? .45 : 1;
    poe(10, X, Y, q.w, q.h, q.u, q.v, q.w, q.h, s, s, alt, { alfa, rot: 10 + b, fr: 1 }); poe(10, X, Y, q.w, q.h, q.u, q.v, q.w, q.h, -1e4, -1e4, alt, { lote: sombra, fr: .3 }); return [X, Y, q]; }

  // ---------- casas do País do Fogo: um desenho por tipo, variedade e lado; a transparência guarda a profundidade de cada pixel ----------
  const lote_ = new Map(), filaC = new Map(); let hx = 0, hy = 0, hh = 0, gastoC = 0, livre = false, cheia = false;
  function ergue(nome, v, l) { const kk = nome + '|' + v + '|' + l; let q = lote_.get(kk); if (q) return q; const d = desenhaCasa(nome, v, l); let x = hx, y = hy, h = hh; if (x + d.w > 2048) { x = 0; y += h + 1; h = 0; } if (y + d.h > CASH) { cheia = true; return null; }
    const t = pix(new T.DataTexture(new Uint8Array(d.im.buffer), d.w, d.h)); R.copyTextureToTexture(t, tCas, null, new T.Vector2(x, y)); t.dispose(); hx = x + d.w + 1; hy = y; hh = Math.max(h, d.h);
    const cw = Math.ceil(d.w / 6), ch = Math.ceil(d.h / 6), cob = new Float32Array(cw * ch).fill(-1e9); for (let b = 0; b < d.h; b++) for (let a = 0; a < d.w; a++) { const f = d.im[(b * d.w + a) * 4 + 3]; if (f < 128) continue; const i = ((b / 6) | 0) * cw + ((a / 6) | 0), s = d.s0 + (f - 128) / 127 * (d.s1 - d.s0); if (s > cob[i]) cob[i] = s; }
    q = { u: x, v: y, w: d.w, h: d.h, ox: d.ox, oy: d.oy, s0: d.s0, s1: d.s1, luzes: d.luzes, janelas: d.janelas, fumaca: d.fumaca, poleiro: d.poleiro, sombra: d.sombra, cob, cw, ch }; lote_.set(kk, q); return q; }
  // a cada quadro: se a textura encheu, recomeça; senão, adianta os outros lados do que está à vista
  function obrasDoQuadro(ms) { livre = false; if (cheia) { lote_.clear(); filaC.clear(); hx = hy = hh = 0; cheia = false; livre = true; } gastoC = 0; const t0 = performance.now(); for (const [kk, a] of filaC) { if (performance.now() - t0 > ms || hy > CASH * .62) break; filaC.delete(kk); ergue(...a); } }
  const donoC = new WeakMap(), postas = []; let claras = [];
  // luz de janela ou lanterna escondida por uma casa da frente não aparece
  function acende(lights) { for (const [x, y, r, f, s] of claras) { let v = true; for (const [X, Y, q, S] of postas) { if (x < X || y < Y || x >= X + q.w || y >= Y + q.h || S + q.s1 <= s + .6) continue; if (q.cob[Math.floor((y - Y) / 6) * q.cw + Math.floor((x - X) / 6)] + S > s + .8) { v = false; break; } } if (v) lights.push([x, y, r, f]); } claras = []; postas.length = 0; }
  const clareia = (x, y, r, f, s) => claras.push([x, y, r, f, s]);
  // eu: [retângulo do meu personagem na tela, a linha do chão dele]: casa que o cobre fica transparente
  function casa(o, eu) { let P = donoC.get(o); if (!P) { const [n, l] = partes(o.name); let a = Math.imul(o.x | 0, 374761393) + Math.imul(o.y | 0, 668265263) | 0; a = Math.imul(a ^ a >>> 13, 1274126177); donoC.set(o, P = [n, l, ((a ^ a >>> 16) >>> 0) % variasCasa(n)]); }
    const c = D.girado(o.x + o.fx / 2, o.y + o.fy / 2), s = c[0] + c[1], bx = Math.round((c[0] - c[1]) * 16), by = Math.round(s * 8 - o.h * 8), m = (o.fx + o.fy) * 8; if (bx - m - 40 > vl + W || bx + m + 80 < vl || by - m * .5 - 230 > vt + H || by + m * .5 + 40 < vt) return null;
    const l = (P[1] + k) % 4, kk = P[0] + '|' + P[2] + '|' + l; let q = lote_.get(kk); if (!q) { if (gastoC > 45 && !livre) return null; const t0 = performance.now(); q = ergue(P[0], P[2], l); gastoC += performance.now() - t0; if (!q) return null; }
    for (const d of [1, 3, 2]) { const z = (l + d) % 4, k2 = P[0] + '|' + P[2] + '|' + z; if (!lote_.has(k2) && !filaC.has(k2)) filaC.set(k2, [P[0], P[2], z]); }
    const X = bx - q.ox, Y = by - q.oy; if (X > vl + W || Y > vt + H || X + q.w < vl || Y + q.h < vt) return null; let alfa = 1;
    if (eu) { const [r, es] = eu; if (s + q.s1 > es && r[0] < X + q.w && r[2] > X && r[1] < Y + q.h && r[3] > Y) { let n = 0, t = 0; for (let y = r[1] + 3; y < r[3]; y += 6) for (let x = r[0] + 3; x < r[2]; x += 6) { t++; const a = Math.floor((x - X) / 6), b = Math.floor((y - Y) / 6); if (a >= 0 && b >= 0 && a < q.cw && b < q.ch && q.cob[b * q.cw + a] + s > es + .45) n++; } if (n > t * .3) alfa = .3; } }
    poe(11, X, Y, q.w, q.h, q.u, q.v, q.w, q.h, s + q.s0, s + q.s1, o.h, { alfa }); if (q.sombra) poe(11, X, Y, q.w, q.h, q.u, q.v, q.w, q.h, -1e4, -1e4, o.h, { lote: sombra, fr: .3 }); postas.push([X, Y, q, s]); return [X, Y, q, s]; }

  // ---------- estátuas gigantes: malha 3D com textura, no lugar do sprite de mesmo nome ----------
  const ESTATUA_ESC = 56, vultos = new Map(), temEstatua = n => n in MALHAS; let mEst = null;      // pixels do boneco por unidade do modelo
  const bytes = (s, C) => new C(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
  function ergueEstatua(nome) {
    if (!mEst) { const im = new Image(), t = pix(new T.Texture(im)); im.onload = () => { t.needsUpdate = true; mEst.uniforms.pronta.value = 1; }; im.src = TEXTURA;
      mEst = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { tx: { value: t }, pronta: { value: 0 }, luz: claroU, pont: { value: 1 } },
        vertexShader: `attribute vec4 pt; attribute vec2 uvs; varying vec2 u; varying vec3 v; varying float s; void main(){ u = uvs / ${UV_ESTATUA}.; s = pt.w; vec4 q = modelViewMatrix * vec4(pt.xyz / ${POR_UNIDADE}., 1.); v = q.xyz; gl_Position = projectionMatrix * q; }`,
        fragmentShader: `uniform sampler2D tx; uniform float pronta, luz, pont; varying vec2 u; varying vec3 v; varying float s;
          float bay(vec2 p){ p = mod(floor(p), 4.); float a = mod(p.x + p.y, 2.), b = mod(floor(p.x / 2.) + floor(p.y / 2.), 2.); return (a * 8. + mod(p.y, 2.) * 4. + b * 2. + mod(floor(p.y / 2.), 2.) + .5) / 16.; }
          void main(){ if (pont < .99 && bay(gl_FragCoord.xy) >= pont) discard; int n = int(s + .5); vec4 r = n == 0 ? vec4(0., 0., .5, .5) : n == 1 ? vec4(.5, 0., .5, .5) : n == 2 ? vec4(0., .5, .5, .5) : n == 3 ? vec4(.5, .5, .5, .25) : vec4(.5, .75, .5, .25);
            vec3 c = pronta > .5 ? texture2D(tx, r.xy + clamp(fract(u), .004, .996) * r.zw).rgb : vec3(.48, .46, .4); float l = dot(normalize(cross(dFdx(v), dFdy(v))), normalize(vec3(-.62, .62, .48))) + (bay(gl_FragCoord.xy) - .5) * .12;
            vec3 q = l > .72 ? mix(c * 1.3, vec3(1., .97, .85), .12) : l > .3 ? c * 1.08 : l > -.1 ? c * vec3(.78, .75, .84) : c * vec3(.54, .5, .64); gl_FragColor = vec4(q * luz, 1.); }` }); }
    const [a, b, c] = MALHAS[nome], g = new T.BufferGeometry(), pt = new T.BufferAttribute(bytes(a, Int16Array), 4); g.setAttribute('pt', pt); g.setAttribute('position', pt); g.setAttribute('uvs', new T.BufferAttribute(bytes(b, Uint16Array), 2)); g.setIndex(new T.BufferAttribute(bytes(c, Uint16Array), 1));
    const m = new T.Mesh(g, mEst.clone()); m.material.uniforms.tx = mEst.uniforms.tx; m.material.uniforms.pronta = mEst.uniforms.pronta; m.material.uniforms.luz = claroU; m.frustumCulled = false; m.renderOrder = 3; m.scale.setScalar(ESTATUA_ESC); m.rotation.y = Math.PI / 4; S.add(m); const q = { m, uso: 0 }; vultos.set(nome, q); return q;
  }
  function estatua(o, tapa) { const mx = o.x + o.fx / 2, my = o.y + o.fy / 2, c = D.girado(mx, my), x = Math.round((c[0] - c[1]) * 16), y = Math.round((c[0] + c[1]) * 8 - o.h * 8); if (x + 140 < vl || x - 140 > vl + W || y + 60 < vt || y - 420 > vt + H) return;
    const q = vultos.get(o.name) || ergueEstatua(o.name); q.uso = frame; q.m.position.set(mx * LADO - G[0], o.h * NIVEL, my * LADO - G[1]); q.m.material.uniforms.pont.value = tapa(x - 70, y - 390, x + 70, y + 20, c[0] + c[1]) ? .45 : 1;
    for (let j = -28; j <= 28; j++) { const l = Math.round(68 * Math.sqrt(1 - (j / 28.5) ** 2)); poe(9, x - l, y + j, l * 2, 1, 0, 0, 1, 1, -1e4, -1e4, o.h, { lote: sombra2, cor: [.07, .07, .13, 1], alfa: .3, fr: .25 }); } }

  // ---------- cachoeiras ----------
  const quedas = criaCachoeiras(T, S, D, { LADO, NIVEL, claroU });

  // ---------- quadros dos bonecos do Provador, guardados numa textura só ----------
  const VX = 42, VY = 54, COLS = (BONECO / VX) | 0, VAGAS = COLS * ((BONECO / VY) | 0), guarda = new Map(); let prox = 0; const cUm = document.createElement('canvas'); cUm.width = LARG; cUm.height = ALT; const gUm = cUm.getContext('2d', { willReadFrequently: true }), tUm = pix(new T.CanvasTexture(cUm)), donos = [];
  const TONS = { pedra: ['#44403a', '#666055', '#888070', '#aaa290', '#ccc4b0'], areia: ['#766444', '#988660', '#baa880', '#dccaa0', '#eeddc0'], ouro: ['#664411', '#997722', '#ccaa44', '#eecc66', '#ffeeaa'], lava: ['#331111', '#662211', '#aa3311', '#ee6622', '#ffcc44'], ferro: ['#111111', '#222222', '#333333', '#555555', '#888888'], madeira: ['#442211', '#664422', '#885533', '#aa7744', '#cc9966'], sennin2: ['#221111', '#443322', '#664433', '#886644', '#aa8866'] };
  function tonaliza(g, tom) { const im = g.getImageData(0, 0, LARG, ALT), d = im.data, P = TONS[tom] && TONS[tom].map(c => rgb(c, 1).slice(0, 3).map(v => Math.round(v * 255))); for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const x = (i / 4) % LARG, y = (i / 4 / LARG) | 0, l = (d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15) / 255; if (tom === 'marcas') { if (y > 22 && Math.sin(x * 1.1 + y * .5) + Math.sin(y * .8 - x * .6) > 1.1) { d[i] = 34; d[i + 1] = d[i + 2] = 17; } continue; } let t = cl(Math.round(l * 4 - .1), 0, 4); if ((tom === 'pedra' || tom === 'areia') && ((x * 7 + y * 13) % 23 === 0 || ((x + 2 * y) % 17 === 0 && y % 3 === 0))) t = Math.max(0, t - 2); if (tom === 'lava' && (x * 5 + y * 3) % 13 === 0) t = 4; if (tom === 'madeira' && (y % 5 === 0 || x % 7 === 3)) t = Math.max(0, t - 1); const q = P[t]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } g.putImageData(im, 0, 0); }
  function tela(b, v, an, i, tom, sombra = true) { const c = b.quadro(v, an, i, sombra); if (!tom) return c; const kk = b.uid + v + an + i + tom + sombra; let r = tela.m.get(kk); if (!r) { if (tela.m.size > 400) tela.m.clear(); r = document.createElement('canvas'); r.width = LARG; r.height = ALT; const g = r.getContext('2d'); g.drawImage(c, 0, 0); tonaliza(g, tom); tela.m.set(kk, r); } return r; } tela.m = new Map(); let uid = 0;
  function vaga(b, v, an, i, tom, sombra) { b.uid ??= ++uid; const kk = b.uid + '|' + v + an + '|' + i + (tom || '') + (sombra ? 's' : ''); let n = guarda.get(kk); if (n === undefined) { n = prox; prox = (prox + 1) % VAGAS; if (donos[n] !== undefined) guarda.delete(donos[n]); donos[n] = kk; guarda.set(kk, n); gUm.clearRect(0, 0, LARG, ALT); gUm.drawImage(tela(b, v, an, i, tom, sombra), 0, 0); R.copyTextureToTexture(tUm, tBon, null, new T.Vector2((n % COLS) * VX, ((n / COLS) | 0) * VY)); } return n; }

  // ---------- gente ----------
  const nomeDe = new Map(); for (const n in D.MAN) nomeDe.set(D.MAN[n], n);
  const poses = new Map();      // o que os jutsus em curso mandam cada um fazer: id → pose
  const GOLPES = ['golpe', 'direto', 'gancho', 'cotovelo'];
  const PADRAO = /^(.*)_(parado|anda|corre|selo|golpe|dano|voa|ajoelha|senta|pasta|deita|bica|nada)_(frente|costas)$/;
  // qual sprite (ou boneco) mostrar, e virado para onde, no lado em que a câmera está
  function olha(dx, dy) { const [x, y] = D.gira(dx, dy); return { frente: x + y >= 0, dir: x - y > 0 || (x === y && x + y >= 0) }; }
  const PARECIDA = { selo: 'selo', medita: 'selo', guarda: 'selo', ergue: 'selo', sopra: 'selo', golpe: 'golpe', direto: 'golpe', gancho: 'golpe', cotovelo: 'golpe', calcanhar: 'golpe', empurra: 'golpe', corta: 'golpe', arremessa: 'golpe', estocada: 'golpe', agarra: 'golpe', cutelo: 'golpe', laco: 'golpe', mina: 'golpe', dano: 'dano', ajoelha: 'ajoelha', chao: 'ajoelha', cai: 'ajoelha', pulo: 'voa', anda: 'anda', furtivo: 'anda', corre: 'corre' };
  function unidade(e, PU, x, y, dx, dy, mv, t, lado, viraO) {
    const nome = nomeDe.get(e) || '', q = PADRAO.exec(nome), base = q ? q[1] : nome, P = PU.id ? poses.get(PU.id) : null;
    if (P && P.olha) { dx = P.olha[0]; dy = P.olha[1]; } else if (q && (q[3] === 'frente') !== (dx + dy >= 0)) { dx = -dx; dy = -dy; }
    let { frente, dir: d } = olha(dx, dy); const bn = temBoneco(base) && !(D.proprio && D.proprio(base)) ? boneco(base) : null;
    if (!bn) { let e2 = e, quadro; const meu = q && D.proprio && D.proprio(base), ps = meu && P ? PARECIDA[P.an] || 'parado' : q && q[2]; if (q) e2 = D.MAN[`${q[1]}_${ps}_${frente ? 'frente' : 'costas'}`] || e; if (meu && P) quadro = (P.i || 0) % e2[7]; const [gx, gy] = D.gira(dx, dy); let v; if (viraO !== undefined && !k) v = viraO; else if (lado || viraO !== undefined) v = gx - gy < 0; else v = gx - gy < 0 ? gx + gy >= 0 : gx + gy < 0; return { e: e2, vira: v, frente, P, quadro }; }
    let an = 'parado', i = 0; const pose = q ? q[2] : 'parado', run = pose === 'corre' || PU.run;
    if (P) { an = P.an; i = P.i; } else if (PU.deit) { an = 'parado'; i = 0; }
    else if (pose === 'selo') { an = 'selo'; i = (PU.fr || 0) % 4; } else if (pose === 'golpe') { an = GOLPES[Math.floor((PU.golpe || 0) / 7) % 4]; const n = ANIM[an].q.length; i = PU.fr === 0 ? 0 : PU.fr === 1 ? 1 : n - 1; if (an === 'golpe' && PU.fr === 2) i = 2; } else if (pose === 'dano') { an = 'dano'; i = PU.fr || 0; } else if (pose === 'voa') { an = 'pulo'; i = 5; } else if (pose === 'ajoelha') { an = 'cai'; i = 3; }
    else if (mv) { an = PU.aga ? 'furtivo' : run ? 'corre' : 'anda'; i = quadroEm(an, t % 1e7); } else { an = PU.aga ? 'espreita' : 'parado'; i = quadroEm(an, t % 1e7); }
    i %= ANIM[an].q.length; return { b: bn, v: frente ? 'f' : 'c', an, i, vira: frente ? !d : d, frente, P };
  }
  const y0 = (b, an, i) => ANIM[an].q[i].y || 0;
  function gente(U, x, y, o) {      // o: { alfa, cinza, flash, tom, afunda, deit, jx, ey, agua, capim, oc }
    const P = U.P; let X = x, Y = y; if (P) { X += P.dx; Y += P.dy; } const [px, py] = D.prj(X, Y), h = o.alt0 ?? D.nivel(X, Y), s = (py / 8), sx = Math.round(px) + (o.jx || 0), sy = Math.round(py - h * 8) + (o.jy || 0), cor = P && P.tom ? rgb(P.tom[0], cl(P.tom[1])) : o.flash > 0 ? [1, 1, 1, o.flash] : null, alfa = (o.alfa ?? 1), fr = 1.2;
    if (P && P.some) return;
    if (!U.b) { const e = U.e, q = U.quadro ?? o.quadro ?? 0; if (o.afunda) return figura(e, q, sx, sy + e[6] - 6, s, h, U.vira, { cor, alfa, fr: 0 }); if (o.deit) { const fw = (e[3] / e[7]) | 0; return poe(e[0], sx - (e[4] >> 1), sy - 14, e[4], fw, e[1] + (q % e[7]) * fw, e[2], fw, e[4], s, s, h, { rot: U.vira ? 1 : 2, cor, alfa, fr }); } return figura(e, q, sx, sy, s, h, U.vira, { cor, alfa, fr }); }
    const deit = o.deit && !P, n = vaga(U.b, U.v, U.an, U.i, o.tom, !deit && !(P && (P.semSombra || P.y || P.giro))), u = (n % COLS) * VX, v = ((n / COLS) | 0) * VY, sobe = P ? Math.round(P.y * R3 / 2) - y0(U.b, U.an, U.i) : 0;
    if (deit) { poe(6, sx - 26, sy - 27, ALT, LARG, u, v, LARG, ALT, s, s, h, { rot: U.vira ? 1 : 2, cor, alfa, fr }); return risco(sx - 11, sy - 1, 22, 2, '#111122', .35, s, h, .4); }
    if (P && P.giro) return poe(6, sx - 20, sy - 30 - sobe, ALT, LARG, u, v, LARG, ALT, s, s, h, { rot: P.giro > 0 ? 1 : 2, cor, alfa, fr });
    if (P && (P.y || P.semSombra) && !P.semSombra) { const w = Math.max(3, 10 - Math.max(0, P.y) * .12) | 0; risco(sx - w / 2, sy - 1, w, 2, '#111122', .4, s, h, .4); }
    let y1 = 0, vh = ALT; if (o.afunda) { return poe(6, sx - 20, sy - 14, LARG, 14, u, v + 19, LARG, 14, s, s, h, { vira: U.vira, cor, alfa, fr }); } if (P && P.corte < 1) { y1 = cl(48 - Math.round(36 * P.corte), 0, ALT - 1); vh = ALT - y1; }
    poe(6, sx - 20, sy - 48 - sobe + y1, LARG, vh, u, v + y1, LARG, vh, s, s, h, { vira: U.vira, cor, alfa, fr, pont: P ? P.pont ?? 1 : 1 });
    if (y1 === 0 && !sobe) poe(6, sx - 20, sy - 2, LARG, 4, u, v + 46, LARG, 4, -1e4, -1e4, h, { lote: sombra, vira: U.vira, fr: .3 });
    if (o.agua) risco(sx - 6, sy - 1, 12, 2, '#c8e6f0', .55, s, h, 2);
  }
  // a mesma figura num canvas 2D (quem voa ou monta fica por cima de tudo)
  function gente2d(c, U, sx, sy, o = {}) { if (!U.b) return false; const im = tela(U.b, U.v, U.an, U.i, o.tom, false); sx = Math.round(sx); sy = Math.round(sy); if (U.vira) { c.save(); c.translate(sx, 0); c.scale(-1, 1); c.drawImage(im, -20, sy - 48); c.restore(); } else c.drawImage(im, sx - 20, sy - 48); return true; }

  // ---------- rascunho: o que a Mesa ainda desenha à mão vira sprite com profundidade ----------
  let rx = 0, ry = 0, rh = 0, sujo = false;
  function rascunho(it, usa) {
    const x0 = Math.max(vl - 2, Math.floor(it.rx0) - 3), y0_ = Math.max(vt - 2, Math.floor(it.ry0) - 3), x1 = Math.min(vl + W + 2, Math.ceil(it.rx1) + 3), y1 = Math.min(vt + H + 2, Math.ceil(it.ry1) + 3), w = x1 - x0, h = y1 - y0_; if (w <= 0 || h <= 0 || w > 1024 || h > 1024) return; if (rx + w > 1024) { rx = 0; ry += rh + 1; rh = 0; } if (ry + h > 1024) return;
    if (!sujo) { gRas.setTransform(1, 0, 0, 1, 0, 0); gRas.clearRect(0, 0, 1024, 1024); sujo = true; } gRas.save(); gRas.setTransform(1, 0, 0, 1, 0, 0); gRas.beginPath(); gRas.rect(rx, ry, w, h); gRas.clip(); gRas.setTransform(1, 0, 0, 1, rx - x0, ry - y0_); gRas.imageSmoothingEnabled = false; usa(gRas, () => it.draw()); gRas.restore();
    const cx = (it.bx0 + it.bx1) / 2, cy = (it.by0 + it.by1) / 2, s = D.prj(cx, cy)[1] / 8; poe(7, x0, y0_, w, h, rx, ry, w, h, s, s, D.nivel(cx, cy), { vidro: 1, fr: 1.5 + (it.fr3 || 0) }); rx += w + 1; rh = Math.max(rh, h);
  }

  // ---------- paredes de dentro das casas: as do fundo aparecem, as da frente se abrem ----------
  let paredes = null;
  function listaParedes() {
    const { N, TM, scene } = D, E = new Map(), conta = {}; for (const o of D.OB) { const m = /^par_(\w+?)_(\w+)_(n|w)$/.exec(o.name); if (!m) continue; E.set(o.x * 4 * N + o.y * 4 + (m[3] === 'n' ? 1 : 0), o); if (m[1] === 'alta') conta[m[2]] = (conta[m[2]] || 0) + 1; }
    paredes = { E, L: [] }; const mat = Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0]; if (!mat) return; const vazio = (x, y) => x < 0 || y < 0 || x >= N || y >= N || TM[x * N + y] >= 98, porta = new Set((scene.saidas || []).map(s => s[0] * N + s[1]));
    for (const [kk, o] of E) paredes.L.push([o.x, o.y, kk & 1 ? 1 : 0, o.name.replace(/_[nw]$/, ''), o.h]);
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { if (vazio(x, y) || porta.has(x * N + y)) continue; if (vazio(x + 1, y)) paredes.L.push([x + 1, y, 0, 'par_alta_' + mat, D.HM[x * N + y], 1]); if (vazio(x, y + 1)) paredes.L.push([x, y + 1, 1, 'par_alta_' + mat, D.HM[x * N + y], 1]); }
  }
  function poeParedes(o) {
    if (!paredes) listaParedes(); const { N, TM } = D, chaoEm = (x, y) => x >= 0 && y >= 0 && x < N && y < N && TM[x * N + y] < 98;
    for (const [x, y, eixo, nome, h, extra] of paredes.L) { const l = (eixo + k) % 4; let cx = x, cy = y; if (l >= 2) { if (eixo) cy--; else cx--; } if (!chaoEm(cx, cy) || (extra && l < 2)) continue; const v = l % 2 ? '_n' : '_w', e = D.MAN[nome + v]; if (!e) continue; const [px, py] = D.prj(cx + .5, cy + .5); if (o.explorado && !o.explorado(cx, cy)) continue;
      const c = D.girado(cx + .5, cy + .5); objeto(e, 0, px, py - 8 - h * 8, false, c[0] - (l % 2 ? 0 : .49), c[1] - (l % 2 ? .49 : 0), l % 2 ? 1 : .02, l % 2 ? .02 : 1, h); }
  }
  const ehParede = n => /^par_\w+_(n|w)$/.test(n);

  // ---------- objetos do mapa, virados conforme a câmera ----------
  const VOLTA = { py: 'mx', mx: 'my', my: 'px', px: 'py' }, cacheV = new Map();
  function viraObj(nome, e) {      // devolve [sprite, espelhado, troca largura e profundidade]
    if (!k) return [e, false, false]; const kk = nome + k; let r = cacheV.get(kk); if (r) return r; r = [e, false, !!(k & 1)];
    const m = /^(.*)(py|px|my|mx)$/.exec(nome); if (m) { let d = m[2]; for (let i = 0; i < k; i++) d = VOLTA[d]; const M = D.MAN, b = m[1], esp = { py: 'px', px: 'py', my: 'mx', mx: 'my' }, op = { py: 'my', my: 'py', px: 'mx', mx: 'px' }; r = M[b + d] ? [M[b + d], false] : M[b + esp[d]] ? [M[b + esp[d]], true] : M[b + op[d]] ? [M[b + op[d]], false] : M[b + esp[op[d]]] ? [M[b + esp[op[d]]], true] : [e, !!(k & 1)]; r.push(!!(k & 1)); }
    else { const q = /^(.*)_(x|y)$/.exec(nome); if (q && k & 1) { const n = D.MAN[q[1] + '_' + (q[2] === 'x' ? 'y' : 'x')]; r = n ? [n, false, true] : [e, true, true]; } else if (k & 1) r = [e, true, true]; }
    cacheV.set(kk, r); return r;
  }
  // onde fica um objeto na tela, em qualquer giro
  function ancora(o) { const [e, vira, tr] = viraObj(o.name, o.e), q = e[8] || {}, bx = o.bx || 0, by = o.by || 0, lw = Math.max(1, Math.ceil(bx + o.fx - .01)), lh = Math.max(1, Math.ceil(by + o.fy - .01)), c = D.girado(o.x + lw / 2, o.y + lh / 2), w = tr ? lh : lw, h = tr ? lw : lh, mx = c[0] - w / 2, my = c[1] - h / 2;
    let B = k ? [q.bx || 0, q.by || 0, q.fx || 1, q.fy || 1] : [bx, by, o.fx, o.fy]; if (k && vira) B = [B[1], B[0], B[3], B[2]]; if (!q.fx && k) B = tr ? [by, bx, o.fy, o.fx] : [bx, by, o.fx, o.fy]; return { e, vira, fx: B[2], fy: B[3], c: [mx + B[0] + B[2] / 2, my + B[1] + B[3] / 2], wx: (mx - my) * 16, wy: (mx + my) * 8 - o.h * 8 }; }

  // ---------- jutsus do Provador no mapa ----------
  const jogadas = [], reserva = []; const tl = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 31.5; g.fillStyle = `rgba(255,255,255,${d < .35 ? .75 : d < .6 ? .45 : d < .82 ? .22 : d < 1 ? .08 : 0})`; g.fillRect(x, y, 1, 1); } return pix(new T.CanvasTexture(c)); })();
  function pincel() { const r = reserva.pop(); if (r) return r; const V = new Pincel(T, 26000, 1), mesa = V.mesa = 1, g = new T.Group(); g.add(V.malha, V.modelo.malha, V.portao.malha); g.traverse(m => { m.frustumCulled = false; m.renderOrder = 3; }); const luz = Array.from({ length: 8 }, () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: tl, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 1.5; g.add(m); return m; }); S.add(g); return { V, g, luz }; }
  // sopros, ondas e outros que nascem de quem lança têm tamanho próprio no Provador: aqui esticam até o alcance da técnica
  const FIXOS = { sopro: 96, venenoso: 90, correnteza: 100, colisao_ondas: 100, missil: 96, feixe_luz: 100, shinra_linha: 100, jiraiken_controlada: 98, vulcao: 80, tremor: 74 };
  const PROPRIAS = new Set(['neblina', 'espelhos', 'onda_exp', 'shinra_tensei', 'esfera', 'jiraiken_aberta', 'enmaku', 'interferencia', 'purificar', 'descarga', 'neblina_acida', 'onda_chakra', 'emissario', 'labirinto', 'ouro_reluzente']);
  const temJutsu = (el, j) => !!MATERIA[el] && !!efeito(el, j) && (PERMITE[el] || []).includes(j);
  function jutsu(ev, quem, alvos, extra = {}) {      // quem: { id, x, y, dx, dy }; alvos: [{ id, x, y }]
    const { el, ef: j } = ev; if (j === 'rashoumon') return true; if (!temJutsu(el, j) || jogadas.length > 7) return false; const O = [ev.o[0], ev.o[1]], F = extra.tipo || 'alvo'; let A = alvos[0] ? [alvos[0].x, alvos[0].y] : ev.a || null, modo = 'livre', esc = 1;
    if (F === 'pessoal' || PROPRIAS.has(j)) { modo = 'proprio'; if (!A || Math.hypot(A[0] - O[0], A[1] - O[1]) < .6) A = null; }
    if (FIXOS[j]) { modo = 'fixo'; const d = ev.d || (A && [A[0] - O[0], A[1] - O[1]]) || [quem.dx, quem.dy], l = Math.hypot(...d) || 1, alc = Math.max(ev.p?.alc || 0, ev.p?.tam || 0) / D.M_CASA || 4; A = [O[0] + d[0] / l * alc, O[1] + d[1] / l * alc]; esc = cl(alc * LADO / FIXOS[j], .7, 3); }
    let vx = A ? A[0] - O[0] : quem.dx || 1, vy = A ? A[1] - O[1] : quem.dy || 0; if (!A) { const [a, b] = D.gira(vx, vy); if (Math.abs(a - b) < .3) { const s = a + b >= 0 ? 1 : -1, r = D.desgira(.8 * s, .25 * s); vx = r[0]; vy = r[1]; } }
    const L = Math.hypot(vx, vy) || 1, ux = vx / L, uy = vy / L, dist = A && modo === 'livre' ? cl(L * LADO, 16, 420) : 58, area = F === 'area' && modo === 'livre', loc = (x, y) => [((x - O[0]) * ux + (y - O[1]) * uy) * LADO, (-(x - O[0]) * uy + (y - O[1]) * ux) * LADO];
    const P = { O: [-34, 0], A: [area ? -34 + dist - 16 : -34 + dist, 0] }; P.B = [P.A[0] + 30, -30]; P.C = [P.A[0] + 20, 25]; const T3 = alvos.slice(0, 3), usa = modo === 'fixo' ? 1 / esc : 1; T3.forEach((a, i) => { if (i || area || modo !== 'livre') { const [x, z] = loc(a.x, a.y); P['ABC'[i]] = [-34 + x * usa, z * usa]; } });
    const pc = pincel(); jogadas.push({ ev, el, j, t0: performance.now() - (extra.pula || 0) * 1000, O, ux, uy, P, kx: area ? -34 + dist : P.A[0] + 16, esc, quem, alvos: T3, pc, passo: -1, est: null, hO: D.nivel(...O), hA: A ? D.nivel(...A) : D.nivel(...O), J: efeito(el, j), dist, L, som: 0 }); return true;
  }
  // nuvem curta de fumaça, folhas, areia, tinta ou raio: Shunshin, clones e invocações
  const BAFO = { fumaca: ['#ffffff', '#ddddee', '#aaaabb'], folhas: ['#aacc66', '#669944', '#446633'], areia: ['#eeddbb', '#ccaa77', '#997755'], tinta: ['#666677', '#333344', '#111122'], raio: ['#ffffff', '#ffffcc', '#ffee77'], fogo: ['#ffee77', '#ff8833', '#cc3322'] };
  function nuvem(x, y, tipo) { if (jogadas.length > 9) return; const C = BAFO[tipo] || BAFO.fumaca, sm = Math.random() * 9, pc = pincel(); jogadas.push({ P: LUGAR, kx: K[0], t0: performance.now(), O: [x, y], ux: 1, uy: 0, esc: 1, quem: {}, alvos: [], pc, hO: D.nivel(x, y), hA: D.nivel(x, y), dist: 58, L: 1, dur: .95, solta(g, t) { for (let i = 0; i < 16; i++) { const a = i * 2.4 + sm, q = solta_(t / .35) * 14 * Math.sqrt((i + .5) / 16), Y = 3 + acaso(sm, i) * 22 + t * 9; fumo(g, -34 + Math.cos(a) * q, Y, Math.sin(a) * q + 2, (4 + 5 * acaso(sm, i + 20)) * solta_(t / .16), Math.max(.05, (t - .18) / .72), C, i); } if (tipo === 'raio' && t < .25) g.luz(-34, 0, 50, '#ffffaa', 1 - t * 4); } }); }
  let escuro = 0, claro = 0, treme = 0; const clones = [];
  const recolhe = n => { const g = jogadas[n]; jogadas.splice(n, 1); g.pc.V.limpa(); g.pc.V.envia(); g.pc.luz.forEach(m => m.visible = false); g.pc.g.visible = false; reserva.push(g.pc); };
  function anima(now, luzes) { try { passaJogadas(now, luzes); } catch (e) { console.warn('jutsu interrompido', e); while (jogadas.length) recolhe(0); poses.clear(); } }
  function passaJogadas(now, luzes) {
    poses.clear(); escuro = claro = treme = 0; clones.length = 0;
    for (let n = jogadas.length - 1; n >= 0; n--) { const g = jogadas[n], s = (now - g.t0) / 1000, D_ = g.dur || PREPARO + g.J.d + DESCANSO, V = g.pc.V; if (s > D_ || g.cena !== undefined && g.cena !== D.scene) { recolhe(n); continue; } g.cena = D.scene; g.pc.g.visible = true;
      const passo = Math.floor(s / PASSO), rx_ = dir.r[0] * g.ux + dir.r[1] * g.uy, rz = -dir.r[0] * g.uy + dir.r[1] * g.ux, chave = passo + '|' + rx_.toFixed(3) + '|' + rz.toFixed(3), px = g.O[0] * LADO + 34 * g.ux, pz = g.O[1] * LADO + 34 * g.uy;
      if (chave !== g.chave) { g.chave = chave; const g0 = [LUGAR.A, LUGAR.B, LUGAR.C, K[0]]; LUGAR.A = g.P.A; LUGAR.B = g.P.B; LUGAR.C = g.P.C; K[0] = g.kx; V.V.rx = rx_; V.V.rz = rz; V.mat.uniforms.anc.value.set(-34, 0, 0);
        const cab = [g.quem, ...g.alvos].map(q => q.cab || 22); while (cab.length < 4) cab.push(22); try { if (g.solta) { V.limpa(); V.apagado = true; g.solta(V, passo * PASSO); g.est = null; } else g.est = cenaJutsu(V, g.el, g.j, s, cab); } catch (e) { g.est = null; V.limpa(); console.warn('jutsu', g.el, g.j, e); } [LUGAR.A, LUGAR.B, LUGAR.C, K[0]] = g0;
        V.mat.uniforms.fim.value = V.apagado ? 1 : 0; assenta(g, V); V.envia(); }
      // encaixa na grade de pixels da tela
      const h0 = g.hO * NIVEL, [ax, ay] = D.prj(g.O[0], g.O[1]), fx = Math.round(ax) - ax, fy = Math.round(ay - g.hO * 8) - (ay - g.hO * 8); g.pc.g.position.set(px - G[0] + dir.r[0] * fx, h0 - fy * 2 / R3, pz - G[1] + dir.r[1] * fx); g.pc.g.rotation.y = -Math.atan2(g.uy, g.ux); g.pc.g.scale.set(1, 1, 1);
      const E = g.est; if (!E) { if (V.luzes.length) for (const l of V.luzes) { const [sx, sy] = D.prj(...g.O); luzes.push([sx, sy - g.hO * 8 - 8, l[2], cl(l[4])]); } continue; } escuro = Math.max(escuro, E.escuro); claro = Math.max(claro, E.claro); treme = Math.max(treme, E.treme);
      const mundo = (a, i) => { const ex = i ? g.alvos[i - 1] : g.quem, lx = (a.dx * g.esc), lz = a.dz * g.esc; return { dx: (lx * g.ux - lz * g.uy) / LADO, dy: (lx * g.uy + lz * g.ux) / LADO, an: a.an, i: a.i % ANIM[a.an].q.length, y: a.y, tom: a.tom, some: a.some, corte: a.corte ?? 1, pont: a.pont ?? 1, giro: a.giro, semSombra: a.semSombra, olha: (i ? -1 : 1) * (a.vira ? -1 : 1) > 0 ? [g.ux, g.uy] : [-g.ux, -g.uy], ex }; };
      if (g.quem.id && s < PREPARO + g.J.d) poses.set(g.quem.id, mundo(E.eu, 0)); g.alvos.forEach((a, i) => { const p = E.T[i]; if (a.id && a.id !== g.quem.id && (p.an !== 'parado' || p.tom || p.dx || p.dz || p.y || p.some)) { const m = mundo(p, i + 1); poses.set(a.id, m); } }); for (const c of E.clones) { const m = mundo(c, 0); m.dx += (((c.x + 34) * g.ux - c.z * g.uy) * g.esc) / LADO; m.dy += (((c.x + 34) * g.uy + c.z * g.ux) * g.esc) / LADO; clones.push([g.quem, m]); }
      g.pc.luz.forEach((m, i) => { const l = V.luzes[i]; m.visible = !!l; if (!l) return; const lx = (l[0] + 34) * g.esc - 34, X = g.O[0] + ((lx + 34) * g.ux - l[1] * g.esc * g.uy) / LADO, Y = g.O[1] + ((lx + 34) * g.uy + l[1] * g.esc * g.ux) / LADO, h = D.nivel(X, Y); m.position.set(lx, (h - g.hO) * NIVEL + .3 + i * .02, l[1] * g.esc); m.scale.setScalar(Math.round(l[2])); m.material.color.set(l[3]).convertLinearToSRGB(); m.material.opacity = cl(l[4]) * .55; const [sx, sy] = D.prj(X, Y); luzes.push([sx, sy - h * 8 - 8, Math.min(90, l[2] * 1.3), cl(l[4])]); });
    }
  }
  // estica os efeitos de alcance fixo e faz tudo acompanhar o relevo do mapa
  function assenta(g, V) {
    const p = V.p, e = g.esc, n = V.n, plano = D.plano(g.O[0], g.O[1], Math.max(g.L, 6) + 3), dh = (g.hA - g.hO) * NIVEL, comp = Math.max(1, g.dist), a34 = 34; const sobe = (x, z, chao) => { if (plano) return 0; if (!chao) return dh * cl((x + a34) / comp); const X = g.O[0] + ((x + a34) * g.ux - z * g.uy) / LADO, Y = g.O[1] + ((x + a34) * g.uy + z * g.ux) / LADO; return (D.nivel(X, Y) - g.hO) * NIVEL; };
    if (e !== 1 || !plano) for (let i = 0; i < n; i++) { const j = i * 3, c = V.k[i * 4 + 3] > 200; if (e !== 1) { p[j] = (p[j] + a34) * e - a34; p[j + 2] *= e; } p[j + 1] += sobe(p[j], p[j + 2], c); if (c && e !== 1) { V.d[i * 4] *= e; V.d[i * 4 + 1] *= e; V.d[i * 4 + 2] *= e; V.d[i * 4 + 3] *= e; } }
    const m = V.modelo; if (m.n && !plano) for (let i = 0; i < m.n; i++) m.p[i * 3 + 1] += sobe(m.p[i * 3], m.p[i * 3 + 2], true);
  }

  // ---------- invocações: os animais do Kuchiyose andando pelo mapa ----------
  const zoo = new Modelo(T, 1, 60000); zoo.malha.renderOrder = 3; S.add(zoo.malha); let zooT = 0;
  const ESP = { b_sapo: [.4, (M, t, a) => { const u = a ? (t * 1.8) % 1 : 0, q = Math.sin(u * Math.PI); M.y += q * 9; BICHO.sapo(M, t, { salto: q, agacha: a ? 1 - q : .35, papo: a ? 0 : .5 + .5 * Math.sin(t * 5) }); }], b_serpente: [.5, (M, t, a) => BICHO.cobra(M, t, { ergue: a ? 0 : .75, anda: a ? 1 : .3 })], b_lesma: [.4, (M, t, a) => BICHO.lesma(M, t, { ergue: a ? 0 : .4 })], b_lobo: [.5, (M, t, a) => BICHO.cao(M, t, { pelo: 'caramelo', anda: a ? 1 : 0 })],
    b_macaco: [.5, (M, t, a) => BICHO.macaco(M, t, { corre: a ? 1 : 0 })], b_tartaruga: [.5, (M, t, a) => BICHO.tartaruga(M, t, { anda: a ? 1 : 0 })], b_salamandra: [.4, (M, t, a) => BICHO.salamandra(M, t, { anda: a ? 1 : 0 })], b_doninha: [.35, (M, t, a) => BICHO.doninha(M, t, a ? { corre: 1 } : { pe: 1 })], b_marisco: [.4, (M, t) => BICHO.marisco(M, t, { abre: .25 + .2 * Math.sin(t * 1.4) })], b_tubarao: [.7, (M, t) => BICHO.tubarao(M, t, { nada: 1 })], b_aranha: [.42, (M, t, a) => BICHO.aranha(M, t, { anda: a ? 1 : 0 })],
    caogr0: [.85, (M, t, a) => BICHO.cao(M, t, { pelo: 'areia', guerra: 1, anda: a ? 1 : 0 })], caogr1: [.85, (M, t, a) => BICHO.cao(M, t, { pelo: 'malhado', guerra: 1, anda: a ? 1 : 0 })], caogr2: [.85, (M, t, a) => BICHO.cao(M, t, { pelo: 'breu', guerra: 1, anda: a ? 1 : 0 })] };
  const temBicho = v => v in ESP;
  function bicho(v, x, y, dx, dy, mv, id, voa = 0) { const q = ESP[v]; if (!q) return false; const t = zooT + (id % 97) * .37; let u = Math.atan2(dy, dx); zoo.em(x * LADO - G[0], D.nivel(x, y) * NIVEL + voa, y * LADO - G[1], u, 0, q[0]); try { q[1](zoo, t, mv); } catch (e) { return false; } const [px, py] = D.prj(x, y), h = D.nivel(x, y), w = Math.round(15 * q[0]) + 4, m = Math.max(2, Math.round(w * .42)); for (let j = -m; j <= m; j++) { const l = Math.round(w * Math.sqrt(1 - (j / (m + .5)) ** 2)); poe(9, Math.round(px) - l, Math.round(py - h * 8) + j, l * 2, 1, 0, 0, 1, 1, -1e4, -1e4, h, { lote: sombra2, cor: [.07, .07, .13, 1], alfa: .3, fr: .25 }); } return true; }
  // o Rashoumon que ficou em pé no mapa
  const portoes = new Map();
  function portaoZona(id, A, B, t0, now) { let q = portoes.get(id); if (!q) { const p = new Portao(T, 1), g = new T.Group(); g.add(p.malha); p.prepara(); g.traverse(m => { m.frustumCulled = false; m.renderOrder = 3; }); S.add(g); portoes.set(id, q = { p, g }); } const cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2, u = cl((now - t0) / 900), v = 1 - (1 - u) ** 3, L = Math.hypot(B[0] - A[0], B[1] - A[1]) * LADO, e = cl(L / LARG_PORTAO, .55, 1.4); let gx = B[1] - A[1], gy = -(B[0] - A[0]); const [a, b] = D.gira(gx, gy); if (a + b < 0) { gx = -gx; gy = -gy; } q.g.position.set(cx * LADO - G[0], D.nivel(cx, cy) * NIVEL, cy * LADO - G[1]); q.g.scale.setScalar(e); q.p.luz = claroU.value; q.p.estado = { x: 0, z: 0, y: -131 * (1 - v), gira: Math.atan2(gx, gy), brasa: .35 + .15 * Math.sin(now / 260), pont: 1, t: now / 1000 }; q.p.envia(); q.uso = frame; }

  // ---------- telas 2D da Mesa por cima do 3D, e a luz da noite ----------
  const mk = () => { const c = document.createElement('canvas'); return { c, g: c.getContext('2d', { willReadFrequently: true }), t: null, usado: false }; }, baixo = mk(), meio = mk(), cLuz = { d: new Uint8Array(4), t: null };
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mBaixo = new T.ShaderMaterial({ transparent: false, depthWrite: false, depthTest: true, depthFunc: T.GreaterDepth, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { t: { value: null }, luz: claroU }, vertexShader: 'varying vec2 v; void main(){ v = vec2(position.x * .5 + .5, .5 - position.y * .5); gl_Position = vec4(position.xy, 1., 1.); }', fragmentShader: 'uniform sampler2D t; uniform float luz; varying vec2 v; void main(){ vec4 c = texture2D(t, v); if (c.a < .004) discard; gl_FragColor = vec4(c.rgb * luz, c.a); }' });
  const qBaixo = new T.Mesh(tri, mBaixo); qBaixo.frustumCulled = false; qBaixo.renderOrder = 1; S.add(qBaixo);
  const lut = new Uint8Array(4096 * 12 * 4); D.LUTS.forEach((L, i) => lut.set(new Uint8Array(L.buffer), i * 4096 * 4)); const tLut = pix(new T.DataTexture(lut.slice(0, 4096 * 12 * 4), 4096, 12)); tLut.needsUpdate = true;
  const mFim = new T.ShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { cena: { value: null }, meio: { value: null }, lz: { value: null }, lut: { value: tLut }, dk: { value: 0 }, noite: { value: 0 }, gen: { value: 0 }, claro: { value: 0 }, temMeio: { value: 0 }, alto: { value: 1 } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `precision highp float; uniform sampler2D cena, meio, lz, lut; uniform float dk, noite, gen, claro, temMeio, alto; out vec4 o;
      float bay(ivec2 p){ int i = (p.x & 3) + (p.y & 3) * 4; float b[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.); return (b[i] + .5) / 16.; }
      vec3 tab(vec3 c, float l){ ivec3 q = ivec3(clamp(floor(c * 255. / 16.), 0., 15.)); return texelFetch(lut, ivec2(q.r * 256 + q.g * 16 + q.b, int(l)), 0).rgb; }
      void main(){ ivec2 p = ivec2(gl_FragCoord.xy), s = ivec2(p.x, int(alto) - 1 - p.y); vec4 c4 = texelFetch(cena, p, 0); vec3 c = c4.rgb; if (temMeio > .5) { vec4 m = texelFetch(meio, s, 0); c = c * (1. - m.a) + m.rgb; } c = mix(c, vec3(1.), claro);
        if (dk > .02 && c4.a > .4) { float sf = dk * 8., si = min(7., floor(sf)), f = sf - si, b = bay(s), L = noite > .5 ? texelFetch(lz, s, 0).r : 0., B0 = b < f ? si + 1. : si, l; if (L > 0.) { float v = L * dk; l = v < .5 ? (b < v * 2. ? 9. : B0) : (b < (v - .5) * 2. ? 10. : 9.); } else l = B0; c = tab(c, l); }
        if (gen > .5) c = tab(c, gen > 1.5 ? 11. : 0.); o = vec4(c, 1.); }` });
  const cFim = new T.Scene(), qFim = new T.Mesh(tri, mFim); qFim.frustumCulled = false; cFim.add(qFim); const camF = new T.Camera();
  function tamanho(w, h, z) { W = w; H = h; R.setSize(w, h, false); cv.style.width = w * z + 'px'; cv.style.height = h * z + 'px'; if (RT) RT.dispose(); RT = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true, generateMipmaps: false }); RT.texture.colorSpace = T.NoColorSpace; mFim.uniforms.cena.value = RT.texture; mFim.uniforms.alto.value = h;
    for (const q of [baixo, meio]) { q.c.width = w; q.c.height = h; q.g.imageSmoothingEnabled = false; if (q.t) q.t.dispose(); q.t = pix(new T.CanvasTexture(q.c)); q.t.premultiplyAlpha = true; } mBaixo.uniforms.t.value = baixo.t; mFim.uniforms.meio.value = meio.t; if (cLuz.t) cLuz.t.dispose(); cLuz.d = new Uint8Array(w * h); cLuz.t = new T.DataTexture(cLuz.d, w, h, T.RedFormat); cLuz.t.unpackAlignment = 1; pix(cLuz.t); cLuz.t.needsUpdate = true; mFim.uniforms.lz.value = cLuz.t; }

  // ---------- o quadro ----------
  let agora = 0; const m4 = new T.Matrix4(), c0 = new T.Color();
  function comeca(o) {      // o: { vl, vt, w, h, zoom, k, ang, fundo, now }
    agora = o.now; frame++; vl = o.vl; vt = o.vt; k = o.k; ang = o.ang; if (o.w !== W || o.h !== H || o.zoom !== comeca.z) { comeca.z = o.zoom; tamanho(o.w, o.h, o.zoom); }
    const c = Math.cos(ang), s = Math.sin(ang), r = [(c - s) * Math.SQRT1_2, -(s + c) * Math.SQRT1_2], t = [(c + s) * Math.SQRT1_2, (c - s) * Math.SQRT1_2]; dir = { r, t };      // r: direita da tela; t: na direção de quem olha
    const N = D.N, a = vl + W / 2, b = (vt + H / 2 - N * 8) * 2; G = [N / 2 * LADO + r[0] * a + t[0] * b, N / 2 * LADO + r[1] * a + t[1] * b]; const q = R3 / 2;
    m4.set(r[0], -t[0] * .5, t[0] * q, t[0] * q * FUNDO, 0, q, .5, .5 * FUNDO, r[1], -t[1] * .5, t[1] * q, t[1] * q * FUNDO, 0, 0, 0, 1); cam.matrixWorld.copy(m4); cam.matrixWorldInverse.copy(m4).invert(); cam.matrix.copy(m4); cam.left = -W / 2; cam.right = W / 2; cam.top = H / 2; cam.bottom = -H / 2; cam.updateProjectionMatrix(); cam.matrixWorldAutoUpdate = false;
    dcU.value = R3 * (vt + H / 2); mChao.uniforms.giro.value = k; vivoU.canto.value.set(vl, vt); vivoU.telaC.value.set(W, H); vivoU.rr.value.set(r[0], r[1]); vivoU.tt.value.set(t[0], t[1]); vivoU.desl.value.set(G[0], G[1]); vivoU.hora.value = Math.floor(o.now / 1000 * 12) / 12 % 7200; vivoU.chuva.value = o.chuva ? 1 : 0; vivoU.brilho.value = o.brilho || 0; vivoU.leve.value = o.leve ? 1 : 0; mChao.uniforms.qa.value = Math.floor(o.now / 140) % 8; mChao.uniforms.qe.value = Math.floor(o.now / 220) % 4; c0.set(o.fundo).convertLinearToSRGB(); opaco.n = vidro.n = sombra.n = sombra2.n = 0; rx = ry = rh = 0; sujo = false; zoo.limpa(); zooT = o.now / 1000; gasto = 0; if (cheiaA) { horta.clear(); fila.length = 0; ax = ay = ah = 0; cheiaA = false; gasto = -1e9; } if (semeada !== D.scene) { semeada = D.scene; fila.length = 0; semeia(nomesDaCena()); } adianta(4); obrasDoQuadro(fila.length ? 2 : 5); for (const q2 of [baixo, meio]) { q2.g.setTransform(1, 0, 0, 1, 0, 0); q2.g.globalAlpha = 1; q2.g.clearRect(0, 0, W, H); q2.usado = false; q2.g.setTransform(1, 0, 0, 1, -vl, -vt); }
    D.pages.forEach((p, i) => { if (i < 6) troca(i, p); });
  }
  function termina(o) {      // o: { dk, luz, noite, gen, livre }
    claroU.value = 1 - escuro * .55; for (const [id, q] of portoes) if (q.uso !== frame) { S.remove(q.g); portoes.delete(id); }
    for (const q of vultos.values()) q.m.visible = q.uso === frame;
    quedas.quadro({ G, now: agora, tela: [vl, vt, W, H], dir, sol: o.sol || 0, calmo: o.calmo, leve: o.leve });
    zoo.mat.uniforms.luz.value = claroU.value; for (const g of jogadas) { g.pc.V.portao.luz = g.pc.V.modelo.mat.uniforms.luz.value = 1 - escuro * .2; } zoo.envia(); LOTES.forEach(envia); for (const l of LOTES) { l.m.uniforms.tela.value.set(W, H); l.m.uniforms.vt.value = vt; } if (sujo) tRas.needsUpdate = true;
    qBaixo.visible = baixo.usado; if (baixo.usado) baixo.t.needsUpdate = true; mBaixo.depthTest = !o.livre; mBaixo.depthFunc = T.GreaterDepth; const u = mFim.uniforms; u.temMeio.value = meio.usado ? 1 : 0; if (meio.usado) meio.t.needsUpdate = true; u.dk.value = o.dk; u.noite.value = o.noite ? 1 : 0; if (o.noite) { cLuz.d.set(o.luz); cLuz.t.needsUpdate = true; } u.gen.value = o.gen || 0; u.claro.value = o.calmo ? 0 : claro * .8;
    R.setRenderTarget(RT); R.setClearColor(c0, 1); R.clear(true, true, false); R.render(S, cam); R.setRenderTarget(null); R.render(cFim, camF);
  }
  { const a = [pincel(), pincel()]; try { R.compile(S, cam); R.compile(cFim, camF); } catch (e) {} for (const q of a) { q.g.visible = false; reserva.push(q); } }      // já compila os efeitos, para o primeiro jutsu não engasgar
  return { arvore, temArvore, casa, temCasa, estatua, temEstatua, pertoDaQueda: (x, y) => quedas.perto(x, y), acende, clareia, nuvem, ocultos: new Map(), comeca, chao, termina, objeto, figura, poe, unidade, gente, gente2d, rascunho, ancora, ehParede, poeParedes, janela, jutsu, temJutsu, anima, poses, clones, bicho, temBicho, portaoZona, risco, baixo, meio, nomeDe, olha, get visiveis() { return visiveis; }, get treme() { return treme; }, get jogadas() { return jogadas; }, refazMapa() { limpaBlocos(); blocoCena = null; }, R, cv, get info() { return { opaco: opaco.n, vidro: vidro.n, sombra: sombra.n, fila: fila.length, mudas: horta.size, casas: lote_.size, filaC: filaC.size, altoC: hy + hh, altoArv: ay + ah, blocos: visiveis.length, tri: R.info.render.triangles }; } };
}
