// A despensa: os ingredientes, o que cada receita pede, quanto tempo cada coisa dura e que bônus ela dá.
// Só dados e contas (Ryōri no Sho 1.2: tags, qualidades, validade, conservação); quem desenha a tela é despensaui.js.
// Do livro: qualidades, tags, limites de +2, prazos de carne, peixe, seco, defumado e cozido. Da mesa: nomes, preços e o prazo do resto.

export const GRUPOS = { arroz: 'Arroz', massa: 'Massa ou farinha', carne: 'Carne', peixe: 'Peixe', mar: 'Frutos do mar', ovo: 'Ovo', soja: 'Soja ou feijão', raiz: 'Raiz ou legume', verde: 'Folha ou alga', cog: 'Cogumelo', fruta: 'Fruta', temp: 'Tempero', cha: 'Chá', erva: 'Erva', doce: 'Doce ou leite', flor: 'Flor', agua: 'Água', lend: 'Ingrediente lendário' };
export const TAGS = { p: 'Proteico', e: 'Energético', l: 'Leve', c: 'Calmante', i: 'Picante', r: 'Refrescante', m: 'Medicinal', a: 'Aromático', s: 'Marinho', f: 'Fermentado', d: 'Doce', g: 'Regional' };
export const QLS = ['Comum', 'Fresco', 'Excelente', 'Raro', 'Lendário'];
export const PAISES = { F: 'fogo', V: 'vento', A: 'agua' };
// nome | grupo | tags | dias que dura (0 = não estraga) | preço em Ryōs | onde se acha (F fogo, V vento, A água, I importado) | como é o modelo
const T0 = `Arroz|arroz|e|0|1|FVA|arroz
Macarrão|massa|e|0|1|FVA|macarrao
Soba|massa|el|0|2|F|soba
Farinha de trigo|massa|e|0|1|FVA|farinha
Farinha de arroz|massa|ed|0|1|FA|farinha
Carne de porco|carne|p|1|3|FA|porco
Carne bovina|carne|p|1|4|FI|bife
Frango|carne|pl|1|2|FVA|frango
Costela|carne|p|1|4|FI|costela
Carne de caça|carne|pg|1|4|F|caca
Coelho|carne|pl|1|3|F|caca
Carne de lagarto|carne|pg|1|3|V|lagarto
Escorpião|carne|ig|2|3|V|escorpiao
Peixinho prateado|peixe|sl|1|2|FA|peixe #b9c4cf p
Peixe de rio|peixe|sl|1|3|F|peixe #a8b48a
Peixe do mar|peixe|sp|1|3|A|peixe #7f9ab5
Carpa|peixe|sp|1|4|F|peixe #d98a4a
Truta|peixe|sl|1|6|F|peixe #b08a6a
Bagre|peixe|sp|1|6|F|peixe #6f6a72
Enguia|peixe|se|1|10|FA|enguia
Carpa dourada|peixe|sg|1|40|F|peixe #e8b23a
Sardinha|peixe|s|1|2|A|peixe #8fa3b8 p
Cavala|peixe|sp|1|4|A|peixe #5f86a3
Linguado|peixe|sl|1|6|A|peixe #a89878 f
Baiacu|peixe|sg|1|12|A|baiacu
Atum|peixe|sp|1|24|A|atum
Salmão|peixe|sp|1|8|AI|salmao
Pargo|peixe|sa|1|9|A|peixe #e2604a
Olhete|peixe|sp|1|8|A|peixe #7a94a0
Polvo|mar|sp|1|8|A|polvo
Lula|mar|sp|1|5|A|lula
Caranguejo|mar|sp|1|8|A|caranguejo
Camarão|mar|sl|1|5|A|camarao
Mariscos|mar|s|1|3|A|marisco
Ostras|mar|sa|1|9|A|ostra
Ovas de peixe|mar|sg|1|10|A|ovas
Ovo fresco|ovo|p|7|2|FVA|ovo
Tofu|soja|pl|3|2|FA|tofu
Feijão azuki|soja|de|0|2|FA|feijao #8a2f2a
Edamame|soja|pl|4|2|F|feijao #6fa04e
Batata|raiz|e|14|1|FVI|batata
Batata-doce|raiz|ed|14|8|F|batata #b0485a
Cenoura|raiz|l|10|1|FVA|cenoura
Nabo|raiz|l|10|4|F|nabo
Rabanete|raiz|l|7|3|F|rabanete
Berinjela|raiz|l|6|6|F|berinjela
Abóbora|raiz|ed|14|12|F|abobora
Cebola|raiz|a|14|1|FVA|cebola
Repolho|raiz|l|7|2|FA|repolho
Polpa de cacto|raiz|rg|3|2|V|cacto
Cebolinha|verde|a|3|1|FVA|cebolinha
Alga nori|verde|s|0|2|A|nori
Algas|verde|s|3|2|A|alga
Broto de bambu|verde|l|5|4|F|bambu
Hortelã|verde|ra|4|1|FV|hortela
Cogumelo shiitake|cog|pa|4|6|F|cog
Cogumelos|cog|p|4|3|F|cog #a87a5a
Limão|fruta|ra|10|1|FVA|limao
Frutas do mato|fruta|dr|3|2|F|frutas
Tâmaras|fruta|de|0|3|V|tamaras
Castanhas|fruta|de|0|3|FI|castanhas
Laranja da montanha|fruta|rd|7|2|I|laranja
Sal grosso|temp|g|0|1|FVA|sal
Sal do deserto|temp|g|0|1|V|sal #f0dcc0
Sal mineral|temp|g|0|2|I|sal #d8c8dc
Missô|temp|f|0|2|FA|misso
Shoyu|temp|fa|0|2|FA|shoyu
Vinagre de arroz|temp|f|0|2|FA|shoyu #e8d9a0
Gengibre|temp|im|14|2|FVA|gengibre
Pimenta|temp|i|14|1|FV|pimenta
Curry em pó|temp|ia|0|3|FV|po #c98a2e
Gergelim|temp|a|0|1|FVA|gergelim
Folhas de chá verde|cha|c|0|2|FAI|folhasCha
Folhas de chá preto|cha|e|0|2|FI|folhasCha #6b3a22
Matcha|cha|cg|0|6|FI|po #7fae4a
Café em grão|cha|e|0|4|I|cafe
Erva medicinal|erva|m|5|6|FVA|erva
Ervas silvestres|erva|am|5|2|F|erva #8fae5e
Ginseng selvagem|erva|me|14|30|F|ginseng
Camomila|erva|c|7|4|F|camomila
Mel|doce|d|0|4|F|mel
Açúcar|doce|de|0|1|FVA|sal #fffaf0
Leite|doce|pc|2|1|FV|leite
Flor silvestre|flor|a|3|2|F|flor #f0c8dc
Flor de cerejeira|flor|ag|3|4|F|flor #f7b7c2
Flor da neve|flor|ra|3|12|F|flor #dfeaf6
Flor de cacto|flor|gr|3|6|V|flor #ef7aa0
Água da nascente|agua|r|0|1|F|agua`;
// os dez ingredientes raros do livro: o que fazem está em RYD.raros; aqui, de que grupo são e onde aparecem
const T1 = `Pimenta Solar|temp|i|0|V|pimenta #f2a03a
Atum Azul|peixe|s|1|A|atum #3f6ab5
Cogumelo Lunar|cog|c|6|F|cog #b9b4e8
Mel de Abelha Gigante|doce|d|0|F|mel #e8902a
Raiz de Uzushio|raiz|e|0|A|ginseng #d8483a
Chá da Lua Minguante|cha|c|0|F|folhasCha #7f86b5
Trufa Negra de Iwa|cog|pa|7|F|trufa
Fruta do Trovão|fruta|e|5|F|laranja #f6d43a
Sal Rubro|temp|a|0|F|sal #e88a7a
Flor de Sakura Branca|flor|a|3|F|flor #ffffff`;
export const ING = new Map(), RAROS = [];
for (const l of T0.split('\n')) { const [n, g, t, d, p, o, m] = l.split('|'); ING.set(n, { n, g, t: [...t].map(k => TAGS[k]), dias: +d, p: +p, o, m }); }
for (const l of T1.split('\n')) { const [n, g, t, d, o, m] = l.split('|'); ING.set(n, { n, g, t: [...t].map(k => TAGS[k]), dias: +d, p: 60, o, m, raro: 1 }); RAROS.push(n); }

