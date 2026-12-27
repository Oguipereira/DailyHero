/**
 * Coreografia dos 3 passos de cada tarefa de casa (modelação por vídeo com o herói articulado).
 * Arquivo puro (sem React), para os testes.
 *
 * O palco mede 200 x 140 (o chão fica em y = 132). O herói é desenhado com 84 de largura.
 * Cada passo repete sempre o mesmo gesto: a criança associa o movimento ao nome do passo.
 * Os ângulos são das articulações do herói (ver heroi/HeroiVetor.tsx): 0 = braço para baixo,
 * positivo gira no sentido do relógio. "D" é o braço que fica à direita de quem olha.
 */
import type { HabitoId } from '@/data/catalogo';
import type { CorRoupa } from '@/heroi/aparencia';
import type { Juntas, Oscila, Rosto } from '@/heroi/HeroiVetor';
import type { ObjetoId } from '@/heroi/objetosIds';

export const PALCO_L = 200;
export const PALCO_A = 140;
export const CHAO_Y = 132;
export const HEROI_L = 84;

export type Fundo = 'banheiro' | 'quarto' | 'sala' | 'cozinha';

/** Um lugar do palco, ou a mão do herói ("maoD"/"maoE"), calculada pela pose. */
export type Alvo = { x: number; y: number } | 'maoD' | 'maoE';

export type Movimento =
  | { tipo: 'ir'; para: Alvo }
  | { tipo: 'guardar'; para: Alvo } // vai e some
  | { tipo: 'aparecer' } // surge aos poucos
  | { tipo: 'cair' } // água caindo sem parar
  | { tipo: 'flutuar' } // bolhas e corações subindo
  | { tipo: 'pulsar' }
  | { tipo: 'girar' };

/** `x` pode ser "maoD"/"maoE": o objeto começa na mão do herói. */
export type Ator = { id: ObjetoId; x: number | 'maoD' | 'maoE'; y: number; tam: number; mov?: Movimento; cor?: CorRoupa; atraso?: number };

export type HeroiCena = {
  x: number;
  /** Anda de `de` até `x` no começo do passo. */
  de?: number;
  acao?: 'pose' | 'acenar' | 'comemorar';
  pose?: Partial<Juntas>;
  oscila?: Oscila;
  rosto?: Rosto;
  maoD?: ObjetoId;
  /** Ângulo do objeto na mão em relação à tela (0 = como desenhado). */
  maoDAng?: number;
  maoE?: ObjetoId;
  maoEAng?: number;
  /** Troca a cor da camiseta (ex.: depois de "Vestir"). `trocaEm` = depois de quantos ms. */
  camisa?: CorRoupa;
  trocaEm?: number;
  espelhar?: boolean;
  olhar?: number;
};

export type Cena = {
  fundo: Fundo;
  moveis: Ator[];
  heroi: HeroiCena;
  adulto?: { x: number; acao?: 'pose' | 'acenar'; pose?: Partial<Juntas>; rosto?: Rosto; espelhar?: boolean };
  atores: Ator[];
};

// Poses que se repetem
const MAO_NA_BOCA: Partial<Juntas> = { bracoD: 144, antebracoD: -10 };
const MAO_NA_BARRIGA: Partial<Juntas> = { bracoD: 38, antebracoD: 46 };
const MAOS_JUNTAS: Partial<Juntas> = { bracoE: -40, antebracoE: -52, bracoD: 40, antebracoD: 52 };
const BRACOS_NA_CABECA: Partial<Juntas> = { bracoE: -168, antebracoE: -12, bracoD: 168, antebracoD: 12, cabeca: -4 };
const BRACOS_PARA_CIMA: Partial<Juntas> = { bracoE: -158, antebracoE: 8, bracoD: 158, antebracoD: -8 };
const ALCANCA_DIREITA: Partial<Juntas> = { bracoD: -62, antebracoD: -18, cabeca: 4 };
const ALCANCA_CHAO: Partial<Juntas> = { bracoD: -18, antebracoD: -10, cabeca: 8, corpoY: 3 };

