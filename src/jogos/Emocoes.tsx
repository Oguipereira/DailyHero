import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Pixel, rosto } from '@/components/Pixel';
import { duo, fontes } from '@/theme/tokens';

import { rodadasEmocoes } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaDica, CaixaQuase, Instrucao, Reacao, emLinhas, estiloResposta, useDica, usePlacar, useSons, type EstadoReacao } from './kit';
import { REGRAS, type Emocao, type Nivel, type ResultadoJogo } from './regras';

/** Rótulo, cor de pele (pista visual nos níveis 1 e 2) e o que olhar no rosto. */
const INFO: Record<Emocao, { rotulo: string; pele: string; pista: string }> = {
  feliz: { rotulo: 'Feliz', pele: '#FFD83D', pista: 'a boca virada para cima' },
  triste: { rotulo: 'Triste', pele: '#8FD3EE', pista: 'a boca para baixo e a lágrima' },
  bravo: { rotulo: 'Bravo', pele: '#FF9A7A', pista: 'as sobrancelhas apertadas' },
  assustado: { rotulo: 'Assustado', pele: '#C4B0FC', pista: 'os olhos grandes e a boca redonda' },
  calmo: { rotulo: 'Calmo', pele: '#9EE6C9', pista: 'os olhos fechadinhos e a boca reta' },
};
/** Do nível 3 em diante a cor deixa de ajudar: só a expressão conta. */
const PELE_NEUTRA = '#F2C29A';

/** Jogo das emoções (socioemocional): vê um rosto e escolhe como a pessoa se sente. */
export function Emocoes({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const rodadas = useMemo(() => rodadasEmocoes(nivel), []);
  const cfg = REGRAS.emocoes.niveis[nivel];
  const placar = usePlacar();
  const tocar = useSons();

  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<Emocao | null>(null);
  const [vez, setVez] = useState(0);
  const r = rodadas[i];
  const acertou = escolha === r.certa;
  const { dica, pedir } = useDica(nivel, !acertou, i, placar.ajudou);
  const pele = (e: Emocao) => (cfg.corComoPista ? INFO[e].pele : PELE_NEUTRA);

  function escolher(e: Emocao) {
    if (acertou) return;
    const certo = e === r.certa;
    placar.tentar(certo);
    setEscolha(e);
    setVez((v) => v + 1);
    if (certo) {
      placar.fecharRodada();
      tocar(i + 1 >= rodadas.length ? 'fim' : 'acerto');
    }
  }

  function proxima() {
    if (i + 1 >= rodadas.length) return onFim(placar.resultado(rodadas.length));
    setI(i + 1);
    setEscolha(null);
  }

  const estadoDe = (e: Emocao): EstadoReacao => {
    if (escolha === e) return e === r.certa ? 'acerto' : 'quase';
    if (dica && e === r.certa) return 'dica';
    return 'nada';
  };

  return (
    <View style={{ gap: 14 }}>
      <Instrucao texto="Como ele está se sentindo?" rodada={i} total={rodadas.length} />

      <View style={styles.cena} accessible accessibilityLabel="Rosto de uma criança">
        <Pixel largura={16} altura={16} escala={10} rets={rosto(r.certa, pele(r.certa))} />
      </View>

      <View style={{ gap: 10 }}>
        {emLinhas(r.opcoes, r.opcoes.length === 4 ? 2 : 3).map((linha, k) => (
          <View key={k} style={styles.linha}>
            {linha.map((e) => {
              const estado = estadoDe(e);
              return (
                <Reacao key={e} estado={estado} vez={vez} estilo={{ flex: 1 }}>
                  <Pressable
                    onPress={() => escolher(e)}
                    accessibilityRole="button"
                    accessibilityLabel={INFO[e].rotulo}
                    accessibilityState={{ selected: escolha === e }}
                    style={[styles.opcao, estiloResposta(estado)]}>
                    <Pixel largura={16} altura={16} escala={3.5} rets={rosto(e, pele(e))} />
                    <Text style={styles.opcaoTxt}>{INFO[e].rotulo}</Text>
                  </Pressable>
                </Reacao>
              );
            })}
          </View>
        ))}
      </View>

      {!acertou ? <BotaoDica onPress={pedir} /> : null}
      {dica && !acertou ? <CaixaDica texto={`Dica: olhe ${INFO[r.certa].pista}.`} /> : null}
      {escolha && !acertou ? <CaixaQuase texto="Olhe a boca e os olhos dele. Tente de novo." /> : null}
      {acertou ? (
        <CaixaAcerto
          texto={`Ele está ${INFO[r.certa].rotulo.toLowerCase()}: olhe ${INFO[r.certa].pista}.`}
          botao={i + 1 >= rodadas.length ? 'Terminar jogo' : 'Próxima'}
          onPress={proxima}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cena: { backgroundColor: duo.azulClaro, borderWidth: 2, borderBottomWidth: 5, borderColor: duo.cinza, borderRadius: 22, padding: 16, alignItems: 'center' },
  linha: { flexDirection: 'row', gap: 10 },
  opcao: {
    minHeight: 110,
    backgroundColor: duo.branco,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: duo.cinza,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 6,
  },
  opcaoTxt: { fontFamily: fontes.textoForte, fontSize: 15, color: duo.tinta, textAlign: 'center' },
});
