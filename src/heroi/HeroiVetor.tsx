import { memo, useEffect, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { duo } from '@/theme/tokens';

import { CORES_CABELO, PELES, ROUPAS, escurecer, type Aparencia, type Cabelo } from './aparencia';

/**
 * Herói em vetor, articulado como os personagens do Duolingo: cada parte do corpo é uma peça que gira
 * na sua articulação (ombro, cotovelo, quadril, pescoço). Pisca sozinho, respira parado, anda, acena,
 * comemora e segura objetos na mão. Desenho num quadro de 100 x 150 (pés em y = 148).
 *
 * Com "reduzir movimento": fica na pose, sem balançar nem piscar.
 */

export type Acao = 'parado' | 'andar' | 'acenar' | 'comemorar' | 'pose';
export const ACOES: Acao[] = ['parado', 'andar', 'acenar', 'comemorar', 'pose'];
export type Rosto = 'sorriso' | 'aberta' | 'o' | 'neutra' | 'feliz' | 'concentrado';
/** Ângulos das articulações, em graus. 0 = braço/perna para baixo. Positivo gira no sentido do relógio. */
export type Juntas = {
  bracoE: number;
  antebracoE: number;
  bracoD: number;
  antebracoD: number;
  pernaE: number;
  pernaD: number;
  cabeca: number;
  corpoY: number;
  pulo: number;
  capa: number;
};
/** Uma articulação que fica indo e voltando (ex.: escovar = antebraço balançando rápido). */
export type Oscila = { junta: keyof Juntas; amplitude: number; ms: number };

const ZERO: Juntas = { bracoE: 8, antebracoE: 0, bracoD: -8, antebracoD: 0, pernaE: 0, pernaD: 0, cabeca: 0, corpoY: 0, pulo: 0, capa: 4 };

/** Medidas do corpo (criança ou adulto) no quadro de 100 x 150. */
type Medidas = {
  quadril: number;
  perna: number;
  torso: [number, number];
  ombroY: number;
  pescoco: number;
  cabecaCy: number;
  cabecaEsc: number;
  braco: number;
  antebraco: number;
  largTorso: number;
};
const CRIANCA: Medidas = { quadril: 106, perna: 34, torso: [74, 110], ombroY: 80, pescoco: 76, cabecaCy: 44, cabecaEsc: 1, braco: 15, antebraco: 14, largTorso: 38 };
const ADULTO: Medidas = { quadril: 94, perna: 46, torso: [58, 98], ombroY: 64, pescoco: 60, cabecaCy: 34, cabecaEsc: 0.78, braco: 19, antebraco: 18, largTorso: 40 };

type Cores = { pele: string; peleSombra: string; cabelo: string; cabeloSombra: string; camisa: string; camisaSombra: string; capa: string; capaSombra: string };
function cores(a: Aparencia): Cores {
  const pele = PELES[a.pele];
  const cab = CORES_CABELO[a.corCabelo];
  const [camisa, camisaSombra] = ROUPAS[a.camisa];
  const [capa, capaSombra] = ROUPAS[a.capa];
  return { pele, peleSombra: escurecer(pele, 0.12), cabelo: cab, cabeloSombra: escurecer(cab, 0.22), camisa, camisaSombra, capa, capaSombra };
}

export const HeroiVetor = memo(function HeroiVetor({
  aparencia,
  tamanho,
  acao = 'parado',
  rosto,
  pose,
  oscila,
  costas = false,
  espelhar = false,
  adulto = false,
  semCapa = false,
  naMao,
  naMaoEsq,
  olhar = 0,
  estilo,
}: {
  aparencia: Aparencia;
  /** Largura em pontos (a altura é 1,5 vez). */
  tamanho: number;
  acao?: Acao;
  rosto?: Rosto;
  /** Para acao="pose": ângulos-alvo (o herói vai até eles com movimento suave). */
  pose?: Partial<Juntas>;
  oscila?: Oscila | null;
  /** Visto de costas (andando para o fundo, na casa). */
  costas?: boolean;
  /** Olhando para o outro lado. */
  espelhar?: boolean;
  adulto?: boolean;
  semCapa?: boolean;
  /** Objeto na mão direita (gira junto com o antebraço). Desenhe centrado em (0, 0), em unidades do quadro. */
  naMao?: ReactNode;
  naMaoEsq?: ReactNode;
  /** Pupilas olhando para o lado (-1 a 1). */
  olhar?: number;
  estilo?: StyleProp<ViewStyle>;
}) {
  const reduzido = useMovimentoReduzido();
  const s = tamanho / 100;
  const M = adulto ? ADULTO : CRIANCA;
  const C = cores(aparencia);
  const j = useJuntas(acao, pose, oscila ?? null, reduzido);
  const piscar = usePiscar(reduzido || acao === 'comemorar');
  const cara: Rosto = rosto ?? (acao === 'comemorar' ? 'feliz' : acao === 'acenar' ? 'aberta' : 'sorriso');
  const capa = !semCapa && !adulto;

  // --- estilos animados (cada peça gira em volta da sua articulação)
  const px = (v: number) => v * s;
  const origem = (x: number, y: number) => `${px(x)}px ${px(y)}px`;
  // (dentro das animações, só contas com números: funções comuns não rodam no fio da animação)
  const eRaiz = useAnimatedStyle(() => ({
    transform: [{ translateY: -j.pulo.value * s }, { scaleY: 1 - Math.max(0, -j.corpoY.value) * 0.004 }],
  }));
  const eCorpo = useAnimatedStyle(() => ({ transform: [{ translateY: j.corpoY.value * s }] }));
  const eCabeca = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.cabeca.value}deg` }] }));
  const eCapa = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.capa.value}deg` }] }));
  const ePernaE = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.pernaE.value}deg` }] }));
  const ePernaD = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.pernaD.value}deg` }] }));
  const eBracoE = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.bracoE.value}deg` }] }));
  const eAnteE = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.antebracoE.value}deg` }] }));
  const eBracoD = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.bracoD.value}deg` }] }));
  const eAnteD = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.antebracoD.value}deg` }] }));
  const ePiscar = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 - 0.9 * piscar.value }] }));

  const W = px(100);
  const H = px(150);
  const quadro = { position: 'absolute' as const, left: 0, top: 0, width: W, height: H };
  // Cada camada de desenho fica presa no canto (uma por cima da outra, nunca empilhadas).
  const svg = (filhos: ReactNode) => (
    <Svg width={W} height={H} viewBox="0 0 100 150" style={quadro}>
      {filhos}
    </Svg>
  );

  const ombroE = { x: 50 - M.largTorso / 2 + 2, y: M.ombroY };
  const ombroD = { x: 50 + M.largTorso / 2 - 2, y: M.ombroY };
  const cotovelo = (o: { x: number; y: number }) => ({ x: o.x, y: o.y + M.braco });
  const quadrilE = { x: 50 - 9, y: M.quadril };
  const quadrilD = { x: 50 + 9, y: M.quadril };

  const perna = (q: { x: number; y: number }, e: typeof ePernaE) => (
    <Animated.View style={[quadro, { transformOrigin: origem(q.x, q.y) }, e]}>
      {svg(
        <G>
          <Rect x={q.x - 6.5} y={q.y - 4} width={13} height={M.perna + 2} rx={6} fill={duo.calca} />
          <Path d={`M${q.x - 7.5} ${q.y + M.perna - 1} h13 a5 5 0 0 1 5 5 v2.5 a1.5 1.5 0 0 1 -1.5 1.5 h-17 a1.5 1.5 0 0 1 -1.5 -1.5 v-3 a4 4 0 0 1 2 -4.5 z`} fill={duo.sapato} />
          <Rect x={q.x - 8} y={q.y + M.perna + 6} width={19} height={2.5} rx={1.2} fill={duo.branco} />
        </G>,
      )}
    </Animated.View>
  );

  const braco = (o: { x: number; y: number }, eB: typeof eBracoE, eA: typeof eAnteE, mao: ReactNode) => {
    const c = cotovelo(o);
    return (
      <Animated.View style={[quadro, { transformOrigin: origem(o.x, o.y) }, eB]}>
        {svg(<Rect x={o.x - 5.5} y={o.y - 4} width={11} height={M.braco + 7} rx={5.5} fill={C.camisa} />)}
        <Animated.View style={[quadro, { transformOrigin: origem(c.x, c.y) }, eA]}>
          {svg(
            <G>
              <Rect x={c.x - 5} y={c.y - 4} width={10} height={M.antebraco + 4} rx={5} fill={C.pele} />
              <Circle cx={c.x} cy={c.y + M.antebraco} r={6} fill={C.pele} />
              <Circle cx={c.x + 1.5} cy={c.y + M.antebraco + 1.5} r={3} fill={C.peleSombra} opacity={0.5} />
            </G>,
          )}
          {mao ? (
            <View pointerEvents="none" style={[quadro]}>
              {svg(<G transform={`translate(${c.x} ${c.y + M.antebraco})`}>{mao}</G>)}
            </View>
          ) : null}
        </Animated.View>
      </Animated.View>
    );
  };

  const [t0, t1] = M.torso;
  const lt = M.largTorso;
  const torso = svg(
    <G>
      <Rect x={50 - 14} y={M.quadril - 8} width={28} height={12} rx={5} fill={duo.calca} />
      <Path d={`M${50 - lt / 2 + 3} ${t0} h${lt - 6} q6 0 6 8 l1 ${t1 - t0 - 16} q0 8 -8 8 h${-(lt - 4)} q-8 0 -8 -8 l1 ${-(t1 - t0 - 16)} q0 -8 6 -8 z`} fill={C.camisa} />
      <Path d={`M${50 + lt / 2 - 6} ${t0 + 4} q5 1 5 8 l1 ${t1 - t0 - 16} q0 7 -6 8 z`} fill={C.camisaSombra} />
      {!costas ? <Path d={estrela(50, t0 + (t1 - t0) * 0.42, 6.5)} fill={duo.amarelo} /> : null}
    </G>,
  );

  const capaDesenho = capa ? (
    <Animated.View style={[quadro, { transformOrigin: origem(50, t0 + 2) }, eCapa]}>
      {svg(
        <G>
          <Path
            d={`M${50 - lt / 2 + 2} ${t0 + 2} q${lt / 2 - 2} -5 ${lt - 4} 0 l7 ${t1 - t0 + 6} q-4 4 -8 0 q-5 4 -9.5 0 q-5 4 -9.5 0 q-5 4 -9.5 0 q-4 4 -8 0 z`}
            fill={costas ? C.capa : C.capaSombra}
          />
          {costas ? <Path d={`M${50 - 2} ${t0 + 4} l2 ${t1 - t0} q-3 3 -7 0 z`} fill={C.capaSombra} opacity={0.6} /> : null}
        </G>,
      )}
    </Animated.View>
  ) : null;

  const cabeca = (
    <Animated.View style={[quadro, { transformOrigin: origem(50, M.pescoco) }, eCabeca]}>
      <View style={[quadro, M.cabecaEsc !== 1 && { transform: [{ scale: M.cabecaEsc }], transformOrigin: origem(50, M.pescoco) }]}>
        {svg(<G transform={`translate(0 ${M.cabecaCy - 44})`}>{cabeloAtras(aparencia.cabelo, C, costas)}</G>)}
        {svg(
          <G transform={`translate(0 ${M.cabecaCy - 44})`}>
            <Rect x={45} y={66} width={10} height={10} rx={3} fill={C.peleSombra} />
            {!costas ? (
              <>
                <Ellipse cx={20} cy={48} rx={5} ry={6.5} fill={C.pele} />
                <Ellipse cx={82} cy={48} rx={5} ry={6.5} fill={C.pele} />
              </>
            ) : null}
            <Rect x={20} y={16} width={62} height={57} rx={27} fill={C.pele} />
            {!costas ? <Ellipse cx={74} cy={52} rx={7} ry={11} fill={C.peleSombra} opacity={0.55} /> : null}
          </G>,
        )}
        {!costas ? (
          <>
            {/* olhos (piscam) */}
            <Animated.View style={[quadro, { transformOrigin: origem(51, 46 + M.cabecaCy - 44) }, ePiscar]}>
              {svg(<G transform={`translate(${olhar * 2} ${M.cabecaCy - 44})`}>{olhos(cara)}</G>)}
            </Animated.View>
            {svg(
              <G transform={`translate(0 ${M.cabecaCy - 44})`}>
                <Ellipse cx={33} cy={58} rx={5} ry={3} fill={duo.bochecha} opacity={0.75} />
                <Ellipse cx={69} cy={58} rx={5} ry={3} fill={duo.bochecha} opacity={0.75} />
                {boca(cara)}
                {aparencia.oculos ? (
                  <G stroke={duo.tinta} strokeWidth={2.2} fill="none">
                    <Circle cx={41} cy={46} r={8.5} />
                    <Circle cx={61} cy={46} r={8.5} />
                    <Path d="M49.5 45 q1.5 -1.5 3 0" />
                  </G>
                ) : null}
              </G>,
            )}
          </>
        ) : null}
        {svg(<G transform={`translate(0 ${M.cabecaCy - 44})`}>{cabeloFrente(aparencia.cabelo, C, costas)}</G>)}
      </View>
    </Animated.View>
  );

  return (
    <View pointerEvents="none" style={[{ width: W, height: H }, estilo]}>
      <View style={[quadro, espelhar && { transform: [{ scaleX: -1 }] }]}>
        <Animated.View style={[quadro, { transformOrigin: origem(50, 148) }, eRaiz]}>
          {/* sombra no chão */}
          <View style={[quadro]}>{svg(<Ellipse cx={50} cy={148} rx={22} ry={3.5} fill={duo.tinta} opacity={0.12} />)}</View>
          {costas ? (
            <>
              {perna(quadrilE, ePernaE)}
              {perna(quadrilD, ePernaD)}
              <Animated.View style={[quadro, eCorpo]}>
                {braco(ombroE, eBracoE, eAnteE, naMaoEsq)}
                {braco(ombroD, eBracoD, eAnteD, naMao)}
                <View style={quadro}>{torso}</View>
                {cabeca}
                {capaDesenho}
              </Animated.View>
            </>
          ) : (
            <>
              <Animated.View style={[quadro, eCorpo]}>{capaDesenho}</Animated.View>
              {perna(quadrilE, ePernaE)}
              {perna(quadrilD, ePernaD)}
              <Animated.View style={[quadro, eCorpo]}>
                {braco(ombroE, eBracoE, eAnteE, naMaoEsq)}
                <View style={quadro}>{torso}</View>
                {cabeca}
                {braco(ombroD, eBracoD, eAnteD, naMao)}
              </Animated.View>
            </>
          )}
        </Animated.View>
      </View>
    </View>
  );
});

