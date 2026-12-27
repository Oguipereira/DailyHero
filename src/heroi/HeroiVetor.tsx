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

import { CORES_CABELO, PELES, ROUPAS, clarear, escurecer, type Aparencia, type Cabelo } from './aparencia';

/**
 * Herói em vetor, no jeito dos desenhos animados (cartoon): cabeça grande, olhos grandes com pálpebras,
 * sobrancelhas que mostram a emoção, mãos de luvinha e corpo que amassa e estica quando pula.
 *
 * Cada parte do corpo é uma peça que gira na sua articulação (ombro, cotovelo, quadril, pescoço).
 * Ele pisca sozinho (às vezes duas vezes), olha para os lados quando está parado, respira, anda
 * quicando, acena com a mão aberta, comemora pulando e segura objetos na mão.
 * O cabelo e a capa balançam um pouquinho atrasados (como um tecido de verdade).
 * Desenho num quadro de 100 x 150 (pés em y = 148).
 *
 * Com "reduzir movimento": fica na pose, sem balançar, piscar nem pular.
 */

export type Acao = 'parado' | 'andar' | 'acenar' | 'comemorar' | 'pose';
export const ACOES: Acao[] = ['parado', 'andar', 'acenar', 'comemorar', 'pose'];
export type Rosto = 'sorriso' | 'aberta' | 'o' | 'neutra' | 'feliz' | 'concentrado' | 'surpreso' | 'orgulhoso' | 'triste';
export const ROSTOS: Rosto[] = ['sorriso', 'aberta', 'feliz', 'surpreso', 'concentrado', 'orgulhoso', 'o', 'neutra', 'triste'];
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
  /** Amassa (negativo) e estica (positivo) o corpo todo, a partir dos pés. */
  estica: number;
  /** Sobe (negativo) ou desce as sobrancelhas. */
  sobrancelha: number;
  /** Balanço do rabo de cavalo, em graus. */
  cabelo: number;
};
/** Uma articulação que fica indo e voltando (ex.: escovar = antebraço balançando rápido). */
export type Oscila = { junta: keyof Juntas; amplitude: number; ms: number };

const ZERO: Juntas = {
  bracoE: 8,
  antebracoE: 0,
  bracoD: -8,
  antebracoD: 0,
  pernaE: 0,
  pernaD: 0,
  cabeca: 0,
  corpoY: 0,
  pulo: 0,
  capa: 4,
  estica: 0,
  sobrancelha: 0,
  cabelo: 0,
};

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

type Cores = {
  pele: string;
  peleSombra: string;
  peleContorno: string;
  cabelo: string;
  cabeloSombra: string;
  cabeloBrilho: string;
  sobrancelha: string;
  camisa: string;
  camisaSombra: string;
  camisaBrilho: string;
  capa: string;
  capaSombra: string;
  calcaSombra: string;
};
function cores(a: Aparencia): Cores {
  const pele = PELES[a.pele];
  const cab = CORES_CABELO[a.corCabelo];
  const [camisa, camisaSombra] = ROUPAS[a.camisa];
  const [capa, capaSombra] = ROUPAS[a.capa];
  return {
    pele,
    peleSombra: escurecer(pele, 0.13),
    peleContorno: escurecer(pele, 0.24),
    cabelo: cab,
    cabeloSombra: escurecer(cab, 0.22),
    cabeloBrilho: clarear(cab, 0.3),
    sobrancelha: escurecer(cab, 0.32),
    camisa,
    camisaSombra,
    camisaBrilho: clarear(camisa, 0.28),
    capa,
    capaSombra,
    calcaSombra: escurecer(duo.calca, 0.2),
  };
}

// ---------------------------------------------------------------- rosto (posições no quadro da criança)
const OLHO_X = [39, 61] as const;
const OLHO_Y = 45;
const OLHO_RX = 7.6;
const OLHO_RY = 9.6;

type JeitoOlho = { fechado?: boolean; esc: number; pupila: number; dy: number; palpebra: number };
const OLHOS: Record<Rosto, JeitoOlho> = {
  sorriso: { esc: 1, pupila: 1, dy: 0, palpebra: 0 },
  aberta: { esc: 1.05, pupila: 1, dy: 0, palpebra: 0 },
  feliz: { fechado: true, esc: 1, pupila: 1, dy: 0, palpebra: 0 },
  surpreso: { esc: 1.16, pupila: 0.7, dy: 0, palpebra: 0 },
  concentrado: { esc: 1, pupila: 1, dy: 2.4, palpebra: 0.34 },
  orgulhoso: { esc: 1, pupila: 1, dy: 0, palpebra: 0.46 },
  o: { esc: 1.1, pupila: 0.85, dy: 0, palpebra: 0 },
  neutra: { esc: 1, pupila: 1, dy: 0.6, palpebra: 0.2 },
  triste: { esc: 1, pupila: 1, dy: 1.8, palpebra: 0.3 },
};

