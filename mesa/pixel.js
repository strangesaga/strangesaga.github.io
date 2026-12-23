// Bonecos em pixel-art minimalista da Mesa, montados por camadas.
// Regras do estilo: sem rosto, sem contorno, luz na esquerda e sombra na direita, paleta de 12 bits, pés na linha 27 e sombra na 28.
// Cada peça é uma lista de linhas [y, x, 'letras'] no corpo de homem (quadro de 32x32, pés em x=16). Letra minúscula = cor do material; MAIÚSCULA = a sombra dela; '.' = nada.
// Criança, mulher e gordo(a) saem do mesmo desenho: tiram linhas e abrem colunas (CORPOS). Frente e costas são desenhos separados; virar para o outro lado é espelhar.

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), q12 = v => Math.max(0, Math.min(15, Math.round(v / 17))) * 17;
const luz = c => hex(c).map(q12), som = c => { const [r, g, b] = hex(c); return [q12(r * .8), q12(g * .79), q12(b * .76)].map((v, i) => Math.min(v, Math.max(0, q12([r, g, b][i]) - 17))); };
export const misto = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

export const CORPOS = {
  crianca: { nome: 'Criança', esc: .6, tira: [9, 13, 16, 19, 22, 23, 25] },
  adulto: { nome: 'Homem', tira: [] },
  adulta: { nome: 'Mulher', tira: [21], estreito: true },
  gordo: { nome: 'Gordo(a)', tira: [22], largo: true },
};
export const OX = 16, OY = 20, LARG = 64, ALT = 52;      // folga em volta do quadro de 32x32, para cabelos altos, para o pulo e para as lâminas

const bloco = (y, x, ...ls) => ls.map((l, i) => [y + i, x, l]);
const vezes = (y0, y1, x, l) => Array.from({ length: y1 - y0 + 1 }, (_, i) => [y0 + i, x, l]);
const pernas = (y0, y1, a = 'tt', b = 'TT') => vezes(y0, y1, 13, a + '.' + b);

// ---------- corpo ----------
const CORPO = { f: { P: [...vezes(18, 27, 13, 'ss.SS'), ...bloco(18, 13, 'wwwWW', 'ww.WW')], T: [...bloco(9, 14, 'sS', 'sS'), ...bloco(11, 11, '.ssssSS..', 'ssssSSSS.', 'ssssSSSS.', 'ssssSSSS.'), ...vezes(15, 17, 11, 's.sssSS.S'), ...bloco(11, 13, 'w..W', 'wwwWW', 'wwwWW', 'wwwWW', 'wwwWW', 'wwwWW', 'wwwWW')], C: bloco(3, 12, '.sssS.', 'ssssSS', 'ssssSS', 'ssssSS', 'ssssSS', '.sssS.') } };
CORPO.c = CORPO.f;