// ---------------------------------------------------------------- partes do rosto e cabelo
function olhos(cara: Rosto) {
  if (cara === 'feliz') {
    return (
      <G stroke={duo.tinta} strokeWidth={3} strokeLinecap="round" fill="none">
        <Path d="M35 47 q6 -7 12 0" />
        <Path d="M55 47 q6 -7 12 0" />
      </G>
    );
  }
  const pupila = cara === 'concentrado' ? 4 : 0;
  return (
    <G>
      <Ellipse cx={41} cy={46} rx={6.5} ry={8} fill={duo.branco} />
      <Ellipse cx={61} cy={46} rx={6.5} ry={8} fill={duo.branco} />
      <Ellipse cx={42.5} cy={47 + pupila} rx={4} ry={5} fill={duo.tinta} />
      <Ellipse cx={62.5} cy={47 + pupila} rx={4} ry={5} fill={duo.tinta} />
      <Circle cx={44} cy={45 + pupila} r={1.6} fill={duo.branco} />
      <Circle cx={64} cy={45 + pupila} r={1.6} fill={duo.branco} />
      <Path d="M35 35.5 q6 -3.5 11 -0.5" stroke={duo.tinta} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.85} />
      <Path d="M56 35 q6 -3 11 0.5" stroke={duo.tinta} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.85} />
    </G>
  );
}

