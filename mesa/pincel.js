// Pintura japonesa em 3D: aquarela em três tons, contorno de nanquim com espessura de pincel e formas de borda macia.
// Tudo aqui trabalha direto em sRGB: a tela da cozinha não converte cores, e a cena principal da mesa não é tocada.
import * as T from 'three';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, suave = u => (u = cl(u), u * u * (3 - 2 * u)), TAU = Math.PI * 2;
export const rgb = h => { const n = parseInt(h.slice(1), 16); return V((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
export const mistura = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + [p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, p.z + (q.z - p.z) * t].map(v => Math.round(cl(v) * 255).toString(16).padStart(2, '0')).join(''); };
export const sorte = s => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// ---------- o que todos os materiais dividem: luz do céu, luz do fogo, névoa e o tempo do traço ----------
export const LUZ = { uT: { value: 0 }, uTr: { value: 0 }, luzD: { value: V(-.5, .74, .45).normalize() }, luzC: { value: V(1, 1, 1) }, somC: { value: rgb('#4a4a7c') }, fogoP: { value: V(0, .6, 0) }, fogoC: { value: rgb('#ffb066') }, fogoF: { value: 1 }, nevC: { value: rgb('#d9cdb8') }, nevA: { value: 14 }, nevB: { value: 30 }, tintaC: { value: rgb('#2a2130') } };

export const RUIDO = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return vn(p) * .52 + vn(p * 2.03 + 7.1) * .3 + vn(p * 4.1 + 3.7) * .18; }`;
const VERT = `${RUIDO}
uniform float treme, sem, esp, uTr; varying vec3 vN, vP, vO; varying vec2 vU;
#ifdef COM_COR
attribute vec3 tom; varying vec3 vT;
#endif
void main(){ vec3 p = position, n = normalize(normal); vU = uv; vO = position;
  #ifdef COM_COR
  vT = tom;
  #endif
  mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
  M = modelMatrix * instanceMatrix; vO += instanceMatrix[3].xyz * 1.7;
  #endif
  p += n * (vn(vO * 1.9 + sem) - .5) * treme;
  vec4 w = M * vec4(p, 1.); vec3 N = normalize(mat3(M) * n);
  #ifdef CONTORNO
  float d = length(cameraPosition - w.xyz); w.xyz += N * esp * d * .1 * (.45 + 1.1 * vn(vO * 2.6 + sem + uTr * 5.));
  #endif
  vN = N; vP = w.xyz; vO += sem; gl_Position = projectionMatrix * viewMatrix * w; }`;
const MORD = `uniform vec4 mord[4]; uniform float nm, chaoM; bool mordido(vec3 p, float f){ if (nm < .5 || p.y < chaoM) return false; float g = vn(p * 9.) * .16 - .08; for (int i = 0; i < 4; i++) if (float(i) < nm && distance(p, mord[i].xyz) < mord[i].w * (f + g)) return true; return false; }`;
const FRAG = `${RUIDO}${MORD}
uniform vec3 cor, corS, corL, luzD, luzC, somC, fogoP, fogoC, nevC, tintaC, brC; uniform float fogoF, nevA, nevB, esc, bril, borda, op, proprio, pap; varying vec3 vN, vP, vO; varying vec2 vU;
#ifdef COM_MAPA
uniform sampler2D mapa;
#endif
#ifdef COM_COR
varying vec3 vT;
#endif
void main(){ if (mordido(vP, 1.)) discard; vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float gr = fb(vO * esc), gf = vn(vO * esc * 7.); if (nm > .5 && !gl_FrontFacing) { vec3 d = mix(cor, vec3(1., .93, .80), .55); d *= .86 + .2 * gr; gl_FragColor = vec4(mix(d, d * fogoC * 1.1, .15), op); return; }
  vec3 b = cor, s = corS, l = corL;
  #ifdef COM_MAPA
  vec4 m = texture2D(mapa, vU); if (m.a < .4) discard; b *= m.rgb; s *= m.rgb; l *= m.rgb;
  #endif
  #ifdef COM_COR
  b = vT; s = mix(vT * vec3(.62, .58, .74), somC, .22); l = mix(vT, vec3(1., .97, .88), .42);
  #endif
  float d = dot(N, luzD) * .5 + .5 + (gr - .5) * .2;
  vec3 c = mix(s, b, smoothstep(.36, .5, d)); c = mix(c, l, smoothstep(.76, .86, d) * .85);
  c *= 1. - .09 * exp(-pow((d - .43) / .045, 2.));                         // o pigmento junta na beirada da mancha
  c *= luzC;
  vec3 F = fogoP - vP; float fd = length(F); F /= fd; float f = (dot(N, F) * .55 + .45) * fogoF / (.55 + fd * fd * .16); f = smoothstep(.1, .95, f + (gr - .5) * .24);
  c = mix(c, c * fogoC * 1.28 + fogoC * .13, f * (1. - proprio));
  vec3 H = normalize(luzD + V); float e = pow(max(0., dot(N, H)), 34.); c = mix(c, brC, smoothstep(.32, .5, e + (gr - .5) * .2) * bril);
  float r = 1. - max(0., dot(N, V)); c = mix(c, tintaC, smoothstep(.66, .98, r + (gr - .5) * .3) * borda);
  c *= .93 + gr * .1 + gf * .045;
  if (pap > .001) { float lm = dot(c, vec3(.35, .5, .15)); c = mix(c, mix(vec3(.78, .70, .58), vec3(.985, .95, .87), smoothstep(.12, .72, lm)), clamp(pap * 1.7 - gr * .7, 0., 1.)); }
  c = mix(c, nevC, smoothstep(nevA, nevB, length(cameraPosition - vP)));
  gl_FragColor = vec4(c, op); }`;
const FRAGC = `${RUIDO}${MORD}
uniform vec3 corC, nevC, fogoP, fogoC; uniform float nevA, nevB, fogoF; varying vec3 vN, vP, vO;
void main(){ if (mordido(vP, .97)) discard; float g = fb(vO * 3.1); vec3 c = mix(corC, corC * 1.5 + .06, smoothstep(.5, .85, g)); float fd = length(fogoP - vP); c = mix(c, c + fogoC * .16, fogoF / (1. + fd * fd * .3));
  c = mix(c, nevC, smoothstep(nevA, nevB, length(cameraPosition - vP))); gl_FragColor = vec4(c, 1.); }`;

const NADA = [0, 1, 2, 3].map(() => new T.Vector4());
// uma tinta: a cor do meio, com sombra puxada para o índigo e luz puxada para o creme
export function tinta(cor, o = {}) {
  const m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: o.dois ? T.DoubleSide : T.FrontSide, transparent: !!o.op, defines: Object.assign({}, o.mapa ? { COM_MAPA: 1 } : {}, o.porVertice ? { COM_COR: 1 } : {}),
    uniforms: Object.assign({}, LUZ, { cor: { value: rgb(cor) }, corS: { value: rgb(o.sombra || mistura(mistura(cor, '#2c2a58', .42), '#000000', .06)) }, corL: { value: rgb(o.luz || mistura(cor, '#fff4da', .46)) }, esc: { value: o.esc || 1.6 }, treme: { value: o.treme == null ? .03 : o.treme }, sem: { value: o.sem || 0 }, esp: { value: 0 },
      bril: { value: o.brilho || 0 }, brC: { value: rgb(o.brCor || '#fffaf0') }, borda: { value: o.borda == null ? .34 : o.borda }, op: { value: o.op || 1 }, proprio: { value: o.proprio || 0 }, pap: { value: 0 }, mord: { value: NADA }, nm: { value: 0 }, chaoM: { value: -99 } }, o.mapa ? { mapa: { value: o.mapa } } : {}) });
  m.userData.o = o; return m;
}
// o contorno: a mesma forma, um pouco maior, vista por dentro; a espessura varia como a de um pincel
export function nanquim(o = {}) {
  return new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAGC, side: T.BackSide, defines: { CONTORNO: 1 },
    uniforms: Object.assign({}, LUZ, { treme: { value: o.treme == null ? .03 : o.treme }, sem: { value: o.sem || 0 }, esp: { value: o.esp || .022 }, corC: { value: rgb(o.cor || '#2f2430') }, mord: { value: NADA }, nm: { value: 0 }, chaoM: { value: -99 } }) });
}
// peça pronta: forma + tinta + contorno
export function peca(g, cor, o = {}) {
  const m = typeof cor === 'string' ? tinta(cor, o) : cor, p = new T.Mesh(g, m);
  if (o.traco !== 0) { const c = new T.Mesh(g, nanquim({ treme: m.uniforms.treme.value, sem: m.uniforms.sem.value, esp: .022 * (o.traco || 1), cor: o.tracoCor })); c.name = 'traco'; p.add(c); }
  if (o.em) p.position.set(...o.em); if (o.gira) p.rotation.set(...o.gira); if (o.escala) p.scale.setScalar(o.escala); return p;
}
export function varias(g, cor, L, o = {}) {      // muitas iguais: uma lista de matrizes
  const m = typeof cor === 'string' ? tinta(cor, o) : cor, grp = new T.Group(), a = new T.InstancedMesh(g, m, L.length); L.forEach((q, i) => a.setMatrixAt(i, q)); a.frustumCulled = false; grp.add(a); grp.userData.i = a;
  if (o.traco !== 0) { const c = new T.InstancedMesh(g, nanquim({ treme: m.uniforms.treme.value, sem: m.uniforms.sem.value, esp: .022 * (o.traco || 1), cor: o.tracoCor }), L.length); c.instanceMatrix = a.instanceMatrix; c.frustumCulled = false; c.name = 'traco'; grp.add(c); } return grp;
}
const _o = new T.Object3D(); export const matriz = (p, r, e) => { _o.position.set(...p); _o.rotation.set(...(r || [0, 0, 0])); if (Array.isArray(e)) _o.scale.set(...e); else _o.scale.setScalar(e == null ? 1 : e); _o.updateMatrix(); return _o.matrix.clone(); };

// ---------- formas ----------
// normais macias mesmo onde a forma tem vértices repetidos: sem isso o contorno abre nas emendas
export function macia(g) {
  const P = g.attributes.position, I = g.index, n = I ? I.count : P.count, ac = new Map(), k = i => `${Math.round(P.getX(i) * 2e3)},${Math.round(P.getY(i) * 2e3)},${Math.round(P.getZ(i) * 2e3)}`, a = V(), b = V(), c = V(), K = Array.from({ length: P.count }, (_, i) => k(i));
  for (let i = 0; i < n; i += 3) { const [x, y, z] = [0, 1, 2].map(j => I ? I.getX(i + j) : i + j); a.fromBufferAttribute(P, x); b.fromBufferAttribute(P, y); c.fromBufferAttribute(P, z); b.sub(a); c.sub(a); b.cross(c); for (const q of [x, y, z]) { const v = ac.get(K[q]); if (v) v.add(b); else ac.set(K[q], b.clone()); } }
  const N = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const v = ac.get(K[i]) || V(0, 1, 0); a.copy(v).normalize(); N.set([a.x, a.y, a.z], i * 3); } g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
}
export function torno(pts, seg = 40, det = 5) {      // perfil [raio, altura] alisado por curva
  const c = new T.SplineCurve(pts.map(p => new T.Vector2(Math.max(0, p[0]), p[1]))), L = c.getPoints(pts.length * det).map(p => new T.Vector2(Math.max(0, p.x), p.y)); return macia(new T.LatheGeometry(L, seg));
}
export function caixa(w, h, d, r = .08, s = 3) {
  const n = s * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, m = .5 / n, q = V(); r = Math.min(r, w / 2, h / 2, d / 2); const B = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); q.set(x - Math.sign(x) * m, y - Math.sign(y) * m, z - Math.sign(z) * m).normalize(); P.setXYZ(i, B[0] * Math.sign(x) + q.x * r, B[1] * Math.sign(y) + q.y * r, B[2] * Math.sign(z) + q.z * r); N.setXYZ(i, q.x, q.y, q.z); } return g;
}
const R1 = sorte('pedras'), TAB = Array.from({ length: 512 }, () => R1()), rd3 = (x, y, z) => { const f = (a, b, c) => TAB[(a * 73 ^ b * 151 ^ c * 283) & 511], X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = suave(x - X), v = suave(y - Y), w = suave(z - Z); return mix(mix(mix(f(X, Y, Z), f(X + 1, Y, Z), u), mix(f(X, Y + 1, Z), f(X + 1, Y + 1, Z), u), v), mix(mix(f(X, Y, Z + 1), f(X + 1, Y, Z + 1), u), mix(f(X, Y + 1, Z + 1), f(X + 1, Y + 1, Z + 1), u), v), w); };
export { rd3 };
export function bola(r, amp = 0, sem = 0, e = [1, 1, 1], a = 24, b = 16) {      // esfera, com barriga e irregularidade
  const g = new T.SphereGeometry(r, a, b), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (rd3(x / r * 1.3 + sem, y / r * 1.3 + 9, z / r * 1.3 + 5) - .5) * amp * 2; P.setXYZ(i, x * k * e[0], y * k * e[1], z * k * e[2]); } return macia(g);
}
export function deforma(g, f) { const P = g.attributes.position, q = V(); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); f(q); P.setXYZ(i, q.x, q.y, q.z); } return macia(g); }
export function cano(pts, raio, rad = 9, seg = 40, fecha = true) {      // tubo por uma curva, com raio que muda pelo caminho
  const c = new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p))), F = c.computeFrenetFrames(seg, false), p = [], ix = [], uv = [], R = typeof raio === 'function' ? raio : () => raio;
  for (let i = 0; i <= seg; i++) { const o = c.getPointAt(i / seg), r = Math.max(.0005, R(i / seg) || 0); for (let j = 0; j <= rad; j++) { const a = j / rad * TAU, cs = Math.cos(a) * r, sn = Math.sin(a) * r; p.push(o.x + F.normals[i].x * cs + F.binormals[i].x * sn, o.y + F.normals[i].y * cs + F.binormals[i].y * sn, o.z + F.normals[i].z * cs + F.binormals[i].z * sn); uv.push(j / rad, i / seg); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  if (fecha) for (const [i, s] of [[0, 1], [seg, -1]]) { const o = c.getPointAt(i / seg), k = p.length / 3; p.push(o.x, o.y, o.z); uv.push(.5, .5); for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j; if (s > 0) ix.push(k, a + 1, a); else ix.push(k, a, a + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return macia(g);
}
export function placa(forma, alt, bis = .03, seg = 5) { const g = new T.ExtrudeGeometry(forma, { depth: Math.max(.001, alt - bis * 2), bevelEnabled: true, bevelSize: bis, bevelThickness: bis, bevelSegments: 3, curveSegments: seg * 2 }); g.translate(0, 0, bis); return macia(g); }
export const flor = (n, r, r2 = .72) => { const s = new T.Shape(); for (let i = 0; i <= n * 10; i++) { const a = i / (n * 10) * TAU, k = r * (r2 + (1 - r2) * Math.pow(Math.abs(Math.cos(a * n / 2)), .55)); i ? s.lineTo(Math.sin(a) * k, Math.cos(a) * k) : s.moveTo(Math.sin(a) * k, Math.cos(a) * k); } return s; };
// junta formas pintadas por vértice numa malha só (cada item: [forma, cor, matriz])
export function junta(L) {
  const p = [], n = [], t = [], u = [], ix = []; const q = V(), nm = new T.Matrix3();
  for (const [g, cor, M] of L) { const b = p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = rgb(cor); if (M) nm.getNormalMatrix(M); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); if (M) q.applyMatrix4(M); p.push(q.x, q.y, q.z); q.fromBufferAttribute(N, i); if (M) q.applyMatrix3(nm).normalize(); n.push(q.x, q.y, q.z); t.push(C.x, C.y, C.z); u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
    if (g.index) for (let i = 0; i < g.index.count; i++) ix.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) ix.push(b + i); }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['tom', t, 3], ['uv', u, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); g.setIndex(ix); return g;
}
export const pecas = (L, o = {}) => peca(junta(L), tinta('#ffffff', Object.assign({ porVertice: 1 }, o)), o);

// ---------- pincel no papel (texturas) ----------
export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function textura(c, o = {}) { const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; if (o.repete) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repete, o.repete); } return t; }
const _rgba = (h, a) => { const c = rgb(h); return `rgba(${Math.round(c.x * 255)},${Math.round(c.y * 255)},${Math.round(c.z * 255)},${a})`; };
export { _rgba as rgba };
// uma pincelada: várias cerdas por uma curva, com pressão que cresce e some
export function pincelada(g, pts, larg, cor, o = {}) {
  const rnd = o.rnd || Math.random, c = new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0))), n = Math.max(12, Math.round(c.getLength() / (o.passo || 5))), P = c.getPoints(n), press = o.press || (t => Math.sin(Math.PI * Math.min(1, t * 1.15 + .06)) ** .55), cer = o.cerdas || Math.max(5, Math.round(larg / 2.2)), alfa = o.alfa == null ? .5 : o.alfa; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = 0; k < cer; k++) { const u = cer > 1 ? k / (cer - 1) * 2 - 1 : 0, seco = rnd(), ini = Math.floor(rnd() * n * .06), fim = n - Math.floor(rnd() * n * (o.seco || .12)); g.strokeStyle = _rgba(cor, alfa * (.45 + .55 * rnd())); g.lineWidth = larg / cer * (1.5 + rnd() * 1.3); g.beginPath(); let on = false;
    for (let i = ini; i <= fim; i++) { const a = P[i], b = P[Math.min(n, i + 1)], z = P[Math.max(0, i - 1)], dx = b.x - z.x, dy = b.y - z.y, L = Math.hypot(dx, dy) || 1, w = larg / 2 * press(i / n), x = a.x - dy / L * u * w, y = a.y + dx / L * u * w; if (o.seco && seco > .55 && rd3(i * .16, k * 1.7, 3) < o.seco * 1.6 * (i / n)) { on = false; continue; } on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } g.stroke(); } g.restore();
}
// lavado sem beirada: pinta numa tela pequena e amplia, que é um borrão que todo navegador faz igual
export function molhado(g, W, H, f, k = 14) { const c = tela(Math.ceil(W / k), Math.ceil(H / k)), q = c.getContext('2d'); q.scale(1 / k, 1 / k); f(q); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); g.restore(); }
// mancha de aquarela: camadas transparentes com a beirada irregular e um pouco mais escura
export function mancha(g, x, y, rx, ry, cor, o = {}) {
  const rnd = o.rnd || Math.random, cam = o.camadas || 5, s0 = rnd() * 99; g.save();
  for (let k = 0; k < cam; k++) { g.beginPath(); const n = 44, e = 1 - k * .05; for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = e * (1 + (rd3(Math.cos(a) * 1.4 + s0 + k * .3, Math.sin(a) * 1.4 + 5, k * .7) - .5) * (o.irr || .5)); const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fillStyle = _rgba(cor, (o.alfa || .2) * (.6 + .5 * rnd())); g.fill(); if (!k && o.beira !== 0) { g.strokeStyle = _rgba(mistura(cor, '#1a1430', .3), (o.alfa || .2) * .8); g.lineWidth = o.beira || 2; g.stroke(); } } g.restore();
}
