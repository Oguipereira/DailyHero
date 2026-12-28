import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { duo, fontes } from '@/theme/tokens';

type Props = { onPress: () => void; rotulo?: string; acessivel?: string };

/** O botão PLAY (estilo Duolingo): verde, grande, com a faixa escura embaixo que some quando aperta. */
export function BotaoPlay({ onPress, rotulo = 'PLAY', acessivel = 'Play: começar a lição de hoje' }: Props) {
  const [apertado, setApertado] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setApertado(true)}
      onPressOut={() => setApertado(false)}
      accessibilityRole="button"
      accessibilityLabel={acessivel}
      style={styles.caixa}>
      <View style={styles.sombra} />
      <View style={[styles.frente, { transform: [{ translateY: apertado ? 6 : 0 }] }]}>
        <Text style={styles.texto}>{rotulo}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  caixa: { alignSelf: 'stretch', minHeight: 84, paddingBottom: 6 },
  sombra: { position: 'absolute', left: 0, right: 0, top: 6, bottom: 0, borderRadius: 22, backgroundColor: duo.verdeEscuro },
  frente: { minHeight: 78, borderRadius: 22, backgroundColor: duo.verde, alignItems: 'center', justifyContent: 'center' },
  texto: { fontFamily: fontes.titulo, fontSize: 40, letterSpacing: 4, color: duo.verdeTinta },
});
