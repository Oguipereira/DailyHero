import Ionicons from '@expo/vector-icons/Ionicons';
import * as Speech from 'expo-speech';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CenaTarefa } from '@/casa/CenaTarefa';
import { BotaoDuo } from '@/components/BotaoDuo';
import { TelaLicao } from '@/components/licao';
import { HABITOS } from '@/data/catalogo';
import { HeroiVetor } from '@/heroi/HeroiVetor';
import { maiuscula } from '@/i18n/catalogo';
import { traduzir } from '@/i18n/textos';
import { useIdioma } from '@/i18n/useIdioma';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { useApp } from '@/state/AppState';
import { duo, fontes } from '@/theme/tokens';

/** Tempo de cada passo da animação (o gesto acontece e fica um pouco parado, para dar tempo de associar). */
const QUADRO_MS = 2600;

/**
 * Tarefa de casa como estímulo (modelação por vídeo), no visual novo (claro, estilo Duolingo):
 * 1. a criança assiste os 3 passos da ação, com o herói e os objetos fazendo cada gesto;
 * 2. depois põe os passos na ordem certa, tocando nos cartões (cada cartão tem o desenho do passo,
 *    então dá para fazer mesmo sem saber ler).
 * Errou: aparece uma dica calma e o cartão certo brilha de leve. Acertou tudo: painel verde e o herói comemora.
 * Com "reduzir movimento", a animação vira uma tirinha parada de 3 quadros e nada pisca nem pula.
 */