// ---------- nomes ----------
const semA = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const PROC = { seco: 'sec', def: 'defumad', cons: 'em conserva' }, RE_PROC = / \((sec[oa]s?|defumad[oa]s?|em conserva|fresco|fresca|comum|excelente|raro)\)$/i;
const flex = (n, rad) => { const w = n.split(' ')[0], f = /^(carne|raiz)$/i.test(w) || /as?$/i.test(w), s = /s$/i.test(w); return rad + (f ? 'a' : 'o') + (s ? 's' : ''); };
export const nomeProc = (n, pr) => `${baseIng(n)} (${pr === 'cons' ? PROC.cons : flex(baseIng(n), PROC[pr])})`;
const ANTIGOS = { 'coelho': 'Coelho', 'peixe de rio': 'Peixe de rio', 'sal do deserto': 'Sal do deserto', 'ovo': 'Ovo fresco', 'ovos': 'Ovo fresco', 'peixe': 'Peixe de rio', 'carne': 'Carne de caça', 'alga': 'Algas', 'cogumelo': 'Cogumelos', 'ervas': 'Ervas silvestres', 'cha verde': 'Folhas de chá verde', 'cha preto': 'Folhas de chá preto', 'sal': 'Sal grosso' };
const SEMA = new Map([...ING.keys()].map(n => [semA(n), n]));
export function baseIng(n) { return String(n || '').replace(RE_PROC, '').trim(); }
// que ingrediente é este item? (aceita nomes escritos à mão)
export function ing(n) { const b = baseIng(n); if (ING.has(b)) return ING.get(b); const s = semA(b), k = SEMA.get(s) || ANTIGOS[s]; return k ? ING.get(k) : null; }
export const GENERICO = /^ingredientes (comuns|frescos|excelentes) \(1 por[cç][aã]o\)$/i;
export const qlGenerico = n => /frescos/i.test(n) ? 1 : /excelentes/i.test(n) ? 2 : 0;

