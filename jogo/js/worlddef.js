// Definição do mundo de MARÉ ALTA: um Recife de jogo, com o Capibaribe, as ilhas do centro, Boa Viagem, Olinda e o interior perto.
// Tudo é determinístico: o jogo, o worker e as ferramentas chegam sempre no mesmo mapa.
import { PI, TAU, clamp, lerp, sstep, hash01, hash32, Rng, noise2, fbm2, ridge2, segDist, inPoly, polySD, catmull, hyp } from './util.js';
import { REAL, naReal, realNos, realRuas, realCasas, bairroReal, VIA } from './real.js';
export { REAL, naReal };

export const W = { SIZE: 12288, HALF: 6144, CH: 128, NC: 96, CITY_Y: 5, HG: 4, HN: 3073, CURB: .16 };
// número de um pedaço de 128 m: coluna * 128 + linha
export const chave = (cx, cz) => cx * 128 + cz;
export const NX = 14, NZ = 19;

// ---------------------------------------------------------------- litoral
export const coastX = z => 1560 + 46 * Math.sin(z / 520) + 24 * Math.sin(z / 215 + 1);
// porto do Recife ao norte (cais reto), praia ao sul
const litoral = z => coastX(z) - 26 * sstep(110, -10, z);
const eastCoast = []; for (let z = -900; z <= 1300; z += 110) eastCoast.push([litoral(z), z]);
export const MAIN = catmull([[1640, -1540], [1930, -1330], [1740, -1110], [1560, -1010], ...eastCoast, [1640, 1400], [1800, 1500], [1740, 1840], [1300, 1960], [820, 1985], [470, 2050], [200, 2240], [-120, 2340], [-520, 2420], [-1000, 2560], [-1400, 2900], [-1620, 3500], [-1740, 4400], [-1960, 5300], [-2200, 6400], [-2400, 7600], [-6000, 8400], [-9000, 7600], [-9400, 0], [-9000, -7600], [-6000, -8400], [-1800, -7600], [-1620, -6400], [-1380, -5200], [-1120, -4200], [-960, -3400], [-760, -2820], [-300, -2490], [220, -2360], [720, -2150], [1120, -1910], [1420, -1710]], 60, true);
// Fernando de Noronha, em mar aberto
export const CORAL = catmull([[2150, 160], [2420, 60], [2660, 200], [2740, 470], [2640, 760], [2380, 860], [2160, 740], [2060, 470]], 50, true);
export const PICOS = [[2392, 456, 74, 104], [2070, 905, 36, 50], [2122, 938, 30, 42]];
export const ILHOTAS = [[2280, -1920, 150, 26], [2520, 1780, 120, 16], [-300, 2860, 110, 12]];
// distância até o litoral: longe dele basta uma malha grossa, perto a conta é exata
let MG = null; const MP = 128, MN = 112, M0 = -MP * MN / 2;
export function mainSD(x, z) { if (!MG) { MG = new Float32Array((MN + 1) * (MN + 1)); for (let j = 0; j <= MN; j++) for (let i = 0; i <= MN; i++) MG[j * (MN + 1) + i] = polySD(M0 + i * MP, M0 + j * MP, MAIN); } const u = clamp((x - M0) / MP, 0, MN - .001), v = clamp((z - M0) / MP, 0, MN - .001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * (MN + 1) + i, d = (MG[q] * (1 - a) + MG[q + 1] * a) * (1 - b) + (MG[q + MN + 1] * (1 - a) + MG[q + MN + 2] * a) * b; return Math.abs(d) > 260 ? d : polySD(x, z, MAIN); }
// Capibaribe (chega ao centro pelo oeste) e o rio do sul, cheio de mangue
export const RIOS = [
  { p: catmull([[-1633, -1398], [-1480, -1370], [-1290, -1240], [-1120, -1130], [-1010, -1010], [-880, -800], [-720, -600], [-560, -400], [-450, -190], [-330, -20], [-210, 24], [-60, 22]], 30), w0: 9, w1: 49, y0: 26, y1: -3.4 },
  { p: catmull([[-560, 1170], [-440, 1260], [-330, 1400], [-60, 1700], [60, 2020], [40, 2300], [60, 2560]], 30), w0: 9, w1: 62, y0: 7, y1: -4.2 }];
export const RIVER = RIOS.flatMap(r => r.p);
// molhe de pedra na frente do porto: vai do Pina até o Parque das Esculturas e segue até o farolete
export const MOLHE = catmull([[1530, 100], [1612, 74], [1692, 18], [1755, -76], [1788, -190], [1800, -316], [1799, -480], [1786, -680], [1752, -880]], 24);
export const ESCULT = { x: 1800, z: -316, w: 36, l: 226 };
export const AIRPORT = { x: -900, z: 1880, yaw: .16, hw: 640, hd: 230, y: 7 };
export const PORT = { x0: 620, x1: 1690, z0: 1470, z1: 1900, y: 4 };
export const FAVELA = { x: 330, z: -1330, r: 330, h: 118 };

// ---------------------------------------------------------------- malha urbana
export const AVC = new Set([0, 4, 8, 10, 13]), AVR = new Set([0, 5, 8, 14, 18]);
// Zonas (colunas 0..12, linhas 0..17). ~ água, m mangue, V Recife Antigo e São José, X Marco Zero, J Praça do Arsenal, A Praça da República,
// u Rua da Aurora, C centro, K comércio, H beira-mar de Boa Viagem, h torres da segunda quadra, R residencial, S casas, I galpões; as outras são lugares únicos
export const Z = [
  'SSRKKu~AC~VVV',
  'SQRKKu~CC~VJV',
  'SSREKu~CB~VVY',
  'RSPKKu~CC~VVV',
  'RSDUKu~NC~VVX',
  'RRKKKu~VC~VVX',
  'SRKGKu~VT~VNV',
  '~~~~~~~~~~~~~',
  'RRIIKmmmKKhFH',
  'SRILImmmMKhHH',
  'SSRIIRRKKhGHH',
  'SGROIRRKKhhHH',
  'SSRRKREKGhhNH',
  'SSSRKRRKKhhHH',
  'SQSRKKRKKhhHH',
  'IISRRKRRKhGHF',
  'IIIIRKGRKhhHQ',
  'IWIIIRKRRKhHH'];
export const cel = (i, j) => i < 0 || j < 0 || i >= NX - 1 || j >= NZ - 1 ? '' : Z[j][i];
export const molhada = (i, j) => { const c = cel(i, j); return c === '~' || c === 'm'; };
const colF = [0]; { const r = new Rng(77); for (let i = 1; i < NX; i++) colF.push(colF[i - 1] + r.f(.86, 1.16)); for (let i = 1; i < NX; i++) colF[i] /= colF[NX - 1]; colF[NX - 1] = 1; }
const rowZ = [-900]; { const r = new Rng(91); for (let j = 1; j < NZ; j++) rowZ.push(rowZ[j - 1] + r.f(112, 132)); }
export const CITY_Z0 = rowZ[0], CITY_Z1 = rowZ[NZ - 1];
export const nodeId = (i, j) => j * NX + i;
export const nodes = [], edges = [];
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const z0 = rowZ[j], xw = -130 + 70 * Math.sin(z0 / 760 + .4), xe = coastX(z0) - 84, t = colF[i];
  const x = lerp(xw, xe, t) + 16 * Math.sin(z0 / 300 + i * .9) * Math.sin(t * PI), z = z0 + 24 * Math.sin(x / 390 + .5) + 7 * Math.sin(x / 130 + j);
  nodes.push({ id: nodes.length, x, z, y: W.CITY_Y, e: [], city: true, i, j });
}
// tipos de via: meia largura, calçada, faixas por sentido [deslocamentos], velocidade
export const RT = {
  rua: { h: 5.7, sw: 3.4, lanes: [1.75], v: 11, park: 1, id: 0 },
  avenida: { h: 8.6, sw: 4.6, lanes: [3, 6.4], v: 16, med: 1, id: 1 },
  rodovia: { h: 5.2, sw: 0, lanes: [1.95], v: 24, id: 2 },
  terra: { h: 3.4, sw: 0, lanes: [1.6], v: 11, id: 3 },
  ponte: { h: 5.8, sw: 0, lanes: [2.1], v: 22, id: 4 },
  pista: { h: 15, sw: 0, lanes: [], v: 0, id: 5 },
};
function addEdge(a, b, type, pts, extra = {}) {
  const e = { id: edges.length, a, b, type, t: RT[type], pts, ...extra };
  edges.push(e); nodes[a].e.push(e.id); nodes[b].e.push(e.id); return e;
}
// ruas da malha. Entre duas células de água só ficam as pontes escolhidas; o resto vira rio aberto
export const GH = [], GV = []; const PH = new Set([0, 3, 5, 7, 8]), PV = new Set([0, 2, 4, 8, 10]);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const a = nodeId(i, j), A = nodes[a], liga = (b, t, pc) => addEdge(a, b, t, [[A.x, A.y, A.z], [nodes[b].x, nodes[b].y, nodes[b].z]], { city: true, pc });
  if (i < NX - 1) { const n = j ? molhada(i, j - 1) : cel(i, 0) === '~', s = molhada(i, j), g = n && s, mm = cel(i, j - 1) === 'm' && cel(i, j) === 'm'; if (!g || PH.has(j) && !mm) GH[a] = liga(nodeId(i + 1, j), AVR.has(j) ? 'avenida' : 'rua', g ? 1 : 0); }
  if (j < NZ - 1) { const w = i ? molhada(i - 1, j) : j === 7, e = i < NX - 1 ? molhada(i, j) : j === 7, g = w && e, mm = cel(i - 1, j) === 'm' && cel(i, j) === 'm'; if (!g || PV.has(i) && !mm) GV[a] = liga(nodeId(i, j + 1), AVC.has(i) ? 'avenida' : 'rua', g ? 1 : 0); }
}
export const N_CITY_EDGES = edges.length;
// ---- fora da cidade: nós nomeados e traçados
const X = {}; const nn = (k, x, z) => { X[k] = nodes.length; nodes.push({ id: nodes.length, x, z, y: 0, e: [], name: k }); };
nn('serraS', -5266, 3350); nn('trevo', -900, 1130); nn('aero', -530, 1560); nn('mirante', -5250, 4350); nn('dunas', -260, -2140);
nn('norte', 560, -1880); nn('farol', 1400, -1390); nn('porto1', 640, 1610); nn('porto2', 1290, 1590); nn('coral1', 2170, 470); nn('coral2', 2480, 330); nn('coral3', 2440, 640); nn('laje', 300, -1330);
nn('foz', -250, 2060); nn('serraN', -4550, 4800); nn('brO', -5450, 2420); nn('trevoN', -1500, -2100); nn('farolT', 1772, -1330); nn('molhe', 1790, -196); nn('ol1', 1508, -1296); nn('ol2', 1622, -1262); nn('ol3', 1664, -1370); nn('ol4', 1528, -1420); nn('cais', 2110, 610); nn('trevoJ', -820, -230); nn('trevoS', -400, 903);
export const NAMED = X;
export const OUT = [
  // da capital até Vitória de Santo Antão (as pontas vit*, jus* e pir* são ruas de verdade, ver real.js)
  [nodeId(0, 5), 'trevoJ', 'rodovia', [[-330, -300], [-560, -330]], { nm: 'BR-232' }], ['trevoJ', 'vitL', 'rodovia', [[-1010, -150], [-1300, -130], [-1520, -122]], { nm: 'Estrada Velha de Vitória' }],
  [nodeId(0, 14), 'trevoS', 'rodovia', [[-280, 860]]], ['trevoS', 'trevo', 'rodovia', [[-480, 930], [-700, 1040]]],
  // PE-37: sai da BR-232, atravessa o canavial e passa por Jussaral; no fim da rua da igreja tem a estrada de barro
  ['trevoJ', 'jusN', 'rodovia', [[-856, -120], [-770, -30], [-690, 40], [-618, 104]], { nm: 'PE-37' }], ['jusL', 'trevoS', 'rodovia', [[-392, 424], [-372, 520], [-372, 640], [-388, 780]], { nm: 'PE-37' }],
  ['jusS', 'trevo', 'terra', [[-742, 890], [-800, 985], [-868, 1062]]],
  // BR-232: passa no sul de Vitória, segue para o oeste e sobe a Serra das Russas
  ['trevo', 'vitBL', 'rodovia', [[-1130, 1165], [-1380, 1160]], { nm: 'BR-232' }], ['vitBO', 'brO', 'rodovia', [[-4150, 2660], [-4650, 2690], [-5100, 2560]], { nm: 'BR-232' }], ['brO', 'serraS', 'rodovia', [[-5560, 2700], [-5440, 3040]], { nm: 'BR-232' }],
  ['vitO', 'brO', 'rodovia', [[-6010, 640], [-6030, 1080], [-5930, 1600], [-5700, 2080]]],
  ['trevo', 'aero', 'rodovia', [[-860, 1290], [-710, 1440]]], ['vitSE', 'aero', 'rodovia', [[-1796, 1822], [-1668, 1742], [-1560, 1612], [-1380, 1530], [-1000, 1490], [-760, 1500]]],
  // serra: as curvas até o mirante e a descida pelo outro lado
  ['serraS', 'mirante', 'rodovia', [[-5250, 3440], [-5070, 3520], [-4920, 3660], [-5110, 3790], [-5340, 3870], [-5250, 4030], [-5050, 4120], [-5110, 4260]]],
  ['mirante', 'serraN', 'rodovia', [[-5370, 4500], [-5250, 4660], [-5000, 4640], [-4800, 4740]]],
  ['serraN', 'vitSE', 'rodovia', [[-4180, 4920], [-3700, 4720], [-3250, 4180], [-2860, 3500], [-2480, 2800], [-2120, 2180]]],
  // estrada de Pirituba: sai de Maués, atravessa os morros de cana, passa pelo povoado e volta pela mata do norte
  ['vitP', 'pirS', 'rodovia', [[-6030, 60], [-6036, -280], [-5900, -720], [-5620, -1160], [-5360, -1660], [-5040, -2120], [-4600, -2500], [-4250, -2820]], { nm: 'PE-054' }],
  ['pirN', 'trevoN', 'rodovia', [[-5620, -4840], [-5260, -5400], [-4400, -5520], [-3450, -5120], [-2680, -4380], [-2180, -3480], [-1740, -2700]], { nm: 'PE-054' }],
  ['vitN', 'trevoN', 'rodovia', [[-2090, -1450], [-1940, -1760], [-1700, -1990]]], ['trevoN', 'dunas', 'rodovia', [[-1150, -2190], [-780, -2060], [-520, -2070]]],
  ['dunas', 'norte', 'rodovia', [[0, -2110], [280, -2010]]],
  ['norte', 'farol', 'rodovia', [[840, -1800], [1080, -1620], [1260, -1440]]],
  ['farol', nodeId(12, 0), 'rodovia', [[1420, -1260], [1392, -1090]]],
  // Olinda: ladeiras em volta do Alto da Sé
  ['farol', 'ol1', 'rua', [[1452, -1340]], { morro: true, old: 1 }], ['ol1', 'ol2', 'rua', [[1566, -1268]], { morro: true, old: 1 }], ['ol2', 'ol3', 'rua', [[1664, -1310]], { morro: true, old: 1 }], ['ol3', 'ol4', 'rua', [[1600, -1418]], { morro: true, old: 1 }], ['ol4', 'farol', 'rua', [[1460, -1424]], { morro: true, old: 1 }], ['ol1', 'ol4', 'rua', [[1524, -1360]], { morro: true, old: 1 }],
  ['ol3', 'farolT', 'terra', [[1720, -1364]]],
  [nodeId(13, 8), 'molhe', 'terra', [[1560, 90], [1614, 73], [1692, 18], [1755, -76], [1784, -160]], { nosw: true }],
  [nodeId(4, 0), 'laje', 'rua', [[350, -1000], [470, -1090], [560, -1180], [470, -1250], [300, -1200], [190, -1240], [170, -1330], [230, -1400]], { morro: true }],
  ['laje', 'norte', 'rodovia', [[380, -1420], [330, -1530], [460, -1680]]],
  [nodeId(4, 18), 'porto1', 'avenida', [[480, 1440]], { nosw: true }],
  ['porto1', 'porto2', 'avenida', [[860, 1660], [1090, 1650]], { nosw: true }],
  ['porto2', nodeId(10, 18), 'avenida', [[1240, 1460]], { nosw: true }],
  ['coral1', 'coral2', 'rua', [[2220, 340], [2340, 270]], { nosw: true }],
  ['coral1', 'cais', 'terra', [[2140, 540]]],
  ['coral2', 'coral3', 'rua', [[2600, 380], [2600, 560]], { nosw: true }],
  ['coral3', 'coral1', 'rua', [[2310, 640], [2200, 580]], { nosw: true }],
  ['aero', 'foz', 'rodovia', [[-400, 1540], [-270, 1590], [-190, 1720], [-184, 1880], [-214, 1980]]],
  ['foz', 'porto1', 'rodovia', [[60, 1960], [300, 1830], [500, 1690]]],
];
// ---- vértices do contorno urbano (para achatar o terreno)
export const CITY_POLY = []; { const o = 15;
  for (let i = 0; i < NX; i++) { const n = nodes[nodeId(i, 0)]; CITY_POLY.push([n.x, n.z - o]); }
  for (let j = 0; j < NZ; j++) { const n = nodes[nodeId(NX - 1, j)]; CITY_POLY.push([n.x + o + 5, n.z]); }
  for (let i = NX - 1; i >= 0; i--) { const n = nodes[nodeId(i, NZ - 1)]; CITY_POLY.push([n.x, n.z + o]); }
  for (let j = NZ - 1; j >= 0; j--) { const n = nodes[nodeId(0, j)]; CITY_POLY.push([n.x - o, n.z]); }
}
// último lado da malha: x da avenida da beira em cada z, e inclinação
export function leste(z) { let j = 0; while (j < NZ - 2 && nodes[nodeId(NX - 1, j + 1)].z < z) j++; const a = nodes[nodeId(NX - 1, j)], b = nodes[nodeId(NX - 1, j + 1)], s = (b.x - a.x) / (b.z - a.z); return { x: a.x + s * clamp(z - a.z, -40, b.z - a.z + 40), s }; }
export const beira = z => { const l = leste(z); return l.x + RT.avenida.h * Math.sqrt(1 + l.s * l.s) - .05; };
// cais do porto: [z, x do meio-fio, x da borda da água]; a praça do Marco Zero avança sobre a bacia
export const MZ = (() => { const n = nodes[nodeId(NX - 1, 5)]; return { x: n.x + 60, z: n.z, r: 43, b: 56 }; })();
export const CAIS = (() => { const z0 = nodes[nodeId(NX - 1, 0)].z - 13, z1 = nodes[nodeId(NX - 1, 7)].z + 13, L = new Set([z0, z1]); for (let z = Math.ceil(z0 / 12) * 12; z < z1; z += 12) L.add(z); for (let j = 0; j < 8; j++) L.add(nodes[nodeId(NX - 1, j)].z); const P = [...L].sort((a, b) => a - b).filter(z => Math.abs(Math.abs(z - MZ.z) - MZ.b) > 2), o = []; for (const z of [...P, MZ.z - MZ.b, MZ.z + MZ.b].sort((a, b) => a - b)) { const x = beira(z), n = x + 43, g = MZ.x + 50, k = z - MZ.z; if (Math.abs(k + MZ.b) < .01) o.push([z, x, n], [z, x, g]); else if (Math.abs(k - MZ.b) < .01) o.push([z, x, g], [z, x, n]); else o.push([z, x, Math.abs(k) < MZ.b ? g : n]); } return o; })();
export const CAIS_P = [...CAIS.map(q => [q[2], q[0]]), ...CAIS.slice().reverse().map(q => [q[1] - 30, q[0]])];
export function caisX(z) { let i = 1; while (i < CAIS.length - 1 && CAIS[i][0] < z) i++; const a = CAIS[i - 1], b = CAIS[i], t = b[0] - a[0] < .01 ? 1 : clamp((z - a[0]) / (b[0] - a[0])); return lerp(a[2], b[2], t); }
const molheX = z => { for (let i = 1; i < MOLHE.length; i++) if (MOLHE[i][1] <= z) { const a = MOLHE[i - 1], b = MOLHE[i]; return lerp(b[0], a[0], clamp((z - b[1]) / (a[1] - b[1]))); } return MOLHE[MOLHE.length - 1][0]; };
export function molheSD(x, z) { if (x < 1480 || x > 1850 || z < -930 || z > 150) return 1e3; let d = 1e9; for (let i = 1; i < MOLHE.length; i++) d = Math.min(d, segDist(x, z, MOLHE[i - 1][0], MOLHE[i - 1][1], MOLHE[i][0], MOLHE[i][1])[0]); const e = Math.abs(z - ESCULT.z) - ESCULT.l / 2; return Math.min(d - 8.5, Math.max(Math.abs(x - ESCULT.x) - ESCULT.w / 2, e)); }
// fileira de arrecifes na frente da praia: aparece na maré, com passagens
export const recifeX = z => coastX(z) + 64 + 9 * Math.sin(z / 83);
export function recife(x, z) { if (z < 200 || z > 1300) return -99; const d = Math.abs(x - recifeX(z) - 5 * noise2(x / 9, z / 9, 72)), g = sstep(.46, .30, noise2(z / 74, 3.3, 71)) * sstep(200, 250, z) * sstep(1300, 1240, z); return g < .02 || d > 11 ? -99 : lerp(-3, .42 + .35 * noise2(x / 5, z / 5, 73), g * sstep(11, 4, d)); }
// canal que fecha as ilhas pelo norte
const linN = x => W_N(x); function W_N(x) { return rowZ[0] + 24 * Math.sin(x / 390 + .5) + 7 * Math.sin(x / 130); }
export const CANAL = (() => { const o = []; for (let x = nodes[nodeId(6, 0)].x + 40; x < 1600; x += 40) o.push([x, linN(x) - 72]); return o; })();
// contorno da água em cada célula molhada. passo: recuo das margens; onde não há rua (ou há ponte) a água segue
export const RIO_C = []; for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { if (!molhada(i, j)) continue;
  const N = [nodes[nodeId(i, j)], nodes[nodeId(i + 1, j)], nodes[nodeId(i + 1, j + 1)], nodes[nodeId(i, j + 1)]], E = [GH[nodeId(i, j)], GV[nodeId(i + 1, j)], GH[nodeId(i, j + 1)], GV[nodeId(i, j)]];
  const tipo = E.map(e => !e ? 0 : e.pc ? 2 : 1), fora = [j === 0 ? -80 : -2, i === NX - 2 ? -100 : -2, -2, i === 0 ? -80 : -2];
  const mk = f => { const L = N.map((a, k) => { const b = N[(k + 1) % 4], l = hyp(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / l, dz = (b.z - a.z) / l, o = f(k); return [a.x - dz * o, a.z + dx * o, dx, dz]; }); return L.map((b, k) => { const a = L[(k + 3) % 4], c = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / c; return [a[0] + a[2] * t, a[1] + a[3] * t]; }); };
  RIO_C.push({ i, j, tipo, E, m: Z[j][i] === 'm', bed: mk(k => tipo[k] === 1 ? E[k].t.h + E[k].t.sw : fora[k]), lim: mk(k => tipo[k] ? E[k].t.h + E[k].t.sw : -.5) }); }
export const rioEm = (x, z) => { for (const c of RIO_C) if (inPoly(x, z, c.lim)) return c; return null; };
export const inCity = (x, z) => x > -240 && x < 1560 && z > CITY_Z0 - 60 && z < CITY_Z1 + 60 && inPoly(x, z, CITY_POLY);

// matas e pastos marcados pelas fotos: [x, z, raio, quanto tem de mata]
export const MATAS = [[-3080, -3780, 330, .96], [-2990, -3960, 260, .96], [-3420, -4010, 150, .02]];
// serros em volta de Vitória: [altura, largura para cada lado, pontos da crista]; ficam longe das estradas
export const SERROS = [[176, 400, [[-1790, 2600], [-1850, 2950], [-2060, 3420], [-1960, 3850]]], [140, 470, [[-2880, 2960], [-3330, 3170], [-3680, 3050], [-4060, 3420]]], [92, 300, [[-1240, 190], [-1150, 480], [-1230, 860]]], [118, 400, [[-1260, -540], [-1100, -830], [-1220, -1200], [-1060, -1640]]], [112, 470, [[-2640, -1990], [-3150, -1790], [-3560, -2050], [-4180, -1790]]], [70, 260, [[-5080, 2960], [-4700, 3080]]], [190, 800, [[-7300, -2600], [-7000, -300]]], [210, 850, [[-7100, 300], [-7500, 2500]]]];
// ---------------------------------------------------------------- relevo bruto (antes da erosão e das estradas)
// morros de pedra de Noronha: paredões quase em pé
function pico(x, z, h) { for (const [px, pz, r, a] of PICOS) { const d = hyp(x - px, z - pz) * (1 + .22 * noise2((x - px) / 26, (z - pz) / 26, 64)) / r; if (d < 1.25) h = Math.max(h, h * .5 + a * sstep(1.2, .22, d) ** 1.35 * (.88 + .22 * ridge2(x / 38, z / 38, 3, 65))); } return h; }
function serra(x, z) {
  const m1 = Math.exp(-(((x + 1700) / 660) ** 2 + ((z + 1230) / 620) ** 2) * 1.15), m2 = Math.exp(-(((x + 1050) / 420) ** 2 + ((z + 1500) / 380) ** 2) * 1.2), m3 = Math.exp(-(((x + 2150) / 420) ** 2 + ((z + 640) / 380) ** 2) * 1.25);
  const wx = x + 90 * noise2(x / 330, z / 330, 41), wz = z + 90 * noise2(x / 330, z / 330, 42);
  const rd = ridge2(wx / 760, wz / 760, 3, 30), rd2 = ridge2(wx / 420, wz / 420, 3, 33);
  const mt = m1 * (95 + 105 * rd + 16 * rd2) + m2 * (45 + 52 * rd2) + m3 * (26 + 40 * rd2); /* serra baixa e verde, como a da zona da mata */
  return mt;
}
export function serro(x, z) { let m = 0, X = 0, Z = 0; for (const [hh, rr, P] of SERROS) { let d = 1e9; if (x < P.x0 - rr * 1.5) continue; if (!P.x0) { P.x0 = Math.min(...P.map(p => p[0])); P.x1 = Math.max(...P.map(p => p[0])); P.z0 = Math.min(...P.map(p => p[1])); P.z1 = Math.max(...P.map(p => p[1])); } if (x < P.x0 - rr * 1.5 || x > P.x1 + rr * 1.5 || z < P.z0 - rr * 1.5 || z > P.z1 + rr * 1.5) continue; if (!X) { X = x + 120 * noise2(x / 380, z / 380, 71) + 34 * noise2(x / 120, z / 120, 73); Z = z + 120 * noise2(x / 380, z / 380, 74) + 34 * noise2(x / 120, z / 120, 75); } for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, u = clamp(((X - ax) * dx + (Z - az) * dz) / (dx * dx + dz * dz)); d = Math.min(d, hyp(ax + dx * u - X, az + dz * u - Z)); } const e = d / rr; if (e < 1) { const b = .5 + .5 * Math.cos(e * PI); m = Math.max(m, hh * b * lerp(.3 + .8 * ridge2(X / 640, Z / 640, 3, 72), .92, b * b * .45)); } } return m; }
export function rawHeight(x, z) {
  const wild = 1 - sstep(-1150, -980, z) * (1 - sstep(1330, 1500, z)) * sstep(900, 1200, x);
  const nC = (fbm2(x / 210, z / 210, 4, 5) * 62 + fbm2(x / 60, z / 60, 2, 6) * 9) * wild;
  let sd = mainSD(x, z) + nC * (x > 560 && z > 1400 ? .25 : 1);
  let isl = 0;
  const s2 = polySD(x, z, CORAL) + fbm2(x / 130, z / 130, 3, 8) * 34; if (s2 < sd) { sd = s2; isl = 1; }
  for (const [ix, iz, r] of ILHOTAS) { const s = hyp(x - ix, z - iz) - r + fbm2(x / 80, z / 80, 3, 9) * 60; if (s < sd) { sd = s; isl = 2; } }
  if (sd > 0) return Math.max(recife(x, z), pico(x, z, -Math.min(30, sd * .045 + Math.max(0, sd - 90) * .09) - .15));
  const t = -sd;
  let h = t < 42 ? t * .085 : 3.57 + (t - 42) * .012; h = Math.min(h, 6 + t * .002);
  if (isl === 1) { h += sstep(60, 240, t) * (9 + 9 * fbm2(x / 120, z / 120, 3, 12)) * (1 - .5 * sstep(260, 120, hyp(x - 2230, z - 480))); return pico(x, z, h); }
  if (isl === 2) return h + sstep(8, 70, t) * (18 + 26 * ridge2(x / 120, z / 120, 4, 13));
  // campo ondulado
  const rur = sstep(-200, -600, x) + sstep(-1000, -1300, z) * .6;
  h += clamp(rur) * sstep(60, 420, t) * (9 + 17 * fbm2(x / 420, z / 420, 4, 21) + 5 * fbm2(x / 110, z / 110, 3, 22));
  // interior: morros maiores entre Vitória e Pirituba e para o sul
  if (x < -1500) h += sstep(-1500, -2600, x) * (10 + 40 * ridge2(x / 980, z / 980, 3, 24) * (.6 + .4 * noise2(x / 1500, z / 1500, 25))) * sstep(60, 500, t);
  // morros verdes em volta de Vitória, como na foto de drone: a cidade fica num fundo de vale
  if (x < -640) h += serro(x, z) * sstep(30, 260, t);
  // Serra das Russas, no oeste (o mesmo maciço de antes, espelhado: xs, zs são as coordenadas dele)
  if (x < -3000 && z > 2000) { const xs = x + 3550, zs = 3020 - z; h += serra(xs, zs) * sstep(20, 380, t); }
  // morro da vila
  const fd = hyp(x - FAVELA.x, (z - FAVELA.z) * 1.06) / FAVELA.r, fn = 1 + .12 * noise2(x / 120, z / 120, 51);
  h += FAVELA.h * Math.exp(-((fd * fn) ** 2) * 1.55) * sstep(-880, -1050, z);
  // morros de cana entre o litoral e Jussaral: é o que esconde a capital de quem está no povoado
  if (x > -480 && x < -60 && z > 60 && z < 860) { let e = 1e9; for (const [ax, az, bx, bz, hh, rr] of [[-262, 236, -222, 420, 52, 122], [-222, 420, -238, 640, 60, 128]]) { const dx = bx - ax, dz = bz - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = hyp(ax + dx * u - x, az + dz * u - z) / rr * (1 + .16 * noise2(x / 90, z / 90, 53)); e = Math.min(e, d + (60 - hh) / 120); } h += e < 1 ? 60 * (.5 + .5 * Math.cos(e * PI)) * (.9 + .2 * noise2(x / 55, z / 55, 54)) : 0; }
  // ponta do farol (falésia)
  const hd = hyp(x - 1690, (z + 1330) * 1.15); h += sstep(16, 60, t) * 40 * Math.exp(-((hd / 250) ** 2));
  // dunas e lagoas
  const du = Math.exp(-(((x + 330) / 560) ** 2 + ((z + 2260) / 190) ** 2) * 1.3);
  if (du > .04) { const p = (x * .8 + z * .6) / 92 + 1.1 * noise2(x / 170, z / 170, 61), f = p - Math.floor(p), s = f < .72 ? f / .72 : (1 - f) / .28; h = lerp(h, 2.2 + 13 * s * s * (3 - 2 * s) * (.55 + .6 * noise2(x / 130, z / 130, 62)) - 4.6 * sstep(.12, .5, noise2(x / 150 + 9, z / 90, 63)), sstep(.04, .4, du) * sstep(10, 60, t)); }
  return h;
}
export function flatten(x, z, h) { // cidade, aeroporto, porto
  const cs = polySD(x, z, CITY_POLY); if (cs < 70) h = lerp(W.CITY_Y - .45, h, sstep(4, 70, cs));
  const c = Math.cos(AIRPORT.yaw), s = Math.sin(AIRPORT.yaw), dx = x - AIRPORT.x, dz = z - AIRPORT.z, u = dx * c - dz * s, v = dx * s + dz * c;
  const da = Math.max(Math.abs(u) - AIRPORT.hw, Math.abs(v) - AIRPORT.hd); if (da < 160) h = lerp(AIRPORT.y, h, sstep(0, 160, da));
  // rio, canal, cais, bacia do porto e molhe
  if (cs < 130) { for (const q of RIO_C) { const d = polySD(x, z, q.bed); if (d < 4) h = Math.min(h, lerp(q.m ? -.35 + .75 * noise2(x / 15, z / 15, 81) - 1.6 * sstep(.62, .9, 1 - Math.abs(noise2(x / 46, z / 46, 82))) : -3.4 + .4 * noise2(x / 20, z / 20, 83), h, sstep(-.5, 3.6, d))); } }
  if (z < -880 && z > -1130 && x > 540 && x < 1700) { let d = 1e9; for (let i = 1; i < CANAL.length; i++) d = Math.min(d, segDist(x, z, CANAL[i - 1][0], CANAL[i - 1][1], CANAL[i][0], CANAL[i][1])[0]); d += 5 * noise2(x / 30, z / 30, 84); if (d < 62) h = Math.min(h, lerp(-3.5, Math.max(h, -3.5), sstep(26, 50, d))); }
  if (x > 1380 && x < 1860 && z > -1060 && z < 150) { const q = z < CAIS[CAIS.length - 1][0] ? caisX(z) : beira(z) + 6, m = molheX(z), n = z < CAIS[CAIS.length - 1][0] && z > CAIS[0][0]; if (n && x > beira(z) - 14 && x < q + 1) h = Math.max(4.55 - 8.6 * sstep(-4.2, .2, polySD(x, z, CAIS_P)), -4); else if (x > q && x < m - 8 && z < 96) h = Math.min(h, -4 - .7 * noise2(x / 30, z / 30, 85)); const e = molheSD(x, z); if (e < 14) h = lerp(z < 60 ? 2.5 + .12 * noise2(x / 6, z / 6, 86) : Math.max(h, 2.5), Math.min(h, -1), sstep(0, 12, e + 2.2 * noise2(x / 5, z / 5, 87) * sstep(0, 5, e))); }
  const dp = Math.max(PORT.x0 - x, x - PORT.x1, PORT.z0 - z, z - PORT.z1); if (dp < 26 && x < 1720) h = lerp(PORT.y - .1, h, sstep(0, z > PORT.z1 || x > PORT.x1 ? 3 : 26, dp));
  return h;
}

