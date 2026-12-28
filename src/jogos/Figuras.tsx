import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cores, fontes } from '@/theme/tokens';

import { OBJETOS } from './dados';
import { figurasDaSessao, ordemEmbaralhada } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaQuase, Instrucao, PedacoSprite, Reacao, useDica, usePlacar, useSons, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';

/** Lado do quadro e da figura inteira usada para recortar as peças da bandeja (pontos). */
const TAM_QUADRO = 240;
const TAM_PECA = 132;

/**
 * Montar figuras (motor fino e coordenação): toque na peça e depois no lugar dela.
 * O desenho clarinho no quadro (guia) vai sumindo com o nível.
 * Dica: o lugar da peça escolhida "respira"; sem peça escolhida, uma peça da bandeja "respira".
 */
export function Figuras({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const cfg = REGRAS.figuras.niveis[nivel];
  const total = REGRAS.figuras.rodadas;
  const figuras = useMemo(() => figurasDaSessao('montar', total), []);
  const placar = usePlacar();
  const tocar = useSons();
  const cols = 2;
  const lins = cfg.pecas / cols;

  const [rodada, setRodada] = useState(0);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [colocadas, setColocadas] = useState<number[]>([]);
  const [errado, setErrado] = useState<number | null>(null);
  const [vez, setVez] = useState(0);

  const figura = figuras[rodada];
  const ordem = useMemo(() => ordemEmbaralhada(cfg.pecas), [rodada]);
  const terminou = colocadas.length === cfg.pecas;
  const naBandeja = ordem.filter((p) => !colocadas.includes(p));
  const { dica, pedir } = useDica(nivel, !terminou, `${rodada}-${colocadas.length}-${selecionada}`, placar.ajudou);

  function escolher(p: number) {
    tocar('toque');
    setSelecionada(p);
    setErrado(null);
  }

  function soltarEm(lugar: number) {
    if (selecionada === null || colocadas.includes(lugar)) return;
    const certo = selecionada === lugar;
    placar.tentar(certo);
    if (!certo) {
      setErrado(lugar);
      setVez((v) => v + 1);
      return;
    }
    const novas = [...colocadas, lugar];
    setColocadas(novas);
    setSelecionada(null);
    setErrado(null);
    setVez((v) => v + 1);
    if (novas.length === cfg.pecas) {
      placar.fecharRodada();
      tocar(rodada + 1 >= total ? 'fim' : 'acerto');
    }
  }

  function proxima() {
    if (rodada + 1 >= total) return onFim(placar.resultado(total));
    setRodada((r) => r + 1);
    setColocadas([]);
    setSelecionada(null);
    setErrado(null);
  }

  const alvoDaDica = selecionada ?? naBandeja[0];
  const estadoLugar = (lugar: number): EstadoReacao => {
    if (errado === lugar) return 'quase';
    if (colocadas[colocadas.length - 1] === lugar) return 'acerto';
    if (dica && selecionada !== null && lugar === selecionada) return 'dica';
    return 'nada';
  };

  const larguraLugar = TAM_QUADRO / cols;
  const alturaLugar = TAM_QUADRO / lins;

  return (
    <View style={{ gap: 14 }}>
      <Instrucao texto={`Monte ${OBJETOS[figura.id].artigo} ${OBJETOS[figura.id].nome}!`} fala={`Monte ${OBJETOS[figura.id].artigo} ${OBJETOS[figura.id].nome}. Toque na peça e depois no lugar dela.`} rodada={rodada} total={total} />

      <View style={styles.quadro} accessible={false}>
        {Array.from({ length: lins }).map((_, l) => (
          <View key={l} style={{ flexDirection: 'row' }}>
            {Array.from({ length: cols }).map((__, c) => {
              const lugar = l * cols + c;
              const cheio = colocadas.includes(lugar);
              return (
                <Reacao key={c} estado={estadoLugar(lugar)} vez={vez} raio={0}>
                  <Pressable
                    onPress={() => soltarEm(lugar)}
                    accessibilityRole="button"
                    accessibilityLabel={cheio ? 'Lugar preenchido' : `Lugar ${lugar + 1}`}
                    style={[styles.lugar, { width: larguraLugar, height: alturaLugar }]}>
                    <PedacoSprite id={figura.id} fundo={figura.fundo} tam={TAM_QUADRO} col={c} lin={l} cols={cols} lins={lins} opacidade={cheio ? 1 : cfg.guia} />
                  </Pressable>
                </Reacao>
              );
            })}
          </View>
        ))}
      </View>

      {!terminou ? (
        <>
          <Text style={styles.sub}>{selecionada === null ? 'Toque numa peça' : 'Agora toque no lugar dela no quadro'}</Text>
          <View style={styles.bandeja}>
            {naBandeja.map((p) => (
              <Reacao key={`${rodada}-${p}`} estado={dica && selecionada === null && p === alvoDaDica ? 'dica' : 'nada'} vez={vez}>
                <Pressable
                  onPress={() => escolher(p)}
                  accessibilityRole="button"
                  accessibilityLabel={`Peça ${p + 1}`}
                  accessibilityState={{ selected: selecionada === p }}
                  style={[styles.peca, selecionada === p && styles.pecaSel]}>
                  <PedacoSprite id={figura.id} fundo={figura.fundo} tam={TAM_PECA} col={p % cols} lin={Math.floor(p / cols)} cols={cols} lins={lins} />
                </Pressable>
              </Reacao>
            ))}
          </View>
          <BotaoDica onPress={pedir} />
        </>
      ) : null}

      {errado !== null && !terminou ? <CaixaQuase texto="Olhe o desenho clarinho no quadro e procure onde a peça encaixa." /> : null}
      {terminou ? (
        <CaixaAcerto
          titulo={`Você montou ${OBJETOS[figura.id].artigo} ${OBJETOS[figura.id].nome}!`}
          botao={rodada + 1 >= total ? 'Terminar jogo' : 'Próxima figura'}
          onPress={proxima}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  quadro: { alignSelf: 'center', borderWidth: 4, borderColor: cores.licaoBorda, backgroundColor: '#FFFFFF' },
  lugar: { borderWidth: 1, borderColor: '#C9C6F2', overflow: 'hidden' },
  sub: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.licaoTextoSuave, textAlign: 'center' },
  bandeja: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  peca: { padding: 4, borderRadius: 10, borderWidth: 3, borderBottomWidth: 6, borderColor: cores.licaoBorda, backgroundColor: '#FFFFFF' },
  pecaSel: { borderColor: cores.ouroClaro, transform: [{ translateY: -4 }] },
});