// ---------- tempo ----------
export const DIA = 1440;
export const PROCS = {
  seco: { n: 'Salgar e secar', v: 'Salgando', dif: 10, h: 12, dias: [10, 20, 30], g: ['carne', 'peixe', 'mar', 'cog', 'fruta', 'erva', 'raiz', 'flor'], sal: ['carne', 'peixe', 'mar'], d: 'Dura de 10 a 30 dias. Carne e peixe gastam 1 de sal.' },
  def: { n: 'Defumar', v: 'Defumando', dif: 12, h: 6, dias: [7, 10, 14], g: ['carne', 'peixe', 'mar'], ut: 'Defumador portátil', d: 'Dura de 7 a 14 dias. Pede o Defumador portátil.' },
  cons: { n: 'Pôr em conserva', v: 'Fermentando', dif: 14, h: 72, dias: [20, 30, 40], g: ['raiz', 'verde', 'soja', 'peixe', 'fruta'], ferm: 1, sal: ['raiz', 'verde', 'soja', 'peixe', 'fruta'], d: 'Leva 3 dias e gasta 1 de sal ou vinagre. Ganha a tag Fermentado.' },
};
// quanto dura, em minutos de jogo: o de sempre, ou depois de conservado; clima quente corta o cru pela metade sem bolsa térmica
export function vida(n, o = {}) {
  const I = ing(n); if (!I || !I.dias) return 0; let m = I.dias * DIA; const cru = ['carne', 'peixe', 'mar'].includes(I.g);
  if (cru && o.quente && !o.termica) m = m / 2; if (o.termica && I.dias <= 3) m += 360; return Math.round(m);
}
// o estado de um item da bolsa agora: fresco (ainda dá bônus), bom, passando ou estragado
export function estado(it, rel) {
  const ql = it.ql || (/\((fresco|fresca)\)$/i.test(it.n) ? 1 : /\(excelente\)$/i.test(it.n) ? 2 : 0), pronto = !(it.pz > rel);
  if (!pronto) return { k: 'processo', ql: 0, falta: it.pz - rel, pr: it.pr }; if (!it.v) return { k: ql ? 'fresco' : 'bom', ql, falta: 0 };
  const falta = it.v - rel; if (falta <= 0) return { k: 'estragado', ql: 0, falta }; const fr = ql > 0 && (!it.f || rel < it.f); return { k: fr ? 'fresco' : falta < 360 ? 'passando' : 'bom', ql: fr ? ql : ql >= 3 ? ql : 0, falta };
}
export function dura(min) { min = Math.max(0, Math.round(min)); if (min >= 2 * DIA) return `${min > 3 * DIA ? Math.round(min / DIA) : Math.floor(min / DIA)} dias`; if (min >= DIA) { const h = Math.floor((min - DIA) / 60); return '1 dia' + (h ? ` e ${h} h` : ''); } if (min >= 60) return `${Math.floor(min / 60)} h`; return `${Math.max(1, min)} min`; }
// põe na lista de itens, juntando com o que for igual (mesma qualidade e prazo parecido)
export function poe(L, n, q, o = {}) {
  const I = ing(n), ql = o.ql || 0, vd = o.vida != null ? o.vida : vida(n, o), v = vd ? Math.round(o.rel + vd) : 0, f = ql && vd ? Math.round(o.rel + vd / 2) : 0;
  const j = L.findIndex(i => i.n === n && (i.ql || 0) === ql && !i.pt && !i.pz && Math.abs((i.v || 0) - v) < 360 && !!i.v === !!v);
  if (j >= 0) { L[j].q = (L[j].q || 1) + q; if (v) { L[j].v = Math.min(L[j].v, v); if (f) L[j].f = Math.min(L[j].f || f, f); } return L[j]; }
  const it = { n, q, comp: .2, d: '(ingrediente)' }; if (ql) it.ql = ql; if (v) it.v = v; if (f) it.f = f; L.push(it); if (L.length > 60) L.splice(0, L.length - 60); return it;
}