// ---------------------------------------------------------------- mundo carregado
export class World {
  constructor(bin) { // bin: {H:Int16Array(HN*HN) em cm/4, S:Uint8Array splat RGBA, SN, roads:[[pts]...]}
    this.H = bin.H; this.S = bin.S; this.SN = bin.SN; this.bloco = bin.bloco; if (bin.cidades && !REAL.length) for (const c of bin.cidades) realNos(c, nodes, X, bin.bloco);
    OUT.forEach((o, k) => {
      const a = typeof o[0] === 'number' ? o[0] : X[o[0]], b = typeof o[1] === 'number' ? o[1] : X[o[1]];
      if (!edges[N_CITY_EDGES + k]) addEdge(a, b, o[2], bin.roads[k].p, { ...(o[4] || {}), br: bin.roads[k].b });
      nodes[a].y = bin.roads[k].p[0][1]; nodes[b].y = bin.roads[k].p[bin.roads[k].p.length - 1][1];
    });
    if (REAL.length && !REAL[0].E) for (const q of REAL) realRuas(q, this, nodes, addEdge);
    finishRoads();
    // índice de arestas por célula de 64 m
    this.eg = new Map(); for (const e of edges) for (let i = 1; i < e.pts.length; i++) { const p = e.pts[i - 1], q = e.pts[i], m = e.t.h + 6; for (let gx = Math.floor((Math.min(p[0], q[0]) - m) / 64); gx <= Math.floor((Math.max(p[0], q[0]) + m) / 64); gx++) for (let gz = Math.floor((Math.min(p[2], q[2]) - m) / 64); gz <= Math.floor((Math.max(p[2], q[2]) + m) / 64); gz++) { const k = gx * 4096 + gz; (this.eg.get(k) || this.eg.set(k, []).get(k)).push([e.id, i]); } }
    buildBlocks(this); buildPOIs(this); for (const q of REAL) if (q.b0 === undefined) { q.b0 = bid; bid += q.nB; } buildings.length = bid; this.aberto = new Map(); this.limite = 260;
  }
  // casas de verdade de um pedaço: só existem enquanto alguém está usando (no jogo, main.js larga; nos trabalhadores, ficam as últimas)
  casas(cx, cz) { const k = chave(cx, cz); let l = this.aberto.get(k); if (l) return l; l = []; for (const R of REAL) realCasas(R, this, k, (o, id) => { const b = monta(o, id); buildings[id] = b; l.push(b); return b; }); this.aberto.set(k, l); if (this.aberto.size > this.limite) this.larga(this.aberto.keys().next().value); return l; }
  larga(k) { const l = this.aberto.get(k); if (!l) return; for (const b of l) buildings[b.id] = undefined; this.aberto.delete(k); }
  hAt(ix, iz) { const m = W.HN - 1; ix = ix < 0 ? 0 : ix > m ? m : ix; iz = iz < 0 ? 0 : iz > m ? m : iz; return this.H[iz * W.HN + ix] * .025; }
  terrain(x, z) { // mesma triangulação da malha
    const fx = (x + W.HALF) / W.HG, fz = (z + W.HALF) / W.HG, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz;
    const b = this.hAt(ix + 1, iz), c = this.hAt(ix, iz + 1);
    if (u + v <= 1) { const a = this.hAt(ix, iz); return a + (b - a) * u + (c - a) * v; }
    const d = this.hAt(ix + 1, iz + 1); return d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }
  splat(x, z, ch) { const n = this.SN, ix = clamp(Math.floor((x + W.HALF) / W.SIZE * n), 0, n - 1), iz = clamp(Math.floor((z + W.HALF) / W.SIZE * n), 0, n - 1); return this.S[(iz * n + ix) * 4 + ch] / 255; }
  roadAt(x, z, pad = 0) { // aresta mais próxima dentro da pista: {e,i,t,d,y}
    const l = this.eg.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)); if (!l) return null; let best = null, bd = 1e9;
    for (const [id, i] of l) { const e = edges[id], p = e.pts[i - 1], q = e.pts[i], [d, t] = segDist(x, z, p[0], p[2], q[0], q[2]); if (d < bd && d < e.t.h + pad) { bd = d; best = { e, i, t, d, y: p[1] + (q[1] - p[1]) * t }; } }
    return best;
  }
  ground(x, z, py = 1e9) { // altura do chão "sólido" para quem anda; py escolhe entre ponte e o que está embaixo
    let h = this.terrain(x, z);
    if (x > -260 && x < 1580 && z > CITY_Z0 - 60 && z < CITY_Z1 + 60 && inPoly(x, z, CITY_POLY)) { const r = rioEm(x, z); if (r) return h; if (py < 3.2 && h < 3) return h; return this.cityGround(x, z); }
    if (x > 1390 && x < 1600 && z < -90 && z > -1040 && py > 3.2 && inPoly(x, z, CAIS_P)) return W.CITY_Y + W.CURB; if (py > 1.8 && Math.abs(x - ESCULT.x) < 16.5 && Math.abs(z - ESCULT.z) < ESCULT.l / 2 - 2) return Math.max(h, 2.9);
    if (x < -250 && naReal(x, z)) { const r = this.roadAt(x, z); return r && r.e.lv && py > r.y - 1.6 ? Math.max(r.y, h) : h + VIA + (r && !r.e.ped ? 0 : W.CURB); }
    const r = this.roadAt(x, z); if (r && (r.y - h < 2.4 || py > r.y - 1.6)) return Math.max(r.y, r.y - h < 2.4 ? h : -99);
    return h;
  }
  cityGround(x, z) { // pista em CITY_Y, calçada e lote mais altos
    const l = this.eg.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)); if (l) for (const [id, i] of l) { const e = edges[id]; if (!e.city) continue; const p = e.pts[i - 1], q = e.pts[i]; if (segDist(x, z, p[0], p[2], q[0], q[2])[0] < e.t.h) return W.CITY_Y; }
    return W.CITY_Y + W.CURB;
  }
}
export const chunkKey = (x, z) => chave(Math.floor((x + W.HALF) / W.CH), Math.floor((z + W.HALF) / W.CH));

