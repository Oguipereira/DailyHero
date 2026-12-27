import { router } from 'expo-router';
import { useCallback, useRef } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';

import { CasaAberta, type CasaAbertaRef } from '@/casa/CasaAberta';
import { BotaoPixel, CaixaLicao, TelaLicao } from '@/components/licao';
import { HABITOS } from '@/data/catalogo';
import { useApp, useTrilhaDeHoje } from '@/state/AppState';
import { cores, fontes, modulos } from '@/theme/tokens';

/**
 * Primeira parte da lição: a casa aberta, vista de cima.
 * A criança anda com o herói pela casa (tocando no chão ou nos objetos) e vai até a tarefa marcada.
 */
export default function Casa() {
  const app = useApp();
  const trilha = useTrilhaDeHoje();
  const { width } = useWindowDimensions();
  const casa = useRef<CasaAbertaRef>(null);
  // Largura do mapa: a tela menos as margens (20 de cada lado) e a borda (4 de cada lado); em tablet, até 520.
  const largura = Math.min(width - 40, 520) - 8;
  const total = app.habitos.length;
  const atual = app.tarefaAtual;
  const terminou = atual >= total;
  const habito = terminou ? null : (HABITOS.find((h) => h.id === app.habitos[atual]) ?? null);
  // Hábito desconhecido (dado antigo): trata como se a parte da casa tivesse acabado.
  const semHabito = !terminou && !habito;
  const tinta = habito
    ? { Quarto: modulos.socio, Banheiro: modulos.cog, Sala: modulos.hab, Cozinha: modulos.ling }[habito.comodo]
    : null;

  const abrirTarefa = useCallback(() => router.push('/licao/tarefa'), []);

  return (
    <TelaLicao titulo="Tasks da casa" subtitulo={terminou || semHabito || !habito ? 'Tudo feito!' : `Agora: ${habito.comodo.toLowerCase()}`} progresso={atual} total={total}>
      <CasaAberta ref={casa} habitos={app.habitos} atual={atual} largura={largura} aoChegarNaTarefa={abrirTarefa} />

      {habito && tinta ? (
        <CaixaLicao>
          <Text style={{ fontFamily: fontes.textoForte, fontSize: 12, color: tinta.tinta, letterSpacing: 0.5 }}>
            {`AGORA · ${habito.comodo.toUpperCase()}`}
          </Text>
          <Text style={{ fontFamily: fontes.pixel, fontSize: 24, color: cores.texto }}>{habito.nome}</Text>
          <Text style={{ fontFamily: fontes.texto, fontSize: 15, color: cores.textoSuave }}>
            {`${habito.dica}. Toque no anel dourado para o herói ir até lá.`}
          </Text>
          <BotaoPixel titulo="Ir até lá" onPress={() => casa.current?.irAteTarefa()} />
        </CaixaLicao>
      ) : (
        <CaixaLicao>
          <Text style={{ fontFamily: fontes.pixel, fontSize: 24, color: cores.texto, textAlign: 'center' }}>Casa completa!</Text>
          <Text style={{ fontFamily: fontes.texto, fontSize: 15, color: cores.textoSuave, textAlign: 'center' }}>
            {`Agora vamos treinar o cérebro com ${trilha.length} jogos.`}
          </Text>
          <View style={{ height: 4 }} />
          <BotaoPixel titulo="Ir para os jogos" cor={cores.primaria} tinta="#FFFFFF" onPress={() => router.replace('/licao/jogo')} />
        </CaixaLicao>
      )}
    </TelaLicao>
  );
}