// ---------- o que cada receita pede: um espaço por palavra; =Nome pede aquele ingrediente (ou um dos que vêm depois da barra) ----------
const RIN = {
  'Onigiri Tradicional': 'arroz verde', 'Onigiri de Salmão': 'arroz =Salmão', 'Ramen de Konoha': 'massa carne ovo verde', 'Ramen Picante': 'massa carne =Pimenta', 'Ramen do Shinobi': 'massa carne ovo cog', 'Dango Tricolor': '=Farinha de arroz doce', 'Yakitori': '=Frango temp', 'Tamagoyaki': 'ovo temp', 'Curry do Fogo': 'arroz carne raiz =Curry em pó', 'Miso Sea Bass': 'peixe =Missô', 'Soba da Patrulha': '=Soba verde', 'Tofu Grelhado com Missô': '=Tofu =Missô', 'Oden da Chuva': 'raiz ovo =Tofu', 'Bento da Academia': 'arroz ovo raiz',
  'Curry de Suna': 'arroz raiz =Curry em pó', 'Carne Seca do Deserto': 'carne temp', 'Espetinho de Escorpião': '=Escorpião temp', 'Ensopado de Raízes': 'raiz verde temp', 'Chá Gelado de Suna': 'cha =Hortelã', 'Pão de Areia': '=Farinha de trigo temp', 'Cuscuz do Deserto': '=Farinha de trigo raiz fruta', 'Lagarto Grelhado': '=Carne de lagarto temp', 'Tâmaras Temperadas': '=Tâmaras temp', 'Sopa de Cacto': '=Polpa de cacto temp',
  'Sashimi de Kiri': 'peixe temp', 'Sushi do Caçador': 'arroz peixe', 'Caldo de Algas': '=Algas =Tofu', 'Peixe Grelhado na Bruma': 'peixe temp', 'Polvo Picante': '=Polvo =Pimenta', 'Ostra Imperial': '=Ostras =Limão', 'Arroz de Enguia': 'arroz =Enguia', 'Caranguejo ao Vapor': '=Caranguejo =Limão', 'Sopa do Pescador da Névoa': 'peixe mar raiz', 'Bolinho de Lula': '=Lula massa', 'Sushi de Ovas': 'arroz =Ovas de peixe verde',
  'Ensopado do Mineiro': 'carne raiz temp', 'Batata Assada com Ervas': '=Batata erva', 'Costela de Iwa': '=Costela temp', 'Sopa de Cogumelos da Caverna': 'cog verde', 'Pão de Pedra': '=Farinha de trigo =Sal mineral', 'Raízes ao Sal Mineral': 'raiz =Sal mineral', 'Carne na Pedra Quente': 'carne temp', 'Chá de Montanha': 'cha',
  'Carne Grelhada de Kumo': 'carne temp', 'Arroz Energético': 'arroz ovo soja', 'Espetinho Picante do Trovão': 'carne =Pimenta', 'Bebida Cítrica de Kumo': '=Limão/Laranja da montanha doce', 'Peixe de Montanha Defumado': 'peixe temp', 'Ensopado do Vale das Nuvens': 'carne raiz cog', 'Bolinho de Arroz Salgado': 'arroz temp', 'Chá Elétrico de Gengibre': 'cha =Gengibre',
  'Chá Cerimonial': '=Matcha', 'Chá Calmante': 'cha flor', 'Mochi de Chá Verde': '=Farinha de arroz =Matcha', 'Bolo de Folhas de Chá': '=Farinha de trigo ovo cha', 'Arroz Aromático': 'arroz flor', 'Sopa Clara do Daimyō': '=Tofu flor cog',
  'Peixe do Pescador': 'peixe temp', 'Sopa da Maré': '=Mariscos =Algas', 'Arroz com Mariscos': 'arroz =Mariscos =Camarão', 'Bolinho de Peixe': 'peixe massa', 'Caranguejo da Ponte': '=Caranguejo temp', 'Ensopado de Porto': 'peixe mar raiz',
  'Frango ao Sal de Konoha': '=Frango =Sal grosso/Sal do deserto =Cebolinha', 'Tsukune dos Mensageiros': '=Frango =Gengibre =Missô', 'Buta Kakuni do Porto': '=Carne de porco =Gengibre temp', 'Tataki da Vigília': 'carne =Cebola =Limão', 'Costela ao Missô de Iwa': '=Costela =Missô raiz', 'Caça Assada com Raízes': '=Carne de caça/Coelho =Nabo cog', 'Genghis Khan de Kumo': 'carne =Cebola', 'Churrasco da Rota do Ferro': 'carne =Sal grosso/Sal do deserto erva',
  'Shioyaki do Rio': '=Peixe de rio/Truta/Carpa/Bagre/Peixinho prateado =Sal grosso/Sal do deserto =Limão', 'Saba no Misoni': '=Cavala =Missô =Gengibre', 'Buri Teriyaki': '=Olhete =Shoyu doce', 'Tai no Shioyaki': '=Pargo =Sal grosso/Sal do deserto erva', 'Nanbanzuke das Ondas': 'peixe raiz =Vinagre de arroz', 'Salmão Chanchanyaki': '=Salmão =Repolho =Missô', 'Atum Tostado da Névoa': '=Atum =Gergelim =Cebolinha',
  'Sopa Espiral': 'massa peixe verde', 'Bolinho Vermelho de Uzushio': '=Farinha de trigo carne =Pimenta', 'Chá das Correntes': 'cha erva', 'Peixe em Espiral': 'peixe erva temp', 'Onigiri Ardente': 'arroz =Pimenta', 'Dango de Fogo': '=Farinha de arroz =Pimenta', 'Peixe Grelhado Uchiha': 'peixe temp =Limão', 'Caldo da Vigília': 'cog ovo temp',
  'Ensopado do Caçador': 'carne raiz cog', 'Carne de Acampamento': 'carne temp', 'Biscoito de Ninken': '=Farinha de trigo carne', 'Caldo de Ossos do Clã': 'carne raiz', 'Ração Shinobi': 'arroz soja', 'Ração Energética': 'arroz fruta doce', 'Sopa de Campo': 'raiz temp', 'Peixe de Fogueira': 'peixe', 'Ensopado Improvisado': 'raiz carne cog', 'Arroz Prensado de Missão': 'arroz temp', 'Carne Defumada Shinobi': 'carne =Sal grosso/Sal do deserto', 'Caldo Sem Aroma': 'raiz cog',
  'Mingau Restaurador': 'arroz erva', 'Sopa Antifebril': '=Gengibre erva', 'Chá Digestivo': 'cha erva', 'Caldo de Recuperação': 'carne cog erva', 'Chá Antitóxico': 'cha =Erva medicinal', 'Sopa de Ervas Calmantes': 'erva flor =Tofu', 'Arroz de Recuperação': 'arroz ovo erva', 'Caldo Pós-Treino': 'carne ovo =Tofu',
  'Taiyaki': '=Farinha de trigo =Feijão azuki', 'Dorayaki': '=Farinha de trigo ovo =Feijão azuki', 'Mochi': '=Farinha de arroz doce', 'Dango Premium': '=Farinha de arroz =Gergelim flor', 'Bolo Sakura': '=Farinha de trigo ovo flor', 'Manju de Feijão': '=Farinha de trigo =Feijão azuki', 'Pudim de Leite': 'ovo =Leite =Açúcar', 'Doce de Castanha': '=Castanhas =Açúcar',
  'Chá Verde': '=Folhas de chá verde/Matcha', 'Chá Preto': '=Folhas de chá preto', 'Chá de Ervas': 'erva', 'Café Shinobi': '=Café em grão', 'Água Mineral da Montanha': '=Água da nascente', 'Suco Cítrico': '=Limão/Laranja da montanha/Frutas do mato', 'Leite com Mel': '=Leite =Mel/Mel de Abelha Gigante', 'Infusão de Gengibre': '=Gengibre',
  'Banquete da Folha': 'ovo peixe arroz =Farinha de arroz', 'Festa do Deserto': 'arroz carne =Curry em pó cha', 'Mesa da Bruma': 'peixe =Algas arroz', 'Mesa do Trovão': 'carne arroz =Limão/Laranja da montanha', 'Cerimônia do Chá': '=Matcha =Farinha de arroz ovo', 'Mesa de Uzushio': 'massa peixe carne cha', 'Partida Shinobi': 'arroz soja cha', 'Festival das Flores': '=Frango =Farinha de arroz flor cha',
  'Banquete das Cinco Nações': 'peixe massa =Costela =Matcha lend', 'Ramen dos Sete Caldos': 'massa carne mar cog lend', 'Sushi da Lua Cheia': 'arroz peixe =Ovas de peixe lend', 'Curry Carmesim do Deserto': 'arroz =Curry em pó =Pimenta lend', 'Chá das Cem Folhas': 'cha erva flor lend', 'Mesa do Retorno Seguro': 'arroz carne ovo cha lend',
};
// palavra solta numa receita autoral vale para o grupo inteiro: “peixe” aceita qualquer peixe
const PALAVRA = { peixe: 'peixe', carne: 'carne', ave: 'carne', legume: 'raiz', raiz: 'raiz', verdura: 'verde', folha: 'verde', alga: 'verde', cogumelo: 'cog', fruta: 'fruta', tempero: 'temp', cha: 'cha', erva: 'erva', massa: 'massa', farinha: 'massa', ovo: 'ovo', flor: 'flor', marisco: 'mar', 'fruto do mar': 'mar' };
const NOMES = [...ING.keys()].sort((a, b) => b.length - a.length), DEVOLVE = { arroz: 'arroz verde', carne: 'carne temp', peixe: 'peixe temp' };
export function pede(r) {      // [{ g, op: [nomes] | null, n: 'como se chama o espaço' }]
  let s = typeof r === 'string' ? RIN[r] : RIN[r.n]; if (!s && r.ing && r.ing.length) return r.ing.map(n => { const w = PALAVRA[semA(n).trim().replace(/s$/, '')]; if (w) return { g: w, op: null, n: GRUPOS[w] }; const I = ing(n); return { g: I ? I.g : 'temp', op: I ? [I.n] : null, n: I ? I.n : n }; });
  if (!s) { const t = semA((r.i || '') + ' ' + (r.n || '')), L = []; for (const [k, I] of ING) if (!I.raro && t.includes(semA(k)) && L.length < 4 && !L.some(q => q.n === k || semA(q.n).includes(semA(k)))) L.push({ g: I.g, op: [k], n: k }); if (L.length) return L; s = /peixe/.test(t) ? DEVOLVE.peixe : /carne|frango|porco/.test(t) ? DEVOLVE.carne : DEVOLVE.arroz; }
  const L = []; let q = s; while (q) { if (q[0] === '=') { const op = []; do { q = q.slice(1); const n = NOMES.find(n => q.startsWith(n) && (q.length === n.length || ' /'.includes(q[n.length]))); if (!n) throw new Error('ingrediente desconhecido em: ' + q); op.push(n); q = q.slice(n.length); } while (q[0] === '/'); L.push({ g: ING.get(op[0]).g, op, n: op.length > 3 ? 'Peixe de rio' : op.slice(0, 2).join(' ou ') }); } else { const w = q.split(' ')[0]; L.push({ g: w, op: null, n: GRUPOS[w] }); q = q.slice(w.length); } q = q.trimStart(); } return L;
}
export const temPedido = n => !!RIN[n]; export const nomesPedido = () => Object.keys(RIN);