// ---------------------------------------------------------------- cruzamentos: recuo de cada via e cantos arredondados
export const junctions = [];
const lineX = (px, pz, dx, dz, qx, qz, ex, ez) => { const c = dx * ez - dz * ex; if (Math.abs(c) < 1e-4) return null; const t = ((qx - px) * ez - (qz - pz) * ex) / c; return t; };
export function finishRoads() {
  if (junctions.length) return;
  for (const e of edges) { let L = 0; e.s = [0]; for (let i = 1; i < e.pts.length; i++) { L += hyp(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][2] - e.pts[i - 1][2]); e.s.push(L); } e.len = L; e.ca = e.c0 || 0; e.cb = e.c1 || 0; }
  for (const n of nodes) {
    if (n.cid) { junctions.push(cruzReal(n)); continue; }
    const A = n.e.map(id => { const e = edges[id], atA = e.a === n.id, p = e.pts, m = p.length, q = atA ? p[Math.min(1, m - 1)] : p[Math.max(0, m - 2)]; let dx = q[0] - n.x, dz = q[2] - n.z; const l = hyp(dx, dz) || 1; dx /= l; dz /= l; return { e, atA, dx, dz, ang: Math.atan2(dz, dx), h: e.t.h, sw: e.nosw ? 0 : e.t.sw, back: 0 }; }).sort((a, b) => a.ang - b.ang);
    const J = { id: n.id, x: n.x, z: n.z, y: n.y, arms: A, corners: [], r: 0 };
    if (A.length === 1) { A[0].back = 0; }
    else for (let k = 0; k < A.length; k++) { // canto entre o lado esquerdo de A[k] (ang+) e o lado direito de A[k+1]
      const a = A[k], b = A[(k + 1) % A.length]; let da = b.ang - a.ang; if (da <= 0) da += TAU;
      // normal "ang+" = (-dz, dx)
      const pax = n.x - a.dz * a.h, paz = n.z + a.dx * a.h, pbx = n.x + b.dz * b.h, pbz = n.z - b.dx * b.h;
      const R = da < PI * .95 ? 5.5 : 0;
      if (Math.abs(da - PI) < .32) { const c = { k, flat: true, pts: [[pax, paz], [pbx, pbz]], inner: [n.x - a.dz * (a.h + a.sw), n.z + a.dx * (a.h + a.sw)], a, b }; J.corners.push(c); continue; }
      let ta = lineX(pax, paz, a.dx, a.dz, pbx, pbz, b.dx, b.dz), tb = lineX(pbx, pbz, b.dx, b.dz, pax, paz, a.dx, a.dz);
      if (ta === null || da > PI) { J.corners.push({ k, open: true, pts: [[pax, paz], [pbx, pbz]], a, b }); continue; }
      ta = clamp(ta, -4, 40); tb = clamp(tb, -4, 40);
      const g = R / Math.tan(da / 2), cx = pax + a.dx * ta, cz = paz + a.dz * ta, S = [cx + a.dx * g, cz + a.dz * g], E = [cx + b.dx * g, cz + b.dz * g], pts = [];
      for (let q = 0; q <= 5; q++) { const t = q / 5, u = 1 - t; pts.push([u * u * S[0] + 2 * u * t * cx + t * t * E[0], u * u * S[1] + 2 * u * t * cz + t * t * E[1]]); }
      a.back = Math.max(a.back, ta + g); b.back = Math.max(b.back, tb + g);
      const ia = lineX(n.x - a.dz * (a.h + a.sw), n.z + a.dx * (a.h + a.sw), a.dx, a.dz, n.x + b.dz * (b.h + b.sw), n.z - b.dx * (b.h + b.sw), b.dx, b.dz);
      J.corners.push({ k, pts, a, b, inner: ia === null ? [cx, cz] : [n.x - a.dz * (a.h + a.sw) + a.dx * ia, n.z + a.dx * (a.h + a.sw) + a.dz * ia] });
    }
    for (const a of A) { a.back = Math.max(a.back, A.length > 2 ? a.h * .9 : 0); if (a.atA) a.e.ca = a.back; else a.e.cb = a.back; J.r = Math.max(J.r, a.back); }
    for (const a of A) { a.bx = n.x + a.dx * a.back; a.bz = n.z + a.dz * a.back; a.bdx = a.dx; a.bdz = a.dz; } junctions.push(J);
  }
}
// cruzamento do mapa real: cada braço sabe onde fica a sua boca (avenida dupla tem duas)
function cruzReal(n) {
  const A = n.e.map(id => { const e = edges[id], atA = e.a === n.id, k = atA ? 1 : -1, back = atA ? e.ca : e.cb, p = edgeAt(e, atA ? back : e.len - back), q = edgeAt(e, atA ? Math.min(e.len, back + 5) : Math.max(0, e.len - back - 5)); let dx = q.x - p.x, dz = q.z - p.z; const l = hyp(dx, dz); if (l < .01) { dx = p.dx * k; dz = p.dz * k; } else { dx /= l; dz /= l; } return { e, atA, dx, dz, ang: Math.atan2(dz, dx), h: e.t.h, sw: e.t.sw, back, bx: p.x, bz: p.z, bdx: dx, bdz: dz, so: e.mao ? (atA ? 1 : -1) : 0 }; }).sort((a, b) => a.ang - b.ang);
  return { id: n.id, x: n.x, z: n.z, y: n.y, arms: A, corners: [], r: Math.max(3, ...A.map(a => hyp(a.bx - n.x, a.bz - n.z))), cid: 1 };
}
// ponto perto da boca do braço: s metros para fora do cruzamento, o metros para o lado (+ = lado ang+)
export const boca = (a, s, o) => [a.bx + a.bdx * s - a.bdz * o, a.bz + a.bdz * s + a.bdx * o];
export function edgeAt(e, s) { // ponto e direção na distância s
  const S = e.s; s = clamp(s, 0, e.len); let i = 1; while (i < S.length - 1 && S[i] < s) i++;
  const p = e.pts[i - 1], q = e.pts[i], L = S[i] - S[i - 1] || 1, t = (s - S[i - 1]) / L; const dx = (q[0] - p[0]) / L, dz = (q[2] - p[2]) / L;
  return { x: lerp(p[0], q[0], t), y: lerp(p[1], q[1], t), z: lerp(p[2], q[2], t), dx, dz, dy: (q[1] - p[1]) / L, i, t };
}

