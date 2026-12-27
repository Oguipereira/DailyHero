import { Image } from 'expo-image';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { FISICA } from '@/jogos/regras';
import { arte, cores, fontes } from '@/theme/tokens';

const ESTRELA_FEITA = require('../../assets/3d/estrela_feita.webp');
const ESTRELA_VAZIA = require('../../assets/3d/estrela_vazia.webp');
const ESTRELA_GRANDE = require('../../assets/3d/estrela_grande.webp');
const DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

/** "1 dia seguido", "3 dias seguidos"; com zero, um convite. */
export function textoOfensiva(n: number) {
  if (n <= 0) return 'Comece sua sequência hoje!';
  return n === 1 ? '1 dia seguido' : `${n} dias seguidos`;
}

/** Estrela 3D grande com o número de dias seguidos no meio. */
export function EstrelaOfensiva({ n, tam = 64 }: { n: number; tam?: number }) {
  return (
    <View style={{ width: tam, height: tam }} accessible accessibilityLabel={textoOfensiva(n)}>
      <Image source={ESTRELA_GRANDE} style={{ width: tam, height: tam }} contentFit="contain" transition={0} accessible={false} />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', paddingTop: tam * 0.1 }]}>
        {n > 0 ? <Text style={[styles.numero, { fontSize: tam * (n > 99 ? 0.26 : 0.34) }]}>{n}</Text> : null}
      </View>
    </View>
  );
}

/**
 * A semana em estrelas 3D: dourada = dia feito; clarinha = ainda não; hoje (se faltando) tem o anel dourado.
 * `novo`: o dia que acabou de ser feito ganha um "pop" (no fim da lição). Respeita "reduzir movimento".
 */
export function SemanaEstrelas({ dias, hojeIndice, escuro, novo = -1 }: { dias: boolean[]; hojeIndice: number; escuro?: boolean; novo?: number }) {
  return (
    <View style={styles.semana}>
      {DIAS.map((d, i) => {
        const feito = dias[i];
        const hoje = i === hojeIndice && !feito;
        const corLetra = hoje ? (escuro ? cores.ouroClaro : cores.primaria) : escuro ? cores.licaoTextoSuave : cores.textoSuave;
        return (
          <View key={i} style={styles.dia} accessible accessibilityLabel={`${NOMES_DIAS[i]}: ${feito ? 'feito' : hoje ? 'hoje' : 'ainda não'}`}>
            <Text style={[styles.letra, { color: corLetra }]}>{d}</Text>
            <View style={styles.casaEstrela}>
              {hoje ? <AnelHoje escuro={escuro} /> : null}
              <EstrelaDia feita={feito} pop={i === novo} escuro={escuro} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

function EstrelaDia({ feita, pop, escuro }: { feita: boolean; pop: boolean; escuro?: boolean }) {
  const reduzido = useMovimentoReduzido();
  const s = useSharedValue(pop && !reduzido ? 0 : 1);
  useEffect(() => {
    if (!pop || reduzido) return;
    s.value = withDelay(500, withSequence(withTiming(1.25, { duration: 260, easing: Easing.out(Easing.back(2)) }), withTiming(1, { duration: 200 })));
  }, [pop, reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={estilo}>
      <Image
        source={feita ? ESTRELA_FEITA : ESTRELA_VAZIA}
        style={{ width: 30, height: 30, opacity: feita ? 1 : escuro ? 0.75 : 1 }}
        contentFit="contain"
        transition={0}
        accessible={false}
      />
    </Animated.View>
  );
}

/** Anel dourado do dia de hoje (mesma linguagem da dica: "é aqui"). */
function AnelHoje({ escuro }: { escuro?: boolean }) {
  const reduzido = useMovimentoReduzido();
  const s = useSharedValue(1);
  useEffect(() => {
    if (reduzido) return;
    const meio = FISICA.dicaCicloMs / 2;
    s.value = withRepeat(withSequence(withTiming(1.12, { duration: meio }), withTiming(1, { duration: meio })), -1);
    return () => cancelAnimation(s);
  }, [reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return <Animated.View style={[styles.anel, { borderColor: escuro ? cores.ouroClaro : cores.ouro }, estilo]} />;
}

/**
 * Cartão completo dos dias seguidos: estrela grande com o número, título, frase e a semana.
 * `extra` aparece à direita do título (ex.: "+1 hoje" no fim da lição).
 */
export function CartaoOfensiva({
  n,
  dias,
  hojeIndice,
  frase,
  escuro,
  novo,
  extra,
}: {
  n: number;
  dias: boolean[];
  hojeIndice: number;
  frase?: string;
  escuro?: boolean;
  novo?: number;
  extra?: ReactNode;
}) {
  return (
    <View style={[styles.cartao, escuro ? styles.cartaoEscuro : styles.cartaoClaro]}>
      <View style={styles.topo}>
        <EstrelaOfensiva n={n} tam={60} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.titulo, { color: escuro ? '#FFFFFF' : cores.texto, fontFamily: escuro ? fontes.pixel : fontes.titulo }]}>{textoOfensiva(n)}</Text>
          {frase ? <Text style={[styles.frase, { color: escuro ? cores.licaoTextoSuave : cores.textoSuave }]}>{frase}</Text> : null}
        </View>
        {extra}
      </View>
      <SemanaEstrelas dias={dias} hojeIndice={hojeIndice} escuro={escuro} novo={novo} />
    </View>
  );
}

const styles = StyleSheet.create({
  numero: { fontFamily: fontes.pixel, color: '#3A2300', textAlign: 'center' },
  semana: { flexDirection: 'row', justifyContent: 'space-between' },
  dia: { alignItems: 'center', gap: 4, minWidth: 36 },
  letra: { fontFamily: fontes.textoForte, fontSize: 12 },
  casaEstrela: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  anel: { position: 'absolute', width: 40, height: 40, borderRadius: 20, borderWidth: 3, backgroundColor: arte.brilhoOuro },
  cartao: { borderRadius: 18, padding: 14, gap: 12 },
  cartaoEscuro: { backgroundColor: cores.licaoSuperficie, borderWidth: 2, borderColor: cores.licaoBorda },
  cartaoClaro: { backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titulo: { fontSize: 20 },
  frase: { fontFamily: fontes.texto, fontSize: 13 },
});
