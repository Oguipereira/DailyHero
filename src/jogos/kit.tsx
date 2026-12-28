/**
 * Kit dos jogos: as peças que todos os jogos usam, para todos funcionarem e se comportarem do mesmo jeito.
 * docs/GAMIFICACAO.md explica o porquê de cada regra (previsível, curto, sem punição).
 *
 * - Instrucao: texto + fala (narração) + botão de ouvir de novo + pontinhos da rodada.
 * - Reacao: a "linguagem de movimento" (acerto, quase, dica), sempre a mesma animação para o mesmo significado.
 * - useDica: dica com atraso progressivo (cresce com o nível).
 * - usePlacar: mede tudo do mesmo jeito em todos os jogos.
 * - useSons: sons suaves opcionais (desligados por padrão).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { BotaoDuo } from '@/components/BotaoDuo';
import { Surgir } from '@/components/licao';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { VOZ } from '@/i18n/idiomas';
import { useAppOpcional } from '@/state/AppState';
import { cores, duo, fontes, modulos } from '@/theme/tokens';

import { DICA_SEG, FISICA, type Nivel, type ResultadoJogo } from './regras';
import { textosJogo } from './textos';
import { IMAGENS, IMAGENS_COR } from './imagens';
import { temVarianteCor, type SpriteId } from './sprites';

// ------------------------------------------------------------------ cores das respostas

/** Mesmas cores de resposta em todos os jogos (verde = acertou, laranja = quase, azul = dica). Nunca vermelho. */
export const CORES_RESPOSTA = {
  acerto: { fundo: duo.verdeClaro, borda: duo.verde, tinta: duo.verdeTexto },
  quase: { fundo: modulos.ling.fundo, borda: duo.laranja, tinta: modulos.ling.tinta },
  dica: { borda: duo.azul },
} as const;

export type EstadoReacao = 'nada' | 'acerto' | 'quase' | 'dica';

export function estiloResposta(estado: EstadoReacao): ViewStyle | undefined {
  if (estado === 'acerto') return { backgroundColor: CORES_RESPOSTA.acerto.fundo, borderColor: CORES_RESPOSTA.acerto.borda };
  if (estado === 'quase') return { backgroundColor: CORES_RESPOSTA.quase.fundo, borderColor: CORES_RESPOSTA.quase.borda };
  return undefined;
}

// ------------------------------------------------------------------ sprite

/** Desenha um objeto (imagem em pixel art). `cor` usa a versão de outra cor, quando existe. */
export function Sprite({ id, tam, cor, estilo }: { id: SpriteId; tam: number; cor?: boolean; estilo?: StyleProp<ViewStyle> }) {
  const fonte = cor && temVarianteCor(id) ? IMAGENS_COR[id] : IMAGENS[id];
  return (
    // pointerEvents none: o toque/arrasto fica com a carta ou peça (na web, a imagem tentaria ser arrastada sozinha).
    <View pointerEvents="none" style={[{ width: tam, height: tam }, estilo]}>
      <Image source={fonte} style={{ width: tam, height: tam }} contentFit="contain" transition={0} accessible={false} />
    </View>
  );
}

// ------------------------------------------------------------------ sons

type Som = 'toque' | 'acerto' | 'fim';
const FONTES_SOM: Record<Som, number> = {
  toque: require('../../assets/sons/toque.wav'),
  acerto: require('../../assets/sons/acerto.wav'),
  fim: require('../../assets/sons/fim.wav'),
};
const tocadores: Partial<Record<Som, AudioPlayer>> = {};

/** Sons suaves dos jogos. Só tocam se a família ligou "Sons suaves nos jogos" no Perfil. Não existe som de erro. */
export function useSons() {
  const ligado = useAppOpcional()?.ajustes.sons === true;
  return useCallback(
    (som: Som) => {
      if (!ligado) return;
      try {
        const p = (tocadores[som] ??= createAudioPlayer(FONTES_SOM[som]));
        p.volume = 0.6;
        void p.seekTo(0);
        p.play();
      } catch {
        // Som é só um enfeite: se falhar, o jogo segue normal.
      }
    },
    [ligado],
  );
}

// ------------------------------------------------------------------ narração

/**
 * Fala em voz alta (se a narração estiver ligada no Perfil). `forcar` é para quando a criança aperta o botão de ouvir.
 * `noIdioma`: o texto já vem traduzido, então fala na voz do idioma escolhido.
 * Sem isso, fala em português (para textos que ainda não têm tradução: uma voz em inglês lendo
 * texto em português ficaria incompreensível).
 */
