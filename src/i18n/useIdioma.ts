import { useCallback, useMemo } from 'react';

import type { Comodo, Habito } from '@/data/catalogo';
import { useAppOpcional } from '@/state/AppState';

import { comodoNoIdioma, tarefaNoIdioma } from './catalogo';
import { VOZ, type Idioma } from './idiomas';
import { traduzir, type Chave } from './textos';

/**
 * Idioma escolhido e as funções de tradução, para usar nas telas:
 *   const { t, tarefa, comodo, voz } = useIdioma();
 *   t('ola', { nome: 'Theo' })  ->  "Oi, Theo!" / "Hi, Theo!" / "¡Hola, Theo!"
 * Fora do provedor do app (ex.: antes de carregar), usa português.
 */
export function useIdioma() {
  const idioma: Idioma = useAppOpcional()?.idioma ?? 'pt';
  const t = useCallback((chave: Chave, vars?: Record<string, string | number>) => traduzir(idioma, chave, vars), [idioma]);
  const tarefa = useCallback((h: Habito) => tarefaNoIdioma(h, idioma), [idioma]);
  const comodo = useCallback((c: Comodo | 'Quintal') => comodoNoIdioma(c, idioma), [idioma]);
  return useMemo(() => ({ idioma, t, tarefa, comodo, voz: VOZ[idioma] }), [idioma, t, tarefa, comodo]);
}
