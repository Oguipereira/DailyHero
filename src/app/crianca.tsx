import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Anim3D } from '@/components/Anim3D';
import { BotaoPlay } from '@/components/BotaoPlay';
import { CartaoOfensiva } from '@/components/Ofensiva';
import { useApp, useTrilhaDeHoje } from '@/state/AppState';
import { cores, espaco, fontes, TOQUE_MINIMO } from '@/theme/tokens';

/**
 * Modo criança: é onde o app abre no dia a dia.
 * A criança só vê o herói, a ofensiva e o PLAY. O cadeado leva ao PIN dos adultos.
 */
export default function ModoCrianca() {
  const app = useApp();
  const trilha = useTrilhaDeHoje();
  const hoje = new Date().getDay();

  return (
    <SafeAreaView style={styles.raiz}>
      <View style={styles.topo}>
        <Pressable
          onPress={() => router.push('/pin')}
          accessibilityRole="button"
          accessibilityLabel="Área dos adultos"
          style={styles.cadeado}>
          <Ionicons name="lock-closed" size={20} color="#8E89C9" />
        </Pressable>
      </View>

      <Text style={styles.ola}>{`Oi, ${app.nomeCrianca}!`}</Text>

      <View style={styles.palco}>
        <Anim3D qual="oi" largura={215} rotulo="O herói acenando para você" />
      </View>

      <CartaoOfensiva
        n={app.ofensiva}
        dias={app.semana}
        hojeIndice={hoje}
        escuro
        frase={app.licaoConcluidaHoje ? 'Hoje já foi! Até amanhã.' : 'Faça a lição de hoje para ganhar mais uma estrela.'}
      />

      <View style={{ flex: 1 }} />

      {app.licaoConcluidaHoje ? (
        <View style={styles.feito}>
          <Text style={styles.feitoTitulo}>Lição de hoje feita!</Text>
          <Text style={styles.hoje}>Volte amanhã, herói.</Text>
        </View>
      ) : (
        <>
          <BotaoPlay
            onPress={() => {
              app.reiniciarLicao();
              router.push('/licao');
            }}
          />
          <Text style={styles.hoje}>{`Hoje: ${app.habitos.length} tarefas da casa e ${trilha.length} jogos`}</Text>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.licaoFundo, padding: espaco.xl, gap: espaco.l },
  topo: { alignItems: 'flex-end' },
  cadeado: {
    width: TOQUE_MINIMO,
    height: TOQUE_MINIMO,
    borderRadius: TOQUE_MINIMO / 2,
    backgroundColor: cores.licaoSuperficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ola: { fontFamily: fontes.pixel, fontSize: 34, color: '#FFFFFF', textAlign: 'center' },
  palco: { alignItems: 'center', marginTop: -espaco.s },
  hoje: { fontFamily: fontes.texto, fontSize: 15, color: cores.licaoTextoSuave, textAlign: 'center' },
  feito: { alignItems: 'center', gap: 6, paddingBottom: espaco.xl },
  feitoTitulo: { fontFamily: fontes.pixel, fontSize: 28, color: cores.ouroClaro },
});