export function useNarracao(noIdioma = false) {
  const app = useAppOpcional();
  const ligado = app?.ajustes.narracao !== false;
  const voz = VOZ[noIdioma ? (app?.idioma ?? 'pt') : 'pt'];
  useEffect(
    () => () => {
      Speech.stop();
    },
    [],
  );
  return useCallback(
    (texto: string, forcar = false) => {
      if (!ligado && !forcar) return;
      Speech.stop();
      Speech.speak(texto, { language: voz, rate: 0.88 });
    },
    [ligado, voz],
  );
}

/** Frases dos jogos no idioma escolhido no Perfil (português, inglês ou espanhol). */
export function useTextosJogo() {
  const idioma = useAppOpcional()?.idioma ?? 'pt';
  return useMemo(() => textosJogo(idioma), [idioma]);
}

// ------------------------------------------------------------------ instrução e progresso

/** Pontinhos da rodada: dourado = feita, contorno = agora, apagado = falta. */
export function PontosRodada({ atual, total }: { atual: number; total: number }) {
  const tx = useTextosJogo();
  if (total <= 1) return null;
  return (
    <View style={styles.pontos} accessible accessibilityLabel={tx.rodada(Math.min(atual + 1, total), total)}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[styles.ponto, i < atual && styles.pontoFeito, i === atual && styles.pontoAgora]} />
      ))}
    </View>
  );
}

/**
 * Instrução do jogo: escrita, falada ao aparecer (se a narração estiver ligada)
 * e com um botão para ouvir de novo. Crianças pequenas ainda não leem.
 */
export function Instrucao({
  texto,
  fala,
  rodada,
  total,
  claro,
}: {
  texto: string;
  /** O que falar (padrão: o próprio texto). */
  fala?: string;
  rodada?: number;
  total?: number;
  /** Mantido por compatibilidade: o visual dos jogos agora é sempre claro. */
  claro?: boolean;
}) {
  const falar = useNarracao(true);
  const tx = useTextosJogo();
  const dizer = fala ?? texto;
  useEffect(() => {
    falar(dizer);
  }, [dizer]);
  return (
    <View style={styles.instrucao}>
      <View style={styles.instrucaoLinha}>
        <Text accessibilityRole="header" style={styles.instrucaoTxt}>
          {texto}
        </Text>
        <Pressable onPress={() => falar(dizer, true)} accessibilityRole="button" accessibilityLabel={tx.ouvirDeNovo} hitSlop={6} style={styles.ouvir}>
          <Ionicons name="volume-high" size={22} color={duo.branco} />
        </Pressable>
      </View>
      {total ? <PontosRodada atual={rodada ?? 0} total={total} /> : null}
    </View>
  );
}

// ------------------------------------------------------------------ linguagem de movimento

/**
 * Envolve uma carta/peça e anima conforme o significado (docs/GAMIFICACAO.md → "Linguagem de movimento"):
 * - acerto: cresce 8% e volta + estrela dourada;
 * - quase: inclina 4° e volta devagar;
 * - dica: anel azul "respirando" (o mesmo da tela de tarefa).
 * Com "reduzir movimento": nada se mexe, só bordas e a estrela.
 * `vez` reinicia a animação quando o mesmo estado acontece de novo (ex.: dois "quase" seguidos).
 */
