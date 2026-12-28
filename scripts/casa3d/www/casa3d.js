// Casa isométrica (maquete) em 3D. 1 unidade = 1 quadradinho. x = coluna (gx), z = linha (gy).
// Cada objeto que pode ficar na frente do herói vira uma "camada" separada (para ordenar com ele no app).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { caixa, mat, criarHeroi, estrela } from './heroi3d.js';

export const N = 13; // grade toda: casa (0 a 9) + quintal na frente e do lado (10 a 12)
export const CASA = 10;
export const PAREDE_ALTA = 1.9;
export const PAREDE_BAIXA = 0.42;
// vãos (portas): parede x=5 nas linhas 2 e 7; z=5 nas colunas 2 e 7; frente x=10 na linha 7 (cozinha -> quintal); z=10 na coluna 2 (sala -> quintal)
export const PORTAS = { x5: [2, 7], z5: [2, 7], x10: [7], z10: [2] };

const CORES = {
  madeira: '#C98A4B', madeiraEsc: '#9A6232', madeiraClara: '#E3B27A', branco: '#FAFAFF', louca: '#F4F6FF', metal: '#B8BDD6',
  vidro: '#BDEBFA', roxo: '#7B5CF0', lilas: '#A78BFA', azul: '#4B4FE0', azulEsc: '#3A3EC4', verde: '#2DBE93', verdeEsc: '#1E9C78',
  vermelho: '#FF6B5A', amarelo: '#FFD83D', rosa: '#F6A9C9', laranja: '#FFB21E', contorno: '#2A2550',
};
const PISOS = {
  quarto: ['#F2C27E', '#EBB870', '#F6CC8C'],
  banheiro: ['#E2F6FF', '#C3EBFC'],
  sala: ['#F6D49C', '#F0CB8E', '#F9DCAA'],
  cozinha: ['#FFF3CC', '#FFE09A'],
};
const PAREDES = { quarto: '#C7B3FF', banheiro: '#BFEBFF', sala: '#FFD3A1', cozinha: '#FFE38F' };

function comodoDe(gx, gy) {
  if (gx >= CASA || gy >= CASA) return 'quintal';
  if (gy < 5) return gx < 5 ? 'quarto' : 'banheiro';
  return gx < 5 ? 'sala' : 'cozinha';
}

