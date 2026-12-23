// Cachoeiras: onde um rio cai 3 níveis ou mais em outra água, a parede de blocos dá lugar a uma queda 3D.
// A borda do rio (em degraus, casa por casa) vira uma curva suave. Dela saem: a corredeira antes da beirada, três lâminas de água
// que caem em arco, a espuma que ferve na base, as ondas do poço, a névoa, os respingos, as pedras das pontas e o arco-íris.
// Unidades: 1 = um pixel do mapa. Tudo se move pelo relógio do quadro, sem guardar estado.
import { Modelo } from './modelo.js';

export const QUEDA_MIN = 3;      // níveis de altura a partir dos quais uma parede de água vira cachoeira
const sorte = s => { let a = Math.imul(s | 0, 1540483477) ^ 0x9e3779b9; return () => { a = Math.imul(a ^ a >>> 15, 2246822519) + 0x6d2b79f5 | 0; return ((a ^ a >>> 14) >>> 0) / 4294967296; }; };
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

// ---------- a borda: procura os degraus, liga um no outro e alisa ----------
export function bordas({ N, HM, TM, isWater }) {
  const E = [];
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const i = x * N + y; if (!isWater(TM[i])) continue; const h = HM[i];
    for (const [u, v, p, q] of [[-1, 0, [x, y], [x, y + 1]], [0, -1, [x, y], [x + 1, y]], [1, 0, [x + 1, y], [x + 1, y + 1]], [0, 1, [x, y + 1], [x + 1, y + 1]]]) { const a = x + u, b = y + v; if (a < 0 || b < 0 || a >= N || b >= N) continue; const j = a * N + b; if (isWater(TM[j]) && h - HM[j] >= QUEDA_MIN) E.push({ p, q, n: [u, v], h, l: HM[j] }); } }
  const no = new Map(), ch = p => p[0] * 4096 + p[1]; for (const e of E) for (const p of [e.p, e.q]) { const k = ch(p); if (!no.has(k)) no.set(k, []); no.get(k).push(e); }
  const usada = new Set(), L = [];
  const segue = (e0, p0) => { const P = [p0], es = []; let e = e0, p = p0; while (e) { usada.add(e); es.push(e); p = ch(e.p) === ch(p) ? e.q : e.p; P.push(p); e = no.get(ch(p)).find(z => !usada.has(z)); } L.push({ P, es }); };
  for (const e of E) if (!usada.has(e)) { if (no.get(ch(e.p)).length === 1) segue(e, e.p); else if (no.get(ch(e.q)).length === 1) segue(e, e.q); }
  for (const e of E) if (!usada.has(e)) segue(e, e.p);
  return L.filter(c => c.es.length > 2).map(alisa);
}
function alisa({ P, es }) {
  const F = 4, R = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < F; j++) R.push([P[i][0] + (P[i + 1][0] - P[i][0]) * j / F, P[i][1] + (P[i + 1][1] - P[i][1]) * j / F]); R.push(P[P.length - 1]);
  const n = R.length, sg = Math.min(9, n / 6), r = Math.ceil(sg * 3), le = i => i < 0 ? [2 * R[0][0] - R[Math.min(n - 1, -i)][0], 2 * R[0][1] - R[Math.min(n - 1, -i)][1]] : i >= n ? [2 * R[n - 1][0] - R[Math.max(0, 2 * n - 2 - i)][0], 2 * R[n - 1][1] - R[Math.max(0, 2 * n - 2 - i)][1]] : R[i];
  let S = R.map((_, i) => { let a = 0, b = 0, w = 0; for (let j = -r; j <= r; j++) { const g = Math.exp(-j * j / (2 * sg * sg)), q = le(i + j); a += q[0] * g; b += q[1] * g; w += g; } return [a / w, b / w]; });
  // passo igual de um quarto de casa
  const ac = [0]; for (let i = 1; i < n; i++) ac.push(ac[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const T = ac[n - 1], m = Math.max(8, Math.round(T * 4)), C = []; for (let i = 0, k = 0; i <= m; i++) { const a = T * i / m; while (k < n - 2 && ac[k + 1] < a) k++; const u = cl((a - ac[k]) / (ac[k + 1] - ac[k] || 1)); C.push([S[k][0] + (S[k + 1][0] - S[k][0]) * u, S[k][1] + (S[k + 1][1] - S[k][1]) * u]); }
  const nn = [0, 0]; let lado = 0; const mei = es.map(e => [(e.p[0] + e.q[0]) / 2, (e.p[1] + e.q[1]) / 2, e.n]);
  const Q = C.map((c, i) => { const a = C[Math.max(0, i - 2)], b = C[Math.min(m, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: c[0], y: c[1], nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l, a: T * i / m, d: 0 }; });
  for (const [x, y, e] of mei) { let b = null, bd = 1e9; for (const q of Q) { const d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; b = q; } } lado += b.nx * e[0] + b.ny * e[1]; } if (lado < 0) for (const q of Q) { q.nx = -q.nx; q.ny = -q.ny; }
  // quanto os degraus passam da curva: a água começa logo depois do mais saliente ali perto
  const sal = Q.map(q => { let d = 0; for (const p of R) { const u = p[0] - q.x, v = p[1] - q.y; if (Math.abs(-u * q.ny + v * q.nx) < 1.1 && u * u + v * v < 9) d = Math.max(d, u * q.nx + v * q.ny); } return d; });
  Q.forEach((q, i) => { let s = 0, w = 0; for (let j = -6; j <= 6; j++) { const k = cl(i + j, 0, m); s += sal[k]; w++; } q.d = Math.min(1.9, s / w + .16); nn[0] += q.nx; nn[1] += q.ny; }); const ln = Math.hypot(...nn) || 1;
  return { Q, comp: T, h: Math.max(...es.map(e => e.h)), l: Math.min(...es.map(e => e.l)), n: [nn[0] / ln, nn[1] / ln], cx: Q[m >> 1].x, cy: Q[m >> 1].y };
}

const RUIDO = `
  float hh(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y * 3.7); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1., 0.)), f.x), mix(hh(i + vec2(0., 1.)), hh(i + vec2(1., 1.)), f.x), f.y); }
  float bay(vec2 p){ p = mod(floor(p), 4.); float a = mod(p.x + p.y, 2.), b = mod(floor(p.x / 2.) + floor(p.y / 2.), 2.); return (a * 8. + mod(p.y, 2.) * 4. + b * 2. + mod(floor(p.y / 2.), 2.) + .5) / 16.; }
  vec3 agua(float v, vec2 px){ float n = clamp(v, 0., .999) * 6., i = floor(n); i += step(bay(px), smoothstep(.3, .7, n - i)); return i < .5 ? vec3(.078, .275, .447) : i < 1.5 ? vec3(.114, .392, .596) : i < 2.5 ? vec3(.176, .533, .733) : i < 3.5 ? vec3(.322, .690, .824) : i < 4.5 ? vec3(.565, .835, .902) : i < 5.5 ? vec3(.812, .945, .957) : vec3(.992, 1., 1.); }`;

// ---------- o que desenha ----------
export function criaCachoeiras(T, S, D, { LADO, NIVEL, claroU }) {
  const tU = { value: 0 }, arcoU = { value: 0 }, calmoU = { value: 0 }; let cena = null, Q = [];
  const mat = (o, v, f) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: tU, luz: claroU, arco: arcoU, calmo: calmoU }, vertexShader: v, fragmentShader: f, ...o });

  // lâminas: q = (caminho na borda, tempo de queda, distância até a ponta, camada); u = quanto falta rio acima
  const mLamina = mat({}, `attribute vec4 q; attribute vec2 e; varying vec4 vq; varying vec2 ve; void main(){ vq = q; ve = e; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    `uniform float t, luz; varying vec4 vq; varying vec2 ve; ${RUIDO}
    void main(){ float a = floor(vq.x), q = vq.y, K = ve.y, cam = floor(vq.w + .5); vec2 px = gl_FragCoord.xy; float v;
      if (q < 0.) { float b = ve.x, s = vn(vec2(a / 2.3, b / 21. + t * 2.1)), g = vn(vec2(a / 9. + 40., b / 52. + t * 1.3)), perto = 1. - clamp(b / 92., 0., 1.), p3 = perto * perto * perto; float f = s * .72 + g * .34; if (cam > .5) discard;
        float corte = .93 - perto * .24; if (b > 38. + 22. * g && f < corte) discard; if (vq.z < 3. + 5. * s) discard; v = f > corte ? .4 + (f - corte) * 1.1 + p3 * .22 : .09 + p3 * .3 + g * .1; }
      else { float p = q * K, r1 = vn(vec2(a / 4.6 + cam * 31., p * 4.6 - t * 2.3)), r2 = vn(vec2(a / 2.1 + cam * 57., p * 8.5 - t * 3.4)), r3 = vn(vec2(a / 15. + cam * 13., p * 1.9 - t * 1.05)), fio = vn(vec2(a / 3.1 + cam * 71., p * .8 - t * .3)), f3 = q * q * q;
        if (vq.z < 2. + cam * 4. + 9. * r1 * (.5 + q)) discard; float lab = vn(vec2(a / 26. + 7., cam * 5.)) - .5;
        if (cam < .5) v = .1 + r1 * .3 + r3 * .22 + lab * .22 + f3 * .3 + (1. - smoothstep(0., .16, q)) * .3;
        else if (cam < 1.5) { float d = r1 * .42 + fio * .42 + r3 * .22 + f3 * .22; if (d < .53 + (1. - smoothstep(0., .1, q)) * .5) discard; v = .3 + (d - .53) * 1.25 + r2 * .2 + f3 * .22; }
        else { float d = r2 * .3 + fio * .5 + r3 * .26 + q * q * .24; if (d < .72 + (1. - smoothstep(.05, .3, q)) * .5) discard; v = .62 + (d - .72) * 1.3 + r1 * .22; } }
      gl_FragColor = vec4(agua(v, px) * luz, 1.); }`);

  // poço: q = (caminho, distância da base, distância até a ponta, força)
  const mPoco = mat({}, `attribute vec4 q; varying vec4 vq; void main(){ vq = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    `uniform float t, luz; varying vec4 vq; ${RUIDO}
    void main(){ float a = vq.x, w = vq.w, d = length(vec2(vq.y, vq.z * 1.5)), fora = step(-60., vq.z) * (1. - step(.5, step(vq.y, .01) * step(vq.z, -6.))); float n = vn(vec2(a / 11., d / 9. - t * 1.7)), g = vn(vec2(a / 27. + 9., d / 24. - t * .6)), m = vn(vec2(a / 4.5, d / 3.6 - t * 2.2)); float al = 46. * w, ferve = clamp(1. - d / al, 0., 1.) * fora;
      float resto = clamp(1. - d / (120. * w), 0., 1.) * fora, f = ferve * 1.05 + ((n - .5) * .9 + (g - .5) * .5 + (m - .5) * .5) * (.25 + .75 * resto) + resto * .12, v = -1.; if (f > .5) v = .62 + (f - .5) * .7; else if (f > .3) v = .44;
      else { float al2 = 230. * w, k = clamp(1. - d / al2, 0., 1.) * fora, c = fract((d + g * 34. + (n - .5) * 8.) / 25. - t * .42), l = .05 + .09 * k; if (k > .02 && c < l && n * .8 + m * .25 + k * .5 > .8) v = .36 + k * .36; }
      if (v < 0.) discard; gl_FragColor = vec4(agua(v, gl_FragCoord.xy) * luz, 1.); }`);

  // espuma: bolhas facetadas que nascem na base, sobem, abrem e se desfazem
  const mBolha = mat({}, `attribute vec4 b, s; attribute vec2 n; uniform float t; varying vec3 v; varying float vida, alto; void main(){ float l = fract(t * s.x + s.y); vida = l; float k = sin(3.14159 * min(1., l * 1.12)), z = s.z * (.3 + .85 * k); vec3 c = b.xyz + vec3(n.x, 0., n.y) * (l * s.w) + vec3(0., k * s.z * 1.05, 0.); float g = s.y * 40. + t * (s.y - .5) * 2., cg = cos(g), sg = sin(g); vec3 p = vec3(position.x * cg - position.z * sg, position.y * .82, position.x * sg + position.z * cg); alto = position.y; vec4 q = modelViewMatrix * vec4(c + p * z, 1.); v = q.xyz; gl_Position = projectionMatrix * q; }`,
    `uniform float luz; varying vec3 v; varying float vida, alto; ${RUIDO} void main(){ if (vida > .55 && bay(gl_FragCoord.xy) < (vida - .55) * 2.3) discard; float l = dot(normalize(cross(dFdx(v), dFdy(v))), normalize(vec3(-.55, .72, .42))) + alto * .12; vec3 c = l > .62 ? vec3(1.) : l > .2 ? vec3(.85, .957, .965) : l > -.15 ? vec3(.62, .85, .91) : vec3(.38, .69, .82); gl_FragColor = vec4(c * luz, 1.); }`);

  // névoa (tipo 0), respingos (tipo 1): quadrados virados para a câmera
  const mNevoa = mat({ transparent: true, depthWrite: false }, `attribute vec4 b, s; attribute vec3 n; uniform float t, calmo; varying vec2 u; varying float vida, sem; void main(){ float l = fract(t * s.x * (1. - calmo * .5) + s.y); vida = l; sem = s.y; u = position.xy; vec3 c = b.xyz + vec3(n.x, 0., n.y) * (l * s.w) + vec3(0., n.z * (1. - (1. - l) * (1. - l)), 0.); c.x += sin(t * .35 + s.y * 40.) * 7.; vec4 q = modelViewMatrix * vec4(c, 1.); q.xy += position.xy * s.z * (.55 + .75 * l); gl_Position = projectionMatrix * q; }`,
    `uniform float luz, t; varying vec2 u; varying float vida, sem; ${RUIDO} void main(){ float d = length(u), a = sin(3.14159 * vida) * (1. - d * d) * (.45 + .85 * vn(u * 2.6 + sem * 90. + vec2(0., -t * .35))); if (d > 1. || a * .9 < bay(gl_FragCoord.xy)) discard; gl_FragColor = vec4(mix(vec3(.70, .87, .93), vec3(.95, .99, 1.), step(.4, a)) * luz, .4); }`);
  const mGota = mat({}, `attribute vec4 b, s; attribute vec3 n; uniform float t; varying float vida; void main(){ float l = fract(t * s.x + s.y); vida = l; vec3 c = b.xyz + vec3(n.x, 0., n.y) * (l * s.w) + vec3(0., n.z * 4. * l * (1. - l), 0.); vec4 q = modelViewMatrix * vec4(c, 1.); q.xy = floor(q.xy) + (position.xy * .5 + .5) * s.z; gl_Position = projectionMatrix * q; }`,
    `uniform float luz; varying float vida; void main(){ gl_FragColor = vec4(mix(vec3(1.), vec3(.6, .85, .92), step(.55, vida)) * luz, 1.); }`);

  // arco-íris: sete faixas translúcidas, só com sol
  const mArco = mat({ transparent: true, depthWrite: false }, `uniform vec2 raio; varying vec2 u; void main(){ u = position.xy * raio.x * 1.1; vec4 q = modelViewMatrix * vec4(0., 0., 0., 1.); q.xy += u; q.z += raio.x * 1.6; gl_Position = projectionMatrix * q; }`,
    `uniform vec2 raio; uniform float arco, luz, t; varying vec2 u; ${RUIDO} void main(){ float r = (length(u) - raio.x) / raio.y + 1.; if (r < 0. || r > 1. || u.y < 0.) discard; float a = arco * smoothstep(0., .3, u.y / raio.x) * (.62 + .5 * vn(u / 19. + vec2(t * .12, 0.))) * smoothstep(0., .16, r) * smoothstep(1., .84, r); if (a * 1.15 < bay(gl_FragCoord.xy)) discard; float i = floor(r * 6.99);
      vec3 c = i < .5 ? vec3(.62, .45, .9) : i < 1.5 ? vec3(.4, .5, .95) : i < 2.5 ? vec3(.35, .75, .95) : i < 3.5 ? vec3(.45, .9, .55) : i < 4.5 ? vec3(1., .92, .45) : i < 5.5 ? vec3(1., .68, .35) : vec3(1., .42, .42); gl_FragColor = vec4(c * luz, .42); }`);

  const quad = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), bola = new T.IcosahedronGeometry(1, 1);
  const inst = (base, idx, B, Sx, Nn, tn) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', base); if (idx) g.setIndex(idx); g.instanceCount = B.length / 4; g.setAttribute('b', new T.InstancedBufferAttribute(new Float32Array(B), 4)); g.setAttribute('s', new T.InstancedBufferAttribute(new Float32Array(Sx), 4)); g.setAttribute('n', new T.InstancedBufferAttribute(new Float32Array(Nn), tn)); return g; };
  const malha = (G, g, m, ordem) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = ordem; G.add(o); return o; };

  function ergue(c) {
    const G = new T.Group(), H = (c.h - c.l) * NIVEL, topo = c.h * NIVEL, chao = c.l * NIVEL, porte = cl(H / 222, .35, 1.25), arre = LADO * (.35 + 1.15 * porte), K = Math.sqrt(H / 222), rnd = sorte(c.cx * 91 + c.cy * 17), L = c.comp * LADO, n = c.Q.length;
    const X = (q, d) => (q.x - c.cx) * LADO + q.nx * d, Z = (q, d) => (q.y - c.cy) * LADO + q.ny * d, ponta = q => Math.min(q.a, c.comp - q.a) * LADO, on = (a, s) => { const v = Math.sin(a * .061 + s * 2.1) * .5 + Math.sin(a * .137 + s * 5.3) * .32 + Math.sin(a * .29 + s) * .18; return v; };
    // lâminas
    { const P = [], A = [], E = [], I = [], ACIMA = 92, prof = [[-1, ACIMA], [-1, ACIMA * .6], [-1, ACIMA * .3], [-1, ACIMA * .1]]; for (let j = 0; j <= 22; j++) prof.push([j / 22, 0]);
      for (let cam = 0; cam < 3; cam++) { const b0 = P.length / 3; c.Q.forEach(q => { const a = q.a * LADO, e = ponta(q); for (const [u, up] of prof) { const s = Math.max(0, u), rel = on(a, cam) * 5.5 * porte * Math.min(1, s * 2.2) * Math.min(1, e / 24), d = q.d * LADO - up + arre * s + cam * (2.2 + 4.6 * s) * porte + rel; P.push(X(q, d), topo + (cam + 1) * .7 - (u > 0 ? H * u * u : 0) - (u >= 1 ? 2 : 0), Z(q, d)); A.push(a, u < 0 ? -1 : u, e, cam); E.push(up, K); } });
        const m = prof.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { if (cam && j < 4) continue; const k = b0 + i * m + j; I.push(k, k + 1, k + m + 1, k, k + m + 1, k + m); } }
      // a faixa que liga a corredeira à beirada não pode misturar os dois modos
      const g = new T.BufferGeometry(); for (const [k, v, t] of [['position', P, 3], ['q', A, 4], ['e', E, 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(v), t)); g.setIndex(I); malha(G, g, mLamina, 3); }
    // poço
    { const P = [], A = [], I = [], ext = 14, w = .45 + .6 * porte, D_ = [-14, 0, 8, 20, 40, 70, 110, 160, 230].map(v => v < 0 ? v : v * w), pts = []; const q0 = c.Q[0], q1 = c.Q[n - 1], pas = c.comp / (n - 1), t0 = [q0.ny, -q0.nx], sg = (c.Q[1].x - q0.x) * t0[0] + (c.Q[1].y - q0.y) * t0[1] > 0 ? 1 : -1;
      for (let i = ext; i > 0; i--) pts.push({ ...q0, x: q0.x - t0[0] * sg * pas * i, y: q0.y - t0[1] * sg * pas * i, a: -pas * i }); pts.push(...c.Q); const t1 = [q1.ny, -q1.nx]; for (let i = 1; i <= ext; i++) pts.push({ ...q1, x: q1.x + t1[0] * sg * pas * i, y: q1.y + t1[1] * sg * pas * i, a: c.comp + pas * i });
      for (const q of pts) for (const v of D_) { const d = q.d * LADO + arre + v; P.push(X(q, d), chao + .5, Z(q, d)); A.push(q.a * LADO, Math.max(0, v), Math.min(0, Math.min(q.a, c.comp - q.a) * LADO), w); }
      const m = D_.length; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < m - 1; j++) { const k = i * m + j; I.push(k, k + 1, k + m + 1, k, k + m + 1, k + m); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('q', new T.BufferAttribute(new Float32Array(A), 4)); g.setIndex(I); malha(G, g, mPoco, 1.2); }
    const em = (mg = 0) => { const q = c.Q[Math.round((mg + rnd() * (1 - 2 * mg)) * (n - 1))]; return q; };
    // espuma
    { const B = [], s = [], N_ = [], q_ = Math.round(L / 3.4 * (.7 + .5 * porte)); for (let i = 0; i < q_; i++) { const q = em(.01), d = q.d * LADO + arre + (rnd() * 13 - 4) * porte, z = (3.2 + rnd() * rnd() * 8.5) * (.5 + .55 * porte); B.push(X(q, d), chao - 1, Z(q, d), 0); s.push(.42 + rnd() * .4, rnd(), z, (10 + rnd() * 24) * porte); const v = (rnd() - .5) * .9; N_.push(q.nx - q.ny * v, q.ny + q.nx * v); } malha(G, inst(bola.getAttribute('position'), bola.index, B, s, N_, 2), mBolha, 3); }
    const bq = new T.BufferAttribute(quad, 3), iq = new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);
    // névoa
    let nev; { const B = [], s = [], N_ = [], q_ = Math.round(L / 5.5); for (let i = 0; i < q_; i++) { const q = em(), d = q.d * LADO + arre + (8 + rnd() * 40) * porte, alta = rnd() < .4; B.push(X(q, d), chao + 5 + rnd() * 8, Z(q, d), 0); s.push(.05 + rnd() * .06, rnd(), (alta ? 20 + rnd() * 22 : 26 + rnd() * 30) * (.45 + .6 * porte), (alta ? 14 : 46 + rnd() * 60) * porte); N_.push(q.nx, q.ny, (alta ? 50 + rnd() * 90 : 6 + rnd() * 26) * porte); } nev = malha(G, inst(bq, iq, B, s, N_, 3), mNevoa, 5); }
    // respingos da base e gotas soltas da beirada
    let got; { const B = [], s = [], N_ = [], q_ = Math.round(L / 4.5); for (let i = 0; i < q_; i++) { const q = em(), d = q.d * LADO + arre + rnd() * 8 * porte; B.push(X(q, d), chao + 1, Z(q, d), 0); s.push(.7 + rnd() * .8, rnd(), rnd() < .3 ? 2 : 1, (14 + rnd() * 40) * porte); N_.push(q.nx, q.ny, (9 + rnd() * 34) * porte); } got = malha(G, inst(bq, iq, B, s, N_, 3), mGota, 3); }
    // pedras molhadas nas pontas, em cima e embaixo, escondendo o encontro com o barranco
    const M = new Modelo(T, 1, 9000), PD = ['#7d788c', '#6b667c', '#5a556c'], MU = ['#6f9a48', '#557f3c']; M.mat.uniforms.luz = claroU;
    const pedra = (x, y, z, r, musgo) => { M.em(x, y, z, rnd() * 6.3, 0, 1); const a = PD[rnd() * 3 | 0], k = rnd() * 9; M.el(0, 0, 0, r * (.95 + rnd() * .4), r * (.68 + rnd() * .3), r * (.85 + rnd() * .3), a, { lados: 7, voltas: 4, p: (u, v, w) => musgo && v > .52 + .2 * Math.sin(u * 5 + w * 4 + k) ? MU[u + w > 0 ? 0 : 1] : null }); };
    for (const [q, s] of [[c.Q[0], -1], [c.Q[n - 1], 1]]) { const o = s < 0 ? c.Q[1] : c.Q[n - 2], tx = q.x - o.x, ty = q.y - o.y, l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, por = (fora, d, y, r, m) => pedra(X(q, d) + ux * fora, y, Z(q, d) + uy * fora, r, m), e = .45 + .6 * porte;
      por(5 * e, q.d * LADO - 2, topo + 2, 10 * e, 1); por(12 * e, q.d * LADO - 14 * e, topo + 2, 8 * e, 1); por(1, q.d * LADO + 7 * e, topo - 5 * e, 6 * e, 0);
      por(3 * e, q.d * LADO + arre - 4 * e, chao + 2, 13 * e, 1); por(-9 * e, q.d * LADO + arre + 7 * e, chao, 7.5 * e, 0); por(13 * e, q.d * LADO + arre + 9 * e, chao, 9 * e, 1); por(4 * e, q.d * LADO + arre + 20 * e, chao, 5 * e, 0); }
    M.envia(); M.malha.renderOrder = 3; G.add(M.malha);
    // arco-íris
    const mi = c.Q[n >> 1], mA = mArco.clone(); mA.uniforms = { ...mArco.uniforms, raio: { value: new T.Vector2(Math.min(L * .36, 40 + H * .55), 9 + 9 * porte) } }; const arc = malha(G, new T.BufferGeometry().setAttribute('position', bq).setIndex(iq), mA, 5.5); { const d = mi.d * LADO + arre + 52 * porte; arc.position.set(X(mi, d), chao + 4, Z(mi, d)); }
    S.add(G); return { c, G, nev, got, arc, M, arre, topo, chao, meio: L / 2 + 120 };
  }
  function limpa() { for (const q of Q) { S.remove(q.G); q.G.traverse(m => { if (m.geometry) m.geometry.dispose(); }); q.M.mat.dispose(); q.arc.material.dispose(); } Q = []; }
  return {
    // prepara as quedas do lugar atual
    lugar() { if (cena === D.scene) return; cena = D.scene; limpa(); try { Q = bordas(D).map(ergue); } catch (e) { console.warn('cachoeira', e); Q = []; } },
    // o = { G, now, tela: [vl, vt, W, H], dir, sol: 0..1, calmo, leve }
    quadro(o) { this.lugar(); if (!Q.length) return; tU.value = Math.floor(o.now / 1000 * 15) / 15 % 3600; calmoU.value = o.calmo ? 1 : 0; const [vl, vt, W, H] = o.tela;
      for (const q of Q) { const [x, y] = D.prj(q.c.cx, q.c.cy), yt = y - q.c.h * 8, yb = y - q.c.l * 8, r = q.meio; q.G.visible = !(x + r < vl || x - r > vl + W || yb + r * .5 + 120 < vt || yt - r * .5 - 60 > vt + H); if (!q.G.visible) continue; q.G.position.set(q.c.cx * LADO - o.G[0], 0, q.c.cy * LADO - o.G[1]);
        const fr = q.c.n[0] * o.dir.t[0] + q.c.n[1] * o.dir.t[1]; arcoU.value = o.sol * cl((fr - .55) * 3); q.arc.visible = arcoU.value > .05; q.got.visible = !o.calmo; q.nev.geometry.instanceCount = o.leve ? q.nev.geometry.getAttribute('b').count >> 1 : q.nev.geometry.getAttribute('b').count; } },
    perto(x, y) { this.lugar(); return Q.some(q => Math.hypot(q.c.cx - x, q.c.cy - y) < q.c.comp / 2 + 14); },
    longe(x, y) { this.lugar(); let d = 99; for (const q of Q) d = Math.min(d, Math.max(0, Math.hypot(q.c.cx - x, q.c.cy - y) - q.c.comp / 2)); return d; },      // casas até a cachoeira mais perto
    get lista() { return Q; }
  };
}