/** Sobrancelha esquerda e direita de cada jeito de rosto. */
const SOBRANCELHAS: Record<Rosto, [string, string]> = {
  sorriso: ['M31 31 Q38 26.5 45 29.5', 'M55 29.5 Q62 26.5 69 31'],
  aberta: ['M31 28 Q38 23 45 26.5', 'M55 26.5 Q62 23 69 28'],
  feliz: ['M31 29 Q38 23.5 45 27.5', 'M55 27.5 Q62 23.5 69 29'],
  surpreso: ['M31 25.5 Q38 19.5 45 23.5', 'M55 23.5 Q62 19.5 69 25.5'],
  concentrado: ['M31 28.5 Q39 28 45.5 32.5', 'M54.5 32.5 Q61 28 69 28.5'],
  orgulhoso: ['M31 30 Q38 27.5 45 29.5', 'M55 27 Q62 22 69 25.5'],
  o: ['M31 27 Q38 22.5 45 25.5', 'M55 25.5 Q62 22.5 69 27'],
  neutra: ['M31 30.5 Q38 29 45 30', 'M55 30 Q62 29 69 30.5'],
  triste: ['M31 31.5 Q38 31 45 26.5', 'M55 26.5 Q62 31 69 31.5'],
};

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
  congelado = false,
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
  /** Pupilas olhando para o lado (-1 a 1). Com 0, ele olha em volta sozinho quando está parado. */
  olhar?: number;
  /** Desenho parado, sem respirar nem piscar (miniaturas, tirinha). */
  congelado?: boolean;
  estilo?: StyleProp<ViewStyle>;
}) {
  const reduzido = useMovimentoReduzido() || congelado;
  const s = tamanho / 100;
  const M = adulto ? ADULTO : CRIANCA;
  const C = cores(aparencia);
  const cara: Rosto = rosto ?? (acao === 'comemorar' ? 'feliz' : acao === 'acenar' ? 'aberta' : 'sorriso');
  const jeito = OLHOS[cara];
  const j = useJuntas(acao, pose, oscila ?? null, reduzido);
  const piscar = usePiscar(reduzido || jeito.fechado === true || acao === 'comemorar');
  const olharV = useOlhar(olhar, acao, reduzido);
  const capa = !semCapa && !adulto;
  const maoAberta = acao === 'acenar' && !costas;
  const dyC = M.cabecaCy - 44;

  // --- estilos animados (cada peça gira em volta da sua articulação)
  const px = (v: number) => v * s;
  const origem = (x: number, y: number) => `${px(x)}px ${px(y)}px`;
  // (dentro das animações, só contas com números: funções comuns não rodam no fio da animação)
  const eRaiz = useAnimatedStyle(() => ({
    transform: [{ translateY: -j.pulo.value * s }, { scaleX: 1 - j.estica.value * 0.6 }, { scaleY: 1 + j.estica.value }],
  }));
  const eSombra = useAnimatedStyle(() => ({
    transform: [{ scaleX: Math.max(0.45, 1 - j.pulo.value / 60) }],
    opacity: Math.max(0.35, 1 - j.pulo.value / 50),
  }));
  const eCorpo = useAnimatedStyle(() => ({ transform: [{ translateY: j.corpoY.value * s }] }));
  const eCabeca = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.cabeca.value}deg` }] }));
  const eCapa = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.capa.value}deg` }] }));
  const eRabo = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.cabelo.value}deg` }] }));
  const ePernaE = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.pernaE.value}deg` }] }));
  const ePernaD = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.pernaD.value}deg` }] }));
  const eBracoE = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.bracoE.value}deg` }] }));
  const eAnteE = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.antebracoE.value}deg` }] }));
  const eBracoD = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.bracoD.value}deg` }] }));
  const eAnteD = useAnimatedStyle(() => ({ transform: [{ rotate: `${j.antebracoD.value}deg` }] }));
  const basePalpebra = jeito.palpebra;
  const ePalpebra = useAnimatedStyle(() => ({ transform: [{ scaleY: Math.max(basePalpebra, piscar.value) }] }));
  const ePupilas = useAnimatedStyle(() => ({ transform: [{ translateX: olharV.value * 2.3 * s }] }));
  const eSobrancelha = useAnimatedStyle(() => ({ transform: [{ translateY: j.sobrancelha.value * s }] }));

  const W = px(100);
  const H = px(150);
  const quadro = { position: 'absolute' as const, left: 0, top: 0, width: W, height: H };
  // Cada camada de desenho fica presa no canto (uma por cima da outra, nunca empilhadas).
  const svg = (filhos: ReactNode) => (
    <Svg width={W} height={H} viewBox="0 0 100 150" style={quadro}>
      {filhos}
    </Svg>
  );
  const naCabeca = (filhos: ReactNode) => svg(<G transform={`translate(0 ${dyC})`}>{filhos}</G>);

  const ombroE = { x: 50 - M.largTorso / 2 + 2, y: M.ombroY };
  const ombroD = { x: 50 + M.largTorso / 2 - 2, y: M.ombroY };
  const cotovelo = (o: { x: number; y: number }) => ({ x: o.x, y: o.y + M.braco });
  const quadrilE = { x: 50 - 9, y: M.quadril };
  const quadrilD = { x: 50 + 9, y: M.quadril };

  // ---- pernas: calça, meia e tênis gordinho
  const perna = (q: { x: number; y: number }, e: typeof ePernaE, lado: 1 | -1) => (
    <Animated.View style={[quadro, { transformOrigin: origem(q.x, q.y) }, e]}>
      {svg(
        <G>
          <Rect x={q.x - 6.5} y={q.y - 5} width={13} height={M.perna - 2} rx={6.5} fill={duo.calca} />
          <Rect x={q.x + (lado === 1 ? 1.5 : -6.5)} y={q.y - 2} width={5} height={M.perna - 7} rx={2.5} fill={C.calcaSombra} opacity={0.55} />
          <Rect x={q.x - 5.5} y={q.y + M.perna - 9} width={11} height={6} rx={2} fill={duo.branco} />
          <Rect x={q.x - 9} y={q.y + M.perna - 5} width={18} height={11} rx={5.5} fill={duo.sapato} />
          <Ellipse cx={q.x - 3.5} cy={q.y + M.perna - 2} rx={3.2} ry={1.6} fill={duo.branco} opacity={0.28} />
          <Rect x={q.x - 9.5} y={q.y + M.perna + 4} width={19} height={3.4} rx={1.7} fill={duo.branco} />
        </G>,
      )}
    </Animated.View>
  );

  // ---- braços: manga, braço fininho e mão de luvinha (ou aberta, acenando)
  const mao = (c: { x: number; y: number }, lado: 1 | -1, aberta: boolean) => {
    const my = c.y + M.antebraco + 1;
    if (aberta) {
      return (
        <G>
          <G stroke={C.peleContorno} strokeWidth={1.1}>
            <Ellipse cx={c.x - 4} cy={my + 5.5} rx={2.3} ry={4} fill={C.pele} transform={`rotate(14 ${c.x - 4} ${my + 5.5})`} />
            <Ellipse cx={c.x} cy={my + 7} rx={2.3} ry={4.3} fill={C.pele} />
            <Ellipse cx={c.x + 4} cy={my + 5.5} rx={2.3} ry={4} fill={C.pele} transform={`rotate(-14 ${c.x + 4} ${my + 5.5})`} />
            <Ellipse cx={c.x + 6.4} cy={my - 1} rx={2.3} ry={3.6} fill={C.pele} transform={`rotate(-50 ${c.x + 6.4} ${my - 1})`} />
            <Circle cx={c.x} cy={my + 0.5} r={6} fill={C.pele} />
          </G>
          <Ellipse cx={c.x - 1} cy={my + 1.5} rx={3} ry={2.6} fill={C.peleSombra} opacity={0.45} />
        </G>
      );
    }
    return (
      <G>
        <G stroke={C.peleContorno} strokeWidth={1.1}>
          {!costas ? <Ellipse cx={c.x + lado * 4.6} cy={my - 1.6} rx={2.5} ry={3.3} fill={C.pele} transform={`rotate(${lado * -28} ${c.x + lado * 4.6} ${my - 1.6})`} /> : null}
          <Circle cx={c.x} cy={my} r={5.8} fill={C.pele} />
        </G>
        <Circle cx={c.x - lado * 1.6} cy={my + 1.6} r={3} fill={C.peleSombra} opacity={0.45} />
      </G>
    );
  };

  const braco = (o: { x: number; y: number }, eB: typeof eBracoE, eA: typeof eAnteE, objeto: ReactNode, lado: 1 | -1, aberta: boolean) => {
    const c = cotovelo(o);
    return (
      <Animated.View style={[quadro, { transformOrigin: origem(o.x, o.y) }, eB]}>
        {svg(
          <G>
            <Rect x={o.x - 4.2} y={o.y} width={8.4} height={M.braco + 3} rx={4.2} fill={C.pele} />
            <Path d={`M${o.x - 6.2} ${o.y - 5} Q${o.x} ${o.y - 9.5} ${o.x + 6.2} ${o.y - 5} L${o.x + 7.2} ${o.y + 8.5} Q${o.x} ${o.y + 11.5} ${o.x - 7.2} ${o.y + 8.5} Z`} fill={C.camisa} />
            <Path d={`M${o.x + lado * -1} ${o.y - 6} Q${o.x - lado * 6} ${o.y - 5} ${o.x - lado * 7.2} ${o.y + 8.5} Q${o.x - lado * 3} ${o.y + 10.8} ${o.x - lado * 1} ${o.y + 10.6} Z`} fill={C.camisaSombra} opacity={0.6} />
          </G>,
        )}
        <Animated.View style={[quadro, { transformOrigin: origem(c.x, c.y) }, eA]}>
          {svg(
            <G>
              <Rect x={c.x - 4} y={c.y - 4} width={8} height={M.antebraco + 4} rx={4} fill={C.pele} stroke={C.peleContorno} strokeWidth={1.1} />
              {mao(c, lado, aberta)}
            </G>,
          )}
          {objeto ? (
            <View pointerEvents="none" style={[quadro]}>
              {svg(<G transform={`translate(${c.x} ${c.y + M.antebraco})`}>{objeto}</G>)}
            </View>
          ) : null}
        </Animated.View>
      </Animated.View>
    );
  };

  // ---- tronco: camiseta com a estrela de herói e bermuda
  const [t0, t1] = M.torso;
  const lt = M.largTorso;
  const l = 50 - lt / 2;
  const r = 50 + lt / 2;
  const torso = svg(
    <G>
      <Rect x={l + 3} y={t1 - 11} width={lt - 6} height={17} rx={7} fill={duo.calca} />
      <Path
        d={`M${l + 5} ${t0} Q50 ${t0 - 3} ${r - 5} ${t0} Q${r + 1} ${t0 + 1} ${r + 1} ${t0 + 9} L${r + 3} ${t1 - 7} Q${r + 3} ${t1} ${r - 4} ${t1} L${l + 4} ${t1} Q${l - 3} ${t1} ${l - 3} ${t1 - 7} L${l - 1} ${t0 + 9} Q${l - 1} ${t0 + 1} ${l + 5} ${t0} Z`}
        fill={C.camisa}
      />
      <Path d={`M${r - 6} ${t0 + 2} Q${r + 1} ${t0 + 2} ${r + 1} ${t0 + 9} L${r + 3} ${t1 - 7} Q${r + 3} ${t1} ${r - 4} ${t1} L${r - 11} ${t1} Q${r - 4} ${t1 - 14} ${r - 6} ${t0 + 2} Z`} fill={C.camisaSombra} />
      <Path d={`M${l + 2} ${t0 + 7} Q${l + 3} ${t0 + 3} ${l + 8} ${t0 + 2}`} stroke={C.camisaBrilho} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.8} />
      {!costas ? (
        <G>
          <Path d={`M${50 - 7.5} ${t0 + 0.5} Q50 ${t0 + 7.5} ${50 + 7.5} ${t0 + 0.5}`} stroke={C.camisaSombra} strokeWidth={3} strokeLinecap="round" fill="none" />
          <Path d={estrela(51, t0 + (t1 - t0) * 0.47 + 1.2, 8.5)} fill={duo.amareloEscuro} />
          <Path d={estrela(50, t0 + (t1 - t0) * 0.47, 8.5)} fill={duo.amarelo} />
          <Path d={estrela(48.6, t0 + (t1 - t0) * 0.47 - 1.6, 2.4)} fill={duo.branco} opacity={0.55} />
          {capa ? (
            <G>
              <Circle cx={50 - 11.5} cy={t0 + 3} r={3.4} fill={C.capa} />
              <Circle cx={50 + 11.5} cy={t0 + 3} r={3.4} fill={C.capa} />
              <Circle cx={50 - 12.4} cy={t0 + 2} r={1.1} fill={duo.branco} opacity={0.6} />
              <Circle cx={50 + 10.6} cy={t0 + 2} r={1.1} fill={duo.branco} opacity={0.6} />
            </G>
          ) : null}
        </G>
      ) : null}
    </G>,
  );

  // ---- capa (balança atrasada, como pano)
  const capaDesenho = capa ? (
    <Animated.View style={[quadro, { transformOrigin: origem(50, t0 + 2) }, eCapa]}>
      {svg(
        <G>
          <Path
            d={`M${l + 4} ${t0 + 1} Q50 ${t0 - 3} ${r - 4} ${t0 + 1} L${r + 11} ${t1 + 19} Q${r + 5} ${t1 + 25} ${50 + lt / 4 + 1} ${t1 + 21} Q50 ${t1 + 26} ${50 - lt / 4 - 1} ${t1 + 21} Q${l - 5} ${t1 + 25} ${l - 11} ${t1 + 19} Z`}
            fill={costas ? C.capa : C.capaSombra}
          />
          {costas ? (
            <G stroke={C.capaSombra} strokeWidth={2.6} strokeLinecap="round" opacity={0.55}>
              <Path d={`M45 ${t0 + 8} L40 ${t1 + 18}`} />
              <Path d={`M55 ${t0 + 8} L60 ${t1 + 18}`} />
            </G>
          ) : null}
        </G>,
      )}
    </Animated.View>
  ) : null;

  // ---- cabeça (frente): pele, olhos, pupilas, pálpebras, sobrancelhas, cabelo
  const ox = OLHO_X;
  const erx = OLHO_RX * jeito.esc;
  const ery = OLHO_RY * jeito.esc;
  const topoPalpebra = OLHO_Y - ery - 1.2;

  const cabecaFrente = (
    <>
      {naCabeca(
        <G>
          <Rect x={44} y={66} width={12} height={14} rx={4} fill={C.peleSombra} />
          <Ellipse cx={14.5} cy={47} rx={5.5} ry={7} fill={C.pele} />
          <Ellipse cx={85.5} cy={47} rx={5.5} ry={7} fill={C.peleSombra} />
          <Ellipse cx={15} cy={47.5} rx={2.4} ry={3.6} fill={C.peleSombra} opacity={0.7} />
          <Path d={CAMINHO_CABECA} fill={C.pele} />
          <Path d="M77 17 C84 25 86 33 86 41 C86 62 73 76 50 76 C66 70 78 58 78 41 C78 31 78 24 77 17 Z" fill={C.peleSombra} opacity={0.6} />
          <Ellipse cx={30} cy={57.5} rx={5.4} ry={3.3} fill={duo.bochecha} opacity={0.6} />
          <Ellipse cx={70} cy={57.5} rx={5.4} ry={3.3} fill={duo.bochecha} opacity={0.6} />
          <Ellipse cx={50.5} cy={54} rx={3.3} ry={2.4} fill={C.peleSombra} />
          {boca(cara)}
          {jeito.fechado ? (
            <G stroke={duo.tinta} strokeWidth={3.2} strokeLinecap="round" fill="none">
              <Path d="M32 47.5 Q39 39 46 47.5" />
              <Path d="M54 47.5 Q61 39 68 47.5" />
            </G>
          ) : (
            <G>
              <Ellipse cx={ox[0]} cy={OLHO_Y} rx={erx} ry={ery} fill={duo.branco} />
              <Ellipse cx={ox[1]} cy={OLHO_Y} rx={erx} ry={ery} fill={duo.branco} />
            </G>
          )}
        </G>,
      )}
      {!jeito.fechado ? (
        <>
          <Animated.View style={[quadro, ePupilas]}>
            {naCabeca(
              <G>
                {ox.map((x) => (
                  <G key={x}>
                    <Ellipse cx={x + 0.4} cy={OLHO_Y + 0.6 + jeito.dy} rx={4.7 * jeito.pupila} ry={5.9 * jeito.pupila} fill={duo.tinta} />
                    <Circle cx={x + 2.4} cy={OLHO_Y - 1.8 + jeito.dy} r={1.9 * Math.max(0.8, jeito.pupila)} fill={duo.branco} />
                    <Circle cx={x - 1.2} cy={OLHO_Y + 3 + jeito.dy} r={0.9} fill={duo.branco} opacity={0.8} />
                  </G>
                ))}
              </G>,
            )}
          </Animated.View>
          <Animated.View style={[quadro, { transformOrigin: origem(50, topoPalpebra + dyC) }, ePalpebra]}>
            {naCabeca(
              <G>
                {ox.map((x) => (
                  <G key={x}>
                    <Ellipse cx={x} cy={OLHO_Y} rx={erx + 1.3} ry={ery + 1.2} fill={C.pele} />
                    <Path
                      d={`M${x - erx - 1.3} ${OLHO_Y} A${erx + 1.3} ${ery + 1.2} 0 0 0 ${x + erx + 1.3} ${OLHO_Y} A${erx + 1.3} ${ery - 1.4} 0 0 1 ${x - erx - 1.3} ${OLHO_Y} Z`}
                      fill={duo.tinta}
                    />
                  </G>
                ))}
              </G>,
            )}
          </Animated.View>
        </>
      ) : null}
      {naCabeca(
        <G>
          {cabeloFrente(aparencia.cabelo, C)}
          {aparencia.oculos ? (
            <G stroke={duo.tinta} strokeWidth={2.3} fill="none">
              <Circle cx={ox[0]} cy={OLHO_Y} r={10.5} />
              <Circle cx={ox[1]} cy={OLHO_Y} r={10.5} />
              <Path d="M49.5 44 q0.5 -2 1 0" />
              <Path d="M28.5 43 L17 41" />
              <Path d="M71.5 43 L83 41" />
            </G>
          ) : null}
        </G>,
      )}
      <Animated.View style={[quadro, eSobrancelha]}>
        {naCabeca(
          <G stroke={C.sobrancelha} strokeWidth={3.6} strokeLinecap="round" fill="none">
            <Path d={SOBRANCELHAS[cara][0]} />
            <Path d={SOBRANCELHAS[cara][1]} />
          </G>,
        )}
      </Animated.View>
    </>
  );

  // cabelo que fica atrás do corpo (cabelo longo, cachos de trás, rabo de cavalo)
  const raboDeCavalo = aparencia.cabelo === 'rabo' ? (
    <Animated.View style={[quadro, { transformOrigin: origem(costas ? 50 : 80, 22 + dyC) }, eRabo]}>
      {naCabeca(costas ? RABO_COSTAS(C) : RABO_FRENTE(C))}
    </Animated.View>
  ) : null;

  const cabecaAtras = (
    <Animated.View style={[quadro, { transformOrigin: origem(50, M.pescoco) }, eCabeca]}>
      <View style={[quadro, M.cabecaEsc !== 1 && { transform: [{ scale: M.cabecaEsc }], transformOrigin: origem(50, M.pescoco) }]}>
        {raboDeCavalo}
        {naCabeca(cabeloAtras(aparencia.cabelo, C))}
      </View>
    </Animated.View>
  );

  const cabecaDeCostas = (
    <Animated.View style={[quadro, { transformOrigin: origem(50, M.pescoco) }, eCabeca]}>
      <View style={[quadro, M.cabecaEsc !== 1 && { transform: [{ scale: M.cabecaEsc }], transformOrigin: origem(50, M.pescoco) }]}>
        {naCabeca(
          <G>
            <Rect x={44} y={66} width={12} height={14} rx={4} fill={C.peleSombra} />
            <Ellipse cx={14.5} cy={47} rx={5.5} ry={7} fill={C.pele} />
            <Ellipse cx={85.5} cy={47} rx={5.5} ry={7} fill={C.pele} />
            <Path d={CAMINHO_CABECA} fill={C.pele} />
            {cabeloCostas(aparencia.cabelo, C)}
          </G>,
        )}
        {raboDeCavalo}
      </View>
    </Animated.View>
  );

  const cabeca = (
    <Animated.View style={[quadro, { transformOrigin: origem(50, M.pescoco) }, eCabeca]}>
      <View style={[quadro, M.cabecaEsc !== 1 && { transform: [{ scale: M.cabecaEsc }], transformOrigin: origem(50, M.pescoco) }]}>{cabecaFrente}</View>
    </Animated.View>
  );

  return (
    <View pointerEvents="none" style={[{ width: W, height: H }, estilo]}>
      <View style={[quadro, espelhar && { transform: [{ scaleX: -1 }] }]}>
        {/* sombra no chão (fica no chão quando ele pula, e diminui) */}
        <Animated.View style={[quadro, { transformOrigin: origem(50, 148) }, eSombra]}>
          {svg(<Ellipse cx={50} cy={148} rx={23} ry={3.8} fill={duo.tinta} opacity={0.13} />)}
        </Animated.View>
        <Animated.View style={[quadro, { transformOrigin: origem(50, 148) }, eRaiz]}>
          {costas ? (
            <>
              {perna(quadrilE, ePernaE, 1)}
              {perna(quadrilD, ePernaD, -1)}
              <Animated.View style={[quadro, eCorpo]}>
                {braco(ombroE, eBracoE, eAnteE, naMaoEsq, 1, false)}
                {braco(ombroD, eBracoD, eAnteD, naMao, -1, false)}
                <View style={quadro}>{torso}</View>
                {cabecaDeCostas}
                {capaDesenho}
              </Animated.View>
            </>
          ) : (
            <>
              <Animated.View style={[quadro, eCorpo]}>
                {capaDesenho}
                {cabecaAtras}
              </Animated.View>
              {perna(quadrilE, ePernaE, 1)}
              {perna(quadrilD, ePernaD, -1)}
              <Animated.View style={[quadro, eCorpo]}>
                {braco(ombroE, eBracoE, eAnteE, naMaoEsq, 1, false)}
                <View style={quadro}>{torso}</View>
                {cabeca}
                {braco(ombroD, eBracoD, eAnteD, naMao, -1, maoAberta)}
              </Animated.View>
            </>
          )}
        </Animated.View>
      </View>
    </View>
  );
});