const B = (w, h, d, cor, r, extra) => caixa(w, h, d, cor, r ?? 0.03, extra);
const em = (m, x, y, z) => {
  m.position.set(x, y, z);
  return m;
};
function cil(rt, rb, h, cor, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(cor));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function esfera(r, cor, seg = 16) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), mat(cor));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// ---------------------------------------------------------------- móveis (cada um num Group, origem no canto do primeiro quadradinho)
function cama() {
  const g = new THREE.Group();
  g.add(em(B(1.3, 0.22, 1.9, CORES.madeira), 1.0, 0.16, 1.02));
  g.add(em(B(1.2, 0.16, 1.8, CORES.branco, 0.06), 1.0, 0.33, 1.02));
  g.add(em(B(1.24, 0.12, 1.15, CORES.lilas, 0.05), 1.0, 0.4, 1.42));
  g.add(em(B(0.8, 0.12, 0.38, CORES.branco, 0.06), 1.0, 0.45, 0.38));
  g.add(em(B(1.36, 0.85, 0.12, CORES.roxo, 0.05), 1.0, 0.43, 0.07));
  const est = estrela(0.13, 0.03, CORES.amarelo);
  est.position.set(1.0, 0.62, 0.14);
  g.add(est);
  return g;
}
function criadoMudo() {
  const g = new THREE.Group();
  g.add(em(B(0.62, 0.5, 0.55, CORES.madeiraClara), 0.5, 0.25, 0.34));
  g.add(em(B(0.5, 0.04, 0.02, CORES.madeiraEsc), 0.5, 0.3, 0.62));
  g.add(em(cil(0.13, 0.16, 0.06, CORES.azul), 0.5, 0.53, 0.32));
  g.add(em(cil(0.025, 0.025, 0.28, CORES.metal), 0.5, 0.7, 0.32));
  g.add(em(cil(0.12, 0.2, 0.22, CORES.amarelo), 0.5, 0.92, 0.32));
  return g;
}
function armario() {
  const g = new THREE.Group();
  g.add(em(B(1.8, 1.55, 0.6, CORES.madeira, 0.05), 1.0, 0.8, 0.34));
  g.add(em(B(0.86, 1.36, 0.04, CORES.madeiraClara, 0.02), 0.55, 0.84, 0.65));
  g.add(em(B(0.86, 1.36, 0.04, CORES.madeiraClara, 0.02), 1.45, 0.84, 0.65));
  g.add(em(B(0.05, 0.16, 0.05, CORES.amarelo, 0.02), 0.94, 0.84, 0.68));
  g.add(em(B(0.05, 0.16, 0.05, CORES.amarelo, 0.02), 1.06, 0.84, 0.68));
  return g;
}
function estanteBrinquedos() {
  const g = new THREE.Group();
  g.add(em(B(0.55, 0.7, 0.9, CORES.madeiraClara), 0.3, 0.35, 0.5));
  [['#FF6B5A', 0.62], ['#2DBE93', 0.36]].forEach(([c, z]) => g.add(em(B(0.26, 0.24, 0.26, c, 0.05), 0.42, 0.84, z)));
  g.add(em(esfera(0.13, '#5CC8F2'), 0.4, 0.83, 0.15));
  return g;
}
function chuveiro() {
  const g = new THREE.Group();
  g.add(em(B(0.95, 0.1, 0.95, CORES.louca, 0.04), 0.5, 0.05, 0.5));
  g.add(em(B(0.6, 0.02, 0.6, '#9ED8F2', 0.01), 0.5, 0.11, 0.5));
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.6, 0.92), new THREE.MeshStandardMaterial({ color: CORES.vidro, transparent: true, opacity: 0.38, roughness: 0.1 }));
  vidro.position.set(0.96, 0.9, 0.5);
  const vidro2 = vidro.clone();
  vidro2.geometry = new THREE.BoxGeometry(0.92, 1.6, 0.04);
  vidro2.position.set(0.5, 0.9, 0.96);
  g.add(vidro, vidro2);
  g.add(em(B(0.05, 1.62, 0.05, CORES.metal, 0.02), 0.96, 0.9, 0.96));
  g.add(em(cil(0.02, 0.02, 0.5, CORES.metal), 0.45, 1.6, 0.1));
  g.add(em(cil(0.16, 0.12, 0.06, CORES.metal), 0.45, 1.5, 0.3));
  return g;
}
function pia() {
  const g = new THREE.Group();
  g.add(em(B(0.8, 0.62, 0.55, CORES.branco, 0.05), 0.5, 0.31, 0.3));
  g.add(em(B(0.86, 0.1, 0.62, CORES.louca, 0.04), 0.5, 0.66, 0.33));
  g.add(em(B(0.52, 0.04, 0.36, '#9ED8F2', 0.02), 0.5, 0.7, 0.36));
  g.add(em(cil(0.025, 0.025, 0.2, CORES.metal), 0.5, 0.8, 0.12));
  g.add(em(B(0.04, 0.04, 0.16, CORES.metal, 0.015), 0.5, 0.88, 0.2));
  return g;
}
function vaso() {
  const g = new THREE.Group();
  g.add(em(B(0.5, 0.5, 0.2, CORES.louca, 0.06), 0.5, 0.62, 0.14));
  g.add(em(cil(0.2, 0.16, 0.36, CORES.louca), 0.5, 0.18, 0.46));
  g.add(em(cil(0.24, 0.24, 0.06, CORES.branco), 0.5, 0.39, 0.46));
  g.add(em(cil(0.15, 0.15, 0.02, '#9ED8F2'), 0.5, 0.42, 0.46));
  g.add(em(B(0.1, 0.04, 0.05, CORES.metal, 0.015), 0.62, 0.84, 0.15));
  return g;
}
function sofa() {
  const g = new THREE.Group(); // 1 de fundo (x) por 3 de comprimento (z), encostado em x = 0
  g.add(em(B(0.85, 0.32, 2.8, '#7A7EF2', 0.08), 0.48, 0.2, 1.5));
  g.add(em(B(0.25, 0.62, 2.8, '#6367E6', 0.08), 0.15, 0.48, 1.5));
  [0.27, 2.73].forEach((z) => g.add(em(B(0.85, 0.48, 0.22, '#6367E6', 0.08), 0.48, 0.3, z)));
  [0.85, 1.5, 2.15].forEach((z) => g.add(em(B(0.58, 0.12, 0.62, '#9497F7', 0.05), 0.55, 0.42, z)));
  g.add(em(B(0.2, 0.32, 0.32, CORES.amarelo, 0.08), 0.36, 0.62, 2.25));
  return g;
}
function gato() {
  const g = new THREE.Group(); // gatinho laranja dormindo
  const L = '#FF9A4A';
  g.add(em(B(0.36, 0.17, 0.24, L, 0.07), 0, 0.085, 0));
  g.add(em(B(0.2, 0.17, 0.2, L, 0.07), 0.18, 0.12, 0.04));
  [-0.06, 0.06].forEach((z) => g.add(em(B(0.05, 0.07, 0.05, L, 0.015), 0.2, 0.23, 0.04 + z)));
  g.add(em(B(0.32, 0.06, 0.07, '#E57D2E', 0.03), -0.04, 0.05, 0.14));
  [-0.045, 0.045].forEach((z) => g.add(em(B(0.012, 0.012, 0.035, CORES.contorno, 0.004), 0.285, 0.15, 0.04 + z)));
  return g;
}
function caixaBrinquedos() {
  const g = new THREE.Group();
  g.add(em(B(0.75, 0.42, 0.75, '#FF8A6B', 0.05), 0.5, 0.21, 0.5));
  g.add(em(B(0.8, 0.07, 0.8, '#FFB21E', 0.03), 0.5, 0.45, 0.5));
  g.add(em(esfera(0.16, '#4B4FE0'), 0.42, 0.6, 0.42));
  g.add(em(B(0.18, 0.18, 0.18, '#2DBE93', 0.04), 0.66, 0.57, 0.66));
  return g;
}
function estanteLivros() {
  const g = new THREE.Group(); // 2 de largura (x), encostada em z = 0 do quadradinho, aberta para +z
  const M = CORES.madeira;
  g.add(em(B(1.8, 1.25, 0.05, CORES.madeiraEsc, 0.02), 1.0, 0.63, 0.06));
  [0.12, 1.88].forEach((x) => g.add(em(B(0.07, 1.25, 0.45, M, 0.02), x, 0.63, 0.26)));
  [0.04, 0.45, 0.86, 1.25].forEach((y) => g.add(em(B(1.83, 0.06, 0.47, M, 0.02), 1.0, y, 0.26)));
  const cores = ['#FF6B5A', '#4B4FE0', '#2DBE93', '#FFD83D', '#F6A9C9', '#5CC8F2', '#A78BFA', '#FF9A4A'];
  for (let prat = 0; prat < 3; prat++) {
    let x = 0.2;
    let i = prat * 3;
    while (x < 1.7) {
      const w = 0.08 + ((i * 37) % 5) * 0.012;
      const h = 0.26 + ((i * 53) % 4) * 0.025;
      const pula = prat === 1 && x > 1.05 && x < 1.4;
      if (!pula) {
        const livro = em(B(w, h, 0.3, cores[i % cores.length], 0.015), x + w / 2, 0.07 + prat * 0.41 + h / 2, 0.25);
        if (prat === 2 && x > 1.5) livro.rotation.z = -0.25;
        g.add(livro);
      }
      x += w + 0.02;
      i++;
    }
  }
  return g;
}
function planta() {
  const g = new THREE.Group();
  g.add(em(cil(0.2, 0.15, 0.32, '#E07A4F'), 0.5, 0.16, 0.5));
  g.add(em(cil(0.21, 0.21, 0.05, '#C9643D'), 0.5, 0.33, 0.5));
  [[0, 0.6, 0, 0.22], [0.12, 0.78, 0.08, 0.17], [-0.1, 0.76, -0.06, 0.16], [0.02, 0.92, -0.02, 0.13]].forEach(([x, y, z, r], i) =>
    g.add(em(esfera(r, i % 2 ? CORES.verdeEsc : CORES.verde, 12), 0.5 + x, y, 0.5 + z)),
  );
  return g;
}
function carrinho() {
  const g = new THREE.Group();
  g.add(em(B(0.34, 0.1, 0.2, '#FF5A4A', 0.04), 0, 0.09, 0));
  g.add(em(B(0.18, 0.09, 0.17, '#FF5A4A', 0.04), -0.02, 0.18, 0));
  g.add(em(B(0.1, 0.06, 0.175, '#BDEBFA', 0.02), 0.04, 0.18, 0));
  [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]].forEach(([x, z]) => {
    const r = cil(0.045, 0.045, 0.04, CORES.contorno, 12);
    r.rotation.x = Math.PI / 2;
    g.add(em(r, x, 0.045, z));
  });
  return g;
}
function geladeira() {
  const g = new THREE.Group();
  g.add(em(B(0.82, 1.7, 0.75, CORES.branco, 0.07), 0.5, 0.85, 0.45));
  g.add(em(B(0.8, 0.02, 0.02, '#D5D8EA', 0.005), 0.5, 1.15, 0.83));
  g.add(em(B(0.05, 0.36, 0.05, CORES.metal, 0.02), 0.78, 1.4, 0.85));
  g.add(em(B(0.05, 0.4, 0.05, CORES.metal, 0.02), 0.78, 0.8, 0.85));
  g.add(em(estrela(0.06, 0.02, CORES.vermelho), 0.4, 1.4, 0.83));
  g.add(em(B(0.12, 0.12, 0.02, CORES.verde, 0.02), 0.25, 0.9, 0.83));
  return g;
}
function bancada() {
  const g = new THREE.Group(); // 2 de largura (x): pia em gx 8 e fogão em gx 9
  g.add(em(B(1.9, 0.72, 0.62, CORES.madeiraClara, 0.04), 1.0, 0.36, 0.34));
  g.add(em(B(1.96, 0.08, 0.7, '#F4F1FF', 0.03), 1.0, 0.76, 0.36));
  [0.5, 1.5].forEach((x) => g.add(em(B(0.8, 0.5, 0.03, CORES.madeira, 0.02), x, 0.38, 0.66)));
  g.add(em(B(0.5, 0.04, 0.4, '#9ED8F2', 0.02), 0.5, 0.8, 0.36));
  g.add(em(cil(0.025, 0.025, 0.22, CORES.metal), 0.5, 0.92, 0.1));
  g.add(em(B(0.04, 0.04, 0.16, CORES.metal, 0.015), 0.5, 1.01, 0.18));
  g.add(em(B(0.78, 0.03, 0.56, '#3C3A58', 0.02), 1.5, 0.81, 0.36));
  [[1.32, 0.24], [1.68, 0.24], [1.32, 0.5], [1.68, 0.5]].forEach(([x, z]) => g.add(em(cil(0.1, 0.1, 0.02, '#5E5C80'), x, 0.835, z)));
  g.add(em(cil(0.17, 0.15, 0.14, '#FF6B5A'), 1.32, 0.92, 0.5));
  return g;
}
function mesa() {
  const g = new THREE.Group(); // 2x2, mesa no meio e 2 cadeiras
  g.add(em(B(1.25, 0.08, 1.25, CORES.madeira, 0.04), 1.0, 0.66, 1.0));
  [[0.48, 0.48], [1.52, 0.48], [0.48, 1.52], [1.52, 1.52]].forEach(([x, z]) => g.add(em(B(0.08, 0.62, 0.08, CORES.madeiraEsc, 0.02), x, 0.31, z)));
  [0.18, 1.82].forEach((x, i) => {
    g.add(em(B(0.36, 0.06, 0.4, CORES.verde, 0.03), x, 0.4, 1.0));
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => g.add(em(B(0.05, 0.38, 0.05, CORES.madeiraEsc, 0.015), x + sx * 0.13, 0.19, 1.0 + sz * 0.15))));
    g.add(em(B(0.06, 0.4, 0.4, CORES.verdeEsc, 0.03), i ? x + 0.16 : x - 0.16, 0.62, 1.0));
  });
  g.add(em(cil(0.2, 0.17, 0.03, CORES.branco), 0.78, 0.72, 1.0));
  g.add(em(cil(0.2, 0.17, 0.03, CORES.branco), 1.22, 0.72, 1.0));
  const maca = esfera(0.09, CORES.vermelho, 12);
  g.add(em(maca, 1.0, 0.79, 0.7));
  g.add(em(B(0.015, 0.05, 0.015, '#6B4226', 0.005), 1.0, 0.89, 0.7));
  return g;
}
function cachorro() {
  const g = new THREE.Group(); // caminha + cachorrinho deitado
  g.add(em(cil(0.42, 0.42, 0.14, '#7FB9D3', 24), 0.5, 0.07, 0.5));
  g.add(em(cil(0.32, 0.32, 0.06, '#BFE3F2', 24), 0.5, 0.13, 0.5));
  const W = '#FFF7EC';
  const M = '#B07848';
  g.add(em(B(0.4, 0.2, 0.25, W, 0.08), 0.45, 0.25, 0.5));
  g.add(em(B(0.22, 0.2, 0.22, W, 0.07), 0.7, 0.32, 0.5));
  g.add(em(B(0.1, 0.08, 0.12, W, 0.03), 0.82, 0.28, 0.5));
  g.add(em(B(0.03, 0.03, 0.04, CORES.contorno, 0.01), 0.88, 0.31, 0.5));
  [-1, 1].forEach((s) => g.add(em(B(0.06, 0.14, 0.06, M, 0.02), 0.68, 0.33, 0.5 + s * 0.12)));
  g.add(em(B(0.14, 0.12, 0.2, M, 0.04), 0.38, 0.32, 0.47));
  [-0.035, 0.035].forEach((z) => g.add(em(B(0.012, 0.012, 0.02, CORES.contorno, 0.004), 0.81, 0.36, 0.5 + z)));
  return g;
}


