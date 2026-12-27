import { memo } from 'react';
import { View } from 'react-native';

import { Pixel } from '@/components/Pixel';

import { HEROI_A, HEROI_L, retsHeroi, type PoseHeroi } from './heroi';

export type Direcao = 'cima' | 'baixo' | 'esq' | 'dir';

/** Pose do desenho para cada direção ("esq" usa o perfil espelhado). */
export function poseDaDirecao(dir: Direcao): { pose: PoseHeroi; espelhar: boolean } {
  if (dir === 'cima') return { pose: 'costas', espelhar: false };
  if (dir === 'baixo') return { pose: 'frente', espelhar: false };
  return { pose: 'lado', espelhar: dir === 'esq' };
}

/** Sequência de quadros da caminhada: passo, parado, outro passo, parado (fica mais suave que só alternar). */
export const CICLO_PASSOS = [1, 0, 2, 0] as const;

/**
 * O herói em pixel art. Quem chama decide a pose e o quadro (a casa troca os quadros enquanto ele anda).
 * `trocas` recolore (ex.: o adulto da tarefa "Se comunicar").
 */
export const HeroiAnimado = memo(function HeroiAnimado({
  pose,
  quadro = 0,
  espelhar = false,
  escala,
  trocas,
}: {
  pose: PoseHeroi;
  quadro?: number;
  espelhar?: boolean;
  escala: number;
  trocas?: Record<string, string | null>;
}) {
  return (
    <View pointerEvents="none" style={espelhar ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Pixel largura={HEROI_L} altura={HEROI_A} escala={escala} rets={retsHeroi(pose, quadro, trocas)} />
    </View>
  );
});