// ---------------------------------------------------------------- partes do rosto e cabelo
const CAMINHO_CABECA = 'M50 8 C74 8 86 20 86 41 C86 62 73 76 50 76 C27 76 14 62 14 41 C14 20 26 8 50 8 Z';

function boca(cara: Rosto) {
  switch (cara) {
    case 'aberta':
      return (
        <G>
          <Path d="M41.5 57.5 Q50 59.5 58.5 57.5 Q57.5 68 50 68 Q42.5 68 41.5 57.5 Z" fill={duo.bocaFundo} />
          <Path d="M42.6 58.4 Q50 60.2 57.4 58.4 L57 61 Q50 62.4 43 61 Z" fill={duo.branco} />
          <Path d="M45 65.2 Q50 61.6 55 65.2 Q53.4 68 50 68 Q46.6 68 45 65.2 Z" fill={duo.lingua} />
        </G>
      );
    case 'feliz':
      return (
        <G>
          <Path d="M39 56.5 Q50 59.5 61 56.5 Q59.5 71 50 71 Q40.5 71 39 56.5 Z" fill={duo.bocaFundo} />
          <Path d="M40.4 57.5 Q50 60.3 59.6 57.5 L59.2 60.6 Q50 62.6 40.8 60.6 Z" fill={duo.branco} />
          <Path d="M43.5 67 Q50 62 56.5 67 Q54.5 71 50 71 Q45.5 71 43.5 67 Z" fill={duo.lingua} />
        </G>
      );
    case 'o':
      return (
        <G>
          <Ellipse cx={50} cy={62} rx={4.3} ry={5.2} fill={duo.bocaFundo} />
          <Ellipse cx={50} cy={64.6} rx={2.6} ry={1.8} fill={duo.lingua} />
        </G>
      );
    case 'surpreso':
      return (
        <G>
          <Ellipse cx={50} cy={62.5} rx={5.4} ry={6.6} fill={duo.bocaFundo} />
          <Ellipse cx={50} cy={66} rx={3.4} ry={2.4} fill={duo.lingua} />
        </G>
      );
    case 'concentrado':
      return (
        <G>
          <Ellipse cx={56.4} cy={62.6} rx={2.8} ry={3.2} fill={duo.lingua} />
          <Path d="M44 61 Q49.5 60 55.5 61.4" stroke={duo.boca} strokeWidth={2.8} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'orgulhoso':
      return <Path d="M43 60.5 Q51 64.5 58 57.5" stroke={duo.boca} strokeWidth={3} strokeLinecap="round" fill="none" />;
    case 'neutra':
      return <Path d="M45 61 Q50 61.8 55 61" stroke={duo.boca} strokeWidth={2.8} strokeLinecap="round" fill="none" />;
    case 'triste':
      return <Path d="M44.5 63.5 Q50 59.5 55.5 63.5" stroke={duo.boca} strokeWidth={2.8} strokeLinecap="round" fill="none" />;
    default:
      return (
        <G>
          <Path d="M42.5 58.5 Q50 66.5 57.5 58.5" stroke={duo.boca} strokeWidth={3.2} strokeLinecap="round" fill="none" />
          <Path d="M41 57.2 q1.4 1.6 1.2 3" stroke={duo.boca} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.5} />
          <Path d="M59 57.2 q-1.4 1.6 -1.2 3" stroke={duo.boca} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.5} />
        </G>
      );
  }
}