function casinhaCachorro() {
  const g = new THREE.Group(); // casinha vermelha com o cachorro deitado na porta
  g.add(em(B(0.8, 0.5, 0.75, '#FF8A6B', 0.04), 0.5, 0.27, 0.45));
  const telhado = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.62, 0.42, 4, 1), mat('#C2524A'));
  telhado.rotation.y = Math.PI / 4;
  telhado.position.set(0.5, 0.72, 0.45);
  telhado.castShadow = true;
  g.add(telhado);
  g.add(em(B(0.34, 0.34, 0.03, '#5A2E2A', 0.1), 0.5, 0.22, 0.83));
  const W = '#FFF7EC';
  const M = '#B07848';
  const cao = new THREE.Group();
  cao.add(em(B(0.36, 0.18, 0.24, W, 0.08), 0, 0.12, 0));
  cao.add(em(B(0.22, 0.2, 0.22, W, 0.07), 0.0, 0.2, 0.2));
  cao.add(em(B(0.1, 0.07, 0.1, W, 0.03), 0.0, 0.16, 0.33));
  cao.add(em(B(0.035, 0.03, 0.03, CORES.contorno, 0.01), 0.0, 0.19, 0.38));
  [-1, 1].forEach((sx) => cao.add(em(B(0.06, 0.13, 0.06, M, 0.02), sx * 0.12, 0.22, 0.17)));
  cao.add(em(B(0.14, 0.1, 0.18, M, 0.04), -0.06, 0.21, -0.04));
  [-0.035, 0.035].forEach((x) => cao.add(em(B(0.02, 0.012, 0.012, CORES.contorno, 0.004), x, 0.24, 0.31)));
  cao.position.set(0.25, 0, 1.15);
  cao.rotation.y = 0.5;
  g.add(cao);
  return g;
}
function balanco() {
  const g = new THREE.Group(); // estrutura de madeira com balanço (2 quadradinhos em z)
  const M = CORES.madeira;
  [[0.15, 0.1], [0.85, 0.1], [0.15, 1.9], [0.85, 1.9]].forEach(([x, z]) => {
    const p = B(0.08, 1.4, 0.08, M, 0.02);
    p.position.set(x, 0.68, z);
    p.rotation.x = z < 1 ? 0.18 : -0.18;
    g.add(p);
  });
  g.add(em(B(0.08, 0.08, 1.95, M, 0.02), 0.5, 1.35, 1.0));
  [0.15, 0.85].forEach((x) => g.add(em(B(0.06, 0.06, 1.95, M, 0.02), x, 1.32, 1.0)));
  [0.75, 1.25].forEach((z) => g.add(em(B(0.015, 0.9, 0.015, '#C9C9DE', 0.005), 0.5, 0.88, z)));
  g.add(em(B(0.3, 0.05, 0.6, '#FF6B5A', 0.02), 0.5, 0.42, 1.0));
  return g;
}
function canteiro() {
  const g = new THREE.Group(); // canteiro de flores (2 quadradinhos em z)
  g.add(em(B(0.8, 0.2, 1.8, '#C98A4B', 0.04), 0.5, 0.1, 1.0));
  g.add(em(B(0.7, 0.05, 1.7, '#7A4E2D', 0.02), 0.5, 0.2, 1.0));
  const cores = ['#FF6FA8', '#FFD83D', '#A78BFA', '#FF8A6B', '#5CC8F2'];
  for (let i = 0; i < 9; i++) {
    const x = 0.28 + (i % 3) * 0.22;
    const z = 0.3 + Math.floor(i / 3) * 0.6 + (i % 2) * 0.1;
    g.add(em(B(0.025, 0.22, 0.025, CORES.verdeEsc, 0.008), x, 0.32, z));
    g.add(em(esfera(0.075, cores[i % cores.length], 10), x, 0.45, z));
    g.add(em(esfera(0.03, '#FFF4C2', 8), x, 0.48, z + 0.05));
  }
  return g;
}
function arbusto() {
  const g = new THREE.Group();
  [[0.5, 0.3, 0.5, 0.32], [0.3, 0.25, 0.65, 0.24], [0.7, 0.24, 0.35, 0.23], [0.55, 0.5, 0.45, 0.2]].forEach(([x, y, z, r], i) =>
    g.add(em(esfera(r, i % 2 ? CORES.verdeEsc : '#3CCB9C', 12), x, y, z)),
  );
  return g;
}
function caixaCorreio() {
  const g = new THREE.Group();
  g.add(em(B(0.08, 0.7, 0.08, CORES.madeiraEsc, 0.02), 0.5, 0.35, 0.5));
  g.add(em(B(0.3, 0.24, 0.44, '#4B4FE0', 0.08), 0.5, 0.8, 0.5));
  g.add(em(B(0.03, 0.18, 0.05, '#FF6B5A', 0.01), 0.67, 0.92, 0.42));
  g.add(em(B(0.03, 0.06, 0.12, '#FF6B5A', 0.01), 0.67, 1.01, 0.36));
  return g;
}
function caixaAreia() {
  const g = new THREE.Group(); // 2x2
  g.add(em(B(1.8, 0.22, 1.8, CORES.madeiraClara, 0.05), 1.0, 0.11, 1.0));
  g.add(em(B(1.6, 0.06, 1.6, '#F6DFA0', 0.04), 1.0, 0.2, 1.0));
  g.add(em(cil(0.14, 0.11, 0.2, '#5CC8F2'), 0.6, 0.32, 0.7));
  g.add(em(B(0.2, 0.03, 0.08, '#FF6B5A', 0.01), 1.3, 0.25, 1.3));
  const castelo = B(0.3, 0.22, 0.3, '#EBCB7C', 0.03);
  g.add(em(castelo, 1.3, 0.34, 0.7));
  [[1.18, 0.58], [1.42, 0.58], [1.18, 0.82], [1.42, 0.82]].forEach(([x, z]) => g.add(em(B(0.07, 0.08, 0.07, '#EBCB7C', 0.01), x, 0.49, z)));
  return g;
}
function bolaGrama() {
  const g = new THREE.Group();
  const b = esfera(0.18, '#FF6B5A', 20);
  g.add(em(b, 0, 0.18, 0));
  g.add(em(B(0.37, 0.07, 0.37, '#FFFFFF', 0.035), 0, 0.18, 0));
  return g;
}
function arvore(alt = 1.0) {
  const g = new THREE.Group();
  g.add(em(cil(0.12, 0.16, 1.0 * alt, '#9A6232', 10), 0, 0.5 * alt, 0));
  [[0, 1.25, 0, 0.62], [0.32, 1.05, 0.15, 0.45], [-0.3, 1.1, -0.1, 0.48], [0.05, 1.6, 0.05, 0.42]].forEach(([x, y, z, r], i) =>
    g.add(em(esfera(r, i % 2 ? '#46A302' : '#58CC02', 14), x, y * alt, z)),
  );
  return g;
}
function cercaTrecho(eixo, de, ate) {
  const g = new THREE.Group(); // cerquinha branca na borda do quintal
  const len = ate - de;
  const n = Math.round(len * 3);
  for (let i = 0; i <= n; i++) {
    const t = de + (i / n) * len;
    const r = B(0.08, 0.42, 0.06, '#FFFFFF', 0.025);
    if (eixo === 'x') r.position.set(N + 0.05, 0.19, t);
    else r.position.set(t, 0.19, N + 0.05);
    g.add(r);
  }
  [0.12, 0.3].forEach((y) => {
    const t = eixo === 'x' ? B(0.04, 0.05, len, '#F1EEFF', 0.015) : B(len, 0.05, 0.04, '#F1EEFF', 0.015);
    t.position.set(eixo === 'x' ? N + 0.03 : de + len / 2, y, eixo === 'x' ? de + len / 2 : N + 0.03);
    g.add(t);
  });
  return g;
}

