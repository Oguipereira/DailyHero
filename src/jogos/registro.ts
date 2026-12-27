import type { ComponentType } from 'react';

import type { JogoId } from '@/data/catalogo';

import { Associacao } from './Associacao';
import { Diferencas } from './Diferencas';
import { Emocoes } from './Emocoes';
import { Figuras } from './Figuras';
import { Memoria } from './Memoria';
import { Nomear } from './Nomear';
import { Organizar } from './Organizar';
import { Quebra } from './Quebra';
import type { Nivel, ResultadoJogo } from './regras';

export type PropsJogo = { nivel?: Nivel; onFim: (r: ResultadoJogo) => void };

/** Qual componente desenha cada jogo do catálogo. */
export const COMPONENTES_JOGO: Record<JogoId, ComponentType<PropsJogo>> = {
  emocoes: Emocoes,
  memoria: Memoria,
  associacao: Associacao,
  erros: Diferencas,
  figuras: Figuras,
  quebra: Quebra,
  nomear: Nomear,
  organizar: Organizar,
};

/** Jogos em que a tela não rola (arrastar peças com a tela rolando junto confunde). */
export const SEM_ROLAGEM: JogoId[] = ['quebra'];