/** Brilho do cabelo (um "risco" de luz em cima). */
function brilho(C: Cores, d = 'M28 14 Q44 5 62 9 Q44 9.5 31 18 Z') {
  return <Path d={d} fill={C.cabeloBrilho} opacity={0.9} />;
}

function cabeloAtras(estiloCabelo: Cabelo, C: Cores) {
  switch (estiloCabelo) {
    case 'cacheado':
      return (
        <G fill={C.cabeloSombra}>
          {[
            [13, 38, 12], [21, 20, 14], [37, 9, 15], [63, 9, 15], [79, 20, 14], [87, 38, 12], [89, 54, 9], [11, 54, 9],
          ].map(([x, y, rr], i) => (
            <Circle key={i} cx={x} cy={y} r={rr} />
          ))}
        </G>
      );
    case 'longo':
      return <Path d="M13 40 C13 14 30 4 50 4 C70 4 87 14 87 40 L89 90 Q89 99 80 99 L20 99 Q11 99 11 90 Z" fill={C.cabeloSombra} />;
    default:
      return null;
  }
}

const RABO_FRENTE = (C: Cores) => (
  <G>
    <Path d="M78 19 C97 16 104 40 97 60 C94 70 87 77 82 79 C89 64 88 47 75 33 Z" fill={C.cabeloSombra} />
    <Path d="M84 26 C93 30 96 42 94 52" stroke={C.cabelo} strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.8} />
    <Circle cx={80} cy={23} r={4.6} fill={duo.vermelho} />
    <Circle cx={78.8} cy={21.8} r={1.4} fill={duo.branco} opacity={0.6} />
  </G>
);