export const COREOGRAFIAS: Record<HabitoId, [Cena, Cena, Cena]> = {
  dentes: [
    {
      // Pôr a pasta: a escova na mão, a pasta vem e deixa a pasta na escova.
      fundo: 'banheiro',
      moveis: [{ id: 'pia', x: 150, y: 96, tam: 80 }],
      heroi: { x: 78, pose: MAO_NA_BARRIGA, maoD: 'escova', maoDAng: 0, rosto: 'concentrado' },
      atores: [{ id: 'pasta', x: 150, y: 82, tam: 24, mov: { tipo: 'ir', para: 'maoD' } }],
    },
    {
      // Escovar: a escova vai à boca e esfrega, com espuminha.
      fundo: 'banheiro',
      moveis: [{ id: 'pia', x: 150, y: 96, tam: 80 }],
      heroi: { x: 78, pose: MAO_NA_BOCA, oscila: { junta: 'antebracoD', amplitude: 14, ms: 110 }, maoD: 'escovaPasta', maoDAng: 180, rosto: 'neutra' },
      atores: [{ id: 'bolhas', x: 70, y: 60, tam: 16, mov: { tipo: 'flutuar' }, atraso: 300 }],
    },
    {
      // Enxaguar: o copo vai à boca e inclina.
      fundo: 'banheiro',
      moveis: [{ id: 'pia', x: 150, y: 96, tam: 80 }],
      heroi: { x: 78, pose: { bracoD: 150, antebracoD: -24 }, maoD: 'copo', maoDAng: -40, rosto: 'o' },
      atores: [{ id: 'gotas', x: 72, y: 66, tam: 16, mov: { tipo: 'cair' }, atraso: 500 }],
    },
  ],
  banho: [
    {
      // Tirar a roupa: a camiseta sai pela cabeça e vai para o cesto.
      fundo: 'banheiro',
      moveis: [{ id: 'chuveiro', x: 150, y: 24, tam: 48 }],
      heroi: { x: 78, pose: BRACOS_PARA_CIMA, rosto: 'feliz' },
      atores: [{ id: 'camiseta', x: 78, y: 30, tam: 34, mov: { tipo: 'guardar', para: { x: 168, y: 116 } }, atraso: 300 }],
    },
    {
      // Lavar o corpo: debaixo do chuveiro, esfregando o sabonete na barriga.
      fundo: 'banheiro',
      moveis: [{ id: 'chuveiro', x: 112, y: 22, tam: 48 }],
      heroi: { x: 100, pose: MAO_NA_BARRIGA, oscila: { junta: 'antebracoD', amplitude: 18, ms: 160 }, maoD: 'sabonete', maoDAng: 0, rosto: 'feliz' },
      atores: [
        { id: 'gotas', x: 104, y: 44, tam: 26, mov: { tipo: 'cair' } },
        { id: 'gotas', x: 124, y: 52, tam: 22, mov: { tipo: 'cair' }, atraso: 250 },
        { id: 'bolhas', x: 88, y: 88, tam: 20, mov: { tipo: 'flutuar' }, atraso: 400 },
      ],
    },
    {
      // Secar com a toalha: a toalha na cabeça, esfregando.
      fundo: 'banheiro',
      moveis: [{ id: 'chuveiro', x: 160, y: 22, tam: 48 }],
      heroi: { x: 90, pose: BRACOS_NA_CABECA, oscila: { junta: 'bracoD', amplitude: 10, ms: 170 }, maoD: 'toalha', maoDAng: 90, rosto: 'feliz' },
      atores: [],
    },
  ],
  quarto: [
    {
      // Esticar o lençol: o herói puxa e a cama fica arrumadinha.
      fundo: 'quarto',
      moveis: [{ id: 'cama', x: 140, y: 110, tam: 100 }],
      heroi: { x: 62, pose: ALCANCA_DIREITA, oscila: { junta: 'bracoD', amplitude: 8, ms: 260 }, rosto: 'concentrado' },
      atores: [{ id: 'camaArrumada', x: 140, y: 110, tam: 100, mov: { tipo: 'aparecer' }, atraso: 700 }],
    },
    {
      // Pôr o travesseiro: da mão para a cabeceira.
      fundo: 'quarto',
      moveis: [{ id: 'camaArrumada', x: 140, y: 110, tam: 100 }],
      heroi: { x: 62, pose: ALCANCA_DIREITA, rosto: 'sorriso' },
      atores: [{ id: 'travesseiro', x: 'maoD', y: 0, tam: 30, mov: { tipo: 'ir', para: { x: 112, y: 100 } }, atraso: 300 }],
    },
    {
      // Guardar as roupas: a camiseta vai para o armário.
      fundo: 'quarto',
      moveis: [{ id: 'armario', x: 158, y: 92, tam: 84 }],
      heroi: { x: 72, pose: ALCANCA_DIREITA, rosto: 'sorriso' },
      atores: [{ id: 'camiseta', x: 'maoD', y: 0, tam: 30, mov: { tipo: 'guardar', para: { x: 158, y: 80 } }, atraso: 500 }],
    },
  ],
  comer: [
    {
      // Sentar à mesa: o herói anda até a mesa.
      fundo: 'cozinha',
      moveis: [
        { id: 'mesa', x: 140, y: 106, tam: 84 },
        { id: 'prato', x: 132, y: 96, tam: 30 },
      ],
      heroi: { x: 82, de: 16, rosto: 'sorriso' },
      atores: [],
    },
    {
      // Comer devagar: a colher vai do prato à boca, devagar, várias vezes.
      fundo: 'cozinha',
      moveis: [
        { id: 'mesa', x: 140, y: 106, tam: 84 },
        { id: 'prato', x: 124, y: 96, tam: 30 },
      ],
      heroi: { x: 82, pose: { bracoD: 100, antebracoD: -4 }, oscila: { junta: 'bracoD', amplitude: 42, ms: 650 }, maoD: 'colher', maoDAng: 180, rosto: 'aberta' },
      atores: [],
    },
    {
      // Levar o prato para a pia.
      fundo: 'cozinha',
      moveis: [
        { id: 'mesa', x: 56, y: 106, tam: 84 },
        { id: 'pia', x: 170, y: 96, tam: 76 },
      ],
      heroi: { x: 124, de: 70, pose: MAO_NA_BARRIGA, maoD: 'prato', maoDAng: 0, rosto: 'sorriso' },
      atores: [],
    },
  ],
  brincar: [
    {
      // Pegar o brinquedo do chão.
      fundo: 'sala',
      moveis: [{ id: 'caixaBrinquedos', x: 166, y: 112, tam: 46 }],
      heroi: { x: 80, pose: ALCANCA_CHAO, rosto: 'aberta' },
      atores: [{ id: 'carrinho', x: 118, y: 126, tam: 30, mov: { tipo: 'ir', para: 'maoD' }, atraso: 500 }],
    },
    {
      // Brincar: o carrinho vai e volta na mão, com estrelinhas.
      fundo: 'sala',
      moveis: [{ id: 'caixaBrinquedos', x: 166, y: 112, tam: 46 }],
      heroi: { x: 80, pose: { bracoD: -50, antebracoD: -30 }, oscila: { junta: 'bracoD', amplitude: 22, ms: 420 }, maoD: 'carrinho', maoDAng: 0, rosto: 'feliz' },
      atores: [
        { id: 'brilho', x: 124, y: 50, tam: 14, mov: { tipo: 'pulsar' } },
        { id: 'brilho', x: 140, y: 74, tam: 10, mov: { tipo: 'pulsar' }, atraso: 400 },
      ],
    },
    {
      // Guardar na caixa.
      fundo: 'sala',
      moveis: [{ id: 'caixaBrinquedos', x: 166, y: 112, tam: 46 }],
      heroi: { x: 96, pose: ALCANCA_DIREITA, rosto: 'sorriso' },
      atores: [{ id: 'carrinho', x: 'maoD', y: 0, tam: 30, mov: { tipo: 'guardar', para: { x: 166, y: 104 } }, atraso: 300 }],
    },
  ],
  higiene: [
    {
      // Usar o vaso: o herói vai até o vaso.
      fundo: 'banheiro',
      moveis: [{ id: 'vaso', x: 146, y: 110, tam: 52 }],
      heroi: { x: 96, de: 24, olhar: 1, rosto: 'sorriso' },
      atores: [],
    },
    {
      // Dar descarga: a mão aperta o botão e a água gira.
      fundo: 'banheiro',
      moveis: [{ id: 'vaso', x: 124, y: 110, tam: 52 }],
      heroi: { x: 80, pose: { bracoD: -78, antebracoD: -26 }, oscila: { junta: 'antebracoD', amplitude: 6, ms: 300 }, rosto: 'o' },
      atores: [{ id: 'redemoinho', x: 123, y: 108, tam: 22, mov: { tipo: 'girar' }, atraso: 500 }],
    },
    {
      // Lavar as mãos: mãos juntas com sabão e água.
      fundo: 'banheiro',
      moveis: [{ id: 'pia', x: 150, y: 96, tam: 80 }],
      heroi: { x: 78, pose: MAOS_JUNTAS, oscila: { junta: 'antebracoD', amplitude: 16, ms: 140 }, rosto: 'feliz' },
      atores: [{ id: 'bolhas', x: 80, y: 80, tam: 22, mov: { tipo: 'flutuar' }, atraso: 200 }],
    },
  ],
  maos: [
    {
      // Molhar as mãos: a água da torneira cai nas mãos.
      fundo: 'cozinha',
      moveis: [{ id: 'pia', x: 150, y: 96, tam: 80 }],
      heroi: { x: 78, pose: MAOS_JUNTAS, rosto: 'o' },
      atores: [{ id: 'agua', x: 79, y: 70, tam: 26, mov: { tipo: 'cair' } }],
    },
    {
      // Passar sabão: esfregando as mãos com espuma.
      fundo: 'cozinha',
      moveis: [{ id: 'pia', x: 150, y: 96, tam: 80 }],
      heroi: { x: 78, pose: MAOS_JUNTAS, oscila: { junta: 'antebracoD', amplitude: 16, ms: 140 }, rosto: 'feliz' },
      atores: [
        { id: 'sabonete', x: 120, y: 92, tam: 22 },
        { id: 'bolhas', x: 80, y: 80, tam: 22, mov: { tipo: 'flutuar' }, atraso: 200 },
      ],
    },
    {
      // Enxaguar e secar: a toalha nas mãos.
      fundo: 'cozinha',
      moveis: [{ id: 'pia', x: 150, y: 96, tam: 80 }],
      heroi: { x: 78, pose: MAOS_JUNTAS, oscila: { junta: 'antebracoD', amplitude: 12, ms: 200 }, maoD: 'toalha', maoDAng: 0, rosto: 'sorriso' },
      atores: [],
    },
  ],
  arrumar: [
    {
      // Pegar a roupa no armário.
      fundo: 'quarto',
      moveis: [{ id: 'armario', x: 158, y: 92, tam: 84 }],
      heroi: { x: 82, pose: ALCANCA_DIREITA, rosto: 'aberta' },
      atores: [{ id: 'camiseta', x: 156, y: 74, tam: 30, cor: 'verde', mov: { tipo: 'ir', para: 'maoD' }, atraso: 400 }],
    },
    {
      // Vestir: a camiseta passa pela cabeça e o herói fica com a roupa nova.
      fundo: 'quarto',
      moveis: [{ id: 'armario', x: 158, y: 92, tam: 84 }],
      heroi: { x: 82, pose: BRACOS_PARA_CIMA, rosto: 'feliz', camisa: 'verde', trocaEm: 1100 },
      atores: [{ id: 'camiseta', x: 82, y: 22, tam: 34, cor: 'verde', mov: { tipo: 'guardar', para: { x: 82, y: 78 } }, atraso: 200 }],
    },
    {
      // Calçar o sapato.
      fundo: 'quarto',
      moveis: [{ id: 'armario', x: 158, y: 92, tam: 84 }],
      heroi: { x: 82, pose: ALCANCA_CHAO, rosto: 'concentrado', camisa: 'verde' },
      atores: [{ id: 'tenis', x: 120, y: 126, tam: 24, mov: { tipo: 'ir', para: { x: 92, y: 128 } }, atraso: 400 }],
    },
  ],
  comunicar: [
    {
      // Chegar perto do adulto.
      fundo: 'sala',
      moveis: [{ id: 'sofa', x: 170, y: 112, tam: 70 }],
      heroi: { x: 76, de: 14, rosto: 'sorriso' },
      adulto: { x: 146, rosto: 'sorriso', espelhar: true },
      atores: [],
    },
    {
      // Olhar para eles: os dois se olham, com coraçõezinhos.
      fundo: 'sala',
      moveis: [{ id: 'sofa', x: 170, y: 112, tam: 70 }],
      heroi: { x: 76, olhar: 1, rosto: 'sorriso' },
      adulto: { x: 146, rosto: 'sorriso', espelhar: true },
      atores: [{ id: 'coracao', x: 108, y: 36, tam: 18, mov: { tipo: 'flutuar' } }],
    },
    {
      // Contar como está: o herói fala (balão) e gesticula.
      fundo: 'sala',
      moveis: [{ id: 'sofa', x: 170, y: 112, tam: 70 }],
      heroi: { x: 76, pose: { bracoD: -40, antebracoD: -60 }, oscila: { junta: 'antebracoD', amplitude: 14, ms: 380 }, rosto: 'aberta', olhar: 1 },
      adulto: { x: 146, rosto: 'aberta', espelhar: true },
      atores: [{ id: 'balao', x: 104, y: 22, tam: 34, mov: { tipo: 'pulsar' } }],
    },
  ],
};

