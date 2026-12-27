import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { caminhoEstrela } from '@/heroi/HeroiVetor';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { traduzir, DIAS as DIAS_IDIOMA } from '@/i18n/textos';
import type { Idioma } from '@/i18n/idiomas';
import { useIdioma } from '@/i18n/useIdioma';
import { FISICA } from '@/jogos/regras';
import { cores, duo, fontes } from '@/theme/tokens';

/** "1 dia seguido", "3 dias seguidos"; com zero, um convite. */
export function textoOfensiva(n: number, idioma: Idioma = 'pt') {
  if (n <= 0) return traduzir(idioma, 'comeceSequencia');
  return n === 1 ? traduzir(idioma, 'umDia') : traduzir(idioma, 'variosDias', { n });
}

/** A estrela dos dias seguidos (como o foguinho do Duolingo): laranja e dourada, com brilho. */
export function Estrela({ tam, apagada = false }: { tam: number; apagada?: boolean }) {
  return (
    <Svg width={tam} height={tam} viewBox="-12 -12 24 24">
      <Path d={caminhoEstrela(0, 1, 11.5)} fill={apagada ? duo.cinzaEscuro : duo.laranja} strokeLinejoin="round" stroke={apagada ? duo.cinzaEscuro : duo.laranja} strokeWidth={1.5} />
      <Path d={caminhoEstrela(0, 0, 10)} fill={apagada ? duo.cinza : duo.amarelo} strokeLinejoin="round" stroke={apagada ? duo.cinza : duo.amarelo} strokeWidth={1.2} />
      {!apagada ? <Path d="M-3.5 -4.5 l2 -3.2 l0.8 3.3 z" fill={duo.branco} opacity={0.85} /> : null}
    </Svg>
  );
}

/** Estrela grande com o número de dias seguidos embaixo, "pulando" de leve quando aparece. */
export function EstrelaOfensiva({ n, tam = 64, escuro }: { n: number; tam?: number; escuro?: boolean }) {
  const reduzido = useMovimentoReduzido();
  const { idioma } = useIdioma();
  const s = useSharedValue(reduzido ? 1 : 0.6);
  useEffect(() => {
    if (reduzido) return;
    s.value = withSequence(withTiming(1.12, { duration: 260, easing: Easing.out(Easing.back(2)) }), withTiming(1, { duration: 180 }));
  }, [reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={[{ alignItems: 'center' }, estilo]} accessible accessibilityLabel={textoOfensiva(n, idioma)}>
      <Estrela tam={tam} apagada={n <= 0} />
      <Text style={[styles.numero, { fontSize: tam * 0.42, color: n > 0 ? duo.laranja : escuro ? cores.licaoTextoSuave : duo.cinzaEscuro }]}>{n}</Text>
    </Animated.View>
  );
}

/**
 * A semana: bolinha laranja com ✓ = dia feito; cinza = ainda não; hoje (se faltando) tem o anel "respirando".
 * `novo`: o dia que acabou de ser feito ganha um "pop" (no fim da lição). Respeita "reduzir movimento".
 */
export function SemanaEstrelas({ dias, hojeIndice, escuro, novo = -1 }: { dias: boolean[]; hojeIndice: number; escuro?: boolean; novo?: number }) {
  const { idioma, t } = useIdioma();
  const { nomes, letras } = DIAS_IDIOMA[idioma];
  return (
    <View style={styles.semana}>
      {letras.map((d, i) => {
        const feito = dias[i];
        const hoje = i === hojeIndice && !feito;
        const corLetra = hoje || feito ? duo.laranja : escuro ? cores.licaoTextoSuave : duo.cinzaEscuro;
        return (
          <View key={i} style={styles.dia} accessible accessibilityLabel={t(feito ? 'diaFeito' : hoje ? 'diaHoje' : 'diaAinda', { dia: nomes[i] })}>
            <Text style={[styles.letra, { color: corLetra }]}>{d}</Text>
            <View style={styles.casa}>
              {hoje ? <AnelHoje /> : null}
              <Bolinha feito={feito} pop={i === novo} escuro={escuro} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

function Bolinha({ feito, pop, escuro }: { feito: boolean; pop: boolean; escuro?: boolean }) {
  const reduzido = useMovimentoReduzido();
  const s = useSharedValue(pop && !reduzido ? 0 : 1);
  useEffect(() => {
    if (!pop || reduzido) return;
    s.value = withDelay(600, withSequence(withTiming(1.3, { duration: 260, easing: Easing.out(Easing.back(2)) }), withTiming(1, { duration: 200 })));
  }, [pop, reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View
      style={[styles.bolinha, { backgroundColor: feito ? duo.laranja : escuro ? cores.licaoBorda : duo.cinza, borderBottomColor: feito ? duo.laranjaEscuro : 'transparent' }, estilo]}>
      {feito ? (
        <Svg width={16} height={16} viewBox="0 0 16 16">
          <Path d="M3 8.5 l3 3 l7 -7" stroke={duo.branco} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      ) : null}
    </Animated.View>
  );
}

function AnelHoje() {
  const reduzido = useMovimentoReduzido();
  const s = useSharedValue(1);
  useEffect(() => {
    if (reduzido) return;
    const meio = FISICA.dicaCicloMs / 2;
    s.value = withRepeat(withSequence(withTiming(1.14, { duration: meio }), withTiming(1, { duration: meio })), -1);
    return () => cancelAnimation(s);
  }, [reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return <Animated.View style={[styles.anel, estilo]} />;
}

/**
 * Cartão completo dos dias seguidos (estilo Duolingo): estrela com o número, título, frase e a semana.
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
  const { idioma } = useIdioma();
  return (
    <View style={[styles.cartao, escuro ? styles.cartaoEscuro : styles.cartaoClaro]}>
      <View style={styles.topo}>
        <EstrelaOfensiva n={n} tam={52} escuro={escuro} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.titulo, { color: n > 0 ? duo.laranja : escuro ? duo.branco : duo.tinta }]}>{textoOfensiva(n, idioma)}</Text>
          {frase ? <Text style={[styles.frase, { color: escuro ? cores.licaoTextoSuave : duo.tintaSuave }]}>{frase}</Text> : null}
        </View>
        {extra}
      </View>
      <SemanaEstrelas dias={dias} hojeIndice={hojeIndice} escuro={escuro} novo={novo} />
    </View>
  );
}

const styles = StyleSheet.create({
  numero: { fontFamily: fontes.titulo, marginTop: -4 },
  semana: { flexDirection: 'row', justifyContent: 'space-between' },
  dia: { alignItems: 'center', gap: 4, minWidth: 36 },
  letra: { fontFamily: fontes.textoForte, fontSize: 12 },
  casa: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  bolinha: { width: 30, height: 30, borderRadius: 15, borderBottomWidth: 3, alignItems: 'center', justifyContent: 'center' },
  anel: { position: 'absolute', width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: duo.laranja },
  cartao: { borderRadius: 20, padding: 16, gap: 12 },
  cartaoEscuro: { backgroundColor: cores.licaoSuperficie, borderWidth: 2, borderColor: cores.licaoBorda },
  cartaoClaro: { backgroundColor: duo.branco, borderWidth: 2, borderBottomWidth: 4, borderColor: duo.cinza },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titulo: { fontFamily: fontes.titulo, fontSize: 21 },
  frase: { fontFamily: fontes.texto, fontSize: 14 },
});
