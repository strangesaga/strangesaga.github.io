// O rival do Cards no Sho: experimenta cada jogada numa cópia da partida e fica com a que deixa a mesa melhor para ele. Não olha a mão nem os selados do outro.
import * as D from './duelo.js';
const N = n => 'baf' + String(n).padStart(3, '0'), outro = p => 1 - p, lista = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [N(+k), v]));

export const DECKS = {
  raizes: { n: 'Raízes da Folha', d: 'Madeira, terra e água. Segura o campo e não deixa ninguém cair.', dest: N(1), cor: 'mokuton', capa: N(18), cartas: lista({ 8: 1, 6: 1, 10: 1, 14: 1, 18: 1, 19: 2, 21: 2, 36: 1, 23: 2, 24: 2, 25: 2, 38: 2, 39: 2, 37: 2, 45: 1, 48: 2, 50: 2, 26: 1, 17: 1, 60: 1 }) },
  fogo: { n: 'Fogo de Guerra', d: 'Fogo e raio. Troca golpes sem medo e cresce a cada queda.', dest: N(2), cor: 'katon', capa: N(20), cartas: lista({ 4: 1, 9: 2, 11: 1, 13: 1, 16: 1, 20: 1, 26: 2, 27: 1, 28: 1, 46: 2, 47: 2, 32: 2, 42: 2, 44: 1, 37: 2, 40: 2, 61: 1, 53: 2, 31: 1, 17: 1, 51: 1 }) },
  samurai: { n: 'Caminho do Aço', d: 'Samurais, bichos de armadura e boas lâminas. Ataca cedo.', dest: N(2), cor: 'taijutsu', capa: N(35), cartas: lista({ 34: 2, 35: 2, 36: 2, 43: 2, 31: 2, 53: 1, 57: 2, 42: 2, 41: 1, 38: 1, 22: 2, 7: 2, 5: 1, 59: 1, 46: 1, 28: 2, 20: 1, 54: 2, 56: 1 }) },
  time: { n: 'Time da Folha', d: 'Os nomes mais conhecidos, cada um com o seu truque.', dest: N(1), cor: 'fuuton', capa: N(3), cartas: lista({ 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 10: 2, 13: 1, 14: 2, 15: 2, 16: 1, 37: 2, 39: 1, 29: 2, 30: 2, 27: 1, 52: 1, 26: 1, 48: 1, 45: 2, 40: 2, 55: 1, 56: 1 }) },
};
// ---------- quanto vale a mesa para p ----------
const VX = { [N(6)]: 2.5, [N(8)]: 1.2, [N(10)]: .8, [N(12)]: 1, [N(21)]: 1, [N(38)]: .8, [N(41)]: 1.2, [N(5)]: 1.4, [N(36)]: .8, [N(34)]: 1, [N(22)]: 1, [N(4)]: 1.5, [N(3)]: 1.5, [N(7)]: .6 };
function valor(S, p, x) { if (x === S.J[p].bar) return x.vd * .75 + .4; const a = D.ataqueDe(S, p, x); let v = .7 + a * 1.15 + x.vd * .85 + (VX[x.id] || 0) + (x.nv ? 2 : 0); if (x.eq) v += .3; if (D.preso(S, x)) v -= a * .55; if (x.lama >= S.t) v -= a * .4; if (x.ven) v -= Math.min(x.vd, 2) * .7; if (x.bomba) v -= 2; if (x.esq) v += 1; if (x.gun) v += .7; v += Math.min(x.esc, 4) * .35; if (x.fumo >= S.t) v += .8; if (x.clone) v -= .4; return v; }
const vidaV = v => v <= 0 ? -60 : v < 6 ? v * 1.7 : 10.2 + (v - 6) * .72;
function lado(S, p) { const j = S.J[p]; let v = vidaV(j.vida) + Math.min(j.mao.length, 7) * 1.35 + (j.esc || 0) * .3 + j.res * .12 + (j.nevoa >= S.t ? 1 : 0) + (j.barato ? .5 : 0); for (const x of D.unidades(S, p)) v += valor(S, p, x); for (const s of j.sel) v += 1.55 + D.custo(S, p, s.id) * .34 - (s.vis ? .5 : 0); const d = j.dest; if (d.onde === 'campo') v += 1.5 + d.nos * 1.5 + (d.ren ? 1 : 0); else if (d.onde === 'fora') v += 2.4 + d.nos * 1.1 - d.extra * .35; return v; }
export function avalia(S, p) { if (S.fim) return S.fim.venceu === p ? 999 : -999; let v = lado(S, p) - lado(S, outro(p)); if (S.local) v += (S.local.p === p ? .5 : -.5) + LOC(S, p) - LOC(S, outro(p)); return v; }
// o local vale para os dois: conta quem aproveita mais
const LOC = (S, p) => { const j = S.J[p]; switch (S.local.id) { case N(17): return j.dest.nos ? 0 : 1.3; case N(58): return p === S.local.p ? .7 : 0; case N(60): return .5 + (j.mao.concat(j.sel.map(s => s.id)).filter(i => D.face(i).tipo === 'jutsu').length) * .45; } return 0; };

