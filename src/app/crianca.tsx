import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, LinearGradient, Rect, Stop } from 'react-native-svg';

import { BotaoPlay } from '@/components/BotaoPlay';
import { CartaoOfensiva } from '@/components/Ofensiva';
import { HeroiVetor, type Acao } from '@/heroi/HeroiVetor';
import { useIdioma } from '@/i18n/useIdioma';
import { useApp, useTrilhaDeHoje } from '@/state/AppState';
import { duo, espaco, fontes, TOQUE_MINIMO } from '@/theme/tokens';

/**
 * Modo criança: é onde o app abre no dia a dia.
 * O herói da criança (do jeito que ela montou) acena; os dias seguidos e o PLAY.
 * O cadeado leva ao PIN dos adultos; a camiseta leva a "Meu herói".
 */
export default function ModoCrianca() {
  const app = useApp();
  const trilha = useTrilhaDeHoje();
  const { t } = useIdioma();
  const hoje = new Date().getDay();
  const [acao, setAcao] = useState<Acao>('acenar');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const acenar = (ms = 1800) => {
    setAcao('acenar');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAcao('parado'), ms);
  };
  useEffect(() => {
    acenar(2200);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={styles.raiz}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 10 10" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="ceuInicio" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={duo.azulClaro} />
            <Stop offset="0.55" stopColor={duo.branco} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="10" height="10" fill="url(#ceuInicio)" />
      </Svg>
      <SafeAreaView style={styles.conteudo}>
        <View style={styles.topo}>
          <Pressable onPress={() => router.push('/meu-heroi')} accessibilityRole="button" accessibilityLabel={t('meuHeroiBotao')} style={styles.botaoTopo}>
            <Ionicons name="shirt" size={22} color={duo.azul} />
          </Pressable>
          <Pressable onPress={() => router.push('/pin')} accessibilityRole="button" accessibilityLabel={t('areaAdultos')} style={styles.botaoTopo}>
            <Ionicons name="lock-closed" size={20} color={duo.cinzaEscuro} />
          </Pressable>
        </View>

        <Text style={styles.ola}>{t('ola', { nome: app.nomeCrianca })}</Text>

        <Pressable onPress={() => acenar()} accessibilityRole="button" accessibilityLabel={t('heroiAcenar')} style={styles.palco}>
          <Svg width={220} height={44} viewBox="0 0 220 44" style={styles.morro}>
            <Ellipse cx={110} cy={26} rx={108} ry={18} fill={duo.verde} />
            <Ellipse cx={110} cy={22} rx={100} ry={14} fill={duo.verde} opacity={0.6} />
          </Svg>
          <HeroiVetor aparencia={app.aparencia} tamanho={140} acao={acao} />
        </Pressable>

        <CartaoOfensiva
          n={app.ofensiva}
          dias={app.semana}
          hojeIndice={hoje}
          frase={app.licaoConcluidaHoje ? t('hojeJaFoi') : t('facaLicao')}
        />

        <View style={{ flex: 1 }} />

        {app.licaoConcluidaHoje ? (
          <View style={styles.feito}>
            <Text style={styles.feitoTitulo}>{t('licaoFeita')}</Text>
            <Text style={styles.hoje}>{t('volteAmanha')}</Text>
          </View>
        ) : (
          <>
            <BotaoPlay
              rotulo={t('play')}
              acessivel={t('playRotulo')}
              onPress={() => {
                app.reiniciarLicao();
                router.push('/licao');
              }}
            />
            <Text style={styles.hoje}>{t('resumoHoje', { casa: app.habitos.length, jogos: trilha.length })}</Text>
          </>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: duo.branco },
  conteudo: { flex: 1, padding: espaco.xl, gap: espaco.m },
  topo: { flexDirection: 'row', justifyContent: 'space-between' },
  botaoTopo: {
    width: TOQUE_MINIMO + 4,
    height: TOQUE_MINIMO + 4,
    borderRadius: 16,
    backgroundColor: duo.branco,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: duo.cinza,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ola: { fontFamily: fontes.titulo, fontSize: 34, color: duo.tinta, textAlign: 'center' },
  palco: { alignItems: 'center', justifyContent: 'flex-end', height: 214 },
  morro: { position: 'absolute', bottom: 0 },
  hoje: { fontFamily: fontes.textoForte, fontSize: 15, color: duo.tintaSuave, textAlign: 'center' },
  feito: { alignItems: 'center', gap: 6, paddingBottom: espaco.xl },
  feitoTitulo: { fontFamily: fontes.titulo, fontSize: 28, color: duo.verde },
});
