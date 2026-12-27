import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Anim3D } from '@/components/Anim3D';
import { BotaoPixel } from '@/components/licao';
import { CartaoOfensiva } from '@/components/Ofensiva';
import { Pixel, rosto } from '@/components/Pixel';
import { useApp, useTrilhaDeHoje, type Sentimento } from '@/state/AppState';
import { cores, espaco, fontes } from '@/theme/tokens';

const CARINHAS: { valor: Sentimento; rotulo: string; rosto: 'feliz' | 'calmo' | 'triste'; pele: string }[] = [
  { valor: 'bem', rotulo: 'Bem', rosto: 'feliz', pele: '#FFD83D' },
  { valor: 'mais', rotulo: 'Mais ou menos', rosto: 'calmo', pele: '#8FD3EE' },
  { valor: 'chateado', rotulo: 'Chateado', rosto: 'triste', pele: '#C4B0FC' },
];

/** Fim da lição: comemora, soma a ofensiva e pergunta como a criança se sentiu. Sem "jogar de novo". */
export default function Fim() {
  const app = useApp();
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
      <ScrollView contentContainerStyle={styles.corpo}>
        <View style={{ alignSelf: 'center' }}>
          <Anim3D qual="festa" largura={170} rotulo="O herói pulando de alegria" />
        </View>

        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text accessibilityRole="header" style={styles.titulo}>
            Lição completa!
          </Text>
          <Text style={styles.sub}>{`Você fez as ${app.habitos.length} tarefas e os ${trilha.length} jogos.`}</Text>
        </View>

        <CartaoOfensiva
          n={ofensivaNova}
          dias={app.semana.map((f, i) => f || i === hoje)}
          hojeIndice={-1}
          novo={app.licaoConcluidaHoje ? -1 : hoje}
          escuro
          frase="Mais uma estrela na sua semana!"
          extra={
            <View style={styles.mais1}>
              <Text style={styles.mais1Txt}>+1 hoje</Text>
            </View>
          }
        />

        <View style={{ gap: 10 }}>
          <Text style={styles.pergunta}>Como você se sentiu hoje?</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {CARINHAS.map((c) => {
              const on = sentimento === c.valor;
              return (
                <Pressable
                  key={c.valor}
                  onPress={() => setSentimento(c.valor)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={c.rotulo}
                  style={[styles.carinha, on && styles.carinhaOn]}>
                  <Pixel largura={16} altura={16} escala={3} rets={rosto(c.rosto, c.pele)} />
                  <Text style={[styles.carinhaTxt, on && { color: cores.texto }]}>{c.rotulo}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.aviso}>
          <Text style={styles.avisoTxt}>O relatório de hoje já foi para sua família e terapeuta.</Text>
        </View>

        <View style={{ gap: 10, marginTop: espaco.s }}>
          <Text style={styles.ate}>Até amanhã, herói!</Text>
          <BotaoPixel titulo="Voltar ao início" grande onPress={voltar} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.licaoFundo },
  corpo: { padding: espaco.xl, gap: espaco.l },
  titulo: { fontFamily: fontes.pixel, fontSize: 36, color: cores.ouroClaro },
  sub: { fontFamily: fontes.textoForte, fontSize: 16, color: cores.licaoTextoSuave, textAlign: 'center' },
  mais1: { backgroundColor: cores.ouro, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  mais1Txt: { fontFamily: fontes.textoForte, fontSize: 13, color: '#2E1C00' },
  pergunta: { fontFamily: fontes.pixel, fontSize: 20, color: '#FFFFFF', textAlign: 'center' },
  carinha: {
    flex: 1,
    minHeight: 92,
    borderRadius: 12,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: cores.licaoBorda,
    backgroundColor: cores.licaoSuperficie,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },
  carinhaOn: { backgroundColor: '#FFFFFF', borderColor: cores.ouroClaro },
  carinhaTxt: { fontFamily: fontes.pixel, fontSize: 13, color: '#FFFFFF', textAlign: 'center' },
  aviso: { backgroundColor: '#F1EAFE', borderRadius: 14, padding: 12 },
  avisoTxt: { fontFamily: fontes.textoForte, fontSize: 14, color: '#4A22A0' },
  ate: { fontFamily: fontes.pixel, fontSize: 20, color: '#FFFFFF', textAlign: 'center' },
});