export function Reacao({
  estado,
  vez = 0,
  raio = 14,
  children,
  estilo,
}: {
  estado: EstadoReacao;
  vez?: number;
  raio?: number;
  children: ReactNode;
  estilo?: StyleProp<ViewStyle>;
}) {
  const reduzido = useMovimentoReduzido();
  const escala = useRef(new Animated.Value(1)).current;
  const giro = useRef(new Animated.Value(0)).current;
  const anel = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduzido) {
      anel.setValue(estado === 'dica' ? 1 : 0);
      return;
    }
    if (estado === 'acerto') {
      const meio = FISICA.acertoMs / 2;
      Animated.sequence([
        Animated.timing(escala, { toValue: 1.08, duration: meio, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(escala, { toValue: 1, duration: meio, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]).start();
    }
    if (estado === 'quase') {
      Animated.sequence([
        Animated.timing(giro, { toValue: 1, duration: FISICA.quaseMs * 0.4, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(giro, { toValue: 0, duration: FISICA.quaseMs * 0.6, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]).start();
    }
    if (estado === 'dica') {
      const meio = FISICA.dicaCicloMs / 2;
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(anel, { toValue: 1, duration: meio, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(anel, { toValue: 0.35, duration: meio, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
      anel.setValue(0.35);
      loop.start();
      return () => loop.stop();
    }
    anel.setValue(0);
  }, [estado, vez, reduzido]);

  const rotate = giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '4deg'] });
  const escalaAnel = anel.interpolate({ inputRange: [0.35, 1], outputRange: [1, 1.04] });

  return (
    <Animated.View style={[estilo, { transform: [{ scale: escala }, { rotate }] }]}>
      {children}
      {estado === 'dica' ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.anel, { borderRadius: raio + 6, opacity: anel, transform: reduzido ? undefined : [{ scale: escalaAnel }] }]}
        />
      ) : null}
      {estado === 'acerto' ? (
        <View pointerEvents="none" style={styles.estrela}>
          <Ionicons name="star" size={22} color={cores.ouro} />
        </View>
      ) : null}
    </Animated.View>
  );
}

// ------------------------------------------------------------------ dica

/**
 * Dica com atraso progressivo: aparece sozinha depois de DICA_SEG[nivel] segundos parado
 * (no nível 5, só se pedir). Ao aparecer, chama `aoMostrar` (para contar como ajuda).
 * `rodada` reinicia a contagem a cada rodada nova.
 */
export function useDica(nivel: Nivel, ativa: boolean, rodada: unknown, aoMostrar: () => void) {
  const [visivel, setVisivel] = useState(false);
  const aviso = useRef(aoMostrar);
  aviso.current = aoMostrar;
  const visivelRef = useRef(false);

  const mostrar = useCallback(() => {
    if (visivelRef.current) return;
    visivelRef.current = true;
    setVisivel(true);
    aviso.current();
  }, []);

  useEffect(() => {
    visivelRef.current = false;
    setVisivel(false);
  }, [rodada]);

  useEffect(() => {
    const seg = DICA_SEG[nivel];
    if (!ativa || visivel || seg === null) return;
    const t = setTimeout(mostrar, seg * 1000);
    return () => clearTimeout(t);
  }, [ativa, visivel, rodada, nivel]);

  const pedir = mostrar;

  return { dica: visivel && ativa, pedir };
}

export function BotaoDica({ onPress }: { onPress: () => void }) {
  const tx = useTextosJogo();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={tx.pedirDica} style={styles.botaoDica}>
      <Ionicons name="bulb-outline" size={18} color={duo.amareloTexto} />
      <Text style={styles.botaoDicaTxt}>{tx.pedirDica}</Text>
    </Pressable>
  );
}

// ------------------------------------------------------------------ placar

/**
 * Mede cada jogo do mesmo jeito (docs/GAMIFICACAO.md → "O que é medido"):
 * - tentar(certo): cada toque de resposta;
 * - ajudou(): dica mostrada (conta uma vez por rodada);
 * - fecharRodada(): ao terminar a rodada; sem erro = acerto de primeira; sem erro e sem dica = independente.
 */
export function usePlacar() {
  const r = useRef({ acertosDePrimeira: 0, independentes: 0, tentativas: 0, ajudas: 0, erroRodada: false, ajudaRodada: false, inicio: Date.now() }).current;
  return useMemo(
    () => ({
      tentar(certo: boolean) {
        r.tentativas += 1;
        if (!certo) r.erroRodada = true;
      },
      ajudou() {
        if (r.ajudaRodada) return;
        r.ajudas += 1;
        r.ajudaRodada = true;
      },
      fecharRodada() {
        if (!r.erroRodada) {
          r.acertosDePrimeira += 1;
          if (!r.ajudaRodada) r.independentes += 1;
        }
        r.erroRodada = false;
        r.ajudaRodada = false;
      },
      errouNestaRodada: () => r.erroRodada,
      resultado(rodadas: number): ResultadoJogo {
        return {
          acertosDePrimeira: Math.min(r.acertosDePrimeira, rodadas),
          independentes: Math.min(r.independentes, rodadas),
          rodadas,
          tentativas: r.tentativas,
          ajudas: r.ajudas,
          segundos: Math.round((Date.now() - r.inicio) / 1000),
        };
      },
    }),
    [],
  );
}

// ------------------------------------------------------------------ caixas de resposta

export function CaixaQuase({ texto }: { texto: string }) {
  const tx = useTextosJogo();
  return (
    <Surgir>
      <View style={[styles.resposta, { backgroundColor: CORES_RESPOSTA.quase.fundo }]}>
        <Text style={[styles.respTitulo, { color: CORES_RESPOSTA.quase.tinta }]}>{tx.quase}</Text>
        <Text style={[styles.respTxt, { color: CORES_RESPOSTA.quase.tinta }]}>{texto}</Text>
      </View>
    </Surgir>
  );
}

export function CaixaAcerto({ titulo, texto, botao, onPress }: { titulo?: string; texto?: string; botao: string; onPress: () => void }) {
  const tx = useTextosJogo();
  return (
    <Surgir>
      <View style={[styles.resposta, { backgroundColor: CORES_RESPOSTA.acerto.fundo }]}>
        <Text style={[styles.respTitulo, { color: CORES_RESPOSTA.acerto.tinta, textAlign: 'center' }]}>{titulo ?? tx.issoMesmo}</Text>
        {texto ? <Text style={[styles.respTxt, { color: CORES_RESPOSTA.acerto.tinta, textAlign: 'center' }]}>{texto}</Text> : null}
        <BotaoDuo titulo={botao} cor="verde" onPress={onPress} />
      </View>
    </Surgir>
  );
}

export function CaixaDica({ texto }: { texto: string }) {
  return (
    <Surgir>
      <View style={[styles.resposta, styles.caixaDica]}>
        <Ionicons name="bulb" size={20} color={duo.amareloTexto} />
        <Text style={[styles.dicaTxt, { flex: 1 }]}>{texto}</Text>
      </View>
    </Surgir>
  );
}

// ------------------------------------------------------------------ carta de opção

/** Carta clicável com um sprite (e o nome embaixo, se quiser). Usada em Associação e Nomear. */
export function CartaSprite({
  id,
  tam,
  rotulo,
  estado,
  vez,
  fundo = duo.branco,
  onPress,
  rotuloAcessivel,
}: {
  id: SpriteId;
  tam: number;
  rotulo?: string;
  estado: EstadoReacao;
  vez?: number;
  fundo?: string;
  onPress: () => void;
  rotuloAcessivel: string;
}) {
  return (
    <Reacao estado={estado} vez={vez} estilo={{ flex: 1 }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={rotuloAcessivel}
        style={({ pressed }) => [styles.carta, { backgroundColor: fundo }, estiloResposta(estado), pressed && styles.cartaApertada]}>
        <Sprite id={id} tam={tam} />
        {rotulo ? <Text style={styles.cartaTxt}>{rotulo}</Text> : null}
      </Pressable>
    </Reacao>
  );
}

/**
 * Um pedaço retangular de uma figura (para Montar figuras e Quebra-cabeça).
 * A figura inteira mede `tam` x `tam` e é dividida em `cols` x `lins` pedaços; este é o (col, lin).
 */
export function PedacoSprite({
  id,
  fundo,
  tam,
  col,
  lin,
  cols,
  lins,
  opacidade = 1,
}: {
  id: SpriteId;
  fundo: string;
  tam: number;
  col: number;
  lin: number;
  cols: number;
  lins: number;
  opacidade?: number;
}) {
  const w = tam / cols;
  const h = tam / lins;
  return (
    <View pointerEvents="none" style={{ width: w, height: h, overflow: 'hidden', backgroundColor: fundo, opacity: opacidade }}>
      <Image source={IMAGENS[id]} style={{ position: 'absolute', left: -col * w, top: -lin * h, width: tam, height: tam }} contentFit="contain" transition={0} accessible={false} />
    </View>
  );
}

/** Divide uma lista em linhas de até `porLinha` itens (grade das opções). */
export function emLinhas<T>(lista: T[], porLinha: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < lista.length; i += porLinha) out.push(lista.slice(i, i + porLinha));
  return out;
}

const styles = StyleSheet.create({
  pontos: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  ponto: { width: 12, height: 12, borderRadius: 6, backgroundColor: duo.cinza },
  pontoFeito: { backgroundColor: duo.verde },
  pontoAgora: { backgroundColor: duo.branco, borderWidth: 2, borderColor: duo.azul },
  instrucao: { alignItems: 'center', gap: 10 },
  instrucaoLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap' },
  instrucaoTxt: { fontFamily: fontes.titulo, fontSize: 22, color: duo.tinta, textAlign: 'center', flexShrink: 1 },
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
  anel: { position: 'absolute', top: -6, left: -6, right: -6, bottom: -6, borderWidth: 3, borderColor: duo.azul },
  estrela: { position: 'absolute', top: -10, right: -8 },
  botaoDica: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 16, borderRadius: 14, backgroundColor: duo.amareloClaro },
  botaoDicaTxt: { fontFamily: fontes.textoForte, fontSize: 15, color: duo.amareloTexto },
  resposta: { borderRadius: 18, padding: 16, gap: 10 },
  caixaDica: { backgroundColor: duo.amareloClaro, flexDirection: 'row', alignItems: 'center' },
  dicaTxt: { fontFamily: fontes.textoForte, fontSize: 15, color: duo.amareloTexto },
  respTitulo: { fontFamily: fontes.titulo, fontSize: 22 },
  respTxt: { fontFamily: fontes.textoForte, fontSize: 15 },
  carta: {
    minHeight: 96,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: duo.cinza,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 8,
  },
  cartaApertada: { borderBottomWidth: 2, transform: [{ translateY: 3 }] },
  cartaTxt: { fontFamily: fontes.textoForte, fontSize: 14, color: duo.tinta, textAlign: 'center' },
});
