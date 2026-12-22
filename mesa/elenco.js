// Quem é quem na Mesa: cada personagem e lutador montado com as peças do Provador.
// As cores dos lutadores foram tiradas dos sprites da Mesa; "x" são armas e chapéus (peça:cor).
import { Pixel, misto } from './pixel.js';
const NINJAS = {      // jogadores: corpo, conjunto do Provador e o que cada um carrega
  masato: ['adulto', 'gola', { espada: { t: '#222233', f: '#3355aa' } }],
  kazuki: ['adulto', 'leque', { leque: {} }],
  izumi: ['adulta', 'roxa', {}],
  ichiro: ['adulto', 'manto', {}],
  raiden: ['adulto', 'mostarda', {}],
  kaiser: ['adulto', 'curta', {}],
};
const LUTAS = {"b_arqueiro_s":{"pele":"#eebb99","cab":"#111111","faixa":"#442233","t":"#553344","cinto":"#222222","calca":"#000000","ban":"#bbbbaa","x":["arco"]},
  "b_ashigaru":{"pele":"#eebb99","cab":"#554433","faixa":"#553333","t":"#664444","cinto":"#222222","calca":"#553333","ban":"#bbbbaa","x":["capacete:#553333","lanca"]},
  "b_bandido":{"pele":"#eebb99","cab":"#332211","faixa":"#aa3333","t":"#775544","cinto":"#332211","calca":"#554433","ban":"#bbbbaa","x":[]},
  "b_bandido_arco":{"pele":"#eebb99","cab":"#443322","faixa":"#555533","t":"#556655","cinto":"#332211","calca":"#445544","ban":"#bbbbaa","x":["arco"]},
  "b_bebado":{"pele":"#eebb99","cab":"#666655","faixa":"#664433","t":"#886655","cinto":"#aa3322","calca":"#664433","ban":"#bbbbaa","x":[]},
  "b_cacador":{"pele":"#eeeeee","cab":"#888888","faixa":"#333344","t":"#444455","cinto":"#222222","calca":"#333344","ban":"#bbbbaa","x":["espada","rosto:#666677"]},
  "b_capitao":{"pele":"#aabbbb","cab":"#9999aa","faixa":"#112233","t":"#223344","cinto":"#665555","calca":"#112233","ban":"#bbbbaa","x":["palha:#222222","katana"]},
  "b_chefe":{"pele":"#eebb99","cab":"#221111","faixa":"#442222","t":"#553333","cinto":"#ccaa44","calca":"#442222","ban":"#bbbbaa","x":["ombreiras:#aa7755"]},
  "b_chutes":{"pele":"#eebb99","cab":"#111111","faixa":"#338844","t":"#55aa66","cinto":"#eeeeee","calca":"#eeeeee","ban":"#bbbbaa","x":[]},
  "b_contrabandista":{"pele":"#eebb99","cab":"#332211","faixa":"#333322","t":"#444433","cinto":"#221111","calca":"#333322","ban":"#bbbbaa","x":["palha:#443322"]},
  "b_doton":{"pele":"#eebb99","cab":"#332211","faixa":"#554433","t":"#775544","cinto":"#443322","calca":"#554433","ban":"#bbbbaa","x":[]},
  "b_espadachim":{"pele":"#eebb99","cab":"#111111","faixa":"#333355","t":"#444466","cinto":"#aa2222","calca":"#333355","ban":"#bbbbaa","x":["espada"]},
  "b_flautista":{"pele":"#eebb99","cab":"#111111","faixa":"#224444","t":"#336666","cinto":"#112222","calca":"#224444","ban":"#bbbbaa","x":[]},
  "b_fuuton":{"pele":"#998866","cab":"#443322","faixa":"#998866","t":"#bbaa88","cinto":"#443322","calca":"#998866","ban":"#bbbbaa","x":[]},
  "b_guarda":{"pele":"#eebb99","cab":"#444455","faixa":null,"t":"#333333","cinto":"#aa3322","calca":"#000000","ban":"#bbbbaa","x":["capacete:#444455","ombreiras:#333333","katana"]},
  "b_guardiao":{"pele":"#777766","cab":"#777766","faixa":null,"t":"#777766","cinto":"#333322","calca":"#000000","ban":"#999988","x":["ombreiras:#777766"]},
  "b_hipnotizador":{"pele":"#eebb99","cab":"#222222","faixa":null,"t":"#222222","cinto":"#aa2222","calca":"#111111","ban":"#bbbbaa","x":[]},
  "b_iaido":{"pele":"#eebb99","cab":"#222222","faixa":"#aaaabb","t":"#dddddd","cinto":"#333344","calca":"#333344","ban":"#bbbbaa","x":["katana"]},
  "b_ilusionista":{"pele":"#eebb99","cab":"#dddddd","faixa":"#332244","t":"#553366","cinto":"#aa77bb","calca":"#332244","ban":"#bbbbaa","x":[]},
  "b_katon":{"pele":"#eebb99","cab":"#331111","faixa":"#773311","t":"#aa4422","cinto":"#443322","calca":"#773311","ban":"#bbbbaa","x":[]},
  "b_lanceiro":{"pele":"#eebb99","cab":"#222222","faixa":"#443322","t":"#665544","cinto":"#222222","calca":"#443322","ban":"#bbbbaa","x":["lanca"]},
  "b_marionete":{"pele":"#bb8855","cab":"#aa8866","faixa":null,"t":"#aa8866","cinto":"#554433","calca":"#886644","ban":"#ccbb99","x":[]},
  "b_marionetista":{"pele":"#eebb99","cab":"#442222","faixa":null,"t":"#553333","cinto":"#221111","calca":"#442222","ban":"#bbbbaa","x":["pergaminho"]},
  "b_medico":{"pele":"#eebb99","cab":"#332211","faixa":"#bbccbb","t":"#eeeeee","cinto":"#55aa66","calca":"#77aa88","ban":"#bbbbaa","x":[]},
  "b_pirata":{"pele":"#eebb99","cab":"#332211","faixa":"#cc3333","t":"#eeeeee","cinto":"#aa3333","calca":"#333344","ban":"#bbbbaa","x":["katana"]},
  "b_portoes":{"pele":"#eebb99","cab":"#111111","faixa":"#cc3333","t":"#eeeeee","cinto":"#aa2222","calca":"#333344","ban":"#bbbbaa","x":[]},
  "b_punhos":{"pele":"#eebb99","cab":"#332211","faixa":"#aa2222","t":"#dd7722","cinto":"#222222","calca":"#222222","ban":"#bbbbaa","x":[]},
  "b_raiton":{"pele":"#eebb99","cab":"#eeeeee","faixa":"#222233","t":"#333344","cinto":"#eecc55","calca":"#222233","ban":"#bbbbaa","x":[]},
  "b_rastreador":{"pele":"#eebb99","cab":"#665544","faixa":null,"t":"#775544","cinto":"#332211","calca":"#554433","ban":"#bbbbaa","x":["rosto:#665544"]},
  "b_ronin":{"pele":"#eebb99","cab":"#222222","faixa":"#444455","t":"#555566","cinto":"#222222","calca":"#444455","ban":"#bbbbaa","x":["palha","katana"]},
  "b_samurai":{"pele":"#eebb99","cab":"#555566","faixa":null,"t":"#444455","cinto":"#aa3322","calca":"#000000","ban":"#bbbbaa","x":["capacete:#444466","ombreiras:#444455","katana"]},
  "b_saqueador":{"pele":"#ccbb99","cab":"#eeddcc","faixa":null,"t":"#ccbb88","cinto":"#775544","calca":"#aa9977","ban":"#bbbbaa","x":["katana","rosto:#eeddcc"]},
  "b_selador":{"pele":"#eebb99","cab":"#444444","faixa":"#bbbbaa","t":"#ddddcc","cinto":"#aa3322","calca":"#bbbbaa","ban":"#bbbbaa","x":["pergaminho"]},
  "b_senhor":{"pele":"#eebb99","cab":"#111111","faixa":"#331111","t":"#442222","cinto":"#ccaa44","calca":"#000000","ban":"#bbbbaa","x":["ombreiras:#aa7755","katana"]},
  "b_sensor":{"pele":"#eebb99","cab":"#555555","faixa":"#99ccff","t":"#777788","cinto":"#333344","calca":"#555566","ban":"#bbbbaa","x":[]},
  "b_shuriken":{"pele":"#eebb99","cab":"#111111","faixa":"#112244","t":"#223355","cinto":"#111122","calca":"#112244","ban":"#bbbbaa","x":[]},
  "b_suiton":{"pele":"#eebb99","cab":"#112233","faixa":"#334466","t":"#446688","cinto":"#443322","calca":"#334466","ban":"#bbbbaa","x":[]},
  "b_tarjas":{"pele":"#eebb99","cab":"#221111","faixa":"#555566","t":"#666677","cinto":"#553322","calca":"#555566","ban":"#bbbbaa","x":[]},
  "inimigo0":{"pele":"#eebb99","cab":"#222222","faixa":"#333333","t":"#444455","cinto":"#222222","calca":"#333344","ban":"#bbbbaa","x":["rosto:#333344"]},
  "inimigo1":{"pele":"#eebb99","cab":"#443322","faixa":"#555544","t":"#666644","cinto":"#443322","calca":"#444433","ban":"#ddccbb","x":[]},
  "inimigo2":{"pele":"#eebb99","cab":"#331111","faixa":"#222222","t":"#772222","cinto":"#221111","calca":"#332222","ban":"#ccbbaa","x":["rosto:#441111"]},
  "inimigo3":{"pele":"#eebb99","cab":"#eeeeee","faixa":"#555566","t":"#bbbbcc","cinto":"#444455","calca":"#666677","ban":"#dddddd","x":[]},
  "npc_goro":{"pele":"#eebb99","cab":"#221111","faixa":"#333344","t":"#aa6633","cinto":"#332211","calca":"#774422","ban":"#bbbbaa","x":["espada"]},
  "npc_makeni":{"pele":"#eebb99","cab":"#332222","faixa":"#993333","t":"#bb5555","cinto":"#553322","calca":"#993333","ban":"#bbbbaa","x":["arco"]},
  "npc_maruzen":{"pele":"#eebb99","cab":"#443322","faixa":"#338866","t":"#55aa77","cinto":"#553322","calca":"#338866","ban":"#bbbbaa","x":["pergaminho"]},
  "npc_ren":{"pele":"#eebb99","cab":"#dddddd","faixa":"#558899","t":"#77aabb","cinto":"#333355","calca":"#558899","ban":"#bbbbaa","x":[]},
  "npc_toma":{"pele":"#eebb99","cab":"#111122","faixa":"#223388","t":"#3344aa","cinto":"#aa3322","calca":"#223388","ban":"#bbbbaa","x":["espada"]}};
