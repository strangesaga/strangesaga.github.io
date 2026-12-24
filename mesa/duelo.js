// Cards no Sho: as regras da partida, sem nada de tela. Cada ação é um gerador: vai soltando o que aconteceu (para animar) e pergunta quando alguém pode responder.
import { COLECAO } from './colecao.js';

export const REGRA = { compra1: 0, res2: 0, mais2: 1, ck2: 1 };
export const VIDA = 20, MAO0 = 4, MAO_MAX = 8, SELOS = 2, RESERVA = 3, CHAKRA_MAX = 10, NOS = 3;
export const face = (id, nv = 0) => COLECAO[id].faces[nv] || COLECAO[id].faces[0];
const N = n => 'baf' + String(n).padStart(3, '0'), num = v => parseInt(v, 10) || 0;
export const DEST = [N(1), N(2)], UCHIHA = [2, 4, 9, 11].map(N), SAMURAI = [34, 35, 36, 43].map(N), GUARDA = [21, 38].map(N), VOO = [N(36)];
// quem tem vantagem: Katon > Fuuton > Raiton > Doton > Suiton > Katon. Os outros são neutros
const VENCE = { katon: 'fuuton', fuuton: 'raiton', raiton: 'doton', doton: 'suiton', suiton: 'katon' };
export const confronto = (a, b) => VENCE[a] === b ? 1 : VENCE[b] === a ? -1 : 0;
// criaturas que não são cartas
export const FICHAS = { rashoumon: { nome: 'Rashoumon', at: 0, vd: 4 }, muralha: { nome: 'Barreira de Terra', at: 0, vd: 3 }, sapo1: { nome: 'Sapo', at: 1, vd: 1 }, sapo2: { nome: 'Sapo Guerreiro', at: 2, vd: 2 }, sapo3: { nome: 'Sapo Gigante', at: 2, vd: 3 }, animal: { nome: 'Animal Invocado', at: 2, vd: 2 } };
export const nomeDe = x => x.ficha ? FICHAS[x.ficha].nome : COLECAO[x.id].n;

// o que cada carta precisa escolher. r: unidades do rival · rs: sem as barreiras · m: shinobi meu · mj: shinobi meu ou eu · mc: shinobi meu que não é Destinada · me: shinobi meu sem equipamento · rj: unidades do rival ou o rival
export const ALVO = { [N(4)]: null, [N(11)]: { de: 'rs', n: 1, op: 1 }, [N(14)]: { de: 'm', n: 1, op: 1 }, [N(15)]: { de: 'rs', n: 1, op: 1 }, [N(18)]: { de: 'rs', n: 2 }, [N(19)]: { de: 'r', n: 1 }, [N(20)]: { de: 'r', n: 1 }, [N(23)]: { de: 'mj', n: 1 }, [N(25)]: { de: 'rs', n: 1 }, [N(26)]: { de: 'r', n: 1 }, [N(27)]: { de: 'r', n: 1 }, [N(28)]: { de: 'r', n: 2 }, [N(29)]: { de: 'mc', n: 1 }, [N(30)]: { de: 'm', n: 1 }, [N(31)]: { de: 'me', n: 1 }, [N(32)]: { de: 'rs', n: 1 }, [N(35)]: { de: 'r', n: 1, op: 1 }, [N(39)]: { de: 'm', n: 1, op: 1 }, [N(45)]: { de: 'rs', n: 1 }, [N(46)]: { de: 'r', n: 1 }, [N(48)]: { de: 'r', n: 1 }, [N(50)]: { de: 'rs', n: 1 }, [N(51)]: { de: 'r', n: 1 }, [N(52)]: { de: 'rq', n: 1 }, [N(53)]: { de: 'me', n: 1 }, [N(54)]: { de: 'r', n: 1 }, [N(55)]: { de: 'm', n: 1 }, [N(57)]: { de: 'me', n: 1 } };
export const ALVO_REN = { [N(1)]: null, [N(2)]: { de: 'rj', n: 5, rep: 1 } };
// só faz sentido responder com estas a um ataque ou a um jutsu
const outro = p => 1 - p;

