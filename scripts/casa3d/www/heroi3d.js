// Herói 3D "de blocos": as mesmas cores e o mesmo jeito do herói em pixel art.
// Unidade: 1 = um quadradinho da casa. Os pés ficam em y = 0 e ele olha para +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const COR = {
  pele: '#F2C29A', peleSombra: '#E0A983', cabelo: '#4A2C1F', camisa: '#4B4FE0', calca: '#2C3E8C',
  capa: '#FFB21E', capaDentro: '#F29A0C', estrela: '#FFD83D', sapato: '#FF7A59', sola: '#E0583A',
  olho: '#2A2550', bochecha: '#FF9EC4', boca: '#C0583A', branco: '#FFFFFF',
};

const mats = new Map();
// Visual "chapado" (estilo ilustração, como o Duolingo): luz em 3 faixas, sem brilho realista.
let faixas = null;
function gradiente() {
  if (faixas) return faixas;
  const d = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  faixas = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  faixas.minFilter = THREE.NearestFilter;
  faixas.magFilter = THREE.NearestFilter;
  faixas.needsUpdate = true;
  return faixas;
}
export const ESTILO = { chapado: true };
export function mat(cor, extra = {}) {
  const k = cor + JSON.stringify(extra) + ESTILO.chapado;
  if (!mats.has(k)) {
    const { roughness, metalness, ...resto } = extra;
    mats.set(
      k,
      ESTILO.chapado
        ? new THREE.MeshToonMaterial({ color: cor, gradientMap: gradiente(), ...resto })
        : new THREE.MeshStandardMaterial({ color: cor, roughness: roughness ?? 0.62, metalness: metalness ?? 0, ...resto }),
    );
  }
  return mats.get(k);
}

export function caixa(w, h, d, cor, r = 0.04, extra) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), mat(cor, extra));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function estrela(raio, prof, cor) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? raio * 0.45 : raio;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: prof * 0.4, bevelSize: raio * 0.08, bevelSegments: 2 });
  const m = new THREE.Mesh(g, mat(cor, { roughness: 0.4 }));
  m.castShadow = true;
  return m;
}
export { estrela };

