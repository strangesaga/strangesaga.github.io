// Escreve uma malha com esqueleto num arquivo .glb. Cada primitiva leva em extras.regioes a faixa de índices de cada região,
// para o jogo esconder só o pedaço que outra peça cobre.
import { OSSOS } from './corpos.mjs';
const IO = Object.fromEntries(OSSOS.map(([n], i) => [n, i]));

// ---------- GLB ----------
// M: malha { V, W, F: [{ v, uv, m: material, reg: região }], J: juntas }. mats: [{ nome, cor, dupla }]. anims: saída de animacoes()
export function glb(nome, M, mats, anims = [], extras) {
  const bufs = [], views = [], acc = []; let off = 0;
  const add = (arr, type, comp, target, mm) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), pad = (4 - b.length % 4) % 4; bufs.push(b, Buffer.alloc(pad));
    views.push({ buffer: 0, byteOffset: off, byteLength: b.length, ...(target && { target }) }); off += b.length + pad; const nc = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[type];
    const o = { bufferView: views.length - 1, componentType: comp, count: arr.length / nc, type }; if (mm) { o.min = []; o.max = []; for (let c = 0; c < nc; c++) { let lo = 1e9, hi = -1e9; for (let i = c; i < arr.length; i += nc) { lo = Math.min(lo, arr[i]); hi = Math.max(hi, arr[i]); } o.min.push(lo); o.max.push(hi); } } acc.push(o); return acc.length - 1; };
  // normais suaves por vértice (quem quiser facetado liga flatShading no material)
  const nor = M.V.map(() => [0, 0, 0]); let tris = 0;
  // no lado direito a diagonal do quadrado é a espelhada: o corpo fica simétrico também facetado
  const tri = f => f.v.length === 4 ? (f.v.reduce((x, i) => x + M.V[i][0], 0) < -1e-6 ? [[0, 1, 3], [1, 2, 3]] : [[0, 1, 2], [0, 2, 3]]) : Array.from({ length: f.v.length - 2 }, (_, i) => [0, i + 1, i + 2]);
  for (const f of M.F) for (const t of tri(f)) { const [a, b, c] = t.map(i => M.V[f.v[i]]), e = b.map((v, i) => v - a[i]), g = c.map((v, i) => v - a[i]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; for (const i of t) for (let q = 0; q < 3; q++) nor[f.v[i]][q] += n[q]; }
  const prims = mats.map((_, m) => m).filter(m => M.F.some(f => f.m === m)).map(m => { const P = [], NN = [], U = [], JJ = [], WW = [], I = [], mapa = new Map();
    const regs = {}; for (const rg of [...new Set(M.F.filter(f => f.m === m).map(f => f.reg))]) { const ini = I.length; for (const f of M.F) if (f.m === m && f.reg === rg) for (const t of tri(f)) { tris++; for (const i of t) { const k = f.v[i] + '|' + f.uv[i].map(x => x.toFixed(5)); if (!mapa.has(k)) { mapa.set(k, P.length / 3); const vi = f.v[i], l = Math.hypot(...nor[vi]) || 1; P.push(...M.V[vi]); NN.push(...nor[vi].map(x => x / l)); U.push(f.uv[i][0], 1 - f.uv[i][1]); const w = Object.entries(M.W[vi]); while (w.length < 4) w.push(['hips', 0]); JJ.push(...w.map(x => x[1] ? IO[x[0]] : 0)); WW.push(...w.map(x => x[1])); } I.push(mapa.get(k)); } } regs[rg] = [ini, I.length - ini]; }
    return { attributes: { POSITION: add(new Float32Array(P), 'VEC3', 5126, 34962, 1), NORMAL: add(new Float32Array(NN), 'VEC3', 5126, 34962), TEXCOORD_0: add(new Float32Array(U), 'VEC2', 5126, 34962), JOINTS_0: add(new Uint8Array(JJ), 'VEC4', 5121, 34962), WEIGHTS_0: add(new Float32Array(WW), 'VEC4', 5126, 34962) }, indices: add(new Uint16Array(I), 'SCALAR', 5123, 34963), material: m, extras: { regioes: regs } }; });
  const nodes = OSSOS.map(([n, pai]) => ({ name: n, translation: M.J[n].map((v, i) => v - (pai ? M.J[pai][i] : 0)) }));
  OSSOS.forEach(([, pai], i) => { if (pai) (nodes[IO[pai]].children ||= []).push(i); });
  const ibm = new Float32Array(OSSOS.flatMap(([n]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...M.J[n].map(v => -v), 1]));
  const skins = [{ joints: OSSOS.map((_, i) => i), skeleton: 0, inverseBindMatrices: add(ibm, 'MAT4', 5126) }];
  const im = nodes.length; nodes.push({ name: 'malha', mesh: 0, skin: 0 }, { name: nome, children: [0, im], ...(extras && { extras }) });
  const animations = anims.map(A => { const ti = add(new Float32Array(A.t), 'SCALAR', 5126, 0, 1), samplers = [], channels = [];
    const ch = (node, path, arr, type) => { samplers.push({ input: ti, output: add(new Float32Array(arr), type, 5126), interpolation: 'LINEAR' }); channels.push({ sampler: samplers.length - 1, target: { node, path } }); };
    OSSOS.forEach(([n], i) => ch(i, 'rotation', A.q.flatMap(([o]) => o[n] || [0, 0, 0, 1]), 'VEC4')); ch(0, 'translation', A.q.flatMap(([, y]) => [M.J.hips[0], M.J.hips[1] + y, M.J.hips[2]]), 'VEC3'); return { name: A.nome, samplers, channels }; });
  const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  const mat = q => ({ name: q.nome, pbrMetallicRoughness: { baseColorFactor: [...lin(q.cor), 1], metallicFactor: q.metal || 0, roughnessFactor: q.aspero || .85 }, ...(q.dupla && { doubleSided: true }) });
  const json = { asset: { version: '2.0', generator: 'Mesa 3D / gerar.mjs' }, scene: 0, scenes: [{ nodes: [im + 1] }], nodes, meshes: [{ name: nome, primitives: prims }], materials: mats.map(mat), skins, ...(animations.length && { animations }), accessors: acc, bufferViews: views, buffers: [{ byteLength: off }] };
  let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const bin = Buffer.concat(bufs);
  const cab = Buffer.alloc(20); cab.write('glTF'); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + js.length + bin.length, 8); cab.writeUInt32LE(js.length, 12); cab.write('JSON', 16); const cb = Buffer.alloc(8); cb.writeUInt32LE(bin.length, 0); cb.write('BIN\0', 4);
  return { dados: Buffer.concat([cab, js, cb, bin]), tris, verts: M.V.length, M };
}