// ---------------------------------------------------------------- posição da mão (para objetos irem até ela)
/** Geometria do herói criança (a mesma de HeroiVetor). */
const OMBRO_D = { x: 67, y: 80 };
const OMBRO_E = { x: 33, y: 80 };
const BRACO = 15;
const ANTEBRACO = 14;
const PADRAO = { bracoE: 8, antebracoE: 0, bracoD: -8, antebracoD: 0 };

/** Gira o vetor (0, L) θ graus no sentido do relógio (tela, y para baixo). */
function giro(l: number, graus: number) {
  const r = (graus * Math.PI) / 180;
  return { x: -l * Math.sin(r), y: l * Math.cos(r) };
}

/** Onde fica a mão do herói no palco, para uma pose (cinemática direta do braço). */
export function maoNoPalco(h: HeroiCena, lado: 'maoD' | 'maoE'): { x: number; y: number } {
  const p = { ...PADRAO, ...(h.pose ?? {}) };
  const ombro = lado === 'maoD' ? OMBRO_D : OMBRO_E;
  const a1 = lado === 'maoD' ? p.bracoD : p.bracoE;
  const a2 = a1 + (lado === 'maoD' ? p.antebracoD : p.antebracoE);
  const c = giro(BRACO, a1);
  const m = giro(ANTEBRACO, a2);
  let hx = ombro.x + c.x + m.x;
  const hy = ombro.y + c.y + m.y;
  if (h.espelhar) hx = 100 - hx;
  const k = HEROI_L / 100;
  return { x: h.x - HEROI_L / 2 + hx * k, y: CHAO_Y - 148 * k + hy * k };
}

/** Ângulo do antebraço (ombro + cotovelo) na pose: o objeto na mão gira junto. */
export function anguloMao(h: HeroiCena, lado: 'maoD' | 'maoE') {
  const p = { ...PADRAO, ...(h.pose ?? {}) };
  return lado === 'maoD' ? p.bracoD + p.antebracoD : p.bracoE + p.antebracoE;
}

export function resolverAlvo(a: Alvo, h: HeroiCena) {
  return typeof a === 'string' ? maoNoPalco(h, a) : a;
}

/** Onde o ator começa ("maoD"/"maoE": na mão do herói). */
export function inicioDoAtor(a: Ator, h: HeroiCena) {
  if (a.x === 'maoD' || a.x === 'maoE') return maoNoPalco(h, a.x);
  return { x: a.x, y: a.y };
}

/** Onde o ator termina o passo (é o quadro que aparece com "reduzir movimento"). */
export function posicaoFinal(a: Ator, h: HeroiCena): { x: number; y: number } {
  const m = a.mov;
  if (m && (m.tipo === 'ir' || m.tipo === 'guardar')) return resolverAlvo(m.para, h);
  return inicioDoAtor(a, h);
}