function boca(cara: Rosto) {
  switch (cara) {
    case 'aberta':
    case 'feliz':
      return (
        <G>
          <Path d="M44 57 q7 1 14 0 q-1 9 -7 9 q-6 0 -7 -9 z" fill={duo.boca} />
          <Path d="M47 62.5 q4 2.5 8 0 q-1 3.5 -4 3.5 q-3 0 -4 -3.5 z" fill={duo.bochecha} />
        </G>
      );
    case 'o':
      return <Ellipse cx={51} cy={61} rx={3.5} ry={4.2} fill={duo.boca} />;
    case 'neutra':
    case 'concentrado':
      return <Path d="M46 60 h10" stroke={duo.boca} strokeWidth={2.6} strokeLinecap="round" />;
    default:
      return <Path d="M45 58.5 q6 5.5 12 0" stroke={duo.boca} strokeWidth={2.8} strokeLinecap="round" fill="none" />;
  }
}

function cabeloAtras(estiloCabelo: Cabelo, C: Cores, costas: boolean) {
  switch (estiloCabelo) {
    case 'cacheado':
      return (
        <G fill={C.cabelo}>
          {[
            [22, 30, 13], [36, 18, 14], [52, 13, 15], [68, 18, 14], [82, 30, 13], [86, 46, 11], [16, 46, 11],
          ].map(([x, y, r], i) => (
            <Circle key={i} cx={x} cy={y} r={r} />
          ))}
          {costas ? <Rect x={18} y={24} width={66} height={46} rx={24} /> : null}
        </G>
      );
    case 'longo':
      return <Path d="M17 40 q0 -26 34 -26 q34 0 34 26 v38 q0 8 -8 8 h-52 q-8 0 -8 -8 z" fill={C.cabeloSombra} />;
    case 'rabo':
      return (
        <G>
          <Path d="M78 36 q18 4 14 30 q-3 14 -10 18 q4 -16 -6 -30 z" fill={C.cabeloSombra} />
          <Circle cx={80} cy={36} r={5} fill={duo.vermelho} />
        </G>
      );
    default:
      return costas ? <Rect x={19} y={14} width={64} height={52} rx={26} fill={C.cabelo} /> : null;
  }
}

