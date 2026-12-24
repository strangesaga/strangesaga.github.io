// A moeda de cara ou coroa: preto fosco no fundo e a figura em folha holográfica de uma cor só, com a beirada marcada. Uma unidade é um centímetro.
import * as T from 'three';
import { tela, circ, caixaR, letreiro, ELEMENTOS, TAU } from './cartas.js';
import { TITULO } from './letras.js';

// cor é a folha; luz são os tons que aparecem nas bolinhas
export const MOEDA = { r: 1.9, t: .3 }, MOEDAS = [
  { id: 'kiba', n: 'Kiba', c: 'dourada', cor: '#d2941c', fundo: '#8a5206', luz: ['#ffe27a', '#fff3bd', '#ff9d2e', '#c9d94a'] },
  { id: 'akamaru', n: 'Akamaru', c: 'vermelha', cor: '#c0182a', fundo: '#6d0718', luz: ['#ff6a4a', '#ff9a5c', '#ff4f8a', '#a3123f'] },
  { id: 'pakkun', n: 'Pakkun', c: 'azul', cor: '#1a55c4', fundo: '#0c2a78', luz: ['#4fc3ff', '#7fe6f2', '#6a6bff', '#1a3ca8'] },
  { id: 'kurama', n: 'Kurama', c: 'laranja', cor: '#dd560e', fundo: '#8f2406', luz: ['#ffb03a', '#ffd95e', '#ff4326', '#c93a12'] },
  { id: 'anbu', n: 'Máscara ANBU', c: 'verde', cor: '#168052', fundo: '#074236', luz: ['#5fd07a', '#b6dc6a', '#2fb7b0', '#0f6a6a'] },
  { id: 'kunai', n: 'Kunai do Minato', c: 'roxa', cor: '#6c2bc0', fundo: '#34107e', luz: ['#c77bff', '#ff8be0', '#ffd75a', '#4a3be0'] },
];
const RF = .952, claro = '#fff', escuro = '#000';
// a máscara de cada lado: branco é folha, preto é fundo
const cara = (im, S) => { const c = tela(S, S), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, S, S); return c; };
const guarda = {}; function coroa(S) {
  if (guarda[S]) return guarda[S]; const c = guarda[S] = tela(S, S), g = c.getContext('2d', { willReadFrequently: true }), M = 384; g.scale(S / 768, S / 768); g.fillStyle = claro; g.fillRect(0, 0, 768, 768);
  // o disco preto do meio, com ondas na beirada
  g.fillStyle = escuro; circ(g, M, M, 336); g.fill(); g.save(); circ(g, M, M, 336); g.clip(); g.strokeStyle = claro; g.lineWidth = 5; for (let j = 0; j < 15; j++) for (let i = -1; i < 9; i++) { const x = i * 96 + (j & 1) * 48, y = j * 54 + 24; for (const r of [48, 31, 14]) { g.fillStyle = escuro; circ(g, x, y, r); if (r === 48) g.fill(); g.stroke(); } } g.restore(); g.fillStyle = claro; circ(g, M, M, 262); g.fill(); g.fillStyle = escuro; circ(g, M, M, 251); g.fill();
  // o cata-vento de cartas, uma por elemento
  const R = 172, y0 = 286, w = R * .62, h = R * .88, K = Object.keys(ELEMENTOS).filter(k => k !== 'ninpou'); g.save(); g.translate(M, y0); for (const passo of [0, 1]) K.forEach((k, i) => { if (passo && i) return; g.save(); g.rotate(i * TAU / 5); g.translate(0, -R * .56); g.rotate(.3); if (passo) { g.beginPath(); g.rect(-w, -h, w * 1.02, h * 2); g.clip(); } g.fillStyle = escuro; caixaR(g, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 17); g.fill(); g.fillStyle = claro; caixaR(g, -w / 2, -h / 2, w, h, 11); g.fill(); g.fillStyle = escuro; g.font = `400 ${R * .5}px ${TITULO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ELEMENTOS[k].k, 0, 3); g.restore(); }); g.fillStyle = escuro; circ(g, 0, 0, 38); g.fill(); g.fillStyle = claro; circ(g, 0, 0, 28); g.fill(); g.restore();
  // a faixa com o nome
  g.fillStyle = escuro; g.beginPath(); g.rect(0, 432, 768, 198); g.fill(); g.fillStyle = claro; g.fillRect(0, 442, 768, 178); g.fillStyle = escuro; g.fillRect(0, 453, 768, 156);
  letreiro(g, M - 225, 462, 450, { cor: claro, traco: escuro, selo: claro }); return c;
}
// a folha: bolinhas de luz sobre a cor; a segunda tela guarda a hora em que cada uma acende
function folha(q, S) {
  const a = tela(S, S), b = tela(S, S), g = a.getContext('2d', { willReadFrequently: true }), f = b.getContext('2d', { willReadFrequently: true }); let s = 7; const al = () => (s = s * 16807 % 2147483647) / 2147483647; g.fillStyle = q.cor; g.fillRect(0, 0, S, S); f.fillStyle = '#808080'; f.fillRect(0, 0, S, S);
  // primeiro as manchas grandes, claras e fundas, e por cima as bolinhas, de miolo macio
  for (let i = 0; i < 14; i++) { const x = al() * S, y = al() * S, r = S * (.16 + al() * .22), d = g.createRadialGradient(x, y, 0, x, y, r), k = i & 1 ? q.luz[(i >> 1) % 4] : q.fundo; d.addColorStop(0, k + (i & 1 ? '70' : 'b0')); d.addColorStop(1, k + '00'); g.fillStyle = d; g.fillRect(0, 0, S, S); }
  for (let i = 0; i < 300; i++) { const x = al() * S, y = al() * S, r = S * (.022 + al() * .036), k = al() < .3 ? q.fundo : q.luz[al() * 4 | 0], fase = al() * 255 | 0, d = g.createRadialGradient(x, y, 0, x, y, r), oco = al() < .45; d.addColorStop(0, k + (oco ? '18' : '66')); d.addColorStop(.55, k + (oco ? '30' : '58')); d.addColorStop(.86, k + '70'); d.addColorStop(1, k + '00'); g.globalAlpha = .4 + al() * .5; g.fillStyle = d; circ(g, x, y, r); g.fill(); const e = f.createRadialGradient(x, y, r * .6, x, y, r), t = `${fase},${fase},${fase}`; e.addColorStop(0, `rgba(${t},.75)`); e.addColorStop(1, `rgba(${t},0)`); f.fillStyle = e; circ(f, x, y, r); f.fill(); } g.globalAlpha = 1; return [a, b];
}
const dado = (a, S, an, srgb) => { const t = new T.DataTexture(a, S, S, T.RGBAFormat); if (srgb) t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = an; t.needsUpdate = true; return t; };
// da máscara saem as três texturas: a cor, a inclinação (só na beirada das formas) e o que brilha
function cunha(c, [fa, fb], S, an) {
  const n = S * S, px = x => x.getContext('2d').getImageData(0, 0, S, S).data, d = px(c), A = px(fa), B = px(fb); let h = new Float32Array(n); for (let i = 0; i < n; i++) h[i] = d[i * 4] / 255; const m = h.slice(), borra = (a, r) => { const p = r * 2 + 1; for (const [u, v] of [[1, S], [S, 1]]) { const o = new Float32Array(n); for (let j = 0; j < S; j++) { let s = 0; const k = j * v; for (let i = -r; i <= r; i++) s += a[k + Math.min(S - 1, Math.max(0, i)) * u]; for (let i = 0; i < S; i++) { o[k + i * u] = s / p; s += a[k + Math.min(S - 1, i + r + 1) * u] - a[k + Math.max(0, i - r) * u]; } } a = o; } return a; };
  h = borra(borra(h, 1), S > 900 ? 3 : 2); const C = new Uint8Array(n * 4), N = new Uint8Array(n * 4), P = new Uint8Array(n * 4), f = S / 1024 * 11; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, k = ((S - 1 - y) * S + x) * 4, dx = (h[y * S + Math.min(S - 1, x + 1)] - h[y * S + Math.max(0, x - 1)]) * f, dy = (h[Math.min(S - 1, y + 1) * S + x] - h[Math.max(0, y - 1) * S + x]) * f, l = 1 / Math.hypot(dx, dy, 1), t = Math.min(1, Math.max(0, (m[i] - .34) / .32)), be = Math.min(1, Math.hypot(dx, dy) * 1.1);
    N[k] = (-dx * l * .5 + .5) * 255; N[k + 1] = (dy * l * .5 + .5) * 255; N[k + 2] = (l * .5 + .5) * 255; N[k + 3] = 255; C[k] = 13 + (A[i * 4] - 13) * t; C[k + 1] = 12 + (A[i * 4 + 1] - 12) * t; C[k + 2] = 15 + (A[i * 4 + 2] - 15) * t; C[k + 3] = 255; P[k] = B[i * 4]; P[k + 1] = (.6 - .3 * t - .24 * be * (1 - t)) * 255; P[k + 2] = Math.max(t, 0) * .92 * 255; P[k + 3] = 255; }
  return [dado(C, S, an, 1), dado(N, S, an), dado(P, S, an)];
}
// giro é a peça de dentro: é ela que roda no ar, enquanto g fica onde a mão está. ims: as camadas, por nome
export function criaMoeda(env, ims, { an = 8, id = 'kiba', S = 1024 } = {}) {
  const q = MOEDAS.find(m => m.id === id && ims[m.id]) || MOEDAS[0], { r: R, t } = MOEDA, g = new T.Group(), giro = new T.Group(), lixo = [], L = x => (lixo.push(x), x), h = t / 2; g.add(giro);
  const lado = L(new T.MeshStandardMaterial({ color: q.cor, metalness: .92, roughness: .3, envMap: env, envMapIntensity: 1.25, side: T.DoubleSide })), p = [[RF - .004, -.012]]; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push([.965 + Math.sin(a) * .035, -.066 + Math.cos(a) * .066]); } const perfil = [...p.map(([a, b]) => new T.Vector2(a * R, h + b)), ...p.slice().reverse().map(([a, b]) => new T.Vector2(a * R, -h - b))], aro = new T.Mesh(L(new T.LatheGeometry(perfil, 128)), lado); aro.rotation.x = Math.PI / 2; giro.add(aro);
  const GC = L(new T.CircleGeometry(R * RF, 96)), F = folha(q, S), P = { g, giro, id: q.id };
  [cara(ims[q.id], S), coroa(S)].forEach((c, i) => {
    const [cor, nm, pt] = cunha(c, F, S, an).map(L), m = L(new T.MeshStandardMaterial({ map: cor, normalMap: nm, roughnessMap: pt, metalnessMap: pt, roughness: 1, metalness: 1, envMap: env, envMapIntensity: 1.15 }));
    // cada bolinha acende numa inclinação diferente: é isso que faz a folha piscar quando a moeda gira
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec4 fo = texture2D(roughnessMap, vMapUv); vec3 vv = normalize(vViewPosition), nn = normalize(vNormal); float incl = dot(nn.xy, vec2(3.1, 4.3)) + dot(vv.xy, vec2(9., 7.)) + vMapUv.x * 2.2 + vMapUv.y * 1.3, ac = .5 + .5 * sin(incl * 2.6 + fo.r * 6.283); diffuseColor.rgb *= mix(1., .5 + .8 * ac * ac, fo.b); diffuseColor.rgb += fo.b * .05 * pow(ac, 6.); }`); }; m.customProgramCacheKey = () => 'moeda2';
    const f = new T.Mesh(GC, m); f.position.z = (i ? -1 : 1) * (h - .012 * 1); if (i) f.rotation.y = Math.PI; giro.add(f);
  }); P.sombra = v => giro.traverse(m => { if (m.isMesh) m.castShadow = v; }); P.fim = () => lixo.forEach(x => x.dispose()); return P;
}