// este ingrediente serve neste espaço? 2 = é o que pede, 1 = só improvisando, 0 = não serve
export function serve(e, I, ql) { if (!I) return 0; if (e.g === 'lend') return 0; if (e.op) { if (e.op.includes(I.n)) return 2; return I.g === e.g || PARENTES.some(p => p.includes(I.g) && p.includes(e.g)) ? 1 : 0; } if (I.g === e.g) return 2; return PARENTES.some(p => p.includes(I.g) && p.includes(e.g)) ? 1 : 0; }
const PARENTES = [['carne', 'peixe', 'mar', 'soja'], ['raiz', 'verde', 'cog'], ['arroz', 'massa'], ['erva', 'cha', 'flor'], ['doce', 'fruta'], ['temp', 'erva']];

// monta o plano: de onde sai cada ingrediente. bolsas = [{ c, itens }], na ordem de preferência
export function plano(r, por, bolsas, rel, o = {}) {
  const E = pede(r), uso = new Map(), P = { por, esp: [], gasta: {}, sup: 0, falta: 0, imp: 0, pts: [], raro: null, tags: {} }, resto = (it, c) => (it.q || 0) - (uso.get(c + '|' + it.i) || 0);
  const todos = []; for (const b of bolsas) b.itens.forEach((it, i) => { const q = it.q == null ? 1 : it.q; if (q < 1 || it.pt) return; const S = estado(it, rel); if (S.k === 'estragado' || S.k === 'processo') return; const gen = GENERICO.test(it.n), I = gen ? null : ing(it.n); if (!I && !gen && S.ql !== 4) return; if (I && I.raro && S.ql !== 4) return;      // um raro só entra pelo campo “Ingrediente raro”, nunca no lugar de um comum
    todos.push({ c: b.c, i, n: it.n, q, I, S, gen, lend: S.ql === 4 }); });
  const tira = (it, q) => { const k = it.c + '|' + it.i; uso.set(k, (uso.get(k) || 0) + q); (P.gasta[it.c] = P.gasta[it.c] || []).push([it.i, it.n, q]); };
  E.forEach((e, j) => {
    const quer = (o.esc || {})[j], X = { g: e.g, op: e.op, n: e.n, usa: [], falta: por, imp: 0, ops: [] };
    X.ops = todos.filter(t => !t.gen && (e.g === 'lend' ? t.lend : !t.lend && (serve(e, t.I) === 2 || (o.improvisa && serve(e, t.I) === 1)))).map(t => ({ t, s: e.g === 'lend' ? 2 : serve(e, t.I) })).sort((a, b) => b.s - a.s || b.t.S.ql - a.t.S.ql || (a.t.S.falta || 1e9) - (b.t.S.falta || 1e9));
    let L = X.ops.filter(q => resto(q.t, q.t.c) > 0); if (quer === '-') L = []; else if (quer) L = L.filter(q => q.t.c + '|' + q.t.i === quer).concat(L.filter(q => q.t.c + '|' + q.t.i !== quer)); else L = L.filter(q => q.t.S.ql !== 3 && q.s === 2);       // raro e improviso só se escolher
    const max = e.g === 'lend' ? 1 : por; X.falta = max; for (const q of L) { if (X.falta < 1) break; if (quer && q.t.c + '|' + q.t.i !== quer && (q.t.S.ql === 3 || q.s === 1)) continue; const n = Math.min(X.falta, resto(q.t, q.t.c)); if (n < 1) continue; tira(q.t, n); X.usa.push({ c: q.t.c, i: q.t.i, n: q.t.n, q: n, ql: q.t.S.ql, k: q.t.S.k, falta: q.t.S.falta, I: q.t.I }); X.falta -= n; if (q.s === 1) X.imp = 1; }
    if (X.imp) P.imp++; P.esp.push(X);
  });
  // porções prontas de mercado cobrem o que faltou; uma porção cobre todos os espaços de uma pessoa
  let buraco = Math.max(0, ...P.esp.filter(x => x.g !== 'lend').map(x => x.falta)); const gens = todos.filter(t => t.gen).sort((a, b) => qlGenerico(b.n) - qlGenerico(a.n)); let gq = 9; if (buraco) for (const t of gens) { if (!buraco) break; const n = Math.min(buraco, t.q); tira(t, n); P.sup += n; buraco -= n; gq = Math.min(gq, qlGenerico(t.n)); }
  if (P.sup) for (const x of P.esp) if (x.g !== 'lend' && x.falta) { const k = Math.min(x.falta, P.sup); x.sup = k; x.falta -= k; }
  P.falta = Math.max(0, ...P.esp.map(x => x.falta)); P.lend = P.esp.some(x => x.g === 'lend' && x.falta > 0) ? 1 : 0;
  // bônus: cada espaço todo fresco vale +1 em um teste, todo excelente vale +1 em dois; suprimento conta como um espaço
  for (const x of P.esp) { if (!x.usa.length) continue; for (const u of x.usa) if (u.I) for (const t of u.I.t) P.tags[t] = (P.tags[t] || 0) + 1; if (/em conserva/.test(x.usa[0].n)) P.tags.Fermentado = (P.tags.Fermentado || 0) + 1; const m = x.falta || x.sup ? 0 : Math.min(...x.usa.map(u => u.ql === 3 ? 2 : u.ql === 4 ? 0 : u.ql)); const raro = x.usa.find(u => u.ql === 3 || (u.I && u.I.raro)); if (raro) P.raro = raro.I.n; if (m) P.pts.push({ n: m, por: x.usa[0].n }); }
  if (P.sup >= por && gq < 9 && gq > 0) P.pts.push({ n: gq, por: gq === 2 ? 'suprimentos excelentes' : 'suprimentos frescos' });
  return P;
}
// espalha os pontos nos testes mais difíceis, no máximo +2 por teste; os dois pontos de um excelente vão para testes diferentes
export function espalha(pts, folga) { const K = Object.keys(folga), D = {}, L = {}; for (const k of K) { D[k] = 0; L[k] = []; } for (const p of pts) { const ja = new Set(); for (let i = 0; i < p.n; i++) { const c = K.filter(k => D[k] < 2 && !ja.has(k)).sort((a, b) => (folga[a] + D[a]) - (folga[b] + D[b]))[0]; if (!c) break; ja.add(c); D[c]++; L[c].push(p.por); } } return { D, L }; }