// ---------------------------------------------------------------- planta da casa
/**
 * Objetos da casa. `pe`: [gx0, gy0, gx1, gy1] (inclusive) = quadradinhos ocupados (o herói não pisa).
 * `camada`: true = imagem separada, ordenada com o herói; false = fica no fundo.
 * `nome`: tocar fala o nome. `tarefa`: o hábito que acontece ali. `chegada`: onde o herói para.
 */
export const OBJETOS = [
  { id: 'cama', criar: cama, em: [0, 0], pe: [0, 0, 1, 1], nome: 'Cama', tarefa: 'quarto', chegada: [2, 1] },
  { id: 'criadoMudo', criar: criadoMudo, em: [2, 0], pe: [2, 0, 2, 0], nome: 'Abajur', chegada: [2, 1] },
  { id: 'armario', criar: armario, em: [3, 0], pe: [3, 0, 4, 0], nome: 'Armário', tarefa: 'arrumar', chegada: [3, 1] },
  { id: 'estanteBrinquedos', criar: estanteBrinquedos, em: [0, 3], pe: [0, 3, 0, 3], nome: 'Brinquedos', chegada: [1, 3] },
  { id: 'chuveiro', criar: chuveiro, em: [5, 0], pe: [5, 0, 5, 0], nome: 'Chuveiro', tarefa: 'banho', chegada: [5, 1] },
  { id: 'pia', criar: pia, em: [7, 0], pe: [7, 0, 7, 0], nome: 'Pia', tarefa: 'dentes', chegada: [7, 1] },
  { id: 'vaso', criar: vaso, em: [9, 0], pe: [9, 0, 9, 0], nome: 'Vaso', tarefa: 'higiene', chegada: [9, 1] },
  { id: 'caixaBrinquedos', criar: caixaBrinquedos, em: [0, 5], pe: [0, 5, 0, 5], nome: 'Caixa de brinquedos', tarefa: 'brincar', chegada: [1, 5] },
  { id: 'sofa', criar: sofa, em: [0, 6], pe: [0, 6, 0, 8], nome: 'Sofá', tarefa: 'comunicar', chegada: [1, 7] },
  { id: 'gato', criar: gato, em: [0.48, 6.55], pe: [0, 6, 0, 6], nome: 'Gato', chegada: [1, 6], sobre: 'sofa', y: 0.48 },
  { id: 'estanteLivros', criar: estanteLivros, em: [3, 5], pe: [3, 5, 4, 5], nome: 'Livros', chegada: [3, 6] },
  { id: 'planta', criar: planta, em: [0, 9], pe: [0, 9, 0, 9], nome: 'Planta', chegada: [1, 9] },
  { id: 'carrinho', criar: carrinho, em: [3.5, 8.5], pe: [3, 8, 3, 8], nome: 'Carrinho', chegada: [2, 8], rot: 0.6 },
  // (fora do canto x=5 / z=5: o pilar desse cruzamento "entrava" na geladeira no desenho)
  { id: 'geladeira', criar: geladeira, em: [6, 5], pe: [6, 5, 6, 5], nome: 'Geladeira', chegada: [6, 6] },
  { id: 'bancada', criar: bancada, em: [8, 5], pe: [8, 5, 9, 5], nome: 'Pia da cozinha', tarefa: 'maos', chegada: [8, 6] },
  { id: 'mesa', criar: mesa, em: [7, 7], pe: [7, 7, 8, 8], nome: 'Mesa', tarefa: 'comer', chegada: [6, 8] },
  // quintal
  { id: 'casinhaCachorro', criar: casinhaCachorro, em: [6, 11], pe: [6, 11, 6, 12], nome: 'Cachorro', chegada: [5, 12] },
  { id: 'balanco', criar: balanco, em: [11, 5], pe: [11, 5, 11, 6], nome: 'Balanço', chegada: [10, 6] },
  { id: 'canteiro', criar: canteiro, em: [12, 1], pe: [12, 1, 12, 2], nome: 'Flores', chegada: [11, 2] },
  { id: 'arbusto', criar: arbusto, em: [10, 0], pe: [10, 0, 10, 0], nome: 'Arbusto', chegada: [11, 0] },
  { id: 'caixaCorreio', criar: caixaCorreio, em: [0, 12], pe: [0, 12, 0, 12], nome: 'Caixa de correio', chegada: [1, 12] },
  { id: 'caixaAreia', criar: caixaAreia, em: [9, 11], pe: [9, 11, 10, 12], nome: 'Caixa de areia', chegada: [8, 12] },
  { id: 'bola', criar: bolaGrama, em: [12.5, 10.5], pe: [12, 10, 12, 10], nome: 'Bola', chegada: [11, 10] },
].map((o) => ({ camada: true, ...o }));

