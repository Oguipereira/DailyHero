import { Image } from 'expo-image';

import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';

/**
 * Animações 3D pré-renderizadas (o herói 3D de blocos), em WebP animado com fundo transparente.
 * Geradas por scripts/casa3d/ (ver docs/GAMIFICACAO.md). Com "reduzir movimento", mostra um quadro parado.
 */
const ANIMACOES = {
  /** Herói acenando na plataforma (início da criança). */
  oi: { anim: require('../../assets/3d/oi.webp'), parado: require('../../assets/3d/oi_parado.webp'), tam: [274, 306] },
  /** Herói pulando com estrelas (fim da lição). */
  festa: { anim: require('../../assets/3d/festa.webp'), parado: require('../../assets/3d/festa_parado.webp'), tam: [305, 364] },
  /** A casinha da lição com o herói acenando (boas-vindas). */
  boas: { anim: require('../../assets/3d/boas.webp'), parado: require('../../assets/3d/boas_parado.webp'), tam: [469, 244] },
} as const;

export type Animacao3D = keyof typeof ANIMACOES;

export function Anim3D({ qual, largura, rotulo }: { qual: Animacao3D; largura: number; rotulo?: string }) {
  const reduzido = useMovimentoReduzido();
  const a = ANIMACOES[qual];
  return (
    <Image
      source={reduzido ? a.parado : a.anim}
      style={{ width: largura, height: (largura * a.tam[1]) / a.tam[0] }}
      contentFit="contain"
      transition={0}
      accessible={!!rotulo}
      accessibilityLabel={rotulo}
    />
  );
}
