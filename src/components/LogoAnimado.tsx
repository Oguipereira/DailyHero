import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';

import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { cores } from '@/theme/tokens';

/**
 * Abertura do logo (boas-vindas): as peças do anel voam e se encaixam, o arco entra girando,
 * a estrela cai girando, quica e solta faíscas, brilhos piscam e o logo fica flutuando de leve.
 * Tudo em vetor (nítido em qualquer tela). Com "reduzir movimento", o logo aparece parado.
 * Mesmo desenho do Logo plano (coordenadas num quadrado de 100 × 100); as cores são as da marca.
 */
export const DURACAO_LOGO = 2600;

const SEGMENTOS = [
  { d: 'M48.53 8.03 A42 42 0 0 0 22.59 18.18 L30.42 27.27 A30 30 0 0 1 48.95 20.02 Z', cor: '#5CC8F2', fundo: '#2E8FC0', ang: -112 },
  { d: 'M18.91 21.76 A42 42 0 0 0 8.08 47.44 L20.06 48.17 A30 30 0 0 1 27.79 29.83 Z', cor: '#6DD3F3', fundo: '#3A9CC4', ang: -150 },
  { d: 'M8.08 52.56 A42 42 0 0 0 18.91 78.24 L27.79 70.17 A30 30 0 0 1 20.06 51.83 Z', cor: '#82E3C6', fundo: '#3FAE8C', ang: 150 },
  { d: 'M22.59 81.82 A42 42 0 0 0 48.53 91.97 L48.95 79.98 A30 30 0 0 1 30.42 72.73 Z', cor: '#C8E88A', fundo: '#8DB252', ang: 112 },
];
const ARCO = 'M52 8.05 A42 42 0 0 1 52 91.95 L52 80.9 A24 31 0 0 0 52 19.1 Z';
const ESTRELA = '50,37 53.29,45.47 62.36,45.98 55.33,51.73 57.64,60.52 50,55.6 42.36,60.52 44.67,51.73 37.64,45.98 46.71,45.47';
const BRILHO = 'M0,-10 L2.2,-2.2 L10,0 L2.2,2.2 L0,10 L-2.2,2.2 L-10,0 L-2.2,-2.2 Z'; // brilho de 4 pontas
const GLINTS = [
  { x: 68, y: 15, t: 0.84, tam: 1 },
  { x: 90, y: 52, t: 0.9, tam: 0.75 },
  { x: 26, y: 20, t: 0.95, tam: 0.6 },
];
const FAISCAS = 8;
/** Profundidade do "3D": cada peça tem uma cópia mais escura um pouco abaixo. */
const PROF = 2.6;

function useIdSvg(prefixo: string) {
  return prefixo + useId().replace(/[^a-zA-Z0-9]/g, '');
}

