import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { IDIOMAS, NOME_IDIOMA, type Idioma } from '@/i18n/idiomas';
import { duo, fontes } from '@/theme/tokens';

/**
 * Bandeirinhas desenhadas em vetor (emoji de bandeira não aparece em todo aparelho).
 * Cantos arredondados e uma faixa mais escura embaixo, no jeito dos cartões do Duolingo.
 */
export function Bandeira({ idioma, largura = 40 }: { idioma: Idioma; largura?: number }) {
  const altura = largura * 0.72;
  return (
    <Svg width={largura} height={altura} viewBox="0 0 50 36">
      <Defs>
        <ClipPath id={`b-${idioma}`}>
          <Rect x={0} y={0} width={50} height={36} rx={7} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#b-${idioma})`}>
        {idioma === 'pt' ? (
          <G>
            <Rect width={50} height={36} fill={duo.bandeiraVerdeBR} />
            <Path d="M25 4 L46 18 L25 32 L4 18 Z" fill={duo.bandeiraAmareloBR} />
            <Circle cx={25} cy={18} r={8} fill={duo.bandeiraAzulBR} />
            <Path d="M17.4 16 Q25 13.5 32.6 18.6" stroke={duo.branco} strokeWidth={1.8} fill="none" />
          </G>
        ) : idioma === 'en' ? (
          <G>
            <Rect width={50} height={36} fill={duo.branco} />
            {[0, 2, 4, 6].map((i) => (
              <Rect key={i} y={(i * 36) / 7} width={50} height={36 / 7} fill={duo.bandeiraVermelhoUS} />
            ))}
            <Rect width={22} height={(36 / 7) * 4} fill={duo.bandeiraAzulUS} />
            {[0, 1, 2].map((l) =>
              [0, 1, 2, 3].map((c) => <Circle key={`${l}-${c}`} cx={4 + c * 4.6} cy={4 + l * 5.8} r={1.1} fill={duo.branco} />),
            )}
          </G>
        ) : (
          <G>
            <Rect width={50} height={36} fill={duo.bandeiraVermelhoES} />
            <Rect y={9} width={50} height={18} fill={duo.bandeiraAmareloES} />
            <Rect x={12} y={13} width={6} height={9} rx={1.5} fill={duo.bandeiraVermelhoES} opacity={0.8} />
          </G>
        )}
        <Rect y={32} width={50} height={4} fill={duo.tinta} opacity={0.15} />
      </G>
    </Svg>
  );
}

/**
 * Escolha do idioma: as três bandeiras com o nome. A escolhida fica com borda azul.
 * `compacto`: só as bandeiras, em linha (para o canto da abertura).
 */
export function SeletorIdioma({ valor, onChange, compacto, rotulo }: { valor: Idioma; onChange: (i: Idioma) => void; compacto?: boolean; rotulo: string }) {
  return (
    <View style={[styles.linha, compacto && { gap: 6 }]} accessibilityRole="radiogroup" accessibilityLabel={rotulo}>
      {IDIOMAS.map((i) => {
        const ativo = i === valor;
        return (
          <Pressable
            key={i}
            onPress={() => onChange(i)}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativo }}
            accessibilityLabel={NOME_IDIOMA[i]}
            style={({ pressed }) => [compacto ? styles.chipCompacto : styles.chip, ativo && styles.ativo, pressed && styles.apertado]}>
            <Bandeira idioma={i} largura={compacto ? 30 : 40} />
            {!compacto ? <Text style={[styles.nome, ativo && { color: duo.azulEscuro }]}>{NOME_IDIOMA[i]}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: duo.cinza,
    backgroundColor: duo.branco,
  },
  chipCompacto: {
    width: 48,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: duo.cinza,
    backgroundColor: duo.branco,
  },
  ativo: { borderColor: duo.azul, backgroundColor: duo.azulClaro },
  apertado: { borderBottomWidth: 2, transform: [{ translateY: 2 }] },
  nome: { fontFamily: fontes.textoForte, fontSize: 15, color: duo.tinta },
});
