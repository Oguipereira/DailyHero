import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { duo, fontes } from '@/theme/tokens';

import type { Momento } from './dados';
import { rodadasOrganizar } from './geradores';
import { BotaoDica, CaixaAcerto, CaixaQuase, Instrucao, Reacao, Sprite, emLinhas, estiloResposta, useDica, usePlacar, useSons, useTextosJogo, type EstadoReacao } from './kit';
import { REGRAS, type Nivel, type ResultadoJogo } from './regras';

/**
 * Organizar o dia (hábitos e rotina): pôr os momentos do dia na ordem (acordar → ... → dormir).
 * Mesmo jeito de jogar das tarefas da casa (tocar na ordem), para a criança já saber como funciona.
 * Os lugares mostram "Primeiro / Depois / Por último", como um quadro de rotina visual.
 */
export function Organizar({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const tx = useTextosJogo();
  const rodadas = useMemo(() => rodadasOrganizar(nivel), []);
  const total = REGRAS.organizar.rodadas;
  const placar = usePlacar();
  const tocar = useSons();

  const [rodada, setRodada] = useState(0);
  const [colocados, setColocados] = useState<Momento[]>([]);
  const [errado, setErrado] = useState<string | null>(null);
  const [vez, setVez] = useState(0);

  const r = rodadas[rodada];
  const n = r.certa.length;
  const terminou = colocados.length === n;
  const proximo = r.certa[colocados.length];
  const { dica, pedir } = useDica(nivel, !terminou, `${rodada}-${colocados.length}`, placar.ajudou);

  function escolher(m: Momento) {
    if (terminou || colocados.includes(m)) return;
    const certo = m.id === proximo.id;
    placar.tentar(certo);
    setVez((v) => v + 1);
    if (!certo) {
      setErrado(m.id);
      tocar('toque');
      return;
    }
    const novos = [...colocados, m];
    setColocados(novos);
    setErrado(null);
    if (novos.length === n) {
      placar.fecharRodada();
      tocar(rodada + 1 >= total ? 'fim' : 'acerto');
    } else tocar('toque');
  }

  function proxima() {
    if (rodada + 1 >= total) return onFim(placar.resultado(total));
    setRodada((x) => x + 1);
    setColocados([]);
    setErrado(null);
  }

  const estadoCarta = (m: Momento): EstadoReacao => {
    if (errado === m.id) return 'quase';
    if (dica && m.id === proximo?.id) return 'dica';
    return 'nada';
  };
  const restantes = r.embaralhada.filter((m) => !colocados.includes(m));
  const tamLugar = n <= 3 ? 48 : 36;

  return (
    <View style={{ gap: 14 }}>
      <Instrucao texto={tx.coloqueNaOrdem} fala={tx.coloqueNaOrdemFala} rodada={rodada} total={total} />

      <View style={styles.lugares}>
        {r.certa.map((_, i) => {
          const m = colocados[i];
          const ultimo = i === colocados.length - 1;
          return (
            <Reacao key={i} estado={m && ultimo ? 'acerto' : 'nada'} vez={vez} estilo={{ flex: 1 }}>
              <View style={[styles.lugar, m && styles.lugarCheio]} accessible accessibilityLabel={`${tx.rotuloLugar(i, n)}: ${m ? tx.momento(m.id, m.rotulo) : tx.vazio}`}>
                <Text style={[styles.lugarRotulo, m && { color: duo.verdeTexto }]}>{tx.rotuloLugar(i, n)}</Text>
                {m ? <Sprite id={m.id} tam={tamLugar} /> : <Text style={styles.lugarNum}>{i + 1}</Text>}
                {m ? (
                  <Text style={styles.lugarTxt} numberOfLines={2}>
                    {tx.momento(m.id, m.rotulo)}
                  </Text>
                ) : null}
              </View>
            </Reacao>
          );
        })}
      </View>

      {!terminou ? (
        <View style={{ gap: 10 }}>
          {emLinhas(restantes, 3).map((linha, k) => (
            <View key={k} style={styles.linha}>
              {linha.map((m) => {
                const estado = estadoCarta(m);
                return (
                  <Reacao key={m.id} estado={estado} vez={vez} estilo={{ flex: 1, maxWidth: '33%' }}>
                    <Pressable
                      onPress={() => escolher(m)}
                      accessibilityRole="button"
                      accessibilityLabel={tx.momento(m.id, m.rotulo)}
                      style={({ pressed }) => [styles.carta, estiloResposta(estado), pressed && styles.cartaApertada]}>
                      <Sprite id={m.id} tam={56} />
                      <Text style={styles.cartaTxt}>{tx.momento(m.id, m.rotulo)}</Text>
                    </Pressable>
                  </Reacao>
                );
              })}
            </View>
          ))}
          <BotaoDica onPress={pedir} />
        </View>
      ) : null}

      {errado && !terminou ? <CaixaQuase texto={tx.quaseOrganizar} /> : null}
      {terminou ? <CaixaAcerto titulo={tx.diaEmOrdem} botao={rodada + 1 >= total ? tx.terminarJogo : tx.proximoDia} onPress={proxima} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  lugares: { flexDirection: 'row', gap: 6 },
  lugar: { minHeight: 112, borderWidth: 2, borderStyle: 'dashed', borderColor: duo.cinzaEscuro, borderRadius: 16, alignItems: 'center', justifyContent: 'center', padding: 4, gap: 2 },
  lugarCheio: { backgroundColor: duo.verdeClaro, borderStyle: 'solid', borderColor: duo.verde },
  lugarRotulo: { fontFamily: fontes.textoForte, fontSize: 12, color: duo.tintaSuave, textAlign: 'center' },
  lugarNum: { fontFamily: fontes.titulo, fontSize: 22, color: duo.tintaSuave },
  lugarTxt: { fontFamily: fontes.textoForte, fontSize: 12, color: duo.verdeTexto, textAlign: 'center' },
  linha: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  carta: {
    minHeight: 104,
    backgroundColor: duo.branco,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: duo.cinza,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 4,
  },
  cartaApertada: { borderBottomWidth: 2, transform: [{ translateY: 3 }] },
  cartaTxt: { fontFamily: fontes.textoForte, fontSize: 13, color: duo.tinta, textAlign: 'center' },
});