export default function Tarefa() {
  const app = useApp();
  // O hábito é fixado ao abrir a tela: ao concluir, tarefaAtual avança e a tela não pode trocar de hábito
  // (na última tarefa não existe "próxima", e isso derrubava o app).
  const [habitoId] = useState(() => app.habitos[app.tarefaAtual]);
  const [numero] = useState(() => app.tarefaAtual + 1);
  const achado = habitoId ? HABITOS.find((h) => h.id === habitoId) : undefined;
  const habito = achado ?? HABITOS[0]; // reserva só para não quebrar; a tela fecha logo abaixo
  useEffect(() => {
    if (!achado) router.back();
  }, [achado]);

  const { t, tarefa, comodo, voz } = useIdioma();
  const tf = tarefa(habito); // nome e passos no idioma escolhido
  const narrar = app.ajustes.narracao;
  const falar = (texto: string) => {
    Speech.stop();
    Speech.speak(texto, { language: voz, rate: 0.9 });
  };
  const textoCompleto = `${tf.nome}. ${tf.passos.join(t('depois'))}.`;
  // Narração: lê o nome da tarefa e os passos em voz alta (dá para desligar no Perfil).
  useEffect(() => {
    if (!narrar) return;
    falar(textoCompleto);
    return () => {
      Speech.stop();
    };
  }, [habito.id, narrar, voz]); // eslint-disable-line react-hooks/exhaustive-deps

  const reduzido = useMovimentoReduzido();
  const inicio = useRef(Date.now()).current;
  const { width } = useWindowDimensions();
  const util = Math.min(width - 40, 520); // largura útil (margens da tela 20 + 20)
  const palco = util - 28; // dentro do cartão da animação (borda e respiro)
  const colunaL = (util - 20) / 3; // cada coluna dos cartões (2 espaços de 10)
  const mini = colunaL - 14; // desenho dentro do cartão

  const [quadro, setQuadro] = useState(0);
  const [rodada, setRodada] = useState(0);
  const [colocados, setColocados] = useState<number[]>([]);
  const [tentativas, setTentativas] = useState(0);
  const [errou, setErrou] = useState(false);
  const [errosTotal, setErrosTotal] = useState(0);

  // Ordem embaralhada fixa para esta tarefa (nunca já na ordem certa).
  const embaralhado = useMemo(() => [1, 2, 0], []);

  useEffect(() => {
    if (reduzido) return;
    const t = setInterval(() => setQuadro((q) => (q + 1) % 3), QUADRO_MS);
    return () => clearInterval(t);
  }, [reduzido, rodada]);

  const terminou = colocados.length === 3;
  const proximo = colocados.length;

  function tocar(passo: number) {
    setTentativas((t) => t + 1);
    if (passo === proximo) {
      setColocados((c) => [...c, passo]);
      setErrou(false);
      if (narrar) falar(proximo === 2 ? `${tf.passos[passo]}. ${t('muitoBem')}` : tf.passos[passo]);
    } else {
      setErrou(true);
      setErrosTotal((e) => e + 1);
    }
  }

  function verDeNovo() {
    setQuadro(0);
    setRodada((r) => r + 1);
    if (narrar) falar(textoCompleto);
  }

  function concluir() {
    app.concluirTarefa(habito.id, {
      acertouDePrimeira: errosTotal === 0,
      tentativas,
      ajudas: errosTotal > 0 ? 1 : 0,
      segundos: Math.round((Date.now() - inicio) / 1000),
    });
    router.back();
  }

  const rodape = terminou ? (
    <PainelFim aoContinuar={concluir} heroi={<HeroiVetor aparencia={app.aparencia} tamanho={64} acao="comemorar" />} t={t} />
  ) : null;

  return (
    <TelaLicao
      claro
      titulo={tf.nome}
      subtitulo={t('missaoNDe', { comodo: maiuscula(comodo(habito.comodo)), n: numero, total: app.habitos.length })}
      progresso={numero - 1}
      total={app.habitos.length}
      rodape={rodape}>
      <View style={styles.cabeca}>
        <Text accessibilityRole="header" style={styles.pergunta}>
          {t('assista')}
        </Text>
        <Pressable onPress={() => falar(textoCompleto)} accessibilityRole="button" accessibilityLabel={t('ouvirPassos')} style={styles.ouvir} hitSlop={6}>
          <Ionicons name="volume-high" size={22} color={duo.branco} />
        </Pressable>
      </View>

      {reduzido ? (
        <View style={styles.cartaoPalco} accessible accessibilityLabel={t('tirinha', { passos: tf.passos.map((p, i) => `${i + 1}, ${p}`).join('. ') })}>
          <View style={styles.tirinha}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.quadrinho}>
                <View>
                  <CenaTarefa habito={habito.id} passo={i} largura={(palco - 16) / 3} estatico />
                  <Numero n={i + 1} pequeno />
                </View>
                <Text style={styles.legendaPequena}>{tf.passos[i]}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.cartaoPalco} accessible accessibilityLabel={t('animacao', { passos: tf.passos.join(t('depois')) })}>
          <View>
            <CenaTarefa key={rodada} habito={habito.id} passo={quadro} largura={palco} />
            <Numero n={quadro + 1} />
          </View>
          <Text style={styles.legenda}>{tf.passos[quadro]}</Text>
          <View style={styles.pilulas}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.pilula, i === quadro && styles.pilulaAtual]} />
            ))}
          </View>
        </View>
      )}

      <Text accessibilityRole="header" style={[styles.pergunta, { marginTop: 6 }]}>
        {t('agoraVoce')}
      </Text>
      {errou && !terminou ? <Dica aoVerDeNovo={verDeNovo} t={t} /> : null}
      <View style={styles.linha}>
        {[0, 1, 2].map((i) => {
          const p = colocados[i];
          if (p === undefined) {
            return (
              <View key={i} style={[styles.vaga, { width: colunaL }, i === proximo && styles.vagaAgora]} accessible accessibilityLabel={t('lugarVazio', { n: i + 1 })}>
                <View style={[styles.vagaNum, i === proximo && { backgroundColor: duo.azul }]}>
                  <Text style={[styles.vagaNumTxt, i === proximo && { color: duo.branco }]}>{i + 1}</Text>
                </View>
              </View>
            );
          }
          return (
            <Pop key={i}>
              <View style={[styles.cartao, styles.cartaoCerto, { width: colunaL }]} accessible accessibilityLabel={t('lugarCom', { n: i + 1, passo: tf.passos[p] })}>
                <View>
                  <CenaTarefa habito={habito.id} passo={p} largura={mini} estatico />
                  <View style={styles.selo}>
                    <Ionicons name="checkmark" size={14} color={duo.branco} />
                  </View>
                </View>
                <Text style={[styles.cartaoTxt, { color: duo.verdeTexto }]} numberOfLines={2}>
                  {tf.passos[p]}
                </Text>
              </View>
            </Pop>
          );
        })}
      </View>

      {!terminou ? (
        <View style={styles.linha}>
          {embaralhado
            .filter((p) => !colocados.includes(p))
            .map((p) => (
              <Carta key={p} largura={colunaL} dica={errou && p === proximo} onPress={() => tocar(p)} rotulo={tf.passos[p]} dicaRotulo={t('proximoPasso')}>
                <CenaTarefa habito={habito.id} passo={p} largura={mini} estatico />
                <Text style={styles.cartaoTxt} numberOfLines={2}>
                  {tf.passos[p]}
                </Text>
              </Carta>
            ))}
        </View>
      ) : null}
      {/* espaço para o painel de baixo não cobrir os cartões */}
      <View style={{ height: rodape ? 150 : 8 }} />
    </TelaLicao>
  );
}