// ---------- estado ----------
export function nova(d0, d1, sem = Date.now(), comeca = null) {
  const S = { t: 0, vez: 0, sem: sem >>> 0 || 1, uid: 1, local: null, fim: null, J: [d0, d1].map(d => ({ vida: VIDA, ck: 0, ckMax: 0, res: 0, mao: [], deck: [], sel: [], campo: [null, null, null], inv: null, bar: null, dest: { id: d.dest, nos: 0, extra: 0, onde: 'fora', tNo: -1, ren: 0 }, cem: [], fad: 0, barato: 0, ult: null, nevoa: -1, olho: 0, atk: 0, cobriu: -1 })) };
  [d0, d1].forEach((d, p) => { const L = []; for (const [id, n] of Object.entries(d.cartas)) for (let i = 0; i < n; i++) L.push(id); for (let i = L.length - 1; i > 0; i--) { const j = sorte(S, i + 1); [L[i], L[j]] = [L[j], L[i]]; } S.J[p].deck = L; });
  S.vez = comeca == null ? sorte(S, 2) : comeca; for (const p of [0, 1]) for (let i = 0; i < MAO0 + (p !== S.vez ? REGRA.mais2 : 0); i++) S.J[p].mao.push(S.J[p].deck.pop()); return S;
}
export function sorte(S, n) { let a = S.sem = S.sem + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; }
export const copia = S => JSON.parse(JSON.stringify(S));
export const unidades = (S, p, bar = 1) => { const j = S.J[p], L = j.campo.filter(Boolean); if (j.inv) L.push(j.inv); if (bar && j.bar) L.push(j.bar); return L; };
export const acha = (S, u) => { for (const p of [0, 1]) for (const x of unidades(S, p)) if (x.u === u) return { p, x }; return null; };
export const preso = (S, x) => x.preso >= S.t;
export function ataqueDe(S, p, x) { let a = x.at + (x.eq ? x.eq.at : 0); if (x.id === N(3) && x.nv && S.J[p].vida < S.J[outro(p)].vida) a += 2; if (x.id === N(43) && !x.ficha && S.J[p].campo.some(y => y && y !== x && SAMURAI.includes(y.id))) a += 1; if (S.local && S.local.id === N(59) && x.id && !x.ficha && face(x.id).rar === 0) a += 1; if (x.fraco >= S.t) a -= 2; return Math.max(0, a); }
export const guardas = (S, p) => unidades(S, p).filter(x => (x === S.J[p].bar || x.id && GUARDA.includes(x.id)) && !preso(S, x) && !(x.fumo >= S.t));
export const passa = x => VOO.includes(x.id) || x.id === N(4) && x.nv === 1;
export const golpes = x => x.id === N(7) && x.vd === 1 ? 2 : 1;
export const podeAtacar = (S, p, x) => S.vez === p && !S.fim && x !== S.J[p].bar && !preso(S, x) && !(x.lama >= S.t) && x.ini < S.t && x.at1 < golpes(x) && ataqueDe(S, p, x) > 0;
export function alvosDeAtaque(S, p, x) { const r = outro(p), G = passa(x) ? [] : guardas(S, r); if (G.length) return G.map(y => y.u); return [...unidades(S, r).filter(y => !(y.fumo >= S.t)).map(y => y.u), 'J' + r]; }
export function custo(S, p, id) { const f = face(id), j = S.J[p]; let c = num(f.custo); if (j.dest.id === id) c += j.dest.extra; if (f.tipo === 'jutsu' && f.el === 'suiton' && j.campo.some(x => x && x.id === N(8))) c -= 1; if (f.tipo === 'equip' && j.barato) c -= 1; return Math.max(0, c); }
export const paga = (S, p, id) => custo(S, p, id) <= S.J[p].ck + (face(id).tipo === 'jutsu' ? S.J[p].res : 0);
export function alvosDe(S, p, A) {
  if (!A) return []; const r = outro(p), m = S.J[p], vis = x => !(x.fumo >= S.t); switch (A.de) { case 'r': return unidades(S, r).filter(vis).map(x => x.u); case 'rs': return unidades(S, r, 0).filter(vis).map(x => x.u); case 'rj': return [...unidades(S, r).filter(vis).map(x => x.u), 'J' + r]; case 'rq': return [...S.J[r].campo.filter(x => x && x.eq), ...(S.J[r].inv ? [S.J[r].inv] : [])].filter(vis).map(x => x.u); case 'm': return m.campo.filter(Boolean).map(x => x.u); case 'mj': return [...m.campo.filter(Boolean).map(x => x.u), 'J' + p]; case 'mc': return m.campo.some(x => !x) ? m.campo.filter(x => x && !DEST.includes(x.id)).map(x => x.u) : []; case 'me': return m.campo.filter(x => x && !x.eq).map(x => x.u); } return [];
}
// dá para usar esta carta agora? (paga à parte)
export function usavel(S, p, id) { const f = face(id), A = ALVO[id]; if (f.tipo === 'shinobi') return S.J[p].campo.some(x => !x); if (f.tipo === 'local') return !S.local || S.local.id !== id; if (id === N(47)) return unidades(S, outro(p)).length > 0; if (id === N(24)) return !S.J[p].bar || S.J[p].bar.vd < 3; if (id === N(33)) return !S.J[p].inv; if (A && !A.op) return alvosDe(S, p, A).length > 0; return true; }

