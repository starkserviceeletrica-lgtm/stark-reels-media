// Pedaços de cidade real que entram no jogo: de onde vêm, até onde vão e onde ficam no mundo.
import { inR } from './base.mjs';
const proj = (lon, lat) => { const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110574; return c => [(c[0] - lon) * kx, -(c[1] - lat) * ky]; };
export const AREAS = {
  // Marco Zero é a origem. Vai da Agamenon Magalhães até a segunda metade de Boa Viagem, tudo 1 para 1
  recife: { src: 'centro+pina+bv', P: proj(-34.8711, -8.0631), mask: [[-1180, -2550], [1700, -2550], [1700, 6000], [-3330, 6000], [-3330, 2090], [-2770, 2050], [-2730, 1500], [-2720, 1150], [-2870, 830], [-2970, 600], [-3070, 280], [-3075, -700], [-3080, -880], [-2930, -1115], [-2760, -1345], [-2500, -1625], [-2180, -2075], [-1820, -2295], [-1560, -2435]], off: [3300, -1300] },
  // Vitória por etapas: primeiro o miolo da cidade (Matriz, colégio, Mariana Amália, Silva Jardim, Livramento)
  vitoria: { src: 'vitoria', P: proj(-35.2935, -8.1185), mask: [[-700, -720], [620, -720], [620, 20], [520, 110], [350, 140], [230, 150], [130, 215], [60, 300], [-20, 375], [-58, 440], [-62, 530], [-262, 530], [-262, 440], [-700, 440]], off: [-1752, 560], morro: 1, saidas: { vitL: [-1132, -80], vitO: [-2452, 496], vitS: [-1812, 1040], vitN: [-1713, -160] } },
  // Jussaral (distrito do Cabo): o miolo do povoado, da estrada PE-37 até a igreja de São José e a escola, no meio do canavial
  jussaral: { src: 'jucaral', P: proj(-35.2285, -8.2145), mask: [[-92, -325], [60, -325], [62, -255], [150, -190], [150, -60], [112, -40], [112, 88], [10, 112], [-60, 128], [-128, 182], [-112, 312], [-330, 312], [-330, 180], [-302, 120], [-290, 55], [-215, 0], [-145, -70], [-112, -170]], off: [-572, 500], morro: 1, base: 306, pedra: 1, barro: 1, asfalto: /pe-?0?37|estrada para/i, abre: 3.9, larg: { secondary: 3.6, tertiary: 3.4, unclassified: 3, residential: 3, living_street: 2.7, unknown: 2.5, service: 2, track: 1.9 }, jeito: { telha: .9, plati: .5, comercio: .06, colonial: .03 }, saidas: { jusN: [-597, 175], jusL: [-422, 410], jusS: [-721, 812] } },
  olinda: { src: 'olinda', P: proj(-34.8500, -8.0135), mask: [[-560, -560], [640, -560], [640, 560], [-560, 560]], off: [4000, -4480], morro: 1 },
};
export const dentro = A => (x, y) => inR(x, y, A.mask);
// bairro de cada ponto do Recife (metros a partir do Marco Zero)
export const ZR = [
  ['antigo', [[-420, 470], [-440, 60], [-330, -420], [-260, -1100], [-130, -1500], [300, -2060], [620, -2060], [520, -800], [320, -300], [120, 100], [-130, 560]]],
  ['santo', [[-1010, 240], [-1090, -60], [-940, -330], [-800, -480], [-560, -470], [-520, 200], [-430, 520], [-560, 900], [-900, 1130], [-1500, 1180], [-1680, 900], [-1500, 420], [-1250, 240]]],
  ['teimosa', [[-560, 1560], [-460, 1700], [-1000, 2820], [-1290, 2800], [-1430, 2350]]],
  ['pina', [[-1430, 2350], [-2100, 2200], [-3000, 2300], [-3000, 3000], [-2300, 3000], [-1850, 3700], [-1640, 3700], [-1200, 2830], [-1290, 2800]]],
  ['orla', [[-1200, 2830], [-980, 2860], [-1150, 3900], [-1700, 4900], [-2500, 6100], [-2760, 6100], [-2080, 5000], [-1560, 4000], [-1400, 3300]]],
  ['bv', [[-1640, 3700], [-1850, 3700], [-2100, 4400], [-2500, 4900], [-3400, 5000], [-3400, 6100], [-2600, 6100], [-1560, 4000], [-1500, 3600]]]];
export const zonaRecife = (x, y) => { for (const [k, p] of ZR) if (inR(x, y, p)) return k; return 'boavista'; };