/** Número do passo, num círculo azul no canto do desenho. */
function Numero({ n, pequeno }: { n: number; pequeno?: boolean }) {
  return (
    <View style={[styles.numero, pequeno && styles.numeroPequeno]}>
      <Text style={[styles.numeroTxt, pequeno && { fontSize: 13 }]}>{n}</Text>
    </View>
  );
}

/** Cartão gordinho que afunda ao apertar. Com "dica", brilha de leve em azul (o próximo passo certo). */
function Carta({ children, largura, dica, onPress, rotulo, dicaRotulo }: { children: ReactNode; largura: number; dica: boolean; onPress: () => void; rotulo: string; dicaRotulo: string }) {
  const reduzido = useMovimentoReduzido();
  const brilho = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(brilho);
    if (!dica) {
      brilho.value = 0;
      return;
    }
    brilho.value = reduzido ? 1 : withRepeat(withSequence(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }), withTiming(0.35, { duration: 700, easing: Easing.inOut(Easing.sin) })), -1);
  }, [dica, reduzido, brilho]);
  const eBrilho = useAnimatedStyle(() => ({ opacity: brilho.value, transform: [{ scale: 1 + brilho.value * 0.03 }] }));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityHint={dica ? dicaRotulo : undefined}
      style={({ pressed }) => [styles.cartao, { width: largura }, pressed && styles.cartaoApertado]}>
      <Animated.View pointerEvents="none" style={[styles.cartaoDica, eBrilho]} />
      {children}
    </Pressable>
  );
}

/** Entra com uma molinha (o cartão "encaixa" no lugar). */
function Pop({ children }: { children: ReactNode }) {
  const reduzido = useMovimentoReduzido();
  const e = useSharedValue(reduzido ? 1 : 0.82);
  useEffect(() => {
    if (!reduzido) e.value = withSpring(1, { damping: 11, stiffness: 220 });
  }, [reduzido, e]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: e.value }] }));
  return <Animated.View style={st}>{children}</Animated.View>;
}

/** Painel fixo embaixo, verde, quando acerta tudo (o herói comemora junto). */
type T = (chave: Parameters<typeof traduzir>[1], vars?: Record<string, string | number>) => string;

function PainelFim({ aoContinuar, heroi, t }: { aoContinuar: () => void; heroi: ReactNode; t: T }) {
  const reduzido = useMovimentoReduzido();
  const insets = useSafeAreaInsets();
  const sobe = useSharedValue(reduzido ? 0 : 1);
  useEffect(() => {
    if (!reduzido) sobe.value = withTiming(0, { duration: 260, easing: Easing.out(Easing.quad) });
  }, [reduzido, sobe]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: sobe.value * 160 }] }));
  return (
    <Animated.View accessibilityLiveRegion="polite" style={[styles.painel, { paddingBottom: 16 + insets.bottom }, st]}>
      <View style={styles.painelLinha}>
        <View style={styles.painelHeroi}>{heroi}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.painelTitulo}>{t('muitoBem')}</Text>
          <Text style={styles.painelTexto}>{t('tresNaOrdem')}</Text>
        </View>
      </View>
      <BotaoDuo titulo={t('continuar')} onPress={aoContinuar} />
    </Animated.View>
  );
}