// ---------- roupas ----------
// zona: P pernas (andam), T tronco e braços (colunas 11 e 19 balançam), B solto (não balança), C cabeça
const camisa = (l, hem = 18) => [...bloco(11, 11, '.tt..TT..', l[0], l[1], l[2]), ...l.slice(3).map((s, i) => [15 + i, 13, s]), [hem, 13, 'tttTT']];
const cheio = (...l) => l.map((s, i) => [11 + i, 11, s]);
export const PECAS = {
  // por baixo
  camiseta: { nome: 'Camiseta', g: 'cima', z: 30, cores: { t: ['Tecido', '#2a2b30'] }, f: { T: camisa(['ttttTTTT', 'ttttTTTT', '.tttTTT', 'tttTT', 'tttTT', 'tttTT']) }, c: { T: [[11, 12, 'tttTTT'], ...camisa(['ttttTTTT', 'ttttTTTT', '.tttTTT', 'tttTT', 'tttTT', 'tttTT'])] } },
  listrada: { nome: 'Listrada', g: 'cima', z: 30, cores: { t: ['Tecido', '#222222'], l: ['Listras', '#eeeeee'] }, f: { T: [...cheio('.tttTTT', 'ttttTTTT', 'lllllLLL', '.tttTTT')], T2: 0 }, c: 0 },
  golaalta: { nome: 'Gola alta', g: 'cima', z: 30, cores: { t: ['Corpo', '#222222'], l: ['Ombros', '#eeeeee'] }, f: { T: [[9, 13, 'llLL'], [10, 13, 'lltL'], ...cheio('.llltTT', 'lllltTTL', 'lllttTLL', '.ltttTT'), ...vezes(15, 18, 13, 'tttTT')] }, c: { T: [[9, 13, 'llLL'], [10, 13, 'llLL'], ...cheio('.lllLLL', 'llllLLLL', 'ltttTTTL', '.tttTTT'), ...vezes(15, 18, 13, 'tttTT')] } },
  blusa: { nome: 'Manga longa', g: 'cima', z: 30, cores: { t: ['Tecido', '#663388'], f: ['Barra', '#eeddbb'] }, f: { T: [[10, 14, 'fF'], ...cheio('.tt..TT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.tttTT.T', 't.tttTT.T', '..fffFF')] }, c: { T: [[10, 14, 'fF'], ...cheio('.tttTTT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.tttTT.T', 't.tttTT.T', '..fffFF')] } },
  rede: { nome: 'Camisa de rede', g: 'cima', z: 30, cores: { t: ['Rede', '#998888'], g: ['Gola', '#66bb88'] }, f: { T: [[10, 13, 'g..G'], ...cheio('.ttTtTT', '.tTtTtT', '.TtTtTt', '.tTtTtT'), ...bloco(15, 13, 'tTtTt', 'TtTtT', 'tTtTt')] }, c: { T: [[10, 13, 'ggGG'], ...cheio('.ttTtTT', '.tTtTtT', '.TtTtTt', '.tTtTtT'), ...bloco(15, 13, 'tTtTt', 'TtTtT', 'tTtTt')] } },
  macacao: { nome: 'Macacão', g: 'cima', z: 30, cores: { t: ['Tecido', '#223355'], e: ['Punhos', '#111122'] }, f: { P: pernas(18, 25), T: [[9, 13, 'ttTT'], [10, 13, 'ttTT'], ...cheio('.tttTTT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.tttTT.T', 'e.tttTT.E'), [17, 13, 'eeeEE'], [18, 13, 'tttTT']] }, c: 0 },
  yukata: { nome: 'Yukata', g: 'cima', z: 30, cores: { t: ['Tecido', '#aa5533'], g: ['Gola', '#eeeedd'], f: ['Obi', '#eebb55'] }, f: { T: [...cheio('.tt.gTT', 'tttggTTT', 'ttttgTTT', 'ttttTTTT', 't.tttTT.T', 't.fffFF.T', '..fffFF'), ...vezes(18, 24, 12, 'ttttTTT')] }, c: { T: [[10, 14, 'gG'], ...cheio('.tttTTT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.tttTT.T', 't.fffFF.T', '..fffFF'), ...vezes(18, 24, 12, 'ttttTTT')] } },
  quimono: { nome: 'Quimono curto', g: 'cima', z: 30, cores: { t: ['Tecido', '#333333'], g: ['Gola', '#775533'], f: ['Faixa', '#444444'] }, f: { T: [...cheio('.tg.GTT', 'ttgsGTTT', 'tttggTTT', 'ttttTTTT', 't.tttTT.T', 't.tttTT.T', '..fffFF'), [18, 12, 'ttttTTT'], [19, 12, 'ttttTTT']] }, c: { T: [[10, 14, 'gG'], ...cheio('.tttTTT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.tttTT.T', 't.tttTT.T', '..fffFF'), [18, 12, 'ttttTTT'], [19, 12, 'ttttTTT']] } },
  // por cima
  jaqueta: { nome: 'Jaqueta aberta', g: 'fora', z: 50, cores: { t: ['Tecido', '#ccaa55'] }, f: { T: cheio('.t....T', 'tt....TT', 'tt....TT', 'tt....TT', 't.t...T.T', '..t...T', '..t...T').map(([y, x, s]) => [y, x, s]) }, c: { T: cheio('.tttTTT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.tttTT.T', '..tttTT', '..tttTT') } },
  curta: { nome: 'Jaqueta curta', g: 'fora', z: 50, cores: { t: ['Tecido', '#aa5555'], g: ['Gola', '#eeeeee'], f: ['Barra', '#66bb88'] }, f: { T: [[9, 12, 'g....G'], [10, 12, 'gg..GG'], ...cheio('.t....T', 'tt....TT', 'tt....TT', 'tt....TT', 't.f...F.T', 'f.......F')] }, c: { T: [[9, 12, 'ggggGG'], [10, 12, 'ggggGG'], ...cheio('.tttTTT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.fffFF.T', 'f.......F')] } },
  ziper: { nome: 'Jaqueta de zíper', g: 'fora', z: 50, cores: { t: ['Tecido', '#445533'], o: ['Ombros', '#666677'], m: ['Mangas', '#222222'] }, f: { T: [[9, 13, 'o..O'], [10, 13, 'oo.O'], ...cheio('.oomOOO', 'mooomOOM', 'mtttmTTM', 'mtttmTTM', 'm.ttmTT.M', 'm.ttmTT.M', '..ttmTT')] }, c: { T: [[9, 13, 'ooOO'], [10, 13, 'ooOO'], ...cheio('.oooOOO', 'moooOOOM', 'mtttTTTM', 'mtttTTTM', 'm.tttTT.M', 'm.tttTT.M', '..tttTT')] } },
  haori: { nome: 'Haori', g: 'fora', z: 50, cores: { t: ['Tecido', '#bb4433'], g: ['Gola', '#eeeedd'] }, f: { T: [...cheio('.tg..GT', 'ttg..GTT', 'ttg..GTT', 'ttg..GTT', 't.g...G.T', 't.g...G.T'), ...bloco(14, 10, 't........', 'tt', 'tt'), ...bloco(14, 20, 'T', 'T', 'T'), ...vezes(17, 21, 12, 'tg...GT')] }, c: { T: [[10, 14, 'gG'], ...cheio('.tttTTT', 'ttttTTTT', 'ttttTTTT', 'ttttTTTT', 't.tttTT.T', 't.tttTT.T'), ...vezes(14, 16, 10, 't'), ...vezes(14, 16, 20, 'T'), ...vezes(17, 21, 12, 'ttttTTT')] } },
  colete: { nome: 'Colete tático', g: 'fora', z: 50, cores: { t: ['Tecido', '#556633'], b: ['Bolsos', '#778855'] }, f: { T: [[9, 12, 't....T'], [10, 12, 'tt..TT'], ...cheio('.tt..TT', '.ttttTTT', '.tbbtBBT', '.ttttTTT'), ...vezes(15, 16, 13, 'tttTT'), [17, 13, 'bbbBB']] }, c: { T: [[9, 13, 'ttTT'], [10, 12, 'ttttTT'], ...cheio('.tttTTT', '.ttttTTT', '.ttttTTT', '.ttttTTT'), ...vezes(15, 16, 13, 'tttTT'), [17, 13, 'bbbBB']] } },
  portaplacas: { nome: 'Porta-placas', g: 'fora', z: 50, cores: { t: ['Tecido', '#335544'], b: ['Bolsos', '#557766'] }, f: { T: [...cheio('..t..T', '..tttTT', '..bbbBB', '..tttTT', '..bbtBB', '..tttTT')] }, c: { T: [...cheio('..t..T', '..tttTT', '..tttTT', '..bbbBB', '..tttTT', '..tttTT')] } },
  capuz: { nome: 'Capuz', g: 'fora', z: 60, solto: true, cores: { t: ['Tecido', '#333333'] }, f: { T: [[10, 12, 'tt..TT'], [11, 12, '.t..T.']] }, c: { T: bloco(9, 12, '.ttTT.', 'ttttTT', 'ttttTT', '.ttTT.', '..tT..') } },
  // calças
  cargo: { nome: 'Cargo', g: 'baixo', z: 20, cores: { t: ['Tecido', '#ddccbb'], r: ['Remendo', '#aa7755'] }, f: { P: [[18, 13, 'tttTT'], ...pernas(19, 24), [19, 14, 'r'], [21, 18, 'T']] }, c: { P: [[18, 13, 'tttTT'], ...pernas(19, 24), [21, 12, 't']] } },
  calca: { nome: 'Calça ninja', g: 'baixo', z: 20, cores: { t: ['Tecido', '#333333'] }, f: { P: [[18, 13, 'tttTT'], ...pernas(19, 24)] }, c: 0 },
  pescador: { nome: 'Até o joelho', g: 'baixo', z: 20, cores: { t: ['Tecido', '#222222'] }, f: { P: [[18, 13, 'tttTT'], ...pernas(19, 22)] }, c: 0 },
  baggy: { nome: 'Calça baggy', g: 'baixo', z: 20, cores: { t: ['Tecido', '#444455'], f: ['Barra', '#333344'] }, f: { P: [[18, 13, 'tttTT'], [19, 13, 'tttTT'], ...vezes(20, 23, 12, 'ttt.TTT'), [24, 13, 'ff.FF']] }, c: 0 },
  hakama: { nome: 'Hakama', g: 'baixo', z: 20, cores: { t: ['Tecido', '#333355'] }, f: { T: [[17, 13, 'tttTT'], [18, 13, 'tttTT'], ...vezes(19, 25, 12, 'tTtTtTT')] }, c: 0 },
  cinta: { nome: 'Faixa na cintura', g: 'baixo', z: 45, solto: true, cores: { t: ['Tecido', '#333366'] }, f: { T: [[17, 13, 'tttTT'], [18, 14, 'tT'], [19, 14, 't'], [20, 14, 't'], [19, 16, 'T']] }, c: { T: [[17, 13, 'tttTT']] } },
  // acessórios
  coldre: { nome: 'Porta-kunai', g: 'acess', z: 25, cores: { t: ['Bolsa', '#222222'], f: ['Faixa', '#eeeeee'] }, f: { P: bloco(20, 12, 'tff', 'tff') }, c: { P: bloco(20, 16, 'FFT', 'FFT') } },
  canelas: { nome: 'Faixas nas canelas', g: 'acess', z: 24, cores: { t: ['Faixa', '#ddccbb'] }, f: { P: [...pernas(23, 24)] }, c: 0 },
  bandagem: { nome: 'Faixas nos braços', g: 'acess', z: 55, cores: { t: ['Faixa', '#eeeeee'] }, f: { T: vezes(15, 16, 11, 't.......T') }, c: 0 },
  munhequeira: { nome: 'Munhequeiras', g: 'acess', z: 56, cores: { t: ['Tecido', '#222222'] }, f: { T: [[16, 11, 't.......T']] }, c: 0 },
  bolsa: { nome: 'Bolsa', g: 'acess', z: 58, cores: { t: ['Lona', '#ddcc99'], f: ['Alça', '#bbaa77'] }, f: { B: [[12, 13, 'f'], [13, 14, 'f'], [14, 15, 'f'], [15, 16, 'F'], [16, 17, 'F'], ...bloco(17, 18, '.tT', 'ttT', 'ttT', '.tT')] }, c: { B: [[12, 17, 'F'], [13, 16, 'F'], [14, 15, 'f'], [15, 14, 'f'], [16, 13, 'f'], ...bloco(17, 10, 'tT', 'ttT', 'ttT', 'tT')] } },
  colar: { nome: 'Colar', g: 'acess', z: 48, cores: { t: ['Cordão', '#555555'], m: ['Metal', '#dddddd'] }, f: { T: [[11, 14, 'tT'], [12, 14, 'm']] }, c: { T: [] } },
  // nas costas e na cabeça (zc: de costas, a peça vem para a frente do corpo)
  leque: { nome: 'Leque gigante', g: 'costas', z: -6, zc: 95, cores: { t: ['Varetas', '#222222'], p: ['Papel', '#777788'] }, f: { C: [...vezes(-3, 11, 19, 'tpT'), [-4, 19, 'tT'], [12, 19, 'tT'], [13, 19, 'T']] }, c: { C: [...Array.from({ length: 17 }, (_, i) => [1 + i, 10 + (i >> 1), 'tpT']), [0, 10, 'tT'], [18, 18, 'tT']] } },
  espada: { nome: 'Espada nas costas', g: 'costas', z: -6, zc: 58, cores: { t: ['Bainha', '#222233'], f: ['Cabo', '#884444'] }, f: { C: [[7, 19, 'fF'], [8, 18, 'fF'], [9, 18, 'F']] }, c: { C: [[7, 10, 'fF'], [8, 11, 'fF'], [9, 12, 'fF'], ...Array.from({ length: 8 }, (_, i) => [10 + i, 12 + (i * .85 | 0), 'tT'])] } },
  katana: { nome: 'Katana na cintura', g: 'costas', z: 59, cores: { t: ['Bainha', '#332222'], f: ['Cabo', '#ddccaa'] }, f: { B: [[16, 17, 'fF'], [17, 18, 'tT'], [18, 20, 'tT'], [19, 22, 'tT']] }, c: { B: [[16, 12, 'fF'], [17, 10, 'tT'], [18, 8, 'tT'], [19, 6, 'tT']] } },
  arco: { nome: 'Arco', g: 'costas', z: -6, zc: 58, cores: { t: ['Madeira', '#774422'], f: ['Corda', '#eeeeee'] }, f: { C: [[2, 20, 'f'], [3, 20, 'tT'], ...vezes(4, 11, 20, 'tT'), [12, 20, 'T']] }, c: { C: [[4, 12, 't'], [5, 11, 'tf'], ...vezes(6, 16, 10, 'tTf'), [17, 11, 'tf'], [18, 12, 't']] } },
  lanca: { nome: 'Lança', g: 'costas', z: -6, zc: 96, cores: { t: ['Cabo', '#774433'], f: ['Ponta', '#ccccdd'] }, f: { C: [[-4, 21, 'f'], [-3, 21, 'fF'], [-2, 21, 'fF'], ...vezes(-1, 24, 21, 't')] }, c: { C: [[-4, 10, 'f'], [-3, 9, 'fF'], [-2, 9, 'fF'], ...vezes(-1, 24, 10, 't')] } },
  pergaminho: { nome: 'Pergaminho grande', g: 'costas', z: -6, zc: 58, cores: { t: ['Papel', '#eeddaa'], f: ['Pontas', '#aa3322'] }, f: { C: [[7, 19, 'fF'], ...vezes(8, 13, 19, 'ttT'), [14, 19, 'fF']] }, c: { C: [[11, 11, 'fF'], [12, 11, 'fttttttF'], [13, 11, 'fttttTTF'], [14, 12, 'TTTTTT']] } },
  ombreiras: { nome: 'Ombreiras', g: 'costas', z: 60, cores: { t: ['Placa', '#aa6644'] }, f: { T: [[10, 10, 'ttt....TTT'], [11, 10, 'tt......TT'], [12, 10, 't........T']] }, c: 0 },
  palha: { nome: 'Chapéu de palha', g: 'costas', z: 92, zc: 97, cores: { t: ['Palha', '#ddbb66'] }, f: { C: [[1, 13, 'ttTT'], [2, 10, 'tttttTTTTT'], [3, 8, 'tttttttTTTTTTT']] }, c: { C: [[1, 13, 'ttTT'], [2, 10, 'tttttTTTTT'], [3, 8, 'tttttttTTTTTTT']] } },
  capacete: { nome: 'Capacete', g: 'costas', z: 92, zc: 97, cores: { t: ['Ferro', '#444455'], f: ['Friso', '#ccaa44'] }, f: { C: [[1, 13, 'ttTT'], [2, 12, 'tttTTT'], [3, 11, 'ttffFTTT'], [4, 11, 't......T']] }, c: { C: [[1, 13, 'ttTT'], [2, 12, 'tttTTT'], [3, 11, 'ttttTTTT'], [4, 11, 'ttttTTTT'], [5, 11, 'ttttTTTT']] } },
  // armadura de samurai: t laca, c cordão que amarra as lâminas, f metal
  peitoral: { nome: 'Peitoral de lâminas', g: 'costas', z: 52, cores: { t: ['Laca', '#334466'], c: ['Cordão', '#bb4433'], f: ['Metal', '#ddaa44'] }, f: { T: [[10, 13, 'f..F'], [11, 12, 'ttttTT'], [12, 12, 'cttttC'], [13, 12, 'ccccCC'], [14, 12, 'ttttTT'], [15, 13, 'cccCC'], [16, 13, 'tttTT'], [17, 12, 'fcccCF'], [18, 11, 'tt.ttt.TT'], [19, 11, 'cc.ccc.CC'], [20, 11, 'tt.ttt.TT'], [21, 11, 'cc.....CC']] }, c: { T: [[10, 13, 'ttTT'], [11, 12, 'ttttTT'], [12, 12, 'ccccCC'], [13, 12, 'ttttTT'], [14, 12, 'cccfCC'], [15, 13, 'ttfTT'], [16, 13, 'ccfCC'], [17, 12, 'fcccCF'], [18, 11, 'ttt.t.TTT'], [19, 11, 'ccc.c.CCC'], [20, 11, 'ttt.t.TTT'], [21, 11, 'cc.....CC']] } },
  sode: { nome: 'Ombreiras de placas', g: 'costas', z: 60, cores: { t: ['Laca', '#334466'], c: ['Cordão', '#bb4433'], f: ['Metal', '#ddaa44'] }, f: { B: [[10, 9, 'ff.........FF'], [11, 9, 'tt.........TT'], [12, 9, 'cc.........CC'], [13, 9, 'tt.........TT'], [14, 9, 'cc.........CC'], [15, 9, 'tt.........TT']] }, c: 0 },
  grevas: { nome: 'Grevas', g: 'acess', z: 24.5, cores: { t: ['Laca', '#334466'], f: ['Metal', '#ddaa44'] }, f: { P: [[21, 13, 'ff.FF'], ...pernas(22, 24)] }, c: { P: pernas(21, 24) } },
  menpo: { nome: 'Máscara de guerra', g: 'pano', z: 62, cores: { t: ['Laca', '#772222'] }, f: { C: [[6, 12, 't....T'], [7, 12, 'ttttTT'], [8, 13, 'ttTT']] }, c: { C: [] } },
  kabuto: { nome: 'Kabuto', g: 'costas', z: 92, zc: 97, cores: { t: ['Laca', '#334466'], c: ['Cordão', '#bb4433'], f: ['Metal', '#ddaa44'] }, f: { C: [[0, 13, 'ttTT'], [1, 12, 'tttTTT'], [2, 11, 'ttttTTTT'], [3, 11, 'tffffFFT'], [4, 10, 'cc......CC'], [5, 10, 'tt......TT'], [6, 9, 'cc........CC'], [7, 9, 'tt........TT']] }, c: { C: [[0, 13, 'ttTT'], [1, 12, 'tttTTT'], [2, 11, 'ttttTTTT'], [3, 11, 'ttttTTTT'], [4, 10, 'ccccccCCCC'], [5, 10, 'ttttttTTTT'], [6, 9, 'cccccccCCCCC'], [7, 9, 'tttttttTTTTT'], [8, 10, 'ccccccCCCC']] } },
  chifres: { nome: 'Crista em chifres', g: 'costas', z: 93, zc: 96, cores: { f: ['Metal', '#ddaa44'] }, f: { C: [[1, 14, 'fF'], [0, 13, 'f..F'], [-1, 12, 'f....F'], [-2, 11, 'ff....FF'], [-3, 11, 'f......F'], [-4, 11, 'f......F']] }, c: { C: [[-1, 12, 'f....F'], [-2, 11, 'ff....FF'], [-3, 11, 'f......F'], [-4, 11, 'f......F']] } },
  lua: { nome: 'Crista em lua', g: 'costas', z: 93, zc: 96, cores: { f: ['Metal', '#ddaa44'] }, f: { C: [[0, 14, 'fF'], [-1, 13, 'ffFF'], [-2, 12, 'ff..FF'], [-3, 12, 'f....F'], [-4, 13, 'f..F']] }, c: { C: [[-1, 13, 'ffFF'], [-2, 12, 'ff..FF'], [-3, 12, 'f....F'], [-4, 13, 'f..F']] } },
  touro: { nome: 'Chifres de touro', g: 'costas', z: 91, zc: 96, cores: { f: ['Osso', '#eeddbb'] }, f: { C: [[2, 9, 'ff........FF'], [1, 8, 'fff........FFF'], [0, 7, 'ff............FF'], [-1, 7, 'f..............F'], [-2, 7, 'f..............F'], [-3, 8, 'f............F']] }, c: { C: [[2, 9, 'ff........FF'], [1, 8, 'fff........FFF'], [0, 7, 'ff............FF'], [-1, 7, 'f..............F'], [-2, 7, 'f..............F'], [-3, 8, 'f............F']] } },
  jingasa: { nome: 'Chapéu de guerra', g: 'costas', z: 92, zc: 97, cores: { t: ['Laca', '#774433'], f: ['Emblema', '#ddaa44'] }, f: { C: [[0, 14, 'tT'], [1, 12, 'tttTTT'], [2, 10, 'ttttfTTTTT'], [3, 8, 'tttttttTTTTTTT'], [4, 8, 'T............T']] }, c: { C: [[0, 14, 'tT'], [1, 12, 'tttTTT'], [2, 10, 'tttttTTTTT'], [3, 8, 'tttttttTTTTTTT'], [4, 9, 'TTTTTTTTTTTT']] } },
  aljava: { nome: 'Aljava', g: 'costas', z: -6, zc: 58, cores: { t: ['Couro', '#664433'], f: ['Penas', '#eeeedd'], g: ['Penas', '#bb4433'] }, f: { C: [[4, 20, 'f.g'], [5, 19, 'fg.f'], [6, 19, 'fgf'], [7, 18, 'gfF'], [8, 18, 'tT'], [9, 18, 'tT']] }, c: { C: [[4, 10, 'f.g'], [5, 10, 'fgf'], [6, 11, 'gfg'], [7, 11, 'fgF'], [8, 12, 'ttT'], [9, 12, 'ttT'], [10, 13, 'ttT'], [11, 13, 'ttT'], [12, 14, 'ttT'], [13, 14, 'ttT'], [14, 15, 'tT']] } },
  bandeira: { nome: 'Bandeira nas costas', g: 'costas', z: -6, zc: 98, cores: { t: ['Pano', '#aa3333'], f: ['Emblema', '#eeeedd'], g: ['Haste', '#664433'] }, f: { C: [...vezes(-10, 11, 19, 'g'), ...bloco(-10, 20, 'gggggg', 'fffffF', 'tttttT', 'ttfftT', 'tfttFT', 'tfttFT', 'ttfFtT', 'tttttT', 'fffffF', 'tttttT', 'tttttT')] }, c: { C: [...vezes(-10, 11, 11, 'g'), ...bloco(-10, 5, 'gggggg', 'fffffF', 'tttttT', 'ttfftT', 'tfttFT', 'tfttFT', 'ttfFtT', 'tttttT', 'fffffF', 'tttttT', 'tttttT')] } },
  // calçados
  ninja: { nome: 'Sandália ninja', g: 'pes', z: 22, cores: { t: ['Tira', '#222222'] }, f: { P: [...pernas(25, 26), [27, 13, 't..T']] }, c: { P: pernas(25, 27) } },
  zori: { nome: 'Zōri', g: 'pes', z: 22, cores: { t: ['Palha', '#ccaa66'] }, f: { P: [[27, 13, 'tt.TT']] }, c: 0 },
  waraji: { nome: 'Waraji', g: 'pes', z: 22, cores: { t: ['Palha', '#ccaa66'] }, f: { P: [[25, 13, 'tt.TT'], [27, 13, 'tt.TT']] }, c: 0 },
  couro: { nome: 'Couro', g: 'pes', z: 22, cores: { t: ['Couro', '#664433'] }, f: { P: [[26, 13, '.t.T'], [27, 13, 'tt.TT']] }, c: { P: [[26, 13, 'tt.TT'], [27, 13, 'tt.TT']] } },
  bota: { nome: 'Bota', g: 'pes', z: 22, cores: { t: ['Couro', '#444455'] }, f: { P: pernas(24, 27) }, c: 0 },
  // bandanas (a placa, letra m, só aparece com placa; n é a gravação)
  testa: { nome: 'Faixa de testa', g: 'pano', z: 80, cores: { t: ['Pano', '#222222'] }, f: { C: [[5, 12, 'tmnMTT']] }, c: { C: [[5, 12, 'ttttTT'], [6, 15, 'TT'], [7, 15, 'T'], [7, 17, 'T']] } },
  lenco: { nome: 'Lenço na cabeça', g: 'pano', z: 80, cores: { t: ['Pano', '#aa3322'] }, f: { C: bloco(2, 12, '.tttT.', 'ttttTT', 'ttttTT', 'tmnMTT') }, c: { C: bloco(2, 12, '.tttT.', 'ttttTT', 'ttttTT', 'ttttTT', '..tTT.', '..t.T.') } },
  rosto: { nome: 'Máscara', g: 'pano', z: 62, cores: { t: ['Pano', '#333344'] }, f: { C: bloco(7, 12, 'ttttTT', '.tttT.', '.ttTT.') }, c: { C: [[7, 12, 't....T']] } },
  pescoco: { nome: 'No pescoço', g: 'pano', z: 57, solto: true, cores: { t: ['Pano', '#333355'] }, f: { C: [[9, 13, 'ttTT'], [10, 12, 'tmnMTT']] }, c: { C: [[9, 13, 'ttTT'], [10, 12, 'ttttTT']] } },
};
PECAS.listrada.f = { T: [...cheio('.tttTTT', 'ttttTTTT', 'lllllLLL', '.tttTTT'), ...vezes(15, 17, 13, 'lllLL'), [18, 13, 'tttTT']] };
export const GRUPOS = { cima: 'Por baixo', fora: 'Por cima', baixo: 'Calças', acess: 'Acessórios', costas: 'Armas e chapéus', pes: 'Calçados', pano: 'Bandanas' };
const UNICA = { cima: 1, fora: 1, baixo: 1, pes: 1 };      // só uma por grupo (as marcadas "solto" acompanham qualquer outra)

