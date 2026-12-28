import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Desenho em pixel art feito de retângulos.
 * Cada item é [x, y, largura, altura, cor] na grade; `escala` diz quantos pontos vale 1 pixel.
 */
export type Ret = [number, number, number, number, string];

export function Pixel({
  largura,
  altura,
  escala,
  rets,
  fundo,
  estilo,
  children,
}: {
  largura: number;
  altura: number;
  escala: number;
  rets: Ret[];
  fundo?: string;
  estilo?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  return (
    <View style={[{ width: largura * escala, height: altura * escala, backgroundColor: fundo }, estilo]}>
      {rets.map(([x, y, w, h, c], i) => (
        <View
          key={i}
          style={{ position: 'absolute', left: x * escala, top: y * escala, width: w * escala, height: h * escala, backgroundColor: c }}
        />
      ))}
      {children}
    </View>
  );
}

type Expressao = 'feliz' | 'triste' | 'bravo' | 'assustado' | 'calmo';

/** Rosto 16x16 em pixel art para o Jogo das emoções. */
export function rosto(expressao: Expressao, pele = '#F2C29A'): Ret[] {
  const base: Ret[] = [
    [3, 2, 10, 1, '#2A2550'],
    [2, 3, 1, 11, '#2A2550'],
    [13, 3, 1, 11, '#2A2550'],
    [3, 14, 10, 1, '#2A2550'],
    [3, 3, 10, 11, pele],
    [3, 3, 10, 2, '#2A2550'],
  ];
  const olhos: Ret[] = [
    [5, 7, 1, 2, '#2A2550'],
    [10, 7, 1, 2, '#2A2550'],
  ];
  switch (expressao) {
    case 'feliz':
      return [...base, ...olhos, [4, 10, 1, 1, '#2A2550'], [11, 10, 1, 1, '#2A2550'], [5, 11, 6, 1, '#2A2550']];
    case 'triste':
      return [...base, ...olhos, [6, 11, 4, 1, '#2A2550'], [5, 12, 1, 1, '#2A2550'], [10, 12, 1, 1, '#2A2550'], [4, 9, 1, 2, '#5CC8F2']];
    case 'bravo':
      return [...base, [4, 6, 2, 1, '#2A2550'], [10, 6, 2, 1, '#2A2550'], [5, 7, 1, 1, '#2A2550'], [10, 7, 1, 1, '#2A2550'], [5, 11, 6, 1, '#2A2550']];
    case 'assustado':
      return [...base, [5, 7, 2, 2, '#2A2550'], [9, 7, 2, 2, '#2A2550'], [7, 10, 2, 2, '#2A2550']];
    case 'calmo':
      return [...base, [5, 8, 2, 1, '#2A2550'], [9, 8, 2, 1, '#2A2550'], [6, 11, 4, 1, '#2A2550']];
  }
}
