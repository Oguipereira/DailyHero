import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { duo, fontes } from '@/theme/tokens';

import { FUNDO_CATEGORIA, OBJETOS } from './dados';
import { rodadasAssociacao } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaDica, CaixaQuase, CartaSprite, Instrucao, Sprite, emLinhas, useDica, usePlacar, useSons, useTextosJogo, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';
import type { SpriteId } from './sprites';

/** Jogo de associação (cognitivo): o que combina com este objeto? Liga os objetos ao uso no dia a dia. */
export function Associacao({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const tx = useTextosJogo();
  const cfg = REGRAS.associacao.niveis[nivel];
  const rodadas = useMemo(() => rodadasAssociacao(nivel), []);
  const placar = usePlacar();
  const tocar = useSons();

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
    } else tocar('toque');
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

  return (
    <View style={{ gap: 14 }}>
      <Instrucao texto={tx.combinaCom(r.modelo)} rodada={i} total={rodadas.length} />

      <View style={[styles.modelo, { backgroundColor: FUNDO_CATEGORIA[OBJETOS[r.modelo].categoria] }]} accessible accessibilityLabel={tx.nome(r.modelo)}>
        <Sprite id={r.modelo} tam={120} />
        {cfg.nomeEscrito ? <Text style={styles.modeloTxt}>{tx.nome(r.modelo)}</Text> : null}
      </View>

      <View style={{ gap: 10 }}>
        {emLinhas(r.opcoes, r.opcoes.length === 4 ? 2 : 3).map((linha, k) => (
          <View key={k} style={styles.linha}>
            {linha.map((id) => (
              <CartaSprite
                key={id}
                id={id}
                tam={60}
                rotulo={cfg.nomeEscrito ? tx.nome(id) : undefined}
                rotuloAcessivel={tx.nome(id)}
                estado={estadoDe(id)}
                vez={vez}
                onPress={() => escolher(id)}
              />
            ))}
          </View>
        ))}
      </View>

      {!acertou ? <BotaoDica onPress={pedir} /> : null}
      {dica && !acertou ? <CaixaDica texto={tx.dicaPense(r.modelo)} /> : null}
      {escolha && !acertou ? <CaixaQuase texto={tx.naoCombina(r.modelo)} /> : null}
      {acertou ? (
        <CaixaAcerto
          texto={tx.porque(r.modelo, r.certa)}
          botao={i + 1 >= rodadas.length ? tx.terminarJogo : tx.proxima}
          onPress={proxima}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  modelo: { alignSelf: 'center', borderWidth: 2, borderBottomWidth: 5, borderColor: duo.cinza, borderRadius: 22, paddingVertical: 14, paddingHorizontal: 28, alignItems: 'center', gap: 6 },
  modeloTxt: { fontFamily: fontes.titulo, fontSize: 20, color: duo.tinta },
  linha: { flexDirection: 'row', gap: 10 },
});
