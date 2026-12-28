import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cores, fontes } from '@/theme/tokens';

/** Páginas legais publicadas no site. As lojas pedem esses endereços no cadastro do app. */
export const PAGINAS_LEGAIS = {
  termos: 'https://dailyhero.com.br/termos/',
  privacidade: 'https://dailyhero.com.br/privacidade/',
  excluirConta: 'https://dailyhero.com.br/excluir-conta/',
} as const;

export function abrirPagina(url: string) {
  void WebBrowser.openBrowserAsync(url);
}

/** "Termos de Uso · Política de Privacidade", cada um abre a página do site. */
export function LinksLegais({ centro }: { centro?: boolean }) {
  return (
    <View style={[styles.links, centro && { justifyContent: 'center' }]}>
      <Pressable onPress={() => abrirPagina(PAGINAS_LEGAIS.termos)} accessibilityRole="link" style={styles.link}>
        <Text style={styles.linkTxt}>Termos de Uso</Text>
      </Pressable>
      <Text style={styles.ponto} accessibilityElementsHidden importantForAccessibility="no">
        ·
      </Text>
      <Pressable onPress={() => abrirPagina(PAGINAS_LEGAIS.privacidade)} accessibilityRole="link" style={styles.link}>
        <Text style={styles.linkTxt}>Política de Privacidade</Text>
      </Pressable>
    </View>
  );
}

/**
 * Caixa de consentimento do cadastro. Para dados de crianças e de saúde, a LGPD (arts. 11 e 14)
 * pede um consentimento específico e em destaque de um dos pais ou do responsável legal.
 */
export function Consentimento({ marcado, onChange, texto }: { marcado: boolean; onChange: (v: boolean) => void; texto: string }) {
  return (
    <View style={styles.caixaFora}>
      <Pressable onPress={() => onChange(!marcado)} accessibilityRole="checkbox" accessibilityState={{ checked: marcado }} style={styles.linha}>
        <View style={[styles.caixa, marcado && styles.caixaOn]}>{marcado ? <Text style={styles.check}>✓</Text> : null}</View>
        <Text style={styles.texto}>{texto}</Text>
      </Pressable>
      <LinksLegais />
    </View>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  linkTxt: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.primaria, textDecorationLine: 'underline' },
  ponto: { color: cores.textoSuave, fontSize: 13 },
  caixaFora: { backgroundColor: cores.fundo, borderRadius: 14, padding: 14, gap: 4 },
  linha: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', minHeight: 44 },
  caixa: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: cores.textoSuave, alignItems: 'center', justifyContent: 'center' },
  caixaOn: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  check: { color: cores.superficie, fontFamily: fontes.textoForte },
  texto: { flex: 1, fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto, lineHeight: 18 },
});
