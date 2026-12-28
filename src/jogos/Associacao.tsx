import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { duo, fontes } from '@/theme/tokens';

import { FUNDO_CATEGORIA, OBJETOS } from './dados';
import { rodadasAssociacao } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaDica, CaixaQuase, CartaSprite, Instrucao, Sprite, emLinhas, useDica, usePlacar, useSons, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';
import type { SpriteId } from './sprites';

/** Por que cada par combina (aparece no "Isso mesmo!"). */
const PORQUE: Record<string, string> = {
  'escova+pasta': 'A gente usa as duas para escovar os dentes.',
  'meia+sapato': 'Primeiro a meia, depois o sapato.',
  'colher+prato': 'A gente usa os dois para comer.',
  'cama+travesseiro': 'O travesseiro fica na cama.',
  'lapis+livro': 'Os dois são da escola.',
  'sabonete+toalha': 'Primeiro lava com sabonete, depois seca com a toalha.',
};
const porque = (a: SpriteId, b: SpriteId) => PORQUE[[a, b].sort().join('+')] ?? '';
const oNome = (id: SpriteId) => `${OBJETOS[id].artigo} ${OBJETOS[id].nome}`;

/** Jogo de associação (cognitivo): o que combina com este objeto? Liga os objetos ao uso no dia a dia. */
export function Associacao({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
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
      <Instrucao texto={`O que combina com ${oNome(r.modelo)}?`} rodada={i} total={rodadas.length} />

      <View style={[styles.modelo, { backgroundColor: FUNDO_CATEGORIA[OBJETOS[r.modelo].categoria] }]} accessible accessibilityLabel={OBJETOS[r.modelo].nome}>
        <Sprite id={r.modelo} tam={120} />
        {cfg.nomeEscrito ? <Text style={styles.modeloTxt}>{OBJETOS[r.modelo].nome}</Text> : null}
      </View>

      <View style={{ gap: 10 }}>
        {emLinhas(r.opcoes, r.opcoes.length === 4 ? 2 : 3).map((linha, k) => (
          <View key={k} style={styles.linha}>
            {linha.map((id) => (
              <CartaSprite
                key={id}
                id={id}
                tam={60}
                rotulo={cfg.nomeEscrito ? OBJETOS[id].nome : undefined}
                rotuloAcessivel={OBJETOS[id].nome}
                estado={estadoDe(id)}
                vez={vez}
                onPress={() => escolher(id)}
              />
            ))}
          </View>
        ))}
      </View>

      {!acertou ? <BotaoDica onPress={pedir} /> : null}
      {dica && !acertou ? <CaixaDica texto={`Dica: pense quando a gente usa ${oNome(r.modelo)}.`} /> : null}
      {escolha && !acertou ? <CaixaQuase texto={`Esse não combina com ${oNome(r.modelo)}. Tente outro.`} /> : null}
      {acertou ? (
        <CaixaAcerto
          titulo="Isso mesmo!"
          texto={porque(r.modelo, r.certa)}
          botao={i + 1 >= rodadas.length ? 'Terminar jogo' : 'Próxima'}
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