/** Árvores do cenário, atrás das paredes do fundo (só enfeite, o herói não chega lá). */
const ARVORES = [
  [-1.4, 1.6, 1.05], [-1.7, 4.4, 0.9], [-1.5, 8.2, 1.1], [-1.3, 11.8, 0.85],
  [1.8, -1.5, 0.95], [4.6, -1.7, 1.1], [8.0, -1.4, 0.9], [11.4, -1.6, 1.05], [-1.6, -1.6, 1.15],
];

export const INICIO = [2, 3];

/** Paredes baixas internas, em trechos (cada trecho é uma camada). */
export function trechosParede() {
  const out = [];
  const corte = (portas) => {
    const t = [];
    let ini = 0;
    for (let i = 0; i <= CASA; i++) {
      if (i === CASA || portas.includes(i) || i === 5) {
        if (i > ini) t.push([ini, i]);
        ini = portas.includes(i) ? i + 1 : i;
      }
    }
    return t;
  };
  corte(PORTAS.x5).forEach(([a, b]) => out.push({ id: `px5_${a}`, eixo: 'x', em: 5, de: a, ate: b }));
  corte(PORTAS.z5).forEach(([a, b]) => out.push({ id: `pz5_${a}`, eixo: 'z', em: 5, de: a, ate: b }));
  corte(PORTAS.x10).forEach(([a, b]) => out.push({ id: `px10_${a}`, eixo: 'x', em: CASA, de: a, ate: b }));
  corte(PORTAS.z10).forEach(([a, b]) => out.push({ id: `pz10_${a}`, eixo: 'z', em: CASA, de: a, ate: b }));
  return out;
}

