import { router } from 'expo-router';

import { TelaLicao } from '@/components/licao';
import { JOGOS } from '@/data/catalogo';
import { useTextosJogo } from '@/jogos/kit';
import { COMPONENTES_JOGO, SEM_ROLAGEM } from '@/jogos/registro';
import { nivelValido, type ResultadoJogo } from '@/jogos/regras';
import { useApp, useTrilhaDeHoje } from '@/state/AppState';

/** Segunda parte da lição: a trilha de estímulos, um jogo depois do outro. */
export default function Jogo() {
  const app = useApp();
  const trilha = useTrilhaDeHoje();
  const tx = useTextosJogo();
  const indice = app.jogoAtual;
  const id = trilha[indice];
  const jogo = id ? JOGOS.find((j) => j.id === id) : undefined;

  if (!id || !jogo) {
    // Trilha acabou (ou está vazia, ou tem um jogo desconhecido): vai para o fim da lição.
    setTimeout(() => router.replace('/licao/fim'), 0);
    return null;
  }

  const Componente = COMPONENTES_JOGO[id];
  const nivel = nivelValido(app.niveis[id] ?? 1);
  const depois = JOGOS.find((j) => j.id === trilha[indice + 1]);

  function terminar(r: ResultadoJogo) {
    app.concluirJogo(id!, r);
    if (indice + 1 >= trilha.length) router.replace('/licao/fim');
  }

  // "Agora / Depois": saber o que vem a seguir deixa a troca de atividade mais tranquila.
  const subtitulo = `${tx.jogoDe(indice + 1, trilha.length)} · ${depois ? tx.depois(tx.nomeJogo(depois.id)) : tx.ultimoJogo}`;

  return (
    <TelaLicao claro titulo={tx.nomeJogo(jogo.id)} subtitulo={subtitulo} progresso={indice} total={trilha.length} rolar={!SEM_ROLAGEM.includes(id)}>
      <Componente key={indice} nivel={nivel} onFim={terminar} />
    </TelaLicao>
  );
}