// ---------- pratos prontos que vão para a bolsa ----------
const DURA_PRATO = { 'Ração Shinobi': 30, 'Ração Energética': 30, 'Carne Seca do Deserto': 30, 'Biscoito de Ninken': 30, 'Carne Defumada Shinobi': 10, 'Peixe de Montanha Defumado': 10, 'Pão de Pedra': 7, 'Pão de Areia': 7, 'Tâmaras Temperadas': 7, 'Doce de Castanha': 7, 'Arroz Prensado de Missão': 3 };
export const vidaPrato = (r, conserva) => { const n = r.n || r, t = semA(n + ' ' + (r.g || '')), d = DURA_PRATO[n] || (/sashimi|sushi|ostra|ovas|cru\b/.test(t) ? 1 : 2); return d * DIA * (conserva ? 3 : 1); };
export const RACOES = ['Ração Shinobi', 'Ração Energética'];

// tempo de preparo e preço de referência (tabela Rendimento, preço e tempo)
export const tempoPreparo = (d, por, rapido, livre = 4) => { const b = d <= 10 ? 10 : d <= 14 ? 30 : d <= 18 ? 50 : d <= 24 ? 105 : 180; return Math.round(b * Math.ceil(Math.max(1, por) / Math.max(4, livre)) * (rapido ? .5 : 1)); };