const CORTES = [['curta', { topo: 'baguncado' }], ['curta', {}], ['cheia', { franja: 'lateral' }], ['curta', { franja: 'pontuda' }]];
const memo = new Map();
export const temBoneco = nome => nome in NINJAS || nome in LUTAS;
export function boneco(nome) {
  let b = memo.get(nome); if (b) return b;
  if (NINJAS[nome]) { const [corpo, conj, mais] = NINJAS[nome]; b = new Pixel(corpo); b.conjunto(conj); for (const k in mais) b.veste(k, mais[k]); }
  else { const o = LUTAS[nome]; if (!o) return null; b = new Pixel('adulto'); b.pele = o.pele; const h = [...nome].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), [base, mais] = CORTES[h % 4], careca = nome === 'b_marionete' || nome === 'b_guardiao';
    b.limpaCabelo(); if (!careca) { b.poeCabelo('base', base); for (const k in mais) b.poeCabelo(k, mais[k]); b.poeCabelo('tras', 'curta'); b.cabelo.cor = o.cab; }
    b.veste('blusa', { t: o.t, f: o.cinto }); b.veste('calca', { t: o.calca === '#000000' ? misto(o.t, '#000000', .45) : o.calca }); b.veste('canelas', { t: o.ban }); b.veste('ninja'); if (o.faixa) b.veste('testa', { t: o.faixa }); b.placa = 'sem';
    for (const x of o.x) { const [k, c] = x.split(':'); b.veste(k, c ? { t: c } : {}); } }
  b.muda(); memo.set(nome, b); return b;
}
export const NOMES = [...Object.keys(NINJAS), ...Object.keys(LUTAS)];
