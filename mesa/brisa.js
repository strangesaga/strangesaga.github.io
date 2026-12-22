// A brisa: folhas que caem das árvores à vista, pétalas, capim, pólen, areia e os fios de vento.
// Tudo segue a mesma rajada que o chão vivo desenha na grama (chao.js): a conta do ruído aqui é a cópia fiel da do sombreador,
// então a grama deita, a copa balança e a folha voa na mesma hora e no mesmo lugar.
const R3 = Math.sqrt(3), sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2, LADO = 16 * Math.SQRT2, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, u) => a + (b - a) * u, ac = Math.random, um = L => L[(ac() * L.length) | 0];
const B = (() => { const b = new Float32Array(65536); let s = 20261222; for (let i = 0; i < b.length; i++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0; b[i] = ((s ^ s >>> 14) >>> 0) / 4294967296; } return b; })();
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = i & 255, b = i + 1 & 255, c = (j & 255) << 8, d = (j + 1 & 255) << 8; return (B[c + a] * (1 - f) + B[c + b] * f) * (1 - g) + (B[d + a] * (1 - f) + B[d + b] * f) * g; };
const suave = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// para onde sopra, no mapa: o desenho do ruído corre nesta direção
export const RUMO = [.955, -.296];
export const rajada = (x, y, h) => suave(.56, .8, vn(x * .2 - h * .42, y * .2 + h * .13) * .7 + vn(x * .55 - h * .8, y * .55) * .3);