// ---------- peças menores ----------
const unid = (S, id, ficha) => { const f = ficha ? FICHAS[ficha] : face(id), at = num(ficha ? f.at : f.a), vd = num(ficha ? f.vd : f.b); return { u: S.uid++, id: id || null, ficha: ficha || null, nv: 0, at, vd, vm: vd, ini: S.t, at1: 0, preso: -1, lama: -1, fraco: -1, fumo: -1, eq: null, esc: 0, esq: 0, ven: 0, bomba: null, ab: 0, gun: 0, iza: 0 }; };
const prende = (S, dono) => S.vez === dono ? S.t : S.t + 1;
function* compra(S, p, n = 1) { const j = S.J[p]; for (let i = 0; i < n; i++) { if (!j.deck.length) { j.fad++; yield { k: 'aviso', p, tx: 'Sem cartas no deck' }; yield* danoJ(S, p, j.fad); continue; } const id = j.deck.pop(); if (j.mao.length >= MAO_MAX) { j.cem.push(id); yield { k: 'queima', p, id }; } else { j.mao.push(id); yield { k: 'compra', p, id }; } } }
function* danoJ(S, p, n) { if (n <= 0 || S.fim) return; const j = S.J[p]; if (j.esc) { const q = Math.min(j.esc, n); j.esc -= q; n -= q; yield { k: 'escudo', alvo: 'J' + p, n: q }; if (n <= 0) return; } j.vida -= n; yield { k: 'dano', alvo: 'J' + p, n, vida: j.vida }; if (j.vida <= 0) { S.fim = { venceu: outro(p) }; yield { k: 'fim', venceu: outro(p) }; } }
function* curaJ(S, p, n) { const j = S.J[p], q = Math.min(n, VIDA - j.vida); if (q > 0) { j.vida += q; yield { k: 'cura', alvo: 'J' + p, n: q }; } }
function* cura(S, x, n) { const q = Math.min(n, x.vm - x.vd); if (q > 0) { x.vd += q; yield { k: 'cura', alvo: x.u, n: q }; } }
// dano em unidade; de = quem causou (unidade) para contar derrotas
function* dano(S, p, x, n, o = {}) {
  if (n <= 0 || x.vd <= 0) return 0; if (S.J[p].nevoa >= S.t && x !== S.J[p].bar) n -= 1; if (n > 0 && x.esc) { const q = Math.min(x.esc, n); x.esc -= q; n -= q; yield { k: 'escudo', alvo: x.u, n: q }; } if (n <= 0) return 0;
  x.vd -= n; yield { k: 'dano', alvo: x.u, n, vida: x.vd }; if (o.de && o.de.id === N(22) && !o.de.ficha && x.vd > 0 && x !== S.J[p].bar) { x.ven = 1; yield { k: 'estado', alvo: x.u, tx: 'Veneno' }; } if (x.vd <= 0 && o.de) o.de.ab++; return n;
}
function* no(S, p, porque) { const d = S.J[p].dest, x = S.J[p].campo.find(y => y && y.id === d.id); if (!x || d.ren || d.nos >= NOS || d.tNo === S.t) return; d.tNo = S.t; const q = S.local && S.local.id === N(17) && d.nos === 0 ? 2 : 1; for (let i = 0; i < q && d.nos < NOS; i++) { d.nos++; yield { k: 'no', p, u: x.u, nos: d.nos, porque }; } }
// tira do campo quem caiu, com tudo o que isso provoca
function* limpa(S) {
  let caiu = 0; for (let volta = 0; volta < 6; volta++) { let algum = 0; for (const p of [S.vez, outro(S.vez)]) { const j = S.J[p]; for (const x of unidades(S, p)) { if (x.vd > 0) continue; algum = caiu = 1;
    if (x.id === N(2) && x.nv && !x.iza) { x.iza = 1; x.vd = Math.min(3, x.vm); x.ven = 0; x.preso = -1; x.bomba = null; yield { k: 'izanagi', u: x.u, p }; continue; }
    if (j.bar === x) j.bar = null; else if (j.inv === x) j.inv = null; else j.campo[j.campo.indexOf(x)] = null; yield { k: 'morre', u: x.u, p, id: x.id };
    if (x.id === j.dest.id && !x.clone) { const d = j.dest; d.onde = 'fora'; d.extra += 2; if (d.ren) { d.onde = 'caida'; } } else if (x.id && !x.clone && !x.ficha) j.cem.push(x.id);
    if (x.id === N(9)) { const y = j.campo.find(z => z && z.vd > 0 && UCHIHA.includes(z.id)); if (y) { y.at += 2; yield { k: 'forca', alvo: y.u, n: 2 }; } }
    if (x !== null && !(x.ficha && FICHAS[x.ficha].at === 0)) for (const q of [0, 1]) if (S.J[q].dest.id === N(2)) yield* no(S, q, 'alguém caiu'); } } if (!algum) break; } return caiu;
}
function* nivelSasuke(S) { for (const p of [0, 1]) for (const x of S.J[p].campo) if (x && x.id === N(4) && !x.nv && !x.clone && x.ab >= 2) yield* nivel(S, p, x); }
function* nivel(S, p, x) { const a = face(x.id, 0), b = face(x.id, 1), da = num(b.a) - num(a.a), dv = num(b.b) - num(a.b); x.nv = 1; x.at += da; x.vm += dv; x.vd += dv; yield { k: 'nivel', p, u: x.u }; if (x.id === N(3)) yield* invoca(S, p, 'sapo2'); if (x.id === N(4)) S.J[outro(p)].olho = 1; }
function* invoca(S, p, ficha) { const j = S.J[p], b = FICHAS[ficha].at === 0; if (b) { j.bar = unid(S, null, ficha); yield { k: 'entra', p, x: j.bar, onde: 'bar' }; } else { if (j.inv && j.inv.vd * 1 + j.inv.at >= FICHAS[ficha].vd + FICHAS[ficha].at) return; if (j.inv) yield { k: 'some', u: j.inv.u }; j.inv = unid(S, null, ficha); yield { k: 'entra', p, x: j.inv, onde: 'inv' }; } }
function* olhaSelo(S, p, trava) { const L = S.J[outro(p)].sel.filter(s => !s.vis || trava); if (!L.length) return; const s = L[sorte(S, L.length)]; s.vis = 1; if (trava) s.trava = S.t + 1; yield { k: 'espia', p, u: s.u, id: s.id, trava: !!trava }; }