// ---------- cabelo ---------- h cor, p pontas, r raspado, e elástico. f = frente, c = costas; atras = desenhado por trás do corpo
const esp = l => l.map(([y, x, s]) => [y, 31 - x - s.length - 1, [...s].reverse().join('')]);      // espelha em volta do meio da cabeça (colunas 12 a 17)
const troca = s => s.replace(/[a-zA-Z]/g, c => c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
const LADO = {      // desenhado do lado esquerdo da tela
  curto: ['Curtos', [[5, 12, 'h'], [6, 12, 'h'], [7, 12, 'h']]],
  pontudo: ['Pontudos', [[4, 11, 'h'], [5, 10, 'hhh'], [6, 11, 'hh'], [7, 10, 'phh'], [8, 11, 'p']]],
  medio: ['Até o queixo', [[5, 12, 'h'], [6, 12, 'h'], [7, 11, 'hh'], [8, 11, 'hh'], [9, 11, 'pp']]],
  longo: ['Até o peito', [[5, 12, 'h'], [6, 11, 'hh'], [7, 11, 'hh'], [8, 11, 'hh'], [9, 11, 'hh'], [10, 11, 'hh'], [11, 12, 'h'], [12, 12, 'h'], [13, 12, 'p'], [14, 12, 'p']]],
  liso: ['Liso e fino', [...vezes(5, 12, 12, 'h'), [13, 12, 'p']]],
  dreads: ['Dreads', [[4, 11, 'h'], [5, 11, 'hH'], [6, 11, 'Hh'], [7, 11, 'hH'], [8, 11, 'pP'], [9, 12, 'p']]],
};
const lado = s => Object.fromEntries(Object.entries(LADO).map(([k, [n, l]]) => { const e = l, d = esp(l).map(([y, x, t]) => [y, x, troca(t)]); return [k, { nome: n, f: s ? d : e, c: s ? e : d }]; }));
export const CABELO = {
  base: {
    raspada: { nome: 'Raspada', f: bloco(3, 12, '.rrrR.', 'rrrrRR', 'r....R'), c: bloco(3, 12, '.rrrR.', 'rrrrRR', 'rrrrRR', 'rrrrRR', '.rrRR.') },
    curta: { nome: 'Curta', f: bloco(3, 12, '.hhhH.', 'hhhhhH', 'h....H', 'h....H'), c: bloco(3, 12, '.hhhH.', 'hhhhhH', 'hhhhhH', 'hhhhhH', 'hhhhHH', '.hhHH.') },
    cheia: { nome: 'Cheia', f: bloco(2, 12, '.hhhH.', 'hhhhhH', 'hhhhhH', 'hh..hH', 'h....H', 'h....H'), c: bloco(2, 12, '.hhhH.', 'hhhhhH', 'hhhhhH', 'hhhhhH', 'hhhhhH', 'hhhhHH', 'hhhHHH') },
    undercut: { nome: 'Lados raspados', f: bloco(2, 12, '.hhhH.', 'hhhhhH', 'hhhhhH', 'r....R', 'r....R'), c: bloco(2, 12, '.hhhH.', 'hhhhhH', 'hhhhHH', 'rrrrRR', 'rrrrRR', '.rrRR.') },
    blackpower: { nome: 'Black power', f: bloco(-1, 10, '...hhhH...', '..hhhhhHH.', '.hhhhhhhHH', 'hhhhhhhhHH', 'hhhhhhhhHH', 'hhhhhhhhHH', 'hhh....hHH', '.hh....HH.', '..h....H..'), c: bloco(-1, 10, '...hhhH...', '..hhhhhHH.', '.hhhhhhhHH', 'hhhhhhhhHH', 'hhhhhhhhHH', 'hhhhhhhHHH', 'hhhhhhhHHH', '.hhhhhHHH.', '..hhhHHH..') },
  },
  franja: {
    reta: { nome: 'Reta', f: bloco(5, 12, 'hhhhhH', 'hhhhhH'), c: [] }, repartida: { nome: 'Repartida', f: bloco(4, 12, 'hhHhhH', 'hh..hH', 'hh..HH', 'h....H'), c: [] },
    lateral: { nome: 'De lado', f: bloco(5, 12, 'hhhhhH', 'hhh..H', 'hh...H'), c: [] }, pontuda: { nome: 'Pontuda', f: bloco(5, 12, 'hhhhhH', 'h.h.hH', 'h....H'), c: [] },
    v: { nome: 'Em V', f: bloco(5, 12, 'hhhhhH', 'h.h.hH', 'h.h..H', 'h....H'), c: [] }, fios: { nome: 'Dois fios', f: vezes(5, 8, 13, 'h..H'), c: [] },
    dreads: { nome: 'Dreads', f: bloco(4, 12, 'hHhHhH', 'hHhHhH', 'h.p.hH', 'p....P'), c: [] },
  },
  ladoe: lado(true), ladod: lado(false),
  tras: {
    curta: { nome: 'Curta', f: [], c: bloco(8, 12, 'hhhHHH', '.hhHH.') },
    espetada: { nome: 'Espetada', atras: [[4, 10, 'h.......H'], [5, 9, 'phh......HHP'], [6, 10, 'hh......HH'], [7, 9, 'phh......HHP'], [8, 11, 'h......H'], [9, 10, 'p........P']], f: [], c: bloco(4, 9, '.h........H.', 'phhhhhhhHHHP', '.hhhhhhhHHH.', 'phhhhhhHHHHP', '..hhhhHHHH..', '.p.hh.HH.P..', '....p..P....') },
    media: { nome: 'Até o ombro', atras: vezes(7, 10, 11, 'hhhhhHHH'), f: [], c: bloco(7, 11, '.hhhhhH.', 'hhhhhhHH', 'hhhhhhHH', 'hhhhhHHH', 'pp.pp.PP') },
    longa: { nome: 'Longa', atras: vezes(7, 13, 11, 'hhhhhHHH'), f: [], c: [[7, 12, 'hhhhhH'], [8, 11, 'hhhhhhHH'], ...vezes(9, 14, 11, 'hhhhhhHH'), [15, 12, 'pppPPP'], [16, 13, 'p.pP']] },
    lisa: { nome: 'Longa e fina', atras: vezes(7, 10, 12, 'hhhhhH'), f: [], c: [...vezes(7, 15, 12, 'hhhhhH'), [16, 12, 'ppppPP'], [17, 13, 'pp.P']] },
    muitolonga: { nome: 'Muito longa', atras: vezes(7, 16, 11, 'hhhhhHHH'), f: [], c: [[7, 12, 'hhhhhH'], [8, 11, 'hhhhhhHH'], ...vezes(9, 17, 11, 'hhhhhhHH'), ...vezes(18, 19, 12, 'hhhhHH'), [20, 12, 'ppppPP'], [21, 13, 'p.pP']] },
    dreads: { nome: 'Dreads', atras: [...vezes(6, 8, 11, 'h......H'), [9, 11, 'p......P']], f: [], c: [...vezes(5, 8, 11, 'hHhHhHhH'), [9, 11, 'hHpHhHpH'], [10, 11, 'pPhPpPhP'], [11, 13, 'p...P']] },
  },
  topo: {
    espetado: { nome: 'Espetado', f: bloco(-1, 10, '....h.....', '.h..hh.H..', '.hhhhhHH.H', '..hhhhHHH.', '..hhhhhH..'), c: bloco(-1, 10, '.....h....', '..h.hh..H.', 'h.hhhhHHH.', '.hhhhhHHH.', '..hhhhhH..') },
    baguncado: { nome: 'Bagunçado', f: bloco(1, 11, '..h.h.H.', 'h.hhhhH.', '.hhhhhHH', 'hhhhhhH.'), c: bloco(1, 11, '..h.h.H.', '.hhhhhHH', 'hhhhhhHH', '.hhhhhHH') },
    paratras: { nome: 'Para trás', f: bloco(1, 12, '..hhH.', '.hhhhH', 'hhHhHH', 'hHhHhH'), c: bloco(1, 12, '..hhH.', '.hhhHH', 'hhHhHH', 'hHhHhH', 'hhHhHH', '.p.p.P') },
    moicano: { nome: 'Moicano', f: bloco(-2, 13, '..H', '.hH', 'hhH', 'hhH', '.hH', '.hH', '.hH'), c: bloco(-2, 13, '..h.', '.hH.', '.hhH', '.hhH', '.hhH', '.hhH', '.hhH', '.hhH', '.hhH', '..hH') },
    dreads: { nome: 'Dreads', f: bloco(1, 12, '.h.h.H', 'hHhHhH', 'hHhHhH', 'hHhHhH'), c: bloco(1, 12, '.h.h.H', 'hHhHhH', 'hHhHhH', 'hHhHhH', 'hHhHhH', 'hHhHhH') },
    antena: { nome: 'Fios soltos', f: [[2, 14, 'h'], [1, 14, 'h'], [0, 15, 'hh'], [1, 17, 'p'], [1, 12, 'p'], [2, 13, 'h']], c: [[2, 15, 'H'], [1, 15, 'H'], [0, 13, 'hh'], [1, 12, 'p'], [1, 17, 'P'], [2, 16, 'H']] },
  },
  preso: {
    rabo: { nome: 'Rabo alto', atras: [[1, 14, 'hhH'], [0, 15, 'hHH'], [1, 17, 'HHH'], ...vezes(2, 7, 18, 'HH'), [8, 18, 'PP'], [9, 19, 'P']], f: [], c: [[0, 13, 'hhhH'], [1, 13, 'hhHH'], [2, 14, 'eE'], ...vezes(3, 10, 13, 'hhHH'), [11, 14, 'pP'], [12, 14, 'p']] },
    raboespetado: { nome: 'Rabo espetado', atras: bloco(-3, 13, '....p..P', 'p..hh.H.', '.hhhhHHP', '..hhHHH.', 'phhhHH..', '..eE....'), f: [], c: bloco(-3, 10, 'p..p....', '.h.hh..P', 'phhhhHH.', '.hhhHHH.', '..hhHHHP', '....eE..') },
    rabobaixo: { nome: 'Rabo baixo', baixo: 1, f: [], c: [[8, 14, 'hH'], [9, 14, 'eE'], ...vezes(10, 15, 14, 'hH'), [16, 14, 'pP'], [17, 14, 'p']] },
    coque: { nome: 'Coque', atras: bloco(-1, 13, '.hH.', 'hhhH', 'hhHH', '.eE.'), f: [], c: bloco(-1, 13, '.hH.', 'hhhH', 'hhHH', '.eE.') },
    coquepontas: { nome: 'Coque com pontas', atras: bloco(-3, 10, '..h....H..', '.h......H.', '.h......H.', '.hh.hH.HH.', '..hhhhHH..', '....eE....', '..........', 'h........H', '.h......H.'), f: [], c: bloco(-3, 10, '..h....H..', '.h......H.', '.h......H.', '.hh.hH.HH.', '..hhhhHH..', '....eE....', '..........', 'h........H', '.h......H.') },
    chiquinhas: { nome: 'Maria-chiquinha', atras: [[3, 10, 'hh......HH'], [4, 9, 'hhe......EHH'], ...vezes(5, 9, 9, 'hh........HH'), [10, 9, 'pp........PP'], [11, 9, 'p..........P']], f: [], c: [[3, 10, 'hh......HH'], [4, 9, 'hhe......EHH'], ...vezes(5, 9, 9, 'hh........HH'), [10, 9, 'pp........PP'], [11, 9, 'p..........P']] },
    coquesduplos: { nome: 'Dois coques', atras: bloco(0, 10, '.hh....HH.', 'hhh....HHH', 'hhe....EHH'), f: [], c: bloco(0, 10, '.hh....HH.', 'hhh....HHH', 'hhe....EHH') },
    tranca: { nome: 'Trança', baixo: 1, f: [], c: [[8, 14, 'hH'], ...vezes(9, 18, 14, 'hH').map(([y, x, s], i) => [y, x, i % 2 ? 'Hh' : 'hH']), [19, 14, 'eE'], [20, 14, 'p']] },
  },
};
export const PARTES = { base: 'Base', franja: 'Franja', ladoe: 'Lado esquerdo', ladod: 'Lado direito', tras: 'Trás', topo: 'Topo', preso: 'Preso' };

// ---------- movimentos ----------
// Cada quadro é uma pose. "Para a frente" é sempre para onde o boneco olha; de costas o motor inverte sozinho.
//  u: o corpo desce (pernas dobram)   i: inclina o tronco para a frente   y: altura do pulo   h: a cabeça vai para a frente
//  L, R: pernas [passo, levanta, joelho]   a, b: braços em radianos (0 = solto, positivo = para a frente)   ab: abre os dois braços para os lados
//  ca, cb: dobra o cotovelo de cada braço (cab: os dois, para dentro)   chL, chR: chuta, a perna gira inteira a partir do quadril
//  d: o tronco se dobra e o ombro desce   lotus: pernas cruzadas no chão   senta: pernas esticadas no chão
//  v: o cabelo fica para trás   vh: o cabelo comprido sobe   po: poeira ao cair   ms: duração do quadro (sem ele, vale a do movimento)
const P = (L, R, mais) => ({ L, R, ...mais }), troca2 = q => ({ ...q, L: q.R, R: q.L, a: q.b, b: q.a }), ciclo = m => [...m, ...m.map(troca2)];      // a segunda metade do passo é a primeira com os lados trocados
export const ANIM = {
  parado: { nome: 'Parado', ms: 700, q: [{}, { u: 1 }] },
  anda: { nome: 'Andar', ms: 95, vel: .95, q: ciclo([
    P([2, 0], [-2, 1], { a: -.45, b: .45 }), P([1, 0], [-2, 2], { u: 1, a: -.3, b: .3 }), P([0, 0], [0, 2, 1], { a: 0, b: 0 }), P([-1, 0], [2, 1, 1], { a: .3, b: -.3 })]) },
  corre: { nome: 'Correr', ms: 62, vel: 2.9, q: ciclo([
    P([4, 1], [-4, 4], { i: 3, h: 1, a: -1.35, b: -1.2, v: 2 }), P([3, 0, 1], [-4, 3], { u: 1, i: 3, h: 1, a: -1.2, b: -1.35, v: 2 }), P([0, 0], [0, 4, 2], { u: 1, i: 3, h: 1, a: -1.2, b: -1.35, v: 1 }), P([-3, 0], [3, 3, 2], { i: 3, h: 1, a: -1.35, b: -1.2, v: 1 })]) },
  pulo: { nome: 'Pular', ms: 70, q: [
    { u: 2, a: -.5, b: -.5, ms: 80 }, { u: 4, i: 2, a: -1.1, b: -1.1, L: [0, 0, 2], R: [0, 0, 2], ms: 130 }, { y: 3, a: 1.2, b: 1.2, L: [-1, 0], R: [-2, 0], ms: 50 },
    { y: 8, i: 1, a: 1.9, b: 1.9, L: [1, 2, 1], R: [-2, 1], v: 1 }, { y: 12, i: 1, ab: .7, L: [2, 4, 2], R: [-1, 3, 1] }, { y: 14, i: 1, ab: 1.1, L: [2, 5, 2], R: [-1, 4, 1], vh: 1, ms: 130 },
    { y: 12, ab: 1.5, L: [1, 4, 1], R: [-1, 3, 1], vh: 2 }, { y: 7, ab: 1.8, L: [1, 1], R: [-1, 1], vh: 2, ms: 60 }, { y: 2, ab: 1.6, L: [1, 0], R: [-1, 0], vh: 2, ms: 45 },
    { u: 4, i: 2, ab: .9, L: [1, 0, 2], R: [-1, 0, 1], po: 5, ms: 110 }, { u: 3, i: 1, ab: .4, L: [1, 0, 1], R: [-1, 0, 1], po: 7, ms: 90 }, { u: 1, ms: 110 }, { ms: 420 }] },
  furtivo: { nome: 'Furtividade', ms: 150, vel: .5, q: ciclo([
    P([3, 0, 1], [-2, 1], { u: 3, i: 3, h: 1, a: -.8, b: 1.1 }), P([2, 0, 1], [-2, 2, 1], { u: 4, i: 3, h: 1, a: -.7, b: 1.0 }), P([0, 0, 2], [1, 3, 2], { u: 4, i: 3, h: 1, a: 0, b: .3 }), P([-1, 0, 1], [3, 2, 2], { u: 3, i: 3, h: 1, a: .7, b: -.4 })]) },
  espreita: { nome: 'Espreitar', ms: 520, q: [P([2, 0, 1], [-2, 0, 1], { u: 4, i: 3, h: 1, a: -.8, b: 1.1 }), P([2, 0, 1], [-2, 0, 1], { u: 4, i: 3, h: 2, a: -.8, b: 1.1 }), P([2, 0, 1], [-2, 0, 1], { u: 4, i: 3, h: 1, a: -.8, b: 1.1 }), P([2, 0, 1], [-2, 0, 1], { u: 4, i: 3, h: 0, a: -.8, b: 1.1 })] },
  golpe: { nome: 'Golpe', ms: 130, q: [{ i: -1, a: .4, b: -.9 }, P([2, 0], [-1, 0], { i: 2, a: -.6, b: 1.55 }), P([2, 0], [-1, 0], { i: 1, a: -.5, b: 1.4 }), { ms: 260 }] },
  selo: { nome: 'Selos de mão', ms: 130, q: [{ selo: 1 }, { selo: 2 }, { selo: 1 }, { selo: 3 }] },
  ajoelha: { nome: 'Ajoelhar', ms: 900, q: [P([1, 0, 1], [-2, 0], { u: 4 })] },
  // atos de jutsu: quadro 0 prepara, 1 solta e os seguintes sustentam
  empurra: { nome: 'Empurrar', ms: 110, q: [P([1, 0], [-2, 0, 1], { u: 2, i: -2, a: -1, b: -.9, ms: 260 }), P([4, 0, 1], [-3, 0], { u: 1, i: 4, h: 1, a: 1.45, b: 1.6, v: 1, ms: 160 }), P([4, 0, 1], [-3, 0], { u: 1, i: 3, h: 1, a: 1.35, b: 1.5, v: 1, ms: 160 }), P([4, 0, 1], [-3, 0], { u: 1, i: 4, h: 1, a: 1.45, b: 1.6, v: 1, ms: 420 })] },
  ergue: { nome: 'Erguer os braços', ms: 160, q: [P([1, 0, 1], [-1, 0, 1], { u: 4, i: 2, h: 1, d: 1, a: .5, b: .5, ms: 240 }), P([1, 0], [-1, 0], { ab: 1.5, i: -1, ms: 90 }), P([1, 0], [-1, 0], { ab: 2.25, i: -1, h: -1, vh: 1, ms: 420 }), P([1, 0], [-1, 0], { u: 1, ab: 2.1, i: -1, h: -1, ms: 420 })] },
  chao: { nome: 'Mão no chão', ms: 200, q: [P([2, 2, 1], [-1, 0], { i: -2, h: -1, a: -.6, b: 2.8, ms: 240 }), P([4, 0, 3], [-4, 0, 1], { u: 6, d: 4, i: 5, h: 2, a: -1.2, b: .35, vh: 1, ms: 120 }), P([4, 0, 3], [-4, 0, 1], { u: 6, d: 4, i: 4, h: 1, a: -.9, b: .35, ms: 620 })] },
  sopra: { nome: 'Soprar', ms: 150, q: [P([1, 0], [-1, 0], { i: -3, h: -1, a: -.5, b: 2, ms: 380 }), P([4, 0, 1], [-2, 0], { u: 1, i: 4, h: 2, a: -.9, b: 2.25, v: 2, ms: 150 }), P([4, 0, 1], [-2, 0], { u: 1, i: 4, h: 3, a: -.8, b: 2.2, v: 1, ms: 150 }), P([4, 0, 1], [-2, 0], { u: 1, i: 4, h: 2, a: -.9, b: 2.25, v: 2, ms: 420 })] },
  corta: { nome: 'Cortar', ms: 90, q: [P([1, 0], [-3, 0, 1], { u: 1, i: -2, a: .9, b: -2.3, ms: 260 }), P([3, 0], [-2, 0], { i: 2, a: -.3, b: 2.3, ms: 60 }), P([4, 0, 1], [-4, 0], { u: 3, i: 5, h: 1, a: -1.3, b: 1.35, v: 2, ms: 90 }), P([4, 0, 1], [-4, 0], { u: 3, i: 4, h: 1, a: -1.1, b: .5, v: 1, ms: 420 })] },
  arremessa: { nome: 'Arremessar', ms: 90, q: [P([3, 4, 2], [-1, 0, 1], { u: 1, i: -3, h: -1, a: 1.3, b: -2.2, ms: 260 }), P([4, 0], [-3, 0], { i: 3, h: 1, a: -.6, b: 1.9, v: 1, ms: 80 }), P([4, 0, 1], [-4, 2, 1], { u: 2, i: 5, h: 1, a: -1.2, b: .8, v: 2, ms: 420 })] },
  medita: { nome: 'Meditar', ms: 900, q: [{ lotus: 1, ab: .45 }, { lotus: 1, ab: .62, h: 0, vh: 1 }] },
  cai: { nome: 'Cair e levantar', ms: 260, q: [P([5, 5, 1], [3, 4, 1], { i: -5, h: -1, a: 1.7, b: 1.4, v: -2, vh: 1, ms: 240 }), { senta: 1, i: -3, h: -1, a: -.9, b: -.8, po: 6, ms: 420 }, { senta: 1, i: -1, a: -.5, b: -.4, ms: 260 }, P([3, 0, 2], [-3, 0, 1], { u: 5, d: 2, i: 3, h: 1, a: .1, b: .5, ms: 300 }), { ms: 300 }] },
  // golpes de corpo a corpo: quadro 0 arma, 1 acerta e os seguintes seguram
  gancho: { nome: 'Gancho', luta: 1, ms: 120, q: [P([3, 0, 1], [-3, 0, 1], { u: 5, d: 1, i: 3, h: 1, a: 1.1, ca: 1.2, b: -.7, cb: 1.5, ms: 320 }), P([2, 0], [-3, 1], { u: 1, i: 2, b: 1.7, cb: .9, a: -.6, ms: 60 }), P([1, 1], [-2, 3, 1], { y: 4, i: -2, h: -1, b: 2.75, cb: .2, a: -.8, vh: 1, ms: 260 }), P([2, 0, 1], [-2, 0, 1], { u: 2, b: .9, cb: .8, a: -.3, ms: 320 })] },
  cotovelo: { nome: 'Cotovelada', luta: 1, ms: 120, q: [P([1, 0], [-3, 0, 1], { u: 2, i: -2, a: 1.2, ca: .6, b: -.3, cb: 2.2, ms: 300 }), P([4, 0, 1], [-4, 0], { u: 3, i: 7, h: 0, b: 1.5, cb: 1.75, a: -1.2, ca: 1.5, v: 2, ms: 90 }), P([4, 0, 1], [-4, 0], { u: 3, i: 6, h: 0, b: 1.45, cb: 1.8, a: -1.1, ca: 1.5, v: 1, ms: 480 })] },
  direto: { nome: 'Direto', luta: 1, ms: 120, q: [P([1, 0], [-4, 0, 1], { u: 3, i: -3, a: 1.35, ca: .5, b: -1, cb: 2.3, ms: 340 }), P([4, 0, 2], [-5, 0], { u: 3, i: 6, h: 1, b: 1.58, a: -.7, ca: 2.1, v: 2, ms: 90 }), P([4, 0, 2], [-5, 0], { u: 3, i: 5, h: 1, b: 1.52, a: -.6, ca: 2.1, v: 1, ms: 480 })] },
  laco: { nome: 'Laço', luta: 1, ms: 62, vel: 2.9, q: [...ciclo([P([4, 1], [-4, 4], { i: 3, h: 1, v: 2 }), P([3, 0, 1], [-4, 3], { u: 1, i: 3, h: 1, v: 2 }), P([0, 0], [0, 4, 2], { u: 1, i: 3, h: 1, v: 1 }), P([-3, 0], [3, 3, 2], { i: 3, h: 1, v: 1 })]).map(q => ({ ...q, a: -1.25, ca: -.5, b: 1.72 })), P([5, 0], [-2, 0, 2], { u: 4, i: -3, h: -1, a: -.9, b: 1.9, v: -2, po: 6, ms: 420 })] },
  estocada: { nome: 'Estocada', luta: 1, ms: 120, q: [P([3, 0, 1], [-3, 0, 2], { u: 4, i: 1, h: 1, a: 1.4, b: -1.2, cb: .5, ms: 420 }), P([4, 0, 3], [-6, 0], { u: 4, i: 7, h: 2, b: 1.6, a: -1.5, v: 2, ms: 90 }), P([4, 0, 3], [-6, 0], { u: 4, i: 6, h: 2, b: 1.55, a: -1.4, v: 1, ms: 480 })] },
  guarda: { nome: 'Guarda', luta: 1, ms: 260, q: [P([3, 0], [-3, 0], { u: 3, ab: 1, cab: 1.9 }), P([3, 0], [-3, 0], { u: 2, ab: 1.05, cab: 1.85, vh: 1 })] },
  calcanhar: { nome: 'Calcanhar', luta: 1, ms: 120, q: [P([1, 0, 2], [-1, 0, 2], { u: 5, d: 1, i: 2, a: -1, b: -1, ms: 260 }), { L: [-1, 2, 2], chR: 2.55, i: -4, h: -1, ab: 1.1, y: 9, ms: 260 }, { L: [-2, 4, 3], chR: 1.1, i: -1, ab: 1.7, vh: 2, y: 6, ms: 70 }, P([-3, 0, 2], [6, 0], { u: 5, i: 2, h: 1, ab: 1.15, po: 7, ms: 460 })] },
  agarra: { nome: 'Agarrar e esmagar', luta: 1, ms: 120, q: [P([3, 0, 1], [-3, 0], { u: 3, i: 5, h: 1, a: 1.25, ca: .7, b: 1.4, cb: .6, ms: 260 }), P([2, 0], [-2, 0], { u: 1, i: -1, ab: 2.7, ms: 300 }), P([2, 5, 2], [-1, 4, 1], { i: -2, h: -1, ab: 2.65, y: 12, vh: 2, ms: 260 }), P([3, 0, 3], [-3, 0, 2], { u: 6, d: 4, i: 4, h: 1, a: .75, b: .55, po: 7, ms: 480 })] },
  cutelo: { nome: 'Cutelada', luta: 1, ms: 120, q: [P([2, 0, 2], [-2, 0, 2], { u: 5, d: 1, i: 3, a: -.6, b: -1.3, cb: -.4, ms: 260 }), P([1, 5, 3], [-2, 3, 1], { i: -4, h: -1, a: 1.2, b: 3.05, y: 13, vh: 2, ms: 300 }), P([4, 0, 3], [-5, 0], { u: 5, d: 2, i: 6, h: 2, b: 1.15, a: -1.7, v: 2, vh: 1, ms: 80 }), P([4, 0, 3], [-5, 0], { u: 5, d: 2, i: 5, h: 2, b: .75, a: -1.5, v: 1, ms: 480 })] },
  mina: { nome: 'Soco explosivo', luta: 1, ms: 120, q: [P([3, 5, 2], [-2, 0, 1], { u: 1, i: -4, h: -1, a: 1.45, ca: .3, b: -2.1, cb: -.9, ms: 340 }), P([4, 0, 2], [-5, 0], { u: 4, i: 6, h: 1, b: 1.4, a: -1.4, ca: -.4, v: 2, ms: 90 }), P([4, 0, 3], [-5, 0], { u: 5, d: 1, i: 6, h: 2, b: 1.35, a: -1.2, ca: -.6, v: 1, ms: 300 }), P([5, 0, 1], [-3, 0, 2], { u: 4, i: -4, h: -1, b: 2.3, cb: .3, a: -.6, ab: .3, v: -2, vh: 1, po: 6, ms: 460 })] },
  // de quatro, como bicho (Shikakyu)
  fera: { nome: 'Quatro patas', ms: 460, q: [P([3, 0, 3], [-4, 0, 2], { u: 7, d: 4, i: 7, h: -1, a: .35, b: .05, vh: 1 }), P([3, 0, 3], [-4, 0, 2], { u: 6, d: 4, i: 7, h: -2, a: .35, b: .05, vh: 1 })] },
  fera_corre: { nome: 'Correr em quatro patas', ms: 66, vel: 3.6, q: [P([-2, 2, 1], [-6, 4, 1], { u: 4, d: 3, i: 8, h: -2, a: 1.45, b: 1.2, v: 2 }), P([0, 3, 2], [-3, 5, 2], { u: 5, d: 4, i: 8, h: -1, a: .9, b: .6, v: 2 }), P([5, 1, 3], [2, 2, 3], { u: 7, d: 4, i: 6, h: 0, a: .1, b: -.35, v: 1 }), P([3, 0, 2], [-2, 1, 2], { u: 6, d: 4, i: 7, h: -1, a: .6, b: .3, v: 1 })] },
  dano: { nome: 'Levar dano', ms: 190, q: [{ i: -2, a: .5, b: .5, v: -1 }, { i: -1 }, { ms: 300 }] },
};
// Com a arma na mão. b é o braço da arma; w é o ângulo dela (0 = para cima, positivo = para a frente) e r o arco que o corte risca no ar [de, até].
// Nos nomes, a primeira parte é a arma: katana, nodachi, iaido, yari e yumi. ombro: a lâmina descansa no ombro, por trás da cabeça. mira: 0 a 1, quanto a corda do arco está puxada
{ const passo = [P([2, 0], [-2, 1]), P([1, 0], [-2, 2], { u: 1 }), P([0, 0], [0, 2, 1]), P([-1, 0], [2, 1, 1])], volta = m => [...m, ...m.map(q => ({ ...q, L: q.R, R: q.L }))], corrida = [P([4, 1], [-4, 4], { i: 3, h: 1 }), P([3, 0, 1], [-4, 3], { u: 1, i: 3, h: 1 }), P([0, 0], [0, 4, 2], { u: 1, i: 3, h: 1 }), P([-3, 0], [3, 3, 2], { i: 3, h: 1 })];
  const com = (l, m) => l.map((q, i) => ({ ...q, ...(typeof m === 'function' ? m(i) : m) })), arma = (k, ps, an, co, go, da) => Object.assign(ANIM, { [k + '_parado']: { nome: k, ms: 700, q: [ps, { ...ps, u: (ps.u || 0) + 1 }] }, [k + '_anda']: { nome: k, ms: 95, vel: .95, q: com(volta(passo), an) }, [k + '_corre']: { nome: k, ms: 62, vel: 2.9, q: com(volta(corrida), co) }, [k + '_golpe']: { nome: k, ms: 90, q: go }, [k + '_dano']: { nome: k, ms: 190, q: [{ i: -2, a: .5, b: .5, v: -1, ...da }, { i: -1, ...da }, { ms: 300, ...da }] } });
  arma('katana', { a: 1, b: .8, w: .55 }, { a: 1, b: .8, w: .5 }, { a: .2, b: -.9, w: -2.1 }, [P([0, 0], [-2, 0], { i: -2, a: 2.5, b: 2.7, w: -.7, ms: 90 }), P([4, 0, 1], [-4, 0], { u: 2, i: 4, h: 1, a: 1.2, b: 1.35, w: 1.75, r: [-.6, 1.75], ms: 80 }), P([4, 0, 1], [-4, 0], { u: 3, i: 5, h: 1, a: .8, b: .9, w: 2.15, ms: 190 }), P([2, 0], [-2, 0], { u: 1, i: 1, a: 1, b: .8, w: 1.1, ms: 120 })], { w: .1 });
  arma('nodachi', { a: .2, b: 1.9, cb: 1.1, w: -.75, ombro: 1 }, { a: .2, b: 1.9, cb: 1.1, w: -.75, ombro: 1 }, { a: .2, b: 1.9, cb: 1.1, w: -1, ombro: 1 }, [P([1, 0], [-3, 0, 1], { u: 1, i: -3, a: 2.7, b: 2.9, w: -1.1, ms: 130 }), P([4, 0, 2], [-5, 0], { u: 4, i: 5, h: 2, a: 1.2, b: 1.3, w: 1.9, r: [-1, 1.9], ms: 80 }), P([4, 0, 2], [-5, 0], { u: 5, i: 6, h: 2, a: .8, b: .9, w: 2.1, ms: 230 }), P([2, 0], [-2, 0], { u: 1, a: 1, b: 1.2, w: .2, ms: 140 })], { w: -.4 });
  const saque = P([2, 0, 1], [-3, 0], { u: 3, i: 2, h: 1, a: -.3, b: .35, cb: .9 }); arma('iaido', saque, { a: -.2, b: .35, cb: .9 }, { a: -.4, b: .35, cb: .9 }, [{ ...saque, ms: 60 }, P([5, 0, 1], [-5, 0], { u: 3, i: 5, h: 1, a: -.8, b: 1.6, w: 1.5, r: [2.9, 1.1], ms: 90 }), P([5, 0, 1], [-5, 0], { u: 3, i: 4, h: 1, a: -.8, b: 1.9, w: .9, ms: 210 }), P([2, 0], [-2, 0], { u: 2, i: 1, a: .3, b: .7, w: 2.4, ms: 140 })], { a: .3, b: .5 });
  arma('yari', { a: .1, b: .55, w: 0 }, { a: .5, b: .6, w: .5 }, { a: .9, b: .7, w: 1.2 }, [P([1, 0], [-3, 0, 1], { u: 2, i: -2, a: 1.2, b: -.5, w: 1.5, ms: 110 }), P([5, 0, 2], [-5, 0], { u: 3, i: 5, h: 1, a: .9, b: 1.5, w: 1.55, ms: 90 }), P([5, 0, 2], [-5, 0], { u: 3, i: 4, h: 1, a: .9, b: 1.4, w: 1.55, ms: 180 }), P([2, 0], [-2, 0], { u: 1, a: .9, b: .5, w: 1.2, ms: 130 })], { w: .3 });
  arma('yumi', { a: .1, b: .3, w: .12 }, i => ({ a: [-.45, -.3, 0, .3, .45, .3, 0, -.3][i], b: .3, w: .15 }), { a: -.8, b: .5, w: .9 }, [P([1, 0], [-1, 0], { a: 1.1, b: .9, w: .06, mira: .01, ms: 130 }), P([2, 0], [-3, 0], { i: -1, a: 1.45, ca: .5, b: 1.5, w: 0, mira: .5, ms: 130 }), P([2, 0], [-3, 0], { i: -1, a: 1.35, ca: 1.7, b: 1.57, w: 0, mira: 1, ms: 240 }), P([2, 0], [-3, 0], { i: 0, a: -1.1, b: 1.57, w: .05, ms: 90 }), P([2, 0], [-3, 0], { i: 0, a: -.8, b: 1.4, w: .1, ms: 260 }), { a: .1, b: .5, w: .12, ms: 150 }], { w: .2 });
  ANIM.yumi_corpo = { nome: 'yumi', ms: 90, q: ANIM.katana_golpe.q.map(q => ({ ...q, curta: 1 })) }; }
// feitio da arma quando não é o da pose: L comprimento, c quanto curva, g grossura, e um desenho próprio para machado e clava
const LAMINAS = { ninjato: { L: 11, c: 0 }, cimitarra: { L: 12, c: 3.4, ponta: 1 }, montante: { L: 18, c: 0, g: 2 }, machado: { L: 13, cabo: 1 }, clava: { L: 13, cabo: 2 } };
const ARMA = { cabo: '#332222', fita: '#eeddbb', aco: '#dde6f0', aco2: '#99a4b8', guarda: '#cc8822', haste: '#774433', arco: '#442222', arco2: '#aa4433', corda: '#eeeedd' };
// qual quadro mostrar no instante t (em ms)
export const quadroEm = (anim, t) => { const A = ANIM[anim], T = A.q.map(q => q.ms || A.ms), tot = T.reduce((x, y) => x + y, 0); let r = t % tot, i = 0; while (r >= T[i]) r -= T[i++]; return i; };

export class Pixel {
  constructor(corpo) { this.corpo = corpo; this.pele = '#eebb99'; this.pecas = new Map(); this.placa = 'lisa'; this.simbolo = { cor: '#66bb88', px: Array(25).fill(0) }; this.limpaCabelo(); this.cache = new Map(); }
  muda() { this.cache.clear(); return this; }
  limpaCabelo() { this.cabelo = { cor: '#443322', pontas: null, elastico: '#222222', partes: {}, op: {}, vira: false }; }
  // veste(id, { t: '#...' }): cores que não vierem ficam as da peça
  veste(id, cores = {}) { const p = PECAS[id]; if (UNICA[p.g] && !p.solto) for (const k of [...this.pecas.keys()]) if (PECAS[k].g === p.g && !PECAS[k].solto) this.pecas.delete(k);
    if (id === 'testa') this.pecas.delete('lenco'); if (id === 'lenco') this.pecas.delete('testa'); if (id === 'macacao') for (const k of ['cargo', 'calca', 'pescador', 'baggy', 'hakama']) this.pecas.delete(k); if (['yukata', 'macacao'].includes([...this.pecas.keys()].find(k => k === 'yukata' || k === 'macacao')) && p.g === 'baixo' && !p.solto) { this.pecas.delete('yukata'); this.pecas.delete('macacao'); } if (id === 'yukata') for (const k of ['cargo', 'calca', 'pescador', 'baggy', 'hakama']) this.pecas.delete(k);
    this.pecas.set(id, { ...Object.fromEntries(Object.entries(p.cores).map(([k, c]) => [k, c[1]])), ...cores }); return this.muda(); }
  tira(id) { this.pecas.delete(id); return this.muda(); }
  poeCabelo(parte, op) { const o = this.cabelo.op; if (op) { o[parte] = op; if (!o.base) o.base = 'curta'; } else delete o[parte]; return this.muda(); }

  camadas(v) {
    const L = [], pp = { s: this.pele, w: '#cccccc' }, put = (z, zona, l, cores, cab) => l && l.length && L.push({ z, zona, l, cores, cab }), tem = id => this.pecas.has(id);
    for (const zn of ['P', 'T', 'C']) put(zn === 'P' ? 0 : zn === 'T' ? 28 : 61, zn, CORPO[v][zn], pp);
    const placa = this.placa, metal = { m: '#ccccdd', n: placa === 'gravada' ? '#555566' : '#eeeeff' };
    for (const [id, cores] of this.pecas) { const p = PECAS[id], d = v === 'c' && p.c ? p.c : p.f, ks = placa === 'sem' ? { ...cores, m: cores.m || cores.t, n: cores.t } : { ...metal, ...cores }; for (const zn of ['P', 'T', 'B', 'C']) put(((v === 'c' && p.zc) || p.z) + (id === 'hakama' ? 22 : 0), zn, d[zn], id === 'colar' ? cores : { s: this.pele, ...ks }); }
    if (v === 'c' && [...this.pecas.keys()].some(k => ['cima', 'fora'].includes(PECAS[k].g) && k !== 'rede' && k !== 'capuz')) put(59, 'T', this.simbolo.px.map((q, i) => q ? [12 + (i / 5 | 0), 13 + i % 5, i % 5 < 3 ? 't' : 'T'] : null).filter(Boolean), { t: this.simbolo.cor });
    const c = this.cabelo, lenco = tem('lenco'), Z = { base: 64, tras: 66, ladoe: 70, ladod: 70, franja: 82, topo: 84, preso: 86 };
    for (const [parte, op] of Object.entries(c.op)) { const o = CABELO[parte][op]; if (!o) continue; if (lenco && (['topo', 'franja'].includes(parte) || (parte === 'preso' && !o.baixo && op !== 'chiquinhas'))) continue;
      const cor = c.partes[parte] || c.cor, ks = { h: cor, p: c.pontas || cor, r: misto(cor, this.pele, .45), e: c.elastico }; let f = o[v]; if (parte === 'franja' && c.vira) f = esp(f).map(([y, x, s]) => [y, x, [...s].map((q, i) => { const k = x + i; return q === '.' ? q : k >= 17 ? q.toUpperCase() : q.toLowerCase(); }).join('')]);
      put(Z[parte], 'C', f, ks, 1); if (v === 'f' && o.atras) put(-5, 'C', o.atras, ks, 1); }
    // com faixa de testa, a placa fica à vista por cima da franja
    if (v === 'f' && tem('testa') && placa !== 'sem') put(90, 'C', [[5, 14, 'nM']], metal);
    return L.sort((a, b) => a.z - b.z);
  }
  // um quadro: canvas de 64x52 com os pés em (32, 47). vista 'f' ou 'c'
  quadro(v, anim = 'parado', i = 0, sombra = true) {
    let A = ANIM[anim], n = i % A.q.length, m = A.q[n]; if (this.arma && v === 'c') m = { ...m, a: m.b, b: m.a, ca: m.cb, cb: m.ca }; const key = v + anim + n + sombra; if (this.cache.has(key)) return this.cache.get(key);
    const B = CORPOS[this.corpo], esc = B.esc || 1, ry = y => y + B.tira.filter(r => r > y).length, D = v === 'c' ? -1 : 1, red = x => Math.round(x * esc), noChao = m.lotus || m.senta, u = noChao ? 25 - ry(18) : m.u ? Math.max(1, red(m.u)) : 0, dob = m.d ? Math.sign(m.d) * Math.max(1, Math.abs(red(m.d))) : 0, Y = m.y || 0;
    const cv = document.createElement('canvas'); cv.width = LARG; cv.height = ALT; const g = cv.getContext('2d'), im = g.createImageData(LARG, ALT);
    const px = (x, y, c, a = 255) => { x = Math.round(x) + OX; y = Math.round(y) + OY; if (x < 0 || y < 0 || x >= LARG || y >= ALT) return; const k = (y * LARG + x) * 4; im.data.set([...c, a], k); };
    // 1. junta as camadas em pedaços: cabelo de trás, duas pernas, tronco, dois braços e cabeça
    const novo = () => new Map(), G = { atras: novo(), L: novo(), R: novo(), T: novo(), a: novo(), b: novo(), C: novo() }, poe = (q, x, y, c, cab, y0) => q.set(x + ',' + y, [x, y, c, cab, y0]);
    const larg = (x, y, z) => !B.largo || z === 'C' || y < 11 ? [x] : x <= 12 ? [x - 1] : x === 13 ? [12, 13] : x === 17 ? [17, 18] : x >= 18 ? [x + 1] : [x];
    for (const { z, zona, l, cores, cab } of this.camadas(v)) for (const [y, x0, s] of l) { if (B.tira.includes(y)) continue;
      for (let j = 0; j < s.length; j++) { const ch = s[j]; if (ch === '.') continue; const x = x0 + j, lo = ch.toLowerCase(), cor = (ch === lo ? luz : som)(cores[lo] || '#ff00ff'), yy = ry(y);
        if (zona === 'P') { for (const q of larg(x, y, zona)) poe(x <= 15 ? G.L : G.R, q, yy, cor); continue; }
        if (zona === 'C') { poe(z < 0 ? G.atras : G.C, x, yy, cor, cab, y); continue; }
        const be = zona === 'T' && y >= 12 && y <= 17 && x <= 11, bd = zona === 'T' && y >= 12 && y <= 17 && (x >= 19 || (x === 18 && y <= 14));
        if (B.estreito && !be && !bd) { if (y >= 11 && y <= 14 && (x === 12 || x === 18)) continue; if ((y === 15 || y === 16) && x === 17) continue; }      // mulher: ombro e cintura mais finos
        for (const q of larg(x, y, zona)) poe(be ? G.a : bd ? G.b : G.T, B.estreito ? be ? q + 1 : bd && x >= 19 ? q - 1 : q : q, yy, cor); } }
    // 2. inclinação do tronco: nada no quadril, tudo no ombro
    const quadril = ry(18), ombro = ry(12), inc = y => D * Math.round(red(m.i || 0) * Math.max(0, Math.min(1, (quadril - y) / (quadril - ombro)))), cur = y => dob ? Math.round(dob * Math.max(0, Math.min(1, (quadril - y) / (quadril - ombro)))) : 0;
    // 3. pernas: cada uma vai do quadril (que desce com u) até o pé (que avança, recua ou sobe). As linhas do meio encolhem; o calçado fica inteiro
    const perna = (q, [f = 0, lev = 0, joe = 0] = []) => { const N = 28 - quadril, topo = quadril + u, pe = 27 + D * Math.round(red(f) * .3) - red(lev), n = Math.max(2, pe - topo + 1), sola = Math.min(3, N - 2, n - 1), L = [...q.values()];
      for (let t = 0; t < n; t++) { const r = n - 1 - t, meio = n - sola, o = r < sola ? N - 1 - r : n >= N - 1 ? Math.max(0, N - 1 - r) : Math.round(t * (N - sola - 1) / Math.max(1, meio - 1)), w = n > 1 ? t / (n - 1) : 1, dx = D * Math.round(red(f) * (f > 0 ? w ** .8 : w ** 1.5) + red(joe) * Math.sin(Math.PI * w));
        for (const [x, y, c] of L) if (y - quadril === o) px(x + dx, topo + t - Y, c); } };
    // sentado: a perna deita. No lótus a coxa abre para o lado e a canela volta por baixo; esticada, vai para a frente
    const pernaNoChao = (q, lado) => { const L = [...q.values()]; if (!L.length) return; const N = 28 - quadril, x0 = lado < 0 ? Math.max(...L.map(p => p[0])) : Math.min(...L.map(p => p[0])), meio = Math.ceil(N * .55); for (const [x, y, c] of L) { const r = y - quadril, w = Math.min(1, Math.abs(x - x0)); if (r < 0) continue; if (m.lotus) r < meio ? px((lado < 0 ? 15 : 16) + lado * r, 26 - w, c) : px((lado < 0 ? 15 : 16) + lado * (meio - (r - meio)), 27, c); else px(15.5 + D * (1 + r) + (lado < 0 ? 0 : D), 27 - w - (lado < 0 ? 1 : 0), c); } };
    // 4. braços: giram em volta do ombro
    const braco = (q, ang, lado, dobra = 0) => { const L = [...q.values()]; if (!L.length || m.selo) return m.selo ? L.filter(p => p[1] <= ry(14)).forEach(([x, y, c]) => px(x, y, c)) : 0;
      const xs = lado < 0 ? Math.max(...L.filter(p => p[1] >= ry(15)).map(p => p[0])) : Math.min(...L.filter(p => p[1] >= ry(15)).map(p => p[0])), s = Math.sin(ang), k = Math.cos(ang), ox = inc(ombro);
      if (Math.abs(ang) < .05 && !dobra) return L.forEach(([x, y, c]) => px(x + inc(y), y + u + cur(ombro) - Y, c));
      const bx = xs - (lado > 0 && !B.estreito && Math.abs(ang) > .4 ? 1 : 0) + ox, by = ombro + u + cur(ombro) - Y, meio = m.cot ? Math.max(1, m.cot * esc) : Math.max(2, Math.round(3 * esc)), s2 = Math.sin(ang + dobra), k2 = Math.cos(ang + dobra);
      for (const [x, y, c] of L) { const d = y - ombro, e = x === 18 && lado > 0 && !B.estreito ? 0 : x - xs, f = dobra ? Math.max(0, d - meio) : 0, r = d - f; f ? px(bx + r * s + f * s2 + e * k2, by + r * k + f * k2 - e * s2, c) : px(bx + d * s + e * k, by + d * k - e * s, c); } };
    // chute: a perna gira dura em volta do quadril
    const chute = (q, ang) => { const L = [...q.values()], xc = L.reduce((a, p) => a + p[0], 0) / L.length, s = Math.sin(D * ang), k = Math.cos(D * ang); for (const meia of [.5, 0]) for (const [x, y, c] of L) { const d = y - quadril + meia, e = x - xc; if (d >= 0) px(xc + d * s + e * k, quadril + u - Y + d * k - e * s, c); } };
    const A1 = D * (m.a || 0) - (m.ab || 0), A2 = D * (m.b || 0) + (m.ab || 0), B1 = D * (m.ca || 0) + (m.cab || 0), B2 = D * (m.cb || 0) - (m.cab || 0);
    // cabeça e cabelo: seguem o tronco; mechas compridas e pontas altas atrasam um pouco
    const cabeca = q => { const dx = D * (red(m.i || 0) + (m.h || 0)); for (const [x, y, c, cab, y0] of q.values()) { let ex = 0, ey = 0; if (cab) { const p = y0 >= 14 || y0 <= -1 ? 1 : y0 >= 10 || y0 <= 1 ? .5 : 0; ex = -D * Math.round((m.v || 0) * p); if (y0 >= 9) { ey = -Math.round((m.vh || 0) * Math.min(1, (y0 - 8) / 5)); ex += m.vh && y0 >= 13 ? Math.sign(x - 14.5) : 0; } } px(x + dx + ex, y + u + dob + ey - Y, c); } };
    // arma na mão: presa ao braço da frente, desenhada por cima (de frente) ou por trás do corpo (de costas)
    const mao = lado => { const q = lado > 0 ? G.b : G.a, L = [...q.values()].filter(p => p[1] >= ry(15)); if (!L.length) return null; const ang = lado > 0 ? A2 : A1, dob2 = lado > 0 ? B2 : B1, xs = lado > 0 ? Math.min(...L.map(p => p[0])) : Math.max(...L.map(p => p[0])), dobrado = Math.abs(ang) >= .05 || dob2, bx = xs - (lado > 0 && Math.abs(ang) > .4 ? 1 : 0) + inc(ombro), by = ombro + u + cur(ombro) - Y, d = 5, meio = m.cot ? Math.max(1, m.cot * esc) : Math.max(2, Math.round(3 * esc)), f = dob2 ? d - meio : 0; return dobrado ? [bx + (d - f) * Math.sin(ang) + f * Math.sin(ang + dob2), by + (d - f) * Math.cos(ang) + f * Math.cos(ang + dob2)] : [xs + inc(ry(17)), ry(17) + u - Y]; };
    const empunha = () => { const k = m.curta ? 'curta' : this.arma, H = k && !noChao && !m.selo && m.w !== undefined && mao(D); if (!H) return; const [hx, hy] = H, s = D * Math.sin(m.w), c = -Math.cos(m.w), cor = h => luz(ARMA[h]), risca = (a, b, f, e = 0) => { for (let q = a; q <= b; q += .5) { const h = f(q); if (h) px(hx + s * q - c * D * e, hy + c * q + s * D * e, typeof h === 'string' ? cor(h) : h); } };
      if (k === 'yumi') { const m0 = m.mira || 0, off = q => 2.6 * (1 - ((q - 3) / 11.5) ** 2) - 2.42, R = (q, o) => [hx + D * (o * Math.cos(m.w) + q * Math.sin(m.w)), hy - q * Math.cos(m.w) + o * Math.sin(m.w)], T1 = R(14, off(14)), T2 = R(-8, off(-8)), solta = [(T1[0] + T2[0]) / 2, hy], O = m0 > .02 ? mao(-D) : null, meio2 = O ? [solta[0] + (O[0] - solta[0]) * m0, hy + (O[1] - hy) * m0 * .3] : null, fio = (p, q) => { const n = Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])) * 1.5; for (let j = 0; j <= n; j++) px(p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n, cor('corda')); };
        if (meio2) { fio(T1, meio2); fio(meio2, T2); } else fio(T1, T2); for (let q = -8; q <= 14; q += .4) { const [x, y] = R(q, off(q)); px(x, y, cor(Math.abs(q) < 1.3 ? 'arco2' : Math.round(q) % 5 === 0 ? 'arco2' : 'arco')); } if (meio2) { const n = Math.abs(hx + D * 6 - meio2[0]); for (let j = 0; j <= n; j++) { const y = meio2[1] + (hy - .5 - meio2[1]) * j / n; px(meio2[0] + D * j, y, cor(j < 2.5 ? 'corda' : j > n - 2 ? 'aco' : 'haste')); } px(meio2[0], meio2[1] - 1, cor('corda')); } return; }
      if (k === 'yari') { risca(-12, 14, () => 'haste'); risca(14, 18, q => q < 14.6 ? 'arco2' : 'aco'); risca(14.5, 16.5, () => 'aco2', 1); return; }
      const V = k !== 'curta' && LAMINAS[this.lamina] || null, L = V ? V.L : k === 'curta' ? 9 : k === 'nodachi' ? 18 : 14, dir = (q, o) => [hx + s * q + c * D * o, hy + c * q - s * D * o]; if (m.r) for (let j = 0; j <= 40; j++) { const w = m.r[0] + (m.r[1] - m.r[0]) * j / 40, f = j / 40; for (let e = 0; e < 1 + f * 4; e++) px(hx + D * Math.sin(w) * (L + 1 - e), hy - Math.cos(w) * (L + 1 - e), e ? [221, 238, 255] : [255, 255, 255], Math.round((e ? 150 : 235) * (.25 + .75 * f))); }
      if (V && V.cabo) { for (let q = -4; q <= L; q += .5) { const g = V.cabo > 1 ? q > 4 ? 1.3 : q > 0 ? .7 : 0 : 0; for (let e = -g; e <= g; e += .7) { const [x, y] = dir(q, e); px(x, y, e > 0 ? som(ARMA.haste) : cor('haste')); } }
        if (V.cabo > 1) for (const [q, e] of [[6, 2], [8, -2], [10, 2], [12, -1.6], [13.6, .4]]) { const [x, y] = dir(q, e); px(x, y, cor('aco')); } else { for (let q = 7.5; q <= 13; q += .5) { const w = 1.6 + 2.6 * Math.sin((q - 7) / 6.4 * Math.PI) ** .6; for (let e = .8; e <= w + .8; e += .5) { const [x, y] = dir(q, e); px(x, y, cor(e > w ? 'aco' : 'aco2')); } } for (const q of [9.5, 11]) { const [x, y] = dir(q, -1); px(x, y, cor('aco2')); } } return; }
      for (let q = -3.5; q <= 0; q += .5) { const [x, y] = dir(q, 0); px(x, y, cor(Math.round(q * 2) % 3 ? 'cabo' : 'fita')); } for (let q = 1; q <= L; q += .5) { const e = (q / L) ** 2 * (V ? V.c : k === 'nodachi' ? 2 : 1.4), [x, y] = dir(q, e), [x2, y2] = dir(q, e - 1); if (q < L - 1.5) px(x2, y2, cor('aco')); px(x, y, cor(q < L - 1 ? 'aco2' : 'aco')); if (V && (V.g || V.ponta && q > L * .45) && q < L - 1) { const [x3, y3] = dir(q, e - 1.8); px(x3, y3, cor('aco')); } } for (const e of [-1, 0, 1]) { const [x, y] = dir(.6, e); px(x, y, cor('guarda')); } };
    // 5. desenha de trás para a frente
    if (sombra) { const k = Math.min(3, Math.round(Y / 4)); for (let x = (B.largo ? 11 : 12) + k; x < (B.largo ? 21 : 20) - k; x++) px(x, 28, [17, 17, 34], 128); }
    cabeca(G.atras); if (m.ombro ? D > 0 : D < 0) empunha(); if (A2 < -.05) braco(G.b, A2, 1, B2); if (A1 > .05 && D < 0) braco(G.a, A1, -1, B1);
    const fl = (m.L || [0])[0] * D, fr = (m.R || [0])[0] * D; if (m.chL || m.chR) { if (m.chR) { perna(G.L, m.L); chute(G.R, m.chR); } else { perna(G.R, m.R); chute(G.L, m.chL); } } else if (noChao) { pernaNoChao(G.L, -1); pernaNoChao(G.R, 1); } else if (fl > fr) { perna(G.R, m.R); perna(G.L, m.L); } else { perna(G.L, m.L); perna(G.R, m.R); }
    for (const [x, y, c] of G.T.values()) px(x + (y > quadril ? D * Math.round((y - quadril) / 7 * Math.sign(((m.L || [0])[0] + (m.R || [0])[0]) || 0)) : inc(y)), Math.min(27, y + u + (y > quadril ? 0 : cur(y))) - Y, c);
    if (!(A1 > .05 && D < 0)) braco(G.a, A1, -1, B1); if (A2 >= -.05) braco(G.b, A2, 1, B2);
    if (m.selo && v === 'f') { px(15, ry(14), luz(this.pele)); px(16, ry(14), som(this.pele)); if (m.selo > 1) px(m.selo === 2 ? 15 : 16, ry(12), luz(this.pele)); }
    cabeca(G.C); if (m.ombro ? D < 0 : D > 0) empunha();
    if (m.ut) m.ut({ px, mao, D, rosto: [15.5 + D * (red(m.i || 0) + (m.h || 0)), ry(7) + u + dob - Y], chao: 28, esc: (28 - ry(0)) / 28 });      // o que a pose traz na mão (gestos.js)
    if (m.po) for (const [x, y] of [[-m.po, 27], [m.po, 27], [1 - m.po, 26], [m.po - 1, 26], [-m.po - 1, 26]]) px(15.5 + x, y, [204, 204, 187]);
    g.putImageData(im, 0, 0); this.cache.set(key, cv); return cv;
  }
  dados() { return { pele: this.pele, pecas: [...this.pecas], placa: this.placa, simbolo: this.simbolo, cabelo: this.cabelo }; }
  carrega(d) { Object.assign(this, { pele: d.pele, placa: d.placa, simbolo: d.simbolo, cabelo: d.cabelo }); this.pecas = new Map(d.pecas.filter(([k]) => PECAS[k])); return this.muda(); }
  // folha com todos os movimentos (uma linha por movimento e vista), para usar no jogo
