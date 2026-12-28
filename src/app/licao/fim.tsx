import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { BotaoDuo } from '@/components/BotaoDuo';
import { Confete } from '@/components/Confete';
import { CartaoOfensiva } from '@/components/Ofensiva';
import { HeroiVetor } from '@/heroi/HeroiVetor';
import type { Chave } from '@/i18n/textos';
import { useIdioma } from '@/i18n/useIdioma';
import { useApp, useTrilhaDeHoje, type Sentimento } from '@/state/AppState';
import { duo, espaco, fontes } from '@/theme/tokens';

type Cara = 'feliz' | 'calmo' | 'triste';
const CARINHAS: { valor: Sentimento; rotulo: Chave; cara: Cara; cor: string; sombra: string }[] = [
  { valor: 'bem', rotulo: 'sentiuBem', cara: 'feliz', cor: duo.amarelo, sombra: duo.amareloEscuro },
  { valor: 'mais', rotulo: 'sentiuMais', cara: 'calmo', cor: duo.azul, sombra: duo.azulEscuro },
  { valor: 'chateado', rotulo: 'sentiuChateado', cara: 'triste', cor: duo.roxo, sombra: duo.roxoEscuro },
];

/** Carinha redonda em vetor para "Como você se sentiu hoje?". */
function Carinha({ cara, cor, sombra, tam }: { cara: Cara; cor: string; sombra: string; tam: number }) {
  return (
    <Svg width={tam} height={tam} viewBox="0 0 40 40">
      <Circle cx={20} cy={21} r={18} fill={sombra} />
      <Circle cx={20} cy={19} r={18} fill={cor} />
      <Ellipse cx={14} cy={16} rx={2.6} ry={3.4} fill={duo.tinta} />
      <Ellipse cx={26} cy={16} rx={2.6} ry={3.4} fill={duo.tinta} />
      {cara === 'feliz' ? <Path d="M12 23 q8 8 16 0" stroke={duo.tinta} strokeWidth={2.6} strokeLinecap="round" fill="none" /> : null}
      {cara === 'calmo' ? <Path d="M13.5 25 h13" stroke={duo.tinta} strokeWidth={2.6} strokeLinecap="round" /> : null}
      {cara === 'triste' ? <Path d="M13 28 q7 -6 14 0" stroke={duo.tinta} strokeWidth={2.6} strokeLinecap="round" fill="none" /> : null}
    </Svg>
  );
}

/** Fim da lição: o herói comemora, a estrela do dia entra na semana e a criança diz como se sentiu. Sem "jogar de novo". */
export default function Fim() {
  const app = useApp();
  const { t: tr } = useIdioma();
  const { width } = useWindowDimensions();
  const [festa, setFesta] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setFesta(false), 3200);
    return () => clearTimeout(t);
  }, []);
  const trilha = useTrilhaDeHoje();
  const [sentimento, setSentimento] = useState<Sentimento | null>(null);
  const hoje = new Date().getDay();
  const ofensivaNova = app.licaoConcluidaHoje ? app.ofensiva : app.ofensiva + 1;

  function voltar() {
    app.concluirLicao(sentimento);
    router.dismissTo('/crianca');
  }

  return (
    <SafeAreaView style={styles.raiz}>
      <Confete largura={width} altura={420} />
      <ScrollView contentContainerStyle={styles.corpo}>
        <View style={{ alignSelf: 'center', height: 190, justifyContent: 'flex-end' }} accessible accessibilityLabel={tr('heroiPulando')}>
          <HeroiVetor aparencia={app.aparencia} tamanho={124} acao={festa ? 'comemorar' : 'acenar'} />
        </View>

        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text accessibilityRole="header" style={styles.titulo}>
            {tr('licaoCompleta')}
          </Text>
          <Text style={styles.sub}>{tr('vocefez', { casa: app.habitos.length, jogos: trilha.length })}</Text>
        </View>

        <CartaoOfensiva
          n={ofensivaNova}
          dias={app.semana.map((f, i) => f || i === hoje)}
          hojeIndice={-1}
          novo={app.licaoConcluidaHoje ? -1 : hoje}
          frase={tr('maisEstrela')}
          extra={
            <View style={styles.mais1}>
              <Text style={styles.mais1Txt}>{tr('mais1')}</Text>
            </View>
          }
        />

        <View style={{ gap: 10 }}>
          <Text style={styles.pergunta}>{tr('comoSentiu')}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {CARINHAS.map((c) => {
              const on = sentimento === c.valor;
              return (
                <Pressable
                  key={c.valor}
                  onPress={() => setSentimento(c.valor)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={tr(c.rotulo)}
                  style={[styles.carinha, on && styles.carinhaOn]}>
                  <Carinha cara={c.cara} cor={c.cor} sombra={c.sombra} tam={46} />
                  <Text style={[styles.carinhaTxt, on && { color: duo.azul }]}>{tr(c.rotulo)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.aviso}>
          <Text style={styles.avisoTxt}>{tr('relatorioEnviado')}</Text>
        </View>

        <View style={{ gap: 10, marginTop: espaco.s }}>
          <Text style={styles.ate}>{tr('ateAmanha')}</Text>
          <BotaoDuo titulo={tr('voltarInicio')} onPress={voltar} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: duo.branco },
  corpo: { padding: espaco.xl, gap: espaco.l },
  titulo: { fontFamily: fontes.titulo, fontSize: 36, color: duo.laranja },
  sub: { fontFamily: fontes.textoForte, fontSize: 16, color: duo.tintaSuave, textAlign: 'center' },
  mais1: { backgroundColor: duo.laranja, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  mais1Txt: { fontFamily: fontes.textoForte, fontSize: 13, color: duo.branco },
  pergunta: { fontFamily: fontes.titulo, fontSize: 21, color: duo.tinta, textAlign: 'center' },
  carinha: {
    flex: 1,
    minHeight: 100,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: duo.cinza,
    backgroundColor: duo.branco,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 6,
  },
  carinhaOn: { borderColor: duo.azul, backgroundColor: duo.azulClaro },
  carinhaTxt: { fontFamily: fontes.textoForte, fontSize: 13, color: duo.tintaSuave, textAlign: 'center' },
  aviso: { backgroundColor: duo.azulClaro, borderRadius: 14, padding: 12 },
  avisoTxt: { fontFamily: fontes.textoForte, fontSize: 14, color: duo.azulEscuro, textAlign: 'center' },
  ate: { fontFamily: fontes.titulo, fontSize: 22, color: duo.tinta, textAlign: 'center' },
});
