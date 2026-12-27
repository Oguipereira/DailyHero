import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { duo } from '@/theme/tokens';

const CORES = [duo.verde, duo.azul, duo.amarelo, duo.laranja, duo.roxo, duo.rosa, duo.vermelho];

/** Confete caindo uma vez (comemoração calma: cai devagar e some). Com "reduzir movimento", não aparece. */
export function Confete({ largura, altura = 320, quantidade = 26 }: { largura: number; altura?: number; quantidade?: number }) {
  const reduzido = useMovimentoReduzido();
  if (reduzido) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {Array.from({ length: quantidade }, (_, i) => (
        <Pedaco key={i} i={i} largura={largura} altura={altura} />
      ))}
    </View>
  );
}

function Pedaco({ i, largura, altura }: { i: number; largura: number; altura: number }) {
  const t = useSharedValue(0);
  // posições "aleatórias" mas sempre iguais (nada de surpresa a cada vez)
  const x0 = ((i * 137) % 100) / 100;
  const atraso = (i * 53) % 700;
  const giro = ((i * 71) % 2 ? 1 : -1) * (200 + ((i * 29) % 300));
  const deriva = (((i * 97) % 60) - 30) / 100;
  useEffect(() => {
    t.value = withDelay(atraso, withTiming(1, { duration: 2400 + ((i * 41) % 900), easing: Easing.out(Easing.quad) }));
  }, [t, atraso, i]);
  const estilo = useAnimatedStyle(() => ({
    opacity: t.value < 0.8 ? 1 : (1 - t.value) / 0.2,
    transform: [{ translateX: (x0 + deriva * t.value) * largura }, { translateY: -20 + t.value * altura }, { rotate: `${giro * t.value}deg` }],
  }));
  const larg = 7 + (i % 3) * 2;
  return <Animated.View style={[styles.pedaco, { width: larg, height: i % 2 ? larg : larg * 1.8, borderRadius: i % 4 === 0 ? larg : 2, backgroundColor: CORES[i % CORES.length] }, estilo]} />;
}

const styles = StyleSheet.create({
  pedaco: { position: 'absolute', left: 0, top: 0 },
});
