/**
 * Regras dos jogos num lugar só (docs/GAMIFICACAO.md e docs/DECISOES.md).
 * Arquivo puro (sem React) para os testes automáticos conseguirem usar.
 *
 * Nível 1 = o mais fácil. Toda criança começa no 1; o nível sobe ou desce sozinho (proximoNivel).
 */

export const NIVEL_MAX = 5;
export type Nivel = 1 | 2 | 3 | 4 | 5;

export type Emocao = 'feliz' | 'triste' | 'bravo' | 'assustado' | 'calmo';

export const REGRAS = {
  emocoes: {
    rodadas: 5,
    niveis: {
      1: { emocoes: ['feliz', 'triste'], opcoes: 2, corComoPista: true },
      2: { emocoes: ['feliz', 'triste', 'bravo'], opcoes: 3, corComoPista: true },
      3: { emocoes: ['feliz', 'triste', 'bravo'], opcoes: 3, corComoPista: false },
      4: { emocoes: ['feliz', 'triste', 'bravo', 'assustado'], opcoes: 4, corComoPista: false },
      5: { emocoes: ['feliz', 'triste', 'bravo', 'assustado', 'calmo'], opcoes: 4, corComoPista: false },
    },
  },
  memoria: {
    /** previaSeg: todas as cartas ficam abertas por alguns segundos antes de virar (apoio de memória). */
    niveis: {
      1: { cartas: 4, previaSeg: 3 },
      2: { cartas: 4, previaSeg: 0 },
      3: { cartas: 6, previaSeg: 2 },
      4: { cartas: 6, previaSeg: 0 },
      5: { cartas: 8, previaSeg: 0 },
    },
  },
  associacao: {
    rodadas: 5,
    /** parecido: um dos distratores é do mesmo cômodo da resposta (mais difícil). */
    niveis: {
      1: { opcoes: 2, parecido: false, nomeEscrito: true },
      2: { opcoes: 3, parecido: false, nomeEscrito: true },
      3: { opcoes: 3, parecido: true, nomeEscrito: true },
      4: { opcoes: 4, parecido: true, nomeEscrito: true },
      5: { opcoes: 4, parecido: true, nomeEscrito: false },
    },
  },
  diferencas: {
    rodadas: 2,
    /** sutis: quantas diferenças são só de cor (as outras: objeto sumiu ou trocou). */
    niveis: {
      1: { cols: 2, lins: 2, difs: 1, sutis: 0 },
      2: { cols: 3, lins: 2, difs: 2, sutis: 0 },
      3: { cols: 3, lins: 3, difs: 2, sutis: 1 },
      4: { cols: 3, lins: 3, difs: 3, sutis: 1 },
      5: { cols: 3, lins: 3, difs: 4, sutis: 2 },
    },
  },
  figuras: {
    rodadas: 3,
    /** guia: opacidade do desenho clarinho que mostra onde cada peça vai. */
    niveis: {
      1: { pecas: 2, guia: 0.35 },
      2: { pecas: 4, guia: 0.25 },
      3: { pecas: 4, guia: 0.12 },
      4: { pecas: 6, guia: 0.18 },
      5: { pecas: 6, guia: 0.06 },
    },
  },
  quebra: {
    rodadas: 2,
    /** ima: distância (pontos) em que a peça solta encaixa sozinha no lugar certo. */
    niveis: {
      1: { cols: 2, lins: 1, ima: 70, guia: 0.22 },
      2: { cols: 3, lins: 1, ima: 60, guia: 0.2 },
      3: { cols: 2, lins: 2, ima: 50, guia: 0.12 },
      4: { cols: 3, lins: 2, ima: 42, guia: 0.06 },
      5: { cols: 3, lins: 3, ima: 36, guia: 0 },
    },
  },
  nomear: {
    rodadas: 5,
    niveis: {
      1: { opcoes: 2, mesmaCategoria: false },
      2: { opcoes: 3, mesmaCategoria: false },
      3: { opcoes: 4, mesmaCategoria: false },
      4: { opcoes: 4, mesmaCategoria: true },
      5: { opcoes: 6, mesmaCategoria: true },
    },
  },
  organizar: {
    rodadas: 3,
    niveis: {
      1: { itens: 2, variar: false },
      2: { itens: 3, variar: false },
      3: { itens: 3, variar: true },
      4: { itens: 4, variar: true },
      5: { itens: 5, variar: true },
    },
  },
} as const;