const RABO_COSTAS = (C: Cores) => (
  <G>
    <Path d="M43 24 C40 40 42 58 50 70 C58 58 60 40 57 24 Z" fill={C.cabeloSombra} />
    <Path d="M50 30 C49 42 49 52 50 62" stroke={C.cabelo} strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.8} />
    <Circle cx={50} cy={23} r={5} fill={duo.vermelho} />
  </G>
);

function cabeloFrente(estiloCabelo: Cabelo, C: Cores) {
  switch (estiloCabelo) {
    case 'cacheado':
      return (
        <G>
          <G fill={C.cabelo}>
            {[
              [15, 40, 7], [22, 30, 9], [31, 20, 10], [43, 14, 11], [57, 14, 11], [69, 20, 10], [78, 30, 9], [85, 40, 7],
            ].map(([x, y, rr], i) => (
              <Circle key={i} cx={x} cy={y} r={rr} />
            ))}
          </G>
          <Circle cx={40} cy={10} r={3.2} fill={C.cabeloBrilho} />
          <Circle cx={55} cy={9.5} r={2.4} fill={C.cabeloBrilho} />
          <Circle cx={28} cy={16} r={2} fill={C.cabeloBrilho} />
        </G>
      );
    case 'longo':
      return (
        <G fill={C.cabelo}>
          <Path d="M12 48 C9 20 27 3 50 3 C74 3 91 20 88 48 C85 38 81 31 76 27 C68 24 62 18 59 11 C53 22 38 29 20 32 C17 36 14 42 12 48 Z" />
          <Path d="M12 40 C10 58 12 74 17 88 C22 81 23 70 22 56 C21 50 20 45 18 40 Z" />
          <Path d="M88 40 C90 58 88 74 83 88 C78 81 77 70 78 56 C79 50 80 45 82 40 Z" />
          {brilho(C, 'M24 16 Q38 6 54 7 Q40 10 27 20 Z')}
        </G>
      );
    case 'rabo':
      return (
        <G>
          <Path d="M12 43 C10 20 27 3 51 3 C75 3 91 19 88 43 C85 35 80 30 74 27 C64 30 52 28 44 22 C38 28 28 32 16 37 Z" fill={C.cabelo} />
          {brilho(C)}
        </G>
      );
    case 'espetado':
      return (
        <G>
          <Path
            d="M12 44 C11 34 12 26 15 20 L9 11 L22 13 L24 3 L35 10 L42 -1 L50 8 L59 -1 L65 9 L76 3 L78 14 L91 11 L86 22 C89 28 90 36 88 44 L84 44 C82 36 78 30 72 27 C62 31 40 31 28 27 C22 30 18 36 16 44 Z"
            fill={C.cabelo}
          />
          {brilho(C, 'M30 15 Q44 9 60 12 Q44 13 33 19 Z')}
        </G>
      );
    default:
      return (
        <G>
          <Path d="M46 6 C44 -1 49 -5 56 -4 C52 -2 51 1 53 5 Z M54 6 C55 0 60 -2 65 0 C61 1 59 3 59 7 Z" fill={C.cabelo} />
          <Path d="M12 46 C10 22 26 3 51 3 C76 3 91 20 88 46 L84 46 C83 38 80 31 75 27 C68 31 58 32 50 29 C44 33 32 34 24 30 C21 35 18 40 16 46 Z" fill={C.cabelo} />
          <Path d="M24 30 C30 33 40 33 48 29.5 C42 34 32 35.5 24 30 Z" fill={C.cabeloSombra} opacity={0.5} />
          {brilho(C)}
        </G>
      );
  }
}