/** Sobe passando um pouco do ponto e volta (efeito de encaixe). */
function voltaComSobra(t: number) {
  'worklet';
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
/** Progresso local de uma etapa: 0 antes de `ini`, 1 depois de `ini + dur`. */
function etapa(p: number, ini: number, dur: number) {
  'worklet';
  return Math.min(1, Math.max(0, (p - ini) / dur));
}

export function LogoAnimado({ tamanho }: { tamanho: number }) {
  const reduzido = useMovimentoReduzido();
  const p = useSharedValue(reduzido ? 1 : 0);
  const flutua = useSharedValue(0);

  useEffect(() => {
    if (reduzido) {
      p.value = 1;
      return;
    }
    p.value = 0;
    p.value = withTiming(1, { duration: DURACAO_LOGO, easing: Easing.linear });
    flutua.value = withDelay(
      DURACAO_LOGO,
      withRepeat(withSequence(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.sin) })), -1),
    );
  }, [reduzido, p, flutua]);

  const u = tamanho / 100; // 1 unidade do desenho em pontos
  const caixa = { width: tamanho, height: tamanho };

  const estiloTudo = useAnimatedStyle(() => ({ transform: [{ translateY: -5 * u * flutua.value }] }));
  const estiloSombra = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0.5, 0.8], [0, 0.1], Extrapolation.CLAMP) * (1 - 0.3 * flutua.value),
    transform: [{ scaleX: 1 - 0.12 * flutua.value }],
  }));

  return (
    <View style={{ width: tamanho, height: tamanho * 1.12, alignItems: 'center' }} accessible accessibilityLabel="Logo do Daily Hero">
      <Brilho p={p} tamanho={tamanho} />
      <Animated.View style={[caixa, estiloTudo]}>
        {SEGMENTOS.map((s, i) => (
          <Segmento key={s.d} p={p} i={i} u={u} caixa={caixa} />
        ))}
        <Arco p={p} caixa={caixa} />
        <Estrela p={p} u={u} caixa={caixa} />
        {Array.from({ length: FAISCAS }, (_, i) => (
          <Faisca key={i} p={p} i={i} u={u} />
        ))}
        {GLINTS.map((g, i) => (
          <Glint key={i} p={p} g={g} u={u} />
        ))}
      </Animated.View>
      <Animated.View style={[styles.sombra, { width: tamanho * 0.5, height: tamanho * 0.06, borderRadius: tamanho, marginTop: tamanho * 0.03 }, estiloSombra]} />
    </View>
  );
}

/** Luz suave atrás do logo: cresce no começo e fica "respirando". */
function Brilho({ p, tamanho }: { p: SharedValue<number>; tamanho: number }) {
  const id = useIdSvg('luz');
  const estilo = useAnimatedStyle(() => {
    const e = etapa(p.value, 0, 0.35);
    return { opacity: interpolate(p.value, [0, 0.3, 1], [0, 1, 0.75], Extrapolation.CLAMP), transform: [{ scale: 0.4 + 0.75 * voltaComSobra(e) }] };
  });
  const l = tamanho * 1.45;
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { width: l, height: l, left: (tamanho - l) / 2, top: (tamanho - l) / 2 }, estilo]}>
      <Svg width={l} height={l} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={id} cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#FFE58A" stopOpacity={0.55} />
            <Stop offset="45%" stopColor="#B9A6F5" stopOpacity={0.28} />
            <Stop offset="100%" stopColor="#B9A6F5" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Path d="M0 50 A50 50 0 1 0 100 50 A50 50 0 1 0 0 50 Z" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