// ---------------------------------------------------------------- quarteirões
export const blocks = [], buildings = [], pois = [], props = [];
export function bairro(i, j) { const c = cel(i, j); if (c === '~') return 'Rio Capibaribe'; if (c === 'm') return 'Manguezal do Pina'; if (j < 7) return i >= 10 ? 'Recife Antigo' : i >= 7 ? j > 3 ? 'São José' : 'Santo Antônio' : i >= 3 ? 'Boa Vista' : j < 3 ? 'Casa Forte' : 'Derby'; return i >= 8 ? j < 10 ? 'Pina' : 'Boa Viagem' : i >= 5 ? 'Imbiribeira' : j < 12 ? 'Afogados' : 'Ipsep'; }
const PASTEL = ['#e9d8b4', '#d9c3a0', '#cfd8cf', '#e6b9a0', '#f0e6d2', '#b8cdd6', '#e8cfa8', '#d8b8a8', '#c9d3b6', '#efe3cf', '#dfa98a', '#c4b8a8'];
const COLON = ['#e8b23a', '#d1603d', '#3f8fae', '#e88fa0', '#7bb08a', '#f2dca0', '#c8443f', '#4a7ab0', '#e9a26b', '#8fc1b5', '#f4f0e6', '#b86a9a'];
const FAVC = ['#d98a4a', '#4f9aa8', '#d95f4a', '#e8c04a', '#7fae6a', '#e9e2d0', '#5a7fb8', '#e08aa0', '#b8643f', '#c9b08a'];
const DARKG = ['#8fa8b0', '#9fb0a8', '#a8a498', '#7f97a8', '#b0a890'];
// estilos de fachada: ver gfx/shaders (STY)
export const ST = { VIDRO: 0, FITA: 1, REBOCO: 2, VARANDA: 3, HOTEL: 4, TIJOLO: 5, COLONIAL: 6, FAVELA: 7, GALPAO: 8, BRISE: 9, LOJA: 10, LISO: 11, SAGUAO: 12, CASA: 13, IGREJA: 14 };
export const SHOPS = ['Padaria Pão da Vó', 'Farmácia Bem Viver', 'Lanches do Zé', 'Eletro Capibaribe', 'Moda Praia', 'Mercadinho União', 'Bar do Chico', 'Barbearia Navalha', 'Ótica Visão', 'Casa das Tintas', 'Livraria Maresia', 'Sorveteria Polar', 'Pizzaria Forno Velho', 'Pet Amigo', 'Calçados Passo', 'Papelaria Lápis', 'Restaurante Sal', 'Açaí da Praça', 'Tapiocaria Nordestina', 'Lan House Turbo'];
let bid = 0;
function mk(o) { const b = monta(o, bid++); buildings.push(b); return b; }
function monta(o, id) { // o: x,z,y,yaw,w,d,ny,st,...
  const bay = o.bay || 4, nx = clamp(Math.round(o.w / bay), 1, 24), nz = clamp(Math.round(o.d / bay), 1, 24);
  const b = { id, fh: 3.5, y: W.CITY_Y + W.CURB, gst: o.st, tint: '#d8d0c0', use: 'apto', shape: 0, seed: hash32(id + 1, 7, 3), roof: 0, ...o, nx, nz }; b.h = b.ny * b.fh; b.bx = b.w / nx; b.bz = b.d / nz;
  b.door = b.door ?? Math.floor(nx / 2); return b;
}
export const occ = (b, x, y, z) => { // célula existe no projeto original?
  if (x < 0 || y < 0 || z < 0 || x >= b.nx || y >= b.ny || z >= b.nz) return false;
  switch (b.shape) {
    case 1: return y < b.pod || (x >= b.ins && x < b.nx - b.ins && z >= b.ins && z < b.nz - b.ins); // torre sobre pódio
    case 2: return y < (b.pod || 0) || !(x >= Math.ceil(b.nx / 2) && z < Math.floor(b.nz / 2)); // L
    case 3: { const k = Math.floor(y / Math.max(3, b.ny / 3)); const m = Math.min(k, Math.floor((Math.min(b.nx, b.nz) - 2) / 2)); return x >= m && x < b.nx - m && z >= m && z < b.nz - m; } // escalonada
    default: return true;
  }
};
export const toWorld = (b, lx, lz) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.x + lx * c + lz * s, b.z - lx * s + lz * c]; };
export const toLocal = (b, x, z) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = x - b.x, dz = z - b.z; return [dx * c - dz * s, dx * s + dz * c]; };

