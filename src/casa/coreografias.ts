/**
 * Coreografia dos 3 passos de cada tarefa de casa (modelação por vídeo, feita com os desenhos do app).
 * Arquivo puro (sem React), para os testes.
 *
 * O palco mede 100 de largura por 62 de altura. O herói tem 34 de altura, com os pés em y = 56;
 * a boca fica perto de y = 37, as mãos em y = 45 e a barriga em y = 42.
 * Cada passo repete sempre o mesmo movimento: a criança associa o gesto ao nome do passo.
 */
import type { HabitoId } from '@/data/catalogo';
import type { SpriteId } from '@/jogos/sprites';

import type { PoseHeroi } from './heroi';

export const PALCO_L = 100;
export const PALCO_A = 62;
export const PES_Y = 56;

/** Desenhos feitos com retângulos (não têm PNG). */
export type Desenho = 'caixa' | 'mesa' | 'vaso' | 'gotas' | 'bolhas' | 'balao' | 'coracao' | 'agua' | 'lencol' | 'torneira' | 'pia';

export type Movimento =
  | { tipo: 'parado' }
  | { tipo: 'ir'; para: { x: number; y: number } } // vai de um lugar a outro e fica
  | { tipo: 'guardar'; para: { x: number; y: number } } // vai e some (guardou, vestiu)
  | { tipo: 'vaivem'; para: { x: number; y: number } } // vai e volta, duas vezes
  | { tipo: 'esfregar'; amplitude: number } // de um lado para o outro, rápido e curto
  | { tipo: 'inclinar'; graus: number }
  | { tipo: 'quicar' }
  | { tipo: 'esticar' } // abre na horizontal (o lençol esticando)
  | { tipo: 'pulsar' }
  | { tipo: 'girar' };

export type Ator = {
  /** Um dos 29 objetos (PNG) ou um desenho simples. */
  coisa: { sprite: SpriteId } | { desenho: Desenho };
  x: number;
  y: number;
  /** Tamanho (largura) no palco. */
  tam: number;
  mov?: Movimento;
  /** Fica atrás do herói (ex.: chuveiro, mesa). */
  atras?: boolean;
};

export type Cena = {
  heroi: {
    pose?: PoseHeroi;
    espelhar?: boolean;
    /** Onde o herói está (centro, no eixo x). Com `de`, ele anda de `de` até `x`. */
    x?: number;
    de?: number;
    /** Roupa nova (camiseta verde, a mesma do desenho): 'sim' desde o começo, 'depois' quando a camiseta chega no corpo. */
    vestido?: 'sim' | 'depois';
  };
  /** O adulto da tarefa "Se comunicar com os pais" (o mesmo desenho, maior, sem capa). */
  adulto?: { x: number; pose: 'adultoFrente' | 'adultoLado'; espelhar?: boolean };
  atores: Ator[];
};

const s = (sprite: SpriteId) => ({ sprite });
const d = (desenho: Desenho) => ({ desenho });
const MAOS = { x: 50, y: 45 };

