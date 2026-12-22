// Boneco da Mesa 3D: carrega um corpo, veste e tira peças. As roupas usam o esqueleto do próprio corpo, então seguem qualquer animação.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const L = new GLTFLoader(), guarda = new Map();
export const arquivo = nome => { if (!guarda.has(nome)) guarda.set(nome, L.loadAsync('modelos/' + nome + '.glb').catch(e => { guarda.delete(nome); throw e; })); return guarda.get(nome); };
// peças que não se usam juntas
const GRUPOS = [['yukata', 'quimono'], ['yukata', 'hakama', 'baggy'], ['haori', 'colete', 'portaplacas'], ['zori', 'waraji', 'couro', 'bota'], ['testa', 'lenco']];
export const CONFLITO = {}; for (const g of GRUPOS) for (const a of g) CONFLITO[a] = [...new Set([...(CONFLITO[a] || []), ...g.filter(b => b !== a)])];
const malhas = o => { const r = []; o.traverse(q => q.isSkinnedMesh && r.push(q)); return r; };

export class Boneco {
  static async cria(corpo) {
    const g = await arquivo('corpo_' + corpo), b = new Boneco(); b.corpo = corpo; b.cena = g.scene; b.raiz = new T.Group(); b.raiz.add(b.cena); b.clipes = g.animations; b.mix = new T.AnimationMixer(b.cena);
    b.pele = malhas(b.cena); b.pele.forEach(m => { m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.todos = m.geometry.index.array.slice(); });
    b.altura = new T.Box3().setFromObject(b.cena).max.y; b.pecas = new Map(); b.pedido = {}; return b;
  }
  async veste(id) {
    if (this.pecas.has(id)) return; const vez = this.pedido[id] = (this.pedido[id] || 0) + 1; const g = await arquivo(id + '_' + this.corpo); if (this.pedido[id] !== vez) return;
    for (const c of CONFLITO[id] || []) this.tira(c, false);
    const ex = g.scene.children[0].userData, esq = this.pele[0].skeleton, ms = malhas(g.scene).map(m => { const n = new T.SkinnedMesh(m.geometry.clone(), m.material.clone()); n.name = id + ':' + m.material.name; n.frustumCulled = false; n.castShadow = n.receiveShadow = true; n.userData.todos = m.geometry.index.array.slice(); this.pele[0].parent.add(n); n.bind(esq, this.pele[0].bindMatrix); return n; });
    this.pecas.set(id, { ms, cobre: ex.cobre || [], sola: ex.sola || 0 }); this.ajusta();
  }
  tira(id, ajusta = true) { this.pedido[id] = (this.pedido[id] || 0) + 1; const p = this.pecas.get(id); if (!p) return; for (const m of p.ms) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } this.pecas.delete(id); if (ajusta) this.ajusta(); }
  // a cor principal da peça; em algumas, a gola acompanha num tom mais escuro
  cor(id, hex) { for (const m of this.pecas.get(id)?.ms || []) { const n = m.material.name; if (n === 'tecido' || n === (id === 'couro' || id === 'bota' ? 'tira' : 'palha')) m.material.color.set(hex); else if (n === 'gola' && ['haori', 'colete', 'portaplacas', 'macacao'].includes(id)) m.material.color.set(hex).multiplyScalar(id === 'haori' ? .45 : .66); } }
  corDe(id) { const m = this.pecas.get(id)?.ms.find(m => m.material.name === (['couro', 'bota'].includes(id) ? 'tira' : ['zori', 'waraji'].includes(id) ? 'palha' : 'tecido')); return m && '#' + m.material.color.getHexString(); }
  // placa de ferro das bandanas: null (sem), 'lisa' ou o nome de uma gravação
  poePlaca(p) { this.placa = p; this.ajusta(); }
  // some com o que está coberto (corpo e peças de baixo) e sobe o boneco a altura da sola
  ajusta() {
    let sola = 0; const mostra = (m, cobre) => { const reg = m.geometry.userData.regioes || {}, a = []; for (const r in reg) if (!cobre.has(r)) for (let i = 0; i < reg[r][1]; i++) a.push(m.userData.todos[reg[r][0] + i]); m.geometry.setIndex(a); m.visible = a.length > 0 && (m.material.name !== 'emblema' || this.emblema !== false) && (m.material.name !== 'ferro' || !!this.placa) && (!m.material.name.startsWith('simbolo_') || m.material.name === 'simbolo_' + this.placa); };
    const tudo = new Set(); for (const p of this.pecas.values()) { p.cobre.forEach(r => tudo.add(r)); sola = Math.max(sola, p.sola); }
    for (const m of this.pele) mostra(m, tudo);
    for (const [id, p] of this.pecas) { const c = new Set(); for (const [o, q] of this.pecas) if (o !== id) q.cobre.forEach(r => c.add(r)); for (const m of p.ms) mostra(m, c); }
    this.cena.position.y = sola;
  }
  anima(nome, passagem = .25) { if (this.nome === nome) return; const a = this.clipes.find(x => x.name === nome), n = a && this.mix.clipAction(a); if (n) { n.reset().play(); if (this.acao) n.crossFadeFrom(this.acao, passagem); } else { this.mix.stopAllAction(); this.pele.forEach(m => m.skeleton.pose()); } this.acao = n || null; this.nome = nome; }
}
