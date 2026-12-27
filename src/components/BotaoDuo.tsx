import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { cores, duo, fontes } from '@/theme/tokens';

const VARIANTES = {
  // texto escuro em cima das cores vivas: passa de 4,5:1 (branco ficaria abaixo de 2,5:1)
  verde: { fundo: duo.verde, sombra: duo.verdeEscuro, texto: duo.verdeTinta, borda: duo.verde },
  azul: { fundo: duo.azul, sombra: duo.azulEscuro, texto: duo.azulTinta, borda: duo.azul },
  laranja: { fundo: duo.laranja, sombra: duo.laranjaEscuro, texto: duo.laranjaTinta, borda: duo.laranja },
  amarelo: { fundo: duo.amarelo, sombra: duo.amareloEscuro, texto: duo.tinta, borda: duo.amarelo },
  branco: { fundo: duo.branco, sombra: duo.cinza, texto: cores.primaria, borda: duo.cinza },
} as const;

/**
 * Botão "gordinho" do visual novo (como no Duolingo): cor chapada, uma faixa mais escura embaixo
 * que some quando aperta (o botão "afunda"). Texto em caixa alta, área de toque grande.
 */
export function BotaoDuo({
  titulo,
  onPress,
  cor = 'verde',
  desativado,
  estilo,
  rotulo,
}: {
  titulo: string;
  onPress: () => void;
  cor?: keyof typeof VARIANTES;
  desativado?: boolean;
  estilo?: StyleProp<ViewStyle>;
  rotulo?: string;
}) {
  const [apertado, setApertado] = useState(false);
  const v = desativado ? { fundo: duo.cinza, sombra: duo.cinzaEscuro, texto: duo.cinzaEscuro, borda: duo.cinza } : VARIANTES[cor];
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      onPressIn={() => setApertado(true)}
      onPressOut={() => setApertado(false)}
      accessibilityRole="button"
      accessibilityLabel={rotulo ?? titulo}
      accessibilityState={{ disabled: !!desativado }}
      style={[styles.caixa, estilo]}>
      <View style={[styles.sombra, { backgroundColor: v.sombra }]} />
      <View style={[styles.frente, { backgroundColor: v.fundo, borderColor: v.borda, transform: [{ translateY: apertado ? 4 : 0 }] }]}>
        <Text style={[styles.texto, { color: v.texto }]}>{titulo.toUpperCase()}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  caixa: { minHeight: 56, paddingBottom: 4 },
  sombra: { position: 'absolute', left: 0, right: 0, top: 4, bottom: 0, borderRadius: 16 },
  frente: { minHeight: 52, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  texto: { fontFamily: fontes.textoForte, fontSize: 16, letterSpacing: 0.8 },
});