function cabeloCostas(estiloCabelo: Cabelo, C: Cores) {
  switch (estiloCabelo) {
    case 'cacheado':
      return (
        <G>
          <G fill={C.cabeloSombra}>
            {[
              [13, 38, 12], [21, 20, 14], [37, 9, 15], [63, 9, 15], [79, 20, 14], [87, 38, 12], [86, 56, 11], [14, 56, 11], [50, 30, 26], [34, 60, 11], [66, 60, 11],
            ].map(([x, y, rr], i) => (
              <Circle key={i} cx={x} cy={y} r={rr} />
            ))}
          </G>
          <G fill={C.cabelo}>
            {[
              [30, 22, 10], [50, 16, 12], [70, 22, 10], [40, 42, 11], [60, 42, 11], [50, 58, 9],
            ].map(([x, y, rr], i) => (
              <Circle key={i} cx={x} cy={y} r={rr} />
            ))}
          </G>
        </G>
      );
    case 'longo':
      return (
        <G>
          <Path d="M12 44 C10 18 27 3 50 3 C73 3 90 18 88 44 L89 92 Q89 100 80 100 L20 100 Q11 100 11 92 Z" fill={C.cabelo} />
          <Path d="M50 8 L50 96" stroke={C.cabeloSombra} strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
          <Path d="M34 30 C32 50 33 72 36 94 M66 30 C68 50 67 72 64 94" stroke={C.cabeloSombra} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.45} />
          {brilho(C, 'M26 16 Q42 6 58 8 Q42 10 29 20 Z')}
        </G>
      );
    case 'espetado':
      return (
        <G>
          <Path d="M12 44 C11 34 12 26 15 20 L9 11 L22 13 L24 3 L35 10 L42 -1 L50 8 L59 -1 L65 9 L76 3 L78 14 L91 11 L86 22 C89 28 90 36 88 44 C88 56 84 64 78 68 Q50 74 22 68 C16 64 12 56 12 44 Z" fill={C.cabelo} />
          {brilho(C, 'M30 15 Q44 9 60 12 Q44 13 33 19 Z')}
        </G>
      );
    default:
      return (
        <G>
          <Path d="M12 44 C10 20 27 3 50 3 C73 3 90 20 88 44 C88 56 84 64 78 68 Q50 74 22 68 C16 64 12 56 12 44 Z" fill={C.cabelo} />
          <Path d="M44 30 q6 -6 12 0 q-6 4 -12 0" fill={C.cabeloSombra} opacity={0.5} />
          {brilho(C, 'M26 16 Q42 6 58 8 Q42 10 29 20 Z')}
        </G>
      );
  }
}

