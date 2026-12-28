import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { duo, fontes } from '@/theme/tokens';

import { cenaDiferencas, type CenaDiferencas } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaQuase, Instrucao, Reacao, Sprite, estiloResposta, useDica, usePlacar, useSons, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';

const FUNDO_CENA = duo.azulClaro;

/**
 * Ache as diferenças (cognitivo: atenção e comparação). A figura de cima é o modelo;
 * a criança toca na de baixo onde algo mudou (sumiu, trocou ou, nos níveis altos, mudou de cor).
 * Ao achar, o lugar fica verde nas duas figuras, para ligar uma à outra.
 */
export function Diferencas({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const total = REGRAS.diferencas.rodadas;
  const cenas = useMemo<CenaDiferencas[]>(() => Array.from({ length: total }, () => cenaDiferencas(nivel)), []);
  const placar = usePlacar();
  const tocar = useSons();
  const { width } = useWindowDimensions();

  const [rodada, setRodada] = useState(0);
  const [achadas, setAchadas] = useState<number[]>([]);
  const [errado, setErrado] = useState<number | null>(null);
  const [vez, setVez] = useState(0);

  const cena = cenas[rodada];
  const nDifs = cena.difs.length;
  const terminou = achadas.length === nDifs;
  const faltando = cena.difs.filter((d) => !achadas.includes(d));
  const { dica, pedir } = useDica(nivel, !terminou, `${rodada}-${achadas.length}`, placar.ajudou);

  const celula = Math.min(cena.cols === 2 ? 104 : 88, Math.floor((Math.min(width, 430) - 64) / cena.cols));

  function tocarLugar(i: number) {
    if (terminou || achadas.includes(i)) return;
    const certo = cena.difs.includes(i);
    placar.tentar(certo);
    setVez((v) => v + 1);
    if (!certo) {
      setErrado(i);
      return;
    }
    const novas = [...achadas, i];
    setAchadas(novas);
    setErrado(null);
    if (novas.length === nDifs) {
      placar.fecharRodada();
      tocar(rodada + 1 >= total ? 'fim' : 'acerto');
    } else tocar('toque');
  }

  function proxima() {
    if (rodada + 1 >= total) return onFim(placar.resultado(total));
    setRodada((r) => r + 1);
    setAchadas([]);
    setErrado(null);
  }

  const estadoCopia = (i: number): EstadoReacao => {
    if (errado === i) return 'quase';
    if (achadas[achadas.length - 1] === i) return 'acerto';
    if (dica && i === faltando[0]) return 'dica';
    return 'nada';
  };

  const grade = (lado: 'modelo' | 'copia') => (
    <View style={styles.quadro}>
      {Array.from({ length: cena.lins }).map((_, l) => (
        <View key={l} style={{ flexDirection: 'row' }}>
          {Array.from({ length: cena.cols }).map((__, c) => {
            const i = l * cena.cols + c;
            const item = lado === 'modelo' ? { id: cena.modelo[i] } : cena.copia[i];
            const achada = achadas.includes(i);
            const conteudo = item ? <Sprite id={item.id} tam={celula - 18} cor={'cor' in item && item.cor} /> : null;
            const estiloCelula = [styles.celula, { width: celula, height: celula }, achada && estiloResposta('acerto')];
            if (lado === 'modelo') {
              return (
                <View key={c} style={estiloCelula}>
                  {conteudo}
                </View>
              );
            }
            return (
              <Reacao key={c} estado={estadoCopia(i)} vez={vez} raio={8}>
                <Pressable
                  onPress={() => tocarLugar(i)}
                  accessibilityRole="button"
                  accessibilityLabel={achada ? 'Diferença encontrada' : `Lugar ${i + 1}`}
                  style={[...estiloCelula, errado === i && estiloResposta('quase')]}>
                  {conteudo}
                </Pressable>
              </Reacao>
            );
          })}
        </View>
      ))}
    </View>
  );

  return (
    <View style={{ gap: 12 }}>
      <Instrucao
        texto={nDifs === 1 ? 'Ache a diferença!' : `Ache as ${nDifs} diferenças!`}
        fala="Compare as duas figuras. Toque, na de baixo, no que está diferente."
        rodada={rodada}
        total={total}
      />

      <Text style={styles.rotulo}>Modelo</Text>
      {grade('modelo')}
      <Text style={styles.rotulo}>{`Toque aqui no que mudou · achou ${achadas.length} de ${nDifs}`}</Text>
      {grade('copia')}

      {!terminou ? <BotaoDica onPress={pedir} /> : null}
      {errado !== null && !terminou ? <CaixaQuase texto="Esse está igual ao de cima. Compare de novo." /> : null}
      {terminou ? (
        <CaixaAcerto
          titulo={nDifs === 1 ? 'Achou a diferença!' : `Achou as ${nDifs}!`}
          botao={rodada + 1 >= total ? 'Terminar jogo' : 'Próxima figura'}
          onPress={proxima}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  rotulo: { fontFamily: fontes.textoForte, fontSize: 14, color: duo.tintaSuave, textAlign: 'center' },
  quadro: { alignSelf: 'center', backgroundColor: FUNDO_CENA, borderWidth: 2, borderBottomWidth: 5, borderColor: duo.cinza, borderRadius: 18, padding: 4 },
  celula: { alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 3, borderColor: 'transparent', backgroundColor: FUNDO_CENA },
});
