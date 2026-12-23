// Inimigos da mesa: onde nascem, o que fazem fora do combate e como jogam o turno.
// O bestiário continua no index.html; aqui ficam o papel de cada bicho (tirado da tática escrita lá), a escolha do lugar,
// os encontros prontos e a cabeça do combate. Tudo o que mexe na mesa passa por J, que o index.html entrega.
export function criaInimigos(J) {
  const $ = id => document.getElementById(id), M = 2;                       // M: metros por casa
  const PERTO = 1.6, hyp = Math.hypot, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const semente = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const DIR8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const dirDe = (dx, dy) => (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;

  // ---------- papéis ----------
  // p: frente (fecha a distância e bate) · tiro (arma de longe) · jutsu (técnica primeiro) · flanco (procura as costas) · apoio (atrás dos outros)
  //    lider (manda os outros na frente) · foge (não quer lutar) · bote (sai de baixo do chão)
  // d: faixa de distância que procura, em metros · alvo: quem escolhe · teima: não troca de alvo · sai: bate e se afasta · foge: fração da Vitalidade ou 'bando'
  const PERFIL = {
    katon: { p: 'jutsu', d: [10, 16], alvo: 'junto' }, fuuton: { p: 'jutsu', d: [8, 14] }, suiton: { p: 'jutsu', d: [8, 14], agua: 1, muda: 1 }, doton: { p: 'jutsu', d: [6, 12], cobre: 1 },
    raiton: { p: 'flanco', alvo: 'fraco', sai: 1 }, selador: { p: 'tiro', d: [8, 14], alvo: 'forte' }, tarjas: { p: 'tiro', d: [8, 14], tarja: 1, muda: 1, alvo: 'junto' },
    genin: { p: 'tiro', d: [6, 12], foge: 0.5 }, mercenario: { p: 'frente', protege: 1 }, carmim: { p: 'flanco' }, neves: { p: 'tiro', d: [10, 18], cobre: 1 },
    punhos: { p: 'frente', teima: 1 }, chutes: { p: 'frente', alvo: 'caido' }, bebado: { p: 'frente' }, lotus: { p: 'frente', teima: 1 },
    ilusionista: { p: 'tiro', d: [10, 14], cobre: 1 }, flautista: { p: 'tiro', d: [12, 18], cobre: 1 }, hipnotizador: { p: 'tiro', d: [8, 14], teima: 1 },
    medico: { p: 'apoio', d: [10, 18], cura: 1 }, sensor: { p: 'tiro', d: [10, 14], sente: 1 }, rastreador: { p: 'tiro', d: [6, 14], alvo: 'preso' }, cacador: { p: 'flanco', teima: 1 },
    marionetista: { p: 'apoio', d: [12, 20], foge: 'sozinho' }, marionete: { p: 'frente' }, espadachim: { p: 'frente', alvo: 'forte', teima: 1 }, lanceiro: { p: 'frente', protege: 1 },
    shuriken: { p: 'tiro', d: [10, 18], alto: 1, muda: 1 }, ashigaru: { p: 'frente', fila: 1 }, samurai: { p: 'frente', alvo: 'selos', fila: 1 }, iaido: { p: 'frente', espera: 1 },
    arqueiro_s: { p: 'tiro', d: [14, 24], cobre: 1, falcao: 1 }, falcao_s: { p: 'flanco', alvo: 'isolado', sai: 1 }, cao_s: { p: 'frente', alvo: 'isolado', protege: 1 },
    balestra: { p: 'tiro', d: [14, 40] }, canhao: { p: 'tiro', d: [14, 40] }, flechas: { p: 'tiro', d: [14, 36] }, guarda: { p: 'frente', protege: 1, fila: 1 }, bandido: { p: 'frente', foge: 'bando' }, bandido_arco: { p: 'tiro', d: [12, 22], cobre: 1, foge: 'bando' },
    chefe_bando: { p: 'lider', d: [10, 16] }, ronin: { p: 'frente', foge: 0.35 }, contrabandista: { p: 'foge', foge: 1 }, saqueador: { p: 'flanco', sai: 1 }, pirata: { p: 'frente' },
    lobo: { p: 'flanco', alvo: 'isolado', foge: 'matilha' }, lobo_negro: { p: 'flanco', alvo: 'ferido' }, javali: { p: 'frente', teima: 1 }, urso: { p: 'frente', foge: 0.5 }, tigre: { p: 'flanco', alvo: 'isolado' },
    serpente: { p: 'frente', teima: 1 }, aranha: { p: 'flanco', alvo: 'preso' }, centopeia: { p: 'frente' }, abutre: { p: 'flanco', alvo: 'caido', sai: 1 }, escorpiao: { p: 'frente', alvo: 'preso' },
    verme: { p: 'bote', cava: 1 }, crocodilo: { p: 'frente' }, tubarao: { p: 'frente', alvo: 'ferido' }, polvo: { p: 'frente', foge: 0.35 }, enguia: { p: 'frente' },
    escorpiao_rei: { p: 'frente', fase: 'cava' }, guardiao: { p: 'frente', fase: 'agulhas' }, serpente_dunas: { p: 'bote', cava: 1, fase: 'cauda' },
    capitao: { p: 'frente', fase: 'tripulacao' }, matriarca: { p: 'frente' }, senhor_forte: { p: 'frente', fase: 'jutsu' }
  };
  const PADRAO = { p: 'frente' };
  const bicho = n => n && n.b ? J.bPorId(n.b) : null;
  const perfil = n => (n && PERFIL[n.b]) || PADRAO;
  const longeP = pf => ['tiro', 'jutsu', 'apoio', 'lider', 'foge'].includes(pf.p);
  // terreno de cada um: ninja anda sobre a água; bicho de terra nada devagar e evita; bicho d'água não sai dela
  function meioB(b, n) {
    if (n && n.voo || b && b.x.voo) return 'voo';
    if (!b) return n && n.fig ? 'terra' : 'ninja';
    if (b.id === 'crocodilo') return 'margem'; if (b.x.agua) return 'agua';
    if (['nin', 'tai', 'gen', 'apo'].includes(b.fam) || ['pirata', 'capitao', 'marionetista', 'espadachim', 'shuriken'].includes(b.id)) return 'ninja';
    return 'terra';
  }
  const meio = n => { const m = meioB(bicho(n), n); return m === 'agua' && n && !J.isWater(J.TM[(n.x | 0) * J.N + (n.y | 0)]) ? 'terra' : m; };       // fora d'água (num tanque de laboratório, por exemplo) se arrasta como bicho de terra
  const folga = b => !b ? 0 : b.tam === 'ENORME' ? 2 : b.tam === 'GRANDE' ? 1 : 0;

  // ---------- chão ----------
  const alt = (x, y) => J.hEff(x | 0, y | 0);
  function perigos() {                                                       // casas que os inimigos sabem evitar: armadilhas armadas, fogo e áreas nocivas dos jogadores
    const s = new Map(), N = J.N, sc = J.scene.id, nomes = new Set(J.npcs.map(n => n.nome));
    for (const o of J.objs()) { if (o.s !== sc) continue; const c = J.objCat(o); if ((c === 'arm' || c === 'bomba') && o.ar === 1 || o.t === 'chamas') s.set(o.x * N + o.y, 30); }
    for (const z of J.zonas()) { if (z.s !== sc || !z.g || z.g.k === 'alvo' || (nomes.has(z.n) ? z.ef !== 'bakudan' : z.ef === 'bakudan') || !['bakudan', 'chakra_souin', 'nuvem', 'restringente', 'venenoso', 'neblina_acida', 'corrosao', 'desastre', 'nuvem_tempestuosa', 'inflamavel'].includes(z.ef)) continue;
      const c = z.g.k === 'disco' ? z.g.c : z.g.p[0], r = z.g.k === 'disco' ? z.g.r : 14;
      for (let x = Math.max(0, c[0] - r | 0); x <= Math.min(N - 1, c[0] + r); x++) for (let y = Math.max(0, c[1] - r | 0); y <= Math.min(N - 1, c[1] + r); y++) if (J.naForma(z.g, x + .5, y + .5, 0)) s.set(x * N + y, 12); }
    return s;
  }
  function pisa(x, y, de, me, o) {
    const N = J.N; if (x < 0 || y < 0 || x >= N || y >= N) return false; const i = x * N + y, t = J.TM[i]; if (t === 99) return false; if (me === 'voo') return true;
    if (J.occ[i] === 1 || J.treeAt(x, y) || !(o && o.portas) && J.objBloqueia(i)) return false;
    const w = J.isWater(t); if (me === 'agua' ? !w : w && o && o.seco) return false; if (de == null) return true;
    const h = w ? 0 : J.HM[i]; return Math.abs(h - de) <= 1 || !!(o && o.sobe);
  }
  // Dijkstra em metros. Devolve o mesmo formato de mapaDesloc: { dist, prev, k0, orc }
  function campo(x0, y0, o) {
    const N = J.N, max = o.max, me = o.meio || 'ninja', oc = o.ocup, pg = o.perigo, dist = new Map(), prev = new Map(), H = [], k0 = x0 * N + y0, paredes = J.WL;
    const poe = (d, k) => { H.push([d, k]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; const a = H[p]; H[p] = H[i]; H[i] = a; i = p; } };
    const tira = () => { const a = H[0], z = H.pop(); if (H.length) { H[0] = z; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; const q = H[m]; H[m] = H[i]; H[i] = q; i = m; } } return a; };
    dist.set(k0, 0); poe(0, k0); const memo = new Map(), pode = (x, y, h) => { const k = (x * N + y) * 256 + (h & 255); let v = memo.get(k); if (v === undefined) memo.set(k, v = pisa(x, y, h, me, o)); return v; };
    while (H.length) { const [d, k] = tira(); if (d > dist.get(k)) continue; const x = (k / N) | 0, y = k % N, h = J.hEff(x, y);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!pode(nx, ny, h)) continue;
        if (me !== 'voo') { if (paredes && J.edgeBlocked(x, y, nx, ny)) continue; if (dx && dy && (!pode(nx, y, h) || !pode(x, ny, h))) continue; }
        const nk = nx * N + ny, w = J.isWater(J.TM[nk]); let c = dx && dy ? 2 * Math.SQRT2 : 2; if (w && me === 'terra') c *= 2; if (o.sobe && me !== 'voo') c += 2 * Math.max(0, Math.abs(J.hEff(nx, ny) - h) - 1);
        if (oc && oc.has(nk)) c += o.cruza ? 3 : 0; const nd = d + c, nr = nd + (pg && pg.has(nk) ? pg.get(nk) : 0); if (nd > max + 1e-6) continue;
        if (nr < (dist.has(nk) ? dist.get(nk) : 1e9)) { dist.set(nk, nr); prev.set(nk, k); poe(nr, nk); } } }
    if (oc && !o.cruza) for (const k of oc) if (k !== k0) dist.delete(k);     // não para em cima de ninguém
    return { dist, prev, k0, orc: max };
  }
  // enxerga? parede, porta, prédio e barranco cortam; uma árvore ou um poste sozinho não
  function ve(ax, ay, bx, by) {
    if (!J.linhaLivre(ax, ay, bx, by)) return false; const N = J.N, d = hyp(bx - ax, by - ay), n = Math.ceil(d * 2), ha = alt(ax, ay) + 2, hb = alt(bx, by) + 2; let cheio = 0, px = -1, py = -1;
    for (let i = 1; i < n; i++) { const t = i / n, x = (ax + (bx - ax) * t) | 0, y = (ay + (by - ay) * t) | 0; if (x === px && y === py) continue; px = x; py = y;
      if (x === (ax | 0) && y === (ay | 0) || x === (bx | 0) && y === (by | 0)) continue;
      if (J.hEff(x, y) > ha + (hb - ha) * t + .5) return false; if (J.occ[x * N + y] === 1) { if (++cheio > 1) return false; } else cheio = 0; }
    return true;
  }
  const colado = (ax, ay, bx, by) => hyp(ax - bx, ay - by) <= PERTO && Math.abs(alt(ax, ay) - alt(bx, by)) <= 2 && !J.edgeBlocked(ax | 0, ay | 0, bx | 0, by | 0);
  const metros = (ax, ay, bx, by) => hyp(ax - bx, ay - by, (alt(ax, ay) - alt(bx, by)) / M) * M;
  function cobre(ax, ay, bx, by) {                                           // quem atira de a em b encontra cobertura perto de b? (a mesma conta do combate)
    const d = hyp(bx - ax, by - ay); if (d < PERTO) return 0; const N = J.N, hm = Math.max(alt(ax, ay), alt(bx, by)) + 1;
    for (let i = 1, n = Math.ceil(d * 4); i < n; i++) { const t = i / n; if ((1 - t) * d > 2.5) continue; const x = (ax + (bx - ax) * t) | 0, y = (ay + (by - ay) * t) | 0;
      if (x === (bx | 0) && y === (by | 0) || x === (ax | 0) && y === (ay | 0)) continue; if (x < 0 || y < 0 || x >= N || y >= N) continue;
      const k = x * N + y; if (J.occ[k] === 1 || J.TM[k] === 99 || J.treeAt(x, y) || J.hEff(x, y) > hm) return 3; }
    return 0;
  }
  const ocupadas = (menos) => { const s = new Set(); for (const u of J.unidades()) if (u.id !== menos) s.add((u.x | 0) * J.N + (u.y | 0)); return s; };

  // ---------- armas e chance ----------
  const TIRO = { Kunai: 'kunai', Shuriken: 'shuriken', Senbon: 'senbon', 'Arco curto': 'flecha', 'Besta leve': 'flecha', 'Virote de balestra': 'virote', 'Bala de canhão': 'bala', 'Salva de flechas': 'salva' };
  const ARS = new Map();
  function arsenal(n) {                                                      // { cc: golpe de perto, tiros: [...] } com o dano de cada arma, e não o maior número da ficha
    const b = bicho(n); if (!b) return { cc: { nm: 'Golpe', t: n.dano }, tiros: n.fig ? [] : [{ nm: 'Kunai', t: Math.max(1, n.dano - 1), alc: 15, v: 'kunai' }] };
    const k = b.id + ':' + n.nc; let A = ARS.get(k);
    if (!A) { const F = J.bFicha(b, n.nc), D = J.persCalc(F), L = F.inv.armas.map((w, i) => ({ nm: w.n, t: D.armas[i].t, alc: parseInt(w.alc) || 0, des: w.usa === 'des' }));
      const perto = L.filter(w => !TIRO[w.nm] || w.nm === 'Kunai'), cc = perto.reduce((a, w) => w.t >= a.t ? w : a, { nm: 'Desarmado', t: D.bonus.forca });
      A = { saque: cc.t + (cc.des ? 0 : Math.max(0, D.bonus.des - D.bonus.forca)), cc: { nm: cc.nm === 'Desarmado' ? 'Golpe' : cc.nm, t: cc.t, alc: cc.nm === 'Tentáculos' ? 4 : 0 }, tiros: L.filter(w => TIRO[w.nm]).map(w => ({ nm: w.nm === 'Shuriken' ? 'Shuriken ×3' : w.nm, t: w.t + (w.nm === 'Shuriken' ? 2 : 0), alc: w.alc, v: TIRO[w.nm] })),
        nat: L, ini: J.bStats(b, n.nc).dano }; ARS.set(k, A); }
    const dif = n.dano - A.ini; if (!dif || n.dano === J.bDanoVelho(b, n.nc)) return A;      // o mestre mudou o dano à mão: a diferença vale para todas as armas
    const m = w => Object.assign({}, w, { t: Math.max(0, w.t + dif) }); return { saque: Math.max(0, A.saque + dif), cc: m(A.cc), tiros: A.tiros.map(m), nat: A.nat, ini: A.ini };
  }
  const P2 = Array.from({ length: 17 }, (_, s) => s < 2 ? 0 : (8 - Math.abs(s - 9)) / 64), grau = n => n >= 15 ? 4 : n >= 12 ? 3 : n >= 9 ? 2 : 1;
  // { p: chance de acertar, g: soma dos graus já com a chance } para um ataque, com a defesa anunciada do alvo
  function chance(at, alvo, o, extra) {
    const st = J.statsDe(at), bonus = (o.cc ? st.cc : st.cd) + J.condPen(at, o.cc ? 'cc' : 'cd').v; let p = 0, g = 0; const soma = f => { for (let n = 2; n <= 16; n++) { const q = P2[n] * (n >= 15 ? 1 : n <= 3 ? 0 : f(n + bonus)); p += q; g += q * grau(n); } return { p, g }; };
    if (alvo[0] === 'k') { const d = 9 + (J.statsDe(alvo).esq || 0); return soma(t => t >= d ? 1 : 0); }
    const did = J.montariaDe(alvo) || alvo; let tipo = J.defesaEscolhida(did); if (tipo === 'kaw' || tipo === 'blo' && (o.area || o.pj || !J.armado(did))) tipo = 'esq';
    const df = J.defesaDe(did, { cc: !!o.cc, area: !!o.area, dist: !o.cc && !o.area, voa: J.vooDe(at) }); if (df.auto) return { p: 1, g: 1.8 };
    if (tipo === 'esq') { const d = (Number.isFinite(df.v) ? df.v : 9) + (extra || 0); return soma(t => t >= d ? 1 : 0); }
    const sa = J.statsDe(did), b = (tipo === 'ant' ? sa.lm : sa.cc) + J.condPen(did, 'def', { cc: !!o.cc, area: !!o.area }).v + (extra || 0);
    return soma(t => { let q = 0; for (let m = 2; m <= 14; m++) if (m <= 3 || t > m + b) q += P2[m]; return q; });
  }

  // ---------- quem cada um vê ----------
  const VISTO = new Map();                                                   // alvo -> último lugar conhecido, para procurar quem se escondeu
  const deFora = C => ['inconsciente', 'estavel', 'morrendo', 'morto'].some(k => C.ef.has(k));
  function alvosDe(id) {
    const eu = J.posDe(id), n = J.npcPorId(id), sente = perfil(n).sente, us = J.unidades(), olhos = us.filter(u => u.id[0] === 'n' && !deFora(J.condsDe(u.id)) && !(J.npcPorId(u.id) || {}).fig), out = [];
    for (const u of us) { if (u.id[0] === 'n' || deFora(J.condsDe(u.id))) continue; const C = J.condsDe(u.id), d = hyp(u.x - eu.x, u.y - eu.y);
      if (u.id[0] === 'c' && !J.CHARS.includes(u.id.slice(2))) continue; const escondido = (C.ef.has('imerso') || C.ef.has('imerso_anda')) && d > 5 && !sente;
      if (escondido || !olhos.some(z => ve(z.x, z.y, u.x, u.y) && (hyp(u.x - z.x, u.y - z.y) < 2.5 || J.camuflagem(u.id, z.id) < 2))) continue;
      if (sente && u.id[0] === 'k') continue; const v = J.condVida(u.id);
      VISTO.set(u.id, { x: u.x, y: u.y, s: J.scene.id }); out.push({ id: u.id, x: u.x, y: u.y, C, v: v && v.vt ? Math.max(1, v.va) : 12, f: v && v.vt ? lim(v.va / v.vt, 0, 1) : 1 }); }
    const forca = u => { const s = J.statsDe(u.id); return s.cc + s.cd + (s.vit || 0) / 8; }, selos = u => { const s = J.statsDe(u.id); return (s.esp || 0) + Math.max(0, ...Object.values(s.pod || {}).map(Number)); };
    for (const u of out) { u.forca = forca(u); u.selos = selos(u); u.soz = Math.min(...out.filter(z => z !== u).map(z => hyp(z.x - u.x, z.y - u.y)), 8); }
    return out;
  }
  // por padrão os inimigos espalham os golpes e não repetem a técnica em área duas rodadas seguidas; no jogo sem dó focam em quem está caindo
  let duro = false; try { duro = localStorage.getItem('mvila:duro') === '1'; } catch (e) {} const AREA = new Map();
  const TEIMA = new Map();                                                   // quem cada um já está perseguindo
  function gosto(n, pf, u, L) {                                              // quanto este inimigo prefere este alvo, na mesma unidade do dano esperado
    const mx = k => Math.max(1, ...L.map(z => z[k])); let g = 0;
    if (pf.alvo === 'fraco') g += 4 * (1 - u.forca / mx('forca')); else if (pf.alvo === 'forte') g += 4 * u.forca / mx('forca'); else if (pf.alvo === 'isolado') g += Math.min(4, u.soz * .8);
    else if (pf.alvo === 'ferido') g += 5 * (1 - u.f); else if (pf.alvo === 'caido') g += u.C.ef.has('caido') ? 5 : 0; else if (pf.alvo === 'preso') g += u.C.flag('semMov') ? 5 : 0; else if (pf.alvo === 'selos') g += 4 * u.selos / mx('selos');
    if (u.C.ef.has('fascinado') || u.C.ef.has('sonolento')) g -= duro ? 3 : 6;      // bater nele quebra a ilusão que o segura
    if (pf.falcao && J.npcs.some(q => q.b === 'falcao_s' && q.s === n.s && TEIMA.get(q.id) === u.id && !deFora(J.condsDe('n:' + q.id)))) g += 4;      // o falcão mostra em quem atirar
    if (TEIMA.get(n.id) === u.id) g += pf.teima ? 6 : 1; if (u.f < .3) g += duro ? 1.5 : -1;
    { let q = 0; const m = duro || n.b === 'lobo' ? 2 : 1; for (const [k, v] of TEIMA) if (v === u.id && k !== n.id) q++; if (q > m) g -= (q - m) * (duro ? .5 : 1.4); }  /* muita gente em cima do mesmo: procura outro */ if (u.id[0] === 'p') g -= 2; return g;
  }

  // ---------- técnicas que sabem usar ----------
  const EFS = ['canhao', 'orbe', 'raio', 'tremor', 'flechas', 'ricochete', 'coluna', 'sopro', 'missil', 'onda_exp', 'correnteza', 'algemar'];
  function tecnicas(n, st) {
    const out = [], ca = n.cha ? n.ca : 0; if (!n.pod || ca <= 1) return out;
    for (const el in n.pod) { const nv = n.pod[el]; for (const ef of EFS) { const F = J.EFE[ef]; if (!F || F.nv > nv || !(J.PERMITE[el] || []).includes(ef)) continue;
      for (const k of nv > F.nv ? [nv, Math.max(F.nv, Math.ceil(nv / 2))] : [nv]) { const p = J.tqCalc(el, ef, k, st, {}); if (p.custo >= ca || out.some(z => z.ef === ef && z.nv === k && z.el === el)) continue; out.push({ el, ef, nv: k, F, p }); } } }
    return out;
  }

  // ---------- o plano do turno ----------
  // Junta tudo o que daria para fazer (cada casa alcançável × cada arma ou técnica × cada alvo) e fica com o melhor: dano esperado,
  // gosto do inimigo pelo alvo e se a casa serve ao papel dele (distância, cobertura, altura, flanco, fila).
  function planeja(id, L, pf, o) {
    o = o || {}; const n = J.npcPorId(id), eu = J.posDe(id), N = J.N, st = J.statsDe(id), C = J.condsDe(id), g = J.tatGasto(id), me = meio(n), A = arsenal(n), k0 = (eu.x | 0) * N + (eu.y | 0);
    const anda = !g.mv && !g.am && !J.condMov(id).msg && !C.ef.has('tonto'), bate = !g.pa && !C.flag('semAtq') && !o.soAnda, orc = J.condDesl(id, J.desloc(id)), ocup = ocupadas(id), pg = perigos();
    const alcance = max => { const m = campo(eu.x | 0, eu.y | 0, { meio: me, max, ocup, perigo: pg }); const f = folga(bicho(n)); if (f) for (const k of [...m.dist.keys()]) if (k !== k0 && !cabe((k / N) | 0, k % N, me, 0, ocup)) m.dist.delete(k); return m; };
    const mapa = anda ? alcance(orc) : { dist: new Map([[k0, 0]]), prev: new Map(), k0, orc: 0 };
    const amigos = J.unidades().filter(u => u.id[0] === 'n' && u.id !== id && !deFora(J.condsDe(u.id)) && !(J.npcPorId(u.id) || {}).fig), grupo = amigos.filter(u => mesmoBando(n, J.npcPorId(u.id)));
    const lider = pf.p === 'lider' && grupo.length >= 2, dist = longeP(pf) && (pf.p !== 'lider' || lider), faixa = pf.d || [10, 16], tecs = bate ? tecnicas(n, st) : [], cache = new Map();
    const ch = (u, op, ex) => { const k = u.id + (op.cc ? 'c' : op.area ? 'a' : op.pj ? 'p' : 'd') + ex; let v = cache.get(k); if (!v) cache.set(k, v = chance(id, u.id, op, ex)); return v; };
    const val = (u, base, c) => { const e = base * c.g; return Math.min(e, u.v * 1.1) + (e >= u.v && duro ? 5 : 0) + c.p * gosto(n, pf, u, L); };
    // quanto uma casa agrada
    const casa = (x, y, k, d) => { const cx = x + .5, cy = y + .5; let s = -.03 * d, dn = 1e9, perto = null; for (const u of L) { const q = metros(cx, cy, u.x, u.y); if (q < dn) { dn = q; perto = u; } }
      if (pg.has(k)) s -= 40; if (me === 'terra' && J.isWater(J.TM[k])) s -= 7; if (!perto) return s;
      if (dist) { s += dn < faixa[0] ? -(faixa[0] - dn) * .45 : dn > faixa[1] ? -(dn - faixa[1]) * .22 : 1; if (dn < 3.2) s -= 2; if (cobre(perto.x, perto.y, cx, cy)) s += pf.cobre ? 2 : 1; if (pf.alto) s += .35 * lim(J.hEff(x, y) - alt(perto.x, perto.y), -2, 8);
        if (pf.muda && k === k0) s -= 1.5; if (pf.agua) { let a = 0; for (let i = -2; i <= 2 && !a; i++) for (let j = -2; j <= 2; j++) { const q = (x + i) * N + y + j; if (x + i >= 0 && y + j >= 0 && x + i < N && y + j < N && J.isWater(J.TM[q])) { a = 1; break; } } s += a * 1.5; } }
      else s -= .16 * Math.max(0, dn - 3);                                    // quem luta de perto chega perto, mesmo quando solta uma técnica
      let junto = 0; for (const u of grupo) { const q = hyp(u.x - cx, u.y - cy); if (q <= 1.5) junto++; } s += pf.fila ? Math.min(2, junto) * .8 : -junto * .15;
      if (pf.protege) for (const u of grupo) if (longeP(perfil(J.npcPorId(u.id)))) { const a = [perto.x - u.x, perto.y - u.y], l = hyp(...a) || 1, t = ((cx - u.x) * a[0] + (cy - u.y) * a[1]) / (l * l); if (t > .15 && t < .9 && Math.abs((cx - u.x) * a[1] - (cy - u.y) * a[0]) / l < 1.6) { s += 1.2; break; } }
      return s; };
    // o melhor ataque a partir de uma casa
    const ataque = (x, y) => { const cx = x + .5, cy = y + .5; let b = null; const poe = (v, a) => { if (!b || v > b.v) b = Object.assign({ v }, a); };
      const coladoA = dist && L.some(u => colado(cx, cy, u.x, u.y));
      for (const u of L) { const m = metros(cx, cy, u.x, u.y), voa = J.vooDe(u.id) && !J.vooDe(id), junto = colado(cx, cy, u.x, u.y);
        if (!voa && (junto || A.cc.alc && m <= A.cc.alc + .5) && !(lider && x * N + y !== k0)) {      // o chefe do bando não sai batendo enquanto tem gente na frente
          let fl = 0; for (const q of amigos) { const a = [cx - u.x, cy - u.y], c = [q.x - u.x, q.y - u.y], la = hyp(...a), lc = hyp(...c); if (lc * M <= 3 && la * M <= 3 && (a[0] * c[0] + a[1] * c[1]) / (la * lc || 1) < -.7) { fl = 1; break; } }
          poe(val(u, A.cc.t, ch(u, { cc: 1 }, fl ? -1 : 0)) + (fl ? pf.p === 'flanco' ? 3 : 1 : 0), { k: 'cc', u, w: A.cc }); }
        const vis = m < 40 && ve(cx, cy, u.x, u.y); if (!vis) continue; const cob = J.vooDe(id) ? 0 : cobre(cx, cy, u.x, u.y);
        for (const w of A.tiros) if (m <= (voa ? w.alc / 2 : w.alc)) poe(val(u, w.t, ch(u, {}, cob)) - (junto ? 2 : 0), { k: 'tiro', u, w });
        if (pf.tarja && m <= 15 && m > 5) { const al = L.filter(z => hyp(z.x - u.x, z.y - u.y) <= 1.5), am = amigos.filter(z => hyp(z.x - u.x, z.y - u.y) <= 1.5).length; poe(al.reduce((s, z) => s + val(z, 4, ch(z, { area: 1 }, 0)), 0) - am * 9 + 1, { k: 'tarja', u, al }); }
        for (const t of tecs) { const T = t.F.t, alc = t.p.alc; let v = null, a = null;
          if (T === 'area') { if (!duro && J.cmb.r - (AREA.get(n.id) || -9) < 2) continue; const ori = t.F.forma === 'explosao'; if (!ori && m > alc && t.F.forma !== 'cone' && t.F.forma !== 'linha' && t.F.forma !== 'onda') continue; const l = hyp(u.x - cx, u.y - cy) || 1, dr = [(u.x - cx) / l, (u.y - cy) / l], f = J.formaDe(t.ef, [cx, cy], ori ? [cx, cy] : [u.x, u.y], dr, Object.assign({ nv: t.nv }, t.p), 'meia'); if (!f) continue;
              const al = L.filter(z => J.naForma(f, z.x, z.y, J.CORPO)); if (!al.length) continue; const am = amigos.filter(z => J.naForma(f, z.x, z.y, J.CORPO)).length;
              v = al.reduce((s, z) => s + (t.ef === 'tremor' ? z.C.ef.has('caido') ? 0 : 4 * ch(z, { area: 1 }, 0).p : val(z, t.p.dano || 0, ch(z, { area: 1 }, 0))), 0) - am * 9 + (al.length > 1 && pf.alvo === 'junto' ? 2 : 0); a = { k: 'tec', u, t, pt: [u.x, u.y] }; }
          else { if (m - .5 > (voa ? alc / 2 : alc) || J.vooDe(u.id) && !J.vooDe(id) && T !== 'alvo' && T !== 'raio') continue; const c = ch(u, { pj: 1 }, cob);
              if (t.ef === 'algemar') v = u.C.flag('semMov') ? 0 : 7 * c.p + c.p * gosto(n, pf, u, L); else v = val(u, t.ef === 'flechas' ? (t.p.dano || 2) * t.nv + (J.ELEM[t.el].dano || 0) : t.p.dano || 0, c); a = { k: 'tec', u, t }; }
          v -= 2.5 * t.p.custo / Math.max(1, n.ca); if (junto && dist) v -= 1; if (!dist && v > 0) v *= .8; poe(v, a); }
      }
      if (b && dist && coladoA && b.k !== 'cc') b.v -= .5; return b; };
    const jaPerto = !dist && !pf.sai && L.some(u => colado(eu.x, eu.y, u.x, u.y));              // quem já está em cima não fica trocando de casa à toa
    const tiles = [...mapa.dist].map(([k, d]) => { const x = (k / N) | 0, y = k % N; return { k, x, y, d, s: casa(x, y, k, d) - (jaPerto && k !== k0 ? 1.4 : 0) }; });
    const aqui = tiles.find(t => t.k === k0) || { k: k0, x: eu.x | 0, y: eu.y | 0, d: 0, s: 0 }, caminho = (m, k) => { const p = J.caminhoAte(m, k); return p; };
    if (bate && pf.espera && !o.semEspera && (!n.vit || n.va >= n.vit) && !L.some(u => metros(eu.x, eu.y, u.x, u.y) <= orc * .7 + 3)) return { t: 'espera', txt: 'espera parado, com a mão na espada' };
    if (bate) {
      let m = null; for (const t of tiles) { const a = ataque(t.x, t.y); if (a && a.v > 0 && (!m || a.v + t.s > m.v)) m = { v: a.v + t.s, a, t }; }
      if (m) {                                                               // atacar daqui e depois sair, ou ir e atacar?
        const ja = ataque(aqui.x, aqui.y), some = (pf.sai || dist) && mapa.dist.size > 1; let dep = null;
        const fora = t => t.s + (pf.sai && !dist ? Math.min(Math.min(...L.map(u => hyp(u.x - t.x - .5, u.y - t.y - .5))), 5) * .9 : 0);
        if (ja && ja.v > 0 && some) { for (const t of tiles) { if (t.k === k0) continue; const s = fora(t); if (!dep || s > dep.s) dep = { t, s }; }
          if (dep && ja.v + dep.s > m.v && dep.s > fora(aqui) + .4) return { t: 'ataca', a: ja, depois: caminho(mapa, dep.t.k) }; }
        return { t: 'ataca', a: m.a, antes: m.t.k === k0 ? null : caminho(mapa, m.t.k) }; }
    }
    if (!anda) return { t: 'espera', txt: bate ? 'não alcança ninguém daqui' : '' };
    // ninguém ao alcance: aproxima-se pelo caminho de verdade, e não em linha reta
    const T = L.slice().sort((a, b) => metros(eu.x, eu.y, a.x, a.y) - gosto(n, pf, a, L) * 1.5 - metros(eu.x, eu.y, b.x, b.y) + gosto(n, pf, b, L) * 1.5).slice(0, 3); let rota = null;
    for (const sobe of me === 'ninja' ? [false, true] : [false]) { for (const u of T) { const f = campo(u.x | 0, u.y | 0, { meio: me === 'agua' ? 'agua' : me, max: 240, perigo: pg, sobe, cruza: 1, ocup }); const d = f.dist.get(k0); if (d !== undefined && (!rota || d < rota.d)) rota = { d, f, u, sobe }; } if (rota) break; }
    const vai = (m, sc) => { let b = null; for (const [k, d] of m.dist) { const v = sc(k, d); if (v != null && (!b || v < b[1])) b = [k, v]; } return b && b[0] !== m.k0 ? caminho(m, b[0]) : null; };
    if (!rota) { if (dist || !L.length) return { t: 'espera', txt: 'não acha caminho até o grupo' };                                                                           // sem caminho: sai da vista em vez de ficar parado no alvo
      const p = vai(mapa, k => { const x = (k / N) | 0, y = k % N; return (L.some(u => ve(u.x, u.y, x + .5, y + .5)) ? 20 : 0) + mapa.dist.get(k) * .1; }); return { t: 'anda', p, txt: p ? 'não tem como chegar e procura abrigo' : 'não tem como chegar' }; }
    if (lider && rota.d <= faixa[1] + 4) return { t: 'espera', txt: 'fica atrás e manda os outros' };
    let m2 = rota.sobe ? campo(eu.x | 0, eu.y | 0, { meio: me, max: orc, ocup, perigo: pg, sobe: true }) : mapa, corre = 0;
    const falta = m => { let b = 1e9; for (const [k] of m.dist) { const f = rota.f.dist.get(k); if (f !== undefined && f < b) b = f; } return b; };
    const meta = dist ? faixa[1] : 3; if (bate && !o.semCorrida && !pf.fila && !pf.espera && !C.flag('lento') && falta(m2) > meta + 1) { corre = 1; }
    return { t: 'anda', corre, alvo: rota.u, monta: x => { const m = x > orc ? campo(eu.x | 0, eu.y | 0, { meio: me, max: x, ocup, perigo: pg, sobe: rota.sobe }) : m2;
      return vai(m, k => { const f = rota.f.dist.get(k); if (f === undefined || m.dist.get(k) >= 30 && pg.has(k)) return null; const alvo = dist ? Math.max(0, faixa[0] - f) * 1.5 : 0; return f + alvo + (pg.has(k) ? 60 : 0) + (me === 'terra' && J.isWater(J.TM[k]) ? 3 : 0) + m.dist.get(k) * .001; }); }, orc };
  }
  function cabe(x, y, me, r, ocup) {                                         // bicho grande não para espremido: as casas em cruz precisam estar livres
    const N = J.N, h = J.hEff(x, y); let ruim = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!pisa(x + a, y + b, h, me)) ruim++; } if (ruim > 2) return false;
    if (r) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (!pisa(x + a, y + b, h, me) || ocup && ocup.has((x + a) * N + y + b)) return false; return true;
  }
  const mesmoBando = (a, b) => !!(a && b && a !== b && (a.gr ? a.gr === b.gr : !b.gr && a.b && b.b && (J.bPorId(a.b) || {}).fam === (J.bPorId(b.b) || {}).fam));

  // ---------- fuga ----------
  function querFugir(id, n, pf, L) {
    const C = J.condsDe(id), b = bicho(n); if (C.ef.has('amedrontado') || C.ef.has('assustado')) return 'medo'; if (n.es === 'f') return 'segue'; if (!pf.foge || !L.length || b && b.x.chefe) return null;
    const r = n.vit ? n.va / n.vit : 1; if (typeof pf.foge === 'number') return r < pf.foge || pf.foge >= 1 ? 'ferido' : null;
    const T = J.npcs.filter(q => q.s === n.s && !q.fig && mesmoBando(n, q)), fora = T.filter(q => deFora(J.condsDe('n:' + q.id)) || q.es === 'f' || q.oc && q.es === 's');
    if (pf.foge === 'sozinho') return n.f2 || !J.npcs.some(q => q.s === n.s && q.b === 'marionete' && !deFora(J.condsDe('n:' + q.id))) ? 'sozinho' : null;
    if (pf.foge === 'bando') return T.some(q => q.b === 'chefe_bando' && fora.includes(q)) || T.length >= 2 && fora.length >= (T.length + 1) / 2 ? 'bando' : null;
    if (pf.foge === 'matilha') return T.length >= 2 && fora.length >= T.length && r < .6 ? 'bando' : null; return null;
  }
  async function foge(id, n, L, por) {
    if (!n.es && por !== 'medo') { n.es = 'f'; if (!n.oc) J.fala(id, bicho(n) && bicho(n).x.fera ? '…!' : por === 'bando' ? 'Recuar!' : 'Chega!'); J.aviso(`${n.nome} ${n.b === 'contrabandista' ? 'não quer lutar: joga fumaça e corre com a carga' : por === 'bando' ? 'perdeu a coragem e foge' : por === 'sozinho' ? 'ficou sem marionetes e foge' : bicho(n) && bicho(n).x.fera ? 'recua, ferido' : 'desiste da luta e foge'}`, id);
      if (n.b === 'contrabandista' && !J.condsDe(id).flag('semAcao')) { const p = J.posDe(id); J.fumaca(id, p.x, p.y); J.tatMarca(id, 'pa'); await J.espera(600); } }
    const eu = J.posDe(id), N = J.N, dmin = (x, y) => L.length ? Math.min(...L.map(u => hyp(u.x - x, u.y - y))) : 99, some = () => { const p = J.posDe(id); return dmin(p.x, p.y) * M >= 24 && !L.some(u => ve(u.x, u.y, p.x, p.y)) || dmin(p.x, p.y) * M >= 40; };
    if (some() && por !== 'medo') { sai(id, n); return; }
    const C = J.condsDe(id), g = J.tatGasto(id); if (!g.mv && !J.condMov(id).msg && !C.ef.has('tonto')) {
      const orc = J.condDesl(id, J.desloc(id)), corre = !C.flag('lento') && !g.pa ? J.corrida(id) : 0, m = campo(eu.x | 0, eu.y | 0, { meio: meio(n), max: orc + corre, ocup: ocupadas(id), perigo: perigos() }); let b = null;
      for (const [k, d] of m.dist) { const x = (k / N) | 0, y = k % N, dn = dmin(x + .5, y + .5), v = dn * M + (dn > 6 && !L.some(u => ve(u.x, u.y, x + .5, y + .5)) ? 10 : 0) - d * .02; if (!b || v > b[1]) b = [k, v]; }
      if (b && b[0] !== m.k0) { await J.anda(id, J.caminhoAte(m, b[0])); if (corre) J.tatMarca(id, 'pa'); } }          // só escapa na próxima vez dele: dá tempo de alguém ir atrás
    if (!J.tatGasto(id).pa && !J.condsDe(id).flag('semAtq')) { const p = J.posDe(id), u = L.find(z => colado(p.x, p.y, z.x, z.y)); if (u) await ataca(id, { k: 'cc', u, w: arsenal(n).cc }); }     // encurralado: ainda morde
  }
  const FORA = new Set();                                                    // quem escapou sai da ordem depois da vez dele
  function sai(id, n) { n.es = 's'; n.oc = 1; FORA.add(id); J.publicar(true); J.aviso(`${n.nome} escapou: ficou oculto no mapa, se quiserem perseguir`, id); }
  function tiraFora() { if (!FORA.size) return; const c = J.cmb, at = c && c.ordem[c.vez]; for (const id of [...FORA]) if (!at || at.id !== id) { J.foraDaOrdem(id); FORA.delete(id); } J.publicar(true); }

  // ---------- agir ----------
  async function ataca(id, a) {
    const n = J.npcPorId(id); if (!n) return; if (n.oc) { n.oc = 0; J.publicar(true); J.aviso(`${n.nome} sai do esconderijo e ataca!`); await J.espera(350); }
    TEIMA.set(n.id, a.u.id); vira(id, a.u.x, a.u.y); J.foca(id, false, a.u);
    if (a.k === 'cc') { const mn = manobra(n, a.u); J.golpe(id, [[a.u.id, a.w.t]], { cc: 1, nm: mn ? (mn === 'agarrar' ? 'Agarrar: ' : 'Derrubar: ') + a.w.nm : a.w.nm, mn, pen: mn && !bicho(n).apt.includes('Lutador') ? -2 : 0 }); } else if (a.k === 'tiro') { J.tiro(id, a.u, a.w.v); await J.espera(260); J.golpe(id, [[a.u.id, a.w.t]], { nm: a.w.nm }); }
    else if (a.k === 'tarja') { J.tiro(id, a.u, 'kunai'); await J.espera(320); J.explode(a.u.x, a.u.y); J.golpe(id, a.al.map(u => [u.id, 4]), { ar: 1, ex: 'tarja', nm: 'Kunai com tarja' }); }
    else if (a.k === 'area') J.golpe(id, a.al.map(u => [u.id, a.w.t]), { ar: 1, nm: a.w.nm });
    else if (a.k === 'tec') { if (a.t.F.t === 'area') AREA.set(n.id, J.cmb.r); if (!await J.tecnica(id, a.t.el, a.t.ef, a.t.nv, a.u.id, a.pt)) { const w = arsenal(n).cc, p = J.posDe(id); if (colado(p.x, p.y, a.u.x, a.u.y)) J.golpe(id, [[a.u.id, w.t]], { cc: 1, nm: w.nm }); else { J.tatMarca(id, 'pa'); return; } } }
    await J.espera(2900);
  }
  // Agarrar Agressivo e Derrubar Agressivo: golpe com −2 (sem Lutador) que prende ou derruba quem falhar no Vigor. Uma rodada sim, outra não
  const MAN = new Map();
  function manobra(n, u) {
    const b = bicho(n); if (!b || !J.cmb || J.cmb.r - (MAN.get(n.id) || -9) < 2) return ''; const C = J.condsDe(u.id); let r = '';
    if (b.apt.some(a => /^Agarrar/.test(a)) && !C.ef.has('agarrado') && !C.flag('semMov')) r = 'agarrar'; else if ((b.x.derruba || b.apt.some(a => /^Derrubar/.test(a))) && !C.ef.has('caido')) r = 'derrubar'; if (r) MAN.set(n.id, J.cmb.r); return r;
  }
  // vai até uma casa de onde alcança o alvo (dentro do deslocamento); devolve se chegou
  async function encosta(id, n, u, alc, longeDe, chega) {
    const p = J.posDe(id), ok = (x, y) => alc ? metros(x, y, u.x, u.y) <= alc && ve(x, y, u.x, u.y) : colado(x, y, u.x, u.y); if (ok(p.x, p.y)) return true; if (J.condMov(id).msg || J.tatGasto(id).mv) return false;
    const N = J.N, m = campo(p.x | 0, p.y | 0, { meio: meio(n), max: J.condDesl(id, J.desloc(id)), ocup: ocupadas(id), perigo: perigos() }); let b = null; for (const [k, d] of m.dist) { const x = ((k / N) | 0) + .5, y = k % N + .5; if (!ok(x, y)) continue; const v = d * .1 - (longeDe ? Math.min(6, ...longeDe.map(z => hyp(z.x - x, z.y - y))) : 0); if (!b || v < b[1]) b = [k, v]; }
    if (!b && chega) {                                                        // longe demais para esta vez: vai chegando
      const f = campo(u.x | 0, u.y | 0, { meio: meio(n), max: 160, cruza: 1, ocup: ocupadas(id) }); for (const [k, d] of m.dist) { const v = f.dist.get(k); if (v !== undefined && (!b || v + d * .01 < b[1])) b = [k, v + d * .01]; } if (b && b[0] !== m.k0) await J.anda(id, J.caminhoAte(m, b[0])); return false; }
    if (!b) return false; if (b[0] !== m.k0) await J.anda(id, J.caminhoAte(m, b[0])); return true;
  }
  async function cuida(id, n, L) {                                           // o médico: primeiro quem está morrendo, depois quem perdeu mais
    if (J.tatGasto(id).pa || J.condsDe(id).flag('semAtq')) return false; const p = J.posDe(id), T = [];
    for (const q of J.npcs) { if (q.s !== n.s || q.fig || !q.vit || q.es === 's' || eMaquina(q) || ['marionete', 'guardiao'].includes(q.b) || (bicho(q) || {}).x && bicho(q).x.fera && q.gr !== n.gr) continue; const C = J.condsDe('n:' + q.id); if (C.ef.has('morto') || C.ef.has('estavel')) continue; const f = q.va / q.vit, grave = C.ef.has('morrendo'), v = grave ? 4 : q === n ? (f < .4 ? 1.5 : 0) : f < .6 ? 1 + (.6 - f) * 3 : 0;
      if (v && (grave || n.ca >= 5)) { const z = J.posDe('n:' + q.id); T.push({ q, z, v: v - hyp(z.x - p.x, z.y - p.y) * .12 }); } }
    for (const { q, z } of T.sort((a, b) => b.v - a.v).slice(0, 3)) { if (q !== n && !await encosta(id, n, z, 0, L, 1)) { if (J.tatGasto(id).mv) break; continue; } vira(id, z.x, z.y); J.publicar(true); J.foca(id, false, z); J.medica(id, 'n:' + q.id); await J.espera(2600); return true; } return false;
  }
  // ---------- os poderes de nome próprio ----------
  // Ilusões (Magen e Fascinar): escolhe pelo que rende — a chance de o alvo falhar em Inteligência vezes o quanto aquilo atrapalha —, sem repetir a mesma
  // no mesmo alvo (a regra não deixa). Uma rodada sim, outra não; sem dó, toda rodada.
  const RENDE = { extase: 5, amedrontar: 3.5, confundir: 5, segurar: 4.5, adormecer: 5.5, anular_sentido: 4, desequilibrar: 3.5, petrificar: 5.5, adoecer: 4, atordoar: 4.5, paralisar: 8 };
  async function ilude(id, n, L) {
    const R = J.REG, b = bicho(n), st = J.statsDe(id), nv = (n.pod || {}).magen || 0, fas = !!(b && b.apt.includes('Fascinar')), C = []; if (!R || !nv && !fas || J.tatGasto(id).pa || J.condsDe(id).flag('semAtq') || J.cmb.r - (ESP.has(n.id) ? ESP.get(n.id) : -9) < (duro ? 1 : 2)) return false;
    for (const u of L) { if (u.id[0] !== 'c' || u.C.flag('semAcao') || R.ilusaoDe(u.id)) continue; const I = R.atrib(u.id, 'int'), opt = nv ? Object.keys(RENDE).filter(ef => J.EFE[ef].nv <= nv).map(ef => ['magen', ef, nv, RENDE[ef]]) : []; if (fas) opt.push(['apt', 'fascinar', 1, 5]);
      for (const [el, ef, k, v] of opt) { const p = J.tqCalc(el, ef, k, st, { alvos: [u.id], quem: id }); if (p.custo > n.ca - 1 || R.caiu(u.id, ef)) continue; let f = 0; for (let q = 2; q <= 16; q++) f += P2[q] * (q >= 15 ? 0 : q <= 3 || q + I < p.dif ? 1 : 0); if (f >= .3) C.push({ u, el, ef, nv: k, alc: p.alc, v: v * f - p.custo * .25 + .3 * gosto(n, perfil(n), u, L) + Math.random() }); } }
    for (const c of C.sort((x, y) => y.v - x.v).slice(0, 5)) { if (c.v < 1.5) break; if (!await encosta(id, n, c.u, c.alc, L)) { if (J.tatGasto(id).mv) break; continue; } ESP.set(n.id, J.cmb.r); vira(id, c.u.x, c.u.y); J.publicar(true); J.foca(id, false, c.u); if (await J.tecnica(id, c.el, c.ef, c.nv, c.u.id)) { await J.espera(3000); return true; } } return false;
  }
  // O selador cola a tarja-bomba no caminho, recua e espera alguém pisar: aí detona
  async function sela(id, n, L) {
    const R = J.REG, nv = (n.pod || {}).fuuin || 0, p = J.posDe(id), g = J.tatGasto(id); if (!R || nv < 4 || g.pa || J.condsDe(id).flag('semAtq')) return false;
    const Z = J.zonas().filter(z => z.ef === 'bakudan' && z.n === n.nome && z.s === n.s && z.g.k === 'disco'), pega = (z, u) => hyp(u.x - z.g.c[0], u.y - z.g.c[1]) <= z.g.r + .3;
    for (const z of Z) if (L.some(u => pega(z, u)) && n.ca >= Math.ceil(nv / 2) && !J.unidades().some(u => u.id[0] === 'n' && !deFora(J.condsDe(u.id)) && pega(z, u))) { if (!n.oc) J.fala(id, 'Selo: romper!'); await J.espera(600); R.pedido(id, 'deto:' + z.id); await J.espera(3400); return true; }
    if (Z.length || n.ca < nv + 2 || J.cmb.r - (ESP.has(n.id) ? ESP.get(n.id) : -9) < 3) return false; const u = L.slice().sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0], l = u ? hyp(u.x - p.x, u.y - p.y) : 0; if (!u || l * M > 18 || l * M < 3) return false;
    const pt = [p.x + (u.x - p.x) / l * .9, p.y + (u.y - p.y) / l * .9]; ESP.set(n.id, J.cmb.r); vira(id, u.x, u.y); J.publicar(true); J.foca(id, false, u); if (!await J.tecnica(id, 'fuuin', 'bakudan', nv, u.id, pt)) return false; J.aviso(`${n.nome} cola uma tarja no chão e recua`, id); await J.espera(1900);
    if (!J.tatGasto(id).mv && !J.condMov(id).msg) { const N = J.N, m = campo(p.x | 0, p.y | 0, { meio: meio(n), max: J.condDesl(id, J.desloc(id)), ocup: ocupadas(id), perigo: perigos() }); let b = null; for (const [k, d] of m.dist) { const x = ((k / N) | 0) + .5, y = k % N + .5, v = 2 * Math.min(hyp(x - pt[0], y - pt[1]), nv / 2 + 2.5) + Math.min(7, ...L.map(q => hyp(q.x - x, q.y - y))) - d * .05; if (!b || v > b[1]) b = [k, v]; } if (b && b[0] !== m.k0) await J.anda(id, J.caminhoAte(m, b[0])); vira(id, u.x, u.y); J.publicar(true); } return true;
  }
  // Estilo da Lótus: ferido, abre os portões do corpo; com eles abertos, levanta o alvo e derruba girando
  const ABRIU = new Set();
  async function lotus(id, n, L) {
    const b = bicho(n), k = lim(Math.floor((n.nc || 6) / 2) - 1, 1, 5), C = J.condsDe(id); if (!J.REG || !b || !b.apt.includes('Estilo da Lótus') || !n.vit) return false;
    if (!C.ef.has('portoes')) { if (n.va > n.vit * .6 || n.va < 8 || ABRIU.has(n.id) || J.tatGasto(id).pc) return false; ABRIU.add(n.id); if (!n.oc) J.fala(id, 'Portões, abram!'); if (await J.tecnica(id, 'hachimon', 'portoes', k, id)) await J.espera(2600); }
    if (J.tatGasto(id).pa || C.flag('semAtq') || J.cmb.r - (ESP.has(n.id) ? ESP.get(n.id) : -9) < 2) return false; const ef = k >= 3 ? 'ura_renge' : 'omote_renge', alc = J.tqCalc('hachimon', ef, k, J.statsDe(id), { quem: id }).alc;
    for (const u of L.filter(u => u.id[0] !== 'k' && !J.vooDe(u.id)).sort((x, y) => gosto(n, perfil(n), y, L) - gosto(n, perfil(n), x, L)).slice(0, 3)) { if (!await encosta(id, n, u, alc)) { if (J.tatGasto(id).mv) break; continue; } ESP.set(n.id, J.cmb.r); TEIMA.set(n.id, u.id); vira(id, u.x, u.y); J.publicar(true); J.foca(id, false, u); if (await J.tecnica(id, 'hachimon', ef, k, u.id)) { await J.espera(4400); return true; } } return false;
  }
  // Ninja que já levou um golpe guarda um Kawarimi para o próximo (uma vez por cena)
  const DEFESA = new Map();
  function prepara(id, n) {
    const b = bicho(n), R = J.REG; if (!R || !b || !['nin', 'tai', 'gen', 'apo'].includes(b.fam) || n.def === 'kaw' || R.KAWA.has(id) || !n.vit || n.va >= n.vit * .85 || n.ca < 2 || (n.nc || 1) < 5 || Math.random() > (duro ? .8 : .45)) return; DEFESA.set(n.id, n.def || 'esq'); n.def = 'kaw'; J.publicar(true);
  }

  function vira(id, x, y) { const n = J.npcPorId(id), p = J.posDe(id); if (!n || !p) return; const dx = x - p.x, dy = y - p.y; if (hyp(dx, dy) < .1) return; n.dr = dirDe(dx, dy); J.olha(n.id, dx, dy); }

  // ---------- o primeiro corte ----------
  // Mestre de iaido parado com a mão na espada: quem chega e para ao lado dele leva o corte na hora, fora da vez. Gasta a ação padrão da rodada dele,
  // então é um golpe só por rodada, antes ou depois. Só vale para o primeiro que chega: se já tem alguém colado, ele está trocando golpes, não esperando.
  const CERCA = new Map(), CORTOU = new Map(); let cortando = 0;
  function emGuarda(n) { if (!n || !perfil(n).espera || n.fig || n.s !== J.scene.id || n.es === 'f' || n.es === 's') return false; const id = 'n:' + n.id, c = J.cmb; if (!c || !c.on || c.r < 1 || c.s !== J.scene.id || !c.ordem.some(e => e.id === id) || J.tatGasto(id).pa) return false; const C = J.condsDe(id); return !deFora(C) && !C.flag('semAcao') && !C.flag('semAtq') && !C.ef.has('caido') && !C.ef.has('agarrado'); }
  const colados = p => J.unidades().filter(u => u.id[0] !== 'n' && !deFora(J.condsDe(u.id)) && colado(p.x, p.y, u.x, u.y));
  function levaCorte(uid) { const u = J.posDe(uid); return !!u && J.npcs.some(n => { if (!emGuarda(n)) return false; const p = J.posDe('n:' + n.id); return p && colado(p.x, p.y, u.x, u.y) && colados(p).every(z => z.id === uid) && alvosDe('n:' + n.id).some(z => z.id === uid); }); }
  function guarda() {
    const c = J.cmb; if (!J.ehMestre() || !c || !c.on || c.r < 1 || c.s !== J.scene.id) { if (CERCA.size) CERCA.clear(); return; }
    for (const n of J.npcs) { if (n.s !== J.scene.id || !perfil(n).espera) continue; const id = 'n:' + n.id, p = J.posDe(id); if (!p) continue; const P = colados(p); let q = CERCA.get(n.id);
      if (!q || hyp(q.x - p.x, q.y - p.y) > .05) { CERCA.set(n.id, { x: p.x, y: p.y, ja: new Set(P.map(u => u.id)), vem: new Map() }); continue; }      // foi ele que andou: não é ninguém chegando
      for (const k of [...q.ja]) if (!P.some(u => u.id === k)) q.ja.delete(k); for (const k of [...q.vem.keys()]) if (!P.some(u => u.id === k)) q.vem.delete(k);
      for (const u of P) { if (q.ja.has(u.id)) continue; const v = q.vem.get(u.id); if (!v || hyp(v[0] - u.x, v[1] - u.y) > .05) { q.vem.set(u.id, [u.x, u.y]); continue; }      // só passando
        if (J.TAT.ia || cortando) continue; q.ja.add(u.id); q.vem.delete(u.id); if (q.ja.size === 1 && emGuarda(n) && alvosDe(id).some(z => z.id === u.id)) primeiroCorte(id, n, u); } }
  }
  async function primeiroCorte(id, n, u) {
    cortando++; try { CORTOU.set(n.id, J.cmb.r); if (n.oc) n.oc = 0; vira(id, u.x, u.y); J.publicar(true); J.aviso(`${n.nome} saca a espada: primeiro corte em ${J.nomeDe(u.id)}!`, id); J.foca(id, false, u); await J.espera(320);
      const w = arsenal(n); J.golpe(id, [[u.id, w.saque ?? w.cc.t]], { cc: 1, nm: 'Primeiro corte: ' + w.cc.nm }); await J.espera(2700); } finally { cortando--; }
  }
  setInterval(guarda, 220);

  // some no chão e sai embaixo do grupo: escolhe a casa que pega mais gente
  async function mergulha(id, n, L, area) {
    const eu = J.posDe(id), N = J.N, r = J.condDesl(id, J.desloc(id)) * 1.5 / M, ocup = ocupadas(id); let b = null;
    for (const u of L) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const x = (u.x | 0) + dx, y = (u.y | 0) + dy; if (!dx && !dy || x < 0 || y < 0 || x >= N || y >= N || ocup.has(x * N + y) || hyp(x + .5 - eu.x, y + .5 - eu.y) > r || J.isWater(J.TM[x * N + y]) || !pisa(x, y, null, 'terra')) continue;
      const al = L.filter(z => colado(x + .5, y + .5, z.x, z.y)), v = (area ? al.length : 0) * 5 + gosto(n, perfil(n), u, L) + J.h32(x, y, semente(n.id)) % 100 / 100; if (!b || v > b.v) b = { x, y, al, u, v }; }
    if (!b) return false; J.aviso(`${n.nome} some debaixo do chão…`, id); J.nuvem(eu.x, eu.y, 'areia'); await J.espera(700); J.teleporta(id, b.x + .5, b.y + .5); J.tatMarca(id, 'mv'); J.nuvem(b.x + .5, b.y + .5, 'areia'); J.nuvem(b.x + .9, b.y + .2, 'areia'); await J.espera(350);
    const w = arsenal(n).cc; if (area) await ataca(id, { k: 'area', u: b.u, al: b.al, w: { nm: 'Sai do chão', t: w.t } }); else await ataca(id, { k: 'cc', u: b.u, w }); return true;
  }
  // a virada dos chefes, na metade da Vitalidade (uma vez)
  async function fase(id, n, pf, L) {
    n.f2 = 1; J.publicar(true); const F = pf.fase;
    if (F === 'cava' || F === 'cauda') J.aviso(`${n.nome} está ferido e se enterra: vai sair embaixo de alguém`, id);
    else if (F === 'agulhas') J.aviso(`${n.nome} abre o peito: agulhas!`, id); else if (F === 'jutsu') J.aviso(`${n.nome} larga a espada e forma selos`, id);
    else if (F === 'tripulacao') { J.aviso(`${n.nome} chama a névoa e a tripulação`, id); J.nevoeiro(id); const nc = Math.max(2, n.nc - 5), q = Math.max(2, Math.ceil(J.unidades().filter(u => u.id[0] === 'c').length / 2)), P = lugares(Array(q).fill(J.bPorId('pirata')), { forma: 'frente', perto: 1 }).filter(Boolean); for (const p of P) cria(J.bPorId('pirata'), nc, p[0], p[1], { gr: n.gr || 'g' + n.id.slice(0, 6), dr: p[2] }); J.publicar(true); }
    await J.espera(1100);
  }
  async function agulhas(id, n, L) {
    const p = J.posDe(id); let b = null; for (const u of L) { const l = hyp(u.x - p.x, u.y - p.y) || 1, al = L.filter(z => { const q = hyp(z.x - p.x, z.y - p.y); return q * M <= 10 && ve(p.x, p.y, z.x, z.y) && ((z.x - p.x) * (u.x - p.x) + (z.y - p.y) * (u.y - p.y)) / (q * l || 1) > .82; }); if (al.length && (!b || al.length > b.al.length)) b = { u, al }; }
    if (!b) return false; const w = (arsenal(n).nat || []).find(z => z.nm === 'Lâminas ocultas') || arsenal(n).cc; for (const u of b.al) J.tiro(id, u, 'senbon'); await ataca(id, { k: 'area', u: b.u, al: b.al, w: { nm: 'Agulhas em cone', t: w.t } }); return true;
  }

  // ---------- máquinas de guerra ----------
  // Máquina não luta sozinha: precisa de alguém de pé ao lado. Quem opera gasta a vez nisso; se alguém encosta nele, larga a máquina e se defende.
  const SERVE = new Set(['ashigaru', 'bandido', 'bandido_arco', 'pirata', 'saqueador', 'mercenario']), OPEROU = new Map(), LUTOU = new Map(), eMaquina = n => { const b = bicho(n); return !!(b && b.x.maquina); };
  function postos() {                                                        // máquina -> quem cuida dela (o mais perto, um para cada)
    const s = J.scene.id, Q = J.npcs.filter(n => n.s === s && eMaquina(n) && !deFora(J.condsDe('n:' + n.id))), G = Q.length ? J.npcs.filter(n => n.s === s && SERVE.has(n.b) && !n.fig && n.es !== 'f' && n.es !== 's' && !J.condsDe('n:' + n.id).flag('semAcao')) : [], P = [], out = new Map(), usa = new Set();
    for (const m of Q) for (const g of G) { const a = J.posDe('n:' + m.id), b = J.posDe('n:' + g.id), d = hyp(a.x - b.x, a.y - b.y); if (d < 14 && (mesmoBando(m, g) || !m.gr && !g.gr)) P.push([d, m.id, g.id]); }
    for (const [, m, g] of P.sort((a, b) => a[0] - b[0] || (a[1] + a[2] < b[1] + b[2] ? -1 : 1))) if (!out.has(m) && !usa.has(g)) { out.set(m, g); usa.add(g); } return out;
  }
  async function serve(id, n, L) {                                           // a vez de quem opera uma máquina; falso = não é o caso dele
    const par = [...postos()].find(([, g]) => g === n.id), m = par && J.npcPorId('n:' + par[0]); if (!m) return false; const p = J.posDe(id), q = J.posDe('n:' + m.id), u = L.find(z => colado(p.x, p.y, z.x, z.y));
    if (OPEROU.get(n.id) === J.cmb.r) { J.tatMarca(id, 'pa'); await J.espera(350); return true; }
    if (u && !J.condsDe(id).flag('semAtq')) { LUTOU.set(n.id, J.cmb.r); J.aviso(`${n.nome} larga a máquina e se defende`, id); await ataca(id, { k: 'cc', u, w: arsenal(n).cc }); return true; }
    if (hyp(p.x - q.x, p.y - q.y) <= 2.3) { vira(id, q.x, q.y); await J.espera(450); return true; }
    if (J.condMov(id).msg || J.tatGasto(id).mv) return false; const N = J.N, orc = J.condDesl(id, J.desloc(id)), mp = campo(p.x | 0, p.y | 0, { meio: meio(n), max: orc, ocup: ocupadas(id), perigo: perigos() }), f = campo(q.x | 0, q.y | 0, { meio: meio(n), max: 80, cruza: 1, ocup: ocupadas(id) }); let b = null;
    for (const [k, d] of mp.dist) { const v = f.dist.get(k); if (v === undefined) continue; const w = Math.max(2, v) + d * .01; if (!b || w < b[1]) b = [k, w]; } if (!b || b[0] === mp.k0) return false;
    J.aviso(`${n.nome} corre para operar: ${m.nome}`, id); await J.anda(id, J.caminhoAte(mp, b[0])); vira(id, q.x, q.y); J.publicar(true); await J.espera(400); return true;
  }
  function miraMaquina(id, n, L) {                                           // o melhor tiro desta máquina: { u, al, v } ou nada
    const X = bicho(n).x, w = arsenal(n).tiros[0], p = J.posDe(id), pf = perfil(n), amigos = J.unidades().filter(u => u.id[0] === 'n' && u.id !== id && !deFora(J.condsDe(u.id)) && !(J.npcPorId(u.id) || {}).fig); let m = null, preso = 0;
    for (const u of L) { const d = metros(p.x, p.y, u.x, u.y); if (d > w.alc || d < X.minimo || !X.alto && !ve(p.x, p.y, u.x, u.y)) continue; let al = [u], ruim = 0;
      if (X.raio) { const r = X.raio / M; al = L.filter(z => hyp(z.x - u.x, z.y - u.y) <= r); ruim = amigos.filter(z => hyp(z.x - u.x, z.y - u.y) <= r + .3).length; }
      else { const l = hyp(u.x - p.x, u.y - p.y), a = [(u.x - p.x) / l, (u.y - p.y) / l], reta = z => { const t = (z.x - p.x) * a[0] + (z.y - p.y) * a[1]; return Math.abs((z.x - p.x) * a[1] - (z.y - p.y) * a[0]) < .6 ? t : -1; }; ruim = amigos.filter(z => { const t = reta(z); return t > 1.2 && t < l; }).length; const tras = L.filter(z => z !== u && reta(z) > l && reta(z) <= l + 3 && ve(u.x, u.y, z.x, z.y))[0]; if (tras) al.push(tras); }
      const v = al.reduce((s, z) => { const c = chance(id, z.id, X.raio ? { area: 1 } : { pj: 1 }, X.raio ? 0 : cobre(p.x, p.y, z.x, z.y)); return s + Math.min(w.t * c.g, z.v * 1.1) + c.p * gosto(n, pf, z, L); }, 0) - ruim * 12; if (v > 0 && (!m || v > m.v)) m = { u, al, v }; else if (ruim) preso = 1; }
    return m || { preso };
  }
  async function opera(id, n) {                                              // a vez da máquina
    const X = bicho(n).x, gid = postos().get(n.id), g = gid && J.npcPorId('n:' + gid), p = J.posDe(id), q = g && J.posDe('n:' + gid), r = J.cmb.r, diz = async t => { J.aviso(`${n.nome}${t}`, id); await J.espera(900); };
    if (!g || hyp(q.x - p.x, q.y - p.y) > 2.4) return diz(' está sem ninguém para operar: não atira'); if (LUTOU.get(gid) === r) return diz(`: ${g.nome} está se defendendo e não atira`);
    if (r - (ESP.has(n.id) ? ESP.get(n.id) : -9) < X.recarga) { OPEROU.set(gid, r); vira('n:' + gid, p.x, p.y); J.publicar(true); return diz(`: ${g.nome} recarrega`); }
    const m = miraMaquina(id, n, alvosDe(id)); if (!m.u) return diz(m.preso ? ' segura o tiro: acertaria um aliado' : ' não tem ninguém na mira'); if (n.oc) { n.oc = 0; J.aviso(`${n.nome} estava escondida e abre fogo!`); }
    ESP.set(n.id, r); OPEROU.set(gid, r); TEIMA.set(n.id, m.u.id); vira(id, m.u.x, m.u.y); vira('n:' + gid, m.u.x, m.u.y); J.publicar(true); J.foca(id, false, m.u); await J.espera(700); if (!g.oc) J.fala('n:' + gid, X.raio ? 'Fogo!' : 'Soltar!'); await J.espera(350);
    const w = arsenal(n).tiros[0]; J.tiro(id, m.u, w.v); await J.espera(260); J.golpe(id, m.al.map(u => [u.id, w.t]), X.raio ? { ar: 1, nm: w.nm } : { pj: 1, nm: w.nm }); await J.espera(2900);
  }

  const ESP = new Map();                                                     // a rodada do último golpe especial de cada chefe: um a cada duas
  async function turno(id) {
    const n = J.npcPorId(id); if (!n || n.s !== J.scene.id) return; let C = J.condsDe(id); if (n.fig) return;
    if (C.flag('semAcao')) { if (!deFora(C)) await J.espera(700); return; }
    if (!n.oc) J.foca(id); await J.espera(350); if (eMaquina(n)) { await opera(id, n); return; } const pf = perfil(n), conf = C.ef.has('confuso') ? J.confuso(id) : 0; let L = alvosDe(id);
    if (conf >= 5 && conf <= 6) { J.aviso(`${n.nome} está confuso e não faz nada`, id); await J.espera(900); return; }
    if (conf >= 3 && conf <= 4) { const p = J.posDe(id), q = J.unidades().filter(u => u.id !== id && u.id[0] !== 'k' && !deFora(J.condsDe(u.id)) && colado(p.x, p.y, u.x, u.y))[0]; if (q) { await ataca(id, { k: 'cc', u: q, w: arsenal(n).cc }); return; } }
    if (C.ef.has('caido')) { J.levanta(id); J.aviso(`${n.nome} se levanta`, id); await J.espera(800); C = J.condsDe(id); }
    const por = conf === 1 || conf === 2 ? 'medo' : querFugir(id, n, pf, L); if (por) { await foge(id, n, L, por); return; }
    if (n.es) { n.es = ''; }
    if (SERVE.has(n.b) && await serve(id, n, L)) return;
    if (pf.cura && await cuida(id, n, L)) return;
    prepara(id, n); if (await ilude(id, n, L)) return; if (await sela(id, n, L)) return; if (await lotus(id, n, L)) return;
    if (!L.length) { if (pf.cura && await cuida(id, n, L)) return; await procura(id, n); return; }
    if (pf.fase && !n.f2 && n.vit && n.va <= n.vit / 2) await fase(id, n, pf, L);
    if ((pf.cava || pf.fase === 'cava' && n.f2) && !J.condMov(id).msg && !J.tatGasto(id).mv) { const p = J.posDe(id), longe = !L.some(u => colado(p.x, p.y, u.x, u.y)); if ((longe || n.f2) && J.cmb.r - (ESP.get(n.id) || -9) >= (longe && !n.f2 ? 1 : 2) && await mergulha(id, n, L, n.f2 || pf.fase === 'cauda')) { ESP.set(n.id, J.cmb.r); return; } }
    if (pf.fase === 'agulhas' && n.f2 && J.cmb.r - (ESP.get(n.id) || -9) >= 2 && await agulhas(id, n, L)) { ESP.set(n.id, J.cmb.r); return; }
    if (pf.espera && CORTOU.get(n.id) === J.cmb.r && J.tatGasto(id).pa) { vira(id, L[0].x, L[0].y); J.publicar(true); J.aviso(`${n.nome} volta a lâmina para a bainha e fica em guarda`, id); await J.espera(900); return; }      // o golpe desta rodada já saiu
    const pl = planeja(id, L, n.f2 && pf.fase === 'jutsu' ? Object.assign({}, pf, { p: 'jutsu', d: [6, 12] }) : pf);
    if (pl.t === 'ataca') { if (pl.antes && pl.antes.length) { await J.anda(id, pl.antes); } if (!J.npcPorId(id) || J.condsDe(id).flag('semAcao')) return; await ataca(id, pl.a); if (pl.depois && pl.depois.length && !J.TAT.parar && J.npcPorId(id) && !J.condMov(id).msg) { await J.anda(id, pl.depois); vira(id, pl.a.u.x, pl.a.u.y); J.publicar(true); } return; }
    if (pl.t === 'anda') { let max = pl.orc; if (pl.corre) max += J.corrida(id); const p = pl.monta ? pl.monta(max) : pl.p; if (pl.txt) J.aviso(`${n.nome} ${pl.txt}`, id); if (p && p.length) { await J.anda(id, p); if (pl.corre) J.tatMarca(id, 'pa'); if (pl.alvo) vira(id, pl.alvo.x, pl.alvo.y); J.publicar(true); } await J.espera(500); return; }
    if (pl.txt) J.aviso(`${n.nome} ${pl.txt}`, id); if (L[0]) { vira(id, L[0].x, L[0].y); J.publicar(true); } await J.espera(900);
  }
  async function procura(id, n) {                                            // ninguém à vista: vai ao último lugar em que viu alguém
    const eu = J.posDe(id), N = J.N, P = [...VISTO].filter(([k, q]) => q.s === J.scene.id && J.posDe(k) && !deFora(J.condsDe(k))).map(([, q]) => q).sort((a, b) => hyp(a.x - eu.x, a.y - eu.y) - hyp(b.x - eu.x, b.y - eu.y))[0]
      || J.unidades().filter(u => u.id[0] === 'c' && !deFora(J.condsDe(u.id)) && !J.condsDe(u.id).ef.has('imerso') && hyp(u.x - eu.x, u.y - eu.y) < 18).sort((a, b) => hyp(a.x - eu.x, a.y - eu.y) - hyp(b.x - eu.x, b.y - eu.y))[0];      // nunca viu ninguém, mas ouve a luta aqui perto
    if (!P || J.condMov(id).msg || J.tatGasto(id).mv) { J.aviso(`${n.nome} não vê ninguém e fica atento`, id); await J.espera(800); return; }
    if (hyp(P.x - eu.x, P.y - eu.y) < 2.5) for (const [k, q] of VISTO) if (q.x === P.x && q.y === P.y) VISTO.delete(k);
    const m = campo(eu.x | 0, eu.y | 0, { meio: meio(n), max: J.condDesl(id, J.desloc(id)), ocup: ocupadas(id), perigo: perigos() }), f = campo(P.x | 0, P.y | 0, { meio: meio(n), max: 200 }); let b = null;
    const lg = longeP(perfil(n)); for (const [k] of m.dist) { let v = f.dist.get(k); if (v === undefined) continue; if (lg) v = Math.abs(v - 9); if (!b || v < b[1]) b = [k, v]; } J.aviso(`${n.nome} ${VISTO.size ? 'perdeu o grupo de vista e procura' : 'ouve a luta e vai ver'}`, id); if (b && b[0] !== m.k0) await J.anda(id, J.caminhoAte(m, b[0])); await J.espera(600);
  }
  // a vez dos inimigos: o grupo inteiro (iniciativa em grupo) e, no automático, um atrás do outro até chegar a vez de um jogador
  async function joga() {
    const T = J.TAT; if (!J.ehMestre() || T.ia) return; T.parar = false; T.ia = '…'; while (cortando) await J.espera(150);
    try { for (let volta = 0; volta < 80; volta++) {
      const c = J.cmb; if (!c || !c.on || c.r < 1 || c.s !== J.scene.id) return; const e = c.ordem[c.vez]; if (!e || e.id[0] !== 'n') return;
      if (!J.unidades().some(u => u.id[0] === 'c' && !deFora(J.condsDe(u.id)))) { T.parou = c.r + ':' + c.vez; J.say('Nenhum personagem de pé: a vez fica com você'); return; }
      const G = c.gi && e.g ? c.ordem.filter(q => q.g === e.g && q.id[0] === 'n').map(q => q.id) : [e.id];
      for (const q of G) { if (T.parar) break; const x = J.cmb && J.cmb.ordem.find(z => z.id === q); if (!x || x.pa && x.mv) continue; T.ia = q; J.tatRender(true); try { await turno(q); } catch (err) { console.error(err); J.say(`${J.nomeDe(q)}: ${err.message}`); } }
      T.ia = '…'; const d = J.cmb; if (!d || !d.on) return; if (T.parar) { T.parou = d.r + ':' + d.vez; J.say('Parado: a vez continua com ' + J.nomeDe((d.ordem[d.vez] || {}).id)); return; }
      const at = d.ordem[d.vez]; if (at && G.includes(at.id)) { T.ia = null; J.cbProximo(1); T.ia = '…'; } tiraFora(); if (!T.auto) return; await J.espera(500);
    } } finally { T.ia = null; T.parar = false; J.tatRender(true); J.voltaCam(); }
  }
  setInterval(() => { const T = J.TAT, c = J.cmb; if (!T.auto || T.ia || cortando || !c || !c.on || c.r < 1 || c.s !== J.scene.id || !J.ehMestre() || T.parou === c.r + ':' + c.vez) return; const e = c.ordem[c.vez]; if (e && e.id[0] === 'n') joga(); }, 800);

  // ---------- onde nascem ----------
  function grupoPC() { return J.unidades().filter(u => u.id[0] === 'c' && J.CHARS.includes(u.id.slice(2))); }
  // lugares para uma lista de bichos: alcançáveis a pé, no terreno certo, livres, com espaço para os grandes, e na formação pedida
  // forma: frente (chegam juntos por um lado) · cerco (em volta) · bote (escondidos, perto) · guarda (parados, longe) · volta: [x, y, dir] ou null
  function lugares(L, o) {
    o = o || {}; const N = J.N, P = grupoPC(), cen = P.length ? [P.reduce((s, u) => s + u.x, 0) / P.length, P.reduce((s, u) => s + u.y, 0) / P.length] : o.centro || J.centro(); let c0 = null;
    for (let R = 0; R < 12 && !c0; R++) for (let a = -R; a <= R && !c0; a++) for (let b = -R; b <= R; b++) if (Math.max(Math.abs(a), Math.abs(b)) === R && pisa((cen[0] | 0) + a, (cen[1] | 0) + b, null, 'ninja', { portas: 1 })) { c0 = [(cen[0] | 0) + a, (cen[1] | 0) + b]; break; } if (!c0) return L.map(() => null);
    const forma = o.forma || 'frente', B = { frente: [16, 26], cerco: [10, 18], bote: [8, 16], guarda: [26, 44] }[forma], ocup = ocupadas(), pg = perigos(), alvo = P.length ? P : [{ x: c0[0] + .5, y: c0[1] + .5 }];
    const chao = campo(c0[0], c0[1], { meio: 'ninja', max: 90 }), seco = campo(c0[0], c0[1], { meio: 'terra', max: 90, seco: !J.isWater(J.TM[c0[0] * N + c0[1]]) });
    const maior = Math.max(...[...(seco.dist.size > 40 ? seco : chao).dist.values()].map(v => Math.min(v, 90))), esc = Math.min(1, maior * .8 / B[1]), lo = B[0] * esc, hi = B[1] * esc;     // sala pequena: a faixa encolhe junto
    let agua = null; const comAgua = () => { if (agua) return agua; agua = new Map(); const R = 28; for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const x = c0[0] + a, y = c0[1] + b; if (pisa(x, y, null, 'agua')) agua.set(x * N + y, hyp(a, b) * M); } return agua; };
    const ang = (x, y) => Math.atan2(y + .5 - cen[1], x + .5 - cen[0]), difA = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), SET = 16, setor = new Float32Array(SET), sd = o.semente == null ? (Math.random() * 1e9) | 0 : o.semente;
    const sec = L.some(b => meioB(b) === 'terra') ? seco : chao; for (const [k, d] of sec.dist) { if (d < lo || d > hi + 8) continue; const x = (k / N) | 0, y = k % N; if (Math.abs(J.hEff(x, y) - alt(c0[0], c0[1])) > 6) continue; setor[Math.floor((ang(x, y) + Math.PI) / (2 * Math.PI) * SET) % SET]++; }
    let lado = 0, mv = -1; for (let i = 0; i < SET; i++) { const v = Math.min(14 + L.length * 2, setor[i] + .5 * (setor[(i + 1) % SET] + setor[(i + SET - 1) % SET])) * (1 + J.h32(i, sd, 5) % 100 / 160); if (v > mv) { mv = v; lado = i; } } const dirA = (lado + .5) / SET * 2 * Math.PI - Math.PI;
    const livre = (x, y, b, me, aperta) => { const k = x * N + y; if (ocup.has(k) || pg.has(k)) return false; if (aperta) return true; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if ((a || c) && ocup.has((x + a) * N + y + c) && (folga(b) || a === 0 || c === 0)) return false; return folga(b) ? cabe(x, y, me, me === 'agua' ? 0 : Math.min(1, folga(b)), ocup) : true; };
    const ordem = L.map((b, i) => i).sort((a, b) => (longeP(PERFIL[L[a].id] || PADRAO) ? 1 : 0) - (longeP(PERFIL[L[b].id] || PADRAO) ? 1 : 0) || a - b), out = L.map(() => null); let naFrente = 0, atras = 0;
    ordem.forEach((i, j) => { const b = L[i], me = meioB(b), lg = longeP(PERFIL[b.id] || PADRAO), bote = forma === 'bote'; let F = me === 'agua' ? comAgua() : me === 'terra' ? seco.dist : chao.dist, melhor = null;
      const fila = lg ? atras++ : naFrente++, leque = (fila % 2 ? 1 : -1) * Math.ceil(fila / 2), quer = me === 'agua' ? lo : forma === 'cerco' ? (lo + hi) / 2 + (lg ? 4 : 0) : lg ? hi : lo + (hi - lo) * .35, aA = forma === 'cerco' ? dirA + j / L.length * 2 * Math.PI : dirA + leque * 4.8 / Math.max(7, quer);
      for (const passe of [0, 1, 2]) { for (const [k, d] of F) { const x = (k / N) | 0, y = k % N; if (d < (passe > 1 ? 2.5 : passe ? Math.min(6, lo) : lo * .8) || !passe && d > hi * 1.4) continue; const w = J.isWater(J.TM[k]); if (w && me === 'terra') continue; if (!livre(x, y, b, me, passe > 1)) continue;
          const reto = hyp(x + .5 - cen[0], y + .5 - cen[1]) * M; if (reto < (passe > 1 ? 2.8 : Math.min(6, lo * .8))) continue; let v = Math.abs(d - quer) * .5 + difA(ang(x, y), aA) * (me === 'agua' ? 1 : forma === 'cerco' ? 7 : 9) + (w && me === 'ninja' ? 5 : 0) + Math.max(0, d - reto * 1.6) * .2 + J.h32(x, y, sd) % 100 / 250;
          if (bote) { const vis = d < 60 && alvo.some(u => ve(u.x, u.y, x + .5, y + .5)); if (vis) v += 3; if (cobre(alvo[0].x, alvo[0].y, x + .5, y + .5)) v -= 3; if (lg) v -= .3 * lim(J.hEff(x, y) - alt(c0[0], c0[1]), 0, 6); } else if (forma !== 'guarda' && v < (melhor ? melhor.v : 1e9) && !alvo.some(u => ve(u.x, u.y, x + .5, y + .5))) v += 6;
          if (!melhor || v < melhor.v) melhor = { v, x, y }; } if (melhor) break; }
      if (!melhor) return; ocup.add(melhor.x * N + melhor.y); out[i] = [melhor.x, melhor.y, forma === 'guarda' ? dirDe(melhor.x - cen[0], melhor.y - cen[1]) : dirDe(cen[0] - melhor.x, cen[1] - melhor.y)]; });
    return out;
  }
  // a casa certa mais perto de um ponto escolhido à mão, no terreno do bicho
  function perto(b, x, y, R, n) {
    const me = meioB(b, n), ocup = ocupadas(n ? 'n:' + n.id : null), pg = perigos(), h = J.hEff(lim(x, 0, J.N - 1), lim(y, 0, J.N - 1)), acha = (r, mm) => { let m = null; for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const nx = x + a, ny = y + c; if (!pisa(nx, ny, null, mm, { seco: mm === 'terra' && (a || c) })) continue; const k = nx * J.N + ny; if (ocup.has(k) || (a || c) && pg.has(k)) continue; const parede = (a || c) && !J.linhaLivre(x + .5, y + .5, nx + .5, ny + .5) ? 20 : 0, v = hyp(a, c) + parede + Math.max(0, Math.abs(J.hEff(nx, ny) - h) - 1) * .6; if (!m || v < m[2]) m = [nx, ny, v]; } return m; };
    return acha(R || 4, me) || (me === 'agua' || me === 'margem' ? acha(12, me) : null);
  }
  const mesaCheia = () => J.tab().npcs.length >= 80;
  function cria(b, nc, x, y, ex) {                                           // põe um inimigo do bestiário numa casa já escolhida (sem publicar)
    const t = J.tab(); if (!t || !b || mesaCheia()) return null; if (ex) { ex = Object.assign({}, ex); for (const q in ex) if (ex[q] === undefined) delete ex[q]; } let k = 1, nm = ex && ex.nome; if (!nm && b.x.chefe && !t.npcs.some(n => n.nome === b.n.slice(0, 24))) nm = b.n;                                                                                       // chefe é um só: sem número
    if (!nm) { const r = b.n.slice(0, 21); while (t.npcs.some(n => n.nome === `${r} ${k}`)) k++; nm = `${r} ${k}`; }
    const n = Object.assign(J.bNpc(b, nc, x, y), { id: J.rid(), s: J.scene.id, spr: 0, oc: 0, fig: 0 }, ex, { nome: nm.slice(0, 24), x: x + .5, y: y + .5 }), q = J.limpaNpcs([n])[0]; if (!q) return null;
    t.npcs.push(q); J.entra(q); return q;
  }
  function criaComTudo(b, nc, x, y, ex) {                                    // com o cão do rastreador e as marionetes do marionetista
    const n = cria(b, nc, x, y, ex); if (!n) return []; const out = [n], junto = (c, nc2, e2) => { const p = perto(c, x, y, 3); if (p) { const q = cria(c, nc2, p[0], p[1], Object.assign({}, ex, e2)); if (q) out.push(q); } };
    if (b.x.vem) { if (!n.gr) n.gr = 'g' + J.rid(); junto(J.bPorId(b.x.vem), Math.max(2, nc - 1), { nome: undefined, vis: undefined, gr: n.gr }); }      // toda máquina chega com quem a opera
    if (b.x.cao) junto(J.bPorId('lobo'), Math.max(2, nc - 2), { nome: 'Cão de caça', vis: 'caogr1' }); for (let i = 0; i < (b.x.marionetes || 0); i++) junto(J.bPorId('marionete'), nc, { nome: undefined, vis: undefined }); return out;
  }

  // ---------- encontros prontos ----------
  // [bicho, diferença de NC] na ordem em que entram; o tamanho do grupo e a força escolhida dizem até onde vai a fila
  const ENCONTROS = [
    { id: 'lobos', n: 'Matilha de lobos', em: ['fogo', 'neve'], f: 'cerco', l: [['lobo', -1], ['lobo', -1], ['lobo_negro', 0], ['lobo', -1], ['lobo', -1], ['lobo', -1], ['lobo_negro', 0]] },
    { id: 'bando', n: 'Bando na estrada', em: ['fogo', 'vento', 'dentro'], f: 'bote', l: [['bandido', -1], ['bandido_arco', -1], ['bandido', -1], ['chefe_bando', 0], ['bandido', -1], ['bandido_arco', -1], ['bandido', -1]] },
    { id: 'desertores', n: 'Ninjas desertores', em: ['fogo', 'vento', 'agua', 'dentro'], f: 'bote', l: [['genin', -1], ['katon', 0], ['genin', -1], ['shuriken', 0], ['mercenario', 0], ['genin', -1]] },
    { id: 'cacadores', n: 'Caçadores de recompensa', em: ['fogo', 'agua'], f: 'frente', l: [['mercenario', 0], ['cacador', 0], ['rastreador', 0], ['tarjas', 0], ['medico', 0]] },
    { id: 'carmim', n: 'Dupla carmim', em: ['fogo'], f: 'cerco', l: [['carmim', 0], ['carmim', 0], ['raiton', 0], ['carmim', 0], ['raiton', 0]] },
    { id: 'ronin', n: 'Rōnin no caminho', em: ['fogo', 'neve'], f: 'frente', l: [['ronin', 1], ['ronin', 0], ['iaido', 0], ['ronin', 0]] },
    { id: 'javalis', n: 'Javalis', em: ['fogo'], f: 'frente', l: [['javali', -1], ['javali', -1], ['javali', 0], ['javali', -1], ['javali', -1]] },
    { id: 'urso', n: 'Urso', em: ['fogo', 'neve'], f: 'frente', l: [['urso', 1], ['urso', 0], ['urso', 0]] }, { id: 'tigre', n: 'Tigre na mata', em: ['fogo'], f: 'bote', l: [['tigre', 1], ['tigre', 0], ['tigre', 0]] },
    { id: 'aranhas', n: 'Ninho de aranhas', em: ['fogo', 'dentro'], f: 'bote', l: [['aranha', -1], ['aranha', -1], ['aranha', 0], ['aranha', -1], ['aranha', 0], ['aranha', -1]] },
    { id: 'saqueadores', n: 'Saqueadores do deserto', em: ['vento'], f: 'cerco', l: [['saqueador', -1], ['saqueador', -1], ['bandido_arco', -1], ['saqueador', 0], ['fuuton', 0], ['saqueador', -1], ['saqueador', -1]] },
    { id: 'escorpioes', n: 'Escorpiões', em: ['vento'], f: 'bote', l: [['escorpiao', -1], ['escorpiao', 0], ['centopeia', -1], ['escorpiao', -1], ['escorpiao', 0]] }, { id: 'verme', n: 'Verme da areia', em: ['vento'], f: 'bote', l: [['verme', 1], ['verme', 0], ['centopeia', -1]] },
    { id: 'abutres', n: 'Abutres', em: ['vento'], f: 'cerco', l: [['abutre', -1], ['abutre', -1], ['abutre', -1], ['abutre', 0], ['abutre', -1], ['abutre', -1]] }, { id: 'marionetistas', n: 'Marionetistas', em: ['vento', 'dentro'], f: 'frente', l: [['marionetista', 0], ['marionetista', 0]] },
    { id: 'piratas', n: 'Abordagem pirata', em: ['agua'], f: 'frente', l: [['pirata', -1], ['pirata', -1], ['bandido_arco', -1], ['pirata', 0], ['suiton', 0], ['pirata', -1], ['pirata', -1]] },
    { id: 'nevoa', n: 'Ninjas na névoa', em: ['agua', 'neve'], f: 'cerco', l: [['suiton', 0], ['neves', 0], ['carmim', 0], ['neves', 0], ['suiton', 0]] },
    { id: 'tubarao', n: 'Tubarão', em: ['agua'], mar: 1, f: 'bote', l: [['tubarao', 1], ['tubarao', 0], ['tubarao', 0]] }, { id: 'enguias', n: 'Enguias', em: ['agua'], mar: 1, f: 'bote', l: [['enguia', -1], ['enguia', -1], ['enguia', 0], ['enguia', -1]] },
    { id: 'crocodilos', n: 'Crocodilos na margem', em: ['agua', 'fogo'], mar: 1, f: 'bote', l: [['crocodilo', 0], ['crocodilo', 0], ['crocodilo', 0]] }, { id: 'polvo', n: 'Polvo gigante', em: ['agua'], mar: 1, f: 'bote', l: [['polvo', 1], ['polvo', 0]] },
    { id: 'samurais', n: 'Patrulha samurai', em: ['neve', 'dentro'], f: 'guarda', l: [['samurai', 0], ['ashigaru', -1], ['arqueiro_s', 0], ['cao_s', -1], ['ashigaru', -1], ['guarda', 0], ['iaido', 0]] },
    { id: 'caca_sam', n: 'Caçada samurai', em: ['neve', 'fogo'], f: 'cerco', l: [['cao_s', -1], ['arqueiro_s', 0], ['falcao_s', -1], ['samurai', 0], ['cao_s', -1], ['arqueiro_s', 0], ['falcao_s', -1], ['samurai', 0]] },
    { id: 'cerco_sam', n: 'Cerco samurai', em: ['neve', 'vento'], f: 'frente', l: [['balestra', 0], ['samurai', 0], ['arqueiro_s', 0], ['canhao', 0], ['guarda', 0], ['flechas', 0], ['samurai', 0], ['falcao_s', -1]] },
    { id: 'taijutsu', n: 'Lutadores', em: ['dentro', 'fogo'], f: 'frente', l: [['punhos', 0], ['chutes', 0], ['bebado', 0], ['lotus', 0], ['punhos', 0]] }, { id: 'ilusoes', n: 'Armadilha de ilusões', em: ['fogo', 'agua', 'dentro'], f: 'bote', l: [['ilusionista', 0], ['cacador', 0], ['flautista', 0], ['hipnotizador', 0]] }
  ];
  const daTabela = { lobo: 'lobos', bandido: 'bando', ronin: 'ronin', javali: 'javalis', escorpiao: 'escorpioes', saqueador: 'saqueadores', verme: 'verme', abutre: 'abutres', pirata: 'piratas', tubarao: 'tubarao', enguia: 'enguias', crocodilo: 'crocodilos' };
  const FORCA = { facil: ['Leve', .6], par: ['Parelha', 1], dificil: ['Difícil', 1.5] }, FORMAS = { frente: 'De frente', cerco: 'Cercando', bote: 'Emboscada', guarda: 'De guarda' };
  const custo = (b, d) => b.x.chefe ? 3 : (b.x.marionetes ? 2.4 : b.x.maquina ? 1.8 : 1) * (1 + d * .2);                                                                                                                          // a referência da paleta: um inimigo do mesmo NC por personagem; chefe vale três
  function temAgua() { const P = grupoPC(), c = P[0] || { x: J.centro()[0], y: J.centro()[1] }, N = J.N; let q = 0; for (let a = -20; a <= 20; a += 2) for (let b = -20; b <= 20; b += 2) { const x = (c.x | 0) + a, y = (c.y | 0) + b; if (x >= 0 && y >= 0 && x < N && y < N && J.isWater(J.TM[x * N + y]) && ++q > 4) return true; } return false; }
  function combina() { const dentro = !J.aoAr() && !J.scene.reg, pais = J.neva() ? 'neve' : J.paisDe(), mar = temAgua(), L = ENCONTROS.filter(e => e.em.includes(dentro ? 'dentro' : pais) && (!e.mar || mar)); return L.length ? L : ENCONTROS.filter(e => e.em.includes('dentro')); }
  function monta(e, forca, nPC) {                                            // a lista de bichos: enche até o orçamento, pelo menos um
    const q = (nPC || quantos()) * FORCA[forca || 'par'][1], out = []; let s = 0; for (let i = 0; i < 12; i++) { const [id, d] = e.l[i % e.l.length], b = J.bPorId(id), c = custo(b, d); if (out.length && s + c > q + .25) break; out.push({ b, d }); s += c; } return out;
  }
  function resumo(L) { const m = new Map(); for (const q of L) m.set(q.b.n, (m.get(q.b.n) || 0) + 1); return [...m].map(([k, v]) => `${v} × ${k}`).join(', '); }
  let ULT = null;                                                            // o último grupo posto, para mudar de lugar ou tirar
  function poe(L, o) {
    o = o || {}; const t = J.tab(); if (!t || !L.length) return []; J.desfazPonto(); const P = lugares(L.map(q => q.b), o), nc = o.nc || J.ncGrupo(), gr = 'g' + J.rid(), ids = [], faltou = [];
    L.forEach((q, i) => { const p = P[i]; if (!p) { faltou.push(q.b); return; } for (const n of criaComTudo(q.b, lim(nc + q.d, 2, 20), p[0], p[1], { oc: o.forma === 'bote' ? 1 : 0, dr: p[2], gr, cp: o.forma === 'guarda' ? (i ? 'p' : 'g') : 'p', vr: 8 })) ids.push(n.id); });
    J.publicar(true); ULT = { ids, L, o }; if (faltou.length) { const ag = faltou.some(b => b.x.agua); J.say(ag ? `Não há água perto do grupo para ${faltou.map(b => b.n).join(', ')}` : `${faltou.length} não couberam aqui`); } return ids;
  }
  function tiraUltimo(quieto) { const t = J.tab(); if (!ULT || !t) return 0; const s = new Set(ULT.ids); let k = 0; for (const n of t.npcs.slice()) if (s.has(n.id)) { J.foraDaOrdem('n:' + n.id); if (t.cond) delete t.cond['n:' + n.id]; k++; } t.npcs = t.npcs.filter(n => !s.has(n.id)); ULT = null; J.publicar(true); if (!quieto && k) J.say(`${k} fora do mapa`); return k; }
  // a masmorra traz os bichos em pontos fixos: ajeita quem ficou dentro de parede, caixa ou no terreno errado
  function ajeita(b, x, y, zonas) {
    const N = J.N, agua = z => (z.zf === 'agua' || z.zf === 'funda') && x >= z.x && x < z.x + z.zw && y >= z.y && y < z.y + z.zh; if (b.x.agua && zonas.some(agua)) return [x, y];
    if (pisa(x, y, null, meioB(b)) && !ocupadas().has(x * N + y)) return [x, y]; const p = perto(b, x, y, 5); return p ? [p[0], p[1]] : [x, y];
  }

  // ---------- fora do combate ----------
  const REG = new Map(), ROT = new Map(), OLHA = new Map();
  function regiao(n) {                                                       // as casas onde este bicho pode vagar, a pé, a partir do posto dele
    const cr = n.cr || 3, k = [J.scene.id, n.x, n.y, cr, n.b || ''].join(), v = REG.get(n.id); if (v && v.k === k && performance.now() - v.at < 20000) return v; const N = J.N, me = meio(n);
    const m = campo(n.x | 0, n.y | 0, { meio: me, max: cr * 2 * 1.7, seco: me !== 'agua' && me !== 'margem' && !J.isWater(J.TM[(n.x | 0) * N + (n.y | 0)]), perigo: perigos() }), L = [...m.dist].filter(([q, d]) => d < 30 && hyp(((q / N) | 0) + .5 - n.x, q % N + .5 - n.y) <= cr + .3).map(([q]) => q).sort((a, b) => a - b);
    const r = { k, L, at: performance.now(), h: semente(n.id), t: v && v.k === k ? v.t : new Map() }; REG.set(n.id, r); return r;
  }
  function vaga(n, t) {                                                      // passeio com pausas; cada um no seu ritmo, igual em todas as telas
    const R = regiao(n); if (R.L.length < 2) return null; const seg = 7 + R.h % 5, tt = t + R.h % 997 / 10, k = Math.floor(tt / seg), f = tt - k * seg, cam = q => { let c = R.t.get(q); if (c) return c;
      const alvo = i => { for (let z = 0; z < 6 && J.h32(R.h, i, 9) % 100 < 38; z++) i--; return R.L[J.h32(R.h, i, 4) % R.L.length]; }, a = alvo(q - 1), b = alvo(q), N = J.N, P = i => [((i / N) | 0) + .5, i % N + .5]; let pts = [P(a)];
      if (a !== b) { const m = campo((a / N) | 0, a % N, { meio: meio(n), max: (n.cr || 3) * 5 + 8, seco: meio(n) !== 'agua' }); pts = m.dist.has(b) ? [P(a)].concat(J.caminhoAte(m, b)) : [P(a)]; }
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); c = { pts, cum, L: cum[cum.length - 1] }; if (R.t.size > 6) R.t.clear(); R.t.set(q, c); return c; };
    const c = cam(k); if (!c.L) return { x: c.pts[0][0], y: c.pts[0][1], mv: false }; const v = Math.max(n.fig ? 1.1 : 1.5, c.L / (seg * .85)); return trilha(c, f * v);
  }
  function trilha(c, d) { if (d >= c.L) { const p = c.pts[c.pts.length - 1]; return { x: p[0], y: p[1], mv: false }; } let i = 1; while (c.cum[i] < d) i++; const a = c.pts[i - 1], b = c.pts[i], l = c.cum[i] - c.cum[i - 1] || 1, t = (d - c.cum[i - 1]) / l; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: b[0] - a[0], dy: b[1] - a[1], mv: true }; }
  function patrulha(n, t) {                                                  // a rota desenhada, mas andando pelo chão entre um ponto e outro, com uma pausa nas pontas
    const k = J.scene.id + n.b + JSON.stringify(n.rota); let R = ROT.get(n.id); if (!R || R.k !== k) { let pts = [[n.rota[0][0] + .5, n.rota[0][1] + .5]];
      for (let i = 1; i < n.rota.length; i++) { const a = n.rota[i - 1], b = n.rota[i], f = campo(a[0], a[1], { meio: meio(n), max: hyp(a[0] - b[0], a[1] - b[1]) * 5 + 30, portas: 1 }); pts = pts.concat(f.dist.has(b[0] * J.N + b[1]) ? J.caminhoAte(f, b[0] * J.N + b[1]) : [[b[0] + .5, b[1] + .5]]); }
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); R = { k, pts, cum, L: Math.max(.01, cum[cum.length - 1]) }; R.v = { pts: pts.slice().reverse(), cum: cum.map(c => R.L - c).reverse(), L: R.L }; ROT.set(n.id, R); }
    const V = 1.6, pausa = 2.5, meia = R.L / V + pausa, q = (t + semente(n.id) % 997 / 10) % (2 * meia); return q < meia ? trilha(R, q * V) : trilha(R.v, (q - meia) * V);
  }
  // chamado a cada quadro, em todas as telas
  function comporta(now) {
    const t = Date.now() / 1000, c = J.cmbAt(), luta = !!(c && c.on && c.s === J.scene.id);
    for (const n of J.npcs) { if (n.s !== J.scene.id) continue; const a = J.anim.get(n.id); if (!a) continue;
      if (a.dr0 !== n.dr && !a.path.length) { a.dr0 = n.dr; if (n.dr != null) [a.dx, a.dy] = DIR8[n.dr] || DIR8[0]; } a.vg = false; if (luta || a.path.length || J.arrasta(n.id)) continue; const alerta = n.es === 'a';
      let p = null; if (!alerta && n.cp === 'v') p = vaga(n, t); else if (!alerta && n.cp === 'r' && n.rota && n.rota.length >= 2) p = patrulha(n, t);
      if (p) { if (hyp(p.x - a.x, p.y - a.y) > 3) { a.x = p.x; a.y = p.y; } else { const d = hyp(p.x - a.x, p.y - a.y), u = d > .4 ? .12 : 1; a.x += (p.x - a.x) * u; a.y += (p.y - a.y) * u; } a.mv = a.vg = p.mv; if (p.mv && hyp(p.dx, p.dy) > 1e-3) { a.dx = p.dx; a.dy = p.dy; } }
      else if (!alerta && !n.fig && n.cp !== 'g' && n.b && !eMaquina(n)) { const h = semente(n.id), k = Math.floor((t + h % 97) / (4 + h % 4)); if (OLHA.get(n.id) !== k) { OLHA.set(n.id, k); const v = [0, 0, 0, 1, -1, 0, 2, -2][J.h32(h, k, 3) % 8]; [a.dx, a.dy] = DIR8[((n.dr || 0) + v + 8) % 8]; } } }
  }
  // percepção: quem chega perto de um inimigo, na linha de visão dele, rola Furtividade contra a Prontidão do grupo
  const ULTV = new Map(); let percebe = true; try { percebe = localStorage.getItem('mvila:percebe') !== '0'; } catch (e) {}
  function vigia() {
    if (!J.ehMestre() || J.oculto()) return; const c = J.cmbAt(); if (c && c.on && c.s === J.scene.id) return; const P = grupoPC(); if (!P.length) return; const G = new Map();
    for (const n of J.npcs) { if (n.s !== J.scene.id || n.fig || n.es === 's' || eMaquina(n)) continue; const g = n.cp === 'g'; if (!g && (!percebe || !n.b)) continue; const p = J.posDe('n:' + n.id), a = J.anim.get(n.id) || { dx: 1, dy: 1 }, fr = g ? DIR8[n.dr || 0] : [a.dx, a.dy], fl = hyp(...fr) || 1; if (deFora(J.condsDe('n:' + n.id))) continue;
      for (const u of P) { const vx = u.x - p.x, vy = u.y - p.y, d = hyp(vx, vy); if (d > (g ? n.vr || 6 : 5) || d < .2) continue; const cs = (vx * fr[0] + vy * fr[1]) / (d * fl); if (g ? cs < Math.SQRT1_2 : cs < .2 && d > 2) continue; if (!ve(p.x, p.y, u.x, u.y) || J.camuflagem(u.id, 'n:' + n.id) >= 2 && d > 2) continue;
        const k = (n.gr || n.id) + ':' + u.id, v = G.get(k); if (!v || (n.pr || 4) > (v.n.pr || 4)) G.set(k, { n, u }); } }
    const agora = Date.now(); for (const [k, { n, u }] of G) { if (n.es === 'a' || agora - (ULTV.get(k) || 0) < 20000) continue; ULTV.set(k, agora); const [ta, tb] = J.furtivo(u.id, n), quem = J.nomeDe(u.id), oc = n.oc ? ' (oculto)' : '';
      if (tb >= ta) { alerta(n, u); cartao(`${n.nome}${oc} percebeu ${quem}`, `Prontidão ${tb} contra Furtividade ${ta}`, n); } else J.say(`${quem} passou por ${n.nome}${oc} sem ser visto (${ta} contra ${tb})`); }
  }
  function alerta(n, u) {
    const p = J.posDe('n:' + n.id); for (const q of J.npcs) { if (q.s !== n.s || q.fig || q.es === 's' || q !== n && !(mesmoBando(n, q) && hyp(q.x - n.x, q.y - n.y) < 12)) continue; const z = J.posDe('n:' + q.id); q.x = Math.round(z.x * 100) / 100; q.y = Math.round(z.y * 100) / 100; const a = J.anim.get(q.id); if (a) { a.gx = q.x; a.gy = q.y; }
      q.es = 'a'; q.dr = dirDe(u.x - z.x, u.y - z.y); if (!q.oc && !eMaquina(q)) setTimeout(() => J.fala('n:' + q.id, '!'), q === n ? 0 : 450 + hyp(z.x - p.x, z.y - p.y) * 60); } J.publicar(true);
  }
  function calma() { let k = 0; for (const n of J.npcs) if (n.es === 'a') { n.es = ''; k++; } if (k) J.publicar(true); }
  setInterval(vigia, 1000);

  // ---------- telas do mestre ----------
  const el = (t, c, txt, o) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; if (t === 'button') e.type = 'button'; return Object.assign(e, o || {}); };
  const av = el('div', 'inAv'); av.id = 'inAviso'; av.hidden = true; av.setAttribute('role', 'status'); document.body.append(av); let avT = 0;
  function cartao(tit, sub, n) {
    av.replaceChildren(el('b', '', tit), el('span', '', sub)); const r = el('div', 'inLin'), some = () => { av.hidden = true; clearTimeout(avT); };
    r.append(el('button', 'p', 'Iniciar combate', { onclick: () => { some(); const t = J.tab(); for (const q of t.npcs) if (q.es === 'a') q.es = ''; J.iniciar(); } }), el('button', '', 'Ver onde', { onclick: () => J.foca('n:' + n.id, true) }), el('button', '', 'Ignorar', { onclick: () => { some(); calma(); } })); av.append(r); av.hidden = false; clearTimeout(avT); avT = setTimeout(some, 25000);
  }
  const pn = el('div', 'ui'); pn.id = 'inPainel'; pn.hidden = true; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Encontro'); document.body.append(pn);
  const S = { e: null, forca: 'par', forma: null, L: null, n: 0 }, quantos = () => { const p = grupoPC().length; return p >= 2 ? p : J.nFichas(); };
  function abre(v) { v = v === undefined ? pn.hidden : v; pn.hidden = !v; if (v) { S.n = S.n || quantos(); if (!S.e || !combina().includes(S.e)) escolhe(sorteia()); render(); } }
  const sorteia = () => { const L = combina().filter(e => e !== S.e); return L[Math.floor(Math.random() * L.length)] || combina()[0]; };
  function escolhe(e) { S.e = e; S.forma = e.f; S.L = monta(e, S.forca, S.n); }
  function render() {
    pn.replaceChildren(); const cab = el('div', 'inCab'); cab.append(el('h2', '', 'Encontro'), el('button', 'x', '×', { onclick: () => abre(false), title: 'Fechar', ariaLabel: 'Fechar' })); pn.append(cab);
    const aqui = combina(), s = el('select', '', null, { ariaLabel: 'Encontro' }), g1 = el('optgroup'), g2 = el('optgroup'); g1.label = 'Combina com este lugar'; g2.label = 'Outros'; for (const e of ENCONTROS) (aqui.includes(e) ? g1 : g2).append(new Option(e.n, e.id)); s.append(g1, g2); s.value = S.e.id; s.onchange = () => { escolhe(ENCONTROS.find(e => e.id === s.value)); render(); };
    const l1 = el('div', 'inLin'); l1.append(s, el('button', '', 'Sortear', { onclick: () => { escolhe(sorteia()); render(); } })); pn.append(l1);
    const seg = (rot, ops, val, fn) => { const f = el('div', 'inSeg'); f.setAttribute('role', 'group'); f.setAttribute('aria-label', rot); for (const [k, t] of ops) { const b = el('button', k === val ? 'on' : '', t, { onclick: () => { fn(k); render(); } }); b.setAttribute('aria-pressed', k === val); f.append(b); } const d = el('div', 'inCampo'); d.append(el('span', '', rot), f); pn.append(d); };
    seg('Força', Object.entries(FORCA).map(([k, v]) => [k, v[0]]), S.forca, k => { S.forca = k; S.L = monta(S.e, k, S.n); }); seg('Chegam', Object.entries(FORMAS), S.forma, k => { S.forma = k; });
    { const d = el('div', 'inPara'), mm = el('span', 'inMm'), muda = v => { S.n = lim(S.n + v, 1, 12); S.L = monta(S.e, S.forca, S.n); render(); }; mm.append(el('button', '', '−', { onclick: () => muda(-1), ariaLabel: 'Menos um personagem' }), el('b', '', S.n), el('button', '', '+', { onclick: () => muda(1), ariaLabel: 'Mais um personagem' })); d.append(el('span', '', `Personagens no grupo · NC médio ${J.ncGrupo()}`), mm); pn.append(d); }
    const nc = J.ncGrupo(), fila = el('div', 'inBichos'), m = new Map(); for (const q of S.L) { const k = q.b.id + q.d; m.has(k) ? m.get(k).q++ : m.set(k, { q: 1, b: q.b, d: q.d }); }
    for (const { q, b, d } of m.values()) { const c = el('div', 'inB'); c.title = b.tat; const mais = el('span', 'inMm'), muda = v => { const i = S.L.findIndex(z => z.b === b && z.d === d); if (v > 0) S.L.splice(i, 0, { b, d }); else if (S.L.length > 1) S.L.splice(i, 1); render(); }; mais.append(el('button', '', '−', { onclick: () => muda(-1), ariaLabel: `Menos um ${b.n}` }), el('b', '', q), el('button', '', '+', { onclick: () => muda(1), ariaLabel: `Mais um ${b.n}` })); const tx = el('span', 'inTx'); tx.append(el('b', '', b.n), el('i', '', `NC ${lim(nc + d + (b.x.chefe ? 4 : 0), 2, 20)}`)); c.append(J.miniatura(b.vis + '_parado_frente', 34), tx, mais); fila.append(c); } pn.append(fila);
    const ac = el('div', 'inLin inAc'); ac.append(el('button', 'p', 'Pôr no mapa', { onclick: () => { const ids = poe(S.L.slice(), { forma: S.forma }); if (ids.length) J.say(S.forma === 'bote' ? `${ids.length} de emboscada: só você vê, até atacarem` : `${ids.length} no mapa`); render(); } }));
    if (ULT) ac.append(el('button', '', 'Outro lugar', { title: 'Tira o último grupo e põe de novo em outro ponto', onclick: () => { const u = ULT; tiraUltimo(true); poe(u.L, Object.assign({}, u.o, { forma: S.forma })); render(); } }), el('button', '', 'Tirar', { onclick: () => { tiraUltimo(); render(); } })); pn.append(ac);
    const op = el('details', 'inOp'); op.append(el('summary', '', 'Como eles jogam')); op.open = !!S.op; op.ontoggle = () => { S.op = op.open; if (op.open) op.scrollIntoView({ block: 'nearest' }); }; pn.append(op);
    const ck = (txt, v, fn) => { const l = el('label', 'chk'), i = el('input'); i.type = 'checkbox'; i.checked = v; i.onchange = () => fn(i.checked); l.append(i, el('span', '', txt)); op.append(l); };
    ck('Inimigos jogam sozinhos no combate', !!J.TAT.auto, v => auto(v)); ck('Sem dó: focam em quem está caindo e repetem o golpe mais forte', duro, v => { duro = v; try { localStorage.setItem('mvila:duro', v ? '1' : '0'); } catch (e) {} }); ck('Percebem o grupo quando ele chega perto', percebe, v => { percebe = v; try { localStorage.setItem('mvila:percebe', v ? '1' : '0'); } catch (e) {} });
  }
  function auto(v) { const T = J.TAT; T.auto = v === undefined ? !T.auto : !!v; T.parou = ''; try { localStorage.setItem('mvila:iaAuto', T.auto ? '1' : '0'); } catch (e) {} J.tatRender(true); if (!pn.hidden) render(); }
  try { J.TAT.auto = localStorage.getItem('mvila:iaAuto') === '1'; } catch (e) {}
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pn.hidden && !/^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName)) abre(false); });

  // ---------- para o resto da mesa ----------
  return { defesaDeAntes: id => DEFESA.get(id), joga, abre, auto, levaCorte, comporta, vira, cria, criaComTudo, perto, ajeita, colado, arsenal, meio, calma,
    viagem(id, forma) { const e = ENCONTROS.find(q => q.id === daTabela[id]) || ENCONTROS[0], L = monta(e, 'par'); return { e, L, forma: forma || e.f, txt: `${e.n} (${resumo(L)})` }; }, poe, tiraUltimo, limpaMemoria() { VISTO.clear(); ABRIU.clear(); DEFESA.clear(); TEIMA.clear(); ESP.clear(); AREA.clear(); MAN.clear(); OPEROU.clear(); LUTOU.clear(); CERCA.clear(); CORTOU.clear(); },
    ENCONTROS, teste: { lugares, campo, ve, planeja, alvosDe, perfil, vaga, patrulha, monta, combina, turno, pisa, chance, meioB, vigia, querFugir, PERFIL, postos, miraMaquina, opera } };
}
