import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { duo, fontes } from '@/theme/tokens';

import { rodadasNomear } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaDica, CaixaQuase, CartaSprite, Instrucao, emLinhas, useDica, useNarracao, usePlacar, useSons, useTextosJogo, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';
import type { SpriteId } from './sprites';

/**
 * Nomear objetos (linguagem e comunicação, receptiva): ouve a palavra e toca na figura certa.
 * Ao errar, o app fala o nome do que foi tocado (também ensina vocabulário).
 * Sem o nome escrito embaixo das figuras: o objetivo é ligar a palavra ouvida ao desenho.
 */
export function Nomear({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const tx = useTextosJogo();
  const rodadas = useMemo(() => rodadasNomear(nivel), []);
  const placar = usePlacar();
  const tocar = useSons();
  const falar = useNarracao(true);

  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<SpriteId | null>(null);
  const [vez, setVez] = useState(0);
  const r = rodadas[i];
  const acertou = escolha === r.certa;
  const { dica, pedir } = useDica(nivel, !acertou, i, placar.ajudou);

  function escolher(id: SpriteId) {
    if (acertou) return;
    const certo = id === r.certa;
    placar.tentar(certo);
    setEscolha(id);
    setVez((v) => v + 1);
    if (certo) {
      placar.fecharRodada();
      tocar(i + 1 >= rodadas.length ? 'fim' : 'acerto');
      falar(tx.issoObjeto(id));
    } else falar(tx.esseE(id));
  }

  function proxima() {
    if (i + 1 >= rodadas.length) return onFim(placar.resultado(rodadas.length));
    setI(i + 1);
    setEscolha(null);
  }

  const estadoDe = (id: SpriteId): EstadoReacao => {
    if (escolha === id) return id === r.certa ? 'acerto' : 'quase';
    if (dica && id === r.certa) return 'dica';
    return 'nada';
  };

  const porLinha = r.opcoes.length === 4 ? 2 : 3;
  const tam = r.opcoes.length <= 3 ? 80 : 64;

  return (
    <View style={{ gap: 14 }}>
      <Instrucao texto={tx.toqueNo(r.certa)} rodada={i} total={rodadas.length} />
      <View style={styles.palavra}>
        <Text style={styles.palavraTxt}>{tx.nome(r.certa)}</Text>
      </View>

      <View style={{ gap: 10 }}>
        {emLinhas(r.opcoes, porLinha).map((linha, k) => (
          <View key={k} style={styles.linha}>
            {linha.map((id) => (
              <CartaSprite key={id} id={id} tam={tam} rotuloAcessivel={tx.nome(id)} estado={estadoDe(id)} vez={vez} onPress={() => escolher(id)} />
            ))}
          </View>
        ))}
      </View>

      {!acertou ? <BotaoDica onPress={pedir} /> : null}
      {dica && !acertou ? <CaixaDica texto={tx.dicaOnde(r.certa)} /> : null}
      {escolha && !acertou ? <CaixaQuase texto={tx.quaseNomear(escolha, r.certa)} /> : null}
      {acertou ? (
        <CaixaAcerto texto={tx.objetoComPonto(r.certa)} botao={i + 1 >= rodadas.length ? tx.terminarJogo : tx.proxima} onPress={proxima} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  palavra: { alignSelf: 'center', backgroundColor: duo.branco, borderWidth: 2, borderBottomWidth: 5, borderColor: duo.cinza, borderRadius: 16, paddingHorizontal: 22, paddingVertical: 8 },
  palavraTxt: { fontFamily: fontes.titulo, fontSize: 30, color: duo.tinta },
  linha: { flexDirection: 'row', gap: 10 },
});