// ---------- pratos inventados: a tag que mais aparece decide o efeito (como o Ensopado Improvisado), na força da dificuldade ----------
const EF = {
  Proteico: ['Corpo', '+1 Vitalidade recuperada no próximo descanso.', '+2 Vitalidade temporária.', '+3 Vitalidade temporária.', '+4 Vitalidade temporária.'],
  Energético: ['Energia', '+1 Chakra temporário.', '+2 Chakra temporário.', '+3 Chakra temporário.', '+4 Chakra temporário.'],
  Leve: ['Exploração', '+1 contra fadiga de viagem por 4 horas.', '+1 Atletismo durante uma viagem ou patrulha de até 4 horas.', '+1 Atletismo por 4 horas.', '+1 Atletismo por 8 horas.'],
  Calmante: ['Mente', '+1 no próximo teste contra medo.', '+1 contra medo e estresse por 4 horas.', '+1 no próximo teste de Concentração.', '+1 contra medo, estresse e fadiga mental por 8 horas.'],
  Picante: ['Exploração', '+1 contra frio por 4 horas.', '+1 em Vigor contra frio e fadiga por 4 horas.', '+2 em resistências contra frio ambiental por 4 horas.', '+2 em resistências contra frio ambiental por 8 horas.'],
  Refrescante: ['Exploração', '+1 contra calor por 4 horas.', '+1 contra calor e exaustão por 4 horas.', '+2 contra calor ambiental por 4 horas.', '+2 contra calor ambiental por 8 horas.'],
  Medicinal: ['Defensiva', '+1 na próxima resistência contra doença.', '+1 Vigor contra doenças por 4 horas.', '+1 na próxima resistência contra veneno ou doença.', '+1 Vigor contra doenças e venenos por 8 horas.'],
  Aromático: ['Social', '+1 no próximo teste social amigável.', '+1 em um teste de Carisma ligado a hospitalidade.', '+1 Carisma durante uma cena social.', '+2 Cultura ou Carisma em um banquete formal; escolha ao servir.'],
  Marinho: ['Sensorial', '+1 no próximo teste de Procurar em ambiente costeiro.', '+1 Prontidão por uma cena.', '+1 Procurar por 4 horas.', '+1 Prontidão e Procurar por uma cena.'],
  Fermentado: ['Defensiva', '+1 em uma resistência contra desgaste físico; um uso.', '+1 em uma resistência de Vigor; um uso.', '+1 em Vigor por uma cena.', '+1 na primeira resistência de cada tipo por uma cena.'],
  Doce: ['Social', '+1 no próximo teste social amigável.', '+1 em teste de hospitalidade ou apaziguamento.', '+1 Carisma durante uma cena social.', '+1 Carisma e Cultura durante uma cena social.'],
  Regional: ['Social', '+1 no próximo teste de Cultura sobre a região.', '+1 Cultura ou Carisma em interações com moradores da região.', '+1 no próximo teste de Cultura em hospitalidade.', '+1 Cultura durante uma cena social.'],
};
export function efeitoTags(nomes, d) { const n = {}; for (const x of nomes) { const I = ing(x); if (I) I.t.forEach((t, i) => { n[t] = (n[t] || 0) + (i ? .6 : 1); }); if (/em conserva/.test(x)) n.Fermentado = (n.Fermentado || 0) + 1; } const t = Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'Leve', q = EF[t], k = d <= 11 ? 1 : d <= 15 ? 2 : d <= 19 ? 3 : 4; return { tag: t, c: q[0], e: q[k] }; }