// ---------- todas as jogadas possíveis ----------
function mira(S, p, A) {
  if (!A) return [[]]; const L = D.alvosDe(S, p, A); if (!L.length) return A.op ? [[]] : []; if (A.rep) { const r = outro(p), O = [], ord = D.unidades(S, r).filter(x => !(x.fumo >= S.t)); const T = []; let q = A.n; for (const x of [...ord].sort((a, b) => valor(S, r, b) / b.vd - valor(S, r, a) / a.vd)) { const c = x.vd + x.esc; if (c <= q) { for (let i = 0; i < c; i++) T.push(x.u); q -= c; } } while (T.length < A.n) T.push('J' + r); O.push(T, Array(A.n).fill('J' + r)); return O; }
  if (A.n === 1 || L.length === 1) return L.map(u => [u]); const O = []; for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) O.push([L[i], L[k]]); return O;
}
export function jogadas(S, p) {
  const j = S.J[p], O = [], visto = new Set(); j.mao.forEach((id, i) => { if (visto.has(id) || !D.paga(S, p, id)) return; visto.add(id); const f = D.face(id); if (D.usavel(S, p, id)) for (const alvos of mira(S, p, D.ALVO[id])) O.push({ k: 'jogar', i, alvos }); if (f.tipo === 'jutsu' && j.sel.length < D.SELOS) O.push({ k: 'selar', i }); });
  for (const s of j.sel) if (!(s.trava >= S.t) && D.usavel(S, p, s.id)) for (const alvos of mira(S, p, D.ALVO[s.id])) O.push({ k: 'revelar', u: s.u, alvos }); if (j.dest.onde === 'fora' && D.paga(S, p, j.dest.id) && j.campo.some(x => !x)) O.push({ k: 'dest' }); if (D.podeRenascer(S, p)) for (const alvos of mira(S, p, D.ALVO_REN[j.dest.id])) O.push({ k: 'renascer', alvos });
  for (const x of D.unidades(S, p, 0)) if (D.podeAtacar(S, p, x)) for (const alvo of D.alvosDeAtaque(S, p, x)) O.push({ k: 'atacar', u: x.u, alvo }); return O;
}
const testa = (S, a, resp) => { const C = D.copia(S); D.roda(D.agir(C, a), resp); return C; };
// quanto dano os que ainda podem atacar conseguem levar direto ao rival
const letal = (S, p) => { if (D.guardas(S, outro(p)).length) return 0; let d = 0; for (const x of D.unidades(S, p, 0)) if (D.podeAtacar(S, p, x)) d += D.ataqueDe(S, p, x); return d; };
export function decide(S, nivel = 1) {
  const p = S.vez, base = avalia(S, p), ruido = nivel ? .15 : 7; let melhor = null, mv = base + (nivel ? .12 : .5); if (letal(S, p) >= S.J[outro(p)].vida) for (const x of D.unidades(S, p, 0)) if (D.podeAtacar(S, p, x) && D.alvosDeAtaque(S, p, x).includes('J' + outro(p))) return { k: 'atacar', u: x.u, alvo: 'J' + outro(p) };
  for (const a of jogadas(S, p)) { let v = avalia(testa(S, a), p) + (Math.random() - .5) * ruido; if (a.k === 'atacar' && S.J[outro(p)].sel.length) v -= .25; if (a.k === 'selar') v -= nivel ? (S.t < 3 ? .2 : .45) : 1.2; if (a.k === 'jogar' && D.face(S.J[p].mao[a.i]).tipo === 'shinobi') v += .5; if (a.k === 'dest') v += 1.6; if (a.k === 'renascer') v += 2; if (v > mv) { mv = v; melhor = a; } } return melhor || { k: 'fim' };
}
// responder ou não: refaz a ação inteira com cada resposta possível e compara. antes = a partida como estava no começo da ação
export function responde(antes, acao, p, nivel = 1) {
  if (!nivel && Math.random() < .5) return null; const nada = avalia(testa(antes, acao), p); let m = null, mv = nada + (nivel ? .55 : 1.6); for (const s of D.selosProntos(antes, p)) for (const alvos of mira(antes, p, D.ALVO[s.id])) { const R = { u: s.u, alvos }; const v = avalia(testa(antes, acao, () => R), p) + (nivel ? 0 : (Math.random() - .5) * 2); if (v > mv) { mv = v; m = R; } } return m;
}
export function deckAoAcaso(sorte = Math.random) { const T = Array.from({ length: 58 }, (_, i) => N(i + 4)).concat(N(3)), c = {}; let n = 0; while (n < 30) { const id = T[sorte() * T.length | 0], mx = D.face(id).rar >= 4 ? 1 : 2; if ((c[id] || 0) < mx) { c[id] = (c[id] || 0) + 1; n++; } } return { dest: N(sorte() < .5 ? 1 : 2), cartas: c }; }
