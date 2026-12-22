// Gera todos os modelos em modelos/: node gerar.mjs
import fs from 'node:fs';
import { CORPOS, malha, animacoes } from './corpos.mjs';
import { glb } from './glb.mjs';
import { ROUPAS, costura } from './roupas.mjs';
const OUT = new URL('../modelos/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const assin = {}, confere = (tipo, M) => { const s = JSON.stringify(M.F.map(f => [f.v, f.m, f.reg])); const ok = !assin[tipo] || assin[tipo] === s; assin[tipo] ??= s; if (!ok) throw new Error('topologia diferente: ' + tipo); for (const v of M.V) if (v.some(x => !Number.isFinite(x))) throw new Error('vértice inválido: ' + tipo); for (const w of M.W) if (Math.abs(Object.values(w).reduce((a, b) => a + b, 0) - 1) > 1e-6 || Object.keys(w).length > 4) throw new Error('peso inválido: ' + tipo + JSON.stringify(w)); };
for (const [nome, C] of Object.entries(CORPOS)) {
  const M = malha(C); confere('corpo', M);
  const g = glb('corpo_' + nome, M, [{ nome: 'pele', cor: '#e0ac86' }, { nome: 'rosto', cor: '#e0ac86' }], animacoes(C, M)); fs.writeFileSync(new URL(`corpo_${nome}.glb`, OUT), g.dados);
  const linha = [`corpo ${g.tris}`];
  for (const [id, R] of Object.entries(ROUPAS)) { const P = costura(id, C, M); confere(id, P); const q = glb(id + '_' + nome, P, R.mats, [], { cobre: R.cobre, sola: P.sola || 0 }); fs.writeFileSync(new URL(`${id}_${nome}.glb`, OUT), q.dados); linha.push(`${id} ${q.tris}`); }
  console.log(nome.padEnd(8), linha.join(' · '), '(triângulos)');
}