function paredeBaixa(t) {
  const g = new THREE.Group();
  const len = t.ate - t.de;
  const dentro = t.em === CASA ? CASA - 1 : t.em; // a parede da frente leva a cor do cômodo de dentro
  const cor = t.eixo === 'x' ? PAREDES[comodoDe(dentro, t.de)] : PAREDES[comodoDe(t.de, dentro)];
  const esp = 0.14;
  const m = B(t.eixo === 'x' ? esp : len, PAREDE_BAIXA, t.eixo === 'x' ? len : esp, cor, 0.04);
  const topo = B(t.eixo === 'x' ? esp + 0.04 : len + 0.02, 0.05, t.eixo === 'x' ? len + 0.02 : esp + 0.04, '#FFFFFF', 0.02);
  if (t.eixo === 'x') {
    m.position.set(t.em, PAREDE_BAIXA / 2, t.de + len / 2);
    topo.position.set(t.em, PAREDE_BAIXA, t.de + len / 2);
  } else {
    m.position.set(t.de + len / 2, PAREDE_BAIXA / 2, t.em);
    topo.position.set(t.de + len / 2, PAREDE_BAIXA, t.em);
  }
  g.add(m, topo);
  return g;
}

/** Monta a cena inteira. Devolve o grupo do fundo e as camadas (com caixa no chão para ordenar). */
export function montarCasa(cena) {
  const fundo = new THREE.Group();
  cena.add(fundo);

  // Ilha de grama (com terra embaixo, como uma maquete flutuando)
  const M0 = -2.6, M1 = N + 0.6; // borda da ilha
  const larg = M1 - M0;
  const terra = B(larg, 0.9, larg, '#C98A4B', 0.25);
  terra.position.set((M0 + M1) / 2, -0.55, (M0 + M1) / 2);
  const terra2 = B(larg - 0.3, 0.5, larg - 0.3, '#A66C35', 0.25);
  terra2.position.set((M0 + M1) / 2, -1.1, (M0 + M1) / 2);
  const grama = B(larg + 0.04, 0.18, larg + 0.04, '#7BD86C', 0.12);
  grama.position.set((M0 + M1) / 2, -0.14, (M0 + M1) / 2);
  [terra, terra2, grama].forEach((m) => (m.castShadow = false));
  fundo.add(terra, terra2, grama);
  // Gramado do quintal em listras (como grama cortada)
  for (let gx = 0; gx < N; gx++)
    for (let gy = 0; gy < N; gy++) {
      if (gx < CASA && gy < CASA) continue;
      const t = B(0.98, 0.04, 0.98, (gx + gy) % 2 ? '#8BE07C' : '#81DB72', 0.02);
      t.position.set(gx + 0.5, -0.04, gy + 0.5);
      t.castShadow = false;
      fundo.add(t);
    }
  // Fundação da casa (degrau de pedra clara em volta)
  const base = B(CASA + 0.24, 0.16, CASA + 0.24, '#ECE7F8', 0.05);
  base.position.set(CASA / 2, -0.06, CASA / 2);
  base.castShadow = false;
  fundo.add(base);
  // Caminho de pedras da porta da sala até o portão
  [[2.5, 10.5], [2.35, 11.45], [2.6, 12.4], [2.45, 13.25]].forEach(([x, z], i) => {
    const pedra = cil(0.3 - (i % 2) * 0.04, 0.3, 0.05, '#E3DDF0', 14);
    pedra.position.set(x, -0.005, z);
    pedra.castShadow = false;
    fundo.add(pedra);
  });
  // Árvores do cenário (atrás das paredes)
  for (const [x, z, a] of ARVORES) {
    const t = arvore(a);
    t.position.set(x, -0.05, z);
    fundo.add(t);
  }

  // Pisos: tábuas (madeira) ou azulejos, cada quadradinho com uma leve variação
  for (let gx = 0; gx < CASA; gx++)
    for (let gy = 0; gy < CASA; gy++) {
      const c = comodoDe(gx, gy);
      const cores = PISOS[c];
      if (c === 'quarto' || c === 'sala') {
        for (let k = 0; k < 3; k++) {
          const cor = cores[(gx * 7 + gy * 3 + k * 5) % cores.length];
          const t = B(0.98, 0.06, 0.315, cor, 0.015);
          t.position.set(gx + 0.5, 0.0, gy + 0.17 + k * 0.33);
          t.castShadow = false;
          fundo.add(t);
        }
      } else {
        const cor = cores[(gx + gy) % 2];
        const t = B(0.97, 0.06, 0.97, cor, 0.02);
        t.position.set(gx + 0.5, 0.0, gy + 0.5);
        t.castShadow = false;
        fundo.add(t);
      }
    }

  // Tapetes (no fundo, o herói pisa)
  const tapete = cil(1.05, 1.05, 0.03, '#F6C9DD', 40);
  tapete.position.set(2.6, 0.045, 2.5);
  tapete.castShadow = false;
  fundo.add(tapete);
  const tapete2 = cil(0.75, 0.75, 0.035, '#FFFFFF', 40);
  tapete2.position.set(2.6, 0.05, 2.5);
  tapete2.material = mat('#F9DDEA');
  tapete2.castShadow = false;
  fundo.add(tapete2);
  const tBrincar = B(2.0, 0.03, 2.0, '#B9A6F5', 0.08);
  tBrincar.position.set(3.0, 0.045, 8.0);
  tBrincar.castShadow = false;
  fundo.add(tBrincar);
  const tBrincar2 = B(1.6, 0.035, 1.6, '#D6C9FB', 0.06);
  tBrincar2.position.set(3.0, 0.05, 8.0);
  tBrincar2.castShadow = false;
  fundo.add(tBrincar2);
  const tBanho = B(0.8, 0.03, 0.5, CORES.verde, 0.06);
  tBanho.position.set(7.0, 0.045, 1.5);
  tBanho.castShadow = false;
  fundo.add(tBanho);

  // Paredes altas do fundo (x = 0 e z = 0), com rodapé, topo, janelas e quadros
  const esp = 0.18;
  const paredeX = (z0, z1, cor) => {
    const m = B(esp, PAREDE_ALTA, z1 - z0, cor, 0.03);
    m.position.set(-esp / 2, PAREDE_ALTA / 2, (z0 + z1) / 2);
    const rod = B(0.03, 0.12, z1 - z0, '#FFFFFF', 0.01);
    rod.position.set(0.015, 0.1, (z0 + z1) / 2);
    const topo = B(esp + 0.06, 0.08, z1 - z0 + 0.02, '#FFFFFF', 0.02);
    topo.position.set(-esp / 2, PAREDE_ALTA, (z0 + z1) / 2);
    fundo.add(m, rod, topo);
  };
  const paredeZ = (x0, x1, cor) => {
    const m = B(x1 - x0, PAREDE_ALTA, esp, cor, 0.03);
    m.position.set((x0 + x1) / 2, PAREDE_ALTA / 2, -esp / 2);
    const rod = B(x1 - x0, 0.12, 0.03, '#FFFFFF', 0.01);
    rod.position.set((x0 + x1) / 2, 0.1, 0.015);
    const topo = B(x1 - x0 + 0.02, 0.08, esp + 0.06, '#FFFFFF', 0.02);
    topo.position.set((x0 + x1) / 2, PAREDE_ALTA, -esp / 2);
    fundo.add(m, rod, topo);
  };
  paredeX(-esp, 5, PAREDES.quarto);
  paredeX(5, CASA, PAREDES.sala);
  paredeZ(0, 5, PAREDES.quarto);
  paredeZ(5, CASA, PAREDES.banheiro);
  const canto = B(esp, PAREDE_ALTA + 0.08, esp, '#FFFFFF', 0.02);
  canto.position.set(-esp / 2, PAREDE_ALTA / 2 + 0.04, -esp / 2);
  fundo.add(canto);

  const janelaX = (z, larg, alt, y) => {
    const moldura = B(0.06, alt + 0.1, larg + 0.1, '#FFFFFF', 0.02);
    moldura.position.set(0.02, y, z);
    const vidro = B(0.05, alt, larg, '#9ED8F2', 0.015, { roughness: 0.15 });
    vidro.position.set(0.045, y, z);
    const cruz = B(0.03, alt, 0.04, '#FFFFFF', 0.01);
    cruz.position.set(0.07, y, z);
    const cruz2 = B(0.03, 0.04, larg, '#FFFFFF', 0.01);
    cruz2.position.set(0.07, y, z);
    fundo.add(moldura, vidro, cruz, cruz2);
  };
  const janelaZ = (x, larg, alt, y) => {
    const moldura = B(larg + 0.1, alt + 0.1, 0.06, '#FFFFFF', 0.02);
    moldura.position.set(x, y, 0.02);
    const vidro = B(larg, alt, 0.05, '#9ED8F2', 0.015, { roughness: 0.15 });
    vidro.position.set(x, y, 0.045);
    const cruz = B(0.04, alt, 0.03, '#FFFFFF', 0.01);
    cruz.position.set(x, y, 0.07);
    const cruz2 = B(larg, 0.04, 0.03, '#FFFFFF', 0.01);
    cruz2.position.set(x, y, 0.07);
    fundo.add(moldura, vidro, cruz, cruz2);
  };
  janelaX(1.9, 0.9, 0.62, 1.2); // quarto
  janelaX(7.4, 1.4, 0.7, 1.15); // sala
  janelaZ(8.1, 0.55, 0.45, 1.35); // banheiro
  // Espelho sobre a pia, toalha no banheiro, quadro e estrela na sala/quarto
  const espelho = B(0.6, 0.5, 0.04, '#DDF6FF', 0.08, { roughness: 0.1, metalness: 0.2 });
  espelho.position.set(7.5, 1.25, 0.03);
  const molduraEsp = B(0.68, 0.58, 0.03, '#FFFFFF', 0.1);
  molduraEsp.position.set(7.5, 1.25, 0.015);
  fundo.add(molduraEsp, espelho);
  const barra = B(0.5, 0.03, 0.05, CORES.metal, 0.01);
  barra.position.set(6.25, 1.05, 0.04);
  const toalha = B(0.4, 0.5, 0.05, CORES.rosa, 0.03);
  toalha.position.set(6.25, 0.82, 0.06);
  fundo.add(barra, toalha);
  const quadro = B(0.05, 0.5, 0.7, '#FFFFFF', 0.02);
  quadro.position.set(0.03, 1.25, 5.65);
  const pintura = B(0.04, 0.4, 0.6, '#FFE2A6', 0.01);
  pintura.position.set(0.05, 1.25, 5.65);
  fundo.add(quadro, pintura);
  const sol = cil(0.1, 0.1, 0.02, CORES.laranja);
  sol.rotation.z = Math.PI / 2;
  sol.position.set(0.075, 1.32, 5.5);
  const morro = B(0.02, 0.14, 0.5, CORES.verde, 0.04);
  morro.position.set(0.075, 1.12, 5.7);
  fundo.add(sol, morro);
  const poster = estrela(0.22, 0.03, CORES.amarelo);
  poster.rotation.y = Math.PI / 2;
  poster.position.set(0.02, 1.3, 3.6);
  fundo.add(poster);

  // Sombras de contato embaixo de cada móvel (dá peso e profundidade)
  const texSombra = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    r.addColorStop(0, 'rgba(30,20,60,0.42)');
    r.addColorStop(1, 'rgba(30,20,60,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  for (const o of OBJETOS) {
    if (o.sobre) continue;
    const w = o.pe[2] - o.pe[0] + 1.5;
    const d = o.pe[3] - o.pe[1] + 1.5;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }));
    pl.rotation.x = -Math.PI / 2;
    const yy = o.pe[0] >= CASA || o.pe[1] >= CASA ? -0.01 : 0.036;
    pl.position.set((o.pe[0] + o.pe[2] + 1) / 2, yy, (o.pe[1] + o.pe[3] + 1) / 2);
    pl.renderOrder = 1;
    fundo.add(pl);
  }

  // Camadas: móveis e paredes baixas
  const camadas = [];
  for (const o of OBJETOS) {
    const g = o.criar();
    g.position.set(o.em[0], o.y ?? 0, o.em[1]);
    if (o.rot) g.rotation.y = o.rot;
    cena.add(g);
    camadas.push({ id: o.id, grupo: g, caixa: [o.pe[0], o.pe[1], o.pe[2] + 1, o.pe[3] + 1], obj: o });
  }
  for (const t of trechosParede()) {
    const g = paredeBaixa(t);
    cena.add(g);
    const c = t.eixo === 'x' ? [4.93, t.de, 5.07, t.ate] : [t.de, 4.93, t.ate, 5.07];
    camadas.push({ id: t.id, grupo: g, caixa: c, parede: t });
  }
  // Pilares nos cruzamentos e cantos das paredes baixas
  [[5, 5], [5, CASA], [CASA, 5], [CASA, CASA], [0, CASA], [CASA, 0]].forEach(([x, z]) => {
    const pilar = new THREE.Group();
    const pm = B(0.2, PAREDE_BAIXA + 0.06, 0.2, '#FFFFFF', 0.04);
    pm.position.set(x, (PAREDE_BAIXA + 0.06) / 2, z);
    pilar.add(pm);
    cena.add(pilar);
    camadas.push({ id: `pilar_${x}_${z}`, grupo: pilar, caixa: [x - 0.1, z - 0.1, x + 0.1, z + 0.1] });
  });
  // Cerquinha na borda do quintal (frente e lado), em trechos, com portão no caminho
  [['x', 0, 4], ['x', 4, 8], ['x', 8, N], ['z', 0, 2], ['z', 3, 6], ['z', 6, 9.5], ['z', 9.5, N]].forEach(([eixo, de, ate]) => {
    const g = cercaTrecho(eixo, de, ate);
    cena.add(g);
    const c = eixo === 'x' ? [N, de, N + 0.12, ate] : [de, N, ate, N + 0.12];
    camadas.push({ id: `cerca_${eixo}_${String(de).replace('.', '_')}`, grupo: g, caixa: c });
  });
  return { fundo, camadas };
}