// ---------- jutsus ----------
// m é o quanto sobra do efeito depois do confronto de elementos (1 ou .5)
function* efeito(S, p, id, alvos, m = 1) {
  const r = outro(p), q = n => Math.floor(n * m), A = alvos.map(u => typeof u === 'string' ? u : acha(S, u)).filter(Boolean); S.J[p].ult = id; yield { k: 'efeito', p, id, alvos, m };
  const bate = function* (h, n) { if (!h || !h.x) return; if (h.x.gun && h.p === r) { h.x.gun = 0; yield { k: 'gunbai', u: h.x.u }; const L = unidades(S, p, 0).sort((a, b) => a.vd - b.vd); if (L[0]) yield* dano(S, p, L[0], 2); return 1; } if (n > 0) yield* dano(S, h.p, h.x, n); };
  const mira = function* (h) { if (h && h.x && h.x.gun && h.p === r) { yield* bate(h, 0); return 0; } return h && h.x ? 1 : 0; };
  switch (+id.slice(3)) {
    case 18: for (const h of A) if (yield* mira(h)) { h.x.preso = prende(S, h.p); yield { k: 'preso', alvo: h.x.u }; } break;
    case 19: yield* bate(A[0], q(4)); break;
    case 20: { const o = unidades(S, r).filter(x => !A[0] || x !== A[0].x); yield* bate(A[0], q(3)); for (const x of o) yield* dano(S, r, x, q(1)); break; }
    case 23: { const n = Math.max(1, q(4)); if (typeof A[0] === 'string') { S.J[p].esc = (S.J[p].esc || 0) + n; yield { k: 'protege', alvo: 'J' + p, n }; } else if (A[0]) { A[0].x.esc += n; yield { k: 'protege', alvo: A[0].x.u, n }; } break; }
    case 24: yield* invoca(S, p, 'muralha'); if (m < 1) S.J[p].bar.vd = S.J[p].bar.vm = 1; break;
    case 25: if (yield* mira(A[0])) { A[0].x.preso = prende(S, r); yield { k: 'preso', alvo: A[0].x.u }; } break;
    case 26: yield* bate(A[0], q(3)); break;
    case 27: if (A[0] && A[0].x.eq && !A[0].x.gun) { yield* tiraEq(S, A[0].p, A[0].x); } else yield* bate(A[0], q(2)); break;
    case 28: for (const h of A) yield* bate(h, q(2)); break;
    case 29: { const h = A[0], j = S.J[p], i = j.campo.indexOf(null); if (h && h.x && i >= 0) { const c = unid(S, h.x.id); c.nv = h.x.nv; c.at = h.x.at; c.vd = c.vm = 1; c.clone = 1; j.campo[i] = c; yield { k: 'entra', p, x: c, onde: 'campo', i }; } break; }
    case 30: if (A[0] && A[0].x) { A[0].x.esq = 1; yield { k: 'protege', alvo: A[0].x.u, n: 0 }; } break;
    case 45: if (yield* mira(A[0])) { A[0].x.fraco = prende(S, r); yield { k: 'estado', alvo: A[0].x.u, tx: '-2 de ataque' }; } break;
    case 46: yield* bate(A[0], q(1)); break;
    case 47: for (const x of unidades(S, r)) yield* dano(S, r, x, q(1)); break;
    case 48: { const h = A[0]; if (h && h.x && h.x.eq && !h.x.gun) yield* tiraEq(S, h.p, h.x); yield* bate(h, q(1)); break; }
    case 49: S.J[p].nevoa = S.vez === p ? S.t + 1 : S.t; yield { k: 'nevoa', p }; break;
    case 50: if (yield* mira(A[0])) { A[0].x.lama = prende(S, r); yield { k: 'estado', alvo: A[0].x.u, tx: 'Atolado' }; } break;
    case 51: yield* bate(A[0], q(1)); yield* olhaSelo(S, p); break;
    case 52: { const h = A[0]; if (yield* mira(h)) { if (h.x === S.J[h.p].inv) { S.J[h.p].inv = null; yield { k: 'some', u: h.x.u }; } else if (h.x.eq) yield* tiraEq(S, h.p, h.x, 1); } break; }
  }
  if (S.local && S.local.id === N(60)) yield* curaJ(S, p, 1); if (S.J[p].dest.id === N(1) && ['mokuton', 'doton', 'suiton'].includes(face(id).el) || S.J[p].dest.id === N(2) && face(id).el === 'katon') yield* no(S, p, 'jutsu revelado');
  yield* limpa(S); yield* nivelSasuke(S);
}
function* tiraEq(S, p, x, mao) { const e = x.eq; if (!e) return; x.eq = null; if (e.vd) { x.vm -= e.vd; x.vd = Math.max(1, Math.min(x.vd, x.vm)); } if (mao && S.J[p].mao.length < MAO_MAX) S.J[p].mao.push(e.id); else S.J[p].cem.push(e.id); yield { k: 'quebra', u: x.u, id: e.id, mao: !!mao, p }; }
export const selosProntos = (S, p) => S.J[p].sel.filter(s => !(s.trava >= S.t) && usavel(S, p, s.id));
// alguém usa um jutsu; o outro pode responder com um selado, e aí os elementos se enfrentam
function* jutsu(S, p, id, alvos, origem) {
  const r = outro(p); yield { k: 'jutsu', p, id, alvos, origem }; let m = 1; const L = selosProntos(S, r); if (L.length && !S.fim) { const R = yield { pede: 'resposta', p: r, a: { k: 'jutsu', p, id, alvos }, L: L.map(s => s.u) }; const s = R && S.J[r].sel.find(z => z.u === R.u); if (s && L.includes(s)) { const c = confronto(face(s.id).el, face(id).el), mr = c < 0 ? .5 : 1; if (c > 0) m = .5; S.J[r].sel.splice(S.J[r].sel.indexOf(s), 1); S.J[r].cem.push(s.id); yield { k: 'revela', p: r, u: s.u, id: s.id, alvos: R.alvos || [], contra: id, c }; yield* efeito(S, r, s.id, R.alvos || [], mr); if (S.fim) return; } }
  yield* efeito(S, p, id, alvos, m);
}

