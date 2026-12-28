import { router } from 'expo-router';
import { useCallback } from 'react';

import { JogoCasa } from '@/casa/JogoCasa';
import { TelaLicao } from '@/components/licao';
import { HABITOS } from '@/data/catalogo';
import { useIdioma } from '@/i18n/useIdioma';
import { useApp } from '@/state/AppState';

/**
 * Primeira parte da lição: a casa como um jogo (maquete isométrica em 3D renderizado, numa ilha com quintal).
 * A criança anda com o herói pela casa e cumpre as missões do dia (as tarefas de casa), uma de cada vez.
 */
export default function Casa() {
  const app = useApp();
  const { t, comodo } = useIdioma();
  const atual = app.tarefaAtual;
  const habito = atual < app.habitos.length ? (HABITOS.find((h) => h.id === app.habitos[atual]) ?? null) : null;

  const abrirTarefa = useCallback(() => router.push('/licao/tarefa'), []);
  const irParaJogos = useCallback(() => router.replace('/licao/jogo'), []);

  return (
    <TelaLicao claro titulo={t('missoesCasa')} subtitulo={habito ? t('agoraComodo', { comodo: comodo(habito.comodo).toLowerCase() }) : t('tudoFeito')} cheia>
      <JogoCasa habitos={app.habitos} atual={atual} aoChegarNaTarefa={abrirTarefa} aoTerminar={irParaJogos} />
    </TelaLicao>
  );
}
