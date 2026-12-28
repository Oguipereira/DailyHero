import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { duo, fontes } from '@/theme/tokens';

import { FUNDO_CATEGORIA, OBJETOS } from './dados';
import { cartasMemoria } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaQuase, Instrucao, Reacao, Sprite, estiloResposta, useDica, usePlacar, useSons, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';

/** Tempo com as duas cartas diferentes abertas antes de virarem de volta. */
const VIRAR_DE_VOLTA_MS = 1000;

/**
 * Jogo da memória (cognitivo e memória): achar os pares de objetos da casa.
 * Nos níveis 1 e 3 todas as cartas ficam abertas alguns segundos antes (apoio para memorizar).
 * Dica: depois de abrir uma carta, o par dela "respira" com o anel dourado.
 */
export function Memoria({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const cfg = REGRAS.memoria.niveis[nivel];
  const cartas = useMemo(() => cartasMemoria(nivel), []);
  const nPares = cartas.length / 2;
  const placar = usePlacar();
  const tocar = useSons();

  const [previa, setPrevia] = useState(cfg.previaSeg > 0);
  const [abertas, setAbertas] = useState<number[]>([]);
  const [achadas, setAchadas] = useState<string[]>([]);
  const [ultimoPar, setUltimoPar] = useState<string | null>(null);
  const [vistas, setVistas] = useState<Set<number>>(new Set());
  const [errou, setErrou] = useState(false);
  const [vez, setVez] = useState(0);

  const terminou = achadas.length === nPares;
  const primeira = abertas.length === 1 ? cartas[abertas[0]] : null;
  const parDaPrimeira = primeira ? cartas.findIndex((c, i) => c.id === primeira.id && i !== abertas[0]) : -1;
  const { dica, pedir } = useDica(nivel, !previa && !terminou && abertas.length === 1, `${abertas[0]}-${achadas.length}`, placar.ajudou);

  useEffect(() => {
    if (!previa) return;
    const t = setTimeout(() => setPrevia(false), cfg.previaSeg * 1000);
    return () => clearTimeout(t);
  }, [previa]);

  useEffect(() => {
    if (abertas.length !== 2) return;
    const [a, b] = abertas.map((i) => cartas[i]);
    if (a.id === b.id) {
      placar.tentar(true);
      placar.fecharRodada();
      setAchadas((x) => [...x, a.id]);
      setUltimoPar(a.id);
      setAbertas([]);
      setErrou(false);
      tocar(achadas.length + 1 === nPares ? 'fim' : 'acerto');
      return;
    }
    // Só é erro "de verdade" se o par já tinha aparecido antes (dava para lembrar).
    const parDeA = cartas.findIndex((c, i) => c.id === a.id && i !== abertas[0]);
    const parDeB = cartas.findIndex((c, i) => c.id === b.id && i !== abertas[1]);
    placar.tentar(!(vistas.has(parDeA) || vistas.has(parDeB)));
    setErrou(true);
    setVez((v) => v + 1);
    const t = setTimeout(() => setAbertas([]), VIRAR_DE_VOLTA_MS);
    return () => clearTimeout(t);
  }, [abertas]);

  function virar(i: number) {
    if (previa || abertas.length === 2 || abertas.includes(i) || achadas.includes(cartas[i].id)) return;
    tocar('toque');
    setAbertas((a) => [...a, i]);
    setVistas((v) => new Set(v).add(i));
    if (abertas.length === 0) setErrou(false);
  }

  const colunas = cartas.length <= 4 ? 2 : cartas.length <= 6 ? 3 : 4;
  const tamSprite = colunas === 2 ? 72 : colunas === 3 ? 60 : 48;

  const estadoDe = (i: number): EstadoReacao => {
    const c = cartas[i];
    if (c.id === ultimoPar) return 'acerto';
    if (abertas.length === 2 && abertas.includes(i) && cartas[abertas[0]].id !== cartas[abertas[1]].id) return 'quase';
    if (dica && i === parDaPrimeira) return 'dica';
    return 'nada';
  };

  return (
    <View style={{ gap: 14 }}>
      <Instrucao
        texto={previa ? 'Olhe bem cada carta!' : 'Ache os pares!'}
        fala={previa ? 'Olhe bem onde está cada carta.' : 'Agora ache os pares.'}
        rodada={achadas.length}
        total={nPares}
      />

      <View style={styles.grade}>
        {cartas.map((c, i) => {
          const visivel = previa || abertas.includes(i) || achadas.includes(c.id);
          const estado = estadoDe(i);
          const achada = achadas.includes(c.id);
          return (
            <View key={c.chave} style={{ width: `${100 / colunas}%`, padding: 5 }}>
              <Reacao estado={estado} vez={vez}>
                <Pressable
                  onPress={() => virar(i)}
                  disabled={previa}
                  accessibilityRole="button"
                  accessibilityLabel={visivel ? OBJETOS[c.id].nome : 'Carta virada'}
                  style={[
                    styles.carta,
                    visivel ? { backgroundColor: FUNDO_CATEGORIA[OBJETOS[c.id].categoria] } : styles.cartaVirada,
                    achada ? estiloResposta('acerto') : estiloResposta(estado),
                  ]}>
                  {visivel ? (
                    <>
                      <Sprite id={c.id} tam={tamSprite} />
                      <Text style={styles.nome} numberOfLines={1}>
                        {OBJETOS[c.id].nome}
                      </Text>
                    </>
                  ) : (
                    <Ionicons name="star" size={28} color={duo.branco} />
                  )}
                </Pressable>
              </Reacao>
            </View>
          );
        })}
      </View>

      {!previa && !terminou && abertas.length === 1 ? <BotaoDica onPress={pedir} /> : null}
      {errou && !terminou ? <CaixaQuase texto="Não é par. Tente lembrar onde estava a outra." /> : null}
      {terminou ? <CaixaAcerto titulo="Achou todos!" botao="Terminar jogo" onPress={() => onFim(placar.resultado(nPares))} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  carta: {
    aspectRatio: 0.85,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: duo.cinza,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 4,
  },
  cartaVirada: { backgroundColor: duo.azul, borderColor: duo.azulEscuro },
  nome: { fontFamily: fontes.textoForte, fontSize: 13, color: duo.tinta },
});
