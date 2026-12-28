import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { duo } from '@/theme/tokens';

import { caminhoEstrela } from './HeroiVetor';
import type { ObjetoId } from './objetosIds';

/**
 * Objetos das tarefas e da casa em vetor (cores chapadas, formas redondas, uma sombra por objeto).
 * Unidades: as mesmas do herói (o herói tem 100 de largura e 150 de altura). Cada objeto é desenhado
 * centrado em (0, 0); `meio` diz até onde ele vai para cada lado (para a caixa do desenho).
 */
export type { ObjetoId } from './objetosIds';

const AZUL = duo.azul;
const S = duo.sombraChapada;

export const OBJETOS: Record<ObjetoId, { meio: number; desenho: (cor?: string) => ReactNode; nome: string }> = {
  escova: {
    meio: 16,
    nome: 'escova',
    desenho: () => (
      <G>
        <Rect x={-14} y={-2.5} width={22} height={5} rx={2.5} fill={AZUL} />
        <Rect x={-14} y={0.5} width={22} height={2} rx={1} fill={duo.azulEscuro} />
        <Rect x={6} y={-3.5} width={9} height={4} rx={1.5} fill={duo.branco} />
        <Path d="M7 -3.5 v-3 M9.5 -3.5 v-3 M12 -3.5 v-3 M14 -3.5 v-3" stroke={duo.cinzaEscuro} strokeWidth={1.4} strokeLinecap="round" />
      </G>
    ),
  },
  escovaPasta: {
    meio: 16,
    nome: 'escova',
    desenho: () => (
      <G>
        {OBJETOS.escova.desenho()}
        <Path d="M6.5 -7 q2 -3.5 4 -1 q2 -3 4 0 q1 2 -1 2.5 h-6 q-2 0 -1 -1.5 z" fill={duo.branco} />
        <Path d="M8 -7.5 q2 -1 4 0" stroke={duo.azul} strokeWidth={1.2} fill="none" />
      </G>
    ),
  },
  pasta: {
    meio: 16,
    nome: 'pasta de dente',
    desenho: () => (
      <G>
        <Path d="M-13 -5 h20 l5 3 v4 l-5 3 h-20 q-2 0 -2 -2 v-6 q0 -2 2 -2 z" fill={duo.branco} />
        <Rect x={-13} y={-5} width={9} height={10} rx={2} fill={duo.vermelho} />
        <Rect x={12} y={-2.5} width={4} height={5} rx={1} fill={duo.vermelho} />
        <Path d="M-2 -3.5 h8" stroke={duo.cinza} strokeWidth={1.5} strokeLinecap="round" />
      </G>
    ),
  },
  copo: {
    meio: 12,
    nome: 'copo',
    desenho: () => (
      <G>
        <Path d="M-8 -10 h16 l-2 20 q0 1.5 -1.5 1.5 h-9 q-1.5 0 -1.5 -1.5 z" fill={duo.aguaClara} />
        <Path d="M-6.5 -2 h13 l-1.3 12 q0 1 -1 1 h-8.4 q-1 0 -1 -1 z" fill={duo.agua} />
        <Path d="M-5 -8 l1 14" stroke={duo.branco} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      </G>
    ),
  },
  sabonete: {
    meio: 12,
    nome: 'sabonete',
    desenho: () => (
      <G>
        <Rect x={-10} y={-6} width={20} height={12} rx={6} fill={duo.rosa} />
        <Rect x={-10} y={0} width={20} height={6} rx={3} fill={duo.rosaEscuro} />
        <Ellipse cx={-3} cy={-2.5} rx={4} ry={1.6} fill={duo.branco} opacity={0.6} />
      </G>
    ),
  },
  toalha: {
    meio: 16,
    nome: 'toalha',
    desenho: (cor = duo.laranja) => (
      <G>
        <Rect x={-12} y={-14} width={24} height={28} rx={5} fill={cor} />
        <Rect x={-12} y={6} width={24} height={4} fill={duo.branco} opacity={0.75} />
        <Rect x={-12} y={-14} width={7} height={28} rx={3} fill={S} />
      </G>
    ),
  },
  chuveiro: {
    meio: 22,
    nome: 'chuveiro',
    desenho: () => (
      <G>
        <Path d="M-18 -20 h18 q6 0 6 6 v6" stroke={duo.cinzaEscuro} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Path d="M-6 -8 h24 q0 8 -12 8 q-12 0 -12 -8 z" fill={duo.cinzaEscuro} />
        <Path d="M-4 -8 h20" stroke={duo.cinza} strokeWidth={2} />
      </G>
    ),
  },
  pia: {
    meio: 34,
    nome: 'pia',
    desenho: () => (
      <G>
        <Rect x={-22} y={-34} width={44} height={30} rx={8} fill={duo.vidro} />
        <Rect x={-19} y={-31} width={38} height={24} rx={6} fill={duo.vidroClaro} />
        <Path d="M-14 -27 l10 16" stroke={duo.branco} strokeWidth={3} strokeLinecap="round" />
        <Rect x={-28} y={0} width={56} height={10} rx={5} fill={duo.branco} />
        <Path d="M-18 4 h36 q0 10 -18 10 q-18 0 -18 -10 z" fill={duo.cinza} />
        <Rect x={-8} y={14} width={16} height={20} rx={3} fill={duo.branco} />
        <Path d="M0 0 v-6 h6" stroke={duo.cinzaEscuro} strokeWidth={3} fill="none" strokeLinecap="round" />
      </G>
    ),
  },
  vaso: {
    meio: 24,
    nome: 'vaso',
    desenho: () => (
      <G>
        <Rect x={-6} y={-24} width={26} height={20} rx={5} fill={duo.branco} />
        <Rect x={10} y={-22} width={6} height={3} rx={1.5} fill={duo.cinzaEscuro} />
        <Path d="M-18 -4 h34 q0 16 -17 16 q-17 0 -17 -16 z" fill={duo.branco} />
        <Ellipse cx={-1} cy={-4} rx={17} ry={4} fill={duo.cinza} />
        <Ellipse cx={-1} cy={-4} rx={12} ry={2.6} fill={duo.aguaClara} />
        <Rect x={-9} y={10} width={16} height={12} rx={3} fill={duo.cinza} />
      </G>
    ),
  },
  cama: {
    meio: 44,
    nome: 'cama',
    desenho: () => (
      <G>
        <Rect x={-42} y={-24} width={10} height={40} rx={4} fill={duo.anil} />
        <Rect x={-40} y={-4} width={82} height={14} rx={6} fill={duo.branco} />
        <Path d="M-14 -6 q10 -6 22 -2 q12 -6 34 2 v14 h-56 z" fill={duo.azul} />
        <Rect x={-40} y={8} width={82} height={8} rx={4} fill={duo.cama} />
        <Rect x={-38} y={16} width={6} height={8} fill={duo.madeiraFunda} />
        <Rect x={34} y={16} width={6} height={8} fill={duo.madeiraFunda} />
      </G>
    ),
  },
  camaArrumada: {
    meio: 44,
    nome: 'cama',
    desenho: () => (
      <G>
        <Rect x={-42} y={-24} width={10} height={40} rx={4} fill={duo.anil} />
        <Rect x={-40} y={-4} width={82} height={14} rx={6} fill={duo.branco} />
        <Rect x={-16} y={-6} width={58} height={14} rx={5} fill={duo.azul} />
        <Rect x={-16} y={-6} width={58} height={4} rx={2} fill={duo.azulEscuro} />
        <Rect x={-40} y={8} width={82} height={8} rx={4} fill={duo.cama} />
        <Rect x={-38} y={16} width={6} height={8} fill={duo.madeiraFunda} />
        <Rect x={34} y={16} width={6} height={8} fill={duo.madeiraFunda} />
      </G>
    ),
  },
  travesseiro: {
    meio: 16,
    nome: 'travesseiro',
    desenho: () => (
      <G>
        <Path d="M-14 -6 q14 -6 28 0 q4 6 0 12 q-14 6 -28 0 q-4 -6 0 -12 z" fill={duo.branco} />
        <Path d="M-12 4 q12 4 24 0" stroke={duo.cinza} strokeWidth={2} fill="none" />
      </G>
    ),
  },
  camiseta: {
    meio: 16,
    nome: 'camiseta',
    desenho: (cor = duo.verde) => (
      <G>
        <Path d="M-6 -12 q6 4 12 0 l9 4 l4 8 l-6 3 l-2 -3 v14 h-22 v-14 l-2 3 l-6 -3 l4 -8 z" fill={cor} />
        <Path d={caminhoEstrela(0, 1, 4)} fill={duo.amarelo} />
        <Path d="M-11 0 v14 h4 v-16 z" fill={S} />
      </G>
    ),
  },
  tenis: {
    meio: 14,
    nome: 'tênis',
    desenho: () => (
      <G>
        <Path d="M-12 -6 h8 q3 4 8 4 h4 q6 0 6 6 v2 h-26 z" fill={duo.vermelho} />
        <Rect x={-13} y={5} width={28} height={4} rx={2} fill={duo.branco} />
        <Path d="M-6 -3 l3 2 M-3 -4 l3 2" stroke={duo.branco} strokeWidth={1.5} strokeLinecap="round" />
      </G>
    ),
  },
  prato: {
    meio: 16,
    nome: 'prato',
    desenho: () => (
      <G>
        <Ellipse cx={0} cy={2} rx={15} ry={6} fill={duo.cinza} />
        <Ellipse cx={0} cy={0} rx={15} ry={6} fill={duo.branco} />
        <Ellipse cx={-3} cy={-1} rx={5} ry={2.6} fill={duo.amarelo} />
        <Ellipse cx={4} cy={-1.5} rx={4} ry={2.4} fill={duo.verde} />
        <Circle cx={1} cy={1.5} r={2} fill={duo.vermelho} />
      </G>
    ),
  },
  colher: {
    meio: 12,
    nome: 'colher',
    desenho: () => (
      <G>
        <Rect x={-11} y={-1.3} width={14} height={2.6} rx={1.3} fill={duo.cinzaEscuro} />
        <Ellipse cx={6} cy={0} rx={5} ry={3.4} fill={duo.cinzaEscuro} />
        <Ellipse cx={6} cy={-0.8} rx={2.5} ry={1.4} fill={duo.amarelo} />
      </G>
    ),
  },
  mesa: {
    meio: 40,
    nome: 'mesa',
    desenho: () => (
      <G>
        <Rect x={-38} y={-8} width={76} height={8} rx={4} fill={duo.madeira} />
        <Rect x={-36} y={0} width={72} height={4} fill={duo.madeiraEscura} />
        <Rect x={-32} y={4} width={6} height={30} rx={2} fill={duo.madeiraEscura} />
        <Rect x={26} y={4} width={6} height={30} rx={2} fill={duo.madeiraEscura} />
      </G>
    ),
  },
  bola: {
    meio: 12,
    nome: 'bola',
    desenho: () => (
      <G>
        <Circle cx={0} cy={0} r={10} fill={duo.vermelho} />
        <Path d="M-10 0 q10 -6 20 0" stroke={duo.branco} strokeWidth={3} fill="none" />
        <Path d="M-10 0 q10 6 20 0" stroke={duo.amarelo} strokeWidth={3} fill="none" />
        <Circle cx={-4} cy={-5} r={2} fill={duo.branco} opacity={0.6} />
      </G>
    ),
  },
  carrinho: {
    meio: 16,
    nome: 'carrinho',
    desenho: () => (
      <G>
        <Path d="M-14 -1 q0 -4 4 -4 h4 l4 -6 h10 l5 6 q5 0 5 5 v4 h-32 z" fill={duo.azul} />
        <Path d="M-4 -5 l3 -4.5 h5 v4.5 z M6 -5 v-4.5 h3 l3.5 4.5 z" fill={duo.aguaClara} />
        <Circle cx={-7} cy={4} r={4} fill={duo.tinta} />
        <Circle cx={10} cy={4} r={4} fill={duo.tinta} />
        <Circle cx={-7} cy={4} r={1.5} fill={duo.cinza} />
        <Circle cx={10} cy={4} r={1.5} fill={duo.cinza} />
      </G>
    ),
  },
  caixaBrinquedos: {
    meio: 22,
    nome: 'caixa de brinquedos',
    desenho: () => (
      <G>
        <Circle cx={-6} cy={-12} r={7} fill={duo.vermelho} />
        <Rect x={2} y={-18} width={10} height={10} rx={2} fill={duo.verde} />
        <Rect x={-20} y={-8} width={40} height={26} rx={5} fill={duo.laranja} />
        <Rect x={-20} y={-8} width={40} height={6} rx={3} fill={duo.laranjaEscuro} />
        <Path d={caminhoEstrela(0, 6, 6)} fill={duo.amarelo} />
      </G>
    ),
  },
  sofa: {
    meio: 46,
    nome: 'sofá',
    desenho: () => (
      <G>
        <Rect x={-40} y={-24} width={80} height={26} rx={10} fill={duo.roxo} />
        <Rect x={-44} y={-6} width={88} height={20} rx={8} fill={duo.roxo} />
        <Rect x={-46} y={-14} width={12} height={28} rx={6} fill={duo.roxoEscuro} />
        <Rect x={34} y={-14} width={12} height={28} rx={6} fill={duo.roxoEscuro} />
        <Rect x={-40} y={12} width={6} height={8} fill={duo.tinta} />
        <Rect x={34} y={12} width={6} height={8} fill={duo.tinta} />
      </G>
    ),
  },
  armario: {
    meio: 40,
    nome: 'armário',
    desenho: () => (
      <G>
        <Rect x={-30} y={-38} width={60} height={72} rx={6} fill={duo.madeira} />
        <Rect x={-26} y={-34} width={25} height={64} rx={4} fill={duo.madeiraClara} />
        <Rect x={1} y={-34} width={25} height={64} rx={4} fill={duo.madeiraClara} />
        <Circle cx={-4} cy={0} r={2} fill={duo.amarelo} />
        <Circle cx={4} cy={0} r={2} fill={duo.amarelo} />
        <Rect x={-28} y={34} width={6} height={6} fill={duo.madeiraFunda} />
        <Rect x={22} y={34} width={6} height={6} fill={duo.madeiraFunda} />
      </G>
    ),
  },
  bolhas: {
    meio: 14,
    nome: 'bolhas',
    desenho: () => (
      <G fill={duo.aguaBolha} stroke={duo.aguaBorda} strokeWidth={1.2}>
        <Circle cx={-6} cy={2} r={6} />
        <Circle cx={5} cy={-4} r={5} />
        <Circle cx={6} cy={7} r={3.5} />
        <Circle cx={-2} cy={-9} r={2.5} />
      </G>
    ),
  },
  gotas: {
    meio: 14,
    nome: 'água',
    desenho: () => (
      <G fill={duo.azul}>
        <Path d="M-7 -8 q-3 5 0 7 q3 -2 0 -7 z" />
        <Path d="M1 -2 q-3 5 0 7 q3 -2 0 -7 z" />
        <Path d="M8 -10 q-3 5 0 7 q3 -2 0 -7 z" />
      </G>
    ),
  },
  agua: {
    meio: 16,
    nome: 'água',
    desenho: () => (
      <G>
        <Path d="M-3 -16 h6 q2 16 -1 32 h-4 q-3 -16 -1 -32 z" fill={duo.agua} />
        <Path d="M-1 -14 q1 14 0 28" stroke={duo.branco} strokeWidth={1.2} opacity={0.7} />
      </G>
    ),
  },
  brilho: {
    meio: 10,
    nome: 'brilho',
    desenho: (cor = duo.amarelo) => <Path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill={cor} />,
  },
  coracao: {
    meio: 10,
    nome: 'coração',
    desenho: () => <Path d="M0 8 q-10 -6 -9 -12 q1 -5 5 -5 q3 0 4 3 q1 -3 4 -3 q4 0 5 5 q1 6 -9 12 z" fill={duo.vermelho} />,
  },
  balao: {
    meio: 18,
    nome: 'balão',
    desenho: () => (
      <G>
        <Rect x={-16} y={-12} width={32} height={20} rx={10} fill={duo.branco} stroke={duo.cinza} strokeWidth={2} />
        <Path d="M-6 7 l-4 8 l9 -7 z" fill={duo.branco} />
        <Circle cx={-7} cy={-2} r={2.4} fill={duo.azul} />
        <Circle cx={0} cy={-2} r={2.4} fill={duo.azul} />
        <Circle cx={7} cy={-2} r={2.4} fill={duo.azul} />
      </G>
    ),
  },
  redemoinho: {
    meio: 12,
    nome: 'água girando',
    desenho: () => (
      <G>
        <Ellipse cx={0} cy={0} rx={11} ry={4} fill={duo.agua} />
        <Path d="M-7 0 q7 -4 12 0 q-5 3 -9 0" stroke={duo.branco} strokeWidth={1.6} fill="none" />
      </G>
    ),
  },
};

/** Um objeto sozinho numa caixinha (para ícones e cenas). `tam` em pontos. */
export function Objeto({ id, tam, cor }: { id: ObjetoId; tam: number; cor?: string }) {
  const m = OBJETOS[id].meio;
  return (
    <View pointerEvents="none" style={{ width: tam, height: tam }}>
      <Svg width={tam} height={tam} viewBox={`${-m} ${-m} ${m * 2} ${m * 2}`}>
        {OBJETOS[id].desenho(cor)}
      </Svg>
    </View>
  );
}