function estrela(cx: number, cy: number, r: number) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.47 : r;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)} `;
  }
  return d + 'Z';
}
export { estrela as caminhoEstrela };

// ---------------------------------------------------------------- animação das articulações
type Passo = [alvo: number, ms: number, curva?: 'sai' | 'entra' | 'suave'];
const CURVAS = { sai: Easing.out(Easing.quad), entra: Easing.in(Easing.quad), suave: Easing.inOut(Easing.sin) };

/** Uma sequência de passos que se repete para sempre (todas as juntas usam o mesmo tempo total, para ficarem juntas). */
function ciclo(v: SharedValue<number>, passos: Passo[]) {
  v.value = withRepeat(withSequence(...passos.map(([a, ms, c]) => withTiming(a, { duration: ms, easing: CURVAS[c ?? 'suave'] }))), -1);
}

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
  const estica = useSharedValue(0);
  const sobrancelha = useSharedValue(0);
  const cabelo = useSharedValue(0);
  const j: Record<keyof Juntas, SharedValue<number>> = { bracoE, antebracoE, bracoD, antebracoD, pernaE, pernaD, cabeca, corpoY, pulo, capa, estica, sobrancelha, cabelo };
  const chavePose = JSON.stringify(pose ?? {});
  const chaveOscila = oscila ? `${oscila.junta}:${oscila.amplitude}:${oscila.ms}` : '';

  useEffect(() => {
    const todas = Object.values(j);
    todas.forEach((v) => cancelAnimation(v));
    const ir = (v: SharedValue<number>, alvo: number, ms = 260) => {
      v.value = reduzido ? alvo : withTiming(alvo, { duration: ms, easing: Easing.out(Easing.quad) });
    };
    const mola = (v: SharedValue<number>, alvo: number, firmeza = 150, amortece = 11) => {
      v.value = reduzido ? alvo : withSpring(alvo, { damping: amortece, stiffness: firmeza });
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
      // respira: o peito sobe, o corpo estica de leve, a cabeça acompanha um pouco depois
      vaiVolta(corpoY, -1.3, 0, 1400);
      vaiVolta(estica, 0.014, -0.004, 1400);
      vaiVolta(bracoE, 11, 6, 1400);
      vaiVolta(bracoD, -11, -6, 1400);
      vaiVolta(cabeca, 2.5, -1.5, 2300, 200);
      vaiVolta(capa, 7, 2, 1600, 150);
      vaiVolta(cabelo, 3, -2, 1400, 220);
    } else if (acao === 'andar') {
      const ms = 260;
      ir(pulo, 0);
      ir(sobrancelha, 0);
      vaiVolta(pernaE, 28, -28, ms);
      vaiVolta(pernaD, -28, 28, ms);
      // braços balançam, a não ser que a pose peça segurar algo (ex.: levar o prato andando)
      if (pose?.bracoE !== undefined) ir(bracoE, pose.bracoE);
      else vaiVolta(bracoE, -30, 30, ms);
      if (pose?.bracoD !== undefined) ir(bracoD, pose.bracoD);
      else vaiVolta(bracoD, 30, -30, ms);
      ir(antebracoE, pose?.antebracoE ?? -20);
      ir(antebracoD, pose?.antebracoD ?? 20);
      // quica a cada passo: em cima estica, embaixo amassa
      vaiVolta(corpoY, -3.2, 0.4, ms / 2);
      vaiVolta(estica, 0.035, -0.03, ms / 2);
      vaiVolta(cabeca, -3, 3, ms);
      vaiVolta(capa, 22, 11, ms, 60);
      vaiVolta(cabelo, 8, -8, ms, 80);
    } else if (acao === 'acenar') {
      ir(pernaE, 0);
      ir(pernaD, 0);
      ir(pulo, 0);
      ir(bracoE, 12);
      ir(antebracoE, -8);
      if (reduzido) {
        bracoD.value = -145;
        antebracoD.value = -6;
        sobrancelha.value = -2.5;
      } else {
        // prepara (abaixa um pouco), levanta o braço com molinha e balança a mão
        estica.value = withSequence(withTiming(-0.05, { duration: 110 }), withSpring(0, { damping: 8, stiffness: 170 }));
        bracoD.value = withSequence(withTiming(-20, { duration: 110 }), withSpring(-148, { damping: 9, stiffness: 160 }));
        antebracoD.value = withDelay(
          260,
          withRepeat(withSequence(withTiming(-32, { duration: 220, easing: Easing.inOut(Easing.sin) }), withTiming(22, { duration: 220, easing: Easing.inOut(Easing.sin) })), -1, true),
        );
        sobrancelha.value = withSequence(withTiming(-3.2, { duration: 180 }), withRepeat(withSequence(withTiming(-1.8, { duration: 440 }), withTiming(-3.2, { duration: 440 })), -1));
        vaiVolta(cabeca, -7, -3, 440);
        vaiVolta(corpoY, -1.6, 0, 440);
        vaiVolta(cabelo, -6, 4, 440, 100);
      }
      ir(capa, 8);
    } else if (acao === 'comemorar') {
      ir(cabeca, 0);
      // (braços bem abertos, em "V": com a cabeça grande, braço reto para cima ficaria escondido atrás dela)
      if (reduzido) {
        pulo.value = 10;
        bracoE.value = 112;
        antebracoE.value = 28;
        bracoD.value = -112;
        antebracoD.value = -28;
        sobrancelha.value = -3;
      } else {
        // pulo de desenho animado: agacha (amassa), sobe esticado, encolhe as pernas lá em cima,
        // cai, amassa ao tocar o chão e volta. Tudo no mesmo tempo total (1 segundo).
        sobrancelha.value = withTiming(-3, { duration: 160 });
        ciclo(pulo, [[0, 150], [26, 260, 'sai'], [0, 230, 'entra'], [0, 260], [0, 100]]);
        ciclo(estica, [[-0.14, 150, 'sai'], [0.12, 90, 'sai'], [0, 170], [0.07, 230, 'entra'], [-0.11, 70, 'sai'], [0.02, 110], [0, 80], [0, 100]]);
        ciclo(corpoY, [[2.4, 150, 'sai'], [-2, 260], [0, 230], [1.6, 70], [0, 190], [0, 100]]);
        ciclo(bracoE, [[98, 150, 'sai'], [120, 260, 'sai'], [112, 230], [104, 260], [98, 100]]);
        ciclo(bracoD, [[-98, 150, 'sai'], [-120, 260, 'sai'], [-112, 230], [-104, 260], [-98, 100]]);
        ciclo(antebracoE, [[18, 150], [36, 260, 'sai'], [28, 230], [22, 260], [18, 100]]);
        ciclo(antebracoD, [[-18, 150], [-36, 260, 'sai'], [-28, 230], [-22, 260], [-18, 100]]);
        ciclo(pernaE, [[0, 150], [18, 260, 'sai'], [0, 230], [0, 260], [0, 100]]);
        ciclo(pernaD, [[0, 150], [-18, 260, 'sai'], [0, 230], [0, 260], [0, 100]]);
        ciclo(capa, [[4, 150], [34, 260, 'sai'], [14, 230], [8, 260], [5, 100]]);
        ciclo(cabelo, [[-4, 150], [-12, 260], [9, 230], [-3, 260], [0, 100]]);
        ciclo(cabeca, [[2, 150], [-4, 260], [3, 230], [0, 260], [0, 100]]);
      }
    } else {
      // pose: vai suave até os ângulos pedidos (com uma "molinha" no fim) e respira de leve
      (Object.keys(alvo) as (keyof Juntas)[]).forEach((k) => {
        if (k === 'corpoY' || k === 'estica') return;
        j[k].value = reduzido ? alvo[k] : withSpring(alvo[k], { damping: 13, stiffness: 140 });
      });
      vaiVolta(corpoY, alvo.corpoY - 1.2, alvo.corpoY, 1300);
      if (alvo.estica !== 0) mola(estica, alvo.estica);
      else vaiVolta(estica, 0.01, -0.004, 1300);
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

/** Pisca sozinho; de vez em quando pisca duas vezes seguidas (fica mais vivo). */
function usePiscar(parar: boolean) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (parar) {
      cancelAnimation(p);
      p.value = 0;
      return;
    }
    const fecha = () => withSequence(withTiming(1, { duration: 70 }), withTiming(0, { duration: 100 }));
    p.value = withRepeat(
      withSequence(withDelay(2400 + Math.random() * 1400, fecha()), withDelay(3200 + Math.random() * 1200, fecha()), withDelay(120, fecha())),
      -1,
    );
    return () => cancelAnimation(p);
  }, [parar, p]);
  return p;
}

/** Para onde as pupilas olham. Parado e sem direção pedida, ele olha em volta de vez em quando. */
function useOlhar(olhar: number, acao: Acao, reduzido: boolean) {
  const v = useSharedValue(olhar);
  useEffect(() => {
    cancelAnimation(v);
    if (reduzido || olhar !== 0 || acao !== 'parado') {
      v.value = reduzido ? olhar : withTiming(olhar, { duration: 200 });
      return;
    }
    v.value = withRepeat(
      withSequence(
        withDelay(2600, withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) })),
        withDelay(900, withTiming(0, { duration: 220 })),
        withDelay(3000, withTiming(-0.8, { duration: 220, easing: Easing.out(Easing.quad) })),
        withDelay(700, withTiming(0, { duration: 220 })),
      ),
      -1,
    );
    return () => cancelAnimation(v);
  }, [olhar, acao, reduzido, v]);
  return v;
}