function Segmento({ p, i, u, caixa }: { p: SharedValue<number>; i: number; u: number; caixa: { width: number; height: number } }) {
  const s = SEGMENTOS[i];
  const estilo = useAnimatedStyle(() => {
    const e = etapa(p.value, 0.1 + i * 0.075, 0.26);
    const v = voltaComSobra(e);
    const rad = (s.ang * Math.PI) / 180;
    const dist = (1 - v) * 70 * u;
    return {
      opacity: Math.min(1, e * 3),
      transform: [{ translateX: Math.cos(rad) * dist }, { translateY: Math.sin(rad) * dist }, { rotate: `${(1 - v) * -50}deg` }, { scale: 0.55 + 0.45 * v }],
    };
  });
  return (
    <Animated.View style={[styles.abs, caixa, estilo]}>
      <Svg width={caixa.width} height={caixa.height} viewBox="0 0 100 100">
        <Path d={s.d} fill={s.fundo} stroke={s.fundo} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(0 ${PROF})`} />
        <Path d={s.d} fill={s.cor} stroke={s.cor} strokeWidth={2.5} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

function Arco({ p, caixa }: { p: SharedValue<number>; caixa: { width: number; height: number } }) {
  const id = useIdSvg('arco');
  const idFundo = useIdSvg('arcoF');
  const estilo = useAnimatedStyle(() => {
    const e = etapa(p.value, 0.32, 0.3);
    const v = voltaComSobra(e);
    return { opacity: Math.min(1, e * 3), transform: [{ rotate: `${(1 - v) * -150}deg` }, { scale: 0.5 + 0.5 * v }] };
  });
  return (
    <Animated.View style={[styles.abs, caixa, estilo]}>
      <Svg width={caixa.width} height={caixa.height} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#3D6BF2" />
            <Stop offset="55%" stopColor="#7B5CF0" />
            <Stop offset="100%" stopColor="#C46BE6" />
          </LinearGradient>
          <LinearGradient id={idFundo} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#2546B8" />
            <Stop offset="100%" stopColor="#8A3FB0" />
          </LinearGradient>
        </Defs>
        <Path d={ARCO} fill={`url(#${idFundo})`} stroke={`url(#${idFundo})`} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(0 ${PROF})`} />
        <Path d={ARCO} fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth={2.5} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

function Estrela({ p, u, caixa }: { p: SharedValue<number>; u: number; caixa: { width: number; height: number } }) {
  const id = useIdSvg('estrela');
  const estilo = useAnimatedStyle(() => {
    const queda = etapa(p.value, 0.5, 0.2); // cai girando
    const quique = etapa(p.value, 0.7, 0.16); // amassa e volta
    const y = (1 - Math.pow(queda, 2)) * -95 * u;
    const amassa = queda >= 1 ? Math.sin(quique * Math.PI) : 0;
    return {
      opacity: Math.min(1, queda * 4),
      transform: [
        { translateY: y + amassa * 2.5 * u },
        { rotate: `${(1 - queda) * 300}deg` },
        { scaleX: (0.7 + 0.3 * queda) * (1 + 0.22 * amassa) },
        { scaleY: (0.7 + 0.3 * queda) * (1 - 0.2 * amassa) },
      ],
    };
  });
  return (
    <Animated.View style={[styles.abs, caixa, estilo]}>
      <Svg width={caixa.width} height={caixa.height} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFE45C" />
            <Stop offset="100%" stopColor="#FF980A" />
          </LinearGradient>
        </Defs>
        <Polygon points={ESTRELA} fill="#D86E00" stroke="#D86E00" strokeWidth={3} strokeLinejoin="round" transform={`translate(0 ${PROF * 0.8})`} />
        <Polygon points={ESTRELA} fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth={3} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

/** Faíscas que saem da estrela quando ela pousa. */
function Faisca({ p, i, u }: { p: SharedValue<number>; i: number; u: number }) {
  const ang = (i / FAISCAS) * Math.PI * 2 + 0.3;
  const estilo = useAnimatedStyle(() => {
    const e = etapa(p.value, 0.7, 0.28);
    const r = (8 + 34 * Math.sin((e * Math.PI) / 2)) * u;
    return {
      opacity: e > 0 && e < 1 ? 1 - e : 0,
      transform: [{ translateX: Math.cos(ang) * r }, { translateY: Math.sin(ang) * r }, { rotate: `${e * 180}deg` }, { scale: 1 - 0.5 * e }],
    };
  });
  const l = 9 * u * (i % 2 ? 0.8 : 1.1);
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: 50 * u - l / 2, top: 49 * u - l / 2, width: l, height: l }, estilo]}>
      <Svg width={l} height={l} viewBox="-10 -10 20 20">
        <Path d={BRILHO} fill={i % 3 === 0 ? '#FFFFFF' : '#FFD83D'} />
      </Svg>
    </Animated.View>
  );
}

/** Brilhos de 4 pontas que piscam no arco no fim da animação. */
function Glint({ p, g, u }: { p: SharedValue<number>; g: (typeof GLINTS)[number]; u: number }) {
  const estilo = useAnimatedStyle(() => {
    const e = etapa(p.value, g.t, 0.1);
    const s = Math.sin(e * Math.PI);
    return { opacity: s, transform: [{ scale: s * g.tam }, { rotate: `${e * 90}deg` }] };
  });
  const l = 14 * u;
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: g.x * u - l / 2, top: g.y * u - l / 2, width: l, height: l }, estilo]}>
      <Svg width={l} height={l} viewBox="-10 -10 20 20">
        <Path d={BRILHO} fill="#FFFFFF" />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  sombra: { backgroundColor: cores.texto },
});