const SPECIAL = { M: 'Shopping Maré', T: 'Torre Lacerda', D: 'Delegacia Central', B: 'Banco do Capibaribe', E: 'Escola Municipal', G: 'Posto', U: 'Hospital Santa Clara', N: 'Igreja da Ribeira', L: 'Oficina do Tonhão', O: 'Obra', Y: 'Bar da Maré', Q: 'Parque da Orla', W: 'Usina', F: 'Grande Hotel', P: 'Praça da Maré' };
function corner(nodeIdx, d1x, d1z, d2x, d2z) { // canto do cruzamento voltado para o quarteirão
  const J = junctions[nodeIdx]; let best = null, bv = -9; const mx = d1x + d2x, mz = d1z + d2z, l = hyp(mx, mz);
  for (const c of J.corners) { if (!c.inner) continue; const v = ((c.inner[0] - J.x) * mx + (c.inner[1] - J.z) * mz) / (l * (hyp(c.inner[0] - J.x, c.inner[1] - J.z) || 1)); if (v > bv) { bv = v; best = c; } } return best;
}
function buildBlocks(world) {
  if (blocks.length) return;
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const A = nodes[nodeId(i, j)], B = nodes[nodeId(i + 1, j)], C = nodes[nodeId(i + 1, j + 1)], D = nodes[nodeId(i, j + 1)], N = [A, B, C, D], cs = [];
    const E = [GH[A.id], GV[B.id], GH[D.id], GV[A.id]], wet = molhada(i, j), mx = (A.x + B.x + C.x + D.x) / 4, mz = (A.z + B.z + C.z + D.z) / 4;
    for (let k = 0; k < 4; k++) { const n = N[k], p = N[(k + 3) % 4], q = N[(k + 1) % 4], l1 = hyp(p.x - n.x, p.z - n.z), l2 = hyp(q.x - n.x, q.z - n.z), a = E[(k + 3) % 4], b = E[k]; if (a && b || !wet) { cs.push(corner(n.id, (p.x - n.x) / l1, (p.z - n.z) / l1, (q.x - n.x) / l2, (q.z - n.z) / l2)); continue; }
      if (!a && !b) { cs.push({ inner: [n.x, n.z], pts: [[n.x, n.z], [n.x, n.z]] }); continue; } const f = junctions[n.id].corners.find(c => c.flat && (c.inner[0] - n.x) * (mx - n.x) + (c.inner[1] - n.z) * (mz - n.z) > 0); if (f) { cs.push(f); continue; }
      const e = a || b, o = a ? p : q, l = a ? l1 : l2, g = a ? -1 : 1, nx = -(o.z - n.z) / l * g, nz = (o.x - n.x) / l * g, h = e.t.h; cs.push({ inner: [n.x + nx * (h + e.t.sw), n.z + nz * (h + e.t.sw)], pts: [[n.x + nx * h, n.z + nz * h], [n.x + nx * h, n.z + nz * h]] }); }
    // contorno do meio-fio no sentido A→B→C→D
    const outer = [], inner = cs.map(c => c.inner);
    for (let k = 0; k < 4; k++) { const n = N[k], q = N[(k + 1) % 4]; let P = cs[k].pts.slice(); const e0 = P[0], e1 = P[P.length - 1]; const toQ = p => (p[0] - n.x) * (q.x - n.x) + (p[1] - n.z) * (q.z - n.z); if (toQ(e0) > toQ(e1)) P.reverse(); outer.push(P); }
    const cx = (inner[0][0] + inner[1][0] + inner[2][0] + inner[3][0]) / 4, cz = (inner[0][1] + inner[1][1] + inner[2][1] + inner[3][1]) / 4;
    let ux = inner[1][0] - inner[0][0] + inner[2][0] - inner[3][0], uz = inner[1][1] - inner[0][1] + inner[2][1] - inner[3][1]; const l = hyp(ux, uz); ux /= l; uz /= l; const vx = -uz, vz = ux; // v aponta para o sul
    let a = 1e9, b = 1e9; for (const p of inner) { const dx = p[0] - cx, dz = p[1] - cz; a = Math.min(a, Math.abs(dx * ux + dz * uz)); b = Math.min(b, Math.abs(dx * vx + dz * vz)); }
    const zc = Z[j][i], bl = { id: blocks.length, i, j, zone: zc, inner, outer, cx, cz, ux, uz, vx, vz, a: a - .3, b: b - .3, name: SPECIAL[zc] || null, seed: hash32(i, j, 99), lots: [], park: 0, items: [], agua: wet ? (zc === 'm' ? 2 : 1) : 0, lado: E.map(e => e ? e.pc ? 2 : 1 : 0) };
    blocks.push(bl); fillBlock(bl, world);
  }
}
// coordenadas do quarteirão (u leste, v sul) -> mundo
export const bw = (bl, u, v) => [bl.cx + u * bl.ux + v * bl.vx, bl.cz + u * bl.uz + v * bl.vz];
// face: 0 norte(-v) 1 leste(+u) 2 sul(+v) 3 oeste(-u). w é a largura da frente
export function place(bl, u, v, w, d, face, o) {
  const [x, z] = bw(bl, u, v), f = [[-bl.vx, -bl.vz], [bl.ux, bl.uz], [bl.vx, bl.vz], [-bl.ux, -bl.uz]][face];
  const b = mk({ x, z, yaw: Math.atan2(f[0], f[1]), w, d, bl: bl.id, ...o }); bl.lots.push(b.id); return b;
}
const USE_K = [['loja', 5], ['bar', 1], ['escritorio', 1], ['academia', .5], ['fliperama', .5], ['mercado', 1]];
function styleFor(r, z, ny) {
  if (z === 'C') return r.w([[ST.VIDRO, 5], [ST.FITA, 3], [ST.BRISE, 2.4], [ST.HOTEL, 1]]);
  if (z === 'H') return r.w([[ST.HOTEL, 5], [ST.VARANDA, 5], [ST.VIDRO, 1]]);
  if (z === 'K') return r.w([[ST.REBOCO, 4], [ST.BRISE, 3], [ST.FITA, 2.4], [ST.VARANDA, 2], [ST.TIJOLO, 1]]);
  return ny > 3 ? r.w([[ST.VARANDA, 4], [ST.REBOCO, 5], [ST.TIJOLO, 1]]) : r.w([[ST.REBOCO, 5], [ST.TIJOLO, 1]]);
}
function tintFor(r, st) { return st === ST.VIDRO ? r.pick(DARKG) : st === ST.COLONIAL ? r.pick(COLON) : st === ST.TIJOLO ? r.pick(['#ffffff', '#e8d8c8', '#d8c0b0']) : st === ST.FAVELA ? r.pick(FAVC) : r.pick(PASTEL); }
// fileira de prédios encostados ao longo de um lado
function row(bl, r, face, from, to, off, dep, gen) {
  let s = from; let g = 0; while (to - s > 9 && g++ < 30) {
    const o = gen(r); let w = Math.min(o.w, to - s); if (to - s - w < 9) w = to - s; o.w = w; const m = s + w / 2, d = o.d || dep, c = off - d / 2, gap = o.gap || 0;
    const [u, v] = face === 0 ? [m, -c] : face === 2 ? [m, c] : face === 1 ? [c, m] : [-c, m];
    const { gap: _g, d: _d, w: _w, ...rest } = o; place(bl, u, v, w - gap, d, face, rest); s += w;
  }
}
function fillBlock(bl, world) {
  const r = new Rng(bl.seed), { a, b, zone: z } = bl, I = bl.items;
  const shop = (st, ny) => { const use = r.w(USE_K); return { gst: ST.LOJA, use: ny > 2 ? 'apto' : use, guse: use, sign: r.i(0, SHOPS.length - 1) }; };
  if (z === 'C' || z === 'T' || z === 'B' || z === 'D') {
    const core = 1 - clamp(hyp(bl.i - 7.6, bl.j - 3) / 5);
    if (z === 'T') { place(bl, 0, 0, 44, 44, 0, { ny: 58, fh: 3.6, st: ST.VIDRO, gst: ST.SAGUAO, tint: '#4f7f95', use: 'escritorio', shape: 3, name: 'Torre Lacerda', roof: 2, lm: 'lacerda' }); I.push(['plaza', -a, -b, a, b]); return; }
    if (z === 'B') { place(bl, 0, -b + 17, 48, 30, 0, { ny: 6, fh: 4, st: ST.BRISE, gst: ST.SAGUAO, tint: '#d9d2c2', use: 'banco', name: 'Banco do Capibaribe', lm: 'banco' }); place(bl, 0, b - 18, 56, 34, 2, { ny: 22, st: ST.VIDRO, gst: ST.SAGUAO, tint: '#9db4a8', use: 'escritorio', shape: 1, pod: 3, ins: 1 }); I.push(['plaza', -a, -b, a, b]); return; }
    if (z === 'D') { place(bl, 0, -b + 20, 56, 32, 0, { ny: 5, fh: 3.8, st: ST.FITA, gst: ST.SAGUAO, tint: '#c9ccd0', use: 'delegacia', name: 'Delegacia Central', lm: 'delegacia', roof: 2 }); I.push(['parking', -a, -b + 40, a, b, 'pm']); return; }
    const n = r.w([[1, core > .5 ? 2.4 : .6], [2, 3], [4, 2]]);
    const T = (u, v, w, d, face) => { const ny = Math.round(lerp(9, 44, core * core) * r.f(.7, 1.25)) + 4, st = styleFor(r, 'C', ny); return place(bl, u, v, w, d, face, { ny, fh: 3.6, st, gst: r.p(.6) ? ST.SAGUAO : ST.LOJA, guse: 'loja', sign: r.i(0, 19), tint: tintFor(r, st), use: r.p(.75) ? 'escritorio' : 'hotel', shape: r.w([[0, 3], [1, 4], [3, 1.6]]), pod: r.i(2, 5), ins: 1, roof: r.p(.3) ? 2 : 1 }); };
    if (n === 1) T(0, 0, Math.min(48, a * 1.5), Math.min(48, b * 1.5), r.i(0, 3)); else if (n === 2) { if (a > b) { T(-a / 2 - .5, 0, a - 5, b * 1.7, 0); T(a / 2 + .5, 0, a - 5, b * 1.7, 2); } else { T(0, -b / 2 - .5, a * 1.7, b - 5, 0); T(0, b / 2 + .5, a * 1.7, b - 5, 2); } }
    else for (const [su, sv] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) T(su * a / 2, sv * b / 2, a - 7, b - 7, sv < 0 ? 0 : 2);
    I.push(['plaza', -a, -b, a, b]); return;
  }
  if (z === '~') return; if (z === 'm') { I.push(['mangal', -a, -b, a, b]); return; }
  if (z === 'P') { I.push(['park', -a, -b, a, b, 'praca']); return; }
  if (z === 'A') { place(bl, 0, -b + 14, Math.min(a * 2 - 24, 66), 22, 2, { ny: 2, fh: 5.4, bay: 4.4, st: ST.COLONIAL, tint: '#efe6d2', use: 'escritorio', name: 'Palácio da República', ecl: 3, roof: 1, door: 7 }); place(bl, -a + 17, 14, 27, 30, 1, { ny: 2, fh: 6, bay: 4.5, st: ST.COLONIAL, tint: '#e39a8c', use: 'saguao', name: 'Teatro Santa Isabel', ecl: 1, roof: 1, sign: 37 }); I.push(['park', -a, -b, a, b, 'palmas']); return; }
  if (z === 'J') { place(bl, a - 9, 0, 27, 14, 3, { ny: 2, fh: 4.6, bay: 3.9, st: ST.COLONIAL, tint: '#e0b878', use: 'escritorio', name: 'Torre Malakoff', ecl: 4, roof: 1, door: 3 }); I.push(['park', -a, -b, a, b, 'praca']); return; }
  if (z === 'Q' && bl.i === 12) { I.push(['lindu', -a, -b, a, b]); return; }
  if (z === 'Q') { I.push(['park', -a, -b, a, b, 'parque']); return; }
  if (z === 'M') { place(bl, 0, -8, Math.min(a * 2 - 6, 88), Math.min(b * 2 - 34, 60), 2, { ny: 3, fh: 5, bay: 5.5, st: ST.FITA, gst: ST.SAGUAO, tint: '#e8e2d6', use: 'shopping', name: 'Shopping Maré', lm: 'shopping', roof: 1 }); I.push(['parking', -a, b - 24, a, b]); return; }
  if (z === 'U') { place(bl, 0, -b + 22, Math.min(a * 2 - 6, 72), 36, 0, { ny: 7, st: ST.FITA, gst: ST.SAGUAO, tint: '#eef2f2', use: 'hospital', name: 'Hospital Santa Clara', lm: 'hospital', roof: 2 }); I.push(['parking', -a, -b + 44, a, b, 'amb']); return; }
  if (z === 'E') { place(bl, 0, -b + 14, Math.min(a * 2 - 8, 64), 20, 0, { ny: 2, st: ST.BRISE, tint: '#e6d6a8', use: 'escola', name: 'Escola Municipal', lm: 'escola' }); I.push(['quadra', -a + 6, -b + 34, a - 6, b - 4]); return; }
  if (z === 'G') { I.push(['posto', -a, -b, a, b]); place(bl, 0, b - 9, 24, 14, 0, { ny: 1, fh: 4, st: ST.LISO, gst: ST.LOJA, tint: '#f2f2ee', use: 'mercado', name: 'Conveniência', sign: 5 }); return; }
  if (z === 'N') { I.push(['igreja', 0, 0]); I.push(['plaza', -a, -b, a, b, 'pedra']); return; }
  if (z === 'L') { place(bl, -a + 20, -b + 14, 34, 24, 0, { ny: 1, fh: 5.5, bay: 5.6, st: ST.GALPAO, tint: '#c8b48a', use: 'oficina', name: 'Oficina do Tonhão', lm: 'oficina', garage: 1 }); I.push(['parking', -a, -b + 30, a, b, 'velho']); return; }
  if (z === 'O') { place(bl, -6, 0, 36, 32, 0, { ny: 11, st: ST.LISO, gst: ST.LISO, tint: '#b8b4ac', use: 'obra', name: 'Obra Lacerda', lm: 'obra', obra: 1 }); I.push(['obra', -a, -b, a, b]); return; }
  if (z === 'W') { I.push(['usina', -a, -b, a, b]); place(bl, -a + 18, -b + 14, 30, 20, 0, { ny: 2, st: ST.TIJOLO, tint: '#ffffff', use: 'galpao', name: 'Usina Velha' }); return; }
  if (z === 'F') { place(bl, 0, 0, Math.min(a * 2 - 14, 52), Math.min(b * 2 - 30, 44), 1, { ny: 16, st: ST.HOTEL, gst: ST.SAGUAO, tint: '#f2ece0', use: 'hotel', name: 'Grande Hotel Recife', lm: 'hotel', shape: 1, pod: 2, ins: 1, roof: 2 }); I.push(['hotelyard', -a, -b, a, b]); return; }
  if (z === 'H' || z === 'h') { // torres altas e estreitas, com recuo, portaria e piscina
    const mar = z === 'H', n = b > 40 ? 3 : 2, pt = ['#f6f3ea', '#efe4cc', '#e9d2b8', '#cfdfe6', '#f1ddd0', '#dfe8dc', '#ffffff', '#d9b9a2', '#bcd0dc'];
    const T = (u, v, w, d, f, alt) => { const ny = alt ? r.i(mar ? 17 : 13, mar ? 35 : 29) : r.i(4, 9), st = alt ? r.w([[ST.VARANDA, 7], [ST.HOTEL, 2.2], [ST.VIDRO, .8]]) : r.w([[ST.VARANDA, 2], [ST.REBOCO, 2], [ST.HOTEL, 1]]); return place(bl, u, v, w, d, f, { ny, fh: 3.15, st, gst: r.p(mar ? .7 : .5) ? ST.SAGUAO : ST.LOJA, guse: r.p(.5) ? 'bar' : 'loja', sign: r.i(0, 19), tint: st === ST.VIDRO ? r.pick(DARKG) : r.pick(pt), use: st === ST.HOTEL ? 'hotel' : 'apto', shape: alt && w > 22 && d > 21 ? r.w([[0, 4], [1, 2.4]]) : 0, pod: 2, ins: 1, roof: 1 }); };
    for (const k of [1, -1]) for (let i = 0; i < n; i++) { const L = 2 * b / n; if (!mar && k > 0 && i === 1 && n === 3) continue; T(k * (a - r.f(14, 17)), -b + (i + .5) * L + r.f(-1.5, 1.5), Math.min(L - 7, r.f(18, 27)), r.f(17, 25), k > 0 ? 1 : 3, r.p(k > 0 && mar ? .84 : .7)); }
    I.push(['hotelyard', -a, -b, a, b]); return;
  }
  if (z === 'u') { // Rua da Aurora: sobrados coloridos de frente para o rio
    const so = q => ({ w: q.f(8.4, 12.5), bay: 2.9, ny: q.w([[2, 1], [3, 5], [4, 3]]), fh: 4, st: ST.COLONIAL, tint: q.pick(COLON), use: q.p(.5) ? 'casa' : 'loja', guse: q.pick(['bar', 'loja']), sign: q.p(.4) ? q.i(0, 19) : undefined, ...(q.p(.5) ? { roof: 1, plat: q.i(1, 3) } : { roof: 3 }), d: q.f(14, 18) });
    const dep = Math.min(22, b * .46), gen = q => { const ny = q.w([[q.i(3, 5), 3], [q.i(6, 11), 4], [q.i(12, 21), 2]]), st = styleFor(q, 'K', ny); return { w: q.f(16, 27), ny, st, tint: tintFor(q, st), ...shop(st, ny), use: q.p(.5) ? 'apto' : 'escritorio', roof: 1 }; };
    row(bl, r, 1, -b, b, a, 17, so); row(bl, r, 0, -a, a - 19, b, dep, gen); row(bl, r, 2, -a, a - 19, b, dep, gen); if (b - dep > 20) row(bl, r, 3, -b + dep + 1.5, b - dep - 1.5, a, Math.min(18, a * .4), gen);
    I.push(['parking', -a + 20, -b + dep + 2, a - 21, b - dep - 2, 'miolo']); return;
  }
  if (z === 'K') {
    const dep = Math.min(22, b * .46), gen = q => { const ny = q.w([[q.i(2, 4), 4], [q.i(5, 9), 4], [q.i(10, 15), 1]]), st = styleFor(q, 'K', ny); return { w: q.f(15, 27), ny, st, tint: tintFor(q, st), ...shop(st, ny), use: q.p(.5) ? 'apto' : 'escritorio', roof: q.p(.8) ? 1 : 0 }; };
    row(bl, r, 0, -a, a, b, dep, gen); row(bl, r, 2, -a, a, b, dep, gen);
    if (b - dep > 20) { row(bl, r, 3, -b + dep + 1.5, b - dep - 1.5, a, Math.min(18, a * .4), gen); row(bl, r, 1, -b + dep + 1.5, b - dep - 1.5, a, Math.min(18, a * .4), gen); }
    I.push(['parking', -a + 20, -b + dep + 2, a - 20, b - dep - 2, 'miolo']); return;
  }
  if (z === 'V' || z === 'Y' || z === 'X') {
    const ra = bl.i >= 10, gen = q => ({ w: q.f(8.6, 14.5), bay: 2.9, ny: ra ? q.w([[2, 2.4], [3, 5], [4, 2.6]]) : q.w([[1, 2], [2, 5], [3, 2]]), fh: ra ? 4.1 : 3.9, st: ST.COLONIAL, tint: tintFor(q, ST.COLONIAL), use: q.p(.6) ? 'casa' : 'loja', guse: q.pick(['bar', 'loja', 'casa']), sign: q.p(.45) ? q.i(0, 19) : undefined, ...(q.p(ra ? .6 : .3) ? { roof: 1, plat: q.i(1, 3) } : { roof: 3 }), d: q.f(13, 17) });
    if (z === 'X') { // esquinas do Marco Zero: os prédios de época que olham para o mar
      const n = bl.j === 4 ? 1 : -1, W = 36; place(bl, a - 14, n * (b - W / 2), W, 28, 1, { ny: 3, fh: 5.3, bay: 4.5, st: ST.COLONIAL, tint: n > 0 ? '#efe3c6' : '#e6c98f', use: 'escritorio', name: n > 0 ? 'Associação Comercial' : 'Centro Cultural', ecl: n > 0 ? 1 : 2, roof: 1, door: 4, sign: n > 0 ? 38 : 39 });
      row(bl, r, 1, n > 0 ? -b : -b + W, n > 0 ? b - W : b, a, 16, gen); row(bl, r, n > 0 ? 2 : 0, -a, a - 28.5, b, 15, gen); row(bl, r, n > 0 ? 0 : 2, -a, a - 17, b, 15, gen); row(bl, r, 3, -b + 18, b - 18, a, 15, gen); I.push(['quintal', -a + 17, -b + 18, a - 30, b - 18]); return; }
    if (z === 'Y') { place(bl, a - 11, 0, 22, 20, 1, { ny: 2, fh: 4, st: ST.COLONIAL, tint: '#2f9e94', use: 'bar', guse: 'bar', name: 'Bar da Maré', lm: 'bar', roof: 3, sign: 20, door: 2 }); row(bl, r, 1, -b, -13, a, 15, gen); row(bl, r, 1, 13, b, a, 15, gen); row(bl, r, 3, -b, b, a, 15, gen); I.push(['quintal', -a + 17, -b, a - 24, b]); return; }
    row(bl, r, 0, -a, a, b, 15, gen); row(bl, r, 2, -a, a, b, 15, gen); row(bl, r, 3, -b + 18, b - 18, a, 15, gen); row(bl, r, 1, -b + 18, b - 18, a, 15, gen); I.push(['quintal', -a + 17, -b + 18, a - 17, b - 18]); return;
  }
  if (z === 'R') {
    const gen = q => { const ny = q.w([[2, 3], [3, 3], [4, 3], [q.i(6, 10), 1.2]]), st = styleFor(q, 'R', ny); return { w: q.f(14, 24), gap: q.f(1.5, 5), ny, st, tint: tintFor(q, st), ...(q.p(.28) ? { gst: ST.LOJA, guse: 'mercado', sign: q.i(0, 19) } : {}), use: 'apto', roof: q.p(.35) && ny < 4 ? 3 : 1, d: q.f(14, 20) }; };
    row(bl, r, 0, -a, a, b - 3, 18, gen); row(bl, r, 2, -a, a, b - 3, 18, gen); if (b > 46) { row(bl, r, 3, -b + 26, b - 26, a - 3, 16, gen); row(bl, r, 1, -b + 26, b - 26, a - 3, 16, gen); } I.push(['quintal', -a, -b, a, b, 'arv']); return;
  }
  if (z === 'S') {
    const gen = q => ({ w: q.f(17, 23), gap: q.f(6, 8.5), ny: q.p(.45) ? 2 : 1, fh: 3.3, st: ST.CASA, tint: q.pick(['#f1ead9', '#e8d2b0', '#dfe4dc', '#e9c7a8', '#cfd9dc', '#f4f1ea', '#d8b89a']), use: 'casa', roof: q.p(.8) ? 4 : 1, d: q.f(10, 13), casa: 1, garagem: q.p(.6) ? 1 : 0 });
    row(bl, r, 0, -a, a, b - 6, 12, gen); row(bl, r, 2, -a, a, b - 6, 12, gen); I.push(['jardins', -a, -b, a, b]); return;
  }
  if (z === 'I') {
    const gen = q => { const big = q.p(.6); return { w: q.f(28, 46), gap: 6, ny: 1, fh: q.f(6.5, 9), bay: 6, st: q.p(.7) ? ST.GALPAO : ST.TIJOLO, tint: q.pick(['#b9bfc2', '#c8b48a', '#8fa0a8', '#b08a70', '#d0d0c8']), use: 'galpao', roof: 5, d: q.f(26, 34), garage: 1 }; };
    row(bl, r, 0, -a + 3, a - 3, b - 5, 30, gen); row(bl, r, 2, -a + 3, a - 3, b - 5, 30, gen); I.push(['patio', -a, -b, a, b]); return;
  }
}