folha() { const L = Object.keys(ANIM).flatMap(a => ['f', 'c'].map(v => [a, v])), cv = document.createElement('canvas'); cv.width = LARG * Math.max(...L.map(([a]) => ANIM[a].q.length)); cv.height = ALT * L.length; const g = cv.getContext('2d'); L.forEach(([a, v], y) => ANIM[a].q.forEach((_, i) => g.drawImage(this.quadro(v, a, i), i * LARG, y * ALT))); return cv; }
}

// ---------- conjuntos e penteados prontos ----------
const KANJI = [0, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1];
export const PENTEADOS = {
  dreads: ['Dreads', { base: 'curta', franja: 'dreads', ladoe: 'dreads', ladod: 'dreads', tras: 'dreads', topo: 'dreads' }, '#aa2255', { pontas: '#447788' }],
  pontas: ['Coque com pontas', { base: 'curta', franja: 'v', ladoe: 'curto', ladod: 'curto', preso: 'coquepontas' }, '#ffee99'],
  comprido: ['Comprido', { base: 'cheia', franja: 'pontuda', ladoe: 'longo', ladod: 'longo', tras: 'muitolonga' }, '#ffee99'],
  rabo: ['Rabo espetado', { base: 'curta', franja: 'repartida', ladoe: 'curto', ladod: 'curto', preso: 'raboespetado' }, '#222222'],
  lobo: ['Espetado de duas cores', { base: 'cheia', franja: 'pontuda', ladoe: 'pontudo', ladod: 'pontudo', tras: 'espetada', topo: 'espetado' }, '#222222', { partes: { ladod: '#ddcc99' } }],
  ruiva: ['Ruivo comprido', { base: 'cheia', franja: 'repartida', ladoe: 'liso', ladod: 'liso', tras: 'lisa' }, '#ee3344'],
  curto: ['Curto bagunçado', { base: 'cheia', franja: 'lateral', ladoe: 'curto', ladod: 'curto', tras: 'curta', topo: 'baguncado' }, '#223355'],
};
export const CONJUNTOS = {
  mostarda: ['Jaqueta mostarda', '#885533', 'dreads', { listrada: {}, capuz: { t: '#222222' }, jaqueta: {}, cargo: {}, coldre: {}, munhequeira: {}, colar: {}, ninja: {}, testa: {} }],
  curta: ['Jaqueta curta', '#ffddcc', 'pontas', { rede: {}, curta: {}, baggy: {}, coldre: { t: '#333355' }, bandagem: {}, bolsa: {}, ninja: { t: '#223377' }, pescoco: {} }, KANJI],
  branca: ['Calça branca', '#ffccaa', 'comprido', { camiseta: { t: '#222222' }, baggy: { t: '#eeeedd', f: '#eeeedd' }, cinta: {}, bandagem: {}, bolsa: {}, ninja: {}, pescoco: { t: '#222233' } }],
  leque: ['Zíper e faixas', '#ffccaa', 'rabo', { camiseta: { t: '#222222' }, ziper: {}, pescador: {}, coldre: {}, canelas: {}, ninja: {} }],
  manto: ['Manto escuro', '#ddaa88', 'lobo', { quimono: {}, capuz: { t: '#443322' }, pescador: { t: '#333333' }, coldre: {}, canelas: {}, munhequeira: { t: '#443322' }, ninja: {} }],
  roxa: ['Blusa roxa', '#eebb99', 'ruiva', { blusa: {}, calca: { t: '#333355' }, bota: { t: '#eeddbb' }, testa: { t: '#223344' } }],
  gola: ['Gola alta', '#ffddcc', 'curto', { golaalta: {}, calca: { t: '#222222' }, coldre: {}, munhequeira: {}, ninja: { t: '#444455' } }],
};
Pixel.prototype.penteia = function (k) { const [, op, cor, mais = {}] = PENTEADOS[k]; this.limpaCabelo(); Object.assign(this.cabelo, { cor, pontas: mais.pontas || null, partes: { ...mais.partes }, op: { ...op } }); return this.muda(); };
Pixel.prototype.conjunto = function (k, comCabelo = true) { const [, pele, cab, pecas, sim] = CONJUNTOS[k]; this.pele = pele; this.pecas.clear(); for (const [id, c] of Object.entries(pecas)) this.veste(id, c); this.simbolo = { cor: '#66bb88', px: sim ? [...sim] : Array(25).fill(0) }; if (comCabelo) this.penteia(cab); return this.muda(); };