// ---------- formas: cada quadro é uma lista de pixels [x, y, tom], tom 0 escuro, 1 médio, 2 claro. A folha gira passando por eles ----------
const FORMA = {
  larga: [[[2, 0, 2], [3, 0, 2], [1, 1, 2], [2, 1, 1], [3, 1, 1], [0, 2, 1], [1, 2, 1], [2, 2, 0]], [[0, 0, 1], [1, 0, 2], [2, 0, 2], [3, 0, 1], [1, 1, 0], [2, 1, 0]], [[0, 0, 2], [1, 0, 2], [0, 1, 1], [1, 1, 1], [2, 1, 2], [1, 2, 0], [2, 2, 1], [3, 2, 1]], [[0, 0, 1], [1, 1, 0], [2, 1, 0]], [[1, 0, 2], [0, 1, 1], [1, 1, 2], [0, 2, 0], [1, 2, 1], [1, 3, 0]], [[0, 1, 0], [1, 0, 1], [2, 0, 2]]],
  folha: [[[0, 1, 1], [1, 0, 2], [1, 1, 0], [2, 0, 2]], [[0, 0, 1], [1, 0, 2], [2, 0, 1]], [[0, 0, 2], [1, 0, 2], [1, 1, 0], [2, 1, 1]], [[1, 0, 1], [1, 1, 0]], [[0, 0, 0], [1, 0, 1], [2, 0, 0]], [[0, 0, 1], [1, 1, 0]]],
  petala: [[[1, 0, 2], [2, 0, 2], [0, 1, 1], [1, 1, 2], [1, 2, 0]], [[0, 0, 1], [1, 0, 2], [2, 0, 2], [1, 1, 0]], [[0, 0, 2], [1, 0, 1], [1, 1, 2], [2, 1, 1], [1, 2, 0]], [[0, 0, 1], [1, 1, 0]], [[1, 0, 2], [0, 1, 2], [1, 1, 1], [0, 2, 0]], [[0, 1, 0], [1, 0, 2], [2, 0, 1]]],
  estrela: [[[1, 0, 2], [0, 1, 1], [1, 1, 2], [2, 1, 1], [1, 2, 0]], [[0, 0, 1], [1, 0, 2], [2, 0, 1], [1, 1, 0]], [[0, 0, 1], [1, 0, 2], [2, 0, 0]], [[0, 1, 1], [1, 0, 2], [1, 1, 1], [2, 1, 0]], [[1, 0, 1], [1, 1, 0]], [[0, 0, 0], [1, 0, 1], [2, 1, 0]]],
  fina: [[[0, 2, 0], [1, 1, 1], [2, 1, 2], [3, 0, 2]], [[0, 0, 0], [1, 0, 1], [2, 0, 2], [3, 0, 1]], [[0, 0, 2], [1, 1, 2], [2, 1, 1], [3, 2, 0]], [[0, 0, 2], [0, 1, 1], [0, 2, 0]], [[0, 0, 0], [1, 0, 0], [2, 0, 1]], [[0, 1, 0], [1, 0, 1]]],
  agulha: [[[0, 0, 1], [1, 0, 2]], [[0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 1]], [[0, 0, 0], [1, 1, 1]]],
  capim: [[[0, 1, 1], [1, 0, 2]], [[0, 0, 1], [1, 0, 2]], [[0, 0, 2]], [[0, 0, 1], [1, 1, 0]]], torrao: [[[0, 0, 2], [1, 0, 1], [0, 1, 1], [1, 1, 0]], [[0, 0, 1], [1, 0, 2], [1, 1, 0]]], semente: [[[0, 0, 2], [0, 1, 0]], [[0, 0, 2], [-1, 0, 1], [1, 0, 1], [0, 1, 0]]], grao: [[[0, 0, 1], [1, 0, 2], [2, 0, 1]], [[0, 0, 1], [1, 0, 1]], [[0, 0, 2]]]
};
const VERDE = [['#2f6b47', '#74b04c', '#cdea78'], ['#4d7f3f', '#98bc4a', '#eef29a'], ['#27635a', '#57ac6c', '#b4e494']], SECA = [['#8a5a2e', '#c98a3c', '#f2c25c'], ['#7c4a2c', '#b96f3a', '#e8a552']], ROSA = [['#c4608c', '#f39ab8', '#ffdfe8'], ['#d0709a', '#ffb6cc', '#fff2f5']], RUBRA = [['#8c2834', '#cf4a30', '#f58a3c'], ['#a5392e', '#e8702f', '#ffc25e'], ['#7c2434', '#b63a34', '#ea6a3a']];
// espécie: forma, cores, quantas solta, velocidade da queda (px/s) e tamanho do vaivém
const ESPECIE = [[/sakura/, 'petala', ROSA, 11, 11, 9], [/momiji/, 'estrela', RUBRA, 5, 15, 8], [/caqui/, 'folha', [SECA[0], VERDE[1]], 2.2, 17, 7], [/salgueiro/, 'fina', [['#48804f', '#8ab862', '#d0e291']], 2, 15, 6], [/bambu/, 'fina', [['#2f6f40', '#64a84c', '#b8dc78']], 2.6, 16, 7], [/cedro|pinheiro/, 'agulha', [['#22595a', '#4c8a58', '#93c196']], .8, 24, 3], [/sombria|gigante/, 'folha', [['#1b4643', '#3f7d50', '#7fb468']], 1.5, 17, 8], [/arvore/, 'folha', [...VERDE, ...VERDE, SECA[0]], 2.1, 17, 8], [/mangue|palmeira/, 'folha', [VERDE[2]], .25, 18, 6]];
const sabe = new Map(), especie = n => { let r = sabe.get(n); if (r === undefined) sabe.set(n, r = ESPECIE.find(e => e[0].test(n)) || null); return r; };

