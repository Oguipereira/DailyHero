import { Image } from 'expo-image';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { HABITOS, type HabitoId } from '@/data/catalogo';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { OBJETOS } from '@/jogos/dados';
import { Sprite, useNarracao } from '@/jogos/kit';
import { FISICA } from '@/jogos/regras';
import { arte, cores, fontes } from '@/theme/tokens';

import { CICLO_PASSOS, HeroiAnimado, poseDaDirecao, type Direcao } from './HeroiAnimado';
import { HEROI_A, HEROI_L } from './heroi';
import {
  INICIO,
  MAPA_A,
  MAPA_L,
  OBJETOS_CASA,
  PONTOS_TAREFA,
  andavelMaisPerto,
  caminho,
  comodoDe,
  trechos,
  type Ponto,
} from './mapa';

const IMAGEM_CASA = require('../../assets/casa/casa.png');

/** Velocidade do herói, em quadradinhos por segundo (calmo, mas sem demorar). */
const VELOCIDADE = 6;
/** Tempo de um quadro da caminhada. */
const QUADRO_PASSO_MS = 130;
/** Sem andar até a tarefa por esse tempo, aparece o caminho pontilhado (dica). */
const DICA_CAMINHO_MS = 6000;
/** Quanto tempo o herói comemora ao chegar na tarefa antes de abrir a tela dela. */
const CHEGADA_MS = 900;
/** Tempo do balão com o nome do objeto. */
const BALAO_MS = 2600;

/** Herói maior que um quadradinho, para a criança enxergar bem. */
const HEROI_TILES = 2.1;

type Alvo = { tipo: 'tarefa'; id: HabitoId } | { tipo: 'objeto'; indice: number } | { tipo: 'chao' };
type Trecho = { ate: Ponto; dir: Direcao; tamanho: number };
type Balao = { texto: string; centro: Ponto; chave: number };

/** Posição do herói entre as idas e voltas da tela de tarefa (vale só enquanto o app está aberto). */
let posicaoGuardada: Ponto | null = null;

export type CasaAbertaRef = { irAteTarefa: () => void };

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function direcaoPara(de: Ponto, para: Ponto): Direcao {
  const dx = para.x - de.x;
  const dy = para.y - de.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'dir' : 'esq';
  return dy > 0 ? 'baixo' : 'cima';
}

/**
 * A casa como um pequeno mundo aberto, vista de cima.
 * - Tocar no chão ou num objeto faz o herói andar até lá, desviando de paredes e móveis.
 * - A tarefa de agora tem o anel dourado (o mesmo da dica dos jogos). Chegando nela, abre a tarefa.
 * - Tocar em outra coisa mostra e fala o nome. Explorar não conta como erro.
 * - Parado por um tempo sem ir à tarefa: aparece o caminho pontilhado até ela.
 * Com "reduzir movimento", o herói aparece direto no destino e nada pulsa.
 */
export const CasaAberta = forwardRef<
  CasaAbertaRef,
  { habitos: HabitoId[]; atual: number; largura: number; aoChegarNaTarefa: (id: HabitoId) => void }