/** Dica calma quando erra: fica na tela, logo acima dos cartões (o cartão certo brilha). */
function Dica({ aoVerDeNovo, t }: { aoVerDeNovo: () => void; t: T }) {
  return (
    <Pop>
      <View style={styles.dica} accessibilityLiveRegion="polite">
        <Ionicons name="bulb" size={22} color={duo.amareloTexto} />
        <Text style={styles.dicaTxt}>{t('quase')}</Text>
        <Pressable onPress={aoVerDeNovo} accessibilityRole="button" accessibilityLabel={t('verDeNovo')} style={styles.dicaBotao}>
          <Ionicons name="refresh" size={22} color={duo.amareloTexto} />
        </Pressable>
      </View>
    </Pop>
  );
}

const styles = StyleSheet.create({
  cabeca: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  pergunta: { fontFamily: fontes.titulo, fontSize: 22, color: duo.tinta, flexShrink: 1 },
  ouvir: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: duo.azul,
    borderBottomWidth: 4,
    borderBottomColor: duo.azulEscuro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartaoPalco: {
    backgroundColor: duo.branco,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: duo.cinza,
    borderRadius: 22,
    padding: 12,
    alignItems: 'center',
    gap: 8,
  },
  numero: {
    position: 'absolute',
    left: 8,
    top: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: duo.azul,
    borderWidth: 3,
    borderColor: duo.branco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroPequeno: { left: 4, top: 4, width: 24, height: 24, borderWidth: 2 },
  numeroTxt: { fontFamily: fontes.titulo, fontSize: 18, color: duo.branco },
  tirinha: { flexDirection: 'row', gap: 8 },
  quadrinho: { flex: 1, alignItems: 'center', gap: 4 },
  legendaPequena: { fontFamily: fontes.textoForte, fontSize: 12, color: duo.tinta, textAlign: 'center' },
  legenda: { fontFamily: fontes.textoForte, fontSize: 20, color: duo.tinta, textAlign: 'center' },
  pilulas: { flexDirection: 'row', gap: 6 },
  pilula: { width: 26, height: 8, borderRadius: 4, backgroundColor: duo.cinza },
  pilulaAtual: { backgroundColor: duo.azul },
  linha: { flexDirection: 'row', gap: 10 },
  vaga: {
    minHeight: 112,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: duo.cinzaEscuro,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: duo.neve,
  },
  vagaAgora: { borderColor: duo.azul, backgroundColor: duo.azulClaro },
  vagaNum: { width: 36, height: 36, borderRadius: 18, backgroundColor: duo.cinza, alignItems: 'center', justifyContent: 'center' },
  vagaNumTxt: { fontFamily: fontes.titulo, fontSize: 18, color: duo.tintaSuave },
  cartao: {
    minHeight: 112,
    backgroundColor: duo.branco,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: duo.cinza,
    borderRadius: 18,
    alignItems: 'center',
    padding: 5,
    gap: 4,
  },
  cartaoApertado: { borderBottomWidth: 2, transform: [{ translateY: 3 }] },
  cartaoCerto: { backgroundColor: duo.verdeClaro, borderColor: duo.verde },
  cartaoDica: { position: 'absolute', left: -4, top: -4, right: -4, bottom: -4, borderRadius: 21, borderWidth: 3, borderColor: duo.azul },
  cartaoTxt: { fontFamily: fontes.textoForte, fontSize: 13, color: duo.tinta, textAlign: 'center', paddingHorizontal: 2 },
  selo: {
    position: 'absolute',
    right: 4,
    top: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: duo.verde,
    borderWidth: 2,
    borderColor: duo.branco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  painel: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 16, gap: 12, backgroundColor: duo.verdeClaro },
  painelLinha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  painelHeroi: { width: 64, height: 80, alignItems: 'center', justifyContent: 'flex-end', marginTop: -24 },
  painelTitulo: { fontFamily: fontes.titulo, fontSize: 24, color: duo.verdeTexto },
  painelTexto: { fontFamily: fontes.textoForte, fontSize: 15, color: duo.verdeTexto },
  dica: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: duo.amareloClaro,
    borderRadius: 16,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 6,
  },
  dicaTxt: { flex: 1, fontFamily: fontes.textoForte, fontSize: 14, color: duo.amareloTexto },
  dicaBotao: { width: 44, height: 44, borderRadius: 14, backgroundColor: duo.branco, alignItems: 'center', justifyContent: 'center' },
});
