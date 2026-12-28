import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cores, fontes } from '@/theme/tokens';

import { OBJETOS, comArtigo, type Categoria } from './dados';
import { rodadasNomear } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaDica, CaixaQuase, CartaSprite, Instrucao, emLinhas, useDica, useNarracao, usePlacar, useSons, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';
import type { SpriteId } from './sprites';

const ONDE: Record<Categoria, string> = {
  banheiro: 'fica no banheiro',
  cozinha: 'fica na cozinha',
  quarto: 'fica no quarto',
  brincar: 'a gente usa para brincar ou na escola',
  natureza: 'a gente vê lá fora',
  animais: 'é um bichinho',
};
const oNome = (id: SpriteId) => `${OBJETOS[id].artigo} ${OBJETOS[id].nome}`;
const Maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Nomear objetos (linguagem e comunicação, receptiva): ouve a palavra e toca na figura certa.
 * Ao errar, o app fala o nome do que foi tocado (também ensina vocabulário).
 * Sem o nome escrito embaixo das figuras: o objetivo é ligar a palavra ouvida ao desenho.
 */
export function Nomear({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const rodadas = useMemo(() => rodadasNomear(nivel), []);
  const placar = usePlacar();
  const tocar = useSons();
  const falar = useNarracao();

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
      falar(`Isso! ${Maiuscula(oNome(id))}.`);
    } else falar(`Esse é ${oNome(id)}.`);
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
      <Instrucao texto={`Toque ${comArtigo(r.certa)}`} rodada={i} total={rodadas.length} />
      <View style={styles.palavra}>
        <Text style={styles.palavraTxt}>{OBJETOS[r.certa].nome}</Text>
      </View>

      <View style={{ gap: 10 }}>
        {emLinhas(r.opcoes, porLinha).map((linha, k) => (
          <View key={k} style={styles.linha}>
            {linha.map((id) => (
              <CartaSprite key={id} id={id} tam={tam} rotuloAcessivel={OBJETOS[id].nome} estado={estadoDe(id)} vez={vez} onPress={() => escolher(id)} />
            ))}
          </View>
        ))}
      </View>

      {!acertou ? <BotaoDica onPress={pedir} /> : null}
      {dica && !acertou ? <CaixaDica texto={`Dica: ${oNome(r.certa)} ${ONDE[OBJETOS[r.certa].categoria]}.`} /> : null}
      {escolha && !acertou ? <CaixaQuase texto={`Esse é ${oNome(escolha)}. Procure ${oNome(r.certa)}.`} /> : null}
      {acertou ? (
        <CaixaAcerto titulo="Isso mesmo!" texto={`${Maiuscula(oNome(r.certa))}.`} botao={i + 1 >= rodadas.length ? 'Terminar jogo' : 'Próxima'} onPress={proxima} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  palavra: { alignSelf: 'center', backgroundColor: '#FFFFFF', borderWidth: 3, borderBottomWidth: 6, borderColor: cores.licaoBorda, borderRadius: 12, paddingHorizontal: 22, paddingVertical: 8 },
  palavraTxt: { fontFamily: fontes.pixel, fontSize: 30, color: cores.texto },
  linha: { flexDirection: 'row', gap: 10 },
});