/** Grade de caminhada: quadradinhos ocupados e paredes (entre dois quadradinhos). */
export function grade() {
  const ocupado = Array.from({ length: N }, () => Array(N).fill(false));
  for (const o of OBJETOS) for (let x = o.pe[0]; x <= o.pe[2]; x++) for (let y = o.pe[1]; y <= o.pe[3]; y++) ocupado[y][x] = true;
  // paredes: lista de pares de quadradinhos que não se ligam
  const bloqueios = [];
  for (let y = 0; y < CASA; y++) if (!PORTAS.x5.includes(y)) bloqueios.push([4, y, 5, y]);
  for (let x = 0; x < CASA; x++) if (!PORTAS.z5.includes(x)) bloqueios.push([x, 4, x, 5]);
  for (let y = 0; y < CASA; y++) if (!PORTAS.x10.includes(y)) bloqueios.push([CASA - 1, y, CASA, y]);
  for (let x = 0; x < CASA; x++) if (!PORTAS.z10.includes(x)) bloqueios.push([x, CASA - 1, x, CASA]);
  return { ocupado, bloqueios };
}

/** A camada pode ficar na frente do herói em algum quadradinho andável? (senão, vai para o fundo) */
export function podeFicarNaFrente(caixa, ocupado) {
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (ocupado[y][x]) continue;
      const h = [x + 0.2, y + 0.2, x + 0.8, y + 0.8];
      const atras = caixa[2] <= h[0] || caixa[3] <= h[1];
      const frente = h[2] <= caixa[0] || h[3] <= caixa[1];
      if (frente && !atras) return true;
    }
  return false;
}

export { criarHeroi };
