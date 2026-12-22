// Movimentos próprios de quem lança, por jutsu. Cada linha: [movimento, instante em que solta (s), fim, preparo antes de soltar, quadro fixo].
// Fora desses trechos vale a pose que o próprio jutsu escolheu. Movimentos: empurra, ergue, chao, sopra, corta, arremessa, medita (desenhados em pixel.js).
import { ATOS } from './vfx.js';

Object.assign(ATOS, {
  // palmas para a frente
  raio: [['empurra', .1, 1.15]], repelir: [['empurra', .34, .9, .2]], prisao_agua: [['empurra', .3, 2.6, .3]], feixe_luz: [['empurra', .35, 1.6, .3]], shinra_linha: [['empurra', .55, 1.6, .5]], bansho: [['empurra', .06, .86, .06]], genkai_hakuri: [['empurra', 1.3, 3.4, .2]],
  // braços erguidos: o que cai do céu, brota ou enche o campo
  orbe: [['ergue', .14, .6, .14], ['arremessa', .72, 1.25, .12], ['parado', 1.25, 9, 0]], coluna: [['ergue', .4, 1.5, .35]], correnteza: [['ergue', .22, 1.2, .22]], barreira: [['ergue', .12, .95, .12]], meteoros: [['ergue', .4, 2.4, .3]], desastre: [['ergue', .4, 3.3, .35]], projetar: [['ergue', .14, .46, .14], ['arremessa', .58, 1.2, .12], ['parado', 1.2, 9, 0]],
  golem: [['ergue', .4, 3.9, .4]], piramide: [['ergue', .7, 1.7, .5]], prisao_areia: [['ergue', .8, 2.05, .3]], circo_laser: [['ergue', .6, 2.4, .35]], bijuudama: [['ergue', .3, 1.62, .3], ['empurra', 1.7, 2.7, .08]], emissario: [['ergue', 2.05, 3.7, .3]], vulcao: [['chao', .3, 1.25, .3], ['ergue', 1.4, 3.8, .15]],
  shinra_tensei: [['ergue', .7, 1.8, 0, 1]],
  // mão no chão
  lanca: [['chao', .2, 1.4, .2]], restringente: [['chao', .12, 1, .12]], tremor: [['chao', .08, 1, .08]], descarga: [['chao', .2, 1.4, .2]], montaria: [['chao', .15, 1, .15]], prisao_cristal: [['chao', .14, 1.2, .14]], naraka: [['chao', .22, 1.1, .22]], jiraiken_aberta: [['chao', .55, 1.25, 0]], forca_vapor: [['chao', 1.3, 1.9, .3]],
  // sopro
  sopro: [['sopra', .02, 1.25, .02]], venenoso: [['sopra', .02, 1.4, .02]], neblina: [['sopra', .1, 1.4, .1]], sopro_concentrado: [['sopra', .1, 1.5, .1]], neblina_acida: [['sopra', .1, 1.4, .1]], corrosao: [['sopra', .2, 1.3, .2]], disparo_chakra: [['sopra', .65, 1.3, .5]],
  // lâmina
  lamina_vento: [['corta', .2, .34, .1], ['corta', .44, .58, .1], ['corta', .68, 1.05, .1]],
  // arremesso
  inflamavel: [['arremessa', .02, .7, .02], ['parado', .7, 1.5, 0]], mina_explosiva: [['arremessa', .04, .8, .04]], ouro_reluzente: [['arremessa', .55, 1.15, .4]],
  // sentado em lótus
  purificar: [['medita', 0, 2.3, 0]], esfera_cristal: [['medita', 0, 3.1, 0]], levitar: [['medita', 0, 3.1, 0]],
});