export const COREOGRAFIAS: Record<HabitoId, [Cena, Cena, Cena]> = {
  dentes: [
    // Pôr a pasta: a pasta vai até a escova.
    { heroi: {}, atores: [{ coisa: s('escova'), x: 63, y: 46, tam: 13 }, { coisa: s('pasta'), x: 32, y: 46, tam: 13, mov: { tipo: 'ir', para: { x: 54, y: 42 } } }] },
    // Escovar: a escova esfrega na boca.
    { heroi: {}, atores: [{ coisa: s('escova'), x: 56, y: 37, tam: 12, mov: { tipo: 'esfregar', amplitude: 2.5 } }] },
    // Enxaguar: o copo inclina na boca.
    { heroi: {}, atores: [{ coisa: s('copo'), x: 57, y: 37, tam: 12, mov: { tipo: 'inclinar', graus: -30 } }] },
  ],
  banho: [
    // Tirar a roupa: a camiseta sai do corpo e vai para o cesto.
    { heroi: {}, atores: [{ coisa: d('caixa'), x: 84, y: 51, tam: 18 }, { coisa: s('camiseta'), x: 50, y: 42, tam: 15, mov: { tipo: 'guardar', para: { x: 84, y: 46 } } }] },
    // Lavar o corpo: água caindo e o sabonete esfregando.
    {
      heroi: {},
      atores: [
        { coisa: s('chuveiro'), x: 64, y: 10, tam: 16, atras: true },
        { coisa: d('gotas'), x: 58, y: 25, tam: 14, atras: true },
        { coisa: d('bolhas'), x: 39, y: 38, tam: 9 },
        { coisa: s('sabonete'), x: 44, y: 44, tam: 10, mov: { tipo: 'esfregar', amplitude: 3 } },
      ],
    },
    // Secar com a toalha.
    { heroi: {}, atores: [{ coisa: s('toalha'), x: 57, y: 30, tam: 14, mov: { tipo: 'esfregar', amplitude: 4 } }] },
  ],
  quarto: [
    // Esticar o lençol: o lençol abre por cima da cama, da esquerda para a direita.
    { heroi: { x: 36 }, atores: [{ coisa: s('cama'), x: 72, y: 47, tam: 28, atras: true }, { coisa: d('lencol'), x: 74, y: 46, tam: 20, mov: { tipo: 'esticar' } }] },
    // Pôr o travesseiro.
    {
      heroi: { x: 36 },
      atores: [
        { coisa: s('cama'), x: 72, y: 47, tam: 28, atras: true },
        { coisa: s('travesseiro'), x: 45, y: 44, tam: 12, mov: { tipo: 'ir', para: { x: 66, y: 41 } } },
      ],
    },
    // Guardar as roupas na gaveta.
    {
      heroi: { x: 36 },
      atores: [
        { coisa: d('caixa'), x: 74, y: 51, tam: 18 },
        { coisa: s('camiseta'), x: 46, y: 44, tam: 12, mov: { tipo: 'guardar', para: { x: 74, y: 46 } } },
      ],
    },
  ],
  comer: [
    // Sentar à mesa: o herói anda até a mesa.
    { heroi: { de: 20, x: 44 }, atores: [{ coisa: d('mesa'), x: 68, y: 50, tam: 30, atras: true }, { coisa: s('prato'), x: 68, y: 44, tam: 12 }] },
    // Comer devagar: a colher vai do prato à boca, devagar, duas vezes.
    {
      heroi: { x: 44 },
      atores: [
        { coisa: d('mesa'), x: 68, y: 50, tam: 30, atras: true },
        { coisa: s('prato'), x: 68, y: 44, tam: 12 },
        { coisa: s('colher'), x: 62, y: 44, tam: 10, mov: { tipo: 'vaivem', para: { x: 47, y: 37 } } },
      ],
    },
    // Levar o prato para a pia.
    {
      heroi: { x: 40 },
      atores: [
        { coisa: d('mesa'), x: 62, y: 50, tam: 28, atras: true },
        { coisa: d('pia'), x: 88, y: 46, tam: 20, atras: true },
        { coisa: s('prato'), x: 62, y: 44, tam: 12, mov: { tipo: 'ir', para: { x: 88, y: 38 } } },
      ],
    },
  ],
  brincar: [
    // Pegar o brinquedo do chão.
    { heroi: {}, atores: [{ coisa: s('carrinho'), x: 74, y: 54, tam: 12, mov: { tipo: 'ir', para: { x: 58, y: 46 } } }] },
    // Brincar: o carrinho anda no chão, vai e volta.
    { heroi: {}, atores: [{ coisa: s('carrinho'), x: 62, y: 54, tam: 12, mov: { tipo: 'vaivem', para: { x: 82, y: 54 } } }] },
    // Guardar na caixa.
    { heroi: {}, atores: [{ coisa: d('caixa'), x: 82, y: 51, tam: 18 }, { coisa: s('carrinho'), x: 62, y: 54, tam: 12, mov: { tipo: 'guardar', para: { x: 82, y: 46 } } }] },
  ],
  higiene: [
    // Usar o vaso.
    { heroi: { x: 42, pose: 'lado' }, atores: [{ coisa: d('vaso'), x: 70, y: 47, tam: 16, mov: { tipo: 'pulsar' }, atras: true }] },
    // Dar descarga: a água gira no vaso.
    { heroi: { x: 42, pose: 'lado' }, atores: [{ coisa: d('vaso'), x: 70, y: 47, tam: 16, atras: true }, { coisa: d('agua'), x: 70, y: 45, tam: 8, mov: { tipo: 'girar' } }] },
    // Lavar as mãos.
    { heroi: {}, atores: [{ coisa: d('bolhas'), x: 55, y: 40, tam: 9 }, { coisa: s('sabonete'), ...MAOS, tam: 10, mov: { tipo: 'esfregar', amplitude: 3 } }] },
  ],
  maos: [
    // Molhar as mãos: a água da torneira cai na mão.
    { heroi: {}, atores: [{ coisa: d('torneira'), x: 63, y: 25, tam: 14, atras: true }, { coisa: d('gotas'), x: 59, y: 37, tam: 12 }] },
    // Passar sabão.
    { heroi: {}, atores: [{ coisa: d('bolhas'), x: 55, y: 40, tam: 9 }, { coisa: s('sabonete'), ...MAOS, tam: 10, mov: { tipo: 'esfregar', amplitude: 3 } }] },
    // Enxaguar e secar.
    { heroi: {}, atores: [{ coisa: s('toalha'), ...MAOS, tam: 14, mov: { tipo: 'esfregar', amplitude: 4 } }] },
  ],
  arrumar: [
    // Pegar a roupa.
    { heroi: {}, atores: [{ coisa: s('camiseta'), x: 82, y: 30, tam: 13, mov: { tipo: 'ir', para: { x: 58, y: 43 } } }] },
    // Vestir: a camiseta vai para o corpo e o herói fica com a roupa nova.
    { heroi: { vestido: 'depois' }, atores: [{ coisa: s('camiseta'), x: 58, y: 43, tam: 13, mov: { tipo: 'guardar', para: { x: 50, y: 41 } } }] },
    // Calçar o sapato.
    { heroi: { vestido: 'sim' }, atores: [{ coisa: s('sapato'), x: 76, y: 55, tam: 11, mov: { tipo: 'ir', para: { x: 55, y: 55 } } }] },
  ],
  comunicar: [
    // Chegar perto: o herói anda até o adulto.
    { heroi: { de: 14, x: 44, pose: 'lado' }, adulto: { x: 72, pose: 'adultoFrente' }, atores: [] },
    // Olhar para eles: os dois se olham, um coração aparece entre eles.
    { heroi: { x: 44, pose: 'lado' }, adulto: { x: 72, pose: 'adultoLado', espelhar: true }, atores: [{ coisa: d('coracao'), x: 58, y: 20, tam: 8, mov: { tipo: 'pulsar' } }] },
    // Contar como está: balão de fala.
    { heroi: { x: 44, pose: 'lado' }, adulto: { x: 72, pose: 'adultoLado', espelhar: true }, atores: [{ coisa: d('balao'), x: 38, y: 13, tam: 16, mov: { tipo: 'pulsar' } }] },
  ],
};

/** Onde o ator termina o passo (é o quadro que aparece com "reduzir movimento"). */
export function posicaoFinal(a: Ator): { x: number; y: number; some: boolean } {
  const m = a.mov;
  if (m && (m.tipo === 'ir' || m.tipo === 'guardar')) return { ...m.para, some: m.tipo === 'guardar' };
  return { x: a.x, y: a.y, some: false };
}