// ---------- shinobi que chegam ----------
function* chega(S, p, id, alvos, i) {
  const j = S.J[p], r = outro(p); if (i == null || j.campo[i]) i = j.campo.indexOf(null); const x = unid(S, id); j.campo[i] = x; yield { k: 'entra', p, x, onde: 'campo', i, carta: 1 }; const h = alvos && alvos[0] != null ? acha(S, alvos[0]) : null;
  switch (+id.slice(3)) {
    case 1: yield* invoca(S, p, 'rashoumon'); break; case 2: x.gun = 1; yield { k: 'estado', alvo: x.u, tx: 'Gunbai' }; break; case 3: yield* invoca(S, p, 'sapo1'); break;
    case 11: if (h) { const o = unidades(S, r, 0).filter(y => y !== h.x).sort((a, b) => b.vd - a.vd)[0]; if (o) { yield { k: 'golpe', de: h.x.u, em: o.u }; yield* dano(S, r, o, ataqueDe(S, r, h.x)); yield* limpa(S); } } break;
    case 13: { const u = S.J[r].ult; if (u && j.mao.length < MAO_MAX) { j.mao.push(u); yield { k: 'compra', p, id: u, copia: 1 }; } break; }
    case 14: if (h) yield* cura(S, h.x, 3); break; case 39: if (h) yield* cura(S, h.x, 2); break; case 15: if (h) { h.x.preso = prende(S, r); yield { k: 'preso', alvo: h.x.u }; } break;
    case 16: yield* invoca(S, p, 'sapo3'); break; case 35: if (h) { yield* dano(S, r, h.x, 1); yield* limpa(S); } break; case 37: yield* compra(S, p); break; case 40: case 61: yield* olhaSelo(S, p); break; case 42: j.barato = 1; break;
  }
}
function* atacaCom(S, p, x, alvo) {
  const r = outro(p), j = S.J[p]; x.at1++; const seq = S.J[p].atk++; yield { k: 'ataque', p, u: x.u, alvo }; const L = selosProntos(S, r); if (L.length) { const R = yield { pede: 'resposta', p: r, a: { k: 'ataque', p, u: x.u, alvo }, L: L.map(s => s.u) }; const s = R && S.J[r].sel.find(z => z.u === R.u); if (s && L.includes(s)) { S.J[r].sel.splice(S.J[r].sel.indexOf(s), 1); S.J[r].cem.push(s.id); yield { k: 'revela', p: r, u: s.u, id: s.id, alvos: R.alvos || [] }; yield* efeito(S, r, s.id, R.alvos || []); } }
  if (S.fim) return; if (x.vd <= 0 || !acha(S, x.u) || preso(S, x) || x.lama >= S.t) { yield { k: 'falhou', u: x.u }; if (S.J[r].dest.id === N(1)) yield* no(S, r, 'ninguém caiu'); return; }
  let h = typeof alvo === 'string' ? null : acha(S, alvo); if (typeof alvo !== 'string' && !h) { yield { k: 'falhou', u: x.u }; return; }
  let a = ataqueDe(S, p, x); if (x.id === N(4) && x.at1 === 1) a += x.nv ? 2 : 1; if (x.id === N(44) && h && h.x.vd < h.x.vm) a += 1; if (seq === 0) { if (S.J[r].campo.some(y => y && y.id === N(6))) a -= 2; if (S.local && S.local.id === N(58)) a -= 1; } a = Math.max(0, a);
  if (h && h.x.id !== N(10)) { const y = S.J[r].campo.find(z => z && z.id === N(10) && !preso(S, z)); if (y && S.J[r].cobriu !== S.t && h.x !== S.J[r].bar) { S.J[r].cobriu = S.t; yield { k: 'cobre', u: y.u, no: h.x.u }; h = { p: r, x: y }; } }
  let caiu = 0; if (!h) { yield { k: 'golpe', de: x.u, em: 'J' + r }; yield* danoJ(S, r, a); } else {
    yield { k: 'golpe', de: x.u, em: h.x.u }; const y = h.x, volta = preso(S, y) || x.id === N(34) ? 0 : ataqueDe(S, r, y); if (y.esq) { y.esq = 0; yield { k: 'tronco', u: y.u }; } else { yield* dano(S, r, y, a, { de: x }); if (volta) yield* dano(S, p, x, volta, { de: y }); } }
  if (x.id === N(12) && !S.fim) { yield { k: 'furia', u: x.u }; for (const q of [0, 1]) for (const y of unidades(S, q)) if (y !== x) yield* dano(S, q, y, 2); }
  if (x.eq && x.eq.dur) { x.eq.dur--; if (x.eq.dur <= 0) yield* tiraEq(S, p, x); }
  const antes = unidades(S, r, 0).length; yield* limpa(S); caiu = unidades(S, r, 0).length < antes; if (!caiu && !S.fim && S.J[r].dest.id === N(1)) yield* no(S, r, 'ninguém caiu'); yield* nivelSasuke(S);
}