/**
 * Dica com atraso progressivo (time delay): segundos parado até a dica aparecer sozinha.
 * No nível 1 ela vem rápido (quase não dá para errar); no 5 só aparece se a criança pedir.
 */
export const DICA_SEG: Record<Nivel, number | null> = { 1: 4, 2: 7, 3: 10, 4: 15, 5: null };

/** Quando o nível muda. */
export const PROGRESSAO = {
  /** Fração das rodadas independentes (de primeira e sem dica) para contar uma "sessão boa". */
  subirTaxa: 0.8,
  /** Sessões boas seguidas para subir de nível. */
  sessoesParaSubir: 2,
  /** Abaixo desta fração de acertos de primeira, desce um nível na hora. */
  descerTaxa: 0.4,
} as const;

/** Física do quebra-cabeça e duração das animações (ms). Tudo sem quique, para não agitar. */
export const FISICA = {
  encaixeMs: 180,
  voltarMs: 260,
  escalaBandeja: 0.7,
  acertoMs: 280,
  quaseMs: 320,
  dicaCicloMs: 1200,
} as const;

export type ResultadoJogo = {
  /** Rodadas acertadas de primeira (medida principal dos relatórios). */
  acertosDePrimeira: number;
  /** Rodadas acertadas de primeira E sem dica: é o que faz o nível subir. */
  independentes: number;
  rodadas: number;
  tentativas: number;
  ajudas: number;
  segundos: number;
};

/** Nível válido (1 a 5), mesmo vindo de dado antigo ou da nuvem. */
export function nivelValido(n: unknown): Nivel {
  const x = Math.round(Number(n));
  if (!Number.isFinite(x)) return 1;
  return Math.min(NIVEL_MAX, Math.max(1, x)) as Nivel;
}

/**
 * Nível adaptativo (docs/GAMIFICACAO.md → "Subir e descer de nível"):
 * - desce na hora quando acerta de primeira menos de 40%;
 * - sobe depois de 2 sessões seguidas com 80% ou mais das rodadas independentes;
 * - fora disso, mantém e zera a contagem de sessões boas.
 */
export function proximoNivel(atual: number, r: ResultadoJogo, seguidasAntes = 0): { nivel: Nivel; seguidas: number } {
  const n = Math.max(1, r.rodadas);
  const base = nivelValido(atual);
  if (r.acertosDePrimeira / n < PROGRESSAO.descerTaxa) return { nivel: nivelValido(base - 1), seguidas: 0 };
  if (r.independentes / n >= PROGRESSAO.subirTaxa) {
    const seguidas = seguidasAntes + 1;
    if (seguidas >= PROGRESSAO.sessoesParaSubir && base < NIVEL_MAX) return { nivel: nivelValido(base + 1), seguidas: 0 };
    return { nivel: base, seguidas: Math.min(seguidas, PROGRESSAO.sessoesParaSubir) };
  }
  return { nivel: base, seguidas: 0 };
}

/** Embaralha uma lista (Fisher–Yates). `aleatorio` pode ser trocado nos testes. */
export function embaralhar<T>(lista: readonly T[], aleatorio: () => number = Math.random): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Sorteia `n` itens diferentes de uma lista. */
export function sortear<T>(lista: readonly T[], n: number, aleatorio: () => number = Math.random): T[] {
  return embaralhar(lista, aleatorio).slice(0, n);
}