// ---------------------------------------------------------------- pontos fora da malha
export const FAVROAD = [];
function buildPOIs(world) {
  if (pois.length) return;
  const P = (k, x, z, o = {}) => { const p = { k, x, z, y: world.terrain(x, z), ...o }; pois.push(p); return p; };
  // Alto da Maré: casas em patamares no morro
  const r = new Rng(2024), taken = [];
  const free = (x, z, rad) => { for (const t of taken) if (d(t[0], t[1], x, z) < (t[2] + rad)) return false; return true; }, d = (x0, z0, x1, z1) => hyp(x0 - x1, z0 - z1);
  P('campinho', 330, -1385 + 10, { y: world.terrain(330, -1375) }); taken.push([330, -1375, 34]);
  for (let ring = 0; ring < 9000 && taken.length < 400; ring++) {
    const an = r.f(0, TAU), rr = Math.sqrt(r.u()) * 325, x = FAVELA.x + Math.cos(an) * rr, z = FAVELA.z + Math.sin(an) * rr * .92; if (z > -965) continue;
    const rd = world.roadAt(x, z, 6.4); if (rd) continue; const w = r.f(6.4, 9.6), dd = r.f(6, 8.6); if (!free(x, z, Math.max(w, dd) * .56)) continue; const y = world.terrain(x, z); if (y < 6) continue;
    const e = 3, gx = world.terrain(x + e, z) - world.terrain(x - e, z), gz = world.terrain(x, z + e) - world.terrain(x, z - e); if (hyp(gx, gz) / 6 > .75) continue;
    let yaw = hyp(gx, gz) > .2 ? Math.atan2(-gx, -gz) : r.f(0, TAU); yaw = Math.round(yaw / (PI / 8)) * PI / 8; const ny = r.w([[1, 3], [2, 5], [3, 2]]);
    taken.push([x, z, Math.max(w, dd) * .56]);
    mk({ x, z, y: y + .12 + hyp(gx, gz) * .35, yaw, w, d: dd, bay: 3.2, fh: 2.95, ny, st: ST.FAVELA, tint: r.pick(FAVC), use: 'barraco', roof: r.p(.6) ? 6 : 7, fund: 6, nu: r.p(.45) ? 1 : 0, morro: 1 });
  }
  // aeroporto
  { const A = AIRPORT, c = Math.cos(A.yaw), s = Math.sin(A.yaw), w = (u, v) => [A.x + u * c + v * s, A.z - u * s + v * c]; let q = w(300, -150);
    mk({ x: q[0], z: q[1], y: A.y + .1, yaw: A.yaw + PI, w: 96, d: 32, bay: 6, fh: 5, ny: 2, st: ST.VIDRO, gst: ST.SAGUAO, tint: '#9fb8c0', use: 'aeroporto', name: 'Aeroporto dos Guararapes', lm: 'aeroporto', roof: 1 });
    for (let k = 0; k < 3; k++) { q = w(-120 - k * 62, -150); mk({ x: q[0], z: q[1], y: A.y + .1, yaw: A.yaw, w: 48, d: 34, bay: 8, fh: 11, ny: 1, st: ST.GALPAO, tint: ['#c9ced2', '#a8b8c4', '#d0c8b0'][k], use: 'hangar', name: 'Hangar', roof: 5, garage: 1, hangar: 1 }); }
    q = w(120, -140); P('torre_controle', q[0], q[1], { y: A.y }); P('aeroporto', A.x, A.z, { y: A.y }); }
  // porto
  P('porto', (PORT.x0 + PORT.x1) / 2, (PORT.z0 + PORT.z1) / 2, { y: PORT.y });
  for (let k = 0; k < 5; k++) mk({ x: 760 + k * 150, z: 1555 - (k > 2 ? 40 : 0), y: PORT.y + .1, yaw: PI * 0, w: 46, d: 28, bay: 6, fh: 8.5, ny: 1, st: k % 2 ? ST.GALPAO : ST.TIJOLO, tint: ['#8fa0a8', '#ffffff', '#c8a878', '#e8d8d0', '#a0b0a0'][k], use: 'galpao', name: 'Armazém ' + (k + 1), roof: 5, garage: 1 });
  // farol, vilas, fazendas, mansões, mirantes
  P('farol', 1800, -1330); P('mirante', -5210, 4395); P('antena', -5340, 4230); P('ferro_velho', -930, 830); P('naufragio', 2280, -1760, { y: 0 }); P('eolica', -900, -2250); P('eolica', -640, -2330); P('eolica', -1180, -2290); P('eolica', -380, -2370); P('eolica', 120, -2290);
  P('roda', beira(-150) + 24, -150, { y: W.CITY_Y + W.CURB });
  // porto: praça, armazéns no cais, parque no molhe
  P('marcozero', MZ.x, MZ.z, { y: W.CITY_Y + W.CURB }); P('esculturas', ESCULT.x, ESCULT.z, { y: 2.5 }); P('farolete', MOLHE[MOLHE.length - 1][0] + 1, MOLHE[MOLHE.length - 1][1] + 9, { y: 2.4 });
  for (const [z, w, n, sg, t, g] of [[-862, 62, 'Terminal Marítimo', 35, '#dfe6e6', 2], [-786, 60, 'Armazém 9', 32, '#d9b27e'], [-712, 60, 'Armazém 10', 32, '#c8876a'], [-638, 60, 'Armazém 11', 33, '#e6d3a6'], [-564, 60, 'Armazém 12', 33, '#9fb8ae'], [-490, 60, 'Armazém 13', 34, '#d8b48a'], [-420, 50, 'Centro de Artesanato', 36, '#e2c48c'], [-222, 46, 'Cais do Sertão', 40, '#d8c8ae', 2], [-90, 50, 'Armazém 14', 34, '#c9a27c']]) { const l = leste(z), x = beira(z) + 26; mk({ x, z, yaw: -PI / 2 - Math.atan(l.s), w, d: 19, bay: 5, fh: g ? 5 : 6.4, ny: g || 1, st: g ? ST.BRISE : ST.REBOCO, gst: ST.LOJA, tint: t, use: g ? 'saguao' : 'bar', guse: 'bar', name: n, sign: sg, roof: g ? 1 : 5, cais: 1 }); }
  // Olinda: casario nas ladeiras e a igreja no alto
  { const q = new Rng(71); P('se', 1594, -1342, { yaw: 2.2 }); taken.push([1594, -1342, 26]); for (const e of edges) if (e.old) for (const k of [1, -1]) for (let u = e.ca + 6, g = 0; u < e.len - e.cb - 5 && g < 60; g++) { const w = q.f(7.4, 10.4), dd = q.f(9.5, 13), p = edgeAt(e, u + w / 2), o = e.t.h + 1.5 + dd / 2, x = p.x - p.dz * k * o, z = p.z + p.dx * k * o; u += w + (q.p(.2) ? q.f(3, 7) : .25); if (!free(x, z, 5.4) || world.roadAt(x, z, 3.4)) continue; const y = world.terrain(p.x - p.dz * k * (e.t.h + 1.5), p.z + p.dx * k * (e.t.h + 1.5)); taken.push([x, z, 4.4]); mk({ x, z, y: Math.max(y, world.terrain(x, z)) + .15, yaw: Math.atan2(p.dz * k, -p.dx * k), w: w - .15, d: dd, bay: 2.9, ny: q.w([[1, 5], [2, 3]]), fh: 3.7, st: ST.COLONIAL, tint: q.pick(COLON), use: 'casa', guse: 'casa', roof: 3, fund: 9 }); } } P('marina', 1640, 1440, { y: 2 });
  const casas = (cx, cz, n, rad, sd, o) => { const q = new Rng(sd); for (let k = 0, g = 0; k < n && g < 900; g++) { const an = q.f(0, TAU), rr = Math.sqrt(q.u()) * rad, x = cx + Math.cos(an) * rr, z = cz + Math.sin(an) * rr; if (world.roadAt(x, z, 9) || !free(x, z, 10)) continue; const near = world.roadAt(x, z, 60); const y = world.terrain(x, z); if (y < 2.6) continue; taken.push([x, z, 10]); let yaw = q.f(0, TAU); if (near) { const E = edgeAt(near.e, near.e.s[near.i - 1] + near.t * (near.e.s[near.i] - near.e.s[near.i - 1])); yaw = Math.atan2(E.x - x, E.z - z); } mk({ x, z, y: y + .35, yaw, w: q.f(10, 14), d: q.f(8, 11), ny: 1, fh: 3.2, st: ST.CASA, tint: q.pick(['#f1ead9', '#e8d2b0', '#7fb0b8', '#e9b07a', '#dfe4dc', '#d8a0a0']), use: 'casa', roof: 4, fund: 3, ...o }); k++; } };
  casas(-250, 2060, 12, 110, 7, {}); casas(-260, -2120, 9, 100, 9, {}); casas(560, -1880, 10, 110, 10, {}); casas(-4550, 4800, 6, 90, 11, {}); casas(-5450, 2420, 7, 120, 21, {}); casas(-1500, -2100, 6, 100, 22, {}); casas(-3450, -5120, 7, 110, 23, {}); casas(-2860, 3500, 6, 100, 24, {}); casas(-5040, -2120, 5, 90, 25, {}); casas(1250, -1330, 9, 110, 12, {}); casas(2250, 640, 8, 90, 13, { tint: '#f1ead9' });
  { const q = new Rng(12); for (const [x, z, yaw, lm] of [[2540, 460, -1.6], [2480, 220, .1, 'mansao'], [2560, 700, 2.9], [2280, 230, .8]]) { if (world.roadAt(x, z, 14)) continue; mk({ x, z, y: world.terrain(x, z) + .5, yaw, w: lm ? 34 : 26, d: lm ? 22 : 17, bay: 4.4, ny: lm ? 3 : 2, fh: 3.7, st: ST.VARANDA, gst: ST.SAGUAO, tint: q.pick(['#f6f3ec', '#efe6d6', '#e6e9ea']), use: 'mansao', name: lm ? 'Mansão Lacerda' : 'Casa de praia', lm, roof: 1, fund: 6 }); P('piscina', x + Math.sin(yaw) * (lm ? 22 : 17), z + Math.cos(yaw) * (lm ? 22 : 17), { yaw }); } }
  // galpão do ferro-velho e base rural
  mk({ x: -930, z: 800, y: world.terrain(-930, 800) + .3, yaw: .3, w: 26, d: 18, bay: 6, fh: 6, ny: 1, st: ST.GALPAO, tint: '#a08a70', use: 'galpao', name: 'Ferro-velho', roof: 5, garage: 1, fund: 3 });
}
export const zoneAt = (x, z, world) => {
  if (x < -250) { const R = naReal(x, z); if (R) return bairroReal(R, x, z); }
  if (z < 80 && z > CAIS[0][0] - 4 && x > 1380 && x < 1860) { if (z < CAIS[CAIS.length - 1][0] && x > beira(z) - 1 && x < caisX(z) + 3) return Math.abs(z - MZ.z) < MZ.b + 4 ? 'Marco Zero' : 'Cais do Porto'; if (molheSD(x, z) < 8) return Math.abs(z - ESCULT.z) < ESCULT.l / 2 + 8 ? 'Parque das Esculturas' : 'Molhe do Porto'; if (!inCity(x, z) && x > beira(z)) return x < molheX(z) ? 'Bacia do Porto' : 'Mar aberto'; }
  if (inCity(x, z)) { let best = null, bd = 1e9; for (const b of blocks) { const q = (b.cx - x) ** 2 + (b.cz - z) ** 2; if (q < bd) { bd = q; best = b; } } return bairro(best.i, best.j); }
  if (hyp(x - FAVELA.x, z - FAVELA.z) < 360) return 'Alto da Maré';
  if (polySD(x, z, CORAL) < 40) return 'Fernando de Noronha';
  if (x > coastX(z) - 90 && z > 40 && z < 1340 && x < coastX(z) + 80) return z < 320 ? 'Praia do Pina' : 'Praia de Boa Viagem';
  if (x > PORT.x0 - 60 && z > PORT.z0 - 60 && z < PORT.z1 + 60 && x < 1800) return 'Porto de Suape';
  if (hyp(x - AIRPORT.x, z - AIRPORT.z) < 720 && z > 1500) return 'Aeroporto dos Guararapes';
  if (x > 1200 && z < -1050) return 'Olinda';
  if (z < -1950 && x > -1100 && x < 500) return 'Dunas do Norte';
  if (world && world.terrain(x, z) < -.4) return 'Mar aberto';
  if (hyp(x + 5150, z - 4250) < 1250) return 'Serra das Russas'; if (x < 200 && x > -700 && z > 1700) return 'Mangue do Jaboatão'; if (x < -200) return z < -2900 && x > -3400 ? 'Mata do Norte' : x < -4200 && z < -500 && z > -3200 ? 'Estrada de Pirituba' : 'Canavial'; return 'Zona da Mata';
};