// ---------- turnos e ações ----------
export function* comeca(S) {
  S.t++; const p = S.vez, j = S.J[p]; const sobra = Math.min(RESERVA, j.res + j.ck); j.res = S.t > 2 ? sobra : 0; j.ckMax = Math.min(CHAKRA_MAX, j.ckMax + 1); j.ck = j.ckMax + (S.t === 2 ? REGRA.ck2 : 0); if (S.t === 2) j.res = REGRA.res2; j.atk = 0; S.J[outro(p)].atk = 0; for (const x of unidades(S, p)) x.at1 = 0; j.esc = 0; for (const x of unidades(S, p)) x.esc = 0;
  yield { k: 'turno', p, t: S.t }; if (S.t > 1 || REGRA.compra1) yield* compra(S, p); if (S.fim) return;
  for (const x of unidades(S, p)) if (x.ven) yield* dano(S, p, x, 1); const r = outro(p); for (const x of unidades(S, r)) if (x.bomba && x.bomba.p === p) { x.bomba = null; yield { k: 'explode', u: x.u }; yield* dano(S, r, x, 4); } yield* limpa(S);
  for (const x of j.campo) { if (!x) continue; if (x.id === N(1) && x.nv) for (const y of j.campo) if (y && y !== x) yield* cura(S, y, 2); if (x.id === N(41)) yield* curaJ(S, p, 1); if (x.id === N(5)) yield* olhaSelo(S, p, 1); if (x.id === N(3) && !x.clone) { if (!x.nv && j.campo.filter(Boolean).length === 1 && x.ini < S.t) yield* nivel(S, p, x); else if (x.nv) yield* invoca(S, p, 'sapo2'); } }
}
export function* agir(S, a) {
  const p = S.vez, j = S.J[p], r = outro(p); if (S.fim) return;
  if (a.k === 'fim') { yield { k: 'passa', p }; S.vez = r; yield* comeca(S); return; }
  if (a.k === 'jogar') { const id = j.mao[a.i], f = face(id); if (!id || !paga(S, p, id) || !usavel(S, p, id)) return; gasta(S, p, id); j.mao.splice(a.i, 1); yield { k: 'joga', p, id, i: a.i, tipo: f.tipo };
    if (f.tipo === 'shinobi') yield* chega(S, p, id, a.alvos, a.slot); else if (f.tipo === 'jutsu') { j.cem.push(id); yield* jutsu(S, p, id, a.alvos || [], 'mao'); } else if (f.tipo === 'local') { if (S.local) S.J[S.local.p].cem.push(S.local.id); S.local = { id, p }; yield { k: 'local', id, p }; } else yield* equipa(S, p, id, a.alvos || []); return; }
  if (a.k === 'selar') { const id = j.mao[a.i]; if (!id || face(id).tipo !== 'jutsu' || j.sel.length >= SELOS || !paga(S, p, id)) return; gasta(S, p, id); j.mao.splice(a.i, 1); const s = { u: S.uid++, id, vis: j.olho ? 1 : 0 }; j.olho = 0; j.sel.push(s); yield { k: 'sela', p, u: s.u, id, i: a.i, vis: s.vis }; return; }
  if (a.k === 'revelar') { const s = j.sel.find(z => z.u === a.u); if (!s || s.trava >= S.t || !usavel(S, p, s.id)) return; j.sel.splice(j.sel.indexOf(s), 1); j.cem.push(s.id); yield { k: 'revela', p, u: s.u, id: s.id, alvos: a.alvos || [] }; yield* jutsu(S, p, s.id, a.alvos || [], 'selo'); return; }
  if (a.k === 'dest') { const d = j.dest; if (d.onde !== 'fora' || !paga(S, p, d.id) || !j.campo.some(x => !x)) return; j.ck -= custo(S, p, d.id); d.onde = 'campo'; yield { k: 'chama', p, id: d.id }; yield* chega(S, p, d.id, [], a.slot); return; }
  if (a.k === 'atacar') { const h = acha(S, a.u); if (!h || h.p !== p || !podeAtacar(S, p, h.x) || !alvosDeAtaque(S, p, h.x).includes(a.alvo)) return; yield* atacaCom(S, p, h.x, a.alvo); return; }
  if (a.k === 'renascer') { const d = j.dest, x = j.campo.find(y => y && y.id === d.id); if (!podeRenascer(S, p)) return; d.ren = 1; x.at1 = 9; const b = face(x.id, 1); x.nv = 1; x.at += num(b.a) - num(face(x.id).a); x.vm = num(b.b) + (x.eq && x.eq.vd || 0); x.vd = x.vm; x.ven = 0; x.preso = -1; x.bomba = null; yield { k: 'renasce', p, u: x.u, id: x.id }; if (x.id === N(1)) { for (const y of unidades(S, r, 0)) { yield* dano(S, r, y, 2, { de: x }); if (y.vd > 0) { y.preso = S.t + 1; yield { k: 'preso', alvo: y.u }; } } } else for (const u of a.alvos || []) { if (typeof u === 'string') yield* danoJ(S, r, 1); else { const h = acha(S, u); if (h && h.x.vd > 0) yield* dano(S, r, h.x, 1, { de: x }); } if (S.fim) return; } yield* limpa(S); return; }
}
export const podeRenascer = (S, p) => { const j = S.J[p], d = j.dest, x = j.campo.find(y => y && y.id === d.id && !y.clone); return !!x && S.vez === p && !d.ren && d.nos >= NOS && x.at1 === 0 && !preso(S, x); };
function gasta(S, p, id) { const j = S.J[p]; let c = custo(S, p, id); if (face(id).tipo === 'jutsu') { const q = Math.min(j.res, c); j.res -= q; c -= q; } if (face(id).tipo === 'equip') j.barato = 0; j.ck -= c; }
function* equipa(S, p, id, alvos) {
  const j = S.J[p], r = outro(p), h = alvos[0] != null && typeof alvos[0] !== 'string' ? acha(S, alvos[0]) : null; const veste = function* (at, dur, vd) { if (!h) return; h.x.eq = { id, at, dur, vd }; if (vd) { h.x.vm += vd; h.x.vd += vd; } yield { k: 'equipa', u: h.x.u, id }; };
  switch (+id.slice(3)) { case 31: yield* veste(2, 3, 0); break; case 53: yield* veste(1, 2, 0); break; case 57: yield* veste(0, 0, 2); break; case 32: j.cem.push(id); if (h) { h.x.bomba = { p }; yield { k: 'estado', alvo: h.x.u, tx: 'Papel Bomba' }; } break; case 33: j.cem.push(id); yield* invoca(S, p, 'animal'); break; case 54: j.cem.push(id); if (h) { yield { k: 'arremessa', p, id, em: h.x.u }; const v = h.x; yield* dano(S, r, v, 1); const morreu = v.vd <= 0; yield* limpa(S); if (morreu) yield* compra(S, p); } break; case 55: j.cem.push(id); if (h) { h.x.fumo = S.t + 1; yield { k: 'estado', alvo: h.x.u, tx: 'Escondido' }; } break; case 56: j.cem.push(id); j.ck += 2; yield { k: 'chakra', p, n: 2 }; break; }
}
// roda um gerador até o fim; responde(pergunta) decide as respostas
export function roda(g, responde, ev) { let v = g.next(); while (!v.done) { let r; if (v.value.pede) r = responde ? responde(v.value) : null; else if (ev) ev(v.value); v = g.next(r); } }