function cabeloFrente(estiloCabelo: Cabelo, C: Cores, costas: boolean) {
  if (costas) {
    // de costas, o cabelo cobre a cabeça toda
    return (
      <G>
        <Rect x={19} y={14} width={64} height={estiloCabelo === 'longo' ? 70 : 50} rx={27} fill={C.cabelo} />
        <Path d="M30 22 q20 -10 40 0" stroke={C.cabeloSombra} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
      </G>
    );
  }
  switch (estiloCabelo) {
    case 'cacheado':
      return (
        <G fill={C.cabelo}>
          {[
            [28, 24, 9], [40, 18, 10], [53, 16, 10], [66, 19, 10], [76, 27, 8],
          ].map(([x, y, r], i) => (
            <Circle key={i} cx={x} cy={y} r={r} />
          ))}
          <Circle cx={40} cy={16} r={3} fill={C.cabeloSombra} />
          <Circle cx={64} cy={17} r={3} fill={C.cabeloSombra} />
        </G>
      );
    case 'longo':
      return (
        <G>
          <Path d="M19 42 q-1 -28 32 -28 q33 0 32 28 q-14 -2 -22 -14 q-8 10 -30 10 q-6 0 -12 4 z" fill={C.cabelo} />
          <Path d="M19 42 q0 20 4 34 q-8 -6 -8 -24 z" fill={C.cabelo} />
          <Path d="M83 42 q0 20 -4 34 q8 -6 8 -24 z" fill={C.cabelo} />
        </G>
      );
    case 'rabo':
      return <Path d="M19 40 q-1 -26 32 -26 q33 0 32 26 q-12 -4 -18 -12 q-10 9 -46 12 z" fill={C.cabelo} />;
    case 'espetado':
      return (
        <G>
          <Path d="M18 38 l4 -16 l7 6 l3 -14 l8 9 l5 -13 l7 11 l6 -11 l5 13 l8 -8 l2 13 l7 -4 l-2 14 q-12 -6 -30 -6 q-18 0 -30 6 z" fill={C.cabelo} />
        </G>
      );
    default:
      return (
        <G>
          <Path d="M18 40 q-2 -27 33 -27 q34 0 33 27 q-6 -6 -12 -7 q-3 6 -9 6 q2 -5 0 -9 q-8 8 -20 8 q3 -4 2 -8 q-10 6 -27 10 z" fill={C.cabelo} />
          <Path d="M34 18 q14 -6 30 -1" stroke={C.cabeloSombra} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.5} />
        </G>
      );
  }
}