// lugares do mapa: nome, posição, e se dá para ir direto
const L_ = (n, x, z, o) => ({ n, x, z, t: 14, ...o }), nx = (i, j) => { const a = nodes[nodeId(i, j)], b = nodes[nodeId(i + 1, j + 1)]; return [(a.x + b.x) / 2, (a.z + b.z) / 2]; };
// muda quando as ruas mudam de lugar: jogo guardado em mapa antigo recomeça no ponto inicial, com o que já tinha
export const MAPA = 5;
export const LUGARES = [
  L_('Marco Zero', MZ.x - 24, MZ.z + 6, { ir: 2, t: 16, yaw: PI / 2 }), L_('Parque das Esculturas', ESCULT.x - 9, ESCULT.z + 70, { ir: 2, yaw: 2.9 }), L_('Recife Antigo', ...nx(11, 2), { ir: 1, t: 15, mn: .1 }), L_('Santo Antônio', ...nx(7, 2), { ir: 1, t: 14 }), L_('São José', ...nx(7, 5), { t: 13, mn: .13 }), L_('Boa Vista', ...nx(4, 2), { ir: 1 }), L_('Casa Forte', ...nx(1, 1), { mn: .13 }), L_('Derby', ...nx(1, 4), { mn: .13 }),
  L_('Pina', ...nx(10, 8), { mn: .13 }), L_('Boa Viagem', leste(560).x + 14, 560, { ir: 1, t: 16 }), L_('Imbiribeira', ...nx(6, 12), { mn: .13 }), L_('Afogados', ...nx(1, 10), { mn: .13 }), L_('Ipsep', ...nx(2, 15), { mn: .13 }), L_('Alto da Maré', 330, -1290, { ir: 1, t: 15 }), L_('Olinda', 1540, -1340, { ir: 1, t: 16 }), L_('Aeroporto dos Guararapes', -1180, 1470, { ir: 1 }), L_('Porto de Suape', 1290, 1590, { ir: 1, t: 15 }),
  L_('Vitória de Santo Antão', -3298, 214, { ir: 1, t: 17 }), L_('Matriz de Santo Antão', -2998, 36, { ir: 2, t: 14, vx: -3000.1, vz: 36.3, yaw: 2.067 }), L_('Igreja do Rosário', -3087, 138, { ir: 2, t: 13, mn: .1, vx: -3098.6, vz: 126, yaw: .774 }), L_('Antiga Estação e Praça Leão Coroado', -3514, 482, { ir: 2, t: 13, mn: .1, vx: -3508.5, vz: 470.5, yaw: -.737 }), L_('Colégio N. S. da Graça', -3272, -40, { ir: 2, t: 14, vx: -3228.9, vz: -18.9, yaw: 3.7904 }), L_('Maués', -5738, 274, { ir: 2, t: 15, vx: -5708, vz: 269.1, yaw: -1.35 }), L_('Rua São Vicente de Paulo', -5199, 405, { ir: 2, t: 13, mn: .1 , vx: -5170, vz: 401.6, yaw: 1.62 }), L_('Igreja de São Vicente de Paulo', -5145, 388, { ir: 2, t: 13, mn: .1, vx: -5144.4, vz: 369.8, yaw: .06 }), L_('Pirituba', -4846, -3946, { ir: 2, t: 16, vx: -4835.8, vz: -3954, yaw: -.711 }), L_('Arena JB', -3592, -4082, { ir: 2, t: 15, vx: -3593.6, vz: -4088.2, yaw: .392, alt: 1.8 }), L_('Serra das Russas', -5250, 4350, { ir: 1, t: 16 }), L_('Dunas do Norte', -260, -2140, { ir: 1 }), L_('Fernando de Noronha', 2480, 330, { ir: 1, t: 15 }),
  L_('Jussaral', -699.8, 546.6, { ir: 2, t: 16, yaw: 2.44 }), L_('Igreja de São José', -774.4, 670.7, { ir: 2, vx: -767.6, vz: 660.6, t: 13, mn: .16, yaw: -.6 }),
  L_('Shopping', ...nx(8, 9), { ir: 1, t: 12, mn: .3, p: 1 }), L_('Hospital', ...nx(3, 4), { t: 12, mn: .3, p: 1, cor: '#e33b2e' }), L_('Delegacia', ...nx(2, 4), { t: 12, mn: .3, p: 1, cor: '#3f7dff' }), L_('Oficina do Tonhão', ...nx(3, 9), { t: 12, mn: .3, p: 1, cor: '#1fb5a3' }), L_('Bar da Maré', ...nx(12, 2), { t: 12, mn: .3, p: 1, cor: '#f0b429' }),
];