export function criaBrisa(D, poe, rgb) {      // poe(x, y, w, h, cor, alfa, linha do chão, nível, folga de profundidade)
  const P = [], FIOS = [], copas = []; let t = 0, hora = 0, cena = null, f = { forca: 1, dia: 1, seco: 1 }; const vento = (x, y) => cl(rajada(x, y, hora) * f.forca + (f.forca > 1.5 ? .35 : 0), 0, 1.6);
  const linha = (x, y) => { const c = D.girado(x, y); return [(c[0] - c[1]) * 16, (c[0] + c[1]) * 8, c[0] + c[1]]; }, chao = (x, y) => x < 0 || y < 0 || x >= D.N || y >= D.N ? 0 : D.nivel(x, y), tipoEm = (x, y) => x < 0 || y < 0 || x >= D.N || y >= D.N ? 99 : D.TM[(x | 0) * D.N + (y | 0)];
  const nasce = (forma, cor, x, y, Z, o = {}) => { if (P.length > 640) return null; const p = { forma, cor, x, y, Z, vx: 0, vy: 0, vz: 0, q: ac() * 6, gira: 3 + ac() * 4, cai: 16, vai: 7, fa: ac() * TAU, no: 0, fim: t + 14 + ac() * 6, ...o }; P.push(p); return p; };
  // uma árvore à vista entra na lista; quem solta folha é sorteado depois
  function copa(nome, x, y, alt, q) { const e = especie(nome); if (e && copas.length < 160) copas.push([e, x + .5, y + .5, alt, q.w, q.oy]); }
  let frente = [.7, .7]; function solta() { const [e, x, y, alt, w, h] = um(copas), v = vento(x, y); if (ac() > .3 * e[3] * (.4 + v * 2.6) * (f.forca > 1.5 ? 2 : 1)) return; const a = ac() * TAU, r = Math.sqrt(ac()) * w * .3 / LADO, q = .5 + ac() * .9; nasce(e[1] === 'folha' && ac() < .6 ? 'larga' : e[1], um(e[2]), x + cos(a) * r + frente[0] * q, y + sin(a) * r + frente[1] * q, alt * 8 + h * (.42 + ac() * .42) + 8 * q, { cai: e[4] * (.8 + ac() * .4), vai: e[5], fr: 14 }); }
  // o fio de vento: um traço que corre, ondula e às vezes fecha um caracol na ponta
  function fio(tela) { const [vl, vt, W, H] = tela, sx = vl + W * (ac() * 1.05 - .2), sy = vt + H * (.12 + ac() * .85), [x, y] = D.invPrj(sx, sy); if (x < 1 || y < 1 || x > D.N - 2 || y > D.N - 2 || vento(x + RUMO[0] * 3, y + RUMO[1] * 3) < .3) return;
    const n = 170 + ac() * 130, ph = ac() * TAU, amp = 4 + ac() * 5, k0 = .036 + ac() * .016, Z = chao(x, y) * 8 + 10 + ac() * 26, d = 1.5 + ac() * .6, cara = ac() < .65, onda = l => sin(l * k0 + ph) * amp * (.35 + .65 * l / n);
    for (let j = 0, m = ac() < .5 ? 2 : 1; j < m; j++) { const L = [], a = j * (14 + ac() * 26), b = n * (j ? .5 + ac() * .25 : 1); for (let l = 0; l < b; l += .8) L.push([a + l, onda(l + j * 9) - j * 6]);
      if (cara && !j) { const [a0, z0] = L[L.length - 1], [a1, z1] = L[L.length - 6], R = 8 + ac() * 5, ang = Math.atan2(z0 - z1, a0 - a1), lado = ac() < .75 ? 1 : -1; let X = a0, Z0 = z0, dir = ang; const volta = TAU * (1.05 + ac() * .25); for (let q = 0; q < volta;) { const g = q / volta, r = g < .2 ? mix(R * 2.4, R, g / .2) : mix(R, R * .42, (g - .2) / .8), dq = .8 / r; q += dq; dir += lado * dq; X += cos(dir) * .8; Z0 += sin(dir) * .8; L.push([X, Z0]); } }
      const w = { L, x, y, Z, t0: t + j * .12, d: d * (j ? .8 : 1), cauda: 90 + ac() * 70 }; FIOS.push(w); if (j) continue;
      const e = copas.length ? um(copas)[0] : null, chaoT = tipoEm(x, y), verde = D.ehGrama(chaoT); if (e || verde) for (let q = 0, m = 2 + ac() * 5 | 0; q < m; q++) { const f = e && ac() < .8 ? e[1] : 'folha'; nasce(f === 'folha' && ac() < .7 ? 'larga' : f, e && ac() < .8 ? um(e[2]) : um(VERDE), x, y, Z, { fio: w, atras: 6 + q * (9 + ac() * 12), des: (ac() - .5) * 12, gira: 7 + ac() * 6, cai: 15, vai: 8, fim: t + 9 + ac() * 6 }); } } }
  const ponta = w => { const u = (t - w.t0) / w.d, n = w.L.length; return Math.min(n, n * (u < 1 ? 1 - (1 - u) ** 1.6 : 1)); };
  // terra que espirra: cobra que fura o chão, passo de golem. Z em pixels acima do chão
  function poeira(x, y, Z, cores, n = 6, forca = 1) { const c = [cores[2], cores[1], cores[0]], z = chao(x, y) * 8 + Z * .866; for (let i = 0; i < n; i++) { const a = ac() * TAU, v = (.35 + ac() * 1.5) * forca; nasce(ac() < .3 ? 'torrao' : 'grao', c, x + cos(a) * .22, y + sin(a) * .22, z, { vx: cos(a) * v, vy: sin(a) * v, vz: (20 + ac() * 44) * Math.sqrt(forca), cai: 70, vai: 0, gira: 5, solto: 1, some: 1, fim: t + .5 + ac() * .5 }); } }
  // folhas em redemoinho: Shunshin e o efeito "Folhas" da paleta
  function redemoinho(x, y, n = 46) { const z = chao(x, y) * 8; for (let i = 0; i < n; i++) nasce(ac() < .65 ? 'larga' : ac() < .6 ? 'folha' : 'fina', um(ac() < .8 ? VERDE : SECA), x, y, z + 2 + ac() * 8, { roda: { x, y, a: ac() * TAU, r: .1 + ac() * .25, w: 7 + ac() * 6, t0: t, d: .55 + ac() * .5, s: 30 + ac() * 34 }, gira: 9 + ac() * 6, fim: t + 5 + ac() * 5 }); }
  const PASSO = .05, MAXIMO = 4;
  function quadro(o) {      // o: { agora, tela, leve, calmo, tempo, dia, dentro, passos: [[x, y]] }
    const t1 = o.agora / 1000; if (cena !== D.scene) { cena = D.scene; P.length = FIOS.length = 0; } if (o.dentro) { copas.length = FIOS.length = 0; } if (t1 - t > PASSO * MAXIMO || t1 < t) t = t1 - PASSO * MAXIMO; while (t < t1 - 1e-4) { const d = Math.min(PASSO, t1 - t); t += d; anda(o, d); } hora = Math.floor(t * 12) / 12 % 7200; copas.length = 0; pinta(o);
  }
  function anda(o, dt) {
    hora = Math.floor(t * 12) / 12 % 7200; const [vl, vt, W, H] = o.tela; { const a = D.invPrj(0, 0), b = D.invPrj(0, 16); frente = [b[0] - a[0], b[1] - a[1]]; }
    f.forca = o.tempo === 'tempestade' || o.tempo === 'areia' ? 2.1 : o.tempo === 'chuva' ? .8 : o.tempo === 'neve' ? .7 : 1; const area = W * H / 160000, teto = (o.leve ? 45 : 240) * cl(area, .5, 1.7) * (f.forca > 1.5 ? 1.7 : 1), sol = o.dia && (o.tempo === 'sol' || !o.tempo);
    if (!o.dentro) {
    if (copas.length && dt) { let n = dt * Math.min(copas.length, 70) * (o.leve ? .35 : 1) * (o.calmo ? .4 : 1) * (o.tempo === 'neve' ? .3 : 1); while (n > ac() && P.length < teto) { solta(); n--; } }
    // o que a rajada levanta do chão: capim na grama, grãos na areia, pó na neve; e, no sol, sementes soltas no ar
    const sorteia = () => D.invPrj(vl + ac() * W, vt + ac() * H); if (dt && !o.calmo) for (let k = dt * (o.leve ? 12 : 60) * area; k > ac(); k--) { if (P.length >= teto * 1.5) break; const [x, y] = sorteia(), m = tipoEm(x, y), v = vento(x, y); if (v < .35 || ac() > v) continue; const g = D.ehGrama(m), a = D.ehAreia(m); if (g && ac() < .35) nasce('capim', um([['#4c914a', '#8cc457', '#d8ea86'], ['#5a8f45', '#a4c958', '#eef0a0']]), x, y, chao(x, y) * 8 + 1, { vz: 14 + ac() * 22, cai: 26, vai: 3, gira: 9, some: 1, fim: t + .9 + ac() * .9 }); else if (a) nasce('grao', o.tempo === 'neve' ? ['#ffffff', '#ffffff', '#ffffff'] : ['#d8b078', '#ecd09a', '#fbeccb'], x, y, chao(x, y) * 8 + 1 + ac() * 5, { vz: 4 + ac() * 7, cai: 9, vai: 1, gira: 0, q: (ac() * 3) | 0, rapido: 1.7, some: 1, fim: t + .6 + ac() * .8 }); }
    if (dt && sol && !o.leve && !o.calmo && ac() < dt * 2.2 * area) { const [x, y] = sorteia(); if (D.ehGrama(tipoEm(x, y))) nasce('semente', ['#cdbf98', '#f4f0dc', '#ffffff'], x, y, chao(x, y) * 8 + 6 + ac() * 26, { cai: 1.5, vai: 3, gira: .6, some: 1, leve: 1, fim: t + 7 + ac() * 5 }); }
    // fios de vento
    if (dt && !o.leve && !o.calmo && FIOS.length < (f.forca > 1.5 ? 10 : 5) && ac() < dt * (f.forca > 1.5 ? 12 : 4.5) * area) fio(o.tela);
    }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; let g = chao(p.x, p.y) * 8, resta = p.fim - t; if (resta < 0) { P[i] = P[P.length - 1]; P.pop(); continue; }
      if (p.fio) { const w = p.fio, k = ponta(w) - p.atras / .8, u = (t - w.t0) / w.d, i0 = Math.max(0, Math.floor(k)), [a, z] = w.L[Math.min(w.L.length - 1, i0)], nx = w.x + RUMO[0] * a / LADO, ny = w.y + RUMO[1] * a / LADO; if (dt) { p.vx = cl((nx - p.x) / dt, -6, 6); p.vy = cl((ny - p.y) / dt, -6, 6); } p.x = nx; p.y = ny; p.Z = Math.max(g + 2, w.Z + z + p.des * Math.min(1, i0 / 40) + sin(t * 5 + p.des) * 2); p.oculta = k <= 0; p.q += p.gira * dt; if (u >= 1.02) { p.fio = null; p.vz = 4; p.gira *= .6; } }
      else if (p.roda) { const r = p.roda, u = (t - r.t0) / r.d; r.a += r.w * dt * (1.1 - u * .5); r.r += dt * 1.25; const nx = r.x + cos(r.a) * r.r, ny = r.y + sin(r.a) * r.r; if (dt) { p.vx = (nx - p.x) / dt; p.vy = (ny - p.y) / dt; } p.x = nx; p.y = ny; p.Z += r.s * dt * (1 - u * .7); p.q += p.gira * dt; if (u >= 1) { p.roda = null; p.vz = 6; p.gira *= .5; } }
      else if (p.no) {      // pousada: espera, e a rajada ou alguém passando levanta de novo
        const v = vento(p.x, p.y), agua = p.no === 2; if (agua) { p.x += RUMO[0] * dt * (.12 + v * .5); p.y += RUMO[1] * dt * (.12 + v * .5); if (!D.isWater(tipoEm(p.x, p.y))) p.no = 1; } else if (v > .5 && ac() < dt * v * 1.6) { p.no = 0; p.vz = 12 + ac() * 26 * v; p.gira = 6 + ac() * 6; p.Z += 1; }
        if (!agua) for (const q of o.passos || []) if (Math.abs(q[0] - p.x) < .55 && Math.abs(q[1] - p.y) < .55) { const a = Math.atan2(p.y - q[1], p.x - q[0]) + (ac() - .5); p.no = 0; p.Z += 1; p.vz = 10 + ac() * 14; p.vx = cos(a) * 1.8; p.vy = sin(a) * 1.8; p.gira = 7; break; }
      } else if (p.solto) { p.vz -= 150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.Z += p.vz * dt; p.q += p.gira * dt; g = chao(p.x, p.y) * 8; if (p.Z < g) { p.Z = g; p.vz *= -.3; p.vx *= .4; p.vy *= .4; } }
      else {
        const v = vento(p.x, p.y), s = (p.leve ? .25 + v * 1.5 : .22 + v * 3.4) * (p.rapido || 1), k = Math.min(1, dt * 2.6); p.fa += dt * (2.2 + v * 2); p.vx += (RUMO[0] * s - p.vx) * k; p.vy += (RUMO[1] * s - p.vy) * k; const b = cos(p.fa) * p.vai / LADO * 1.4; p.vz += (-p.cai * (.55 + .75 * Math.abs(sin(p.fa))) + v * (p.leve ? 6 : 17) - p.vz) * Math.min(1, dt * 3); const nx = p.x + (p.vx + b * .7) * dt, ny = p.y + (p.vy - b * .7) * dt, ng = chao(nx, ny) * 8; if (ng <= p.Z + 3) { p.x = nx; p.y = ny; g = ng; } else p.vx = p.vy = 0; p.Z += p.vz * dt; p.q += p.gira * dt * (.6 + v * 1.2);
        if (p.Z <= g) { p.Z = g; const m = tipoEm(p.x, p.y); if (p.some || m === 99 || D.occ[(p.x | 0) * D.N + (p.y | 0)] === 1) p.fim = Math.min(p.fim, t + .25); else { p.no = D.isWater(m) ? 2 : 1; p.q = 1 + (ac() * 2 | 0) * 3; p.fim = Math.min(p.fim, t + (p.forma === 'petala' ? 1 + ac() * 2.5 : 3 + ac() * 6)); } } }
    }
    for (let i = FIOS.length - 1; i >= 0; i--) if (t - FIOS[i].t0 > FIOS[i].d * 1.45) FIOS.splice(i, 1);
  }
  function pinta(o) {
    const [vl, vt, W, H] = o.tela;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; if (p.oculta) continue; const g = chao(p.x, p.y) * 8, resta = p.fim - t, [sx, sy, s] = linha(p.x, p.y), X = Math.round(sx), Y = Math.round(sy - p.Z); if (X < vl - 8 || Y < vt - 8 || X > vl + W + 8 || Y > vt + H + 60) { if (X < vl - 90 || X > vl + W + 24 || Y < vt - 90 || Y > vt + H + 110) p.fim = 0; continue; } const alfa = cl(resta / .6), F = FORMA[p.forma], q = F[Math.floor(p.q) % F.length], ar = p.Z - g;
      for (const [a, b, c] of q) poe(X + a, Y + b - 1, 1, 1, p.cor[c], alfa * (p.leve ? .9 : 1), p.no ? s : s + 1.2, g / 8, p.no ? 1.5 : 3); if (ar > 2 && ar < 46 && !p.leve && p.forma !== 'grao') poe(X, Math.round(sy - g), 2, 1, '#14122a', .26 * alfa, s, g / 8, .6); else if (p.no === 2 && Math.floor(t * 2 + i) % 3 === 0) poe(X - 1, Y + 1, 5, 1, '#d8f0f8', .45 * alfa, s, g / 8, .8);
    }
    for (let i = FIOS.length - 1; i >= 0; i--) { const w = FIOS[i], u = (t - w.t0) / w.d; if (u < 0) continue; const n = w.L.length, fr = ponta(w), tras = Math.max(0, u < 1 ? fr - w.cauda : mix(n - w.cauda, n, (u - 1) / .45)), som = u < .12 ? u / .12 : 1, areia = D.ehAreia(tipoEm(w.x, w.y)); let ax = 1e9, ay = 1e9; for (let l = Math.ceil(tras); l < fr; l++) { const [a, z] = w.L[l], [sx, sy, s] = linha(w.x + RUMO[0] * a / LADO, w.y + RUMO[1] * a / LADO), X = Math.round(sx), Y = Math.round(sy - w.Z - z); if (X === ax && Y === ay) continue; ax = X; ay = Y; const k = (l - tras) / Math.max(1, fr - tras), al = som * Math.min(1, k * 1.7, (1 - k) * 9) * (o.dia ? .74 : .4); if (al < .03) continue; poe(X, Y, 1, 1, areia ? '#fff0cc' : '#ffffff', al, s + 2, chao(w.x, w.y), 6); if (k > .45 && k < .93) poe(X, Y + 1, 1, 1, areia ? '#f3d9a4' : '#e6f6ff', al * .5, s + 2, chao(w.x, w.y), 6); } }
  }
  return { quadro, copa, redemoinho, poeira, forca: (x, y) => vento(x, y), get n() { return [P.length, FIOS.length]; } };
}