function estrela(cx: number, cy: number, r: number) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)} `;
  }
  return d + 'Z';
}
export { estrela as caminhoEstrela };

// ---------------------------------------------------------------- animação das articulações
function useJuntas(acao: Acao, pose: Partial<Juntas> | undefined, oscila: Oscila | null, reduzido: boolean) {
  const bracoE = useSharedValue(ZERO.bracoE);
  const antebracoE = useSharedValue(ZERO.antebracoE);
  const bracoD = useSharedValue(ZERO.bracoD);
  const antebracoD = useSharedValue(ZERO.antebracoD);
  const pernaE = useSharedValue(0);
  const pernaD = useSharedValue(0);
  const cabeca = useSharedValue(0);
  const corpoY = useSharedValue(0);
  const pulo = useSharedValue(0);
  const capa = useSharedValue(ZERO.capa);
  const j = { bracoE, antebracoE, bracoD, antebracoD, pernaE, pernaD, cabeca, corpoY, pulo, capa };
  const chavePose = JSON.stringify(pose ?? {});
  const chaveOscila = oscila ? `${oscila.junta}:${oscila.amplitude}:${oscila.ms}` : '';

  useEffect(() => {
    const todas = Object.values(j) as SharedValue<number>[];
    todas.forEach((v) => cancelAnimation(v));
    const ir = (v: SharedValue<number>, alvo: number, ms = 260) => {
      v.value = reduzido ? alvo : withTiming(alvo, { duration: ms, easing: Easing.out(Easing.quad) });
    };
    const vaiVolta = (v: SharedValue<number>, a: number, b: number, ms: number, atraso = 0) => {
      if (reduzido) {
        v.value = (a + b) / 2;
        return;
      }
      // chega rápido no começo do movimento e depois fica indo e voltando
      v.value = withSequence(
        withTiming(a, { duration: Math.min(ms, 240), easing: Easing.out(Easing.quad) }),
        withDelay(atraso, withRepeat(withSequence(withTiming(b, { duration: ms, easing: Easing.inOut(Easing.sin) }), withTiming(a, { duration: ms, easing: Easing.inOut(Easing.sin) })), -1)),
      );
    };
    const alvo = { ...ZERO, ...(pose ?? {}) };

    if (acao === 'parado') {
      (Object.keys(ZERO) as (keyof Juntas)[]).forEach((k) => ir(j[k], ZERO[k]));
      vaiVolta(corpoY, -1.4, 0, 1300);
      vaiVolta(bracoE, 10, 6, 1300);
      vaiVolta(bracoD, -10, -6, 1300);
      vaiVolta(cabeca, 2, -1, 2100);
      vaiVolta(capa, 7, 2, 1500);
    } else if (acao === 'andar') {
      const ms = 260;
      ir(pulo, 0);
      vaiVolta(pernaE, 26, -26, ms);
      vaiVolta(pernaD, -26, 26, ms);
      // braços balançam, a não ser que a pose peça segurar algo (ex.: levar o prato andando)
      if (pose?.bracoE !== undefined) ir(bracoE, pose.bracoE);
      else vaiVolta(bracoE, -28, 28, ms);
      if (pose?.bracoD !== undefined) ir(bracoD, pose.bracoD);
      else vaiVolta(bracoD, 28, -28, ms);
      ir(antebracoE, pose?.antebracoE ?? -18);
      ir(antebracoD, pose?.antebracoD ?? 18);
      vaiVolta(corpoY, -3, 0, ms / 2);
      vaiVolta(cabeca, -3, 3, ms);
      vaiVolta(capa, 18, 10, ms);
    } else if (acao === 'acenar') {
      ir(pernaE, 0);
      ir(pernaD, 0);
      ir(pulo, 0);
      ir(bracoE, 8);
      ir(antebracoE, 0);
      ir(bracoD, -140, 300);
      vaiVolta(antebracoD, -28, 22, 240);
      vaiVolta(cabeca, -6, -2, 600);
      vaiVolta(corpoY, -1.5, 0, 600);
      ir(capa, 6);
    } else if (acao === 'comemorar') {
      ir(bracoE, 150, 200);
      ir(bracoD, -150, 200);
      ir(antebracoE, 12);
      ir(antebracoD, -12);
      if (reduzido) {
        pulo.value = 10;
      } else {
        pulo.value = withRepeat(
          withSequence(
            withTiming(0, { duration: 120 }),
            withTiming(24, { duration: 260, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 240, easing: Easing.in(Easing.quad) }),
          ),
          -1,
        );
        corpoY.value = withRepeat(withSequence(withTiming(-3, { duration: 120 }), withTiming(0, { duration: 260 }), withTiming(0, { duration: 240 })), -1);
        pernaE.value = withRepeat(withSequence(withTiming(0, { duration: 120 }), withTiming(14, { duration: 260 }), withTiming(0, { duration: 240 })), -1);
        pernaD.value = withRepeat(withSequence(withTiming(0, { duration: 120 }), withTiming(-14, { duration: 260 }), withTiming(0, { duration: 240 })), -1);
        capa.value = withRepeat(withSequence(withTiming(4, { duration: 120 }), withTiming(30, { duration: 260 }), withTiming(8, { duration: 240 })), -1);
      }
      ir(cabeca, 0);
    } else {
      // pose: vai suave até os ângulos pedidos (com uma "molinha" no fim) e respira de leve
      (Object.keys(alvo) as (keyof Juntas)[]).forEach((k) => {
        if (k === 'corpoY') return;
        j[k].value = reduzido ? alvo[k] : withSpring(alvo[k], { damping: 14, stiffness: 140 });
      });
      vaiVolta(corpoY, alvo.corpoY - 1.2, alvo.corpoY, 1300);
    }

    if (oscila && !reduzido) {
      const base = alvo[oscila.junta];
      const v = j[oscila.junta];
      v.value = withSequence(
        withSpring(base, { damping: 14, stiffness: 140 }),
        withRepeat(withSequence(withTiming(base + oscila.amplitude, { duration: oscila.ms }), withTiming(base - oscila.amplitude, { duration: oscila.ms })), -1),
      );
    }
    return () => todas.forEach((v) => cancelAnimation(v));
  }, [acao, chavePose, chaveOscila, reduzido]); // eslint-disable-line react-hooks/exhaustive-deps

  return j;
}

function usePiscar(parar: boolean) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (parar) {
      p.value = 0;
      return;
    }
    p.value = withRepeat(withSequence(withDelay(2600 + Math.random() * 1600, withTiming(1, { duration: 70 })), withTiming(0, { duration: 90 })), -1);
    return () => cancelAnimation(p);
  }, [parar, p]);
  return p;
}