>(function CasaAberta({ habitos, atual, largura, aoChegarNaTarefa }, ref) {
  const t = largura / MAPA_L; // tamanho de um quadradinho na tela
  const altura = t * MAPA_A;
  const reduzido = useMovimentoReduzido();
  const falar = useNarracao();

  const idAtual: HabitoId | null = atual < habitos.length ? habitos[atual] : null;
  const habitoAtual = idAtual ? HABITOS.find((h) => h.id === idAtual) : undefined;
  const pontoAtual = idAtual ? PONTOS_TAREFA[idAtual] : undefined;

  // ---------- herói: posição (em quadradinhos) e animação
  const inicio = atual === 0 ? INICIO : (posicaoGuardada ?? INICIO);
  const hx = useSharedValue(inicio.x);
  const hy = useSharedValue(inicio.y);
  const posRef = useRef<Ponto>(inicio);
  const caminhadaRef = useRef(0);
  const trechoRef = useRef<Trecho | null>(null);
  const [andando, setAndando] = useState(false);
  const [dir, setDir] = useState<Direcao>('baixo');
  const [quadro, setQuadro] = useState(0);
  const [comemorando, setComemorando] = useState(false);
  const [balao, setBalao] = useState<Balao | null>(null);
  const [parado, setParado] = useState(false); // passou o tempo da dica sem ir à tarefa
  const navegandoRef = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const depois = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Quadros da caminhada.
  useEffect(() => {
    if (!andando || reduzido) {
      setQuadro(0);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % CICLO_PASSOS.length;
      setQuadro(CICLO_PASSOS[i]);
    }, QUADRO_PASSO_MS);
    setQuadro(CICLO_PASSOS[0]);
    return () => clearInterval(id);
  }, [andando, reduzido]);

  // Ao trocar de tarefa (voltou da tela da tarefa): fala o que é agora e zera a dica.
  useEffect(() => {
    navegandoRef.current = false;
    setComemorando(false);
    setDir('baixo');
    setParado(false);
    if (habitoAtual) falar(`Agora: ${habitoAtual.nome}. ${habitoAtual.dica}.`);
  }, [idAtual]); // eslint-disable-line react-hooks/exhaustive-deps

  // Dica do caminho: depois de um tempo sem andar, mostra os pontinhos até a tarefa.
  useEffect(() => {
    setParado(false);
    if (andando || !pontoAtual || comemorando) return;
    const id = setTimeout(() => setParado(true), DICA_CAMINHO_MS);
    return () => clearTimeout(id);
  }, [andando, pontoAtual, comemorando, idAtual]);

  // ---------- chegada
  const chegou = useCallback(
    (alvo: Alvo) => {
      const pos = posRef.current;
      posicaoGuardada = pos;
      if (alvo.tipo === 'chao') return;
      if (alvo.tipo === 'objeto') {
        const o = OBJETOS_CASA[alvo.indice];
        const nome = maiuscula(OBJETOS[o.sprite].nome);
        setDir(direcaoPara(pos, o.centro));
        setBalao({ texto: nome, centro: o.centro, chave: Date.now() });
        falar(nome);
        return;
      }
      const p = PONTOS_TAREFA[alvo.id];
      const h = HABITOS.find((x) => x.id === alvo.id);
      if (!h) return;
      setDir(direcaoPara(pos, p.centro));
      const indice = habitos.indexOf(alvo.id);
      if (alvo.id === idAtual) {
        if (navegandoRef.current) return;
        navegandoRef.current = true;
        setComemorando(true);
        falar(`Chegou! ${h.nome}.`);
        depois(reduzido ? 300 : CHEGADA_MS, () => aoChegarNaTarefa(alvo.id));
      } else if (indice >= 0 && indice < atual) {
        setBalao({ texto: 'Já fez!', centro: p.centro, chave: Date.now() });
        falar(`${h.nome}. Já fez!`);
      } else {
        setBalao({ texto: `${h.nome} · depois`, centro: p.centro, chave: Date.now() });
        falar(`${h.nome}. Isso é depois.`);
      }
    },
    [habitos, atual, idAtual, falar, reduzido, aoChegarNaTarefa],
  );

  // Apaga o balão sozinho.
  useEffect(() => {
    if (!balao) return;
    const id = setTimeout(() => setBalao(null), BALAO_MS);
    return () => clearTimeout(id);
  }, [balao]);

  // ---------- andar
  const executar = useCallback(
    (lista: Trecho[], i: number, id: number, alvo: Alvo) => {
      if (id !== caminhadaRef.current) return; // outro toque mudou o destino
      if (i > 0) posRef.current = lista[i - 1].ate;
      if (i >= lista.length) {
        trechoRef.current = null;
        setAndando(false);
        chegou(alvo);
        return;
      }
      const s = lista[i];
      trechoRef.current = s;
      setDir(s.dir);
      const duracao = (s.tamanho / VELOCIDADE) * 1000;
      const proximo = (ok?: boolean) => {
        'worklet';
        if (ok) scheduleOnRN(executar, lista, i + 1, id, alvo);
      };
      const cfg = { duration: duracao, easing: Easing.linear };
      if (s.dir === 'dir' || s.dir === 'esq') hx.value = withTiming(s.ate.x, cfg, proximo);
      else hy.value = withTiming(s.ate.y, cfg, proximo);
    },
    [chegou, hx, hy],
  );

  const irPara = useCallback(
    (alvo: Alvo, destino: Ponto) => {
      if (navegandoRef.current) return;
      const id = ++caminhadaRef.current;
      setBalao(null);
      setComemorando(false);

      if (reduzido) {
        // Sem caminhada: o herói aparece no destino.
        if (!caminho(posRef.current, destino)) return;
        cancelAnimation(hx);
        cancelAnimation(hy);
        setDir(direcaoPara(posRef.current, destino));
        hx.value = destino.x;
        hy.value = destino.y;
        posRef.current = destino;
        depois(150, () => id === caminhadaRef.current && chegou(alvo));
        return;
      }

      const lista: Trecho[] = [];
      let de = posRef.current;
      const meio = trechoRef.current;
      if (meio) {
        // Estava andando: termina o quadradinho em que está e só então muda de rumo (sem "teleporte").
        const x = hx.value;
        const y = hy.value;
        const frente: Ponto =
          meio.dir === 'dir'
            ? { x: Math.ceil(x - 0.001), y: Math.round(y) }
            : meio.dir === 'esq'
              ? { x: Math.floor(x + 0.001), y: Math.round(y) }
              : meio.dir === 'baixo'
                ? { x: Math.round(x), y: Math.ceil(y - 0.001) }
                : { x: Math.round(x), y: Math.floor(y + 0.001) };
        cancelAnimation(hx);
        cancelAnimation(hy);
        const falta = Math.abs(frente.x - x) + Math.abs(frente.y - y);
        if (falta > 0.01) lista.push({ ate: frente, dir: meio.dir, tamanho: falta });
        else {
          hx.value = frente.x;
          hy.value = frente.y;
        }
        de = frente;
        posRef.current = frente;
      }
      const passos = caminho(de, destino);
      if (!passos) {
        trechoRef.current = null;
        setAndando(false);
        return;
      }
      lista.push(...trechos(de, passos));
      setAndando(lista.length > 0);
      executar(lista, 0, id, alvo);
    },
    [reduzido, hx, hy, executar, chegou],
  );

  useImperativeHandle(
    ref,
    () => ({
      irAteTarefa: () => {
        if (idAtual && pontoAtual) irPara({ tipo: 'tarefa', id: idAtual }, pontoAtual.chegada);
      },
    }),
    [idAtual, pontoAtual, irPara],
  );

  // ---------- toque no mapa
  const tocar = useCallback(
    (px: number, py: number) => {
      const tx = px / t - 0.5;
      const ty = py / t - 0.5;
      const raio = Math.max(24, t * 0.95); // em pontos: área de toque de pelo menos 44-48 pt
      const distancia = (c: Ponto) => Math.hypot((c.x - tx) * t, (c.y - ty) * t);
      let melhor: { alvo: Alvo; chegada: Ponto; d: number } | null = null;
      habitos.forEach((id) => {
        const p = PONTOS_TAREFA[id];
        // A tarefa de agora ganha um pouco de vantagem quando os toques ficam entre duas coisas.
        const d = distancia(p.centro) - (id === idAtual ? 8 : 0);
        if (d < raio && (!melhor || d < melhor.d)) melhor = { alvo: { tipo: 'tarefa', id }, chegada: p.chegada, d };
      });
      OBJETOS_CASA.forEach((o, indice) => {
        const d = distancia(o.centro);
        if (d < raio && (!melhor || d < melhor.d)) melhor = { alvo: { tipo: 'objeto', indice }, chegada: o.chegada, d };
      });
      const escolhido = melhor as { alvo: Alvo; chegada: Ponto; d: number } | null;
      if (escolhido) {
        irPara(escolhido.alvo, escolhido.chegada);
        return;
      }
      const chao = andavelMaisPerto({ x: tx, y: ty });
      if (chao) irPara({ tipo: 'chao' }, chao);
    },
    [t, habitos, idAtual, irPara],
  );

  const toque = useMemo(
    () =>
      Gesture.Tap()
        .maxDuration(600)
        .runOnJS(true)
        .onEnd((e, ok) => {
          if (ok) tocar(e.x, e.y);
        }),
    [tocar],
  );

  // ---------- desenho
  const heroiEscala = (t * HEROI_TILES) / HEROI_L;
  const heroiL = HEROI_L * heroiEscala;
  const heroiA = HEROI_A * heroiEscala;
  const estiloHeroi = useAnimatedStyle(() => ({
    transform: [{ translateX: (hx.value + 0.5) * t - heroiL / 2 }, { translateY: (hy.value + 0.92) * t - heroiA }],
  }));
  const { pose, espelhar } = comemorando ? { pose: 'acao' as const, espelhar: false } : poseDaDirecao(dir);

  const pontinhos = useMemo(() => {
    if (!parado || !pontoAtual || andando) return [];
    return caminho(posRef.current, pontoAtual.chegada) ?? [];
  }, [parado, pontoAtual, andando]);

  const comodo = comodoDe(posRef.current);

  /** O balão fica acima do herói e do objeto (o que estiver mais alto), para não cobrir nenhum dos dois. */
  const topoDoBalao = (b: Balao) => {
    const ALTURA_BALAO = 38;
    const topoObjeto = (b.centro.y + 0.5) * t - t;
    const topoHeroi = (posRef.current.y + 0.92) * t - heroiA;
    const acima = Math.min(topoObjeto, topoHeroi) - ALTURA_BALAO - 4;
    if (acima >= 4) return acima;
    return Math.max((b.centro.y + 0.5) * t + t, (posRef.current.y + 0.92) * t) + 4;
  };

  return (
    <View>
      <GestureDetector gesture={toque}>
        <View
          style={[styles.mapa, { width: largura, height: altura }]}
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Mapa da casa. O herói está ${comodo === 'Sala' || comodo === 'Cozinha' ? 'na' : 'no'} ${comodo.toLowerCase()}.${habitoAtual && pontoAtual ? ` A tarefa de agora é ${habitoAtual.nome}, perto ${pontoAtual.perto}.` : ''}`}
          accessibilityHint="Toque no mapa para o herói andar. Ou use o botão Ir até lá.">
          <Image source={IMAGEM_CASA} style={{ width: largura, height: altura }} contentFit="fill" transition={0} accessible={false} />

          {/* Caminho pontilhado (dica) */}
          {pontinhos.slice(0, -1).map((p, i) => (
            <Pontinho key={`${p.x}-${p.y}`} x={(p.x + 0.5) * t} y={(p.y + 0.5) * t} atraso={i * 40} reduzido={reduzido} />
          ))}

          {/* Objetos para explorar */}
          {OBJETOS_CASA.map((o) => (
            <Sprite
              key={o.sprite}
              id={o.sprite}
              tam={t * 1.6}
              estilo={{ position: 'absolute', left: (o.centro.x + 0.5) * t - t * 0.8, top: (o.centro.y + 0.5) * t - t * 0.8 }}
            />
          ))}

          {/* Lugares das tarefas de hoje */}
          {habitos.map((id, i) => {
            const p = PONTOS_TAREFA[id];
            const feito = i < atual;
            const agora = i === atual;
            const cx = (p.centro.x + 0.5) * t;
            const cy = (p.centro.y + 0.5) * t;
            return (
              <View key={id} pointerEvents="none" style={StyleSheet.absoluteFill}>
                {agora ? <Anel cx={cx} cy={cy} r={t * 1.25} reduzido={reduzido} /> : null}
                {p.sprite ? (
                  <Sprite
                    id={p.sprite}
                    tam={t * 1.8}
                    estilo={{ position: 'absolute', left: cx - t * 0.9, top: cy - t * 0.9, opacity: feito ? 0.55 : 1 }}
                  />
                ) : id === 'comunicar' ? (
                  <BalaoFala x={cx} y={cy - t * 0.9} t={t} apagado={feito} />
                ) : null}
                {feito ? <Visto x={cx + t * 0.45} y={cy - t * 0.95} t={t} /> : null}
              </View>
            );
          })}

          {/* Herói */}
          <Animated.View pointerEvents="none" style={[styles.heroi, estiloHeroi]}>
            <View style={[styles.sombra, { width: heroiL * 0.7, height: t * 0.35, left: heroiL * 0.15, top: heroiA - t * 0.22, borderRadius: t }]} />
            <HeroiAnimado pose={pose} quadro={quadro} espelhar={espelhar} escala={heroiEscala} />
          </Animated.View>

          {/* Balão com o nome do que foi tocado */}
          {balao ? (
            <Animated.View
              key={balao.chave}
              entering={reduzido ? undefined : FadeIn.duration(180)}
              pointerEvents="none"
              style={[styles.balao, { left: Math.min(Math.max(4, (balao.centro.x + 0.5) * t - 70), largura - 144), top: topoDoBalao(balao) }]}>
              <Text style={styles.balaoTxt} numberOfLines={2}>
                {balao.texto}
              </Text>
            </Animated.View>
          ) : null}
        </View>
      </GestureDetector>
    </View>
  );
});

/** Anel dourado que "respira" em volta da tarefa de agora (mesma linguagem da dica dos jogos). */
function Anel({ cx, cy, r, reduzido }: { cx: number; cy: number; r: number; reduzido: boolean }) {
  const s = useSharedValue(1);
  useEffect(() => {
    if (reduzido) {
      s.value = 1;
      return;
    }
    const meio = FISICA.dicaCicloMs / 2;
    s.value = withRepeat(withSequence(withTiming(1.12, { duration: meio }), withTiming(1, { duration: meio })), -1);
    return () => cancelAnimation(s);
  }, [reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.anel,
        { left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: r, borderWidth: Math.max(3, r * 0.14) },
        estilo,
      ]}
    />
  );
}

/** Um ponto do caminho da dica: aparece um depois do outro, do herói até a tarefa. */
function Pontinho({ x, y, atraso, reduzido }: { x: number; y: number; atraso: number; reduzido: boolean }) {
  const o = useSharedValue(reduzido ? 1 : 0);
  useEffect(() => {
    if (reduzido) return;
    const id = setTimeout(() => {
      o.value = withRepeat(withSequence(withTiming(1, { duration: 500 }), withTiming(0.45, { duration: 700 })), -1, true);
    }, atraso);
    return () => {
      clearTimeout(id);
      cancelAnimation(o);
    };
  }, [atraso, reduzido, o]);
  const estilo = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View pointerEvents="none" style={[styles.pontinho, { left: x - 4, top: y - 4 }, estilo]} />;
}

/** Balão de fala que marca o sofá (tarefa "Se comunicar com os pais"). */
function BalaoFala({ x, y, t, apagado }: { x: number; y: number; t: number; apagado: boolean }) {
  const l = t * 1.6;
  const a = t * 1.1;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - l / 2, top: y - a / 2, opacity: apagado ? 0.55 : 1 }}>
      <View style={[styles.fala, { width: l, height: a, borderRadius: t * 0.35 }]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ width: t * 0.22, height: t * 0.22, backgroundColor: arte.contorno }} />
        ))}
      </View>
      <View style={[styles.falaRabo, { left: l * 0.25, top: a - 2, borderTopWidth: t * 0.35, borderRightWidth: t * 0.35 }]} />
    </View>
  );
}

/** Marquinha de "feito" em cima da tarefa já concluída. */
function Visto({ x, y, t }: { x: number; y: number; t: number }) {
  const d = Math.max(16, t * 0.9);
  return (
    <View pointerEvents="none" style={[styles.visto, { left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2 }]}>
      <Text style={[styles.vistoTxt, { fontSize: d * 0.62, lineHeight: d * 0.8 }]}>✓</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mapa: { borderWidth: 4, borderColor: cores.licaoBorda, borderRadius: 6, overflow: 'hidden', alignSelf: 'center', boxSizing: 'content-box' },
  heroi: { position: 'absolute', left: 0, top: 0 },
  sombra: { position: 'absolute', backgroundColor: arte.contorno, opacity: 0.22 },
  anel: { position: 'absolute', borderColor: cores.ouro, backgroundColor: arte.brilhoOuro },
  pontinho: { position: 'absolute', width: 8, height: 8, backgroundColor: cores.ouroClaro, borderWidth: 1.5, borderColor: arte.contorno },
  balao: {
    position: 'absolute',
    width: 140,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: arte.louca,
    borderWidth: 3,
    borderColor: arte.contorno,
    borderRadius: 8,
    alignItems: 'center',
  },
  balaoTxt: { fontFamily: fontes.pixel, fontSize: 16, color: cores.texto, textAlign: 'center' },
  fala: { backgroundColor: arte.louca, borderWidth: 2, borderColor: arte.contorno, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
  falaRabo: { position: 'absolute', width: 0, height: 0, borderTopColor: arte.contorno, borderRightColor: 'transparent' },
  visto: { position: 'absolute', backgroundColor: arte.ok, borderWidth: 2, borderColor: arte.contorno, alignItems: 'center', justifyContent: 'center' },
  vistoTxt: { fontFamily: fontes.textoForte, color: arte.louca, textAlign: 'center' },
});