/** Monta o herói. `trocas` muda cores (ex.: { camisa: '#2DBE93' }); `semCapa` tira a capa (o adulto). */
export function criarHeroi({ trocas = {}, semCapa = false } = {}) {
  const C = { ...COR, ...trocas };
  const raiz = new THREE.Group();
  const corpo = new THREE.Group(); // tudo menos as pernas sobe e desce junto
  raiz.add(corpo);

  // Pernas (giram no quadril)
  const pernas = [-1, 1].map((lado) => {
    const g = new THREE.Group();
    g.position.set(lado * 0.11, 0.4, 0);
    const calca = caixa(0.17, 0.3, 0.19, C.calca, 0.04);
    calca.position.y = -0.17;
    const sapato = caixa(0.19, 0.11, 0.26, C.sapato, 0.045);
    sapato.position.set(0, -0.345, 0.03);
    const sola = caixa(0.19, 0.03, 0.26, C.sola, 0.012);
    sola.position.set(0, -0.39, 0.03);
    g.add(calca, sapato, sola);
    raiz.add(g);
    return g;
  });

  // Quadril e tronco
  const quadril = caixa(0.42, 0.12, 0.27, C.calca, 0.05);
  quadril.position.y = 0.44;
  const tronco = caixa(0.46, 0.36, 0.3, C.camisa, 0.08);
  tronco.position.y = 0.65;
  const est = estrela(0.075, 0.02, C.estrela);
  est.position.set(0, 0.665, 0.15);
  corpo.add(quadril, tronco, est);

  // Capa (presa nos ombros, balança para trás)
  const capa = new THREE.Group();
  capa.position.set(0, 0.82, -0.15);
  if (!semCapa) {
    const pano = caixa(0.5, 0.56, 0.035, C.capa, 0.015);
    pano.position.y = -0.28;
    const gola = caixa(0.5, 0.07, 0.1, C.capa, 0.03);
    gola.position.set(0, -0.01, 0.04);
    capa.add(pano, gola);
  }
  corpo.add(capa);

  // Braços (giram no ombro)
  const bracos = [-1, 1].map((lado) => {
    const g = new THREE.Group();
    g.position.set(lado * 0.3, 0.78, 0);
    const manga = caixa(0.13, 0.2, 0.15, C.camisa, 0.05);
    manga.position.y = -0.08;
    const mao = caixa(0.115, 0.13, 0.13, C.pele, 0.045);
    mao.position.y = -0.24;
    g.add(manga, mao);
    corpo.add(g);
    return g;
  });

  // Cabeça (grande, estilo chibi)
  const cabeca = new THREE.Group();
  cabeca.position.y = 0.84;
  const rosto = caixa(0.6, 0.54, 0.54, C.pele, 0.14);
  rosto.position.y = 0.28;
  const pescoco = caixa(0.16, 0.06, 0.14, C.peleSombra, 0.02);
  pescoco.position.y = 0.0;
  cabeca.add(rosto, pescoco);
  // Cabelo: topo, nuca e franja em mechas
  const topo = caixa(0.65, 0.2, 0.6, C.cabelo, 0.09);
  topo.position.set(0, 0.52, -0.01);
  const nuca = caixa(0.63, 0.36, 0.16, C.cabelo, 0.07);
  nuca.position.set(0, 0.38, -0.23);
  const ladoE = caixa(0.08, 0.26, 0.42, C.cabelo, 0.03);
  ladoE.position.set(-0.3, 0.4, -0.04);
  const ladoD = ladoE.clone();
  ladoD.position.x = 0.3;
  cabeca.add(topo, nuca, ladoE, ladoD);
  [
    [-0.2, 0.15, 0.12],
    [-0.04, 0.17, 0.11],
    [0.13, 0.16, 0.12],
    [0.25, 0.13, 0.08],
  ].forEach(([x, w, h], i) => {
    const m = caixa(w, h, 0.08, C.cabelo, 0.03);
    m.position.set(x, 0.44 - (i % 2) * 0.02, 0.25);
    m.rotation.z = (i - 1.5) * 0.08;
    cabeca.add(m);
  });
  // Rosto
  [-1, 1].forEach((lado) => {
    const olho = caixa(0.075, 0.1, 0.03, C.olho, 0.02, { roughness: 0.3 });
    olho.position.set(lado * 0.13, 0.27, 0.27);
    const brilho = caixa(0.025, 0.025, 0.01, C.branco, 0.005);
    brilho.position.set(lado * 0.13 + 0.015, 0.3, 0.287);
    const boche = caixa(0.09, 0.045, 0.02, C.bochecha, 0.015);
    boche.position.set(lado * 0.2, 0.18, 0.268);
    cabeca.add(olho, brilho, boche);
  });
  const boca = caixa(0.09, 0.035, 0.02, C.boca, 0.012);
  boca.position.set(0, 0.155, 0.27);
  cabeca.add(boca);
  corpo.add(cabeca);

  /**
   * Pose do herói. tipo: 'parado' | 'andar' | 'acenar' | 'comemorar'; f vai de 0 a 1 (um ciclo).
   */
  function pose(tipo, f) {
    const s = Math.sin(f * Math.PI * 2);
    const c = Math.cos(f * Math.PI * 2);
    corpo.position.y = 0;
    raiz.position.y = 0;
    cabeca.rotation.set(0, 0, 0);
    pernas.forEach((p) => p.rotation.set(0, 0, 0));
    bracos.forEach((b) => b.rotation.set(0, 0, 0));
    capa.rotation.set(0.08, 0, 0);
    if (tipo === 'parado') {
      corpo.position.y = 0.012 * (1 - c) * 0.5;
      bracos[0].rotation.z = -0.06 - 0.03 * s;
      bracos[1].rotation.z = 0.06 + 0.03 * s;
      capa.rotation.x = 0.1 + 0.03 * s;
    } else if (tipo === 'andar') {
      const a = 0.55;
      pernas[0].rotation.x = a * s;
      pernas[1].rotation.x = -a * s;
      bracos[0].rotation.x = -0.6 * s;
      bracos[1].rotation.x = 0.6 * s;
      bracos[0].rotation.z = -0.08;
      bracos[1].rotation.z = 0.08;
      corpo.position.y = 0.035 * Math.abs(Math.cos(f * Math.PI * 2));
      cabeca.rotation.z = 0.04 * s;
      capa.rotation.x = 0.42 + 0.12 * Math.abs(s);
    } else if (tipo === 'acenar') {
      corpo.position.y = 0.01 * (1 - c) * 0.5;
      bracos[1].rotation.z = 2.2 + 0.3 * s; // braço para cima e para fora, balançando
      bracos[1].rotation.x = -0.25;
      bracos[0].rotation.z = -0.08;
      cabeca.rotation.z = -0.07;
      cabeca.rotation.y = 0.08 * s;
      capa.rotation.x = 0.1 + 0.04 * s;
    } else if (tipo === 'comemorar') {
      // agacha, pula com os braços para cima, cai
      const salto = Math.max(0, Math.sin(f * Math.PI * 2 - 0.4));
      raiz.position.y = 0.32 * salto;
      const agacha = Math.max(0, -Math.sin(f * Math.PI * 2 - 0.4));
      corpo.position.y = -0.05 * agacha;
      pernas[0].rotation.x = 0.35 * agacha;
      pernas[1].rotation.x = 0.35 * agacha;
      const bracoCima = 2.1 + 0.35 * salto;
      bracos[0].rotation.z = -bracoCima;
      bracos[1].rotation.z = bracoCima;
      bracos[0].rotation.x = -0.3;
      bracos[1].rotation.x = -0.3;
      capa.rotation.x = 0.15 + 0.6 * salto;
      cabeca.rotation.x = -0.12 * salto;
    }
  }
  pose('parado', 0);
  return { raiz, pose };
}