// ---------- mercado do dia ----------
const sorte = s => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const MERC = { vila: ['F', 15], kisaragi: ['F', 10], hachou: ['F', 9], aldeia_areia: ['V', 13], oasis: ['V', 11], aldeia_nevoa: ['A', 14], vila_pescadores: ['A', 11], porto_travessia: ['A', 15, 1] };
const SEMPRE = ['Arroz', 'Sal grosso', 'Cebolinha'];
// o que o mercado deste lugar tem hoje: cada dia muda; porto traz importados e, às vezes, um raro
export function estoque(lugar, dia) {
  const M = MERC[lugar] || ['F', 9], r = sorte('mercado' + lugar + dia), L = [], P = [...ING.values()].filter(i => !i.raro && (i.o.includes(M[0]) || (M[2] && i.o.includes('I'))) && !SEMPRE.includes(i.n)); const pes = P.map(i => [i, r() * (['peixe', 'mar'].includes(i.g) && M[0] === 'A' ? 1.5 : 1)]).sort((a, b) => b[1] - a[1]);
  const G = {}, poeI = (n, ql) => { const I = ING.get(n); L.push({ n, ql, p: Math.max(1, Math.round(I.p * [1, 1.5, 3, 1][ql])) }); G[I.g] = (G[I.g] || 0) + 1; }; for (const n of SEMPRE) poeI(n, 0);
  for (const [i] of pes) { if (L.length >= M[1]) break; if ((G[i.g] || 0) >= 3) continue; const x = r(); poeI(i.n, i.dias && x < .3 ? 1 : x > .93 ? 2 : 0); }
  for (const g of ['massa', 'carne', 'temp', 'raiz']) if (!G[g]) { const i = P.filter(q => q.g === g)[Math.floor(r() * P.filter(q => q.g === g).length)]; if (i) poeI(i.n, 0); }
  if (M[2] && r() < .22 || lugar === 'aldeia_nevoa' && r() < .12) { const x = RAROS.filter(n => ING.get(n).o.includes(M[0]))[0]; if (x) L.push({ n: x, ql: 3, p: 60 }); }
  return L;
}

// ---------- buscar na região com um teste ----------
export const BUSCAS = {
  procurar: { n: 'Procurar', d: 'frutas, raízes, ervas e cogumelos', g: ['fruta', 'raiz', 'cog', 'verde', 'flor'], per: 'procurar' },
  rastrear: { n: 'Rastrear', d: 'caça e peixe', g: ['carne', 'peixe'], per: 'rastrear', caca: 1 },
  medicina: { n: 'Medicina', d: 'ervas que curam, sem as tóxicas', g: ['erva'], per: 'medicina' },
  atletismo: { n: 'Atletismo', d: 'lugares difíceis: ninhos, colmeias, pedras do mar', g: ['ovo', 'doce', 'mar', 'agua'], per: 'atletismo' },
  cultura: { n: 'Cultura', d: 'saber o que nasce aqui e quando se colhe', g: ['cha', 'temp', 'flor', 'soja'], per: 'cultura' },
};
const SEMBUSCA = /^(Carne de porco|Carne bovina|Costela|Tofu|Leite|Açúcar|Missô|Shoyu|Vinagre|Curry|Matcha|Café|Frango)/;
export function achado(busca, pais, rnd = Math.random) { const B = BUSCAS[busca], L0 = Object.entries(PAISES).find(q => q[1] === pais), l = L0 ? L0[0] : 'F', P = [...ING.values()].filter(i => !i.raro && B.g.includes(i.g) && i.o.includes(l) && !SEMBUSCA.test(i.n) && i.p < 13); const Q = P.length ? P : [...ING.values()].filter(i => !i.raro && B.g.includes(i.g) && !SEMBUSCA.test(i.n) && i.p < 13); return Q[Math.floor(rnd() * Q.length)].n; }
export const raroDaqui = (pais, rnd = Math.random) => { const L0 = Object.entries(PAISES).find(q => q[1] === pais), l = L0 ? L0[0] : 'F', L = RAROS.filter(n => ING.get(n).o === l); return L[Math.floor(rnd() * L.length)]; };

// ---------- ingrediente surpresa ----------
export function surpresa(n, pais, rnd = Math.random) { const L0 = Object.entries(PAISES).find(q => q[1] === pais), l = L0 ? L0[0] : null, ok = [...ING.values()].filter(i => !i.raro && i.g !== 'agua' && i.p <= 24), G = [['carne', 'peixe', 'mar', 'ovo', 'soja'], ['arroz', 'massa', 'raiz'], ['temp', 'erva', 'flor'], ['raiz', 'verde', 'cog', 'fruta'], ['fruta', 'doce', 'cha', 'flor'], ['mar', 'cog', 'temp', 'verde']], S = []; for (let k = 0; k < n; k++) { let P = ok.filter(i => G[k % 6].includes(i.g) && !S.includes(i.n)); const Q = P.filter(i => l && i.o.includes(l)); if (Q.length > 2 && rnd() < .7) P = Q; S.push(P[Math.floor(rnd() * P.length)].n); } return S; }
