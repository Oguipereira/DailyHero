import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DURACAO_LOGO, LogoAnimado } from '@/components/LogoAnimado';
import { Botao, Texto } from '@/components/ui';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { useApp } from '@/state/AppState';
import { cores, fontes } from '@/theme/tokens';

/** Mensagem de boas-vindas logo depois do cadastro: o logo se monta com animação e o texto entra logo depois. */
export default function BoasVindas() {
  const { nomeCrianca } = useApp();
  const reduzido = useMovimentoReduzido();
  // O texto entra quando o logo termina de se montar.
  const entra = useRef(new Animated.Value(reduzido ? 1 : 0)).current;

  useEffect(() => {
    if (reduzido) return;
    const anim = Animated.timing(entra, { toValue: 1, duration: 700, delay: DURACAO_LOGO - 500, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [reduzido]);

  const sobe = entra.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return (
    <SafeAreaView style={styles.raiz}>
      <View style={styles.centro}>
        <LogoAnimado tamanho={210} />
        <Animated.View style={{ opacity: entra, transform: [{ translateY: sobe }], alignItems: 'center', gap: 12 }}>
          <Text style={styles.sobre}>CADASTRO CONCLUÍDO</Text>
          <Text accessibilityRole="header" style={styles.titulo}>
            Bem-vindos ao{'\n'}Daily Hero
          </Text>
          <Texto suave centro tamanho={17}>
            {`Todo herói começa com pequenos passos. A partir de hoje, ${nomeCrianca} dá os dele aqui, um dia de cada vez.`}
          </Texto>
        </Animated.View>
      </View>
      <Animated.View style={[styles.rodape, { opacity: entra }]}>
        <Texto suave centro tamanho={14}>
          Agora, vamos montar a rotina de casa de vocês.
        </Texto>
        <Botao titulo="Vamos começar" onPress={() => router.replace('/habitos')} />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#FFFFFF', padding: 28 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  sobre: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.primaria, letterSpacing: 0.6 },
  titulo: { fontFamily: fontes.titulo, fontSize: 32, color: cores.texto, textAlign: 'center', lineHeight: 38 },
  rodape: { gap: 12 },
});