/** Luzes padrão de todas as cenas (mesma luz na casa e no herói). */
export function luzes(cena, { sombra = 2048, alvo = new THREE.Vector3(0, 0, 0), area = 3 } = {}) {
  const ceu = new THREE.HemisphereLight('#FFFFFF', '#D9CCFF', ESTILO.chapado ? 1.9 : 1.6);
  const sol = new THREE.DirectionalLight('#FFF6E8', ESTILO.chapado ? 1.7 : 2.1);
  sol.position.set(alvo.x - 3, alvo.y + 12, alvo.z + 4.5);
  sol.target.position.copy(alvo);
  sol.castShadow = true;
  sol.shadow.mapSize.set(sombra, sombra);
  sol.shadow.camera.left = -area;
  sol.shadow.camera.right = area;
  sol.shadow.camera.top = area;
  sol.shadow.camera.bottom = -area;
  sol.shadow.camera.near = 0.5;
  sol.shadow.camera.far = 40;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  sol.shadow.radius = ESTILO.chapado ? 1 : 4;
  const preenche = new THREE.DirectionalLight('#DDE6FF', 0.55);
  preenche.position.set(alvo.x + 6, alvo.y + 3, alvo.z + 2);
  cena.add(ceu, sol, sol.target, preenche);
  return sol;
}

export function renderizador(l, a, transparente = true) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: transparente, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(l, a);
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = ESTILO.chapado ? THREE.NoToneMapping : THREE.NeutralToneMapping;
  r.toneMappingExposure = 1.0;
  if (transparente) r.setClearColor(0x000000, 0);
  document.body.appendChild(r.domElement);
  return r;
}

/** Câmera isométrica 2:1 (inclinação de 30°, girada 45°): `ppu` = pixels por unidade. */
export function cameraIso(l, a, ppu, centro = new THREE.Vector3()) {
  const cam = new THREE.OrthographicCamera(-l / 2 / ppu, l / 2 / ppu, a / 2 / ppu, -a / 2 / ppu, -100, 100);
  const pitch = Math.PI / 6;
  const dist = 30;
  cam.position.set(centro.x + dist * Math.cos(pitch) * Math.SQRT1_2, centro.y + dist * Math.sin(pitch), centro.z + dist * Math.cos(pitch) * Math.SQRT1_2);
  cam.lookAt(centro);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return cam;
}
